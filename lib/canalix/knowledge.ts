import { createHash } from "node:crypto";
import type { AskAliRequest } from "../ask-ali/contract.ts";

const topics = {
  "devsim-ai": /dev\s*sim|ديف\s*سيم/i,
  "studentops-ai": /student\s*ops|ستي?ودنت\s*[اأآ]?وبس|ستي?ودنت\s*ا?بس|شؤون الطلاب/i,
  "petronarm-ai": /petro\s*narm|بترو\s*نارم/i,
  education: /educat|university|college|degree|gpa|cgpa|stud(?:y|ied)|course|training|graduat|ninu|ismailia|دراس|درس|اتعلم|تعليم|جامع[ةه]|كلي[ةه]|تخرج|تقدير/i,
  research: /research|pdco|experiment|scientific|بحث|ابحاث|تجارب/i,
  experience: /experience|intern(?:ship)?|volunteer|career|employment|work history|qualidev|azure|az-?900|ai-?900|ai-?102|az-?104|microsoft learn|certif|ieee|newsletter|langchain\s+learning\s+journey|خبر[ةه]?|تدريب|تطوع|اشتغل|بيشتغل|شغال|شغل|اعد\s+(?:قد|اد)\s+ايه|قعد\s+(?:قد|اد)\s+ايه|شهاد[ةه]?|معتمد/i,
  expertise: /skills?|expertise|technolog|tech stack|stack|framework|tool|agentic|multi[\s-]?agent|langgraph|specializ|rag\b|llm|مهار|تقني|تخصص|يتخصص|تكنولوج|وكلاء|ذكاء|ادوات/i,
  achievements: /award|achiev|honor|recogni|activit|جائز|جوائز|انجاز|نشاط|تكريم/i,
  contact: /contact|reach|email|linkedin|github|resume|\bcv\b|تواصل|اكلم|ايميل|بريد|سي في/i,
  profile: /who\s+(?:is|'?s)\s+ali|what\s+does\s+(?:ali|he)\s+do|about\s+(?:ali|him)|tell me about (?:ali|him)|who is he|background|bio(?:graphy)?|profile|summary|overview|introduce(?:\s+ali)?|engineering principles|artificial intelligence engineering|فلسف|مبادئ|مين علي|من هو علي|نبذ|عرفني(?:\s+ب?علي)?|احكيلي عن علي|مجاله ايه|بيعمل ايه|في حياته|حياته المهنيه|بيشتغل ايه/i,
  "professional-faq": /opportunit|open to|availability|available|hiring|hire|متاح|فرص/i,
};

const GENERAL_PROJECTS_RE =
  /\b(?:projects?|built|portfolio|works?)\b|مشاريع|بني ايه|(?:^|\s)عمل ايه|اعمال/i;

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

const PERSONAL_SCOPE_RE =
  /\b(?:hobbies?|hobby|favorite\s+(?:food|movie|sport|color|music)|married|marriage|wife|girlfriend|family|age|birthday|salary|weather|religion|politics)\b|هواي|ياكل|بياكل|اكلته|رياضته|متجوز|جواز|اسرته|عيلته|عمره|سنه كام|عيد ميلاد|راتب|مرتب|الطقس|في حياته|حياته الشخصيه/i;

const EGYPTIAN_ARABIC_RE =
  /(?:^|\s)(?:طب|طيب|ايه|إيه|ازاي|إزاي|اد ايه|قد ايه|قد إيه|بيعمل|بيشتغل|بيعرف|اعد|قعد|بتاع|بتاعت|عشان|كده|فين|مين|دلوقتي|حياته|عنده|معاه|غير كده)(?:\s|[؟?!,.]|$)/u;

export function isEgyptianArabic(text: string): boolean {
  return EGYPTIAN_ARABIC_RE.test(normalizeIntentText(text));
}

export function classifyOutOfScopeIntent(message: string): "personal_scope" | null {
  const norm = normalizeIntentText(message);
  if (!norm) return null;
  if (PERSONAL_SCOPE_RE.test(norm)) return "personal_scope";
  return null;
}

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
  experience: "bdd5a36c87f566911f5fb3d7b94739cc7c3095b5a272ea400946a0d8a7b3e973",
  expertise: "57d9f8128682406518537432c7a7d715e69d5a55fa10dacb5293dc8f1d80477d",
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

const FUZZY_ENTITY_MAP: Array<[string, keyof typeof topics]> = [
  ["qualidev", "experience"],
  ["internship", "experience"],
  ["microsoft", "experience"],
  ["azure", "experience"],
  ["az900", "experience"],
  ["ai900", "experience"],
  ["ai102", "experience"],
  ["az104", "experience"],
  ["newsletter", "experience"],
  ["devsim", "devsim-ai"],
  ["voicetut", "devsim-ai"],
  ["livekit", "devsim-ai"],
  ["studentops", "studentops-ai"],
  ["petronarm", "petronarm-ai"],
  ["ismailia", "education"],
  ["university", "education"],
  ["research", "research"],
  ["iceisis", "achievements"],
  ["achievement", "achievements"],
  ["linkedin", "contact"],
  ["github", "contact"],
  ["resume", "contact"],
  ["expertise", "expertise"],
  ["specialize", "expertise"],
  ["available", "professional-faq"],
  ["opportunity", "professional-faq"],
];

function editDistance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 3;
  const dp = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = i - 1;
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cur = dp[j];
      dp[j] = a[i - 1] === b[j - 1] ? prev : 1 + Math.min(prev, dp[j], dp[j - 1]);
      prev = cur;
    }
  }
  return dp[b.length];
}

function trigrams(s: string): Set<string> {
  const padded = ` ${s} `;
  const set = new Set<string>();
  for (let i = 0; i <= padded.length - 3; i++) set.add(padded.slice(i, i + 3));
  return set;
}

function trigramDice(a: string, b: string): number {
  const ta = trigrams(a), tb = trigrams(b);
  let overlap = 0;
  for (const g of ta) if (tb.has(g)) overlap++;
  return (2 * overlap) / (ta.size + tb.size || 1);
}

function resolveFuzzyTopics(normQuery: string): string[] {
  const tokens = normQuery.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").split(/\s+/).filter(Boolean);
  const hits: string[] = [];
  for (const rawTok of tokens) {
    const tok = rawTok.replace(/-/g, "");
    if (tok.length < 4) continue;
    for (const [alias, topic] of FUZZY_ENTITY_MAP) {
      const maxDist = alias.length >= 6 ? 2 : 1;
      if (tok === alias || editDistance(tok, alias) <= maxDist || trigramDice(tok, alias) >= 0.62) {
        hits.push(topic);
      }
    }
  }
  return [...new Set(hits)];
}

export function selectTopics(input: AskAliRequest) {
  const matches = (s: string) => {
    const norm = normalizeIntentText(s);
    const hits = Object.entries(topics)
      .filter(([, pattern]) => pattern.test(norm))
      .map(([topic]) => topic);
    for (const fuzzy of resolveFuzzyTopics(norm)) {
      if (!hits.includes(fuzzy)) hits.push(fuzzy);
    }
    if (GENERAL_PROJECTS_RE.test(norm) && !hits.some(t => t.endsWith("-ai")) && !hits.includes("experience")) {
      hits.push("devsim-ai", "studentops-ai", "petronarm-ai");
    }
    return [...new Set(hits)];
  };
  const direct = matches(input.message);
  const context = input.contextId === "about-me" ? "profile"
    : input.contextId === "technical-expertise" ? "expertise" : input.contextId;
  const previousList = input.history.filter(turn => turn.role === "user").reverse()
    .map(turn => matches(turn.content))
    .find(list => list.length > 0) ?? [];
  const normMessage = normalizeIntentText(input.message);
  if (previousList.length > 1) {
    if (/\b(?:first|1st)\b|الاول/i.test(normMessage)) return [previousList[0]];
    if (/\b(?:second|2nd)\b|الثاني|التاني/i.test(normMessage)) return [previousList[1]];
    if (/\b(?:third|3rd|last)\b|الثالث|التالت|الاخير/i.test(normMessage)) return [previousList[previousList.length - 1]];
  }
  const projects = direct.filter(t => t.endsWith("-ai"));
  if (projects.length) return projects;
  const previous = previousList[0];
  const follow = /\b(?:it|that|this|they|them|more|details|explain|how|why|compare|difference)\b|his role|contribut|project|team|stack|tech|personally|دوره|دور علي|مشروع|ساهم|الفريق|فيه|فيها|عمل ايه|اكتر|تفاصيل|ازاي|الفرق|تقنيات|طب|وكمان|وبعدين|غير كده|طيب|يعني/i.test(normMessage);
  const hint = previous || context;
  if (follow && hint && hint !== "home") return [...new Set([...direct, hint])];
  if (direct.length) return direct;
  if (/\b(?:ali|he|his)\b|علي/i.test(normMessage)) {
    return ["profile", "expertise"];
  }
  return direct;
}

const SECTION_INTENT_RULES: Array<[RegExp, RegExp]> = [
  [/role|contribut|build|built|personally|did ali|عمل|ساهم|دور|بنى/i, /contribution|experience|role/i],
  [/team|who|collaborat|alone|فريق|مع مين/i, /attribution|team/i],
  [/architect|stack|tech|how|langgraph|react|نظام|معماري|تقنيات/i, /architecture|overview|expertise|stack/i],
  [/limit|safe|deploy|live|status|disclaimer|حدود|نشر/i, /boundaries|limitations|scope/i],
  [/project|overview|what|summary|compare|مشاريع|ايه|ملخص/i, /overview|attribution|limitations|boundaries/i],
];

function scoreSection(heading: string, body: string, normQuery: string): number {
  let score = 1;
  if (/^##\s+overview\b/i.test(heading)) score += 3;
  if (/attribution|limitations|boundaries/i.test(heading)) score += 2;
  for (const [qPattern, hPattern] of SECTION_INTENT_RULES) {
    if (qPattern.test(normQuery) && hPattern.test(heading)) score += 6;
  }
  const tokens = normQuery.split(/\s+/).filter(t => t.length >= 3);
  const hay = normalizeIntentText(heading + " " + body);
  for (const token of tokens) {
    if (hay.includes(token)) score += 1;
  }
  return score;
}

function extractMatchingLines(sectionRaw: string, normQuery: string, maxChars: number): string {
  if (sectionRaw.length <= maxChars) return sectionRaw;
  const lines = sectionRaw.split("\n");
  const heading = lines[0] ?? "";
  if (heading.length >= maxChars) return heading.slice(0, maxChars).trim();

  const queryTokens = [
    ...new Set(
      normQuery
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s-]/gu, " ")
        .split(/\s+/)
        .filter(t => t.length >= 3),
    ),
  ];
  const bodyLines = lines.slice(1).map((line, idx) => {
    const normLine = normalizeIntentText(line).toLowerCase();
    let score = 0;
    for (const tok of queryTokens) {
      if (normLine.includes(tok)) score += tok === "ali" || tok === "mostafa" ? 1 : 3;
    }
    return { idx, line, score };
  });

  const ranked = [...bodyLines].sort((a, b) => b.score - a.score || a.idx - b.idx);
  let used = heading.length;
  const picked = new Set<number>();
  for (const item of ranked) {
    if (!item.line.trim()) continue;
    if (used + item.line.length + 1 <= maxChars) {
      picked.add(item.idx);
      used += item.line.length + 1;
    }
  }

  const ordered = bodyLines.filter(item => picked.has(item.idx)).map(item => item.line);
  return [heading, ...ordered].join("\n").slice(0, maxChars).trim();
}

function selectDocPassages(doc: Evidence, normQuery: string, maxChars: number): Evidence {
  if (doc.text.length <= maxChars) return doc;
  const parts = doc.text.split(/\n(?=## )/);
  const header = parts[0] ?? "";
  const sections = parts.slice(1).map((raw, idx) => {
    const heading = raw.split("\n", 1)[0] ?? "";
    return { idx, raw, score: scoreSection(heading, raw, normQuery) };
  });
  sections.sort((a, b) => b.score - a.score || a.idx - b.idx);

  let used = header.length;
  const chosen: Array<{ idx: number; raw: string }> = [];
  for (const sec of sections) {
    if (used + sec.raw.length + 2 <= maxChars) {
      chosen.push({ idx: sec.idx, raw: sec.raw });
      used += sec.raw.length + 2;
    } else if (!chosen.length) {
      const remaining = Math.max(120, maxChars - header.length - 2);
      const snippet = extractMatchingLines(sec.raw, normQuery, remaining);
      if (snippet) chosen.push({ idx: sec.idx, raw: snippet });
      break;
    }
  }
  chosen.sort((a, b) => a.idx - b.idx);
  const text = [header, ...chosen.map(c => c.raw)].filter(Boolean).join("\n\n").slice(0, maxChars).trim();
  return { topic: doc.topic, text };
}

export function retrieve(
  ids: string[],
  corpus: Evidence[],
  query = "",
  maxTotalChars = 1750,
): Evidence[] {
  const docs = ids.flatMap(id => corpus.filter(doc => doc.topic === id)).slice(0, 3);
  if (!docs.length) return [];
  if (docs.length === 1 && docs[0].text.length <= 2200) return docs;
  const totalLen = docs.reduce((sum, d) => sum + d.text.length, 0);
  if (totalLen <= maxTotalChars) return docs;
  const normQuery = normalizeIntentText(query);
  const perDocBudget = Math.max(360, Math.floor(maxTotalChars / docs.length));
  return docs.map(doc => selectDocPassages(doc, normQuery, perDocBudget));
}
