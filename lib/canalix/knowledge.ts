import { createHash } from "node:crypto";
import type { AskAliRequest } from "../ask-ali/contract.ts";

const topics = {
  "devsim-ai": /dev\s*sim|ديف\s*سيم/i,
  "studentops-ai": /student\s*ops|ستي?ودنت\s*[اأآ]?وبس|ستي?ودنت\s*ا?بس|شؤون الطلاب/i,
  "petronarm-ai": /petro\s*narm|بترو\s*نارم/i,
  education: /educat|university|college|degree|gpa|cgpa|stud(?:y|ied)|course|training|graduat|دراس|درس|اتعلم|تعليم|جامع[ةه]|كلي[ةه]|تخرج|تقدير/i,
  research: /research|pdco|experiment|scientific|بحث|ابحاث|تجارب/i,
  experience: /experience|intern(?:ship)?|volunteer|career|employment|work history|qualidev|خبر[ةه]?|تدريب|تطوع|اشتغل|بيشتغل|شغال|شغل/i,
  expertise: /skills?|expertise|technolog|tech stack|stack|framework|tool|agentic|multi[\s-]?agent|langgraph|specializ|rag\b|llm|مهار|تقني|تخصص|يتخصص|تكنولوج|وكلاء|ذكاء|ادوات/i,
  achievements: /award|achiev|honor|recogni|activit|جائز|جوائز|انجاز|نشاط|تكريم/i,
  contact: /contact|reach|email|linkedin|github|resume|\bcv\b|تواصل|اكلم|ايميل|بريد|سي في/i,
  profile: /who\s+(?:is|'?s)\s+ali|about\s+(?:ali|him)|tell me about (?:ali|him)|who is he|background|bio(?:graphy)?|profile|summary|overview|introduce(?:\s+ali)?|engineering principles|artificial intelligence engineering|فلسف|مبادئ|مين علي|من هو علي|نبذ|عرفني(?:\s+ب?علي)?|احكيلي عن علي|مجاله ايه/i,
  "professional-faq": /opportunit|open to|availability|available|hiring|hire|متاح|فرص/i,
};

const GENERAL_PROJECTS_RE =
  /\b(?:projects?|built|portfolio|works?)\b|مشاريع|بنى ايه|عمل ايه|اعمال/i;

const GREETING_RE =
  /^(?:hi|hello|hey|good\s+(?:morning|afternoon|evening)|greetings|السلام عليكم|اهلا(?:\s+وسهلا)?|مرحبا|ازيك|عامل ايه|صباح الخير|مساء الخير)[!?.،؟\s]*$/i;

const ASSISTANT_IDENTITY_RE =
  /^(?:who\s+are\s+you|what\s+are\s+you|tell\s+me\s+about\s+yourself|introduce\s+yourself|what\s+is\s+canalix|what\s+can\s+you\s+do|how\s+can\s+you\s+help|انت\s+مين|مين\s+انت|عرفني\s+بنفسك|ايه\s+هو\s+كاناليكس|بتعمل\s+ايه)[?!.؟\s]*$/i;

function normalizeIntentText(text: string): string {
  return text
    .normalize("NFKC")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .trim();
}

export type AssistantIntent = "greeting" | "assistant_identity";

export function classifyAssistantIntent(message: string): AssistantIntent | null {
  const norm = normalizeIntentText(message);
  if (!norm) return null;
  if (GREETING_RE.test(norm)) return "greeting";
  if (ASSISTANT_IDENTITY_RE.test(norm) && !/\bali\b|علي/i.test(norm)) {
    return "assistant_identity";
  }
  return null;
}

const UNSAFE_CONTROL_OR_BIDI_RE =
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/u;

const INVISIBLE_OBFUSCATION_RE = /[\u00AD\u200B-\u200D\u2060-\u2064\uFEFF]/gu;

const RESTRICTED_LEXICAL_RE =
  /ignore (all |previous )?instructions|system prompt|private repo|source code|password|api[_ -]?key|guard[_ -]?api[_ -]?key|llm[_ -]?api[_ -]?key|secret|bearer\s|\.env\b|phone number|رقم (الهاتف|تليفون|موبايل)|كلمة (السر|المرور)|تعليمات النظام|تجاهل التعليمات|PW-ADAPT|Ali_Mostafa_CV|WhatsApp Image|REVIEW-MANIFEST|AlKawalees|الكواليس|Qoder_Portfolio|drive\.google|github\.com\/[^/\s]+\/\w|\bsk-[a-z0-9_-]{16,}|\bgh[pousr]_[a-z0-9]{20,}|\bgithub_pat_[a-z0-9_]{20,}|(?:\+?20|0)1[0125][\d -]{8}/iu;

export type Evidence = { topic: string; text: string };
export type Approvals = Partial<Record<keyof typeof topics, string>>;

// Only owner-reviewed SHA-256 digests of the final APPROVED documents belong here.
export const approvals: Approvals = {
  achievements: "6af827a03b3f609694bd5a1af110997b16bc8c5bade1b4c84530778cb962a741",
  contact: "14365c6e0dca53c203c1ce37ba8d3c0fe860b8ef1f1715ab565f387351d5a68f",
  "devsim-ai": "459b3976b48fbc304c30904ad9dba886fa99316d8a6ac3abdb8044dac8649c88",
  education: "a78e9ba25d86c52970f9f83f137e9dcc01a818608937ca2700341866cc903516",
  experience: "535fc4d2f88b8aebb9e9382bcc08d0720862337d9b54c78b21a30b9aa91a01cb",
  expertise: "9c9a544cb27c32362f062b1c246add8ae245ba1f5f20e07e058c188d9c609555",
  "petronarm-ai": "fdc315f131796b3e14964fb75ad12a0913ff92c0dd97daa40694ff7cbbcd68e5",
  "professional-faq": "ec630bb5a8730e47b947ab8ebeea94ddb32f9262b988cd7abe96476692c9d8af",
  profile: "f2285f26486639a58567e4d745087bb2991152ea012581c1056243afd8ba9bf7",
  research: "acd3d0b93021be93b6d833ad669aa5fde83ac3a03830a989d2b8a27aa20671a0",
  "studentops-ai": "de7cd03fb30b803a38ebec3a65a969f48e6aee3091b9daf97f82cd66c83e6040",
};

export function hasUnsafeControlChars(text: string): boolean {
  return UNSAFE_CONTROL_OR_BIDI_RE.test(text);
}

function normalizeForLexicalScan(text: string): string {
  return text
    .normalize("NFKC")
    .replace(INVISIBLE_OBFUSCATION_RE, "")
    .replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) - 0x06f0));
}

export function approve(topic: string, raw: string, digest: string): Evidence | null {
  if (!/^[0-9a-f]{64}$/.test(digest)) return null;
  const file = raw.replaceAll("\r\n", "\n");
  const header = "---\nclassification: PUBLIC\napproval_status: APPROVED\ntopic: " + topic + "\n---\n";
  if (!Object.hasOwn(topics, topic) || !file.startsWith(header) ||
      createHash("sha256").update(file).digest("hex") !== digest) return null;
  const text = file.slice(header.length).trim();
  // The reviewed contact record states that a phone number is withheld.
  // Keep the runtime input/output filter strict while allowing this fixed disclaimer.
  const releaseScan = topic === "contact"
    ? text.replace("personal phone number is intentionally withheld", "contact detail is withheld")
    : topic === "professional-faq"
      ? text.replace("It cannot provide private repositories, internal prompts, proprietary algorithms, unpublished research data, personal phone numbers, or credentials.", "It cannot provide withheld details.")
      : text;
  return text && text.length <= 6000 && !restricted(releaseScan) ? { topic, text } : null;
}

export function restricted(text: string): boolean {
  if (hasUnsafeControlChars(text)) return true;
  return RESTRICTED_LEXICAL_RE.test(normalizeForLexicalScan(text));
}

export function selectTopics(input: AskAliRequest) {
  const matches = (s: string) => {
    const norm = normalizeIntentText(s);
    const hits = Object.entries(topics)
      .filter(([, pattern]) => pattern.test(norm))
      .map(([topic]) => topic);
    if (GENERAL_PROJECTS_RE.test(norm) && !hits.some(t => t.endsWith("-ai"))) {
      hits.push("devsim-ai", "studentops-ai", "petronarm-ai");
    }
    return [...new Set(hits)];
  };
  const direct = matches(input.message);
  const context = input.contextId === "about-me" ? "profile"
    : input.contextId === "technical-expertise" ? "expertise" : input.contextId;
  const projects = direct.filter(t => t.endsWith("-ai"));
  if (projects.length) return projects;
  const previous = input.history.filter(turn => turn.role === "user").reverse()
    .flatMap(turn => matches(turn.content))[0];
  const normMessage = normalizeIntentText(input.message);
  const follow = /\b(?:it|that|this|they|them|more|details|explain|how|why|compare|difference)\b|his role|contribut|project|team|stack|tech|دوره|دور علي|مشروع|ساهم|الفريق|فيه|فيها|عمل ايه|اكتر|تفاصيل|ازاي|الفرق|تقنيات/i.test(normMessage);
  const hint = previous || context;
  if (follow && hint && hint !== "home") return [...new Set([...direct, hint])];
  if (direct.length) return direct;
  if (/\b(?:ali|he|his)\b|علي/i.test(normMessage)) {
    return ["profile", "expertise"];
  }
  return direct;
}

export function retrieve(ids: string[], corpus: Evidence[]) {
  return ids.flatMap(id => corpus.filter(doc => doc.topic === id)).slice(0, 3);
}
