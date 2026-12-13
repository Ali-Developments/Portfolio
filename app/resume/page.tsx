import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  AWARDS,
  CERTIFICATIONS,
  EXPERTISE_GROUPS,
  PROFILE_IDENTITY,
  TIMELINE_ENTRIES,
} from "@/config/portfolio-data";
import {
  FLAGSHIP_CASE_STUDIES,
  SECONDARY_PROJECTS,
} from "@/config/case-studies";
import { ResumePrintControls } from "@/components/portfolio/ResumePrintControls";
import { SiteHeader } from "@/components/portfolio/SiteHeader";

export const metadata: Metadata = {
  title: "Resume",
  description:
    "Structured, privacy-safe engineering resume for Ali Mostafa — AI Engineer specializing in Agentic AI & Intelligent Systems.",
};

export default function ResumePage() {
  return (
    <>
      <SiteHeader />
      <main className="resume-page">
        <div className="resume-toolbar">
          <Link href="/" className="back-link" style={{ marginBottom: 0 }}>
            ← Return to portfolio
          </Link>
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <Suspense fallback={null}>
              <ResumePrintControls />
            </Suspense>
          </div>
        </div>

        <article className="resume-sheet" aria-label="Ali Mostafa Resume">
          <header
            style={{
              paddingBottom: "22px",
              borderBottom: "1px solid var(--surface-hairline)",
            }}
          >
            <h1
              style={{
                fontSize: "clamp(1.75rem, 3vw, 2.3rem)",
                fontWeight: 500,
                letterSpacing: "-0.025em",
              }}
            >
              {PROFILE_IDENTITY.name}
            </h1>
            <p
              style={{
                marginTop: "4px",
                color: "var(--color-orbit-primary)",
                fontSize: "1rem",
              }}
            >
              {PROFILE_IDENTITY.role} — {PROFILE_IDENTITY.specialization}
            </p>
            <p
              style={{
                marginTop: "10px",
                fontFamily: "var(--font-mono)",
                fontSize: "0.76rem",
                color: "var(--color-text-secondary)",
                display: "flex",
                flexWrap: "wrap",
                gap: "8px 18px",
              }}
            >
              <span>{PROFILE_IDENTITY.email}</span>
              <span>{PROFILE_IDENTITY.location}</span>
              <span>github.com/{PROFILE_IDENTITY.githubHandle}</span>
              <span>linkedin.com/in/{PROFILE_IDENTITY.linkedinHandle}</span>
              <span>mostaql.com/u/{PROFILE_IDENTITY.mostaqlHandle}</span>
            </p>
          </header>

          <section style={{ marginTop: "24px" }}>
            <h2 className="subcolumn-title">Summary</h2>
            <p className="case-prose-muted" style={{ marginTop: 0 }}>
              AI Engineer specializing in Generative AI, LLM-powered
              applications, AI Agents, Agentic AI, and Retrieval-Augmented
              Generation (RAG). Experienced in building structured AI workflows
              using Python, LangChain, LangGraph, FastAPI, LLM APIs, and Azure
              AI. Author of the {PROFILE_IDENTITY.newsletterName} LinkedIn
              newsletter ({PROFILE_IDENTITY.newsletterAudience}).
            </p>
          </section>

          <section style={{ marginTop: "28px" }}>
            <h2 className="subcolumn-title">
              Experience, Volunteering &amp; Education
            </h2>
            <div className="compact-list">
              {TIMELINE_ENTRIES.map((entry) => (
                <div key={entry.id} className="compact-list-item">
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: "8px",
                    }}
                  >
                    <p className="compact-item-title">
                      {entry.role} — {entry.organization}
                    </p>
                    <span
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: "0.74rem",
                        color: "var(--color-orbit-primary)",
                      }}
                    >
                      {entry.period}
                    </span>
                  </div>
                  <ul className="editorial-bullets" style={{ marginTop: "8px" }}>
                    {entry.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section style={{ marginTop: "28px" }}>
            <h2 className="subcolumn-title">Selected Engineering Projects</h2>
            <div className="compact-list">
              {FLAGSHIP_CASE_STUDIES.map((study) => (
                <div key={study.slug} className="compact-list-item">
                  <p className="compact-item-title">
                    {study.name} — {study.subtitle}
                  </p>
                  <p className="compact-item-meta">{study.cardSummary}</p>
                </div>
              ))}
              {SECONDARY_PROJECTS.map((item) => (
                <div key={item.id} className="compact-list-item">
                  <p className="compact-item-title">{item.name}</p>
                  <p className="compact-item-meta">{item.summary}</p>
                </div>
              ))}
            </div>
          </section>

          <section style={{ marginTop: "28px" }}>
            <h2 className="subcolumn-title">Technical Skills</h2>
            <div className="compact-list">
              {EXPERTISE_GROUPS.map((group) => (
                <div key={group.id} className="compact-list-item">
                  <p className="compact-item-title">{group.title}</p>
                  <p className="compact-item-meta">{group.items.join(", ")}</p>
                </div>
              ))}
            </div>
          </section>

          <section style={{ marginTop: "28px" }}>
            <h2 className="subcolumn-title">Awards &amp; Training</h2>
            <div className="compact-list">
              {AWARDS.map((award) => (
                <div key={award.title} className="compact-list-item">
                  <p className="compact-item-title">{award.title}</p>
                  <p className="compact-item-meta">{award.context}</p>
                </div>
              ))}
              {CERTIFICATIONS.map((cert) => (
                <div key={cert.title} className="compact-list-item">
                  <p className="compact-item-title">{cert.title}</p>
                  <p className="compact-item-meta">
                    {cert.issuer}
                    {cert.note ? ` — ${cert.note}` : ""}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section style={{ marginTop: "24px" }}>
            <h2 className="subcolumn-title">Languages</h2>
            <p className="compact-item-meta">
              Arabic (Native) · English (B1 Level)
            </p>
          </section>

          <p className="caveat-callout resume-privacy-note">
            Privacy notice: This web and printable PDF resume reflects Ali
            Mostafa&apos;s verified CV while withholding the personal phone
            number by default. Use &ldquo;Download / Save as PDF&rdquo; above to
            export a clean print-formatted copy, or request the original PDF via
            email.
          </p>
        </article>
      </main>
    </>
  );
}
