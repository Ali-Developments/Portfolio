"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import gsap from "gsap";
import {
  CANALIX_CONTEXTS,
  CANALIX_IDENTITY,
  mapPresentationStateToExpression,
  parseCanalixContext,
  type CanalixContextId,
  type CanalixExpression,
} from "@/config/canalix";
import {
  ASK_ALI_LIMITS,
  detectMessageLanguage,
  type AskAliHistoryTurn,
  type AskAliResponseMode,
} from "@/lib/ask-ali/contract";
import {
  AskAliClientError,
  sendAskAliMessage,
} from "@/lib/ask-ali/client";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { CanalixCharacter } from "./CanalixCharacter";
import { CanalixAvatar } from "./CanalixAvatar";
import { MiniAgent } from "./MiniAgent";
import { SafeMarkdown } from "@/components/ask-ali/SafeMarkdown";

interface ConversationMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  language: "en" | "ar";
  mode?: AskAliResponseMode;
  expression?: CanalixExpression;
}

interface ErrorNotice {
  code: string;
  message: string;
  retryable: boolean;
  failedPrompt: string;
  language: "en" | "ar";
  retryAfterSeconds?: number;
}

export function CanalixChatExperience() {
  const searchParams = useSearchParams();
  const initialContext = parseCanalixContext(searchParams.get("context"));
  const { motionReduced } = useMotionPreference();

  const [activeContextId, setActiveContextId] =
    useState<CanalixContextId>(initialContext);
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [errorNotice, setErrorNotice] = useState<ErrorNotice | null>(null);
  const [retryCountdown, setRetryCountdown] = useState(0);
  const [canalixExpression, setCanalixExpression] =
    useState<CanalixExpression>("welcome");

  const abortRef = useRef<AbortController | null>(null);
  const settleTimerRef = useRef<number | null>(null);
  const lastSubmitRef = useRef<{ text: string; at: number }>({ text: "", at: 0 });
  const threadEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const lastMsgRef = useRef<HTMLElement | null>(null);
  const workspaceRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setActiveContextId(parseCanalixContext(searchParams.get("context")));
  }, [searchParams]);

  // Monitor browser online/offline state cleanly
  useEffect(() => {
    const syncOnline = () => setIsOffline(!navigator.onLine);
    syncOnline();
    window.addEventListener("online", syncOnline);
    window.addEventListener("offline", syncOnline);
    return () => {
      window.removeEventListener("online", syncOnline);
      window.removeEventListener("offline", syncOnline);
    };
  }, []);

  // Gentle welcome -> idle settle on first visit
  useEffect(() => {
    if (messages.length > 0 || isLoading || errorNotice || isOffline) return;
    if (draft.trim().length > 0) {
      setCanalixExpression("listening");
      return;
    }
    setCanalixExpression("welcome");
    const timer = window.setTimeout(() => {
      setCanalixExpression((curr) => (curr === "welcome" ? "idle" : curr));
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [draft, messages.length, isLoading, errorNotice, isOffline]);

  // Cleanup timers and in-flight requests on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
      }
    };
  }, []);

  // Smooth GSAP reveal for active conversation turns
  useEffect(() => {
    if (messages.length === 0 && !isLoading) return;
    threadEndRef.current?.scrollIntoView({
      behavior: motionReduced ? "auto" : "smooth",
      block: "end",
    });

    if (motionReduced || !lastMsgRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        lastMsgRef.current,
        { autoAlpha: 0, y: 12 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.38,
          ease: "power3.out",
          clearProps: "transform,opacity,visibility",
        },
      );
    }, workspaceRef);
    return () => ctx.revert();
  }, [messages.length, isLoading, motionReduced]);

  const scheduleSettle = useCallback((next: CanalixExpression, delayMs: number) => {
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
    }
    settleTimerRef.current = window.setTimeout(() => {
      settleTimerRef.current = null;
      setCanalixExpression(next);
    }, delayMs);
  }, []);

  const submitPrompt = useCallback(
    async (rawText: string, retry = false) => {
      const trimmed = rawText.trim();
      if (!trimmed || isLoading || abortRef.current) return;
      const now = Date.now();
      if (!retry && lastSubmitRef.current.text === trimmed && now - lastSubmitRef.current.at < 800) {
        return;
      }
      lastSubmitRef.current = { text: trimmed, at: now };

      if (trimmed.length > ASK_ALI_LIMITS.maxMessageChars) {
        setCanalixExpression("error");
        setErrorNotice({
          code: "INVALID_INPUT",
          message: `Keep questions within ${ASK_ALI_LIMITS.maxMessageChars} characters.`,
          retryable: false,
          failedPrompt: trimmed,
          language: detectMessageLanguage(trimmed),
        });
        return;
      }

      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
        settleTimerRef.current = null;
      }

      const controller = new AbortController();
      abortRef.current = controller;

      const userLang = detectMessageLanguage(trimmed);
      const baseMessages =
        !retry && errorNotice && messages.length > 0 && messages[messages.length - 1].role === "user"
          ? messages.slice(0, -1)
          : retry
            ? messages.slice(0, -1)
            : messages;
      const historyPayload: AskAliHistoryTurn[] = baseMessages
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
      setCanalixExpression(mapPresentationStateToExpression("processing"));

      try {
        const res = await sendAskAliMessage(
          {
            message: trimmed,
            history: historyPayload,
            localeHint: "auto",
            contextId: activeContextId,
          },
          controller.signal,
        );

        if (controller.signal.aborted) return;
        const mappedExpression = res.presentationState
          ? mapPresentationStateToExpression(res.presentationState)
          : "responding";

        const assistantTurn: ConversationMessage = {
          id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          role: "assistant",
          content: res.reply,
          language: res.language,
          mode: res.mode,
          expression: mappedExpression,
        };

        setMessages((prev) => [...prev, assistantTurn]);
        setCanalixExpression(mappedExpression);

        if (mappedExpression !== "protected") {
          scheduleSettle("success", 500);
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setCanalixExpression("error");
        if (err instanceof AskAliClientError) {
          setRetryCountdown(err.retryAfterSeconds ?? 0);
          setErrorNotice({
            code: err.code,
            message: err.message,
            retryable: err.retryable,
            failedPrompt: trimmed,
            language: userLang,
            retryAfterSeconds: err.retryAfterSeconds,
          });
        } else {
          setRetryCountdown(0);
          setErrorNotice({
            code: "INTERNAL_ERROR",
            message: userLang === "ar"
              ? "كاناليكس غير متاح مؤقتًا. أعد المحاولة بعد قليل أو تصفح المشاريع مباشرة."
              : "Canalix is temporarily unavailable. Try again shortly or explore the orbital portfolio directly.",
            retryable: true,
            failedPrompt: trimmed,
            language: userLang,
          });
        }
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
          setIsLoading(false);
        }
      }
    },
    [activeContextId, isLoading, messages, scheduleSettle],
  );

  const handleNewConversation = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
    setMessages([]);
    setDraft("");
    setErrorNotice(null);
    setIsLoading(false);
    setCanalixExpression("welcome");
    textareaRef.current?.focus();
  }, []);

  useEffect(() => {
    if (retryCountdown <= 0) return;
    const timer = window.setInterval(() => {
      setRetryCountdown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [retryCountdown]);

  const handleRetry = useCallback(() => {
    if (!errorNotice || retryCountdown > 0) return;
    const retryText = errorNotice.failedPrompt;
    setMessages((prev) =>
      prev.length > 0 && prev[prev.length - 1].role === "user"
        ? prev.slice(0, -1)
        : prev,
    );
    setErrorNotice(null);
    void submitPrompt(retryText, true);
  }, [errorNotice, retryCountdown, submitPrompt]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!event.nativeEvent.isComposing && event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submitPrompt(draft);
    }
  };

  const hasConversation = messages.length > 0;
  const activeContext = CANALIX_CONTEXTS[activeContextId];
  const remainingChars = ASK_ALI_LIMITS.maxMessageChars - draft.length;
  const liveExpression: CanalixExpression = isOffline
    ? "offline"
    : isLoading
      ? canalixExpression
      : errorNotice
        ? "error"
        : draft.trim().length > 0 && hasConversation
          ? "listening"
          : canalixExpression;

  return (
    <section
      ref={workspaceRef}
      className="canalix-workspace"
      data-expression={liveExpression}
      data-mode={hasConversation ? "active" : "welcome"}
      aria-label="Canalix Agent — AI Portfolio Companion"
    >
      {!hasConversation ? (
        /* INITIAL WELCOME STATE — Hero Canalix + Orbiting Mini-Agents */
        <div className="canalix-welcome-stage">
          <div className="canalix-hero-orbit-stage" aria-hidden="true">
            <div className="canalix-orbit-track canalix-orbit-track--outer" />
            <div className="canalix-orbit-track canalix-orbit-track--inner" />

            <div className="canalix-satellite-orbit canalix-satellite-orbit--1">
              <MiniAgent tone="primary" size={18} active={isLoading} />
            </div>
            <div className="canalix-satellite-orbit canalix-satellite-orbit--2">
              <MiniAgent tone="pearl" size={16} active={isLoading} />
            </div>
            <div className="canalix-satellite-orbit canalix-satellite-orbit--3">
              <MiniAgent tone="secondary" size={15} active={isLoading} />
            </div>

            <CanalixCharacter
              expression={liveExpression}
              size={148}
              trackPointer
              showRings
            />
          </div>

          <header className="canalix-welcome-copy">
            <p className="editorial-kicker">{CANALIX_IDENTITY.tagline}</p>
            <h1 className="canalix-welcome-title">{CANALIX_IDENTITY.heading}</h1>
            <p className="canalix-welcome-intro">
              {CANALIX_IDENTITY.introduction}
            </p>
            <p className="canalix-disclosure">{CANALIX_IDENTITY.disclosure}</p>
          </header>

          {activeContextId !== "home" && (
            <div className="canalix-context-pill">
              <span>Context: {activeContext.label}</span>
              <button
                type="button"
                className="canalix-context-reset"
                onClick={() => setActiveContextId("home")}
              >
                Show all topics
              </button>
            </div>
          )}

          <div className="canalix-topics-block">
            <p className="ask-prompts-label">{activeContext.introNote}</p>
            <div className="ask-prompts-grid">
              {activeContext.prompts.map((item) => (
                <button
                  key={item.prompt}
                  type="button"
                  className="canalix-topic-card"
                  disabled={isLoading}
                  onMouseEnter={() => {
                    if (!isLoading && !draft.trim()) {
                      setCanalixExpression("curious");
                    }
                  }}
                  onMouseLeave={() => {
                    if (!isLoading && !draft.trim()) {
                      setCanalixExpression("idle");
                    }
                  }}
                  onClick={() => void submitPrompt(item.prompt)}
                >
                  <span className="canalix-topic-heading">{item.topic}</span>
                  <span className="canalix-topic-prompt">{item.prompt}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* ACTIVE CONVERSATION STATE — Compact Docked Canalix + Animated Avatars */
        <>
          <header className="canalix-active-header">
            <div className="canalix-dock-cluster">
              <CanalixCharacter
                expression={liveExpression}
                size={68}
                trackPointer={false}
                showRings
              />
              <div>
                <p className="editorial-kicker">{CANALIX_IDENTITY.agentName}</p>
                <h1 className="canalix-active-title">
                  {CANALIX_IDENTITY.characterName}
                </h1>
                <p className="canalix-active-sub">
                  AI portfolio companion · not Ali directly
                  {activeContextId !== "home"
                    ? ` · ${activeContext.label}`
                    : ""}
                </p>
              </div>
            </div>

            <div className="ask-header-actions">
              <button
                type="button"
                className="minimal-control-btn"
                onClick={handleNewConversation}
              >
                New conversation
              </button>
            </div>
          </header>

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
                        <CanalixAvatar
                          expression={msg.expression ?? "responding"}
                          size={26}
                        />
                        <span>Canalix</span>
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
                <CanalixAvatar expression={liveExpression} size={26} />
                <div className="canalix-thinking-copy">
                  <span>Canalix is preparing a response…</span>
                  <span className="canalix-mini-signals" aria-hidden="true">
                    <MiniAgent size={14} active tone="primary" />
                    <MiniAgent size={14} active tone="pearl" />
                    <MiniAgent size={14} active tone="secondary" />
                  </span>
                </div>
              </div>
            )}

            {errorNotice && (
              <div
                className="ask-error-card"
                role="alert"
                dir={errorNotice.language === "ar" ? "rtl" : "ltr"}
              >
                <div className="canalix-error-lead">
                  <CanalixAvatar expression="error" size={32} />
                  <div>
                    <p className="ask-error-title">
                      {errorNotice.language === "ar" ? "كاناليكس غير متاح حاليًا" : "Canalix unavailable"}
                    </p>
                    <p className="ask-error-text">{errorNotice.message}</p>
                  </div>
                </div>
                {errorNotice.retryable && (
                  <button
                    type="button"
                    className="minimal-control-btn"
                    disabled={retryCountdown > 0}
                    onClick={handleRetry}
                  >
                    {retryCountdown > 0
                      ? errorNotice.language === "ar"
                        ? `أعد المحاولة خلال ${retryCountdown} ثانية`
                        : `Try again in ${retryCountdown}s`
                      : errorNotice.language === "ar"
                        ? "أعد المحاولة"
                        : "Try again"}
                  </button>
                )}
              </div>
            )}

            <div ref={threadEndRef} />
          </div>
        </>
      )}

      <form
        className="ask-composer"
        onSubmit={(event) => {
          event.preventDefault();
          void submitPrompt(draft);
        }}
      >
        <label htmlFor="canalix-input" className="sr-only">
          Ask Canalix about Ali Mostafa&apos;s projects, experience, or research
          in English or Arabic
        </label>
        <textarea
          ref={textareaRef}
          id="canalix-input"
          className="ask-composer-input"
          dir="auto"
          rows={2}
          maxLength={ASK_ALI_LIMITS.maxMessageChars}
          placeholder="Ask Canalix about Ali's projects, Agentic AI work, or background — English or Arabic…"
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
