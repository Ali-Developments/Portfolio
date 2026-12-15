import type { Metadata } from "next";
import Link from "next/link";
import {
  CERTIFICATIONS,
  EXPERTISE_GROUPS,
  RESEARCH_AND_EXPERIMENTS,
} from "@/config/portfolio-data";
import { DestinationShell } from "@/components/portfolio/DestinationShell";
import { TechnologyBadge } from "@/components/icons/TechnologyIcon";

export const metadata: Metadata = {
  title: "Technical Expertise",
  description:
    "Applied AI engineering capabilities across agentic orchestration, retrieval systems, voice AI, explainable ML, and backend architecture.",
};

export default function ExpertisePage() {
  return (
    <DestinationShell
      sectionLabel="Technical Expertise"
      environment="expertise"
      companionContext="technical-expertise"
    >
      <article className="editorial-page">
        <header className="editorial-header">
          <p className="editorial-kicker">Applied Engineering Stack</p>
          <h1 className="editorial-title">Technical Expertise</h1>
          <p className="editorial-lead" style={{ marginTop: "20px" }}>
            Focused on how orchestration, tool contracts, retrieval,
            explainability, and human governance connect inside real systems.
          </p>
        </header>

        <section className="editorial-block" aria-labelledby="domains-heading">
          <h2 id="domains-heading" className="editorial-label">
            Core Domains
          </h2>
          <div className="editorial-body-col">
            <div className="compact-list">
              {EXPERTISE_GROUPS.map((group) => (
                <div key={group.id} className="compact-list-item">
                  <h3 className="principle-title">{group.title}</h3>
                  <p className="principle-detail">{group.focus}</p>
                  <div className="tag-row" style={{ marginTop: "14px" }}>
                    {group.items.map((item) => (
                      <TechnologyBadge key={item} name={item} className="tech-tag" />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="editorial-block" aria-labelledby="research-heading">
          <h2 id="research-heading" className="editorial-label">
            Research &amp; Experiments
          </h2>
          <div className="editorial-body-col">
            <div className="compact-list">
              {RESEARCH_AND_EXPERIMENTS.map((item) => (
                <div key={item.id} className="compact-list-item">
                  <div className="compact-row-head">
                    <h3 className="principle-title">{item.title}</h3>
                    <span className="editorial-kicker">{item.status}</span>
                  </div>
                  <p className="principle-detail">{item.summary}</p>
                  <p className="editorial-note-muted" style={{ marginTop: "8px" }}>
                    {item.caveat}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="editorial-block" aria-labelledby="training-heading">
          <h2 id="training-heading" className="editorial-label">
            Training &amp; Coursework
          </h2>
          <div className="editorial-body-col">
            <ul className="editorial-bullets" style={{ marginTop: 0 }}>
              {CERTIFICATIONS.map((cert) => (
                <li key={cert.title}>
                  <strong style={{ color: "var(--color-text-primary)", fontWeight: 500 }}>
                    {cert.title}
                  </strong>{" "}
                  — {cert.issuer}
                  {cert.note ? ` (${cert.note})` : ""}
                </li>
              ))}
            </ul>

            <div className="action-row" style={{ marginTop: "32px" }}>
              <Link href="/work/devsim-ai" className="btn-primary">
                Explore DevSim AI
              </Link>
              <Link href="/resume" className="btn-secondary">
                View Resume
              </Link>
            </div>
          </div>
        </section>
      </article>
    </DestinationShell>
  );
}
