export interface ExperienceEntry {
  id: string;
  role: string;
  organization: string;
  period: string;
  kind: "Experience" | "Volunteering" | "Education";
  location?: string;
  summary: string;
  highlights: readonly string[];
}

export interface ExpertiseGroup {
  id: string;
  title: string;
  focus: string;
  items: readonly string[];
}

export interface AwardItem {
  title: string;
  context: string;
  date?: string;
}

export interface CertificationItem {
  title: string;
  issuer: string;
  note?: string;
}

export interface ExperimentItem {
  id: string;
  title: string;
  status: "Research Concept" | "Controlled Experiment" | "Engineering Prototype";
  summary: string;
  evidence: string;
  caveat: string;
  repoUrl?: string;
}

export const PROFILE_IDENTITY = {
  name: "Ali Mostafa",
  role: "AI Engineer",
  specialization: "Agentic AI & Intelligent Systems",
  concept: "Intelligence in Motion — Everything is Connected",
  location: "Cairo, Egypt",
  email: "alimostafaalimahmoud@gmail.com",
  githubUrl: "https://github.com/Ali-Developments",
  githubHandle: "Ali-Developments",
  linkedinUrl: "https://www.linkedin.com/in/ali-developments",
  linkedinHandle: "ali-developments",
  mostaqlUrl: "https://mostaql.com/u/ALY_MOSTAFA_ALY",
  mostaqlHandle: "ALY_MOSTAFA_ALY",
  newsletterName: "LangChain Learning Journey",
  newsletterAudience: "4,700+ readers on LinkedIn",
  heroStatement:
    "Designing interconnected agentic systems, verifiable workflows, and applied AI architectures.",
  heroSubstatement:
    "AI Engineer focused on multi-agent orchestration, tool-grounded reasoning, human-in-the-loop control, and transparent technical systems.",
} as const;

export const ABOUT_CONTENT = {
  lead: "I entered Artificial Intelligence Engineering at New Ismailia National University without a prior programming background—and stayed because turning abstract theory into working, testable software is where engineering becomes real.",
  paragraphs: [
    "My focus grew around Agentic AI and LLM-powered systems before they became everyday buzzwords: how autonomous components share state, invoke real tools safely, explain their reasoning boundaries, and keep humans in control when decisions carry real-world consequences.",
    "Across collaborative workplace simulators, organizational operations platforms, and cyber-physical graduation research, I work at the intersection of Builder, Learner, and Technical Educator—prioritizing architectural clarity, verifiable evidence, and honest engineering trade-offs over marketing polish.",
  ],
  principles: [
    {
      title: "Problem before tooling",
      detail:
        "Choose deterministic logic, state machines, or LLM reasoning based on what the workflow actually requires—not because a framework is trending.",
    },
    {
      title: "Human approval gates",
      detail:
        "External actions, paid APIs, and physical actuation stay behind explicit confirmation and strict server-side permission boundaries.",
    },
    {
      title: "Separate explanation from recommendation",
      detail:
        "Keep statistical attribution (such as SHAP) and deterministic constraint checks distinct from advisory language synthesis.",
    },
    {
      title: "Evidence over claims",
      detail:
        "Distinguish prototypes, historical benchmarks, and verified behavior clearly so engineering outcomes stay grounded and auditable.",
    },
  ],
} as const;

export const EXPERTISE_GROUPS: readonly ExpertiseGroup[] = [
  {
    id: "agentic-systems",
    title: "Agentic & Multi-Agent Systems",
    focus:
      "Stateful orchestration, hybrid deterministic/ReAct loops, tool registries, and human-in-the-loop governance.",
    items: [
      "LangGraph",
      "LangChain",
      "Hybrid ReAct Agents",
      "Tool Calling & Policy Gates",
      "LangSmith",
      "MCP",
    ],
  },
  {
    id: "llm-retrieval",
    title: "LLM Applications & Retrieval",
    focus:
      "Hybrid lexical/vector search, context-grounded generation, structured schema validation, and multi-provider routing.",
    items: [
      "RAG Architectures",
      "FAISS",
      "ChromaDB",
      "BM25",
      "LlamaIndex",
      "Prompt Engineering",
    ],
  },
  {
    id: "voice-multimodal",
    title: "Voice & Multimodal AI",
    focus:
      "Real-time WebRTC speech pipelines, Egyptian Arabic TTS optimization, VAD endpointing, and document/vision understanding.",
    items: [
      "LiveKit / WebRTC",
      "Whisper STT",
      "Silero VAD",
      "VoiceTut / OmniVoice",
      "Vision Language Models",
      "PyMuPDF",
    ],
  },
  {
    id: "ml-xai",
    title: "Machine Learning & Explainability",
    focus:
      "Supervised tabular and vision models paired with local feature attribution and confidence-aware rejection.",
    items: [
      "PyTorch",
      "Scikit-learn",
      "XGBoost",
      "TensorFlow",
      "SHAP (Explainable AI)",
      "OpenCV",
    ],
  },
  {
    id: "backend-systems",
    title: "Backend & Application Engineering",
    focus:
      "Asynchronous APIs, relational state machines, typed contracts, and interactive web interfaces for AI systems.",
    items: [
      "Python",
      "FastAPI",
      "PostgreSQL & SQLAlchemy",
      "Pydantic v2",
      "REST APIs",
      "Streamlit",
    ],
  },
  {
    id: "cloud-foundations",
    title: "Cloud, Data & Verification",
    focus:
      "Cloud AI service integration, containerized local runtimes, automated regression checks, and reproducible workflows.",
    items: [
      "Azure AI & Azure OpenAI",
      "Azure ML Studio & Azure Blob Storage",
      "AWS Bedrock & Cloud Architecture",
      "Docker",
      "Git & GitHub",
      "SQL, C, C++",
    ],
  },
] as const;

export const TIMELINE_ENTRIES: readonly ExperienceEntry[] = [
  {
    id: "ieee-scu",
    role: "AI Instructor (Volunteer)",
    organization: "IEEE Suez Canal University Student Branch",
    period: "10/2025 – 08/2026",
    kind: "Volunteering",
    summary:
      "Leading hands-on AI workshops and mentoring engineering students in agentic workflows, LangGraph, and RAG architectures.",
    highlights: [
      "Delivered 2 technical sessions during IEEE Tech Nights covering AI Agents, LangChain, LangGraph, RAG, and production AI workflows (including the CANALIX agent demonstration).",
      "Mentored 15+ students (5 IEEE SCU members and 10+ external learners) in turning concepts into working AI projects.",
      "Designed interactive demonstrations of LLM orchestration and vector retrieval, and represented the AI Committee during Opening Club Day.",
    ],
  },
  {
    id: "qualidev",
    role: "Azure AI Engineer (Internship)",
    organization: "Qualidev",
    period: "July 2024 – February 2025 (8 months)",
    kind: "Experience",
    location: "Cairo, Egypt",
    summary:
      "Gained practical exposure to Microsoft Azure cloud AI services, completed Microsoft Learn hands-on labs, and built mini-demos with LangChain and Azure-integrated workflows.",
    highlights: [
      "Studied and practiced non-certified Microsoft Azure learning paths: AZ-900 (Microsoft Azure Fundamentals), AI-900 (Azure AI Fundamentals), AI-102 (Designing and Implementing an Azure AI Solution), and AZ-104 (Azure Administrator).",
      "Completed Microsoft Learn labs and hands-on exercises involving Azure OpenAI, Cognitive Services, Azure ML Studio, and Azure Blob Storage.",
      "Explored chatbot development, natural language processing, and LLM-based applications, and developed mini-demos using LangChain and Azure-integrated services.",
    ],
  },
  {
    id: "ninu-bsc",
    role: "B.Sc. in Artificial Intelligence Engineering",
    organization: "New Ismailia National University (NINU)",
    period: "2022 – Expected 2027",
    kind: "Education",
    location: "Egypt",
    summary:
      "Undergraduate specialization in Artificial Intelligence Engineering (CGPA: 3.50 / 4.00) with graduation work in cyber-physical produced water AI systems.",
    highlights: [
      "Graduation research: PetroNarm AI — hexagonal cyber-physical decision support combining SHAP explainability, cost modeling, and human-gated advisory orchestration.",
      "Academic and graduate study interests: Agentic AI, autonomous intelligent systems, LLM reliability, and multi-objective optimization.",
    ],
  },
] as const;

export const AWARDS: readonly AwardItem[] = [
  {
    title: "Second Place — ICEISIS 2026 Paper Presentation Award",
    context: "Academic research presentation recognition",
    date: "2026",
  },
  {
    title: "Second Place — Student Research Competition",
    context: "Undergraduate engineering research competition",
  },
  {
    title: "Golden of Goldens Award — IEEE SCU",
    context: "IEEE Suez Canal University Student Branch volunteer impact",
    date: "03/2026 – 04/2026",
  },
  {
    title: "InnovEgypt Business Validation Challenge",
    context: "Product validation & innovation program participation",
  },
] as const;

export const CERTIFICATIONS: readonly CertificationItem[] = [
  {
    title: "Deep Agents / Ambient Agents with LangGraph / Building Reliable Agents",
    issuer: "LangChain Academy",
  },
  {
    title: "AI Agent Fundamentals & Agents Course",
    issuer: "Hugging Face",
  },
  {
    title: "Building RAG Agents with LLMs & Building LLM Applications with Prompt Engineering",
    issuer: "NVIDIA DLI (via ITI Summer Training)",
  },
  {
    title: "AWS Academy Cloud Architecting & Planning a Gen AI Project",
    issuer: "AWS Academy / AWS Training",
    note: "Coursework & training completion (not vendor certification exam)",
  },
  {
    title: "NTI Cloud Architect Track",
    issuer: "National Telecommunication Institute (with ITIDA)",
  },
  {
    title: "Introducing Generative AI with AWS",
    issuer: "Udacity",
  },
  {
    title: "HCIA-AI V3.5 Course",
    issuer: "Huawei",
  },
  {
    title: "Exercising Leadership: Foundational Principles",
    issuer: "HarvardX",
  },
] as const;

export const RESEARCH_AND_EXPERIMENTS: readonly ExperimentItem[] = [
  {
    id: "pdco",
    title: "PDCO — Petroleum Droplet Coalescence Optimizer",
    status: "Research Concept",
    summary:
      "Bio- and physics-inspired multi-objective metaheuristic concept modeling coalescence, breakup, repair, migration, and a Pareto archive to balance treatment cost, energy consumption, and operational risk.",
    evidence:
      "Proposed comparative benchmark design against GA, PSO, GWO, NSGA-II, and MOEA/D.",
    caveat:
      "Active research concept under formulation; empirical implementation results are not yet published.",
  },
  {
    id: "arabic-ocr-cnn",
    title: "Arabic Handwritten Letter Recognition with Confidence Gating",
    status: "Controlled Experiment",
    summary:
      "Custom PyTorch CNN with OpenCV preprocessing, FastAPI serving, and an explicit Confidence Manager that abstains on low-confidence or invalid inputs across 28 isolated Arabic letter classes.",
    evidence:
      "On its defined test set: 21 unit/integration checks passed, 85.11% accepted-prediction accuracy (40/47 accepted), 63.49% overall valid-character accuracy, 7/7 invalid-input rejections, and 8.26 ms mean end-to-end latency.",
    caveat:
      "Scoped strictly to isolated characters on a controlled test split—not connected Arabic cursive words or unconstrained smartphone photography.",
  },
  {
    id: "pso-rf-iris",
    title: "PSO Hyperparameter Optimization for Random Forest",
    status: "Controlled Experiment",
    summary:
      "Controlled optimization study evaluating Particle Swarm Optimization for Random Forest parameter search on the Iris dataset.",
    evidence:
      "In the controlled benchmark split, classification accuracy improved from 73% (8 errors) to 100% (0 errors).",
    caveat:
      "Single small-dataset experimental result illustrating search behavior, not a general claim across arbitrary tabular problems.",
  },
] as const;

export const KNOWLEDGE_SHARING = [
  {
    id: "newsletter",
    title: "LangChain Learning Journey",
    kind: "LinkedIn Technical Newsletter",
    metric: "4,700+ readers",
    description:
      "Practical technical articles breaking down LangChain, LangGraph, RAG retrieval pipelines, and modern AI agent patterns through concrete engineering examples for students and Arabic/English developers.",
    url: "https://www.linkedin.com/in/ali-developments",
    cta: "Read on LinkedIn",
  },
  {
    id: "tech-nights",
    title: "IEEE SCU Tech Nights — AI Agents & CANALIX",
    kind: "Live Engineering Workshops",
    metric: "2 sessions · 15+ mentored learners",
    description:
      "Delivered applied technical sessions demystifying agentic orchestration, vector databases, and workflow reliability using the CANALIX teaching architecture to connect concepts with working demos.",
    url: "https://www.linkedin.com/in/ali-developments",
    cta: "Connect on LinkedIn",
  },
] as const;
