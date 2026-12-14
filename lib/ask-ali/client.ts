import {
  ASK_ALI_ENDPOINT,
  ASK_ALI_LIMITS,
  validateAskAliRequest,
  type AskAliErrorPayload,
  type AskAliRequest,
  type AskAliResponse,
} from "./contract";
export const ACTIVE_ASK_ALI_TRANSPORT: AskAliResponse["mode"] | "api" = "api";

export class AskAliClientError extends Error {
  readonly code: AskAliErrorPayload["error"]["code"];
  readonly retryable: boolean;
  readonly retryAfterSeconds?: number;

  constructor(
    code: AskAliClientError["code"],
    message: string,
    retryable: boolean,
    retryAfterSeconds?: number,
  ) {
    super(message);
    this.code = code;
    this.retryable = retryable;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export async function postAskAliApi(
  request: AskAliRequest,
  externalSignal?: AbortSignal,
): Promise<AskAliResponse> {
  externalSignal?.throwIfAborted();
  const controller = new AbortController();
  const timeout = window.setTimeout(
    () => controller.abort(),
    ASK_ALI_LIMITS.requestTimeoutMs,
  );

  const onExternalAbort = () => controller.abort();
  externalSignal?.addEventListener("abort", onExternalAbort, { once: true });

  try {
    const response = await fetch(ASK_ALI_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(request),
      signal: controller.signal,
    });

    if (!response.ok) {
      let parsed: AskAliErrorPayload | null = null;
      try {
        parsed = (await response.json()) as AskAliErrorPayload;
      } catch {
        parsed = null;
      }

      const code = parsed?.error?.code ??
        (response.status === 429
          ? "RATE_LIMITED"
          : response.status === 503
            ? "PROVIDER_UNAVAILABLE"
            : "INTERNAL_ERROR");

      const message =
        parsed?.error?.message ??
        "Ask Ali is temporarily unavailable. Please try again in a moment.";
      const retryable = parsed?.error?.retryable ?? response.status >= 500;
      const headerRetry = Number(response.headers.get("retry-after"));
      const retryAfterSeconds = parsed?.error?.retryAfterSeconds ??
        (response.status === 429 && Number.isFinite(headerRetry) && headerRetry > 0
          ? Math.ceil(headerRetry)
          : undefined);
      throw new AskAliClientError(code, message, retryable, retryAfterSeconds);
    }

    const data = (await response.json()) as Partial<AskAliResponse>;
    if (typeof data.reply !== "string" || !data.reply.trim() || data.reply.length > 1800 ||
        data.mode !== "live" || !["en", "ar"].includes(data.language ?? "") ||
        !["protected", "responding", "success"].includes(data.presentationState ?? "")) {
      throw new AskAliClientError(
        "INTERNAL_ERROR",
        "Received an empty response from the assistant. Please try again.",
        true,
      );
    }

    return {
      reply: data.reply,
      mode: "live",
      language: data.language === "ar" ? "ar" : "en",
      presentationState: data.presentationState,
      sources: Array.isArray(data.sources) ? data.sources : undefined,
      disclaimer:
        typeof data.disclaimer === "string" ? data.disclaimer : undefined,
    };
  } catch (error) {
    if (error instanceof AskAliClientError) {
      throw error;
    }
    if (error instanceof DOMException && error.name === "AbortError") {
      if (externalSignal?.aborted) {
        throw error;
      }
      throw new AskAliClientError(
        "TIMEOUT",
        "The request timed out. Please try again.",
        true,
      );
    }
    throw new AskAliClientError(
      "PROVIDER_UNAVAILABLE",
      "Unable to reach the assistant right now. Check your connection or try again shortly.",
      true,
    );
  } finally {
    window.clearTimeout(timeout);
    externalSignal?.removeEventListener("abort", onExternalAbort);
  }
}

export async function sendAskAliMessage(
  payload: AskAliRequest,
  signal?: AbortSignal,
): Promise<AskAliResponse> {
  const checked = validateAskAliRequest(payload);
  if (!checked.ok) {
    throw new AskAliClientError(checked.code, checked.message, false);
  }

  return postAskAliApi(checked.sanitized, signal);
}
