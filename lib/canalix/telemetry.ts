// Privacy-safe operational metadata. Never pass message text, evidence, answers,
// provider content, reasoning, credentials or client addresses to this module.
type Stage = "input" | "output";

export type CanalixEvent =
  | {
      event: "guard";
      stage: Stage;
      model: string;
      outcome: "allow" | "deny" | "contract_error" | "http_error" | "network_error";
      reason?: string;
      status?: number;
      finish?: string;
      promptTokens?: number;
      completionTokens?: number;
      reasoningTokens?: number;
      latencyMs: number;
    }
  | {
      event: "generate";
      provider: string;
      model: string;
      outcome: "ok" | "contract_error" | "http_error" | "network_error" | "timeout";
      reason?: string;
      status?: number;
      finish?: string;
      completionTokens?: number;
      latencyMs: number;
    }
  | {
      event: "fallback";
      task: "input_judge" | "generate" | "output_judge";
      fromProvider?: string;
      provider: string;
      model: string;
      attempt: number;
      latencyMs: number;
    }
  | {
      event: "failover_error";
      task: "input_judge" | "generate" | "output_judge";
      provider: string;
      model: string;
      attempt: number;
      reason?: string;
      status?: number;
      latencyMs: number;
    }
  | { event: "request"; status: number; code?: string; state?: string; latencyMs: number };

export type Usage = { promptTokens?: number; completionTokens?: number; reasoningTokens?: number };

const count = (value: unknown) =>
  typeof value === "number" && Number.isInteger(value) && value >= 0 && value < 1e7 ? value : undefined;

export function readUsage(result: unknown): Usage {
  const usage = (result as { usage?: Record<string, unknown> } | null)?.usage;
  if (!usage || typeof usage !== "object") return {};
  const details = usage.completion_tokens_details as Record<string, unknown> | undefined;
  return {
    promptTokens: count(usage.prompt_tokens),
    completionTokens: count(usage.completion_tokens),
    reasoningTokens: count(details?.reasoning_tokens),
  };
}

export function telemetryEnabled(env: NodeJS.ProcessEnv) {
  const mode = env.CANALIX_DIAGNOSTICS ?? "off";
  if (mode !== "off" && mode !== "metadata") throw Error("Invalid diagnostics mode");
  return mode === "metadata";
}

export function emit(env: NodeJS.ProcessEnv, record: CanalixEvent) {
  if (!telemetryEnabled(env)) return;
  const clean: Record<string, string | number> = { ts: new Date().toISOString() };
  for (const [key, value] of Object.entries(record)) {
    if (typeof value === "number" && Number.isFinite(value)) clean[key] = Math.round(value);
    else if (typeof value === "string" && /^[\w./:-]{1,80}$/.test(value)) clean[key] = value;
  }
  console.info("canalix " + JSON.stringify(clean));
}

