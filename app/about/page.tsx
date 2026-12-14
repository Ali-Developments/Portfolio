import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ABOUT_CONTENT,
  AWARDS,
  KNOWLEDGE_SHARING,
  PROFILE_IDENTITY,
  TIMELINE_ENTRIES,
} from "@/config/portfolio-data";
import { DestinationShell } from "@/components/portfolio/DestinationShell";

export const metadata: Metadata = {
  title: "About Me",
  description:
    "Ali Mostafa — AI Engineer focused on Agentic AI, multi-agent systems, technical education, and verifiable software engineering.",
};

export default function AboutPage() {
  return (
    <DestinationShell
      sectionLabel="About Me"
      environment="about"
      companionContext="about-me"
    >
      <article className="editorial-page">
        <header className="about-hero">
          <div className="about-hero-copy">
            <p className="editorial-kicker">
              {PROFILE_IDENTITY.role} — {PROFILE_IDENTITY.specialization}
            </p>
            <h1 className="editorial-title">About Me</h1>
            <p className="editorial-lead about-hero-lead">
              {ABOUT_CONTENT.lead}
            </p>
            <div className="about-hero-meta">
              <span>{PROFILE_IDENTITY.location}</span>
              <span>Builder / Learner / Technical Educator</span>
            </div>
          </div>

          <figure className="about-portrait-frame">
            <div className="about-portrait-media">
              <Image
                src="/images/about/ali-mostafa-portrait.webp"
                alt="Editorial studio portrait of Ali Mostafa, AI Engineer specializing in Agentic AI and Intelligent Systems"
                width={570}
                height={640}
                priority
                sizes="(max-width: 820px) 300px, 340px"
                className="about-portrait-img"
              />
              <span className="about-portrait-dissolve" aria-hidden="true" />
            </div>
            <figcaption className="about-portrait-caption">
              <span>{PROFILE_IDENTITY.name}</span>
              <span>AI Engineering · NINU</span>
            </figcaption>
          </figure>
        </header>

        <section className="editorial-block" aria-labelledby="perspective-heading">
          <h2 id="perspective-heading" className="editorial-label">
            Perspective
          </h2>
          <div className="editorial-body-col">
            {ABOUT_CONTENT.paragraphs.map((paragraph) => (
              <p key={paragraph} className="editorial-prose">
                {paragraph}
              </p>
            ))}

            <div className="principles-list" style={{ marginTop: "28px" }}>
              {ABOUT_CONTENT.principles.map((item) => (
                <div key={item.title} className="principle-item">
                  <h3 className="principle-title">{item.title}</h3>
                  <p className="principle-detail">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="editorial-block" aria-labelledby="journey-heading">
          <h2 id="journey-heading" className="editorial-label">
            Experience &amp; Education
          </h2>
          <div className="editorial-body-col">
            <div className="compact-list">
              {TIMELINE_ENTRIES.map((entry) => (
                <div key={entry.id} className="compact-list-item">
                  <div className="compact-row-head">
                    <h3 className="principle-title">{entry.role}</h3>
                    <span className="editorial-kicker">{entry.period}</span>
                  </div>
                  <p className="compact-org">{entry.organization}</p>
                  <p className="principle-detail">{entry.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="editorial-block" aria-labelledby="community-heading">
          <h2 id="community-heading" className="editorial-label">
            Writing &amp; Recognition
          </h2>
          <div className="editorial-body-col">
            <div className="compact-list">
              {KNOWLEDGE_SHARING.map((item) => (
                <div key={item.id} className="compact-list-item">
                  <div className="compact-row-head">
                    <h3 className="principle-title">{item.title}</h3>
                    <span className="editorial-kicker">{item.metric}</span>
                  </div>
                  <p className="principle-detail">{item.description}</p>
                </div>
              ))}
            </div>

            <ul className="editorial-bullets" style={{ marginTop: "24px" }}>
              {AWARDS.map((award) => (
                <li key={award.title}>
                  <strong style={{ color: "var(--color-text-primary)", fontWeight: 500 }}>
                    {award.title}
                  </strong>{" "}
                  — {award.context}
                </li>
              ))}
            </ul>

            <div className="action-row" style={{ marginTop: "32px" }}>
              <Link href="/resume" className="btn-primary">
                View Resume
              </Link>
              <Link href="/contact" className="btn-secondary">
                Contact
              </Link>
            </div>
          </div>
        </section>
      </article>
    </DestinationShell>
  );
}
