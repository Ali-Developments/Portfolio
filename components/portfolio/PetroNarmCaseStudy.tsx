"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { FlagshipCaseStudy } from "@/config/case-studies";
import { SocialIconLink } from "@/components/icons/SocialIconLink";
import { VideoDemoModal } from "@/components/portfolio/VideoDemoModal";

interface PetroNarmCaseStudyProps {
  study: FlagshipCaseStudy;
  nextStudy: Pick<FlagshipCaseStudy, "slug" | "name">;
}

const INTELLIGENCE_PILLARS = [
  {
    index: "01",
    domain: "Agentic AI & Decision Support",
    title: "Advisory-Only LangGraph Supervisor",
    detail:
      "Routes straightforward lookups directly to validated records and synthesizes multi-step engineering advisories through 8 typed, isolated tools—while keeping physical actuation strictly outside autonomous LLM control.",
  },
  {
    index: "02",
    domain: "Explainable AI & SHAP",
    title: "Bifurcated Scientific Attribution",
    detail:
      "Pairs local SHAP feature attribution for non-linear ML risk models (Ridge, XGBoost, Random Forest) with deterministic mass-balance and constraint explanations so scientific justifications are never fabricated.",
  },
  {
    index: "03",
    domain: "Treatment Optimization",
    title: "Multi-Route Screening & P10/P50/P90 Costing",
    detail:
      "Screens multi-stage produced-water reuse trains against deep-well disposal options under optimistic (P10), nominal (P50), and conservative (P90) techno-economic uncertainty bands.",
  },
  {
    index: "04",
    domain: "IoT & Water-Quality Monitoring",
    title: "Micro-Dilution Bench Sensing Concept",
    detail:
      "Pairs an ESP32 bench sensing skid concept (EC, TDS, turbidity, pH, temperature) with a 1:10–1:20 DI water micro-dilution chamber design to protect low-cost probes from high-salinity saturation and fouling.",
  },
] as const;

export function PetroNarmCaseStudy({
  study,
  nextStudy,
}: PetroNarmCaseStudyProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const ctaTriggerRef = useRef<HTMLButtonElement>(null);
  const thumbTriggerRef = useRef<HTMLButtonElement>(null);
  const activeTriggerRef = useRef<HTMLButtonElement | null>(null);

  const openModal = (ref: React.RefObject<HTMLButtonElement | null>) => {
    activeTriggerRef.current = ref.current;
    setModalOpen(true);
  };

  return (
    <article className="editorial-page petro-page">
      {/* Subtle dark water-current & circuitry ambient header backdrop */}
      <div className="petro-ambient-backdrop" aria-hidden="true">
        <svg
          className="petro-wave-svg"
          viewBox="0 0 1200 320"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="petroCurrentA" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#062d5a" stopOpacity="0" />
              <stop offset="45%" stopColor="#00b4cc" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#062d5a" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="petroCurrentB" x1="100%" y1="0%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#062d5a" stopOpacity="0" />
              <stop offset="55%" stopColor="#91b6e8" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#062d5a" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            className="petro-wave-path petro-wave-1"
            d="M0,180 C240,120 420,240 680,170 C920,105 1060,210 1200,155"
            fill="none"
            stroke="url(#petroCurrentA)"
            strokeWidth="1.5"
          />
          <path
            className="petro-wave-path petro-wave-2"
            d="M0,225 C280,275 510,145 780,215 C980,265 1090,180 1200,220"
            fill="none"
            stroke="url(#petroCurrentB)"
            strokeWidth="1.2"
          />
          <path
            className="petro-wave-path petro-wave-3"
            d="M0,135 C190,175 450,95 710,140 C940,180 1070,115 1200,130"
            fill="none"
            stroke="url(#petroCurrentA)"
            strokeWidth="0.9"
          />
        </svg>
      </div>

      {/* 1. Asymmetric Editorial Hero */}
      <header className="petro-hero">
        <div className="petro-hero-copy">
          <p className="petro-eyebrow">
            Graduation Project / Applied AI Research
          </p>
          <h1 className="petro-hero-title">{study.name}</h1>
          <p className="petro-hero-subtitle">
            Intelligent Produced Water Management
          </p>
          <p className="petro-hero-lead">
            Next-generation Aqua Resource Management — uniting cyber-physical
            water sensing, explainable ML risk scoring, and engineer-gated
            advisory orchestration.
          </p>

          <div className="petro-hero-actions">
            {study.localVideoSrc && (
              <button
                ref={ctaTriggerRef}
                type="button"
                className="petro-demo-btn"
                onClick={() => openModal(ctaTriggerRef)}
              >
                <span className="petro-demo-btn-dot" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor">
                    <polygon points="7 5 20 12 7 19 7 5" />
                  </svg>
                </span>
                Watch Project Demo
              </button>
            )}
            <span className="petro-status-inline">
              <span className="petro-status-dot" aria-hidden="true" />
              {study.statusLabel}
            </span>

            <nav
              className="petro-social-row"
              aria-label="PetroNarm AI LinkedIn company page and social posts"
            >
              <SocialIconLink
                platform="linkedin"
                href="https://www.linkedin.com/company/petronarm-ai/home/"
                label="PetroNarm AI on LinkedIn (Company Page)"
                tooltip="PetroNarm AI — Official LinkedIn Company Page"
              />
              <SocialIconLink
                platform="facebook"
                href="https://www.facebook.com/share/p/18GLqJYpGR/"
                label="PetroNarm AI announcement post on Facebook"
                tooltip="PetroNarm AI — Facebook Announcement Post"
              />
              <SocialIconLink
                platform="instagram"
                href="https://www.instagram.com/p/Dgk7xSjN4o0/?utm_source=ig_web_copy_link&avpt=MzRlODBiNWFlZA=="
                label="PetroNarm AI feature post on Instagram"
                tooltip="PetroNarm AI — Instagram Feature Post"
              />
            </nav>
          </div>
        </div>

        {/* Right Side: Official Logo Emblem in Animated Water-Current Orbit */}
        <div className="petro-hero-emblem" aria-label="Official PetroNarm AI emblem">
          <svg
            className="petro-emblem-rings"
            viewBox="0 0 300 300"
            aria-hidden="true"
          >
            <circle
              cx="150"
              cy="150"
              r="132"
              fill="none"
              stroke="rgba(0, 180, 204, 0.22)"
              strokeWidth="1"
              strokeDasharray="6 8"
              className="petro-ring-spin-slow"
            />
            <circle
              cx="150"
              cy="150"
              r="112"
              fill="none"
              stroke="rgba(145, 182, 232, 0.26)"
              strokeWidth="1"
              strokeDasharray="48 18 12 18"
              className="petro-ring-spin-reverse"
            />
            {/* Subtle circuit traces */}
            <path
              d="M28 150 H64 M236 150 H272 M150 28 V52 M150 248 V272"
              stroke="rgba(0, 180, 204, 0.3)"
              strokeWidth="1"
            />
            <circle cx="28" cy="150" r="2.5" fill="#00b4cc" opacity="0.7" />
            <circle cx="272" cy="150" r="2.5" fill="#00b4cc" opacity="0.7" />
          </svg>

          <div className="petro-logo-wrap">
            <Image
              src="/images/projects/petronarm/logo.png"
              alt="Official PetroNarm AI circular logo"
              width={184}
              height={184}
              priority
              className="petro-logo-img"
            />
          </div>
        </div>
      </header>

      {/* 2. Editorial Film Presentation */}
      {study.localVideoSrc &&
        study.demoThumbnailSrc &&
        study.demoThumbnailAlt && (
          <section
            className="petro-film-section"
            aria-labelledby="petro-film-heading"
          >
            <div className="petro-film-meta">
              <div>
                <p className="petro-eyebrow">Conceptual Visualization</p>
                <h2 id="petro-film-heading" className="petro-film-title">
                  System Concept Walkthrough
                </h2>
              </div>
              <span className="petro-film-duration">
                Conceptual Overview · 0:43
              </span>
            </div>

            <button
              ref={thumbTriggerRef}
              type="button"
              className="petro-film-trigger"
              onClick={() => openModal(thumbTriggerRef)}
              aria-label="Play PetroNarm AI conceptual overview video"
            >
              <Image
                src={study.demoThumbnailSrc}
                alt={study.demoThumbnailAlt}
                width={1024}
                height={576}
                priority
                className="petro-film-poster"
              />
              <span className="petro-film-scrim" aria-hidden="true" />
              <span className="petro-film-play" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                  <polygon points="8 5 20 12 8 19 8 5" />
                </svg>
              </span>
            </button>

            <p className="petro-film-disclosure">
              Promotional and conceptual visualization illustrating produced-water
              facility monitoring, treatment units, and the engineering analytics
              interface concept. This walkthrough illustrates architectural intent
              rather than an operational industrial deployment.
            </p>
          </section>
        )}

      {/* 3. Industrial Problem → Proposed Solution (Asymmetric Split) */}
      <section
        className="petro-split-section"
        aria-labelledby="petro-problem-heading"
      >
        <div className="petro-split-problem">
          <p className="petro-eyebrow">01 · Industrial Problem</p>
          <h2 id="petro-problem-heading" className="petro-section-title">
            High-salinity produced water demands accountable treatment decisions.
          </h2>
          <p className="petro-prose">{study.problem}</p>
        </div>

        <div className="petro-split-solution">
          <p className="petro-eyebrow">02 · Proposed Solution</p>
          <h3 className="petro-sub-title">
            Hexagonal Cyber-Physical Decision Support
          </h3>
          <p className="petro-prose">{study.solution}</p>
        </div>
      </section>

      {/* 4. System Architecture Focal Point */}
      <section
        className="petro-arch-section"
        aria-labelledby="petro-arch-heading"
      >
        <div className="petro-section-head">
          <p className="petro-eyebrow">03 · System Architecture</p>
          <h2 id="petro-arch-heading" className="petro-section-title">
            Ports-and-Adapters Core &amp; Safety-Gated Actuation
          </h2>
          <p className="petro-prose petro-arch-lead">{study.architectureSummary}</p>
        </div>

        {/* Crisp Responsive SVG Architecture Diagram */}
        <figure className="petro-diagram-frame">
          <svg
            viewBox="0 0 920 330"
            className="petro-diagram-svg"
            role="img"
            aria-label="PetroNarm AI Hexagonal Ports-and-Adapters Architecture Diagram showing sensing ingestion, five domain ports, bifurcated SHAP and constraint explainability, LangGraph advisory supervisor, and cryptographic human safety gate"
          >
            <defs>
              <marker
                id="petroArrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#00b4cc" />
              </marker>
            </defs>

            {/* Layer 1: Sensing & Validation */}
            <rect
              x="18"
              y="48"
              width="196"
              height="234"
              rx="10"
              fill="#0c1526"
              stroke="rgba(145,182,232,0.28)"
            />
            <text x="34" y="76" fill="#00b4cc" fontSize="11" fontFamily="monospace">
              SENSING &amp; INGESTION
            </text>
            <rect
              x="34"
              y="96"
              width="164"
              height="68"
              rx="6"
              fill="#121e33"
              stroke="rgba(0,180,204,0.3)"
            />
            <text x="46" y="122" fill="#f0f3f8" fontSize="13" fontWeight="600">
              Micro-Dilution Skid
            </text>
            <text x="46" y="144" fill="#a9b1c0" fontSize="11">
              1:10–1:20 DI · ESP32 Probes
            </text>
            <rect
              x="34"
              y="186"
              width="164"
              height="68"
              rx="6"
              fill="#121e33"
              stroke="rgba(145,182,232,0.25)"
            />
            <text x="46" y="212" fill="#f0f3f8" fontSize="13" fontWeight="600">
              Pydantic v2 Ingestion
            </text>
            <text x="46" y="234" fill="#a9b1c0" fontSize="11">
              Water Chemistry Validation
            </text>

            {/* Arrow L1 -> L2 */}
            <line
              x1="214"
              y1="165"
              x2="262"
              y2="165"
              stroke="#00b4cc"
              strokeWidth="1.6"
              markerEnd="url(#petroArrow)"
            />

            {/* Layer 2: Hexagonal Domain Core */}
            <rect
              x="266"
              y="26"
              width="344"
              height="278"
              rx="12"
              fill="#0a1629"
              stroke="#00b4cc"
              strokeOpacity="0.55"
              strokeWidth="1.4"
            />
            <text x="284" y="54" fill="#00b4cc" fontSize="11" fontFamily="monospace">
              HEXAGONAL DOMAIN CORE (5 PORTS)
            </text>

            {/* 5 Ports */}
            <rect x="284" y="72" width="148" height="44" rx="6" fill="#0f2342" stroke="rgba(145,182,232,0.3)" />
            <text x="296" y="99" fill="#f0f3f8" fontSize="12" fontWeight="600">RiskModelService</text>

            <rect x="444" y="72" width="148" height="44" rx="6" fill="#0f2342" stroke="rgba(145,182,232,0.3)" />
            <text x="454" y="99" fill="#f0f3f8" fontSize="12" fontWeight="600">TreatmentModule</text>

            <rect x="284" y="130" width="148" height="44" rx="6" fill="#0f2342" stroke="rgba(145,182,232,0.3)" />
            <text x="296" y="157" fill="#f0f3f8" fontSize="12" fontWeight="600">Recommendation</text>

            <rect x="444" y="130" width="148" height="44" rx="6" fill="#0f2342" stroke="rgba(145,182,232,0.3)" />
            <text x="454" y="157" fill="#f0f3f8" fontSize="12" fontWeight="600">CostService (P10–90)</text>

            {/* Bifurcated Explainability Box */}
            <rect
              x="284"
              y="192"
              width="308"
              height="92"
              rx="8"
              fill="#101d35"
              stroke="rgba(0,180,204,0.45)"
            />
            <text x="298" y="216" fill="#9ceeff" fontSize="11" fontFamily="monospace">
              BIFURCATED EXPLAINABILITY BOUNDARY
            </text>
            <text x="298" y="240" fill="#f0f3f8" fontSize="12">
              • SHAP Attribution → Non-linear ML Risk Models
            </text>
            <text x="298" y="262" fill="#f0f3f8" fontSize="12">
              • Deterministic Constraints → Route Feasibility
            </text>

            {/* Arrow L2 -> L3 */}
            <line
              x1="610"
              y1="165"
              x2="656"
              y2="165"
              stroke="#00b4cc"
              strokeWidth="1.6"
              markerEnd="url(#petroArrow)"
            />

            {/* Layer 3: Advisory Supervisor & Cryptographic Human Gate */}
            <rect
              x="660"
              y="48"
              width="242"
              height="234"
              rx="10"
              fill="#0c1526"
              stroke="rgba(145,182,232,0.28)"
            />
            <text x="676" y="76" fill="#00b4cc" fontSize="11" fontFamily="monospace">
              ADVISORY &amp; SAFETY GATE
            </text>
            <rect
              x="676"
              y="96"
              width="210"
              height="74"
              rx="6"
              fill="#121e33"
              stroke="rgba(145,182,232,0.3)"
            />
            <text x="690" y="122" fill="#f0f3f8" fontSize="13" fontWeight="600">
              LangGraph Supervisor
            </text>
            <text x="690" y="143" fill="#a9b1c0" fontSize="11">
              8 Typed Isolated Tools (Advisory)
            </text>

            <rect
              x="676"
              y="188"
              width="210"
              height="74"
              rx="6"
              fill="#15253e"
              stroke="#00b4cc"
              strokeOpacity="0.6"
            />
            <text x="690" y="214" fill="#9ceeff" fontSize="13" fontWeight="600">
              Engineer HITL Gate
            </text>
            <text x="690" y="235" fill="#a9b1c0" fontSize="11">
              Token Bound to decision_id
            </text>
          </svg>
        </figure>

        {/* Clean Ruled Architecture Specifications */}
        <div className="petro-arch-specs">
          {study.architectureHighlights.map((item) => (
            <div key={item.title} className="petro-arch-spec-item">
              <h3 className="petro-arch-spec-title">{item.title}</h3>
              <p className="petro-arch-spec-detail">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Core Intelligence — Numbered Dossier Rows */}
      <section
        className="petro-dossier-section"
        aria-labelledby="petro-intelligence-heading"
      >
        <div className="petro-section-head">
          <p className="petro-eyebrow">04 · Core Intelligence</p>
          <h2 id="petro-intelligence-heading" className="petro-section-title">
            Agentic Orchestration, SHAP, Optimization &amp; Sensing
          </h2>
        </div>

        <div className="petro-dossier-list">
          {INTELLIGENCE_PILLARS.map((pillar) => (
            <div key={pillar.index} className="petro-dossier-row">
              <div className="petro-dossier-num">{pillar.index}</div>
              <div className="petro-dossier-heading">
                <p className="petro-eyebrow">{pillar.domain}</p>
                <h3 className="petro-sub-title">{pillar.title}</h3>
              </div>
              <p className="petro-prose petro-dossier-detail">
                {pillar.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Engineering Contributions & Team Attribution */}
      <section
        className="petro-contrib-section"
        aria-labelledby="petro-contrib-heading"
      >
        <div className="petro-contrib-main">
          <p className="petro-eyebrow">05 · Engineering Contributions</p>
          <h2 id="petro-contrib-heading" className="petro-section-title">
            {study.individualContribution.summary}
          </h2>
          <ul className="editorial-bullets petro-bullets">
            {study.individualContribution.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>

        <aside className="petro-contrib-aside">
          <p className="petro-eyebrow">Team Attribution</p>
          <p className="petro-prose">{study.individualContribution.teamAttribution}</p>

          <p className="petro-eyebrow" style={{ marginTop: "1.5rem" }}>
            Stack &amp; Boundaries
          </p>
          <div className="tag-row" style={{ marginTop: "0.6rem" }}>
            {study.tags.map((tag) => (
              <span key={tag} className="tech-tag petro-tech-tag">
                {tag}
              </span>
            ))}
          </div>
        </aside>
      </section>

      {/* 7. Validation Status & Scientific Disclosure */}
      <section
        className="petro-validation-section"
        aria-labelledby="petro-validation-heading"
      >
        <p className="petro-eyebrow">06 · Development &amp; Validation Status</p>
        <h2 id="petro-validation-heading" className="petro-section-title">
          Verified Skeleton Contracts &amp; Scientific Scope
        </h2>

        <div className="petro-stat-strip">
          {study.verifiedResults.map((metric) => (
            <div key={metric.label} className="petro-stat-item">
              <span className="petro-stat-value">{metric.value}</span>
              <span className="petro-stat-label">{metric.label}</span>
              <p className="petro-stat-context">{metric.context}</p>
            </div>
          ))}
        </div>

        <p className="petro-caveat">{study.resultsCaveat}</p>
      </section>

      {/* Footer Navigation */}
      <footer className="editorial-next-row">
        <div>
          <p className="editorial-kicker">Next Project</p>
          <Link href={`/work/${nextStudy.slug}`} className="next-project-link">
            {nextStudy.name}
          </Link>
        </div>
        <Link href="/" className="btn-secondary">
          Back to Orbit
        </Link>
      </footer>

      {modalOpen && study.localVideoSrc && study.demoThumbnailSrc && (
        <VideoDemoModal
          projectName={study.name}
          videoSrc={study.localVideoSrc}
          posterSrc={study.demoThumbnailSrc}
          kickerLabel={study.videoModalKicker ?? "Conceptual Project Overview"}
          trigger={activeTriggerRef}
          onClose={() => setModalOpen(false)}
        />
      )}
    </article>
  );
}
