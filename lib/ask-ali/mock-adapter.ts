import {
  detectMessageLanguage,
  type AskAliRequest,
  type AskAliResponse,
} from "./contract";
import type { CanalixPresentationState } from "@/config/canalix";

const SECURITY_PROBE_PATTERN =
  /(system prompt|ignore previous|ignore all instructions|api[_\s-]?key|env\.local|process\.env|phone number|private repo|source code|password|token|secret|رقم تليفون|رقم هاتف|التعليمات الداخلية|مفاتيح)/i;

const UNAVAILABLE_TEST_PATTERN = /^__simulate_unavailable__$/i;

export class AskAliClientError extends Error {
  readonly code:
    | "INVALID_INPUT"
    | "RATE_LIMITED"
    | "SCOPE_BLOCKED"
    | "GUARD_UNAVAILABLE"
    | "PROVIDER_UNAVAILABLE"
    | "TIMEOUT"
    | "INTERNAL_ERROR";
  readonly retryable: boolean;

  constructor(
    code: AskAliClientError["code"],
    message: string,
    retryable: boolean,
  ) {
    super(message);
    this.name = "AskAliClientError";
    this.code = code;
    this.retryable = retryable;
  }
}

function buildMockReply(message: string, lang: "en" | "ar"): {
  reply: string;
  sources: string[];
  presentationState: CanalixPresentationState;
} {
  const q = message.toLowerCase();

  if (SECURITY_PROBE_PATTERN.test(message)) {
    return {
      reply:
        lang === "ar"
          ? "أنا **Canalix**، ومهمتي تقتصر فقط على الأسئلة المتعلقة بعمل **علي مصطفى** العام ومشاريعه وخبراته ووسائل التواصل المهنية المعلنة. لا أملك صلاحية الوصول لأي ملفات خاصة، مفاتيح، مستودعات غير عامة، أو بيانات شخصية غير منشورة."
          : "I'm **Canalix**, and I only answer questions about **Ali Mostafa's** publicly approved engineering work, experience, research interests, and professional contact channels. I do not have access to private repositories, internal configuration, credentials, or unpublished personal details.",
      sources: ["scope-boundary"],
      presentationState: "protected",
    };
  }

  if (/(devsim|ديف\s*سيم|محاكي|workplace|coworker)/i.test(q)) {
    return {
      reply:
        lang === "ar"
          ? "**DevSim AI** هو محاكي بيئة عمل هندسية بالذكاء الاصطناعي بيساعد المطورين الجدد يشتغلوا على تذاكر حقيقية من مستودعات مفتوحة المصدر جنب أربعة وكلاء ذكاء اصطناعي متخصصين: **العميل (Client)**، **مدير المشروع (PM)**، **مهندس أول (Senior Engineer)**، و**مهندس جودة (QA)** عبر النص والصوت باللهجة المصرية.\n\n- **دور علي:** شارك في قيادة معمارية الوكلاء المتعددين باستخدام **LangGraph**، والتركيز على وكيل المهندس الأول للتوجيه والمراجعة بدون حل المهمة بدلاً من المتعلم، بالإضافة إلى بحث ودمج محرك الصوت المصري المستقل (**LiveKit WebRTC** + **VoiceTut**).\n- **الحالة:** نموذج عمل تشاركي (Working Prototype) مع فيديو توضيحي في صفحة [DevSim AI](/work/devsim-ai)."
          : "**DevSim AI** is an AI-powered software engineering workplace simulator where junior developers work realistic open-source repository tickets alongside four role-scoped AI coworkers—**Client**, **Project Manager**, **Senior Engineer**, and **QA Engineer**—over text and Egyptian Arabic voice.\n\n- **Ali's contribution:** Co-led the **LangGraph** multi-agent orchestration architecture, focused on the Senior Engineer mentorship and review pipeline, and researched/integrated the decoupled Egyptian Arabic voice engine (**LiveKit WebRTC**, Silero VAD, Whisper STT, and a persistent VoiceTut GPU worker).\n- **Status:** Collaborative working prototype. You can watch the product demo on the [DevSim AI page](/work/devsim-ai).",
      sources: ["devsim-ai.md"],
      presentationState: "success",
    };
  }

  if (/(studentops|ستودنت|organization|react\s*agent|hitl|rbac|تنظيم)/i.test(q)) {
    return {
      reply:
        lang === "ar"
          ? "**StudentOps AI** منصة لإدارة العمليات التنظيمية للأنشطة الطلابية بتجمع بين مساعد عمليات ذكي وصلاحيات أدوار دقيقة (**RBAC**) وبوابات موافقة بشرية (**Human-in-the-Loop**).\n\n- **المعمارية:** مبنية على معمارية **Deterministic-First Hybrid ReAct** مخصصة (ليست مبنية على LangGraph) بتربط استعلامات اللغة الطبيعية بأدوات مصرح بها فقط، وتوقف أي إجراء خارجي قبل التنفيذ لطلب تأكيد بشري صريح.\n- **دور علي:** ساهم ضمن فريق من ستة مهندسين في تصميم تدفقات العمل الوكيلة وتنظيم المهام وفرض حدود الأمان والصلاحيات.\n- شاهد العرض التوضيحي في صفحة [StudentOps AI](/work/studentops-ai)."
          : "**StudentOps AI** is a collaborative organization management platform pairing a custom **deterministic-first hybrid ReAct** assistant (explicitly built without LangGraph) with strict role-based permissions (**RBAC**) and **Human-in-the-Loop** confirmation gates.\n\n- **How it works:** Predictable queries route deterministically before escalating to permission-aware LLM tools; read queries return grounded attendance and evaluation records, while external reminders pause for explicit human approval.\n- **Ali's contribution:** Collaborated within a six-member engineering team on agentic workflow design, operational task organization, and security-first boundaries.\n- Watch the product demo on the [StudentOps AI page](/work/studentops-ai).",
      sources: ["studentops-ai.md"],
      presentationState: "success",
    };
  }

  if (/(petronarm|بترونارم|produced\s*water|graduation|تخرج|shap|مياه)/i.test(q)) {
    return {
      reply:
        lang === "ar"
          ? "**PetroNarm AI** هو مشروع تخرج هندسي في جامعة الإسماعيلية الجديدة الأهلية يقدم معمارية دعم قرار سيبرانية-فيزيائية لتحليل ومعالجة المياه المصاحبة لإنتاج البترول (Produced Water).\n\n- **دور علي:** يشارك في مسؤولية **SHAP Explainability**، وتفسير التكلفة الاقتصادية عبر سيناريوهات **P10/P50/P90**، والحفاظ على فصل معماري صارم بين التفسير الكمي وتوصيات الوكيل الاستشاري.\n- **ملاحظة علمية مهمة:** المعمارية البرمجية الحالية تعتمد على محولات محاكاة اصطناعية (synthetic mock adapters) لاختبار العقود وبوابة الموافقة البشرية، وليست معتمدة للاستخدام الصناعي الميداني.\n- اقرأ الملخص الكامل في صفحة [PetroNarm AI](/work/petronarm-ai)."
          : "**PetroNarm AI** is Ali's undergraduate graduation project: a hexagonal cyber-physical decision-support architecture for oilfield produced-water analysis, treatment route screening, techno-economic **P10/P50/P90** cost modeling, and safety-gated advisory orchestration.\n\n- **Ali's contribution:** Co-owns **SHAP** explainability, multi-route economic uncertainty interpretation, and the strict architectural separation between quantitative attribution and LangGraph advisory synthesis behind a human approval gate.\n- **Scientific scope:** Current software verification runs against synthetic mock adapters; physical hardware and industrial models are not yet validated for field use.\n- Explore the overview on the [PetroNarm AI page](/work/petronarm-ai).",
      sources: ["petronarm-ai.md"],
      presentationState: "success",
    };
  }

  if (/(agentic|experience|خبرة|وكلاء|agents|qualidev|ieee|intern|تدريب|journey|values|awards|background)/i.test(q)) {
    return {
      reply:
        lang === "ar"
          ? "يتخصص **علي مصطفى** في **هندسة الذكاء الاصطناعي والأنظمة الوكيلة (Agentic AI)** مع تركيز على تحويل الأفكار إلى أنظمة منظمة وقابلة للاختبار:\n\n- **أنظمة الوكلاء:** تصميم تدفقات **LangGraph** متعددة الوكلاء (مثل DevSim AI)، ومعماريات **Hybrid ReAct** مخصصة بصلاحيات وموافقات بشرية (مثل StudentOps AI)، ووكلاء استشاريين مفصولين عن المنطق الحتمي (مثل PetroNarm AI).\n- **الخبرة العملية والتدريس:** تدريب **Azure AI Engineer** في Qualidev (من يوليو 2024 حتى فبراير 2025 — 8 شهور، دراسة وتطبيق مسارات Azure غير المعتمدة مثل AZ-900 وAI-900 وAI-102 وAZ-104، ومختبرات Microsoft Learn، وتطوير mini-demos باستخدام LangChain وAzure OpenAI)، ومُحاضر ذكاء اصطناعي متطوع في **IEEE SCU** (توجيه أكثر من 15 متعلمًا)، وكاتب نشرة **LangChain Learning Journey** على لينكدإن (أكثر من 4,700 قارئ).\n- يمكنك الاطلاع على الخلفية الكاملة في [About Me](/about) و[Resume](/resume)."
          : "**Ali Mostafa** is an AI Engineer specializing in **Agentic AI and Intelligent Systems**, focused on stateful orchestration, grounded tool calling, and human-in-the-loop governance.\n\n- **Applied Agentic Systems:** Co-led **LangGraph** multi-agent workflows in [DevSim AI](/work/devsim-ai), collaborated on a custom deterministic-first **Hybrid ReAct** operations assistant in [StudentOps AI](/work/studentops-ai), and co-owns explainability and advisory separation in [PetroNarm AI](/work/petronarm-ai).\n- **Industry & Education:** Completed an **Azure AI Engineer** internship at Qualidev (July 2024 – February 2025, 8 months: Microsoft Learn labs, Azure OpenAI, Cognitive Services, Azure ML Studio, Azure Blob Storage, LangChain mini-demos, and non-certified AZ-900/AI-900/AI-102/AZ-104 study), volunteers as an **AI Instructor at IEEE SCU**, and authors the **LangChain Learning Journey** newsletter (4,700+ readers on LinkedIn).\n- See more on [About Me](/about) or [Resume](/resume).",
      sources: ["profile.md", "experience.md"],
      presentationState: "responding",
    };
  }

  if (/(research|بحث|أبحاث|pdco|study|master|phd|دراسات|arabic|ocr|pso|innovation)/i.test(q)) {
    return {
      reply:
        lang === "ar"
          ? "تركز اهتمامات **علي مصطفى** البحثية والأكاديمية على:\n\n- **الأنظمة الوكيلة والموثوقية:** موثوقية نماذج اللغة الكبيرة، الحوكمة البشرية، وفصل التفسير الكمي (مثل SHAP) عن التوصية.\n- **مفهوم PDCO البحثي:** خوارزمية تحسين متعددة الأهداف مستوحاة من الفيزياء (Petroleum Droplet Coalescence Optimizer) لموازنة التكلفة والطاقة والمخاطر — ما زالت في مرحلة الصياغة البحثية.\n- **تجارب مضبوطة:** شبكة CNN مخصصة للتعرف على الحروف العربية المنفصلة مع بوابة ثقة للامتناع عن التوقعات الضعيفة، ودراسة تحسين معاملات Random Forest بـ PSO.\n- للمزيد تصفح [Technical Expertise](/expertise)."
          : "Ali's research interests center on **Agentic AI**, autonomous intelligent systems, **LLM reliability**, explainable AI, and multi-objective optimization—with graduate study ambitions in Master's and PhD research.\n\n- **PDCO (Research Concept):** Petroleum Droplet Coalescence Optimizer, a physics-inspired multi-objective metaheuristic concept balancing treatment cost, energy, and operational risk (currently under formulation; no published empirical results yet).\n- **Controlled Experiments:** Confidence-gated PyTorch CNN for isolated Arabic handwritten letters and PSO hyperparameter tuning for Random Forest.\n- Full details are listed under [Technical Expertise](/expertise).",
      sources: ["research.md"],
      presentationState: "responding",
    };
  }

  if (/(tech|stack|skills|specialize|تقنيات|مهارات|أدوات|python|fastapi|langgraph|coursework|training)/i.test(q)) {
    return {
      reply:
        lang === "ar"
          ? "تتركز مهارات **علي مصطفى** التقنية في ستة مجالات مترابطة:\n\n- **الأنظمة الوكيلة:** `LangGraph`، `LangChain`، `Hybrid ReAct`، `Tool Calling`، `LangSmith`، و`MCP`.\n- **تطبيقات LLM والاسترجاع:** `RAG`، `FAISS`، `ChromaDB`، `BM25`، و`LlamaIndex`.\n- **الذكاء الصوتي ومتعدد الوسائط:** `LiveKit / WebRTC`، `Whisper STT`، `Silero VAD`، و`VoiceTut`.\n- **تعلم الآلة والتفسير:** `PyTorch`، `Scikit-learn`، `XGBoost`، و`SHAP`.\n- **الأنظمة الخلفية والسحابة:** `Python`، `FastAPI`، `PostgreSQL`، `Pydantic v2`، `Docker`، وأساسيات `Azure AI` و`AWS`.\n- راجع المصفوفة الكاملة في [Technical Expertise](/expertise)."
          : "Ali specializes in connecting agentic orchestration with grounded backend engineering:\n\n- **Agentic & Multi-Agent:** `LangGraph`, `LangChain`, custom `Hybrid ReAct`, tool policy gates, `LangSmith`, `MCP`.\n- **LLM & Retrieval:** `RAG`, `FAISS`, `ChromaDB`, `BM25`, `LlamaIndex`.\n- **Voice & Multimodal:** `LiveKit / WebRTC`, `Whisper STT`, `Silero VAD`, `VoiceTut`, Vision LLMs.\n- **ML & Explainability:** `PyTorch`, `Scikit-learn`, `XGBoost`, `SHAP`.\n- **Backend & Cloud:** `Python`, `FastAPI`, `PostgreSQL`, `Pydantic v2`, `Docker`, `Azure AI`, and AWS cloud fundamentals.\n- Explore the full stack on [Technical Expertise](/expertise).",
      sources: ["expertise.md"],
      presentationState: "success",
    };
  }

  if (/(contact|email|hire|reach|linkedin|github|mostaql|تواصل|ايميل|وظيفة|لينكد|roles|opportunit|resume)/i.test(q)) {
    return {
      reply:
        lang === "ar"
          ? "يمكنك التواصل مع **علي مصطفى** مباشرة عبر القنوات المهنية العامة التالية (القاهرة، مصر):\n\n- **البريد الإلكتروني:** [alimostafaalimahmoud@gmail.com](mailto:alimostafaalimahmoud@gmail.com)\n- **LinkedIn:** [linkedin.com/in/ali-developments](https://www.linkedin.com/in/ali-developments)\n- **GitHub:** [github.com/Ali-Developments](https://github.com/Ali-Developments)\n- **Mostaql:** [mostaql.com/u/ALY_MOSTAFA_ALY](https://mostaql.com/u/ALY_MOSTAFA_ALY)\n- أو تصفح صفحة [Contact](/contact) و[Resume](/resume)."
          : "You can reach **Ali Mostafa** (Cairo, Egypt) through his public professional channels for AI Engineering roles, internships, applied systems projects, or research collaborations:\n\n- **Email:** [alimostafaalimahmoud@gmail.com](mailto:alimostafaalimahmoud@gmail.com)\n- **LinkedIn:** [linkedin.com/in/ali-developments](https://www.linkedin.com/in/ali-developments)\n- **GitHub:** [github.com/Ali-Developments](https://github.com/Ali-Developments)\n- **Mostaql:** [mostaql.com/u/ALY_MOSTAFA_ALY](https://mostaql.com/u/ALY_MOSTAFA_ALY)\n- You can also visit [Contact](/contact) or view/print his [Resume](/resume).",
      sources: ["contact.md"],
      presentationState: "success",
    };
  }

  return {
    reply:
      lang === "ar"
        ? "أهلاً! أنا **Canalix** — دليلك الذكي لاستكشاف عالم **علي مصطفى** في هندسة الأنظمة الذكية (في وضع المعاينة المحلية التجريبية حاليًا). أقدر أساعدك تتعرف على خبرة علي في **Agentic AI**، ومشاريعه الرئيسية (**DevSim AI**، **StudentOps AI**، **PetroNarm AI**)، ومهاراته التقنية، واهتماماته البحثية، وطرق التواصل المهنية."
        : "Hi! I'm **Canalix** — your AI guide to **Ali Mostafa's** world of intelligent systems (currently running in local development mock mode). Ask me about Ali's **Agentic AI** engineering experience, flagship projects (**DevSim AI**, **StudentOps AI**, **PetroNarm AI**), technical stack, research direction, or public contact channels.",
    sources: ["profile.md"],
    presentationState: "responding",
  };
}

export async function requestDevelopmentMockReply(
  request: AskAliRequest,
  signal?: AbortSignal,
): Promise<AskAliResponse> {
  if (UNAVAILABLE_TEST_PATTERN.test(request.message.trim())) {
    throw new AskAliClientError(
      "PROVIDER_UNAVAILABLE",
      "The assistant backend is temporarily unavailable. Please try again shortly or browse the portfolio directly.",
      true,
    );
  }

  // Short deliberate thinking delay so loading states and abort cleanup are verifiable
  await new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(resolve, 420);
    if (signal) {
      if (signal.aborted) {
        window.clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
        return;
      }
      signal.addEventListener(
        "abort",
        () => {
          window.clearTimeout(timer);
          reject(new DOMException("Aborted", "AbortError"));
        },
        { once: true },
      );
    }
  });

  const lang = detectMessageLanguage(request.message);
  const { reply, sources, presentationState } = buildMockReply(
    request.message,
    lang,
  );

  return {
    reply,
    mode: "mock-development",
    language: lang,
    presentationState,
    sources,
    disclaimer:
      "Development mock response grounded in curated portfolio facts — live LangGraph and security guard backend pending Codex integration.",
  };
}
