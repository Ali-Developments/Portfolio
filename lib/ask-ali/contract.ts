import type {
  CanalixContextId,
  CanalixPresentationState,
} from "../../config/canalix";

const ALLOWED_CONTEXT_IDS: ReadonlySet<CanalixContextId> = new Set([
  "home",
  "devsim-ai",
  "studentops-ai",
  "petronarm-ai",
  "about-me",
  "technical-expertise",
  "contact",
]);

export const ASK_ALI_ENDPOINT = "/api/ask-ali" as const;

export const ASK_ALI_LIMITS = {
  maxMessageChars: 1000,
  maxHistoryTurns: 12,
  maxTurnChars: 2000,
  requestTimeoutMs: 20_000,
} as const;

export type AskAliRole = "user" | "assistant";

export interface AskAliHistoryTurn {
  role: AskAliRole;
  content: string;
}

export interface AskAliRequest {
  message: string;
  history: AskAliHistoryTurn[];
  localeHint?: "en" | "ar" | "auto";
  contextId?: CanalixContextId;
}

export type AskAliResponseMode = "live" | "mock-development";

export interface AskAliResponse {
  reply: string;
  mode: AskAliResponseMode;
  language: "en" | "ar";
  presentationState?: CanalixPresentationState;
  sources?: string[];
  disclaimer?: string;
}

export type AskAliErrorCode =
  | "INVALID_INPUT"
  | "RATE_LIMITED"
  | "SCOPE_BLOCKED"
  | "GUARD_UNAVAILABLE"
  | "PROVIDER_UNAVAILABLE"
  | "TIMEOUT"
  | "INTERNAL_ERROR";

export interface AskAliErrorPayload {
  error: {
    code: AskAliErrorCode;
    message: string;
    retryable: boolean;
    retryAfterSeconds?: number;
  };
}

export const SUGGESTED_QUESTIONS: readonly string[] = [
  "What is Ali's experience with Agentic AI?",
  "Tell me about DevSim AI.",
  "What is StudentOps AI?",
  "What is PetroNarm AI?",
  "What are Ali's research interests?",
  "What technologies does Ali specialize in?",
  "How can I contact Ali?",
] as const;

export function detectMessageLanguage(text: string): "en" | "ar" {
  return /[\u0600-\u06FF]/.test(text) ? "ar" : "en";
}

export interface ValidationResult {
  ok: true;
  sanitized: AskAliRequest;
}

export interface ValidationFailure {
  ok: false;
  code: "INVALID_INPUT";
  message: string;
}

export function validateAskAliRequest(
  payload: unknown,
): ValidationResult | ValidationFailure {
  if (!payload || typeof payload !== "object") {
    return {
      ok: false,
      code: "INVALID_INPUT",
      message: "Enter a question to start the conversation.",
    };
  }

  const candidate = payload as Partial<AskAliRequest>;
  if (typeof candidate.message !== "string") {
    return {
      ok: false,
      code: "INVALID_INPUT",
      message: "Message must be plain text.",
    };
  }

  const trimmed = candidate.message.trim();
  if (!trimmed) {
    return {
      ok: false,
      code: "INVALID_INPUT",
      message: "Please enter a question before sending.",
    };
  }

  if (trimmed.length > ASK_ALI_LIMITS.maxMessageChars) {
    return {
      ok: false,
      code: "INVALID_INPUT",
      message: `Questions must be ${ASK_ALI_LIMITS.maxMessageChars} characters or fewer.`,
    };
  }

  const rawHistory = Array.isArray(candidate.history) ? candidate.history : [];
  const boundedHistory: AskAliHistoryTurn[] = [];

  for (const turn of rawHistory.slice(-ASK_ALI_LIMITS.maxHistoryTurns)) {
    if (
      !turn ||
      typeof turn !== "object" ||
      (turn.role !== "user" && turn.role !== "assistant") ||
      typeof turn.content !== "string"
    ) {
      return {
        ok: false,
        code: "INVALID_INPUT",
        message: "Conversation history format is invalid.",
      };
    }

    const cleanTurn = turn.content.trim();
    if (!cleanTurn) continue;
    boundedHistory.push({
      role: turn.role,
      content: cleanTurn.slice(0, ASK_ALI_LIMITS.maxTurnChars),
    });
  }

  const localeHint =
    candidate.localeHint === "en" ||
    candidate.localeHint === "ar" ||
    candidate.localeHint === "auto"
      ? candidate.localeHint
      : "auto";

  // Strictly validate optional contextId against the static allowlist (never inject raw page content)
  const rawContext =
    typeof candidate.contextId === "string"
      ? (candidate.contextId.trim().toLowerCase() as CanalixContextId)
      : "home";
  const contextId: CanalixContextId = ALLOWED_CONTEXT_IDS.has(rawContext)
    ? rawContext
    : "home";

  return {
    ok: true,
    sanitized: {
      message: trimmed,
      history: boundedHistory,
      localeHint,
      contextId,
    },
  };
}

export function isSafeMarkdownHref(href: string): boolean {
  const trimmed = href.trim();
  if (!trimmed || /[\\\u0000-\u001f]/.test(trimmed)) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "mailto:";
  } catch {
    return false;
  }
}
