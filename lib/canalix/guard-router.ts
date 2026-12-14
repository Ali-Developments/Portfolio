import { guardAdapter, ProviderHttpError, type Providers } from "./providers.ts";

const groq = "https://api.groq.com/openai/v1";

function retryDelay(header: string | null): number {
  if (!header) return 5000;
  const ms = /^\d+(\.\d+)?$/.test(header) ? Number(header) * 1000 : Date.parse(header) - Date.now();
  return Number.isFinite(ms) ? Math.max(1000, Math.min(ms, 60000)) : 5000;
}

// Share availability state across requests on this gateway, never verdicts.
export function guardRouter(env: NodeJS.ProcessEnv) {
  const until: Record<string, number> = {};
  return (signal: AbortSignal): Providers["guard"] => {
    const enabled = env.GUARD_FALLBACK_ENABLED ?? "false";
    if (enabled !== "true" && enabled !== "false") throw Error("Invalid guard switch");
    const buildRoutes = (stage: "input" | "output"): [string, Providers["guard"]][] => {
      const primaryModel = (stage === "input" ? env.GUARD_INPUT_MODEL : env.GUARD_OUTPUT_MODEL)?.trim() || env.GUARD_MODEL?.trim() || "primary";
      const list: [string, Providers["guard"]][] = [[`${primaryModel}:primary`, guardAdapter(env, signal, stage)]];
      if (enabled === "true") {
        if (env.GUARD_BASE_URL !== groq || env.GUARD_MODEL !== "openai/gpt-oss-safeguard-20b" ||
            env.GUARD_FALLBACK_BASE_URL !== groq || env.GUARD_FALLBACK_MODEL !== "openai/gpt-oss-20b")
          throw Error("Invalid guard pair");
        list.push([`${env.GUARD_FALLBACK_MODEL}:fallback`, guardAdapter({
          NODE_ENV: env.NODE_ENV,
          GUARD_BASE_URL: groq,
          GUARD_MODEL: env.GUARD_FALLBACK_MODEL,
          GUARD_API_KEY: env.GUARD_FALLBACK_API_KEY,
          CANALIX_GUARD_INPUT_MAX_TOKENS: env.CANALIX_GUARD_INPUT_MAX_TOKENS,
          CANALIX_GUARD_OUTPUT_MAX_TOKENS: env.CANALIX_GUARD_OUTPUT_MAX_TOKENS,
          CANALIX_GUARD_STRUCTURED_OUTPUT: env.CANALIX_GUARD_STRUCTURED_OUTPUT,
          CANALIX_GUARD_REASONING_EFFORT: env.GUARD_FALLBACK_REASONING_EFFORT ?? env.CANALIX_GUARD_REASONING_EFFORT,
          CANALIX_GUARD_INCLUDE_REASONING: env.CANALIX_GUARD_INCLUDE_REASONING,
          CANALIX_DIAGNOSTICS: env.CANALIX_DIAGNOSTICS,
        }, signal)]);
      }
      return list;
    };
    const routesByStage = {
      input: buildRoutes("input"),
      output: buildRoutes("output"),
    };
    return async (question, answer) => {
      const stage = answer === undefined ? "input" : "output";
      let lastRateLimit: ProviderHttpError | null = null;
      for (const [key, check] of routesByStage[stage]) {
        signal.throwIfAborted();
        if ((until[key] ?? 0) > Date.now()) continue;
        try {
          const allowed = await check(question, answer);
          signal.throwIfAborted();
          return allowed;
        } catch (error) {
          signal.throwIfAborted();
          if (!(error instanceof ProviderHttpError) || ![429, 502, 503, 504].includes(error.status))
            throw error;
          if (error.status === 429) lastRateLimit = error;
          until[key] = Math.max(until[key] ?? 0, Date.now() + retryDelay(error.retryAfter));
        }
      }
      if (lastRateLimit) throw lastRateLimit;
      throw Error("Guards unavailable");
    };
  };
}
