import { Suspense } from "react";
import type { Metadata } from "next";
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
import { DestinationShell } from "@/components/portfolio/DestinationShell";
import { ResumePrintControls } from "@/components/portfolio/ResumePrintControls";

export const metadata: Metadata = {
  title: "Resume",
  description:
    "Structured, privacy-safe engineering resume for Ali Mostafa — AI Engineer specializing in Agentic AI & Intelligent Systems.",
};

export default function ResumePage() {
  return (
    <DestinationShell sectionLabel="Resume" hideCompanion>
      <div className="resume-wrap">
        <div className="resume-toolbar">
          <p className="editorial-kicker">Structured Engineering Resume</p>
          <Suspense fallback={null}>
            <ResumePrintControls />
          </Suspense>
        </div>

        <article className="resume-sheet" aria-label="Ali Mostafa Resume">
          <header className="resume-header">
            <h1 className="resume-name">{PROFILE_IDENTITY.name}</h1>
            <p className="resume-role">
              {PROFILE_IDENTITY.role} — {PROFILE_IDENTITY.specialization}
            </p>
            <p className="resume-contact-line">
              <span>{PROFILE_IDENTITY.email}</span>
              <span>{PROFILE_IDENTITY.location}</span>
              <span>github.com/{PROFILE_IDENTITY.githubHandle}</span>
              <span>linkedin.com/in/{PROFILE_IDENTITY.linkedinHandle}</span>
              <span>mostaql.com/u/{PROFILE_IDENTITY.mostaqlHandle}</span>
            </p>
          </header>

          <section className="resume-section">
            <h2 className="editorial-kicker">Summary</h2>
            <p className="editorial-prose" style={{ marginTop: "10px" }}>
              AI Engineer specializing in Generative AI, LLM-powered
              applications, AI Agents, Agentic AI, and Retrieval-Augmented
              Generation (RAG). Experienced in building structured AI workflows
              using Python, LangChain, LangGraph, FastAPI, LLM APIs, and Azure
              AI. Author of the {PROFILE_IDENTITY.newsletterName} LinkedIn
              newsletter ({PROFILE_IDENTITY.newsletterAudience}).
            </p>
          </section>

          <section className="resume-section">
            <h2 className="editorial-kicker">
              Experience, Volunteering &amp; Education
            </h2>
            <div className="compact-list" style={{ marginTop: "12px" }}>
              {TIMELINE_ENTRIES.map((entry) => (
                <div key={entry.id} className="compact-list-item">
                  <div className="compact-row-head">
                    <p className="principle-title">
                      {entry.role} — {entry.organization}
                    </p>
                    <span className="editorial-kicker">{entry.period}</span>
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

          <section className="resume-section">
            <h2 className="editorial-kicker">Selected Projects</h2>
            <div className="compact-list" style={{ marginTop: "12px" }}>
              {FLAGSHIP_CASE_STUDIES.map((study) => (
                <div key={study.slug} className="compact-list-item">
                  <p className="principle-title">
                    {study.name} — {study.subtitle}
                  </p>
                  <p className="principle-detail">{study.cardSummary}</p>
                </div>
              ))}
              {SECONDARY_PROJECTS.map((item) => (
                <div key={item.id} className="compact-list-item">
                  <p className="principle-title">{item.name}</p>
                  <p className="principle-detail">{item.summary}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="resume-section">
            <h2 className="editorial-kicker">Technical Skills</h2>
            <div className="compact-list" style={{ marginTop: "12px" }}>
              {EXPERTISE_GROUPS.map((group) => (
                <div key={group.id} className="compact-list-item">
                  <p className="principle-title">{group.title}</p>
                  <p className="principle-detail">{group.items.join(", ")}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="resume-section">
            <h2 className="editorial-kicker">Awards &amp; Training</h2>
            <div className="compact-list" style={{ marginTop: "12px" }}>
              {AWARDS.map((award) => (
                <div key={award.title} className="compact-list-item">
                  <p className="principle-title">{award.title}</p>
                  <p className="principle-detail">{award.context}</p>
                </div>
              ))}
              {CERTIFICATIONS.map((cert) => (
                <div key={cert.title} className="compact-list-item">
                  <p className="principle-title">{cert.title}</p>
                  <p className="principle-detail">
                    {cert.issuer}
                    {cert.note ? ` — ${cert.note}` : ""}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="resume-section">
            <h2 className="editorial-kicker">Languages</h2>
            <p className="principle-detail" style={{ marginTop: "8px" }}>
              Arabic (Native) / English (B1 Level)
            </p>
          </section>

          <p className="editorial-note-muted resume-privacy-note" style={{ marginTop: "24px" }}>
            Privacy note: This web and printable PDF resume reflects Ali
            Mostafa&apos;s verified CV while withholding the personal phone
            number by default.
          </p>
        </article>
      </div>
    </DestinationShell>
  );
}
