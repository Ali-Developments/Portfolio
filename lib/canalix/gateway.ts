import { isIP } from "node:net";
import { detectMessageLanguage, type AskAliErrorCode } from "../ask-ali/contract.ts";
import { validate, workflow } from "./graph.ts";
import type { Evidence } from "./knowledge.ts";
import { boundedText, limits, ProviderHttpError, type Providers } from "./providers.ts";
import { guardRouter } from "./guard-router.ts";
import { routerAdapter } from "./router.ts";
import { createMultiProviderRouter } from "./failover.ts";
import { emit } from "./telemetry.ts";

const FORBIDDEN_IP_HEADERS = new Set([
  "authorization",
  "cookie",
  "set-cookie",
  "host",
  "origin",
  "referer",
  "user-agent",
  "content-type",
  "content-length",
  "sec-fetch-site",
  "accept",
]);

const TRACING_ENV_KEYS = [
  "LANGCHAIN_TRACING_V2",
  "LANGSMITH_TRACING",
  "LANGSMITH_TRACING_V2",
  "LANGCHAIN_TRACING",
] as const;

function json(data: unknown, status = 200, retryAfterSeconds?: number) {
  const headers = new Headers({ "Cache-Control": "private, no-store" });
  if (status === 429) headers.set("Retry-After", String(retryAfterSeconds ?? 60));
  return Response.json(data, { status, headers });
}

function parseRetrySeconds(header: string | null): number {
  if (!header) return 60;
  const sec = /^\d+(?:\.\d+)?$/.test(header.trim())
    ? Math.ceil(Number(header.trim()))
    : Math.ceil((Date.parse(header) - Date.now()) / 1000);
  return Number.isFinite(sec) ? Math.max(1, Math.min(sec, 120)) : 60;
}

function fail(status: number, code: AskAliErrorCode, lang: "en" | "ar" = "en", retryAfterSeconds?: number) {
  const ar = lang === "ar";
  const wait = retryAfterSeconds ?? 60;
  const message = status === 429
    ? (ar ? `يرجى الانتظار ${wait} ثانية قبل إرسال سؤال آخر.` : `Please wait ${wait} seconds before sending another question.`)
    : status === 504
      ? (ar ? "استغرق الطلب وقتًا أطول من المعتاد. يرجى المحاولة مرة أخرى." : "The request took too long to complete. Please try again.")
      : status < 500
        ? (ar ? "يرجى إرسال سؤال صحيح وأقصر." : "Please send a shorter, valid question.")
        : (ar ? "أواجه ضغطًا مرتفعًا مؤقتًا. يرجى المحاولة مرة أخرى بعد قليل." : "I'm temporarily experiencing high demand. Please try again shortly.");
  const payload = {
    error: {
      code,
      message,
      retryable: status >= 500 || status === 429,
      ...(status === 429 ? { retryAfterSeconds: wait } : {}),
    },
  };
  return json(payload, status, wait);
}

function isSameOriginRequest(request: Request): boolean {
  const fetchSite = request.headers.get("sec-fetch-site")?.trim().toLowerCase();
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    return false;
  }

  const originHeader = request.headers.get("origin");
  if (originHeader !== null) {
    const trimmed = originHeader.trim();
    if (!trimmed || trimmed.toLowerCase() === "null") return false;
    try {
      const originUrl = new URL(trimmed);
      const reqUrl = new URL(request.url);
      const expectedHost = (request.headers.get("host")?.trim() || reqUrl.host).toLowerCase();
      if (originUrl.host.toLowerCase() !== expectedHost) return false;
      const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
      if ((reqUrl.protocol === "https:" || forwardedProto === "https") && originUrl.protocol !== "https:") {
        return false;
      }
      if (!request.headers.get("host") && originUrl.protocol !== reqUrl.protocol) return false;
    } catch {
      return false;
    }
  }

  return true;
}

function resolveClientBucket(request: Request, env: NodeJS.ProcessEnv): string {
  const header = env.CANALIX_CLIENT_IP_HEADER?.trim().toLowerCase();
  if (!header || !/^[a-z0-9-]+$/.test(header) || FORBIDDEN_IP_HEADERS.has(header)) {
    return "shared";
  }
  const candidate = request.headers.get(header)?.trim();
  // Require a single authoritative IP; multi-hop comma lists fail closed to "shared"
  return candidate && !candidate.includes(",") && isIP(candidate) ? candidate : "shared";
}

function isTracingEnabled(env: NodeJS.ProcessEnv): boolean {
  const isEnabled = (val: string | undefined) => {
    const norm = val?.trim().toLowerCase();
    return Boolean(norm && norm !== "false" && norm !== "0");
  };
  return TRACING_ENV_KEYS.some(key => isEnabled(env[key]) || isEnabled(process.env[key]));
}

export function limiter() {
  const buckets = new Map<string, number[]>();
  return (key: string, now = Date.now()) => {
    for (const [id, hits] of buckets) {
      if (now - hits[hits.length - 1] >= 60000) buckets.delete(id);
    }
    if (!buckets.has(key) && buckets.size >= 1024) return false;
    const hits = (buckets.get(key) ?? []).filter(t => now - t < 60000);
    if (hits.length >= 15 || hits.filter(t => now - t < 5000).length >= 4) return false;
    buckets.set(key, [...hits, now]);
    return true;
  };
}

type Factory = (signal: AbortSignal, tokens: number) => Providers;

export function gateway(corpus: Evidence[], env: NodeJS.ProcessEnv, factory?: Factory) {
  const admit = limiter();
  let inFlight = 0;
  const multiEnabled = env.CANALIX_MULTI_PROVIDER_ENABLED === "true";
  const bindMulti = multiEnabled && !factory ? createMultiProviderRouter(env) : null;
  const bindGuard = multiEnabled ? null : guardRouter(env);
  return async (request: Request) => {
    if (!isSameOriginRequest(request)) return fail(403, "SCOPE_BLOCKED");
    if (env.CANALIX_LIVE_ENABLED !== "true") return fail(503, "PROVIDER_UNAVAILABLE");
    if (!/^application\/json(?:;\s*charset=utf-8)?$/i.test(request.headers.get("content-type") ?? ""))
      return fail(415, "INVALID_INPUT");
    const rawLength = request.headers.get("content-length")?.trim();
    if (rawLength !== undefined && rawLength !== "") {
      if (!/^\d+$/.test(rawLength)) return fail(400, "INVALID_INPUT");
      if (Number(rawLength) > 32768) return fail(413, "INVALID_INPUT");
    }
    if (inFlight >= 8 || !admit(resolveClientBucket(request, env))) return fail(429, "RATE_LIMITED");

    inFlight++;
    const started = Date.now();
    let signal = request.signal;
    let stage: AskAliErrorCode = "PROVIDER_UNAVAILABLE";
    let lang: "en" | "ar" = "en";
    try {
      // LangChain can enable tracing via environment variables. Keep requests local.
      if (isTracingEnabled(env)) {
        emit(env, { event: "request", status: 503, code: stage, latencyMs: Date.now() - started });
        return fail(503, stage, lang);
      }
      const budget = limits(env);
      signal = AbortSignal.any([request.signal, AbortSignal.timeout(budget.timeout)]);
      let raw: unknown;
      try {
        raw = JSON.parse(await boundedText(request.body, 32768, signal));
      } catch {
        const status = signal.aborted ? 504 : 400;
        const code: AskAliErrorCode = signal.aborted ? "TIMEOUT" : "INVALID_INPUT";
        emit(env, { event: "request", status, code, latencyMs: Date.now() - started });
        return fail(status, code, lang);
      }
      const valid = validate(raw, budget);
      if (!valid) {
        emit(env, { event: "request", status: 400, code: "INVALID_INPUT", latencyMs: Date.now() - started });
        return fail(400, "INVALID_INPUT", lang);
      }
      lang = valid.localeHint === "ar" || valid.localeHint === "en"
        ? valid.localeHint
        : detectMessageLanguage(valid.message);
      if (!corpus.length) {
        emit(env, { event: "request", status: 503, code: "PROVIDER_UNAVAILABLE", latencyMs: Date.now() - started });
        return fail(503, "PROVIDER_UNAVAILABLE", lang);
      }
      stage = "GUARD_UNAVAILABLE";
      // Trust x-vercel-ip-country only when Vercel's edge proxy sets it (VERCEL === "1").
      const countryCode = env.VERCEL === "1" ? request.headers.get("x-vercel-ip-country") : null;
      const providers = factory?.(signal, budget.tokens) ??
        (bindMulti
          ? bindMulti(signal, budget.tokens, countryCode)
          : {
              guard: bindGuard!(signal),
              generate: routerAdapter(env, signal, budget.tokens),
            });
      const graph = workflow(corpus, {
        guard: (...args) => {
          stage = "GUARD_UNAVAILABLE";
          return providers.guard(...args);
        },
        generate: q => {
          stage = "PROVIDER_UNAVAILABLE";
          return providers.generate(q);
        },
      }, budget, signal);
      const state = await graph.invoke({ raw }, { recursionLimit: 12, signal });
      signal.throwIfAborted();
      if (state.final) {
        emit(env, { event: "request", status: 200, state: state.final.presentationState, latencyMs: Date.now() - started });
        return json(state.final);
      }
      emit(env, { event: "request", status: 400, code: "INVALID_INPUT", latencyMs: Date.now() - started });
      return fail(400, "INVALID_INPUT", lang);
    } catch (error) {
      if (!signal.aborted && error instanceof ProviderHttpError && error.status === 429) {
        const retrySec = parseRetrySeconds(error.retryAfter);
        emit(env, { event: "request", status: 429, code: "RATE_LIMITED", latencyMs: Date.now() - started });
        return fail(429, "RATE_LIMITED", lang, retrySec);
      }
      const status = signal.aborted ? 504 : 503;
      const code: AskAliErrorCode = signal.aborted ? "TIMEOUT" : stage;
      emit(env, { event: "request", status, code, latencyMs: Date.now() - started });
      return fail(status, code, lang);
    } finally {
      inFlight--;
    }
  };
}
