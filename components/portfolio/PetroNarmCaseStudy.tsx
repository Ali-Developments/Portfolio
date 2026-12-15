"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { FlagshipCaseStudy } from "@/config/case-studies";
import { VideoDemoModal } from "@/components/portfolio/VideoDemoModal";

interface PetroNarmCaseStudyProps {
  study: FlagshipCaseStudy;
  nextStudy: Pick<FlagshipCaseStudy, "slug" | "name">;
}

const CAPABILITY_PILLARS = [
  {
    kicker: "01 · Agentic AI & Decision Support",
    title: "Advisory-Only LangGraph Supervisor",
    detail:
      "Routes straightforward lookups directly to validated records and synthesizes multi-step engineering advisories through 8 typed, isolated tools—while keeping physical actuation strictly outside autonomous LLM control.",
  },
  {
    kicker: "02 · Explainable AI & SHAP",
    title: "Bifurcated Scientific Attribution",
    detail:
      "Pairs local SHAP feature attribution for non-linear ML risk models (Ridge, XGBoost, Random Forest) with deterministic mass-balance and constraint explanations so scientific justifications are never fabricated.",
  },
  {
    kicker: "03 · Treatment Optimization",
    title: "Multi-Route Screening & P10/P50/P90 Costing",
    detail:
      "Screens multi-stage produced-water reuse trains against deep-well disposal options under optimistic (P10), nominal (P50), and conservative (P90) techno-economic uncertainty bands.",
  },
  {
    kicker: "04 · IoT & Water-Quality Monitoring",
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
    <article className="editorial-page petronarm-case-study">
      {/* Branded Hero */}
      <header className="petronarm-hero">
        <div className="petronarm-hero-top">
          <div className="petronarm-logo-frame">
            <Image
              src="/images/projects/petronarm/logo.png"
              alt="Official PetroNarm AI circular logo"
              width={112}
              height={112}
              priority
              className="petronarm-logo-img"
            />
          </div>

          <div className="petronarm-hero-copy">
            <p className="petronarm-kicker">
              Graduation Project / Applied AI Research
            </p>
            <h1 className="petronarm-title">{study.name}</h1>
            <p className="petronarm-subtitle">
              Intelligent Produced Water Management
            </p>
            <p className="petronarm-tagline">
              Next-generation Aqua Resource Management
            </p>

            <div className="petronarm-hero-actions">
              {study.localVideoSrc && (
                <button
                  ref={ctaTriggerRef}
                  type="button"
                  className="petronarm-demo-cta"
                  onClick={() => openModal(ctaTriggerRef)}
                >
                  <span className="petronarm-demo-cta-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                      <polygon points="7 5 20 12 7 19 7 5" />
                    </svg>
                  </span>
                  Watch Project Demo
                </button>
              )}
              <span className="petronarm-status-pill">{study.statusLabel}</span>
            </div>
          </div>
        </div>

        {/* Official Project Cover / Banner */}
        <figure className="petronarm-banner-frame">
          <Image
            src="/images/projects/petronarm/banner.png"
            alt="Official PetroNarm AI landscape cover banner — Next-generation Aqua Resource Management"
            width={1600}
            height={600}
            priority
            className="petronarm-banner-img"
          />
        </figure>
      </header>

      {/* Conceptual Video Overview Card */}
      {study.localVideoSrc &&
        study.demoThumbnailSrc &&
        study.demoThumbnailAlt && (
          <section
            className="petronarm-video-section"
            aria-labelledby="petronarm-video-heading"
          >
            <div className="petronarm-video-header">
              <div>
                <p className="petronarm-kicker">
                  Conceptual Visualization &amp; Project Overview
                </p>
                <h2 id="petronarm-video-heading" className="petronarm-section-heading">
                  System Concept Walkthrough
                </h2>
              </div>
              <span className="petronarm-concept-badge">
                Conceptual Overview · 0:43
              </span>
            </div>

            <button
              ref={thumbTriggerRef}
              type="button"
              className="demo-thumb-btn petronarm-demo-thumb"
              onClick={() => openModal(thumbTriggerRef)}
              aria-label="Play PetroNarm AI conceptual overview video"
            >
              <Image
                src={study.demoThumbnailSrc}
                alt={study.demoThumbnailAlt}
                width={1024}
                height={576}
                className="demo-thumb-img"
              />
              <span className="demo-play-overlay" aria-hidden="true">
                <span className="demo-play-circle petronarm-play-circle">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                    <polygon points="8 5 20 12 8 19 8 5" />
                  </svg>
                </span>
              </span>
            </button>

            <p className="petronarm-video-caption">
              Promotional and conceptual visualization illustrating produced-water
              facility monitoring, treatment units, and the engineering analytics
              interface concept. This video illustrates architectural intent rather
              than an operational industrial deployment.
            </p>
          </section>
        )}

      {/* Project Overview */}
      <section className="editorial-block" aria-labelledby="overview-heading">
        <h2 id="overview-heading" className="editorial-label petronarm-label">
          Project Overview
        </h2>
        <div className="editorial-body-col">
          <p className="editorial-lead">{study.cardSummary}</p>
          <p className="editorial-prose">{study.technicalLine}</p>
        </div>
      </section>

      {/* Industrial Problem & Proposed Intelligent Solution */}
      <section className="editorial-block" aria-labelledby="problem-solution-heading">
        <h2 id="problem-solution-heading" className="editorial-label petronarm-label">
          Problem &amp; Solution
        </h2>
        <div className="editorial-body-col petronarm-two-col">
          <div className="petronarm-card">
            <p className="petronarm-card-kicker">Industrial Problem</p>
            <p className="editorial-prose">{study.problem}</p>
          </div>
          <div className="petronarm-card petronarm-card-accent">
            <p className="petronarm-card-kicker">Proposed Intelligent Solution</p>
            <p className="editorial-prose">{study.solution}</p>
          </div>
        </div>
      </section>

      {/* System Architecture */}
      <section className="editorial-block" aria-labelledby="architecture-heading">
        <h2 id="architecture-heading" className="editorial-label petronarm-label">
          System Architecture
        </h2>
        <div className="editorial-body-col">
          <p className="editorial-prose">{study.architectureSummary}</p>
          <div className="petronarm-grid">
            {study.architectureHighlights.map((item) => (
              <div key={item.title} className="petronarm-card">
                <h3 className="petronarm-card-title">{item.title}</h3>
                <p className="petronarm-card-detail">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Agentic AI, SHAP, Treatment Optimization, IoT Monitoring */}
      <section className="editorial-block" aria-labelledby="capabilities-heading">
        <h2 id="capabilities-heading" className="editorial-label petronarm-label">
          Core Intelligence
        </h2>
        <div className="editorial-body-col">
          <div className="petronarm-grid">
            {CAPABILITY_PILLARS.map((pillar) => (
              <div key={pillar.title} className="petronarm-card">
                <p className="petronarm-card-kicker">{pillar.kicker}</p>
                <h3 className="petronarm-card-title">{pillar.title}</h3>
                <p className="petronarm-card-detail">{pillar.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Ali's Engineering Responsibilities & Team */}
      <section className="editorial-block" aria-labelledby="contribution-heading">
        <h2 id="contribution-heading" className="editorial-label petronarm-label">
          Engineering Role
        </h2>
        <div className="editorial-body-col">
          <p className="editorial-prose">
            {study.individualContribution.summary}
          </p>
          <ul className="editorial-bullets">
            {study.individualContribution.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <p className="editorial-note">
            {study.individualContribution.teamAttribution}
          </p>
        </div>
      </section>

      {/* Technologies */}
      <section className="editorial-block" aria-labelledby="tech-heading">
        <h2 id="tech-heading" className="editorial-label petronarm-label">
          Technologies
        </h2>
        <div className="editorial-body-col">
          <div className="tag-row" style={{ marginTop: 0 }}>
            {study.tags.map((tag) => (
              <span key={tag} className="tech-tag petronarm-tech-tag">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Development & Validation Status */}
      <section className="editorial-block" aria-labelledby="validation-heading">
        <h2 id="validation-heading" className="editorial-label petronarm-label">
          Validation Status
        </h2>
        <div className="editorial-body-col">
          <div className="petronarm-metrics-grid">
            {study.verifiedResults.map((metric) => (
              <div key={metric.label} className="petronarm-metric-card">
                <span className="petronarm-metric-value">{metric.value}</span>
                <span className="petronarm-metric-label">{metric.label}</span>
                <p className="petronarm-metric-context">{metric.context}</p>
              </div>
            ))}
          </div>
          <p className="editorial-note-muted">{study.resultsCaveat}</p>
        </div>
      </section>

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

