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
  kind?: "Ranked Award" | "Training & Validation";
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
    kind: "Ranked Award",
  },
  {
    title: "Second Place — Student Research Competition",
    context: "Undergraduate engineering research competition",
    kind: "Ranked Award",
  },
  {
    title: "Golden of Goldens Award — IEEE SCU",
    context: "IEEE Suez Canal University Student Branch volunteer impact (month pending confirmation)",
    date: "2026",
    kind: "Ranked Award",
  },
  {
    title: "InnovEgypt Business Validation Challenge",
    context: "Product validation & innovation training program",
    kind: "Training & Validation",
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

export interface ResumeImpactMetric {
  value: string;
  label: string;
  detail: string;
}

export const RESUME_IMPACT_METRICS: readonly ResumeImpactMetric[] = [
  {
    value: "3.50 / 4.00",
    label: "Academic CGPA",
    detail: "B.Sc. Artificial Intelligence Engineering, NINU",
  },
  {
    value: "4,700+",
    label: "Newsletter Readers",
    detail: "LangChain Learning Journey on LinkedIn",
  },
  {
    value: "15+",
    label: "Students Mentored",
    detail: "5 IEEE SCU members & 10+ external learners",
  },
  {
    value: "2",
    label: "IEEE Tech Sessions",
    detail: "AI Agents, LangChain, LangGraph & RAG",
  },
] as const;

export interface ResumeProjectEntry {
  id: string;
  name: string;
  subtitle: string;
  period: string;
  status: string;
  role: string;
  summary: string;
  highlights: readonly string[];
  stack: readonly string[];
  caseStudyHref?: string;
  videoSrc?: string;
  posterSrc?: string;
  externalDemoHref?: string;
}

export const RESUME_PROJECTS: readonly ResumeProjectEntry[] = [
  {
    id: "petronarm-ai",
    name: "PetroNarm AI",
    subtitle: "Intelligent Produced Water Management — Graduation Project",
    period: "August 2026 – Present",
    status: "Ongoing Graduation Project",
    role: "AI Systems & Architecture Lead",
    summary:
      "Industrial decision-support system for produced water treatment combining Agentic AI, SHAP explainability, multi-objective optimization, IoT monitoring, and treatment recommendations.",
    highlights: [
      "Connects sensor-backed IoT monitoring with ML prediction, SHAP feature attribution, and human-gated treatment recommendations.",
      "Separates deterministic constraint verification from advisory LLM reasoning for auditable industrial decision support.",
    ],
    stack: ["Agentic AI", "SHAP", "Optimization", "IoT Monitoring", "Python", "FastAPI"],
    caseStudyHref: "/work/petronarm-ai",
    videoSrc: "/videos/petronarm-ai.mp4",
    posterSrc: "/images/projects/petronarm/demo-thumbnail.jpg",
    externalDemoHref:
      "https://drive.google.com/file/d/1eoTvDkVGKpcJl8Ua4tMCcqYErvuvKk9P/view?usp=sharing",
  },
  {
    id: "devsim-ai",
    name: "DevSim AI",
    subtitle: "Agentic Virtual Software Workplace",
    period: "November 2026 – Present",
    status: "Working Prototype · Collaborative Project",
    role: "Co-Lead — Multi-Agent Architecture & Voice Engine",
    summary:
      "Simulated software engineering workplace where junior developers collaborate on real open-source repository tickets with four AI coworkers—AI Client, Project Manager, Senior Engineer, and QA Engineer.",
    highlights: [
      "Co-led collaborative multi-agent orchestration and shared PostgreSQL workflow state across text and live Egyptian Arabic voice.",
      "Built the Senior Engineer mentorship/review pipeline and integrated an independent LiveKit + GPU speech runtime while keeping the human developer accountable for implementation.",
    ],
    stack: ["LangGraph", "Multi-Agent Systems", "LiveKit WebRTC", "FastAPI", "PostgreSQL", "React 19"],
    caseStudyHref: "/work/devsim-ai",
    videoSrc: "/videos/devsim-ai.mp4",
    posterSrc: "/images/projects/devsim/demo-thumbnail.jpg",
  },
  {
    id: "studentops-ai",
    name: "StudentOps AI",
    subtitle: "Intelligent Student Operations Assistant",
    period: "August 2026 – October 2026",
    status: "Engineering Prototype",
    role: "Architect & Developer",
    summary:
      "Organizational operations assistant built on a custom deterministic-first hybrid ReAct architecture with role-based access control, human-in-the-loop approvals, and controlled tool execution.",
    highlights: [
      "Routes structured actions deterministically before bounded ReAct reasoning—explicitly engineered without LangGraph.",
      "Enforces server-side RBAC, explicit human confirmation for state-changing operations, and auditable tool boundaries.",
    ],
    stack: ["Custom Hybrid ReAct", "RBAC", "Human-in-the-Loop", "Python", "FastAPI", "Tool Calling"],
    caseStudyHref: "/work/studentops-ai",
    videoSrc: "/videos/studentops-ai.mp4",
    posterSrc: "/images/projects/studentops/demo-thumbnail.png",
  },
  {
    id: "courtrix",
    name: "COURTRIX",
    subtitle: "AI Legal Assistant",
    period: "January 2026 – August 2026",
    status: "MVP & Product Validation",
    role: "AI Engineer",
    summary:
      "AI-powered legal workflows for a LegalTech platform serving lawyers and law firms, covering document analysis, legal Q&A, and workflow automation.",
    highlights: [
      "Built document analysis, legal Q&A, and workflow automation using LangChain, LangGraph, RAG, FAISS, and BM25.",
      "Contributed to MVP development, product validation, and startup pitching.",
    ],
    stack: ["LangChain", "LangGraph", "RAG", "FAISS", "BM25", "LegalTech"],
  },
] as const;

export interface ResumeCapabilityDomain {
  id: string;
  title: string;
  description: string;
  skills: readonly string[];
}

export const RESUME_CAPABILITY_DOMAINS: readonly ResumeCapabilityDomain[] = [
  {
    id: "agentic-ai",
    title: "Agentic AI & Orchestration",
    description: "Stateful multi-agent workflows, deterministic-first hybrid ReAct loops, and human-in-the-loop tool governance.",
    skills: ["LangGraph", "LangChain", "Hybrid ReAct", "Multi-Agent Systems", "Tool Calling", "LangSmith", "MCP"],
  },
  {
    id: "genai-retrieval",
    title: "Generative AI & Retrieval",
    description: "Hybrid vector/lexical retrieval, grounded generation, prompt engineering, and multimodal/voice pipelines.",
    skills: ["RAG", "LlamaIndex", "FAISS", "ChromaDB", "BM25", "Prompt Engineering", "Voice AI"],
  },
  {
    id: "programming-backend",
    title: "Programming & Backend Development",
    description: "Typed API services, workflow automation, relational persistence, and interactive engineering interfaces.",
    skills: ["Python", "FastAPI", "REST APIs", "SQL", "C", "C++", "Streamlit", "Workflow Automation"],
  },
  {
    id: "ml-xai",
    title: "Machine Learning & Explainable AI",
    description: "Supervised and deep learning models paired with local SHAP attribution and structured evaluation.",
    skills: ["PyTorch", "Scikit-learn", "XGBoost", "TensorFlow", "SHAP", "OpenCV", "Pandas", "NumPy"],
  },
  {
    id: "cloud-deployment",
    title: "Cloud & Deployment",
    description: "Cloud AI services, managed LLM APIs, and reproducible container environments.",
    skills: ["Azure AI", "Azure OpenAI", "Azure ML", "AWS Bedrock", "Docker"],
  },
  {
    id: "dev-tools",
    title: "Development Tools",
    description: "Version control, open-weight model ecosystems, local inference, and external LLM APIs.",
    skills: ["GitHub", "Hugging Face", "Ollama", "Google Gemini API"],
  },
] as const;

export interface ResumeCertificationItem {
  title: string;
  issuer: string;
  category: "AI Specialization" | "Training Program" | "Completed Course";
  featured: boolean;
}

export const RESUME_CERTIFICATIONS: readonly ResumeCertificationItem[] = [
  { title: "Deep Agents", issuer: "LangChain Academy", category: "AI Specialization", featured: true },
  { title: "Ambient Agents with LangGraph", issuer: "LangChain Academy", category: "AI Specialization", featured: true },
  { title: "Foundation: Building Reliable Agents", issuer: "LangChain Academy", category: "AI Specialization", featured: true },
  { title: "Agents Course", issuer: "Hugging Face", category: "AI Specialization", featured: true },
  { title: "AI Agent Fundamentals", issuer: "Hugging Face", category: "AI Specialization", featured: true },
  { title: "Building RAG Agents with LLMs", issuer: "NVIDIA", category: "AI Specialization", featured: true },
  { title: "Building LLM Applications With Prompt Engineering", issuer: "NVIDIA", category: "AI Specialization", featured: true },
  { title: "NVIDIA DLI Summer Training", issuer: "ITI", category: "Training Program", featured: true },
  { title: "AWS Academy Graduate — Cloud Architecting", issuer: "AWS Academy", category: "Training Program", featured: false },
  { title: "Introducing Generative AI with AWS", issuer: "Udacity", category: "Completed Course", featured: false },
  { title: "Planning a Gen AI Project", issuer: "AWS", category: "Completed Course", featured: false },
  { title: "HCIA-AI V3.5 Course", issuer: "Huawei", category: "Completed Course", featured: false },
  { title: "Cloud Architect", issuer: "NTI", category: "Training Program", featured: false },
  { title: "Complete GenAI Course with LangChain & HuggingFace", issuer: "Udemy", category: "Completed Course", featured: false },
  { title: "Exercising Leadership: Foundational Principles", issuer: "HarvardX", category: "Completed Course", featured: false },
] as const;

export const RESUME_LANGUAGES = [
  { language: "Arabic", proficiency: "Native" },
  { language: "English", proficiency: "B1 Level" },
] as const;
