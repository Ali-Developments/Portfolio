import { primaryAdapter, ProviderHttpError, type Providers } from "./providers.ts";

type ProviderId = "openrouter" | "groq" | "omniroute";
type Route = { id: ProviderId; key: string; model: string; base: string; local?: boolean };

export function configuredRoutes(env: NodeJS.ProcessEnv): Route[] {
  const primary = env.CANALIX_PRIMARY_PROVIDER?.trim() || "openrouter";
  if (primary !== "openrouter" && primary !== "groq") throw Error("Invalid primary provider");
  const order = primary === "groq"
    ? [
        ["groq", "GROQ_API_KEY", "GROQ_MODEL", "https://api.groq.com/openai/v1"],
        ["openrouter", "OPENROUTER_API_KEY", "OPENROUTER_MODEL", "https://openrouter.ai/api/v1"],
      ] as const
    : [
        ["openrouter", "OPENROUTER_API_KEY", "OPENROUTER_MODEL", "https://openrouter.ai/api/v1"],
        ["groq", "GROQ_API_KEY", "GROQ_MODEL", "https://api.groq.com/openai/v1"],
      ] as const;
  const routes: Route[] = [];
  for (const [id, keyName, modelName, base] of order) {
    const key = env[keyName]?.trim(), model = env[modelName]?.trim();
    if (Boolean(key) !== Boolean(model)) throw Error("Incomplete provider configuration");
    if (key && model) routes.push({ id, key, model, base });
  }
  if (env.OMNIROUTE_ENABLED === "true") {
    if (env.NODE_ENV !== "development" || env.CANALIX_ALLOW_LOCAL_OMNIROUTE !== "true") throw Error("Local provider unavailable");
    const key = env.OMNIROUTE_API_KEY?.trim(), model = env.OMNIROUTE_MODEL?.trim();
    if (!key || !model || (env.OMNIROUTE_BASE_URL || "http://127.0.0.1:20128/v1") !== "http://127.0.0.1:20128/v1") throw Error("Invalid local provider configuration");
    routes.push({ id: "omniroute", key, model, base: "http://127.0.0.1:20128/v1", local: true });
  } else if (env.OMNIROUTE_ENABLED && env.OMNIROUTE_ENABLED !== "false") throw Error("Invalid provider switch");
  return routes;
}

function cooldown(retryAfter: string | null, now: number) {
  const seconds = retryAfter && /^\d+(?:\.\d+)?$/.test(retryAfter) ? Number(retryAfter) : NaN;
  const date = retryAfter && !Number.isFinite(seconds) ? Date.parse(retryAfter) : NaN;
  const delay = Number.isFinite(seconds) ? seconds * 1000 : Number.isFinite(date) ? date - now : 5000;
  return now + Math.min(60000, Math.max(1000, delay));
}

export function routerAdapter(env: NodeJS.ProcessEnv, signal: AbortSignal, tokens: number): Providers["generate"] {
  const routes = configuredRoutes(env);
  if (!routes.length) throw Error("No conversational provider");
  const cooling = new Map<ProviderId, number>();
  return async question => {
    let lastRateLimit: ProviderHttpError | null = null;
    for (const route of routes) {
      signal.throwIfAborted();
      if ((cooling.get(route.id) ?? 0) > Date.now()) continue;
      const attempt = AbortSignal.any([signal, AbortSignal.timeout(4500)]);
      try {
        return await primaryAdapter({
          NODE_ENV: env.NODE_ENV,
          LLM_API_KEY: route.key,
          LLM_MODEL: route.model,
          LLM_BASE_URL: route.base,
          CANALIX_DIAGNOSTICS: env.CANALIX_DIAGNOSTICS,
        }, attempt, tokens, route.local)(question);
      } catch (error) {
        if (signal.aborted) throw error;
        if (error instanceof ProviderHttpError) {
          const eligible = error.status === 429 || [502, 503, 504].includes(error.status) ||
            (error.status === 402 && env.CANALIX_ALLOW_CREDIT_FALLBACK === "true" &&
              ["openrouter_credits", "insufficient_credits"].includes(error.code ?? ""));
          if (!eligible) throw error;
          if (error.status === 429) lastRateLimit = error;
          cooling.set(route.id, cooldown(error.retryAfter, Date.now()));
        } else if (attempt.aborted || error instanceof TypeError) {
          cooling.set(route.id, Date.now() + 5000);
        } else throw error;
      }
    }
    if (lastRateLimit) throw lastRateLimit;
    throw Error("Conversational providers unavailable");
  };
}
