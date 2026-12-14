import type { DestinationId } from "./destinations";

export type CaseStudySlug = "devsim-ai" | "studentops-ai" | "petronarm-ai";

export interface CaseStudyScreenshot {
  src: string;
  alt: string;
  caption: string;
}

export interface CaseStudyMetric {
  label: string;
  value: string;
  context: string;
}

export interface CaseStudyStatusRow {
  component: string;
  status: "Implemented" | "Experimental" | "Planned";
  detail: string;
}

export interface FlagshipCaseStudy {
  slug: CaseStudySlug;
  destinationId: DestinationId;
  index: string;
  name: string;
  subtitle: string;
  tagline: string;
  domain: string;
  statusLabel: string;
  cardSummary: string;
  technicalLine: string;
  tags: readonly string[];
  repoUrl: string;
  repoVisibilityNote: string;
  localVideoSrc?: string;
  demoVideoUrl?: string;
  demoThumbnailSrc?: string;
  demoThumbnailAlt?: string;
  demoDurationNote?: string;
  problem: string;
  solution: string;
  individualContribution: {
    summary: string;
    points: readonly string[];
    teamAttribution: string;
  };
  architectureSummary: string;
  architectureHighlights: readonly {
    title: string;
    detail: string;
  }[];
  engineeringDecisions: readonly {
    decision: string;
    rationale: string;
  }[];
  challenges: readonly string[];
  verifiedResults: readonly CaseStudyMetric[];
  resultsCaveat: string;
  statusMatrix?: readonly CaseStudyStatusRow[];
  limitations: readonly string[];
  lessonsLearned: readonly string[];
  screenshots: readonly CaseStudyScreenshot[];
  stack: readonly string[];
}

export interface SecondaryProjectItem {
  id: string;
  name: string;
  role: string;
  summary: string;
  stack: readonly string[];
  evidence: string;
  repoUrl?: string;
}

export const FLAGSHIP_CASE_STUDIES: readonly FlagshipCaseStudy[] = [
  {
    slug: "devsim-ai",
    destinationId: "devsim-ai",
    index: "01",
    name: "DevSim AI",
    subtitle: "AI-Powered Software Engineering Workplace Simulator",
    tagline: "Get the experience before the job.",
    domain: "Agentic AI · Multi-Agent Orchestration · Egyptian Arabic Voice AI",
    statusLabel: "Working Prototype · Collaborative Project",
    cardSummary:
      "A virtual software workplace where junior developers work real open-source repository tickets alongside four specialized AI coworkers—Client, PM, Senior Engineer, and QA—over text and live Egyptian Arabic voice.",
    technicalLine:
      "LangGraph multi-agent orchestration, durable PostgreSQL workflow state, fail-closed review gates, and an independent Egyptian Arabic LiveKit + VoiceTut GPU speech engine.",
    tags: [
      "Agentic AI",
      "LangGraph",
      "LiveKit WebRTC",
      "Egyptian Arabic TTS",
      "FastAPI",
      "React 19",
      "PostgreSQL",
    ],
    repoUrl: "https://github.com/Ali-Developments/DevSim-AI",
    repoVisibilityNote: "Private source repository (Ali-Developments/DevSim-AI)",
    localVideoSrc: "/videos/devsim-ai.mp4",
    demoVideoUrl:
      "https://drive.google.com/file/d/12GMMNre1SPadZqyz4x2iAThTlSGAyhfJ/view?usp=sharing",
    demoThumbnailSrc: "/images/projects/devsim/demo-thumbnail.jpg",
    demoThumbnailAlt:
      "DevSim AI official product demo preview showing the virtual software engineering workplace landing screen — click to watch the 5-minute demo video",
    demoDurationNote: "5-minute product demo (Google Drive)",
    problem:
      "Junior developers face a persistent readiness gap: isolated tutorials and coding challenges do not teach requirements clarification, unfamiliar codebase navigation, multi-stage review cycles, or defending technical choices. Meanwhile, conventional coding chatbots write the solution for the learner instead of building engineering judgment.",
    solution:
      "DevSim AI places one human junior developer inside a simulated engineering team (Nile Software Systems) anchored to real pinned open-source repositories (TinyDB, Flask Microblog, FastAPI Full-Stack Template). Four role-scoped AI colleagues—Client (Omar), Project Manager (Asmaa), Senior Engineer (Abdelrahman), and QA Engineer (Yasmin)—coordinate via LangGraph and PostgreSQL while the human remains accountable for writing and revising the solution.",
    individualContribution: {
      summary:
        "Co-led the multi-agent architecture with focus on LangGraph workflow orchestration, the Senior Engineer mentorship/review agent, and the independent Egyptian Arabic voice engine research and integration.",
      points: [
        "Designed and coordinated LangGraph workflow state transitions, role boundaries, and fail-closed completion policies across direct chat and submission review graphs.",
        "Focused on the Senior Engineer agent pipeline—enabling repository-aware progressive hints and line-by-line review findings without solving the task for the learner.",
        "Researched, benchmarked, and integrated the independent Egyptian Arabic voice engine (LiveKit WebRTC, Silero VAD, Groq Whisper STT, and a persistent CUDA VoiceTut Egyptian Tashkeel GPU worker) decoupled from role business logic.",
        "Aligned speech quality and latency through cached reference speaker conditioning, 16 kHz PCM STT payloads, and sentence-boundary synthesis.",
      ],
      teamAttribution:
        "Collaborative engineering project built alongside Ziad (co-lead agent architecture, QA & tools), Salma (PM agent), Rana (Client agent), and Salah (application layer). Ali was not a registered member of the separate DevSim hackathon submission team.",
    },
    architectureSummary:
      "DevSim AI is not four disconnected chatbots. Every role exposes a strict public entrypoint behind server-side tool permissions (`core/permissions.py`) and shares a transactional PostgreSQL 17 state machine (`pg_try_advisory_xact_lock`) so text chat, PDF/text submissions, and Egyptian Arabic LiveKit voice calls all converge onto the same workflow state.",
    architectureHighlights: [
      {
        title: "Four Role-Scoped Coworker Agents",
        detail:
          "Client (requirements & acceptance criteria, isolated from source code), PM (LangGraph StateGraph ticketing & synthesis), Senior Engineer (progressive codebase mentorship & review), and QA Engineer (fail-closed criteria audit & spoken verification).",
      },
      {
        title: "Deterministic Fail-Closed Review Pipeline",
        detail:
          "Submissions move through Received → QA Assessment → Senior Review → PM Decision → 6-Category Weighted Evaluation. Tickets close only when QA passes with valid evidence and Senior approves the latest attempt.",
      },
      {
        title: "Independent Egyptian Arabic Voice Runtime",
        detail:
          "One persistent CUDA VoiceTut Egyptian Tashkeel worker serves all four speaker profiles at 24 kHz mono PCM over LiveKit WebRTC, paired with Silero VAD and Groq Whisper large-v3-turbo STT.",
      },
      {
        title: "Evidence Provenance & Buffered Streaming",
        detail:
          "AgentService caches requests by SHA-256 hash, validates JSON against strict Pydantic schemas, strips unretrieved evidence UUIDs, and prevents internal reasoning tags from leaking to chat or TTS.",
      },
    ],
    engineeringDecisions: [
      {
        decision: "Decouple the Egyptian Arabic voice engine from role logic",
        rationale:
          "Routing LiveKit room tokens (`workplace-<session>-<role>`) into the same FastAPI/LangGraph business logic allows speech models to evolve independently without rewriting agent workflows.",
      },
      {
        decision: "Restore 32-step sentence-level TTS over aggressive comma splitting",
        rationale:
          "Lower generation steps (24) and comma-level chunking reduced latency in experiments but degraded Egyptian Arabic prosody; quality-first synthesis restored 32 steps and sentence boundaries with cached speaker conditioning.",
      },
      {
        decision: "Separate document/static review from executed runtime tests",
        rationale:
          "QA tags every finding with explicit evidence provenance (`static_analysis`, `document_evidence`, `executed_test`) so policy assessments are never misrepresented as sandbox test execution.",
      },
    ],
    challenges: [
      "Preventing duplicate task transitions and race conditions between streaming API requests, background workers, and voice turns—addressed via PostgreSQL transactional advisory locks and idempotent request hashing.",
      "Balancing natural Egyptian Arabic prosody and Arabic/English code-switching against real-time turn latency on an 8 GB VRAM RTX 4060 Laptop GPU.",
      "Keeping the Senior Engineer helpful on unfamiliar repositories without collapsing into a standard code-completion chatbot.",
    ],
    verifiedResults: [
      {
        label: "STT Comparison (8 recordings)",
        value: "19.42% WER",
        context:
          "Groq Whisper large-v3-turbo vs 33.73% local Whisper small CPU (small historical benchmark)",
      },
      {
        label: "Warm Voice Turns (30 turns)",
        value: "2.465 s p50",
        context:
          "End-to-first-audio in experimental 24-step recorded-audio run (30/30 completed; quality-first build restored 32 steps)",
      },
      {
        label: "Local GPU TTS Footprint",
        value: "~2.1–2.2 GB VRAM",
        context:
          "Persistent cached VoiceTut worker on RTX 4060 Laptop GPU (hardware/config dependent)",
      },
      {
        label: "Historical Local Backend Suite",
        value: "40 / 40 passing",
        context:
          "Reported in historical foundation audit; requires fresh rerun for current revision",
      },
    ],
    resultsCaveat:
      "All measurements above are historical controlled experiments from development logs—not production SLAs, validated MOS scores, or proven educational outcome studies.",
    limitations: [
      "No publicly hosted live deployment URL is verified at this stage; the platform currently runs as a local/prototype stack.",
      "VoiceTut synthesizes at sentence/utterance boundaries rather than native token-level streaming, and cloud STT/LLM calls mean the voice pipeline is not fully offline.",
      "Educational impact and SDG alignment represent design goals rather than independently validated learner outcome studies.",
    ],
    lessonsLearned: [
      "Caching GPU model weights and speaker reference conditioning eliminates repeated startup overhead and keeps multi-role voice switching practical on consumer VRAM.",
      "Explicit contracts, typed schemas, and database-backed state machines matter far more than prompt length when coordinating four specialized agents.",
    ],
    screenshots: [
      {
        src: "/images/projects/devsim/task-details.png",
        alt: "DevSim AI task workspace showing TinyDB ticket brief, business requirements, and acceptance criteria",
        caption:
          "Ticket workspace anchored to a real pinned open-source repository (msiemens/tinydb) with versioned requirements and submission controls.",
      },
      {
        src: "/images/projects/devsim/voice-meeting.png",
        alt: "DevSim AI Egyptian Arabic Voice Meeting Room connected to the Senior Engineer via LiveKit WebRTC",
        caption:
          "LiveKit WebRTC voice meeting room dispatching role-scoped calls to the shared VoiceTut Egyptian Tashkeel GPU worker.",
      },
      {
        src: "/images/projects/devsim/review-pipeline.png",
        alt: "DevSim AI 5-stage deterministic review pipeline showing QA criteria audit, Senior approval, and 6-category evaluation",
        caption:
          "Fail-closed 5-stage review pipeline pairing typed QA evidence provenance with Senior review and 6-dimension skill evaluation.",
      },
      {
        src: "/images/projects/devsim/developer-performance.png",
        alt: "DevSim AI developer skill profile telemetry across six weighted engineering dimensions",
        caption:
          "Evidence-backed developer skill profile summarizing performance across functional correctness, code quality, testing, problem solving, communication, and workflow discipline.",
      },
    ],
    stack: [
      "Python 3.11+",
      "FastAPI",
      "LangGraph",
      "LangChain",
      "Groq (Whisper & LLM)",
      "LiveKit WebRTC",
      "Silero VAD",
      "VoiceTut Egyptian Tashkeel",
      "PostgreSQL 17",
      "SQLAlchemy & Alembic",
      "PyMuPDF",
      "React 19 & TypeScript",
    ],
  },
  {
    slug: "studentops-ai",
    destinationId: "studentops-ai",
    index: "02",
    name: "StudentOps AI",
    subtitle: "Agentic AI-Powered Organization Management Platform",
    tagline: "Intelligent operations. Connected teams. Human-controlled automation.",
    domain: "Agentic AI · Custom Hybrid ReAct · Role-Based Operations",
    statusLabel: "Collaborative Engineering Project · PR #98 Release Verification",
    cardSummary:
      "A collaborative organizational operations platform connecting a custom deterministic-first hybrid ReAct assistant to real attendance, evaluation, task, and messaging workflows under strict role permissions and human confirmation gates.",
    technicalLine:
      "Custom deterministic-first hybrid ReAct agent (not LangGraph), 15 permission-aware tools, Human-in-the-Loop external action confirmation, FastAPI, React 19, and PostgreSQL.",
    tags: [
      "Agentic AI",
      "Hybrid ReAct",
      "HITL Governance",
      "RBAC",
      "FastAPI",
      "React 19",
      "PostgreSQL",
      "Groq & OpenRouter",
    ],
    repoUrl: "https://github.com/ZiadMD/StudentOps-AI-AWS",
    repoVisibilityNote: "Private collaborative repository (ZiadMD/StudentOps-AI-AWS)",
    localVideoSrc: "/videos/studentops-ai.mp4",
    demoVideoUrl:
      "https://drive.google.com/file/d/1NhXFKyRaMPGO0wUmUAmx6WtUJDjVK5E4/view?usp=sharing",
    demoThumbnailSrc: "/images/projects/studentops/demo-thumbnail.png",
    demoThumbnailAlt:
      "StudentOps AI official demo thumbnail showing the Operations Assistant interface with query 'Who was absent today' — click to watch the official product demo",
    demoDurationNote: "55-second narrated product demo (Google Drive)",
    problem:
      "Student organizations manage committees, attendance, performance evaluations, deliverables, and member follow-ups across fragmented spreadsheets and chat threads. Standalone chatbots cannot safely query live operational records or prepare outbound reminders without risking unauthorized access or unapproved messages.",
    solution:
      "StudentOps AI centralizes daily organizational workflows behind role-based permissions and connects an AI Operations Assistant to authorized application tools. Leaders query attendance or performance in natural language and trigger outbound reminders through an explicit Human-in-the-Loop confirmation interface—validated first in student organizations with a long-term vision to adapt the architecture for businesses.",
    individualContribution: {
      summary:
        "Contributed collaboratively to agentic workflow design, operational task organization, and AI/platform engineering alongside the five-member engineering team.",
      points: [
        "Helped structure the AI operations use case from real student-activity workflows (originally initiated around EYE Student Activity HR operations) and organized team task breakdown.",
        "Emphasized security-first boundaries—holding back external enterprise pitching in favor of controlled internal testing, RBAC alignment, and explicit human approval before outbound actions.",
        "Worked within the collaborative team to pair grounded natural-language retrieval with transparent confirmation states rather than unconstrained autonomous dispatch.",
      ],
      teamAttribution:
        "Collaborative engineering team: Ali Mostafa, Ziad Sheashaa, Khaled Elsharkawy, Mohamed Mahmoud Salem, Rana Nader, and Salma Adel. Presented collectively where individual module boundaries are not isolated in public Git history.",
    },
    architectureSummary:
      "StudentOps AI implements a custom deterministic-first hybrid ReAct architecture—explicitly built without LangGraph or LangChain. Authenticated requests pass through deterministic routing before invoking LLM reasoning (Groq with OpenRouter fallback), enforcing role-based tool authorization on every read query and requiring explicit human confirmation before external messaging.",
    architectureHighlights: [
      {
        title: "Custom Deterministic-First Hybrid ReAct Loop",
        detail:
          "Routes predictable queries deterministically and escalates to LLM tool reasoning only when needed, keeping latency predictable and avoiding unnecessary framework overhead.",
      },
      {
        title: "Read vs. External-Action Policy Split",
        detail:
          "Separates read-only operational queries (such as `get_meeting_attendance`) from external side-effect tools (`send_reminder`), which must pause in an Authorization Required confirmation state.",
      },
      {
        title: "End-to-End RBAC Alignment",
        detail:
          "Resolves effective permissions consistently across backend API routes, report scopes, and frontend navigation across six tested organizational roles (region head, admin, HR leader, lead, HR member, member).",
      },
      {
        title: "Demonstrated Grounded HITL Flow",
        detail:
          "Querying 'Who was absent today?' retrieves real demo attendance records (5 present, 0 late, 1 absent), then 'Send reminder' prepares the exact recipient payload and pauses for explicit Confirm & Send approval.",
      },
    ],
    engineeringDecisions: [
      {
        decision: "Build a custom deterministic-first hybrid ReAct agent instead of adopting LangGraph",
        rationale:
          "Direct control over deterministic routing, authorization checks, and provider fallback (Groq / OpenRouter) kept the operational assistant inspectable and tightly coupled to application permissions.",
      },
      {
        decision: "Gate outbound WhatsApp reminders behind explicit JSON/message confirmation",
        rationale:
          "Preventing autonomous external messaging ensures organizational leaders verify exact recipients, event details, and bilingual message text before dispatch.",
      },
      {
        decision: "Unify effective permission resolution across frontend navigation and backend endpoints",
        rationale:
          "Eliminated UI/API drift across six distinct roles so users only see tabs and report scopes authorized by backend policy.",
      },
    ],
    challenges: [
      "Keeping role-based permissions synchronized between sidebar visibility, report scopes, and backend API responses across six organizational hierarchy levels.",
      "Ensuring natural-language operational queries remain grounded in database state while preventing unintended external WhatsApp sends.",
      "Designing bilingual English/Arabic operational workflows and executive summaries without cluttering daily committee tasks.",
    ],
    verifiedResults: [
      {
        label: "Backend RBAC Regression",
        value: "15 / 15 passed",
        context:
          "Targeted release suite reported on PR #98 (feat/rbac-consistency-and-readme)",
      },
      {
        label: "Frontend RBAC Regression",
        value: "32 / 32 passed",
        context:
          "Targeted release suite reported on PR #98 alongside clean TypeScript/Vite build",
      },
      {
        label: "Role Navigation Matrix",
        value: "75 / 75 tabs",
        context:
          "Playwright check across 6 demo accounts with zero 401/403/500 errors during navigation checks",
      },
      {
        label: "Registered Agent Tools",
        value: "14 read + 1 HITL",
        context:
          "Historical repository audit (14 read-only query tools + 1 confirmation-gated send_reminder tool)",
      },
    ],
    resultsCaveat:
      "Verification numbers reflect targeted PR #98 release checks on demo accounts (commit 45d6c3f), not a full repository security audit or production enterprise deployment.",
    limitations: [
      "Student organizations are the initial evaluation context; business/enterprise expansion is a future architectural direction rather than a completed deployment.",
      "External WhatsApp dispatch was intentionally stopped at the confirmation gate in the official demo—live WhatsApp delivery is not claimed from demo footage.",
      "Although the repository name includes AWS, no active public AWS deployment is claimed.",
    ],
    lessonsLearned: [
      "Deterministic routing before LLM tool selection dramatically simplifies authorization guarantees in operational software.",
      "Security feedback early in development reinforces why internal validation and RBAC consistency must precede commercial positioning.",
    ],
    screenshots: [
      {
        src: "/images/projects/studentops/02-dashboard.png",
        alt: "StudentOps AI organization overview dashboard showing operational summaries and role-aware navigation",
        caption:
          "Role-aware workspace overview centralizing committee status, schedules, attendance, and operational shortcuts.",
      },
      {
        src: "/images/projects/studentops/03-operations-assistant.png",
        alt: "StudentOps AI Operations Assistant invoking get_meeting_attendance tool to return grounded attendance results",
        caption:
          "Operations Assistant executing the authorized `get_meeting_attendance` tool and returning grounded counts from demo data.",
      },
      {
        src: "/images/projects/studentops/04-hitl-confirmation.png",
        alt: "StudentOps AI Authorization Required human-in-the-loop confirmation panel before sending a WhatsApp reminder",
        caption:
          "Human-in-the-Loop confirmation gate inspecting the exact `send_reminder` payload and bilingual message preview before any external dispatch.",
      },
      {
        src: "/images/projects/studentops/05-evaluations-scoreboard.png",
        alt: "StudentOps AI structured evaluations and committee performance scoreboard",
        caption:
          "Structured member evaluation tracking and scoreboard analytics replacing fragmented spreadsheets.",
      },
      {
        src: "/images/projects/studentops/07-executive-reports.png",
        alt: "StudentOps AI executive reporting dashboard with committee operational metrics",
        caption:
          "Executive reporting view providing scoped leadership visibility across committees.",
      },
    ],
    stack: [
      "Python",
      "FastAPI (Async)",
      "Custom Hybrid ReAct Agent",
      "Groq & OpenRouter",
      "PostgreSQL",
      "SQLAlchemy & Alembic",
      "React 19 & TypeScript",
      "Vite & Tailwind CSS",
      "WhatsApp / OpenWA (HITL-gated)",
      "Pytest, Vitest & Playwright",
    ],
  },
  {
    slug: "petronarm-ai",
    destinationId: "petronarm-ai",
    index: "03",
    name: "PetroNarm AI (PW-ADAPT)",
    subtitle: "Cyber-Physical Produced Water Decision Support Architecture",
    tagline: "Closed-loop sensing, explainable risk, and engineer-gated treatment routing.",
    domain: "Cyber-Physical AI · Explainable ML (SHAP) · Hexagonal Architecture",
    statusLabel: "Graduation Project · Architecture-v1 Skeleton & Bench Concept",
    cardSummary:
      "An undergraduate graduation engineering platform for oilfield produced water analysis, treatment route screening, techno-economic P10/P50/P90 cost estimation, SHAP explainability, and safety-gated advisory orchestration.",
    technicalLine:
      "Hexagonal FastAPI + LangGraph advisory supervisor, bifurcated SHAP + deterministic explainability, cryptographic human approval gate, and micro-dilution sensing skid concept.",
    tags: [
      "Graduation Project",
      "Hexagonal Architecture",
      "SHAP Explainability",
      "LangGraph Supervisor",
      "FastAPI",
      "Pydantic v2",
      "Safety HITL Gate",
    ],
    repoUrl: "https://github.com/Ali-Developments/PW-ADAPT",
    repoVisibilityNote: "Private graduation repository (Ali-Developments/PW-ADAPT)",
    problem:
      "Upstream oil and gas extraction produces large volumes of complex Produced Water containing high salinity (TDS), hydrocarbons, and suspended solids. Evaluating whether to treat for reuse or pay for deep-well disposal requires coordinating water chemistry, treatment train constraints, cost uncertainty, and strict safety accountability.",
    solution:
      "PW-ADAPT (PetroNarm AI) establishes a hexagonal (Ports-and-Adapters) cyber-physical architecture spanning sensing ingestion, Pydantic v2 validation, ML risk scoring, multi-stage route screening, P10/P50/P90 cost modeling, SHAP attribution, a LangGraph engineering copilot, and a cryptographically verified Human-in-the-Loop approval gate isolating physical actuation.",
    individualContribution: {
      summary:
        "Co-owns SHAP explainability, multi-route economic interpretation (P10/P50/P90 uncertainty), and strict architectural separation between quantitative attribution and agentic advisory synthesis.",
      points: [
        "Enforced the bifurcated explainability boundary: SHAP explains non-linear ML risk models (Ridge, XGBoost, Random Forest) while deterministic constraint logic explains treatment route feasibility—preventing the LLM agent from fabricating scientific justifications.",
        "Contributed to economic cost interpretation and multi-route uncertainty ranking (P10 optimistic, P50 nominal, P90 conservative) comparing reuse trains against deep-well disposal.",
        "Helped structure the hexagonal Ports-and-Adapters skeleton, isolated agent tool facades, and fail-safe engineer approval gates so subsystem owners can swap mock adapters for trained models cleanly.",
      ],
      teamAttribution:
        "Multidisciplinary graduation team: Ali & Roya (SHAP explainability, cost interpretation, agent layer), Hadidi (backend infrastructure), Rana & Hesham (ML risk modeling), Ahmed & Aya (unit process & techno-economic modeling), Nada & Rana (route recommendation), and Ahmed & Nada (ESP32 hardware skid).",
    },
    architectureSummary:
      "PW-ADAPT decouples domain contracts (`app/domain/interfaces/`) from ML runtimes and hardware controllers. In Architecture-v1, all API contracts, LangGraph supervisor paths, fault-isolation boundaries, and approval-token verifications run against deterministic synthetic mock adapters until each subsystem's laboratory-calibrated adapter is integrated.",
    architectureHighlights: [
      {
        title: "Hexagonal Ports-and-Adapters Core",
        detail:
          "Five explicit domain ports (`RiskModelService`, `TreatmentModuleService`, `RecommendationService`, `CostService`, `ExplainabilityService`) plus `HardwareService`, hot-swappable via `config/adapters.yaml`.",
      },
      {
        title: "Bifurcated Explainability (SHAP + Constraints)",
        detail:
          "Separates local SHAP feature attribution for risk scores from deterministic mass-balance and regulatory compliance checks for multi-stage treatment trains.",
      },
      {
        title: "Advisory-Only LangGraph Supervisor",
        detail:
          "Routes simple queries directly to validated repository records and orchestrates full engineering advisories through 8 isolated tools—never actuating valves or pumps autonomously.",
      },
      {
        title: "Cryptographic Human Safety Gate",
        detail:
          "Hardware commands require an explicit engineer approval token bound to an exact `decision_id` match (`approval.decision_id == command.decision_id`), with fault isolation preventing degraded services from returning fabricated outputs.",
      },
    ],
    engineeringDecisions: [
      {
        decision: "Scope out earlier corrosion/fouling prediction to focus on produced-water treatment & reuse",
        rationale:
          "Narrowing the graduation scope allowed coherent end-to-end API contracts, data schemas, and realistic bench-scale micro-dilution sensing specifications.",
      },
      {
        decision: "Build and test a complete Ports-and-Adapters software skeleton with mock adapters first",
        rationale:
          "Let seven subsystem contributors work in parallel against fixed Pydantic v2 schemas and evaluation scenarios without blocking on physical hardware or final ML training.",
      },
      {
        decision: "Design a 1:10–1:20 DI water micro-dilution chamber for bench-scale EC/TDS sensing",
        rationale:
          "High-salinity produced water rapidly fouls standard probes and saturates low-cost conductivity ranges; side-stream dilution (1–2 mL into 20–50 mL) protects sensors during bench prototyping.",
      },
    ],
    challenges: [
      "Harmonizing a multi-source produced-water dataset (reported as 113,530 rows × 108 columns across 8 sources including USGS National v3) with uneven analytical chemistry coverage.",
      "Protecting low-cost prototype sensors (EC, TDS, turbidity, pH, temperature) from high-salinity saturation and hydrocarbon fouling.",
      "Maintaining strict scientific honesty between verified software architecture tests and unvalidated synthetic physical/economic mock outputs.",
    ],
    verifiedResults: [
      {
        label: "Architecture-v1 Software Skeleton",
        value: "22 / 22 skeleton tests",
        context:
          "Reported skeleton suite + 11 end-to-end evaluation scenarios in PW-ADAPT repo (`tests/test_skeleton.py`, `tests/test_evaluation_scenarios.py`)",
      },
      {
        label: "Unified Dataset Assembly",
        value: "113,530 × 108",
        context:
          "Reported consolidated produced-water records across 8 sources including USGS National v3",
      },
      {
        label: "Isolated Agent Tools",
        value: "8 typed tools",
        context:
          "Verified in PW-ADAPT README (`get_sample`, `predict_risk`, `get_shap_explanation`, `search_valid_routes`, `estimate_route_cost`, etc.)",
      },
      {
        label: "Industrial Validation Status",
        value: "Architecture-v1 Only",
        context:
          "Synthetic mock adapters only—explicitly NOT cleared for real-world oilfield or environmental discharge use",
      },
    ],
    resultsCaveat:
      "Scientific & Safety Disclaimer: All predictions, removal efficiencies, cost curves, and hardware commands in PW-ADAPT Architecture-v1 currently use synthetic mock adapters for software contract and safety-gate verification. Physical hardware and industrial models are not yet validated.",
    statusMatrix: [
      {
        component: "FastAPI REST API, Pydantic v2 schemas & Hexagonal Ports",
        status: "Implemented",
        detail:
          "Core ingestion, sample repository, adapter config (`config/adapters.yaml`), and domain interfaces verified with skeleton & scenario tests.",
      },
      {
        component: "LangGraph Advisory Supervisor & Cryptographic Approval Gate",
        status: "Implemented",
        detail:
          "8 isolated tools, intent routing, degraded-mode fault isolation, and `decision_id`-bound approval token enforcement against mock services.",
      },
      {
        component: "SHAP Explainability & P10/P50/P90 Cost Uncertainty Modeling",
        status: "Experimental",
        detail:
          "Model/attribution exploration (Ridge, XGBoost, Random Forest) and techno-economic uncertainty framework undergoing subsystem adapter integration.",
      },
      {
        component: "Bench-Scale ESP32 Micro-Dilution Sensing Skid (500–1000 mL)",
        status: "Experimental",
        detail:
          "Proposed hardware specification (pH, RTD temp, 1:10–1:20 dilution cell for EC/TDS) subject to physical fabrication and salinity calibration.",
      },
      {
        component: "Production ML Adapters, EPRI Benchmarking & Oilfield Dashboard",
        status: "Planned",
        detail:
          "Replacing mock risk/module/route/hardware adapters, empirical EPRI benchmarking, and real-time monitoring UI.",
      },
    ],
    limitations: [
      "Current Architecture-v1 executes deterministic mock adapters rather than laboratory-validated treatment or cost models.",
      "High-salinity and emulsified hydrocarbon interference remain open physical sensor challenges on the bench prototype.",
      "No real-time web UI screenshots exist yet; the current deliverable is an OpenAPI/FastAPI + LangGraph backend architecture.",
    ],
    lessonsLearned: [
      "Hexagonal interfaces and strict Pydantic contracts turn chaotic multi-discipline graduation work into clean, independently testable boundaries.",
      "Never let an LLM agent bypass deterministic domain constraints or actuate physical hardware without a verifiable human approval token.",
    ],
    screenshots: [],
    stack: [
      "Python",
      "FastAPI",
      "Pydantic v2",
      "LangGraph",
      "SHAP",
      "XGBoost & Scikit-learn",
      "YAML Adapter Config",
      "Pytest",
      "ESP32 (Proposed Hardware)",
    ],
  },
] as const;

export const CASE_STUDY_BY_SLUG: Record<CaseStudySlug, FlagshipCaseStudy> =
  FLAGSHIP_CASE_STUDIES.reduce(
    (acc, study) => {
      acc[study.slug] = study;
      return acc;
    },
    {} as Record<CaseStudySlug, FlagshipCaseStudy>,
  );

export const SECONDARY_PROJECTS: readonly SecondaryProjectItem[] = [
  {
    id: "courtrix",
    name: "COURTRIX — AI Legal Assistant",
    role: "Product Owner & AI Workflow Contributor",
    summary:
      "LegalTech MVP serving lawyers in Egypt with document analysis, legal Q&A, and hybrid RAG workflows (LangChain, LangGraph, FAISS, BM25). Scoped MVP priorities, validation questions, and product testing.",
    stack: ["LangChain", "LangGraph", "RAG", "FAISS", "BM25"],
    evidence: "MVP validation stage · 10/10 MVP smoke tests reported",
  },
  {
    id: "multilingual-video-gen",
    name: "AI Multilingual Training Video Generator",
    role: "AI Systems Engineer",
    summary:
      "Structured multi-stage LangGraph workflow orchestrating script generation, localization, subtitle alignment, TTS (Edge TTS), and FFmpeg video assembly with explicit safety gates blocking paid external media APIs (HeyGen/Veo) without user confirmation.",
    stack: ["LangGraph", "FastAPI", "Groq", "Edge TTS", "FFmpeg", "Streamlit"],
    evidence: "GitHub repository · Automated pipeline audit & local RTX 4060 presenter experiments",
    repoUrl:
      "https://github.com/Ali-Developments/AI-Multilingual-Training-Video-Generator",
  },
  {
    id: "multi-agent-assistant",
    name: "Multi-Agent AI Assistant & Multimodal Tools",
    role: "Creator",
    summary:
      "LangGraph routing assistant combining document understanding, web reasoning, and general LLM workflows in Streamlit, alongside applied explorations in Vision Agents and Gemini-powered job application automation.",
    stack: ["LangGraph", "Python", "Streamlit", "Google Gemini API", "Vision LLMs"],
    evidence: "Documented in CV and Ali-Developments GitHub portfolio",
    repoUrl: "https://github.com/Ali-Developments",
  },
] as const;
