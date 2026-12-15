import { emit, type Usage } from "./telemetry.ts";
import { estimateCloudflareNeurons } from "./neurons.ts";
import {
  guardAdapter,
  primaryAdapter,
  ProviderHttpError,
  type Providers,
  type Question,
} from "./providers.ts";
import {
  resolveTaskPool,
  type CanalixProviderId,
  type CanalixTask,
  type QuotaScope,
  type ResolvedProviderRoute,
} from "./registry.ts";

export type FailureCategory =
  | "retryable"
  | "rate_limited"
  | "quota_exhausted"
  | "configuration"
  | "malformed_output";

export interface ProviderHealthSnapshot {
  scopeKey: string;
  providerId: CanalixProviderId;
  state: "closed" | "open" | "half_open";
  consecutiveFailures: number;
  cooldownUntil: number;
  circuitOpenUntil: number;
  successCount: number;
  failureCount: number;
  avgLatencyMs: number | null;
  estimatedNeuronsToday: number;
}

interface InternalHealthRecord {
  providerId: CanalixProviderId;
  consecutiveFailures: number;
  cooldownUntil: number;
  circuitOpenUntil: number;
  successCount: number;
  failureCount: number;
  totalLatencyMs: number;
  estimatedNeuronsToday: number;
  neuronDayUtc: string;
}

export interface HealthStore {
  getScopeKey: (route: ResolvedProviderRoute) => string;
  isAvailable: (route: ResolvedProviderRoute, now?: number) => boolean;
  recordSuccess: (
    route: ResolvedProviderRoute,
    latencyMs: number,
    usage?: Usage,
    now?: number,
  ) => void;
  recordFailure: (
    route: ResolvedProviderRoute,
    category: FailureCategory,
    retryAfterHeader?: string | null,
    now?: number,
  ) => void;
  snapshot: (now?: number) => ProviderHealthSnapshot[];
}

function utcDay(now: number): string {
  return new Date(now).toISOString().slice(0, 10);
}

export function parseRetryAfterMs(header: string | null | undefined, now = Date.now()): number | null {
  if (!header) return null;
  const trimmed = header.trim();
  if (/^\d+(?:\.\d+)?$/.test(trimmed)) {
    return Math.max(1000, Math.min(Number(trimmed) * 1000, 120_000));
  }
  const parsed = Date.parse(trimmed);
  if (Number.isFinite(parsed)) {
    return Math.max(1000, Math.min(parsed - now, 120_000));
  }
  return null;
}

export function classifyProviderError(
  error: unknown,
  attemptAborted = false,
): { category: FailureCategory; status?: number; retryAfter?: string | null; code?: string } {
  if (error instanceof ProviderHttpError) {
    const code = error.code?.toLowerCase();
    if (error.status === 401 || error.status === 403 || error.status === 404) {
      return { category: "configuration", status: error.status, code: error.code };
    }
    if (
      error.status === 402 ||
      (error.status === 429 &&
        code &&
        /(daily|rpd|tpd|quota_exhausted|neurons|insufficient_quota)/i.test(code))
    ) {
      return {
        category: "quota_exhausted",
        status: error.status,
        retryAfter: error.retryAfter,
        code: error.code,
      };
    }
    if (error.status === 429 || code === "1302" || code === "1305") {
      return {
        category: "rate_limited",
        status: error.status,
        retryAfter: error.retryAfter,
        code: error.code,
      };
    }
    if (error.status === 408 || [500, 502, 503, 504].includes(error.status)) {
      return {
        category: "retryable",
        status: error.status,
        retryAfter: error.retryAfter,
        code: error.code,
      };
    }
    if (error.status === 400 || error.status === 422) {
      return { category: "configuration", status: error.status, code: error.code };
    }
    return { category: "retryable", status: error.status, retryAfter: error.retryAfter, code: error.code };
  }

  if (attemptAborted || (error instanceof Error && error.name === "TimeoutError")) {
    return { category: "retryable", code: "timeout" };
  }
  if (error instanceof TypeError || (error instanceof Error && error.name === "AbortError")) {
    return { category: "retryable", code: "network_error" };
  }
  if (error instanceof SyntaxError) {
    return { category: "malformed_output", code: "invalid_json" };
  }
  if (error instanceof Error && /verdict|truncated|empty|invalid_choice|nonconforming/i.test(error.message)) {
    return { category: "malformed_output", code: error.message.slice(0, 40) };
  }
  return { category: "retryable", code: "upstream_failure" };
}

export function createHealthStore(): HealthStore {
  const records = new Map<string, InternalHealthRecord>();

  const getScopeKey = (route: ResolvedProviderRoute) => {
    const scope: QuotaScope = route.quotaScope;
    if (scope === "account_shared" || scope === "account_neurons_daily") {
      return `${route.providerId}:account`;
    }
    return `${route.providerId}:${route.model}`;
  };

  const getOrCreate = (route: ResolvedProviderRoute, now: number): InternalHealthRecord => {
    const key = getScopeKey(route);
    let rec = records.get(key);
    const today = utcDay(now);
    if (!rec) {
      rec = {
        providerId: route.providerId,
        consecutiveFailures: 0,
        cooldownUntil: 0,
        circuitOpenUntil: 0,
        successCount: 0,
        failureCount: 0,
        totalLatencyMs: 0,
        estimatedNeuronsToday: 0,
        neuronDayUtc: today,
      };
      records.set(key, rec);
    } else if (rec.neuronDayUtc !== today) {
      rec.neuronDayUtc = today;
      rec.estimatedNeuronsToday = 0;
    }
    return rec;
  };

  return {
    getScopeKey,
    isAvailable(route, now = Date.now()) {
      const rec = getOrCreate(route, now);
      if (rec.circuitOpenUntil > now) return false;
      if (rec.cooldownUntil > now) return false;
      if (route.providerId === "cloudflare" && rec.estimatedNeuronsToday >= 9500) {
        return false;
      }
      return true;
    },
    recordSuccess(route, latencyMs, usage, now = Date.now()) {
      const rec = getOrCreate(route, now);
      rec.consecutiveFailures = 0;
      rec.cooldownUntil = 0;
      rec.circuitOpenUntil = 0;
      rec.successCount++;
      rec.totalLatencyMs += Math.max(0, latencyMs);
      if (route.providerId === "cloudflare" && usage) {
        const neurons = estimateCloudflareNeurons(route.model, usage);
        if (neurons) rec.estimatedNeuronsToday += neurons;
      }
    },
    recordFailure(route, category, retryAfterHeader, now = Date.now()) {
      const rec = getOrCreate(route, now);
      rec.consecutiveFailures++;
      rec.failureCount++;

      const retryMs = parseRetryAfterMs(retryAfterHeader, now);
      if (category === "configuration") {
        // Broken credentials or removed model: open circuit for 10 minutes on this instance.
        rec.circuitOpenUntil = now + 600_000;
        rec.cooldownUntil = rec.circuitOpenUntil;
        return;
      }
      if (category === "quota_exhausted") {
        // Daily/neuron quota exhausted: back off for 15 minutes (or Retry-After if provided).
        rec.cooldownUntil = now + (retryMs ?? 900_000);
        return;
      }
      if (category === "rate_limited") {
        rec.cooldownUntil = now + (retryMs ?? 15_000);
      } else {
        rec.cooldownUntil = now + Math.min(30_000, 3_000 * rec.consecutiveFailures);
      }
      if (rec.consecutiveFailures >= 3) {
        rec.circuitOpenUntil = now + 45_000;
      }
    },
    snapshot(now = Date.now()) {
      const out: ProviderHealthSnapshot[] = [];
      for (const [scopeKey, rec] of records.entries()) {
        const state =
          rec.circuitOpenUntil > now
            ? "open"
            : rec.consecutiveFailures > 0 && rec.cooldownUntil <= now
              ? "half_open"
              : "closed";
        out.push({
          scopeKey,
          providerId: rec.providerId,
          state,
          consecutiveFailures: rec.consecutiveFailures,
          cooldownUntil: rec.cooldownUntil,
          circuitOpenUntil: rec.circuitOpenUntil,
          successCount: rec.successCount,
          failureCount: rec.failureCount,
          avgLatencyMs: rec.successCount > 0 ? Math.round(rec.totalLatencyMs / rec.successCount) : null,
          estimatedNeuronsToday: Number(rec.estimatedNeuronsToday.toFixed(2)),
        });
      }
      return out;
    },
  };
}

function jitterBackoffMs(attemptIndex: number): number {
  const base = Math.min(900, 140 * Math.pow(2, attemptIndex));
  const jitter = Math.floor(Math.random() * 90);
  return base + jitter;
}

async function sleepWithAbort(ms: number, signal: AbortSignal): Promise<void> {
  if (ms <= 0) return;
  signal.throwIfAborted();
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal.reason ?? new Error("Aborted"));
    };
    signal.addEventListener("abort", onAbort, { once: true });
  });
}

function invokeRoute(
  route: ResolvedProviderRoute,
  env: NodeJS.ProcessEnv,
  attemptSignal: AbortSignal,
  tokens: number,
  question: Question,
  answer?: string,
  onUsage?: (usage: Usage) => void,
): Promise<boolean | string> {
  if (route.task === "generate") {
    return primaryAdapter(
      {
        NODE_ENV: env.NODE_ENV,
        LLM_API_KEY: route.apiKey,
        LLM_MODEL: route.model,
        LLM_BASE_URL: route.baseUrl,
        CANALIX_DIAGNOSTICS: env.CANALIX_DIAGNOSTICS,
      },
      attemptSignal,
      tokens,
      false,
      onUsage,
    )(question);
  }

  const stage = route.task === "input_judge" ? "input" : "output";
  return guardAdapter(
    {
      NODE_ENV: env.NODE_ENV,
      GUARD_API_KEY: route.apiKey,
      GUARD_MODEL: route.model,
      GUARD_BASE_URL: route.baseUrl,
      CANALIX_GUARD_INPUT_MAX_TOKENS: env.CANALIX_GUARD_INPUT_MAX_TOKENS,
      CANALIX_GUARD_OUTPUT_MAX_TOKENS: env.CANALIX_GUARD_OUTPUT_MAX_TOKENS,
      CANALIX_GUARD_STRUCTURED_OUTPUT: route.structuredOutput === "prompt_only" ? "false" : "true",
      CANALIX_GUARD_STRUCTURED_MODE: route.structuredOutput,
      CANALIX_GUARD_REASONING_EFFORT: route.reasoningEffort,
      CANALIX_DIAGNOSTICS: env.CANALIX_DIAGNOSTICS,
    },
    attemptSignal,
    stage,
    onUsage,
  )(question, answer);
}

export async function executeTaskWithFailover<T extends boolean | string>(
  task: CanalixTask,
  routes: ResolvedProviderRoute[],
  health: HealthStore,
  env: NodeJS.ProcessEnv,
  requestSignal: AbortSignal,
  tokens: number,
  question: Question,
  answer?: string,
  executor = invokeRoute,
): Promise<T> {
  const maxAttempts = Math.max(
    1,
    Math.min(7, Number(env.CANALIX_MAX_PROVIDER_ATTEMPTS ?? 4) || 4),
  );
  const now = Date.now();
  const eligible = routes.filter((r) => health.isAvailable(r, now));
  const candidates = eligible.slice(0, maxAttempts);

  if (!candidates.length) {
    throw new ProviderHttpError(429, "all_providers_cooling", "15");
  }

  let lastRateLimit: ProviderHttpError | null = null;
  let previousProvider: string | undefined;

  for (let i = 0; i < candidates.length; i++) {
    const route = candidates[i];
    requestSignal.throwIfAborted();

    if (i > 0) {
      emit(env, {
        event: "fallback",
        task,
        fromProvider: previousProvider,
        provider: route.providerId,
        model: route.model,
        attempt: i + 1,
        latencyMs: 0,
      });
      await sleepWithAbort(jitterBackoffMs(i - 1), requestSignal);
    }

    const attemptSignal = AbortSignal.any([
      requestSignal,
      AbortSignal.timeout(route.timeoutMs),
    ]);
    const started = Date.now();

    try {
      if (
        env.VERCEL_ENV === "preview" &&
        env.CANALIX_PREVIEW_FAULT_INJECT_PROVIDER?.trim().toLowerCase() === route.providerId
      ) {
        throw new ProviderHttpError(503, "preview_fault_injected", null);
      }
      let attemptUsage: Usage = {};
      const result = (await executor(
        route,
        env,
        attemptSignal,
        tokens,
        question,
        answer,
        (u) => {
          attemptUsage = u;
        },
      )) as T;
      health.recordSuccess(route, Date.now() - started, attemptUsage, Date.now());
      return result;
    } catch (error) {
      if (requestSignal.aborted) throw error;
      const classified = classifyProviderError(error, attemptSignal.aborted);
      health.recordFailure(route, classified.category, classified.retryAfter, Date.now());
      previousProvider = route.providerId;
      if (error instanceof ProviderHttpError && error.status === 429) {
        lastRateLimit = error;
      }
      emit(env, {
        event: "failover_error",
        task,
        provider: route.providerId,
        model: route.model,
        attempt: i + 1,
        reason: classified.category,
        status: classified.status,
        latencyMs: Date.now() - started,
      });
    }
  }

  if (lastRateLimit) throw lastRateLimit;
  throw Error(`All providers unavailable for task: ${task}`);
}

export function createMultiProviderRouter(env: NodeJS.ProcessEnv, sharedHealth = createHealthStore()) {
  const inputPool = resolveTaskPool("input_judge", env);
  const generationPool = resolveTaskPool("generate", env);
  const outputPool = resolveTaskPool("output_judge", env);

  const RESTRICTED_GEMINI_COUNTRIES = new Set([
    "AT", "BE", "BG", "CH", "CY", "CZ", "DE", "DK", "EE", "ES", "FI", "FR",
    "GB", "GR", "HR", "HU", "IE", "IS", "IT", "LI", "LT", "LU", "LV", "MT",
    "NL", "NO", "PL", "PT", "RO", "SE", "SI", "SK",
  ]);

  const filterForCountry = (pool: ResolvedProviderRoute[], countryCode?: string | null) => {
    const code = countryCode?.trim().toUpperCase();
    // Fail closed: require an explicit 2-letter non-restricted country code before allowing Gemini free tier.
    if (!code || !/^[A-Z]{2}$/.test(code) || code === "XX" || code === "T1" || RESTRICTED_GEMINI_COUNTRIES.has(code)) {
      return pool.filter((r) => r.providerId !== "gemini");
    }
    return pool;
  };

  return (signal: AbortSignal, tokens: number, countryCode?: string | null): Providers => {
    const activeIn = filterForCountry(inputPool, countryCode);
    const activeGen = filterForCountry(generationPool, countryCode);
    const activeOut = filterForCountry(outputPool, countryCode);

    if (!activeIn.length || !activeOut.length) {
      throw Error("No security judge providers configured");
    }
    if (!activeGen.length) {
      throw Error("No conversational generation providers configured");
    }
    return {
      guard: (question, answer) => {
        const task: CanalixTask = answer === undefined ? "input_judge" : "output_judge";
        const pool = task === "input_judge" ? activeIn : activeOut;
        return executeTaskWithFailover<boolean>(
          task,
          pool,
          sharedHealth,
          env,
          signal,
          tokens,
          question,
          answer,
        );
      },
      generate: (question) =>
        executeTaskWithFailover<string>(
          "generate",
          activeGen,
          sharedHealth,
          env,
          signal,
          tokens,
          question,
        ),
    };
  };
}

