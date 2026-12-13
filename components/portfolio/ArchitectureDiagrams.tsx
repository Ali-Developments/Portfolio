import type { CaseStudySlug } from "@/config/case-studies";

export function ArchitectureDiagram({ slug }: { slug: CaseStudySlug }) {
  switch (slug) {
    case "devsim-ai":
      return <DevSimArchitectureSVG />;
    case "studentops-ai":
      return <StudentOpsArchitectureSVG />;
    case "petronarm-ai":
      return <PetroNarmArchitectureSVG />;
  }
}

function DevSimArchitectureSVG() {
  return (
    <svg
      viewBox="0 0 880 390"
      width="100%"
      role="img"
      aria-label="DevSim AI architecture diagram showing React workspace, LiveKit WebRTC, independent Egyptian Arabic VoiceTut GPU worker, FastAPI, LangGraph orchestration, four specialized coworker agents, and PostgreSQL state"
      style={{ display: "block", minWidth: "620px", height: "auto" }}
    >
      <defs>
        <marker
          id="arrow-devsim"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#A89BE8" />
        </marker>
      </defs>

      {/* Human Developer & UI */}
      <rect x="20" y="34" width="176" height="92" rx="6" fill="#131222" stroke="#A89BE8" strokeOpacity="0.55" />
      <text x="36" y="60" fill="#A89BE8" fontSize="11" fontFamily="var(--font-mono)">CLIENT LAYER</text>
      <text x="36" y="83" fill="#F0EFF5" fontSize="14" fontWeight="500">React 19 Workspace</text>
      <text x="36" y="103" fill="#9693A5" fontSize="11">Tickets, SSE Chat, Skill Profile</text>

      {/* Independent Voice Pipeline */}
      <rect x="20" y="218" width="176" height="134" rx="6" fill="#131222" stroke="#A89BE8" strokeOpacity="0.7" />
      <text x="36" y="244" fill="#A89BE8" fontSize="11" fontFamily="var(--font-mono)">INDEPENDENT VOICE</text>
      <text x="36" y="266" fill="#F0EFF5" fontSize="13.5" fontWeight="500">LiveKit WebRTC</text>
      <text x="36" y="286" fill="#9693A5" fontSize="11">Silero VAD + Groq Whisper</text>
      <text x="36" y="305" fill="#9693A5" fontSize="11">Shared VoiceTut GPU Worker</text>
      <text x="36" y="324" fill="#A89BE8" fontSize="10.5" fontFamily="var(--font-mono)">24 kHz · 4 Egyptian Profiles</text>

      {/* FastAPI & LangGraph Core */}
      <rect x="256" y="34" width="236" height="176" rx="6" fill="#161428" stroke="#A89BE8" strokeWidth="1.2" />
      <text x="274" y="60" fill="#A89BE8" fontSize="11" fontFamily="var(--font-mono)">ORCHESTRATION CORE</text>
      <text x="274" y="84" fill="#F0EFF5" fontSize="15" fontWeight="500">FastAPI + LangGraph</text>
      <text x="274" y="108" fill="#9693A5" fontSize="11.5">• direct_graph &amp; submission_graph</text>
      <text x="274" y="128" fill="#9693A5" fontSize="11.5">• Role Permissions &amp; Registry</text>
      <text x="274" y="148" fill="#9693A5" fontSize="11.5">• Fail-Closed Completion Policies</text>
      <text x="274" y="168" fill="#9693A5" fontSize="11.5">• PyMuPDF + SHA-256 Idempotency</text>
      <text x="274" y="190" fill="#A89BE8" fontSize="10.5" fontFamily="var(--font-mono)">core/orchestrator.py · policies.py</text>

      {/* PostgreSQL & Pinned Repos */}
      <rect x="256" y="254" width="236" height="98" rx="6" fill="#121120" stroke="#665B9B" strokeOpacity="0.85" />
      <text x="274" y="280" fill="#A89BE8" fontSize="11" fontFamily="var(--font-mono)">STATE &amp; EVIDENCE</text>
      <text x="274" y="303" fill="#F0EFF5" fontSize="14" fontWeight="500">PostgreSQL 17 + GitHub</text>
      <text x="274" y="324" fill="#9693A5" fontSize="11">Advisory locks, 15 tables, pinned OSS SHAs</text>

      {/* Four Specialized Agents */}
      <rect x="556" y="24" width="302" height="72" rx="6" fill="#131222" stroke="#A89BE8" strokeOpacity="0.45" />
      <text x="574" y="49" fill="#F0EFF5" fontSize="13.5" fontWeight="500">Client Agent (Omar)</text>
      <text x="574" y="69" fill="#9693A5" fontSize="11">Requirements (R1/AC1) · Isolated from code</text>

      <rect x="556" y="110" width="302" height="72" rx="6" fill="#131222" stroke="#A89BE8" strokeOpacity="0.45" />
      <text x="574" y="135" fill="#F0EFF5" fontSize="13.5" fontWeight="500">Project Manager (Asmaa)</text>
      <text x="574" y="155" fill="#9693A5" fontSize="11">LangGraph StateGraph · Task &amp; evaluation gates</text>

      <rect x="556" y="196" width="302" height="72" rx="6" fill="#18162E" stroke="#A89BE8" strokeOpacity="0.9" />
      <text x="574" y="221" fill="#F0EFF5" fontSize="13.5" fontWeight="500">Senior Engineer (Abdelrahman)</text>
      <text x="574" y="241" fill="#9693A5" fontSize="11">Codebase hints &amp; reviews · Never solves task</text>

      <rect x="556" y="282" width="302" height="72" rx="6" fill="#131222" stroke="#A89BE8" strokeOpacity="0.45" />
      <text x="574" y="307" fill="#F0EFF5" fontSize="13.5" fontWeight="500">QA Engineer (Yasmin)</text>
      <text x="574" y="327" fill="#9693A5" fontSize="11">Fail-closed evidence audit &amp; spoken interview</text>

      {/* Connectors */}
      <line x1="196" y1="80" x2="252" y2="80" stroke="#A89BE8" strokeWidth="1.2" markerEnd="url(#arrow-devsim)" />
      <line x1="108" y1="126" x2="108" y2="214" stroke="#A89BE8" strokeWidth="1.2" strokeDasharray="4 4" markerEnd="url(#arrow-devsim)" />
      <path d="M 196 270 L 226 270 L 226 150 L 252 150" fill="none" stroke="#A89BE8" strokeWidth="1.2" markerEnd="url(#arrow-devsim)" />
      <line x1="374" y1="210" x2="374" y2="250" stroke="#A89BE8" strokeWidth="1.2" markerEnd="url(#arrow-devsim)" />
      <path d="M 492 92 L 524 92 L 524 60 L 552 60" fill="none" stroke="#A89BE8" strokeOpacity="0.7" markerEnd="url(#arrow-devsim)" />
      <path d="M 492 115 L 524 115 L 524 146 L 552 146" fill="none" stroke="#A89BE8" strokeOpacity="0.7" markerEnd="url(#arrow-devsim)" />
      <path d="M 492 138 L 524 138 L 524 232 L 552 232" fill="none" stroke="#A89BE8" strokeWidth="1.3" markerEnd="url(#arrow-devsim)" />
      <path d="M 492 162 L 524 162 L 524 318 L 552 318" fill="none" stroke="#A89BE8" strokeOpacity="0.7" markerEnd="url(#arrow-devsim)" />
    </svg>
  );
}

function StudentOpsArchitectureSVG() {
  return (
    <svg
      viewBox="0 0 880 350"
      width="100%"
      role="img"
      aria-label="StudentOps AI conceptual architecture showing React frontend, FastAPI RBAC layer, custom deterministic-first hybrid ReAct assistant, 14 read-only tools, and Human-in-the-Loop confirmation gate for send_reminder"
      style={{ display: "block", minWidth: "620px", height: "auto" }}
    >
      <defs>
        <marker
          id="arrow-sops"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#A89BE8" />
        </marker>
      </defs>

      {/* Frontend & Auth */}
      <rect x="20" y="106" width="166" height="114" rx="6" fill="#131222" stroke="#A89BE8" strokeOpacity="0.55" />
      <text x="36" y="132" fill="#A89BE8" fontSize="11" fontFamily="var(--font-mono)">WORKSPACE</text>
      <text x="36" y="155" fill="#F0EFF5" fontSize="14" fontWeight="500">React 19 + FastAPI</text>
      <text x="36" y="176" fill="#9693A5" fontSize="11">RBAC Auth &amp; 6 Roles</text>
      <text x="36" y="196" fill="#9693A5" fontSize="11">EN / AR Operations UI</text>

      {/* Custom Hybrid ReAct Engine */}
      <rect x="234" y="66" width="240" height="194" rx="6" fill="#161428" stroke="#A89BE8" strokeWidth="1.2" />
      <text x="252" y="92" fill="#A89BE8" fontSize="11" fontFamily="var(--font-mono)">CUSTOM HYBRID REACT</text>
      <text x="252" y="116" fill="#F0EFF5" fontSize="14.5" fontWeight="500">Deterministic-First Router</text>
      <text x="252" y="140" fill="#9693A5" fontSize="11.5">1. Permission &amp; Context Gate</text>
      <text x="252" y="160" fill="#9693A5" fontSize="11.5">2. Deterministic Route Check</text>
      <text x="252" y="180" fill="#9693A5" fontSize="11.5">3. ReAct Tool Selection (Groq</text>
      <text x="266" y="197" fill="#9693A5" fontSize="11.5">with OpenRouter fallback)</text>
      <text x="252" y="222" fill="#A89BE8" fontSize="10.5" fontFamily="var(--font-mono)">Custom loop · Not LangGraph</text>

      {/* Read Path */}
      <rect x="536" y="34" width="320" height="108" rx="6" fill="#121120" stroke="#665B9B" strokeOpacity="0.9" />
      <text x="554" y="60" fill="#A89BE8" fontSize="11" fontFamily="var(--font-mono)">READ PATH · 14 TOOLS</text>
      <text x="554" y="83" fill="#F0EFF5" fontSize="14" fontWeight="500">Authorized Data Retrieval</text>
      <text x="554" y="104" fill="#9693A5" fontSize="11">e.g. get_meeting_attendance → PostgreSQL</text>
      <text x="554" y="122" fill="#9693A5" fontSize="11">Returns grounded attendance &amp; scoreboards</text>

      {/* External Action + HITL Gate */}
      <rect x="536" y="176" width="320" height="142" rx="6" fill="#18162E" stroke="#A89BE8" strokeWidth="1.25" />
      <text x="554" y="202" fill="#A89BE8" fontSize="11" fontFamily="var(--font-mono)">EXTERNAL ACTION · 1 TOOL (HITL)</text>
      <text x="554" y="225" fill="#F0EFF5" fontSize="14" fontWeight="500">Human Approval Confirmation</text>
      <text x="554" y="246" fill="#9693A5" fontSize="11">send_reminder prepares payload preview</text>
      <text x="554" y="266" fill="#F0EFF5" fontSize="11">Approved → Authorized WhatsApp / OpenWA</text>
      <text x="554" y="286" fill="#9693A5" fontSize="11">Canceled / Unconfirmed → No external dispatch</text>
      <text x="554" y="305" fill="#A89BE8" fontSize="10" fontFamily="var(--font-mono)">Demo stops at gate · No live send claimed</text>

      {/* Connectors */}
      <line x1="186" y1="163" x2="230" y2="163" stroke="#A89BE8" strokeWidth="1.2" markerEnd="url(#arrow-sops)" />
      <path d="M 474 128 L 505 128 L 505 88 L 532 88" fill="none" stroke="#A89BE8" strokeWidth="1.2" markerEnd="url(#arrow-sops)" />
      <path d="M 474 198 L 505 198 L 505 244 L 532 244" fill="none" stroke="#A89BE8" strokeWidth="1.3" markerEnd="url(#arrow-sops)" />
    </svg>
  );
}

export function PetroNarmArchitectureSVG() {
  return (
    <svg
      viewBox="0 0 880 390"
      width="100%"
      role="img"
      aria-label="PetroNarm AI PW-ADAPT hexagonal cyber-physical architecture showing bench micro-dilution sensing, FastAPI validation, swappable domain ports, SHAP explainability, LangGraph advisory supervisor, and cryptographic engineer approval gate"
      style={{ display: "block", minWidth: "600px", height: "auto" }}
    >
      <defs>
        <marker
          id="arrow-pw"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#A89BE8" />
        </marker>
      </defs>

      {/* Sensing & Validation */}
      <rect x="20" y="34" width="184" height="126" rx="6" fill="#131222" stroke="#A89BE8" strokeOpacity="0.55" />
      <text x="36" y="58" fill="#A89BE8" fontSize="10.5" fontFamily="var(--font-mono)">1. SENSING CONCEPT</text>
      <text x="36" y="80" fill="#F0EFF5" fontSize="13.5" fontWeight="500">Micro-Dilution Skid</text>
      <text x="36" y="100" fill="#9693A5" fontSize="11">500–1000 mL bench tank</text>
      <text x="36" y="118" fill="#9693A5" fontSize="11">1:10–1:20 DI dilution cell</text>
      <text x="36" y="138" fill="#9693A5" fontSize="11">pH, Temp, EC/TDS + Lab API</text>

      {/* Hexagonal Domain Ports */}
      <rect x="246" y="24" width="286" height="214" rx="6" fill="#161428" stroke="#A89BE8" strokeWidth="1.2" />
      <text x="264" y="49" fill="#A89BE8" fontSize="10.5" fontFamily="var(--font-mono)">2. HEXAGONAL PORTS (ADAPTERS.YAML)</text>
      <text x="264" y="72" fill="#F0EFF5" fontSize="14" fontWeight="500">FastAPI + Pydantic v2 Core</text>

      <rect x="264" y="88" width="120" height="44" rx="4" fill="#11101D" stroke="#665B9B" />
      <text x="274" y="107" fill="#F0EFF5" fontSize="11.5">RiskModel Port</text>
      <text x="274" y="122" fill="#9693A5" fontSize="9.5">ML risk classification</text>

      <rect x="396" y="88" width="120" height="44" rx="4" fill="#18162E" stroke="#A89BE8" />
      <text x="406" y="107" fill="#F0EFF5" fontSize="11.5">SHAP Explain Port</text>
      <text x="406" y="122" fill="#A89BE8" fontSize="9.5">Ali &amp; Roya attribution</text>

      <rect x="264" y="144" width="120" height="44" rx="4" fill="#11101D" stroke="#665B9B" />
      <text x="274" y="163" fill="#F0EFF5" fontSize="11.5">Route &amp; Modules</text>
      <text x="274" y="178" fill="#9693A5" fontSize="9.5">Deterministic constraints</text>

      <rect x="396" y="144" width="120" height="44" rx="4" fill="#18162E" stroke="#A89BE8" />
      <text x="406" y="163" fill="#F0EFF5" fontSize="11.5">Cost P10/P50/P90</text>
      <text x="406" y="178" fill="#A89BE8" fontSize="9.5">Reuse vs disposal</text>

      <text x="264" y="218" fill="#9693A5" fontSize="10.5" fontFamily="var(--font-mono)">v1 uses deterministic mock adapters</text>

      {/* LangGraph Supervisor */}
      <rect x="578" y="34" width="280" height="126" rx="6" fill="#131222" stroke="#A89BE8" strokeOpacity="0.7" />
      <text x="596" y="58" fill="#A89BE8" fontSize="10.5" fontFamily="var(--font-mono)">3. ADVISORY ORCHESTRATOR</text>
      <text x="596" y="80" fill="#F0EFF5" fontSize="14" fontWeight="500">LangGraph Supervisor</text>
      <text x="596" y="102" fill="#9693A5" fontSize="11">8 isolated read/analysis tools</text>
      <text x="596" y="120" fill="#9693A5" fontSize="11">Fault-isolated degraded warnings</text>
      <text x="596" y="138" fill="#A89BE8" fontSize="10.5" fontFamily="var(--font-mono)">Advisory only · No autonomous actuation</text>

      {/* Cryptographic Approval Gate */}
      <rect x="578" y="212" width="280" height="146" rx="6" fill="#18162E" stroke="#A89BE8" strokeWidth="1.3" />
      <text x="596" y="236" fill="#A89BE8" fontSize="10.5" fontFamily="var(--font-mono)">4. SAFETY INTERLOCK</text>
      <text x="596" y="260" fill="#F0EFF5" fontSize="14" fontWeight="500">Engineer Approval Gate</text>
      <text x="596" y="282" fill="#9693A5" fontSize="11">Cryptographic token bound to</text>
      <text x="596" y="299" fill="#F0EFF5" fontSize="11" fontFamily="var(--font-mono)">approval.decision_id == cmd.id</text>
      <text x="596" y="323" fill="#9693A5" fontSize="11">Releases command to ESP32 Interface</text>
      <text x="596" y="341" fill="#A89BE8" fontSize="10" fontFamily="var(--font-mono)">MockHardwareService in v1</text>

      {/* Closed-loop verification */}
      <rect x="20" y="266" width="512" height="92" rx="6" fill="#11101D" stroke="#665B9B" strokeDasharray="5 4" />
      <text x="38" y="292" fill="#A89BE8" fontSize="10.5" fontFamily="var(--font-mono)">CLOSED-LOOP VERIFICATION (PROPOSED)</text>
      <text x="38" y="315" fill="#F0EFF5" fontSize="13">Post-treatment telemetry compares effluent vs. target reuse limits → re-plans route</text>
      <text x="38" y="336" fill="#9693A5" fontSize="11">Physical bench prototype &amp; EPRI empirical calibration planned in subsequent graduation phases.</text>

      {/* Connectors */}
      <line x1="204" y1="96" x2="242" y2="96" stroke="#A89BE8" strokeWidth="1.2" markerEnd="url(#arrow-pw)" />
      <line x1="532" y1="96" x2="574" y2="96" stroke="#A89BE8" strokeWidth="1.2" markerEnd="url(#arrow-pw)" />
      <line x1="718" y1="160" x2="718" y2="208" stroke="#A89BE8" strokeWidth="1.3" markerEnd="url(#arrow-pw)" />
      <line x1="578" y1="312" x2="536" y2="312" stroke="#665B9B" strokeWidth="1.2" strokeDasharray="4 3" markerEnd="url(#arrow-pw)" />
      <line x1="112" y1="266" x2="112" y2="164" stroke="#665B9B" strokeWidth="1.2" strokeDasharray="4 3" markerEnd="url(#arrow-pw)" />
    </svg>
  );
}
