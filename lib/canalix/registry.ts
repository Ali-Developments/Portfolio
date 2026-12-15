export type CanalixProviderId =
  | "groq"
  | "gemini"
  | "cloudflare"
  | "openrouter"
  | "sambanova"
  | "zai"
  | "typhoon";

export type CanalixTask = "input_judge" | "generate" | "output_judge";

export type QuotaScope =
  | "account_shared"
  | "model_specific"
  | "account_neurons_daily"
  | "concurrency_per_model";

export type StructuredOutputMode = "json_schema" | "json_object" | "prompt_only";

export interface ProviderRegistryEntry {
  id: CanalixProviderId;
  displayName: string;
  baseUrl: string;
  credentialKeys: readonly string[];
  supportedTasks: readonly CanalixTask[];
  defaultModels: Record<CanalixTask, string>;
  approvedFreeModels: readonly string[];
  contextLimit: number;
  structuredOutput: StructuredOutputMode;
  quotaScope: QuotaScope;
  freeTierSummary: string;
  dataPolicyNote: string;
  defaultTimeoutMs: number;
}

export interface ResolvedProviderRoute {
  providerId: CanalixProviderId;
  task: CanalixTask;
  model: string;
  baseUrl: string;
  apiKey: string;
  priority: number;
  timeoutMs: number;
  contextLimit: number;
  structuredOutput: StructuredOutputMode;
  quotaScope: QuotaScope;
  reasoningEffort?: "low" | "medium" | "high";
  includeReasoning?: boolean;
}

export const ALL_PROVIDER_IDS: readonly CanalixProviderId[] = [
  "groq",
  "gemini",
  "cloudflare",
  "openrouter",
  "sambanova",
  "zai",
  "typhoon",
] as const;

export const DEFAULT_POOL_ORDER: Record<CanalixTask, readonly CanalixProviderId[]> = {
  input_judge: ["gemini", "cloudflare", "openrouter", "groq", "sambanova", "zai", "typhoon"],
  generate: ["groq", "gemini", "cloudflare", "sambanova", "zai", "typhoon", "openrouter"],
  output_judge: ["gemini", "cloudflare", "openrouter", "groq", "sambanova", "zai", "typhoon"],
};

export const PROVIDER_REGISTRY: Record<CanalixProviderId, ProviderRegistryEntry> = {
  groq: {
    id: "groq",
    displayName: "Groq",
    baseUrl: "https://api.groq.com/openai/v1",
    credentialKeys: ["GROQ_API_KEY"],
    supportedTasks: ["input_judge", "generate", "output_judge"],
    defaultModels: {
      input_judge: "openai/gpt-oss-20b",
      generate: "qwen/qwen3.8-27b",
      output_judge: "openai/gpt-oss-safeguard-20b",
    },
    approvedFreeModels: [
      "qwen/qwen3.8-27b",
      "openai/gpt-oss-safeguard-20b",
      "openai/gpt-oss-20b",
      "openai/gpt-oss-120b",
      "llama-3.3-70b-versatile",
      "llama-3.1-8b-instant",
    ],
    contextLimit: 32768,
    structuredOutput: "json_schema",
    quotaScope: "model_specific",
    freeTierSummary: "Free developer tier with model-specific RPM/TPM/RPD (e.g. Safeguard 2,000 TPM / 100 RPD; OSS 20B / Qwen 3.8 higher TPM).",
    dataPolicyNote: "Supports ZDR configuration on Groq account.",
    defaultTimeoutMs: 6000,
  },
  gemini: {
    id: "gemini",
    displayName: "Google Gemini",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
    credentialKeys: ["GEMINI_API_KEY"],
    supportedTasks: ["input_judge", "generate", "output_judge"],
    defaultModels: {
      input_judge: "gemini-2.5-flash-lite",
      generate: "gemini-2.5-flash",
      output_judge: "gemini-2.5-flash",
    },
    approvedFreeModels: [
      "gemini-2.5-flash",
      "gemini-2.5-flash-lite",
      "gemini-2.0-flash",
      "gemini-2.0-flash-lite",
    ],
    contextLimit: 1048576,
    structuredOutput: "json_schema",
    quotaScope: "model_specific",
    freeTierSummary: "Google AI Studio $0 free tier per-model RPM/TPM/RPD.",
    dataPolicyNote: "Free tier inputs may be reviewed/used by Google; use only with public portfolio data, never private data.",
    defaultTimeoutMs: 7000,
  },
  cloudflare: {
    id: "cloudflare",
    displayName: "Cloudflare Workers AI",
    baseUrl: "https://api.cloudflare.com/client/v4/accounts/{ACCOUNT_ID}/ai/v1",
    credentialKeys: ["CLOUDFLARE_ACCOUNT_ID", "CLOUDFLARE_API_TOKEN"],
    supportedTasks: ["input_judge", "generate", "output_judge"],
    defaultModels: {
      input_judge: "@cf/openai/gpt-oss-20b",
      generate: "@cf/openai/gpt-oss-120b",
      output_judge: "@cf/openai/gpt-oss-120b",
    },
    approvedFreeModels: [
      "@cf/openai/gpt-oss-20b",
      "@cf/openai/gpt-oss-120b",
      "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
      "@cf/meta/llama-3.1-8b-instruct-fast",
    ],
    contextLimit: 32768,
    structuredOutput: "json_schema",
    quotaScope: "account_neurons_daily",
    freeTierSummary: "10,000 free Neurons/day across Workers AI (resets 00:00 UTC).",
    dataPolicyNote: "Serverless Workers AI endpoint; avoid sending private credentials.",
    defaultTimeoutMs: 7500,
  },
  openrouter: {
    id: "openrouter",
    displayName: "OpenRouter",
    baseUrl: "https://openrouter.ai/api/v1",
    credentialKeys: ["OPENROUTER_API_KEY"],
    supportedTasks: ["input_judge", "generate", "output_judge"],
    defaultModels: {
      input_judge: "meta-llama/llama-3.3-70b-instruct:free",
      generate: "meta-llama/llama-3.3-70b-instruct:free",
      output_judge: "meta-llama/llama-3.3-70b-instruct:free",
    },
    approvedFreeModels: [
      "google/gemma-4-31b-it:free",
      "meta-llama/llama-3.3-70b-instruct:free",
      "google/gemma-3-27b-it:free",
      "qwen/qwen3-32b:free",
      "mistralai/mistral-small-3.1-24b-instruct:free",
    ],
    contextLimit: 32768,
    structuredOutput: "json_object",
    quotaScope: "account_shared",
    freeTierSummary: "Shared account-wide free-model RPM/RPD limits (:free models only).",
    dataPolicyNote: "Subject to ZDR and upstream free-model provider policies.",
    defaultTimeoutMs: 7000,
  },
  sambanova: {
    id: "sambanova",
    displayName: "SambaNova Cloud",
    baseUrl: "https://api.sambanova.ai/v1",
    credentialKeys: ["SAMBANOVA_API_KEY"],
    supportedTasks: ["input_judge", "generate", "output_judge"],
    defaultModels: {
      input_judge: "Meta-Llama-3.3-70B-Instruct",
      generate: "Meta-Llama-3.3-70B-Instruct",
      output_judge: "Meta-Llama-3.3-70B-Instruct",
    },
    approvedFreeModels: [
      "Meta-Llama-3.3-70B-Instruct",
      "Meta-Llama-3.1-8B-Instruct",
      "gpt-oss-120b",
      "Qwen3-32B",
    ],
    contextLimit: 16384,
    structuredOutput: "json_object",
    quotaScope: "account_shared",
    freeTierSummary: "Free evaluation tier with tight RPM/RPD/TPD limits.",
    dataPolicyNote: "Public portfolio queries only.",
    defaultTimeoutMs: 6500,
  },
  zai: {
    id: "zai",
    displayName: "Z.AI",
    baseUrl: "https://api.z.ai/api/paas/v4",
    credentialKeys: ["ZAI_API_KEY"],
    supportedTasks: ["input_judge", "generate", "output_judge"],
    defaultModels: {
      input_judge: "glm-4.5-flash",
      generate: "glm-4.5-flash",
      output_judge: "glm-4.5-flash",
    },
    approvedFreeModels: ["glm-4.5-flash", "glm-4-flash"],
    contextLimit: 128000,
    structuredOutput: "json_object",
    quotaScope: "concurrency_per_model",
    freeTierSummary: "Flash tier ($0 input/output) governed by in-flight concurrency limits.",
    dataPolicyNote: "Public portfolio queries only.",
    defaultTimeoutMs: 7500,
  },
  typhoon: {
    id: "typhoon",
    displayName: "Typhoon",
    baseUrl: "https://api.opentyphoon.ai/v1",
    credentialKeys: ["TYPHOON_API_KEY"],
    supportedTasks: ["input_judge", "generate", "output_judge"],
    defaultModels: {
      input_judge: "typhoon-v2.5-30b-a3b-instruct",
      generate: "typhoon-v2.5-30b-a3b-instruct",
      output_judge: "typhoon-v2.5-30b-a3b-instruct",
    },
    approvedFreeModels: [
      "typhoon-v2.5-30b-a3b-instruct",
      "typhoon-v2.1-12b-instruct",
    ],
    contextLimit: 32768,
    structuredOutput: "json_object",
    quotaScope: "model_specific",
    freeTierSummary: "Free tier up to 5 RPS / 200 RPM per model.",
    dataPolicyNote: "Public portfolio queries only.",
    defaultTimeoutMs: 7500,
  },
};

export function isFreeModelApproved(
  providerId: CanalixProviderId,
  model: string,
  freeOnly: boolean,
): boolean {
  if (!freeOnly) return Boolean(model.trim());
  const entry = PROVIDER_REGISTRY[providerId];
  if (!entry) return false;
  if (providerId === "openrouter" && model.endsWith(":free")) {
    return entry.approvedFreeModels.includes(model);
  }
  return entry.approvedFreeModels.includes(model);
}

function resolveCredentials(
  providerId: CanalixProviderId,
  env: NodeJS.ProcessEnv,
): { ok: true; apiKey: string; baseUrl: string } | { ok: false; missing: string[] } {
  const entry = PROVIDER_REGISTRY[providerId];
  if (providerId === "cloudflare") {
    const accountId = env.CLOUDFLARE_ACCOUNT_ID?.trim();
    const token = env.CLOUDFLARE_API_TOKEN?.trim();
    const missing: string[] = [];
    if (!accountId || !/^[a-f0-9]{32}$/i.test(accountId)) missing.push("CLOUDFLARE_ACCOUNT_ID");
    if (!token) missing.push("CLOUDFLARE_API_TOKEN");
    if (missing.length) return { ok: false, missing };
    return {
      ok: true,
      apiKey: token!,
      baseUrl: `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/v1`,
    };
  }
  const keyVar = entry.credentialKeys[0];
  const key = env[keyVar]?.trim();
  if (!key) return { ok: false, missing: [keyVar] };
  return { ok: true, apiKey: key, baseUrl: entry.baseUrl };
}

function resolveModelForTask(
  providerId: CanalixProviderId,
  task: CanalixTask,
  env: NodeJS.ProcessEnv,
): string {
  const upper = providerId.toUpperCase();
  const taskSuffix =
    task === "input_judge" ? "INPUT_JUDGE_MODEL" : task === "output_judge" ? "OUTPUT_JUDGE_MODEL" : "MODEL";
  const specific = env[`${upper}_${taskSuffix}`]?.trim();
  if (specific) return specific;
  return PROVIDER_REGISTRY[providerId].defaultModels[task];
}

export function parsePoolList(
  raw: string | undefined,
  fallback: readonly CanalixProviderId[],
): CanalixProviderId[] {
  if (!raw?.trim()) return [...fallback];
  const seen = new Set<CanalixProviderId>();
  const out: CanalixProviderId[] = [];
  for (const part of raw.split(",")) {
    const id = part.trim().toLowerCase() as CanalixProviderId;
    if (!(id in PROVIDER_REGISTRY)) {
      throw Error(`Unknown provider in pool configuration: ${part.trim()}`);
    }
    if (!seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  return out;
}

export function resolveTaskPool(
  task: CanalixTask,
  env: NodeJS.ProcessEnv,
): ResolvedProviderRoute[] {
  const freeOnly = (env.CANALIX_FREE_ONLY ?? "true").trim() !== "false";
  const poolEnvKey =
    task === "input_judge"
      ? "CANALIX_INPUT_JUDGE_PROVIDERS"
      : task === "output_judge"
        ? "CANALIX_OUTPUT_JUDGE_PROVIDERS"
        : "CANALIX_GENERATION_PROVIDERS";

  const order = parsePoolList(env[poolEnvKey], DEFAULT_POOL_ORDER[task]);
  const routes: ResolvedProviderRoute[] = [];

  order.forEach((providerId, idx) => {
    const entry = PROVIDER_REGISTRY[providerId];
    if (!entry.supportedTasks.includes(task)) return;

    const enabledOverride = env[`CANALIX_${providerId.toUpperCase()}_ENABLED`]?.trim();
    if (enabledOverride === "false") return;

    const creds = resolveCredentials(providerId, env);
    if (!creds.ok) return;

    const model = resolveModelForTask(providerId, task, env);
    if (!isFreeModelApproved(providerId, model, freeOnly)) {
      throw Error(`Unapproved or non-free model "${model}" for provider "${providerId}"`);
    }

    const reasoningEffort =
      providerId === "groq" && task === "input_judge" && model === "openai/gpt-oss-20b"
        ? "low"
        : undefined;

    routes.push({
      providerId,
      task,
      model,
      baseUrl: creds.baseUrl,
      apiKey: creds.apiKey,
      priority: idx + 1,
      timeoutMs: entry.defaultTimeoutMs,
      contextLimit: entry.contextLimit,
      structuredOutput: entry.structuredOutput,
      quotaScope: entry.quotaScope,
      ...(reasoningEffort ? { reasoningEffort } : {}),
    });
  });

  return routes;
}

export function inspectProviderConfiguration(env: NodeJS.ProcessEnv) {
  const freeOnly = (env.CANALIX_FREE_ONLY ?? "true").trim() !== "false";
  return ALL_PROVIDER_IDS.map((id) => {
    const entry = PROVIDER_REGISTRY[id];
    const creds = resolveCredentials(id, env);
    const models = {
      input_judge: resolveModelForTask(id, "input_judge", env),
      generate: resolveModelForTask(id, "generate", env),
      output_judge: resolveModelForTask(id, "output_judge", env),
    };
    return {
      id,
      displayName: entry.displayName,
      configured: creds.ok,
      missingCredentials: creds.ok ? [] : creds.missing,
      enabledByFlag: env[`CANALIX_${id.toUpperCase()}_ENABLED`]?.trim() !== "false",
      freeOnlyCompliant:
        isFreeModelApproved(id, models.input_judge, freeOnly) &&
        isFreeModelApproved(id, models.generate, freeOnly) &&
        isFreeModelApproved(id, models.output_judge, freeOnly),
      models,
      quotaScope: entry.quotaScope,
      structuredOutput: entry.structuredOutput,
      freeTierSummary: entry.freeTierSummary,
    };
  });
}
