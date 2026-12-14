import type { Metadata } from "next";
import Link from "next/link";
import { PROFILE_IDENTITY } from "@/config/portfolio-data";
import { DestinationShell } from "@/components/portfolio/DestinationShell";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Direct channels to connect with Ali Mostafa for AI Engineering roles, internships, and research collaborations.",
};

export default function ContactPage() {
  return (
    <DestinationShell
      sectionLabel="Contact"
      environment="contact"
      companionContext="contact"
    >
      <article className="editorial-page">
        <header className="editorial-header">
          <p className="editorial-kicker">{PROFILE_IDENTITY.location}</p>
          <h1 className="editorial-title">Contact</h1>
          <p className="editorial-lead" style={{ marginTop: "20px" }}>
            Open to AI Engineering roles, internships, applied agentic systems
            work, and graduate research collaborations.
          </p>
        </header>

        <section className="editorial-block" aria-labelledby="channels-heading">
          <h2 id="channels-heading" className="editorial-label">
            Direct Channels
          </h2>
          <div className="editorial-body-col">
            <div className="contact-links-list">
              <a
                href={`mailto:${PROFILE_IDENTITY.email}`}
                className="contact-link-row"
              >
                <span className="contact-link-label">Email</span>
                <span>{PROFILE_IDENTITY.email}</span>
              </a>
              <a
                href={PROFILE_IDENTITY.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-link-row"
              >
                <span className="contact-link-label">GitHub</span>
                <span>github.com/{PROFILE_IDENTITY.githubHandle}</span>
              </a>
              <a
                href={PROFILE_IDENTITY.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-link-row"
              >
                <span className="contact-link-label">LinkedIn</span>
                <span>linkedin.com/in/{PROFILE_IDENTITY.linkedinHandle}</span>
              </a>
              <a
                href={PROFILE_IDENTITY.mostaqlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-link-row"
              >
                <span className="contact-link-label">Mostaql</span>
                <span>mostaql.com/u/{PROFILE_IDENTITY.mostaqlHandle}</span>
              </a>
            </div>

            <div className="action-row" style={{ marginTop: "32px" }}>
              <Link href="/resume" className="btn-primary">
                View Resume
              </Link>
              <Link href="/resume?download=1" className="btn-secondary">
                Download Resume (PDF)
              </Link>
            </div>
          </div>
        </section>
      </article>
    </DestinationShell>
  );
}
