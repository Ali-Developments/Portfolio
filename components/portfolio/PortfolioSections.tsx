import Link from "next/link";
import {
  ABOUT_CONTENT,
  AWARDS,
  CERTIFICATIONS,
  EXPERTISE_GROUPS,
  KNOWLEDGE_SHARING,
  PROFILE_IDENTITY,
  RESEARCH_AND_EXPERIMENTS,
  TIMELINE_ENTRIES,
} from "@/config/portfolio-data";

export function AboutSection() {
  return (
    <section
      id="about"
      className="portfolio-section reveal-section"
      aria-labelledby="about-heading"
    >
      <div className="portfolio-container">
        <div className="section-intro">
          <p className="section-index">02 / About Me</p>
          <div>
            <h2 id="about-heading" className="section-heading">
              Builder, learner, and technical educator in Agentic AI.
            </h2>
          </div>
        </div>

        <div className="about-grid">
          <div>
            <p className="about-lead">{ABOUT_CONTENT.lead}</p>
            {ABOUT_CONTENT.paragraphs.map((paragraph) => (
              <p key={paragraph} className="about-body">
                {paragraph}
              </p>
            ))}
          </div>

          <div>
            <p className="subcolumn-title">Engineering Principles</p>
            <div className="principles-list">
              {ABOUT_CONTENT.principles.map((item) => (
                <div key={item.title} className="principle-item">
                  <h3 className="principle-title">{item.title}</h3>
                  <p className="principle-detail">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ExpertiseSection() {
  return (
    <section
      id="expertise"
      className="portfolio-section reveal-section"
      aria-labelledby="expertise-heading"
    >
      <div className="portfolio-container">
        <div className="section-intro">
          <p className="section-index">03 / Technical Expertise</p>
          <div>
            <h2 id="expertise-heading" className="section-heading">
              Systems architecture across agents, retrieval, voice, and ML.
            </h2>
            <p className="section-lead">
              Applied stack drawn from verified engineering work—focused on how
              orchestration, data contracts, explainability, and governance connect
              rather than isolated API wrappers.
            </p>
          </div>
        </div>

        <div className="expertise-matrix">
          {EXPERTISE_GROUPS.map((group) => (
            <div key={group.id} className="expertise-cell">
              <h3 className="expertise-cell-title">{group.title}</h3>
              <p className="expertise-cell-focus">{group.focus}</p>
              <div className="expertise-items">
                {group.items.map((item) => (
                  <span key={item} className="tech-tag">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ExperienceSection() {
  return (
    <section
      id="experience"
      className="portfolio-section reveal-section"
      aria-labelledby="experience-heading"
    >
      <div className="portfolio-container">
        <div className="section-intro">
          <p className="section-index">04 / Experience &amp; Education</p>
          <div>
            <h2 id="experience-heading" className="section-heading">
              Applied engineering, technical instruction, and academic foundation.
            </h2>
          </div>
        </div>

        <div className="timeline-list">
          {TIMELINE_ENTRIES.map((entry) => (
            <article key={entry.id} className="timeline-row">
              <div>
                <p className="timeline-period">{entry.period}</p>
                <p className="timeline-kind">
                  {entry.kind}
                  {entry.location ? ` / ${entry.location}` : ""}
                </p>
              </div>
              <div>
                <h3 className="timeline-role">{entry.role}</h3>
                <p className="timeline-org">{entry.organization}</p>
                <p className="timeline-summary">{entry.summary}</p>
                <ul className="editorial-bullets">
                  {entry.highlights.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>

        <div className="recognition-grid">
          <div>
            <h3 className="subcolumn-title">Awards &amp; Recognition</h3>
            <div className="compact-list">
              {AWARDS.map((award) => (
                <div key={award.title} className="compact-list-item">
                  <p className="compact-item-title">{award.title}</p>
                  <p className="compact-item-meta">
                    {award.context}
                    {award.date ? ` (${award.date})` : ""}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="subcolumn-title">
              Selected Training &amp; Coursework
            </h3>
            <div className="compact-list">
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
          </div>
        </div>
      </div>
    </section>
  );
}

export function ResearchAndSharingSection() {
  return (
    <section
      id="research"
      className="portfolio-section reveal-section"
      aria-labelledby="research-heading"
    >
      <div className="portfolio-container">
        <div className="section-intro">
          <p className="section-index">05 / Research &amp; Knowledge Sharing</p>
          <div>
            <h2 id="research-heading" className="section-heading">
              Controlled experiments, optimization concepts, and technical writing.
            </h2>
            <p className="section-lead">
              Exploring autonomous systems, confidence-gated models, and
              multi-objective optimization while sharing practical breakdowns with
              the AI engineering community.
            </p>
          </div>
        </div>

        <div className="research-grid">
          {RESEARCH_AND_EXPERIMENTS.map((item) => (
            <article key={item.id} className="research-entry">
              <span className="status-pill">{item.status}</span>
              <h3 className="research-title">{item.title}</h3>
              <p className="research-text">{item.summary}</p>
              <p className="research-evidence">{item.evidence}</p>
              <p className="research-caveat">{item.caveat}</p>
            </article>
          ))}
        </div>

        <div className="sharing-strip">
          {KNOWLEDGE_SHARING.map((item) => (
            <article key={item.id} className="research-entry">
              <div className="flagship-meta-row" style={{ marginBottom: 0 }}>
                <span className="status-pill">{item.kind}</span>
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.74rem",
                    color: "var(--color-orbit-primary)",
                  }}
                >
                  {item.metric}
                </span>
              </div>
              <h3 className="research-title">{item.title}</h3>
              <p className="research-text">{item.description}</p>
              <div style={{ marginTop: "auto", paddingTop: "8px" }}>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  {item.cta}
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ContactSection() {
  return (
    <section
      id="contact"
      className="portfolio-section reveal-section"
      aria-labelledby="contact-heading"
    >
      <div className="portfolio-container">
        <div className="section-intro">
          <p className="section-index">06 / Contact &amp; Resume</p>
          <div>
            <h2 id="contact-heading" className="section-heading">
              Open to AI Engineering roles, internships, and research collaboration.
            </h2>
          </div>
        </div>

        <div className="contact-grid">
          <div>
            <p className="about-lead">
              Interested in agentic AI engineering, multi-agent systems, LLM
              applications, technical mentorship, and graduate research
              opportunities.
            </p>
            <p className="about-body">
              Based in {PROFILE_IDENTITY.location}. Reach out directly via email or
              LinkedIn, or inspect the structured engineering resume below.
            </p>

            <div className="action-row" style={{ marginTop: "32px" }}>
              <Link href="/resume" className="btn-primary">
                View Resume
              </Link>
              <Link href="/resume?download=1" className="btn-secondary">
                Download Resume (PDF)
              </Link>
              <a
                href={`mailto:${PROFILE_IDENTITY.email}`}
                className="btn-secondary"
              >
                Email Ali
              </a>
            </div>
          </div>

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
            <div className="contact-link-row">
              <span className="contact-link-label">Location</span>
              <span>{PROFILE_IDENTITY.location}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <span>
        Ali Mostafa — AI Engineer (Intelligence in Motion)
      </span>
      <div style={{ display: "flex", gap: "18px", flexWrap: "wrap" }}>
        <Link href="/resume" className="footer-link">
          Resume
        </Link>
        <Link href="/motion-lab" className="footer-link">
          Orbital Motion Lab
        </Link>
        <a href="#top" className="footer-link">
          Back to top
        </a>
      </div>
    </footer>
  );
}
