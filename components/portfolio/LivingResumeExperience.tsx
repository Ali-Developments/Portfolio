"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import {
  AWARDS,
  KNOWLEDGE_SHARING,
  PROFILE_IDENTITY,
  RESUME_CAPABILITY_DOMAINS,
  RESUME_CERTIFICATIONS,
  RESUME_IMPACT_METRICS,
  RESUME_LANGUAGES,
  RESUME_PROJECTS,
  TIMELINE_ENTRIES,
  type ExperienceEntry,
} from "@/config/portfolio-data";
import { VideoDemoModal } from "@/components/portfolio/VideoDemoModal";
import { SocialIconLink } from "@/components/icons/SocialIconLink";
import { TechnologyBadge } from "@/components/icons/TechnologyIcon";

gsap.registerPlugin(ScrollTrigger);

type TimelineFilter = "All" | ExperienceEntry["kind"];
type ResumeViewMode = "interactive" | "ats";

interface ActiveVideo {
  name: string;
  videoSrc: string;
  posterSrc: string;
}

export function LivingResumeExperience() {
  const searchParams = useSearchParams();
  const { prefersReducedMotion, userPaused } = useMotionPreference();
  const rootRef = useRef<HTMLDivElement>(null);
  const demoTriggerRef = useRef<HTMLButtonElement | null>(null);
  const pdfFrameRef = useRef<HTMLIFrameElement | null>(null);

  const [viewMode, setViewMode] = useState<ResumeViewMode>("interactive");
  const [timelineFilter, setTimelineFilter] = useState<TimelineFilter>("All");
  const [activeDomainId, setActiveDomainId] = useState<string>("all");
  const [showAllCerts, setShowAllCerts] = useState(false);
  const [activeVideo, setActiveVideo] = useState<ActiveVideo | null>(null);
  const [pdfEmbedSupported, setPdfEmbedSupported] = useState(true);
  const [pdfLoadError, setPdfLoadError] = useState(false);

  useEffect(() => {
    const nav = navigator as Navigator & { pdfViewerEnabled?: boolean };
    if (typeof nav.pdfViewerEnabled === "boolean" && !nav.pdfViewerEnabled) {
      setPdfEmbedSupported(false);
    }
  }, []);

  function handlePrintPdf() {
    try {
      const frameWin = pdfFrameRef.current?.contentWindow;
      if (frameWin && viewMode === "ats" && pdfEmbedSupported && !pdfLoadError) {
        frameWin.focus();
        frameWin.print();
        return;
      }
    } catch {
      // Fall back to opening the PDF directly for native browser print.
    }
    window.open("/Ali_Mostafa_Resume.pdf", "_blank", "noopener,noreferrer");
  }

  useEffect(() => {
    if (searchParams.get("download") === "1") {
      const timer = window.setTimeout(() => {
        window.open("/Ali_Mostafa_Resume.pdf", "_blank", "noopener,noreferrer");
      }, 350);
      return () => window.clearTimeout(timer);
    }
  }, [searchParams]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || viewMode !== "interactive") return;
    if (prefersReducedMotion || userPaused) {
      root.querySelectorAll<HTMLElement>("[data-resume-reveal]").forEach((el) => {
        el.style.opacity = "1";
        el.style.transform = "none";
      });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.from("[data-resume-hero]", {
        opacity: 0,
        y: 18,
        duration: 0.65,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      root.querySelectorAll<HTMLElement>("[data-resume-reveal]").forEach((section) => {
        gsap.from(section, {
          y: 14,
          duration: 0.5,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: section,
            start: "top 92%",
            once: true,
          },
        });
      });
    }, root);

    return () => ctx.revert();
  }, [prefersReducedMotion, userPaused, viewMode]);

  const filteredTimeline =
    timelineFilter === "All"
      ? TIMELINE_ENTRIES
      : TIMELINE_ENTRIES.filter((entry) => entry.kind === timelineFilter);

  const visibleDomains =
    activeDomainId === "all"
      ? RESUME_CAPABILITY_DOMAINS
      : RESUME_CAPABILITY_DOMAINS.filter((d) => d.id === activeDomainId);

  const featuredCerts = RESUME_CERTIFICATIONS.filter((c) => c.featured);
  const additionalCerts = RESUME_CERTIFICATIONS.filter((c) => !c.featured);
  const newsletter = KNOWLEDGE_SHARING[0];

  return (
    <div ref={rootRef} className="living-resume-shell">
      <div className="resume-mode-bar" role="region" aria-label="Resume view and print controls">
        <div className="resume-mode-tabs" role="tablist" aria-label="Resume presentation mode">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "interactive"}
            className={`resume-tab-btn${viewMode === "interactive" ? " is-active" : ""}`}
            onClick={() => setViewMode("interactive")}
          >
            Interactive Resume
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "ats"}
            className={`resume-tab-btn${viewMode === "ats" ? " is-active" : ""}`}
            onClick={() => setViewMode("ats")}
          >
            ATS / Print Preview
          </button>
        </div>

        <div className="resume-mode-actions">
          <a
            href="/Ali_Mostafa_Resume.pdf"
            download="Ali_Mostafa_Resume.pdf"
            className="btn-primary"
          >
            Download Resume (PDF)
          </a>
          <a
            href="/Ali_Mostafa_Resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary"
          >
            Open / Print PDF
          </a>
        </div>
      </div>

      {/* ================================================================
          INTERACTIVE LIVING ENGINEERING RESUME
          ================================================================ */}
      {viewMode === "interactive" && (
        <div className="resume-living-view">
          {/* 1. Engineering Profile Hero */}
          <section className="resume-hero-grid" aria-labelledby="resume-hero-name">
            <div className="resume-hero-copy">
              <p className="editorial-kicker" data-resume-hero>
                Living Engineering Resume · {PROFILE_IDENTITY.location}
              </p>
              <h1 id="resume-hero-name" className="resume-hero-title" data-resume-hero>
                {PROFILE_IDENTITY.name}
              </h1>
              <p className="resume-hero-role" data-resume-hero>
                AI Engineer <span aria-hidden="true">|</span> Agentic AI Engineer
              </p>
              <p className="resume-hero-statement" data-resume-hero>
                Designing multi-agent workflows, deterministic-first hybrid reasoning
                systems, and verifiable LLM architectures—connecting applied AI research,
                cyber-physical decision support, and technical education.
              </p>

              <nav
                className="resume-hero-links resume-contact-icon-row"
                data-resume-hero
                aria-label="Professional contact and profile links"
              >
                <SocialIconLink
                  platform="email"
                  href={`mailto:${PROFILE_IDENTITY.email}`}
                  label={`Email Ali Mostafa (${PROFILE_IDENTITY.email})`}
                  tooltip={PROFILE_IDENTITY.email}
                />
                <SocialIconLink
                  platform="linkedin"
                  href={PROFILE_IDENTITY.linkedinUrl}
                  label="Ali Mostafa on LinkedIn"
                  tooltip="LinkedIn — Ali Mostafa"
                />
                <SocialIconLink
                  platform="github"
                  href={PROFILE_IDENTITY.githubUrl}
                  label="Ali Mostafa on GitHub"
                  tooltip="GitHub — Ali-Developments"
                />
                <SocialIconLink
                  platform="mostaql"
                  href={PROFILE_IDENTITY.mostaqlUrl}
                  label="Ali Mostafa on Mostaql"
                  tooltip="Mostaql Marketplace Profile"
                />
                <SocialIconLink
                  platform="portfolio"
                  href="/"
                  label="Ali Mostafa Orbital Portfolio"
                  tooltip="Orbital Portfolio Home"
                />
                <SocialIconLink
                  platform="location"
                  label={PROFILE_IDENTITY.location}
                  tooltip={`Location: ${PROFILE_IDENTITY.location}`}
                  variant="compact"
                />
              </nav>

              <div className="resume-hero-ctas" data-resume-hero>
                <a
                  href="/Ali_Mostafa_Resume.pdf"
                  download="Ali_Mostafa_Resume.pdf"
                  className="btn-primary"
                >
                  Download Resume (PDF)
                </a>
                <a
                  href="/Ali_Mostafa_Resume.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  Open / Print PDF
                </a>
                <Link href="/contact" className="btn-secondary">
                  Contact Ali
                </Link>
              </div>
            </div>

            <div className="resume-hero-visual" data-resume-hero>
              <Image
                src="/images/resume/ali-mostafa-portrait.jpg"
                alt="Ali Mostafa — AI Engineer"
                width={640}
                height={640}
                priority
                className="resume-portrait-img"
              />
            </div>
          </section>

          {/* 2. Professional Impact */}
          <section
            className="resume-impact-strip"
            aria-label="Verified professional impact"
            data-resume-reveal
          >
            {RESUME_IMPACT_METRICS.map((metric) => (
              <div key={metric.label} className="resume-impact-cell">
                <p className="resume-impact-value">{metric.value}</p>
                <p className="resume-impact-label">{metric.label}</p>
                <p className="resume-impact-detail">{metric.detail}</p>
              </div>
            ))}
          </section>

          {/* 3. Professional Journey */}
          <section
            className="resume-section-block"
            aria-labelledby="resume-journey-heading"
            data-resume-reveal
          >
            <div className="resume-section-head">
              <div>
                <p className="editorial-kicker">01 · Trajectory</p>
                <h2 id="resume-journey-heading" className="resume-section-title">
                  Professional Journey
                </h2>
              </div>

              <div className="resume-filter-group" role="group" aria-label="Filter timeline by type">
                {(["All", "Experience", "Volunteering", "Education"] as const).map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    aria-pressed={timelineFilter === kind}
                    className={`resume-filter-pill${timelineFilter === kind ? " is-active" : ""}`}
                    onClick={() => setTimelineFilter(kind)}
                  >
                    {kind}
                  </button>
                ))}
              </div>
            </div>

            <ol className="resume-timeline">
              {filteredTimeline.map((entry) => (
                <li key={entry.id} className={`resume-timeline-item kind-${entry.kind.toLowerCase()}`}>
                  <span className="resume-timeline-node" aria-hidden="true" />
                  <div className="resume-timeline-card">
                    <div className="resume-timeline-meta">
                      <span className={`resume-kind-badge kind-${entry.kind.toLowerCase()}`}>
                        {entry.kind}
                      </span>
                      <span className="resume-period-text">{entry.period}</span>
                    </div>
                    <h3 className="resume-entry-role">{entry.role}</h3>
                    <p className="resume-entry-org">
                      {entry.organization}
                      {entry.location ? ` · ${entry.location}` : ""}
                    </p>
                    <p className="resume-entry-summary">{entry.summary}</p>
                    <ul className="editorial-bullets">
                      {entry.highlights.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* 4. Featured Engineering Projects */}
          <section
            className="resume-section-block"
            aria-labelledby="resume-projects-heading"
            data-resume-reveal
          >
            <div className="resume-section-head">
              <div>
                <p className="editorial-kicker">02 · Systems Built</p>
                <h2 id="resume-projects-heading" className="resume-section-title">
                  Featured Engineering Projects
                </h2>
              </div>
            </div>

            <div className="resume-projects-grid">
              {RESUME_PROJECTS.map((project, idx) => (
                <article key={project.id} className="resume-project-card">
                  <div className="resume-project-top">
                    <span className="resume-project-index">0{idx + 1}</span>
                    <span className="resume-period-text">{project.period}</span>
                  </div>

                  <h3 className="resume-project-title">{project.name}</h3>
                  <p className="resume-project-subtitle">{project.subtitle}</p>

                  <p className="resume-project-role-line">
                    <span>{project.role}</span>
                    <span aria-hidden="true">·</span>
                    <span>{project.status}</span>
                  </p>

                  <p className="resume-entry-summary">{project.summary}</p>

                  <ul className="editorial-bullets">
                    {project.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>

                  <div className="resume-tag-row">
                    {project.stack.map((tech) => (
                      <span key={tech} className="resume-tech-tag">
                        {tech}
                      </span>
                    ))}
                  </div>

                  {(project.caseStudyHref || project.videoSrc) && (
                    <div className="resume-project-actions">
                      {project.caseStudyHref && (
                        <Link href={project.caseStudyHref} className="resume-action-link">
                          Explore Case Study
                        </Link>
                      )}
                      {project.videoSrc && project.posterSrc && (
                        <button
                          type="button"
                          className="resume-action-btn"
                          onClick={(e) => {
                            demoTriggerRef.current = e.currentTarget;
                            setActiveVideo({
                              name: project.name,
                              videoSrc: project.videoSrc!,
                              posterSrc: project.posterSrc!,
                            });
                          }}
                        >
                          Watch Product Demo
                        </button>
                      )}
                      {project.externalDemoHref && (
                        <a
                          href={project.externalDemoHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="resume-action-link"
                        >
                          Demo Link ↗
                        </a>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>

          {/* 5. Technical Capabilities */}
          <section
            className="resume-section-block"
            aria-labelledby="resume-skills-heading"
            data-resume-reveal
          >
            <div className="resume-section-head">
              <div>
                <p className="editorial-kicker">03 · Engineering Stack</p>
                <h2 id="resume-skills-heading" className="resume-section-title">
                  Technical Capabilities
                </h2>
              </div>

              <div className="resume-filter-group" role="group" aria-label="Filter capability domains">
                <button
                  type="button"
                  aria-pressed={activeDomainId === "all"}
                  className={`resume-filter-pill${activeDomainId === "all" ? " is-active" : ""}`}
                  onClick={() => setActiveDomainId("all")}
                >
                  All Domains
                </button>
                {RESUME_CAPABILITY_DOMAINS.map((domain) => (
                  <button
                    key={domain.id}
                    type="button"
                    aria-pressed={activeDomainId === domain.id}
                    className={`resume-filter-pill${activeDomainId === domain.id ? " is-active" : ""}`}
                    onClick={() => setActiveDomainId(domain.id)}
                  >
                    {domain.title.split(" & ")[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="resume-capabilities-grid">
              {visibleDomains.map((domain) => (
                <div key={domain.id} className="resume-capability-card">
                  <h3 className="resume-capability-title">{domain.title}</h3>
                  <p className="resume-capability-desc">{domain.description}</p>
                  <div className="resume-tag-row">
                    {domain.skills.map((skill) => (
                      <TechnologyBadge
                        key={skill}
                        name={skill}
                        className="resume-tech-tag"
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 6. Technical Writing & Community Impact */}
          <section
            className="resume-section-block"
            aria-labelledby="resume-writing-heading"
            data-resume-reveal
          >
            <p className="editorial-kicker">04 · Knowledge Sharing</p>
            <h2 id="resume-writing-heading" className="resume-section-title">
              Technical Writing &amp; Community Impact
            </h2>

            <div className="resume-writing-feature">
              <div>
                <p className="resume-writing-kicker">
                  {newsletter.kind} · {newsletter.metric}
                </p>
                <h3 className="resume-writing-title">{newsletter.title}</h3>
                <p className="resume-entry-summary">
                  Authored practical engineering articles demystifying AI agents, LangChain,
                  LangGraph, RAG retrieval pipelines, and modern LLM system design through
                  concrete examples for students and developers.
                </p>
              </div>
              <div className="resume-writing-cta">
                <a
                  href={newsletter.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  {newsletter.cta}
                </a>
              </div>
            </div>
          </section>

          {/* 7. Awards & Certifications */}
          <section
            className="resume-section-block"
            aria-labelledby="resume-awards-heading"
            data-resume-reveal
          >
            <p className="editorial-kicker">05 · Recognition &amp; Credentials</p>
            <h2 id="resume-awards-heading" className="resume-section-title">
              Awards &amp; Certifications
            </h2>

            <div className="resume-recognition-split">
              <div>
                <h3 className="resume-subsection-label">Honors &amp; Ranked Awards</h3>
                <div className="resume-awards-list">
                  {AWARDS.filter((a) => a.kind !== "Training & Validation").map((award) => (
                    <div key={award.title} className="resume-award-card">
                      <div className="compact-row-head">
                        <p className="principle-title">{award.title}</p>
                        {award.date && <span className="resume-period-text">{award.date}</span>}
                      </div>
                      <p className="principle-detail">{award.context}</p>
                    </div>
                  ))}
                </div>

                <h3 className="resume-subsection-label" style={{ marginTop: "20px" }}>
                  Innovation &amp; Validation Activities
                </h3>
                <div className="resume-awards-list">
                  {AWARDS.filter((a) => a.kind === "Training & Validation").map((award) => (
                    <div key={award.title} className="resume-award-card">
                      <div className="compact-row-head">
                        <p className="principle-title">{award.title}</p>
                        {award.date && <span className="resume-period-text">{award.date}</span>}
                      </div>
                      <p className="principle-detail">{award.context}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="resume-subsection-label">
                  AI Specializations &amp; Training
                </h3>
                <ul className="resume-certs-list">
                  {featuredCerts.map((cert) => (
                    <li key={`${cert.issuer}-${cert.title}`} className="resume-cert-row">
                      <div>
                        <p className="resume-cert-title">{cert.title}</p>
                        <p className="resume-cert-issuer">{cert.issuer}</p>
                      </div>
                      <span className="resume-cert-badge">{cert.category}</span>
                    </li>
                  ))}
                  {showAllCerts &&
                    additionalCerts.map((cert) => (
                      <li key={`${cert.issuer}-${cert.title}`} className="resume-cert-row">
                        <div>
                          <p className="resume-cert-title">{cert.title}</p>
                          <p className="resume-cert-issuer">{cert.issuer}</p>
                        </div>
                        <span className="resume-cert-badge">{cert.category}</span>
                      </li>
                    ))}
                </ul>

                <button
                  type="button"
                  className="resume-expand-btn"
                  aria-expanded={showAllCerts}
                  onClick={() => setShowAllCerts((v) => !v)}
                >
                  {showAllCerts
                    ? "Hide additional coursework & training"
                    : `Show ${additionalCerts.length} additional courses & training programs`}
                </button>
              </div>
            </div>

            <div className="resume-languages-bar">
              <span className="editorial-kicker">Languages</span>
              <div className="resume-lang-items">
                {RESUME_LANGUAGES.map((l) => (
                  <span key={l.language} className="resume-tech-tag">
                    {l.language}: {l.proficiency}
                  </span>
                ))}
              </div>
            </div>
          </section>

          <p className="editorial-note-muted resume-privacy-note">
            Privacy notice: Personal phone numbers and private source documents are withheld
            from this public portfolio resume.
          </p>
        </div>
      )}

      {/* ================================================================
          APPROVED PUBLIC ATS PDF PREVIEW
          ================================================================ */}
      {viewMode === "ats" && (
        <section
          className="resume-pdf-preview"
          aria-label="Approved ATS PDF Resume Preview"
        >
          <div className="resume-pdf-preview-bar">
            <p className="editorial-kicker">
              Approved Public ATS Resume · 2-Page PDF
            </p>
            <div className="resume-pdf-preview-links">
              <a
                href="/Ali_Mostafa_Resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="resume-action-link"
              >
                Open PDF in New Tab
              </a>
              <button
                type="button"
                onClick={handlePrintPdf}
                className="resume-action-link"
              >
                Print PDF
              </button>
              <a
                href="/Ali_Mostafa_Resume.pdf"
                download="Ali_Mostafa_Resume.pdf"
                className="resume-action-link"
              >
                Download PDF
              </a>
            </div>
          </div>

          {pdfEmbedSupported && !pdfLoadError ? (
            <div className="resume-pdf-frame-wrap">
              <iframe
                ref={pdfFrameRef}
                src="/Ali_Mostafa_Resume.pdf#view=FitH"
                title="Ali Mostafa Public ATS Resume PDF"
                className="resume-pdf-iframe"
                onError={() => setPdfLoadError(true)}
              />
            </div>
          ) : (
            <div
              className="resume-pdf-frame-wrap"
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "16px",
                padding: "40px 24px",
                textAlign: "center",
                minHeight: "320px",
              }}
            >
              <p className="editorial-lead" style={{ maxWidth: "460px", margin: 0 }}>
                Inline PDF preview isn&apos;t supported in this browser. Open or download the
                approved 2-page ATS resume PDF directly.
              </p>
              <div className="resume-hero-ctas" style={{ justifyContent: "center" }}>
                <a
                  href="/Ali_Mostafa_Resume.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                >
                  Open PDF in New Tab
                </a>
                <a
                  href="/Ali_Mostafa_Resume.pdf"
                  download="Ali_Mostafa_Resume.pdf"
                  className="btn-secondary"
                >
                  Download Resume (PDF)
                </a>
              </div>
            </div>
          )}
        </section>
      )}

      {activeVideo && (
        <VideoDemoModal
          projectName={activeVideo.name}
          videoSrc={activeVideo.videoSrc}
          posterSrc={activeVideo.posterSrc}
          trigger={demoTriggerRef}
          onClose={() => setActiveVideo(null)}
        />
      )}
    </div>
  );
}

