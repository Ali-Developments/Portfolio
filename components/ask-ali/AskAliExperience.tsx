"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import {
  ASK_ALI_LIMITS,
  SUGGESTED_QUESTIONS,
  detectMessageLanguage,
  type AskAliHistoryTurn,
  type AskAliResponseMode,
} from "@/lib/ask-ali/contract";
import {
  ACTIVE_ASK_ALI_TRANSPORT,
  AskAliClientError,
  sendAskAliMessage,
} from "@/lib/ask-ali/client";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { AskAliCoreEmblem } from "./AskAliCoreEmblem";
import { SafeMarkdown } from "./SafeMarkdown";

interface ConversationMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  language: "en" | "ar";
  mode?: AskAliResponseMode;
  sources?: string[];
}

interface ErrorNotice {
  code: string;
  message: string;
  retryable: boolean;
  failedPrompt: string;
}

export function AskAliExperience() {
  const reducedMotion = useReducedMotion();
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorNotice, setErrorNotice] = useState<ErrorNotice | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const threadEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const lastMsgRef = useRef<HTMLElement | null>(null);

  // Abort any in-flight request cleanly on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  // Scroll softly to latest turn and animate new message arrival
  useEffect(() => {
    if (messages.length === 0 && !isLoading) return;
    threadEndRef.current?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "end",
    });

    if (reducedMotion || !lastMsgRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        lastMsgRef.current,
        { autoAlpha: 0, y: 10 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.36,
          ease: "power3.out",
          clearProps: "transform,opacity,visibility",
        },
      );
    });
    return () => ctx.revert();
  }, [messages.length, isLoading, reducedMotion]);

  const submitPrompt = useCallback(
    async (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed || isLoading) return;

      if (trimmed.length > ASK_ALI_LIMITS.maxMessageChars) {
        setErrorNotice({
          code: "INVALID_INPUT",
          message: `Keep questions within ${ASK_ALI_LIMITS.maxMessageChars} characters.`,
          retryable: false,
          failedPrompt: trimmed,
        });
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const userLang = detectMessageLanguage(trimmed);
      const historyPayload: AskAliHistoryTurn[] = messages
        .slice(-ASK_ALI_LIMITS.maxHistoryTurns)
        .map((m) => ({ role: m.role, content: m.content }));

      const userTurn: ConversationMessage = {
        id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        role: "user",
        content: trimmed,
        language: userLang,
      };

      setErrorNotice(null);
      setDraft("");
      setMessages((prev) => [...prev, userTurn]);
      setIsLoading(true);

      try {
        const res = await sendAskAliMessage(
          {
            message: trimmed,
            history: historyPayload,
            localeHint: "auto",
          },
          controller.signal,
        );

        const assistantTurn: ConversationMessage = {
          id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          role: "assistant",
          content: res.reply,
          language: res.language,
          mode: res.mode,
          sources: res.sources,
        };

        setMessages((prev) => [...prev, assistantTurn]);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        if (err instanceof AskAliClientError) {
          setErrorNotice({
            code: err.code,
            message: err.message,
            retryable: err.retryable,
            failedPrompt: trimmed,
          });
        } else {
          setErrorNotice({
            code: "INTERNAL_ERROR",
            message:
              "Ask Ali is temporarily unavailable. Try again shortly or explore the orbital portfolio directly.",
            retryable: true,
            failedPrompt: trimmed,
          });
        }
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
        setIsLoading(false);
      }
    },
    [isLoading, messages],
  );

  const handleNewConversation = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setMessages([]);
    setDraft("");
    setErrorNotice(null);
    setIsLoading(false);
    textareaRef.current?.focus();
  }, []);

  const handleRetry = useCallback(() => {
    if (!errorNotice) return;
    const retryText = errorNotice.failedPrompt;
    // Remove the unanswered trailing user turn before retrying cleanly
    setMessages((prev) =>
      prev.length > 0 && prev[prev.length - 1].role === "user"
        ? prev.slice(0, -1)
        : prev,
    );
    setErrorNotice(null);
    void submitPrompt(retryText);
  }, [errorNotice, submitPrompt]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submitPrompt(draft);
    }
  };

  const hasConversation = messages.length > 0;
  const remainingChars = ASK_ALI_LIMITS.maxMessageChars - draft.length;
  const coreState = isLoading ? "thinking" : errorNotice ? "error" : "idle";

  return (
    <section className="ask-workspace" aria-label="Ask Ali Portfolio Assistant">
      <header className="ask-header">
        <div className="ask-header-top">
          <div className="ask-identity-cluster">
            <AskAliCoreEmblem state={coreState} size="hero" />
            <div>
              <p className="editorial-kicker">Central Intelligence Core</p>
              <h1 className="ask-title">Ask Ali</h1>
              <p className="ask-disclosure">
                AI portfolio assistant grounded in Ali Mostafa&apos;s publicly
                approved work — not Ali directly. Supports English &amp; Arabic.
              </p>
            </div>
          </div>

          <div className="ask-header-actions">
            {hasConversation && (
              <button
                type="button"
                className="minimal-control-btn"
                onClick={handleNewConversation}
              >
                New conversation
              </button>
            )}
          </div>
        </div>

        {ACTIVE_ASK_ALI_TRANSPORT === "mock-development" && (
          <div className="ask-mode-banner" role="note">
            <span className="ask-mode-dot" aria-hidden="true" />
            <span>
              Development preview mode — responses are served by a local mock
              adapter until the server-side{" "}
              <code>POST /api/ask-ali</code> backend and security guard are
              connected.
            </span>
          </div>
        )}
      </header>

      <div className="ask-stage">
        {!hasConversation ? (
          <div className="ask-empty-state">
            <p className="ask-prompts-label">Suggested questions</p>
            <div className="ask-prompts-grid">
              {SUGGESTED_QUESTIONS.map((question) => (
                <button
                  key={question}
                  type="button"
                  className="ask-prompt-btn"
                  disabled={isLoading}
                  onClick={() => void submitPrompt(question)}
                >
                  <span>{question}</span>
                  <span className="ask-prompt-arrow" aria-hidden="true">
                    ↗
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div
            className="ask-thread"
            role="log"
            aria-live="polite"
            aria-relevant="additions"
          >
            {messages.map((msg, idx) => {
              const isLast = idx === messages.length - 1;
              return (
                <article
                  key={msg.id}
                  ref={isLast ? lastMsgRef : undefined}
                  className={`ask-turn ask-turn--${msg.role}`}
                  dir={msg.language === "ar" ? "rtl" : "ltr"}
                >
                  <div className="ask-turn-meta" dir="ltr">
                    {msg.role === "assistant" ? (
                      <>
                        <AskAliCoreEmblem state="idle" size="inline" />
                        <span>Ask Ali</span>
                        {msg.mode === "mock-development" && (
                          <span className="ask-turn-badge">Dev mock</span>
                        )}
                      </>
                    ) : (
                      <span>You</span>
                    )}
                  </div>

                  <div className="ask-turn-body">
                    {msg.role === "assistant" ? (
                      <SafeMarkdown content={msg.content} />
                    ) : (
                      <p className="ask-user-text">{msg.content}</p>
                    )}
                  </div>
                </article>
              );
            })}

            {isLoading && (
              <div className="ask-thinking" role="status" aria-live="polite">
                <AskAliCoreEmblem state="thinking" size="inline" />
                <span>Consulting Ali&apos;s public portfolio knowledge…</span>
              </div>
            )}

            {errorNotice && (
              <div className="ask-error-card" role="alert">
                <div>
                  <p className="ask-error-title">Assistant unavailable</p>
                  <p className="ask-error-text">{errorNotice.message}</p>
                </div>
                {errorNotice.retryable && (
                  <button
                    type="button"
                    className="minimal-control-btn"
                    onClick={handleRetry}
                  >
                    Try again
                  </button>
                )}
              </div>
            )}

            <div ref={threadEndRef} />
          </div>
        )}
      </div>

      <form
        className="ask-composer"
        onSubmit={(event) => {
          event.preventDefault();
          void submitPrompt(draft);
        }}
      >
        <label htmlFor="ask-ali-input" className="sr-only">
          Ask a question about Ali Mostafa&apos;s work in English or Arabic
        </label>
        <textarea
          ref={textareaRef}
          id="ask-ali-input"
          className="ask-composer-input"
          dir="auto"
          rows={2}
          maxLength={ASK_ALI_LIMITS.maxMessageChars}
          placeholder="Ask about Ali's agentic systems, projects, or background — English or Arabic…"
          value={draft}
          disabled={isLoading}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
        />

        <div className="ask-composer-bar">
          <span className="ask-composer-hint">
            {remainingChars <= 160
              ? `${remainingChars} characters remaining`
              : "Enter to send · Shift+Enter for new line"}
          </span>

          <button
            type="submit"
            className="btn-primary ask-send-btn"
            disabled={isLoading || !draft.trim()}
          >
            {isLoading ? "Thinking…" : "Send"}
          </button>
        </div>
      </form>
    </section>
  );
}
