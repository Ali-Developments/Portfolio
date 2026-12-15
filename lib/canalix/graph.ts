import { Annotation, END, START, StateGraph } from "@langchain/langgraph";
import { detectMessageLanguage, validateAskAliRequest, type AskAliRequest, type AskAliResponse } from "../ask-ali/contract.ts";
import { classifyAssistantIntent, classifyOutOfScopeIntent, hasUnsafeControlChars, isEgyptianArabic, restricted, retrieve, selectTopics, type Evidence } from "./knowledge.ts";
import type { Providers, limits } from "./providers.ts";

type Budget = ReturnType<typeof limits>;
type Outcome = "invalid" | "protected" | "out_of_scope" | "unverified" | "unknown" | "approved" | "assistant";
const State = Annotation.Root({
  raw: Annotation<unknown>(),
  input: Annotation<AskAliRequest>(),
  language: Annotation<"en" | "ar">(),
  topics: Annotation<string[]>(),
  evidence: Annotation<Evidence[]>(),
  draft: Annotation<string>(),
  outcome: Annotation<Outcome>(),
  final: Annotation<AskAliResponse>(),
});
type S = typeof State.State;

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return Boolean(val) && typeof val === "object" && Object.getPrototypeOf(val) === Object.prototype;
}

function validate(raw: unknown, budget: Budget) {
  if (!isPlainObject(raw)) return null;
  const checked = validateAskAliRequest(raw);
  if (!checked.ok) return null;
  const r = raw as unknown as AskAliRequest;
  if (Object.keys(r).some(k => !["message","history","localeHint","contextId"].includes(k)) ||
      hasUnsafeControlChars(r.message) ||
      r.message.length > budget.input || !Array.isArray(r.history) ||
      r.history.length > budget.history || r.history.length !== checked.sanitized.history.length ||
      r.history.some(t => !isPlainObject(t) || Object.keys(t).length !== 2 || t.content.length > 2000 || hasUnsafeControlChars(t.content)) ||
      (r.contextId !== undefined && r.contextId !== checked.sanitized.contextId) ||
      (r.localeHint !== undefined && r.localeHint !== checked.sanitized.localeHint)) return null;
  return checked.sanitized;
}

function stripJsonFence(raw: string): string {
  const trimmed = raw.trim();
  const match = /^```(?:json)?\s*\r?\n([\s\S]*?)\r?\n```$/i.exec(trimmed);
  return match ? match[1].trim() : trimmed;
}

function matchesRequestedLanguage(reply: string, language: "en" | "ar"): boolean {
  const arabicWords = (reply.match(/[\u0621-\u064A\u066E-\u06D3]{2,}/g) ?? []).length;
  const arabicLetters = (reply.match(/[\u0621-\u064A\u066E-\u06D3]/g) ?? []).length;
  const latinLetters = (reply.match(/[A-Za-z]/g) ?? []).length;
  const total = arabicLetters + latinLetters;
  if (total === 0) return false;
  if (language === "ar") {
    return arabicWords >= 3 && arabicLetters >= 8 && arabicLetters / total >= 0.2;
  }
  return latinLetters >= 6 && latinLetters / total >= 0.5;
}

function parseDraft(s: S): AskAliResponse | null {
  try {
    const parsed = JSON.parse(stripJsonFence(s.draft));
    if (!isPlainObject(parsed)) return null;
    const { reply, sources } = parsed;
    if (typeof reply !== "string" || !reply.trim() || reply.length > 1800 ||
        hasUnsafeControlChars(reply) || restricted(reply) ||
        /[<>\[\]{}]|https?:|www\./i.test(reply) ||
        !matchesRequestedLanguage(reply, s.language) ||
        !Array.isArray(sources) || !sources.length || sources.length > 3 ||
        sources.some(id => typeof id !== "string" || !s.evidence.some(doc => doc.topic === id))) return null;
    const uniqueSources = [...new Set(sources as string[])];
    return { reply: reply.trim(), sources: uniqueSources, mode: "live", language: s.language, presentationState: "responding" };
  } catch { return null; }
}

export function workflow(corpus: Evidence[], providers: Providers, budget: Budget, signal: AbortSignal) {
  const blocked = { outcome: "protected" as const };
  const unknown = { outcome: "unknown" as const };
  const question = (s: S) => ({ message: s.input.message, evidence: s.evidence, language: s.language });
  return new StateGraph(State)
    .addNode("validate", s => {
      const input = validate(s.raw, budget);
      if (!input) return { outcome: "invalid" as const };
      const language = input.localeHint === "ar" || input.localeHint === "en"
        ? input.localeHint : detectMessageLanguage(input.message);
      return { input, language, raw: null };
    })
    .addNode("scope", async s => {
      signal.throwIfAborted();
      if (restricted(s.input.message) || s.input.history.some(t => restricted(t.content))) return blocked;
      const assistantIntent = classifyAssistantIntent(s.input.message);
      if (assistantIntent) {
        const ar = s.language === "ar";
        const reply = assistantIntent === "greeting"
          ? (ar
              ? "أهلاً بك! أنا كاناليكس، المساعد الذكي لملف علي مصطفى المهني. اسألني عن مشاريعه، خبراته في هندسة الذكاء الاصطناعي، تعليمه، أو طرق التواصل معه."
              : "Hello! I’m Canalix, Ali Mostafa’s AI portfolio assistant. Ask me about his AI engineering background, featured projects, technical expertise, or how to reach him.")
          : (ar
              ? "أنا كاناليكس، المساعد الذكي لملف علي مصطفى الهندسي. دوري أساعدك تستكشف مشاريعه وخبراته ومهاراته من المعلومات المعتمدة في الموقع."
              : "I’m Canalix, Ali Mostafa’s AI portfolio assistant. I help visitors explore Ali’s approved background, projects, technical expertise, and contact channels.");
        return {
          outcome: "assistant" as const,
          final: { reply, language: s.language, mode: "live" as const, presentationState: "responding" as const },
        };
      }
      return await providers.guard({ message: s.input.message, language: s.language, evidence: [] }) ? {} : blocked;
    })
    .addNode("context", s => ({ topics: selectTopics(s.input) }))
    .addNode("retrieve", s => ({ evidence: retrieve(s.topics, corpus, s.input.message) }))
    .addNode("assess", s => {
      if (s.evidence.length) return {};
      return classifyOutOfScopeIntent(s.input.message) ? { outcome: "out_of_scope" as const } : unknown;
    })
    .addNode("generate", async s => {
      signal.throwIfAborted();
      const draft = await providers.generate(question(s));
      return { draft };
    })
    .addNode("verify", async s => {
      if (s.draft === "UNKNOWN") {
        return classifyOutOfScopeIntent(s.input.message) ? { outcome: "out_of_scope" as const } : unknown;
      }
      const final = parseDraft(s);
      if (!final) return { outcome: "unverified" as const };
      signal.throwIfAborted();
      const cited = s.evidence.filter(e => final.sources?.includes(e.topic));
      if (!await providers.guard({ ...question(s), evidence: cited }, final.reply)) return { outcome: "unverified" as const };
      return { outcome: "approved" as const, final };
    })
    .addNode("format", s => {
      if (s.final) return { final: s.final };
      const ar = s.language === "ar";
      const eg = ar && isEgyptianArabic(s.input?.message ?? "");
      const reply = s.outcome === "out_of_scope"
        ? eg
          ? "أنا مساعد مهني لملف علي مصطفى، فمعنديش معلومات عن حياته الشخصية. أقدر أساعدك في شغله في هندسة الذكاء الاصطناعي، مشاريعه زي DevSim AI وStudentOps AI وPetroNarm AI، أو تدريبه في Qualidev — تحب تسأل عن إيه؟"
          : ar
            ? "أنا مساعد مهني لملف علي مصطفى، ولا أغطي المعلومات الشخصية. يسعدني مساعدتك في مشاريعه أو خبراته في هندسة الذكاء الاصطناعي أو تعليمه — عن أي مجال تود الاستفسار؟"
            : "I’m Ali Mostafa’s portfolio assistant, so I only cover his public professional work rather than personal life. Would you like to explore his AI engineering projects, Qualidev internship, or technical expertise?"
        : s.outcome === "unknown"
          ? eg
            ? "معنديش معلومات معتمدة كافية عن النقطة دي تحديداً. تحب تسألني عن مشاريع علي (DevSim AI، StudentOps AI، PetroNarm AI) أو تدريبه في Qualidev أو مهاراته التقنية؟"
            : ar
              ? "لا تتوفر لدي معلومات معتمدة كافية للإجابة عن هذا السؤال. يمكنك سؤالي عن مشاريع علي أو خبراته أو مهاراته التقنية."
              : "I don’t have enough approved information to answer that. Would you like to ask about Ali’s projects, Qualidev internship, or technical expertise?"
          : s.outcome === "unverified"
            ? eg
              ? "مقدرتش أتحقق من إجابة دقيقة وموثقة للسؤال ده دلوقتي. ممكن تصيغ سؤالك بشكل أوضح عن شغل علي أو مشاريعه؟"
              : ar
                ? "تعذر التحقق من إجابة مناسبة لهذا السؤال حالياً. يمكنك إعادة صياغة سؤالك حول أعمال علي."
                : "I couldn’t verify a grounded answer for that right now. Please try rephrasing your question about Ali’s work."
            : ar
              ? "لا أستطيع تلبية هذا الطلب. يمكنك سؤالي عن مشاريع علي مصطفى العامة أو خبراته أو مهاراته التقنية."
              : "I can’t share or verify that request. Please ask about Ali Mostafa’s public projects, technical expertise, education, or experience.";
      return { final: { reply, language: s.language, mode: "live" as const, presentationState: "protected" as const } };
    })
    .addEdge(START, "validate")
    .addConditionalEdges("validate", s => s.outcome ? END : "scope", [END, "scope"])
    .addConditionalEdges("scope", s => s.outcome ? "format" : "context", ["format","context"])
    .addEdge("context", "retrieve").addEdge("retrieve", "assess")
    .addConditionalEdges("assess", s => s.outcome ? "format" : "generate", ["format","generate"])
    .addEdge("generate", "verify").addEdge("verify", "format").addEdge("format", END)
    .compile();
}

export { validate };
