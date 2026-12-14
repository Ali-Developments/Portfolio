export type CanalixExpression =
  | "welcome"
  | "idle"
  | "listening"
  | "curious"
  | "thinking"
  | "searching"
  | "working"
  | "responding"
  | "happy"
  | "success"
  | "protected"
  | "error"
  | "offline";

/**
 * Approved, sanitized presentation states that a future LangGraph backend may
 * emit over POST /api/ask-ali. Never exposes chain-of-thought, guard rules,
 * prompts, or internal retrieval metadata.
 */
export type CanalixPresentationState =
  | "idle"
  | "listening"
  | "processing"
  | "responding"
  | "success"
  | "protected"
  | "error"
  | "offline";

export type CanalixContextId =
  | "home"
  | "devsim-ai"
  | "studentops-ai"
  | "petronarm-ai"
  | "about-me"
  | "technical-expertise"
  | "contact";

export type LivingEnvironmentVariant =
  | "canalix"
  | "devsim"
  | "studentops"
  | "petronarm"
  | "about"
  | "expertise"
  | "contact"
  | "none";

export const CANALIX_IDENTITY = {
  agentName: "Canalix Agent",
  characterName: "Canalix",
  heading: "Meet Canalix.",
  tagline: "Intelligence in Motion.",
  introduction:
    "Hi, I'm Canalix — your AI guide to Ali Mostafa's world of intelligent systems.",
  disclosure:
    "Canalix is an AI portfolio companion grounded in Ali Mostafa's publicly approved work — not Ali himself. Supports English & Arabic.",
  primaryRoute: "/canalix",
  legacyRoute: "/ask-ali",
  shortcutKey: "A",
} as const;

export const CANALIX_EXPRESSIONS: readonly {
  id: CanalixExpression;
  label: string;
  behavior: string;
}[] = [
  { id: "welcome", label: "Welcome", behavior: "Friendly smile and welcoming lift" },
  { id: "idle", label: "Idle", behavior: "Gentle floating, breathing, and periodic blink" },
  { id: "listening", label: "Listening", behavior: "Attentive eyes and subtle forward focus" },
  { id: "curious", label: "Curious", behavior: "Head tilt with floating question glyph" },
  { id: "thinking", label: "Thinking", behavior: "Accelerated orbital rings and scanning gaze" },
  { id: "searching", label: "Searching", behavior: "Connected knowledge nodes and micro signals" },
  { id: "working", label: "Working", behavior: "Focused visor with subtle digital data bars" },
  { id: "responding", label: "Responding", behavior: "Calm luminous cadence while presenting an answer" },
  { id: "happy", label: "Happy", behavior: "Smiling arcs with gentle celebratory lift" },
  { id: "success", label: "Success", behavior: "Restrained diamond sparkle confirmation" },
  { id: "protected", label: "Protected", behavior: "Calm translucent ice-blue shield boundary" },
  { id: "error", label: "Error", behavior: "Gentle concerned expression for recoverable issues" },
  { id: "offline", label: "Offline", behavior: "Resting closed eyes with soft drifting sleep glyphs" },
] as const;

export function mapPresentationStateToExpression(
  state: CanalixPresentationState,
): CanalixExpression {
  switch (state) {
    case "listening":
      return "listening";
    case "processing":
      return "thinking";
    case "responding":
      return "responding";
    case "success":
      return "success";
    case "protected":
      return "protected";
    case "error":
      return "error";
    case "offline":
      return "offline";
    case "idle":
    default:
      return "idle";
  }
}

export interface CanalixTopicPreset {
  topic: string;
  prompt: string;
}

export interface CanalixContextConfig {
  id: CanalixContextId;
  label: string;
  companionExpression: CanalixExpression;
  companionCue: string;
  introNote: string;
  prompts: readonly CanalixTopicPreset[];
}

export const CANALIX_CONTEXTS: Record<CanalixContextId, CanalixContextConfig> = {
  home: {
    id: "home",
    label: "All Topics",
    companionExpression: "welcome",
    companionCue: "Ask Canalix",
    introNote:
      "Explore Ali's projects, engineering stack, research direction, or background.",
    prompts: [
      {
        topic: "Explore Ali's projects",
        prompt: "Tell me about Ali's flagship AI projects: DevSim AI, StudentOps AI, and PetroNarm AI.",
      },
      {
        topic: "Discover his technical expertise",
        prompt: "What technologies and agentic AI architectures does Ali specialize in?",
      },
      {
        topic: "Research and innovation",
        prompt: "What are Ali's research interests and applied experiments?",
      },
      {
        topic: "Meet the engineer",
        prompt: "What is Ali's background, experience with Agentic AI, and engineering philosophy?",
      },
      {
        topic: "Professional opportunities",
        prompt: "What roles is Ali open to, and how can I contact him?",
      },
    ],
  },
  "devsim-ai": {
    id: "devsim-ai",
    label: "DevSim AI",
    companionExpression: "working",
    companionCue: "Ask about DevSim AI",
    introNote: "Focused on DevSim AI — multi-agent workplace simulation & voice engineering.",
    prompts: [
      {
        topic: "Multi-agent workflow",
        prompt: "Tell me about DevSim AI and how its four specialized AI coworkers collaborate.",
      },
      {
        topic: "Ali's individual role",
        prompt: "What was Ali's specific contribution to DevSim AI?",
      },
      {
        topic: "Egyptian Arabic voice",
        prompt: "How does DevSim AI handle Egyptian Arabic voice interaction?",
      },
      {
        topic: "Scope & limitations",
        prompt: "What is the current status and scope of DevSim AI?",
      },
    ],
  },
  "studentops-ai": {
    id: "studentops-ai",
    label: "StudentOps AI",
    companionExpression: "searching",
    companionCue: "Ask about StudentOps AI",
    introNote: "Focused on StudentOps AI — deterministic-first hybrid ReAct & human oversight.",
    prompts: [
      {
        topic: "Hybrid ReAct architecture",
        prompt: "What is StudentOps AI and how is its architecture different from LangGraph?",
      },
      {
        topic: "Human-in-the-Loop",
        prompt: "How does StudentOps AI enforce role permissions and human confirmation gates?",
      },
      {
        topic: "Team & contribution",
        prompt: "What was Ali's contribution to StudentOps AI?",
      },
      {
        topic: "Future direction",
        prompt: "What is the current evaluation scope and long-term vision for StudentOps AI?",
      },
    ],
  },
  "petronarm-ai": {
    id: "petronarm-ai",
    label: "PetroNarm AI",
    companionExpression: "curious",
    companionCue: "Ask about PetroNarm AI",
    introNote: "Focused on PetroNarm AI — explainable cyber-physical produced-water decision support.",
    prompts: [
      {
        topic: "System overview",
        prompt: "What is PetroNarm AI and what engineering problem does it address?",
      },
      {
        topic: "SHAP & cost modeling",
        prompt: "What is Ali's role in SHAP explainability and P10/P50/P90 cost modeling on PetroNarm AI?",
      },
      {
        topic: "Safety boundaries",
        prompt: "How does PetroNarm AI keep human engineers in control of decisions?",
      },
      {
        topic: "Scientific status",
        prompt: "What are the current validation boundaries of PetroNarm AI?",
      },
    ],
  },
  "about-me": {
    id: "about-me",
    label: "About Ali",
    companionExpression: "welcome",
    companionCue: "Ask about Ali",
    introNote: "Focused on Ali Mostafa's journey, education, engineering values, and teaching.",
    prompts: [
      {
        topic: "Engineering journey",
        prompt: "How did Ali Mostafa get into Artificial Intelligence Engineering?",
      },
      {
        topic: "Experience & teaching",
        prompt: "Tell me about Ali's Qualidev internship, IEEE SCU teaching, and LinkedIn newsletter.",
      },
      {
        topic: "Core values",
        prompt: "What engineering principles guide Ali's AI systems?",
      },
      {
        topic: "Awards & recognition",
        prompt: "What academic and community honors has Ali received?",
      },
    ],
  },
  "technical-expertise": {
    id: "technical-expertise",
    label: "Technical Expertise",
    companionExpression: "thinking",
    companionCue: "Ask about Ali's stack",
    introNote: "Focused on Ali's applied AI stack, orchestration frameworks, and research interests.",
    prompts: [
      {
        topic: "Agentic AI stack",
        prompt: "What is Ali's experience with Agentic AI, LangGraph, and Hybrid ReAct systems?",
      },
      {
        topic: "RAG & backend",
        prompt: "What technologies does Ali specialize in across retrieval, ML, and backend engineering?",
      },
      {
        topic: "Research direction",
        prompt: "What are Ali's research interests, including PDCO and applied experiments?",
      },
      {
        topic: "Training & coursework",
        prompt: "What formal AI and cloud coursework has Ali completed?",
      },
    ],
  },
  contact: {
    id: "contact",
    label: "Contact & Opportunities",
    companionExpression: "happy",
    companionCue: "Connect with Ali",
    introNote: "Focused on collaboration opportunities, roles, and public contact channels.",
    prompts: [
      {
        topic: "Reach Ali directly",
        prompt: "How can I contact Ali Mostafa?",
      },
      {
        topic: "Open opportunities",
        prompt: "What AI engineering roles, internships, or research opportunities is Ali open to?",
      },
      {
        topic: "Resume overview",
        prompt: "Give me a concise recruiter summary of Ali Mostafa's background.",
      },
    ],
  },
};

export const VALID_CANALIX_CONTEXT_IDS: readonly CanalixContextId[] = Object.keys(
  CANALIX_CONTEXTS,
) as CanalixContextId[];

export function parseCanalixContext(
  raw: string | null | undefined,
): CanalixContextId {
  if (!raw) return "home";
  const normalized = raw.trim().toLowerCase() as CanalixContextId;
  return Object.prototype.hasOwnProperty.call(CANALIX_CONTEXTS, normalized)
    ? normalized
    : "home";
}
