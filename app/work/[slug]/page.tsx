import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CASE_STUDY_BY_SLUG,
  FLAGSHIP_CASE_STUDIES,
  type CaseStudySlug,
} from "@/config/case-studies";
import { ArchitectureDiagram } from "@/components/portfolio/ArchitectureDiagrams";
import { ClickableDemoThumbnail } from "@/components/portfolio/ClickableDemoThumbnail";
import { SiteHeader } from "@/components/portfolio/SiteHeader";

export function generateStaticParams(): { slug: CaseStudySlug }[] {
  return FLAGSHIP_CASE_STUDIES.map((study) => ({ slug: study.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const study = CASE_STUDY_BY_SLUG[slug as CaseStudySlug];
  if (!study) {
    return { title: "Case Study Not Found" };
  }
  return {
    title: `${study.name} — Case Study`,
    description: study.cardSummary,
  };
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const study = CASE_STUDY_BY_SLUG[slug as CaseStudySlug];
  if (!study) {
    notFound();
  }

  const currentIdx = FLAGSHIP_CASE_STUDIES.findIndex(
    (item) => item.slug === study.slug,
  );
  const nextStudy =
    FLAGSHIP_CASE_STUDIES[(currentIdx + 1) % FLAGSHIP_CASE_STUDIES.length];

  return (
    <>
      <SiteHeader />
      <main className="case-page">
        <header className="case-hero">
          <div className="portfolio-container">
            <Link href="/#work" className="back-link">
              ← Back to selected work
            </Link>

            <div className="flagship-meta-row" style={{ maxWidth: "960px" }}>
              <span className="flagship-index">
                Case Study {study.index} / {study.domain}
              </span>
              <span className="flagship-status">{study.statusLabel}</span>
            </div>

            <h1 className="case-title">{study.name}</h1>
            <p className="case-subtitle">{study.subtitle}</p>
            <p className="case-lead">{study.cardSummary}</p>

            <div className="action-row">
              {study.demoVideoUrl && (
                <a
                  href={study.demoVideoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                >
                  Watch Official Demo
                </a>
              )}
              <a
                href={study.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                View GitHub Repository
              </a>
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.74rem",
                  color: "var(--color-text-secondary)",
                }}
              >
                {study.repoVisibilityNote}
              </span>
            </div>

            {study.demoVideoUrl &&
              study.demoThumbnailSrc &&
              study.demoThumbnailAlt && (
                <div className="case-media-stage">
                  <ClickableDemoThumbnail
                    projectName={study.name}
                    demoVideoUrl={study.demoVideoUrl}
                    thumbnailSrc={study.demoThumbnailSrc}
                    thumbnailAlt={study.demoThumbnailAlt}
                    durationNote={study.demoDurationNote}
                    priority
                  />
                </div>
              )}
          </div>
        </header>

        {/* Problem & Solution */}
        <section className="case-section">
          <div className="portfolio-container case-two-col">
            <h2 className="case-section-label">Problem &amp; Solution</h2>
            <div>
              <p className="case-prose">{study.problem}</p>
              <p className="case-prose-muted">{study.solution}</p>
            </div>
          </div>
        </section>

        {/* Individual Contribution & Team Attribution */}
        <section className="case-section">
          <div className="portfolio-container case-two-col">
            <h2 className="case-section-label">Contribution &amp; Team</h2>
            <div>
              <p className="case-prose">
                {study.individualContribution.summary}
              </p>
              <ul className="editorial-bullets">
                {study.individualContribution.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              <p className="caveat-callout">
                <strong>Team attribution:</strong>{" "}
                {study.individualContribution.teamAttribution}
              </p>
            </div>
          </div>
        </section>

        {/* System Architecture & Responsive SVG Diagram */}
        <section className="case-section">
          <div className="portfolio-container case-two-col">
            <h2 className="case-section-label">System Architecture</h2>
            <div>
              <p className="case-prose">{study.architectureSummary}</p>

              <div
                className="architecture-diagram-box"
                style={{ marginTop: "24px" }}
              >
                <ArchitectureDiagram slug={study.slug} />
              </div>

              <div className="principles-list" style={{ marginTop: "28px" }}>
                {study.architectureHighlights.map((item) => (
                  <div key={item.title} className="principle-item">
                    <h3 className="principle-title">{item.title}</h3>
                    <p className="principle-detail">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Implementation Status Matrix (when present, e.g. PetroNarm AI) */}
        {study.statusMatrix && (
          <section className="case-section">
            <div className="portfolio-container case-two-col">
              <h2 className="case-section-label">Implementation Status</h2>
              <div style={{ overflowX: "auto" }}>
                <table className="status-table">
                  <thead>
                    <tr>
                      <th>Subsystem</th>
                      <th>Status</th>
                      <th>Scope &amp; Evidence</th>
                    </tr>
                  </thead>
                  <tbody>
                    {study.statusMatrix.map((row) => (
                      <tr key={row.component}>
                        <td style={{ color: "var(--color-text-primary)", fontWeight: 500 }}>
                          {row.component}
                        </td>
                        <td>
                          <span
                            className="status-badge"
                            data-status={row.status}
                          >
                            {row.status}
                          </span>
                        </td>
                        <td style={{ color: "var(--color-text-secondary)" }}>
                          {row.detail}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* Engineering Decisions & Challenges */}
        <section className="case-section">
          <div className="portfolio-container case-two-col">
            <h2 className="case-section-label">Decisions &amp; Challenges</h2>
            <div>
              <div className="principles-list">
                {study.engineeringDecisions.map((item) => (
                  <div key={item.decision} className="principle-item">
                    <h3 className="principle-title">{item.decision}</h3>
                    <p className="principle-detail">{item.rationale}</p>
                  </div>
                ))}
              </div>

              <h3
                className="subcolumn-title"
                style={{ marginTop: "32px", marginBottom: "8px" }}
              >
                Key Technical Challenges
              </h3>
              <ul className="editorial-bullets">
                {study.challenges.map((challenge) => (
                  <li key={challenge}>{challenge}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Verified & Historical Results */}
        <section className="case-section">
          <div className="portfolio-container case-two-col">
            <h2 className="case-section-label">Evidence &amp; Benchmarks</h2>
            <div>
              <div className="metrics-grid">
                {study.verifiedResults.map((metric) => (
                  <div key={metric.label} className="metric-block">
                    <p className="metric-value">{metric.value}</p>
                    <p className="metric-label">{metric.label}</p>
                    <p className="metric-context">{metric.context}</p>
                  </div>
                ))}
              </div>
              <p className="caveat-callout">{study.resultsCaveat}</p>
            </div>
          </div>
        </section>

        {/* Genuine Application Screenshots */}
        {study.screenshots.length > 0 && (
          <section className="case-section">
            <div className="portfolio-container case-two-col">
              <h2 className="case-section-label">Application Screenshots</h2>
              <div className="screenshots-grid">
                {study.screenshots.map((shot) => (
                  <figure key={shot.src} className="screenshot-figure">
                    <div className="screenshot-img-wrap">
                      <Image
                        src={shot.src}
                        alt={shot.alt}
                        width={1440}
                        height={900}
                        sizes="(max-width: 900px) 92vw, 44vw"
                        className="screenshot-img"
                      />
                    </div>
                    <figcaption className="screenshot-caption">
                      {shot.caption}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Limitations, Lessons Learned & Stack */}
        <section className="case-section">
          <div className="portfolio-container case-two-col">
            <h2 className="case-section-label">Limitations &amp; Lessons</h2>
            <div>
              <h3 className="subcolumn-title">Honest Limitations</h3>
              <ul className="editorial-bullets">
                {study.limitations.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>

              <h3
                className="subcolumn-title"
                style={{ marginTop: "28px" }}
              >
                Engineering Lessons Learned
              </h3>
              <ul className="editorial-bullets">
                {study.lessonsLearned.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>

              <h3
                className="subcolumn-title"
                style={{ marginTop: "28px" }}
              >
                Technology Inventory
              </h3>
              <div className="tag-row">
                {study.stack.map((tech) => (
                  <span key={tech} className="tech-tag">
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Next Case Study Footer */}
        <section className="case-section">
          <div
            className="portfolio-container"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "20px",
            }}
          >
            <div>
              <p className="flagship-index">Next Flagship Case Study</p>
              <p
                style={{
                  marginTop: "6px",
                  fontSize: "1.45rem",
                  fontWeight: 500,
                }}
              >
                {nextStudy.name} — {nextStudy.subtitle}
              </p>
            </div>
            <div className="action-row" style={{ marginTop: 0 }}>
              <Link href={`/work/${nextStudy.slug}`} className="btn-primary">
                Read {nextStudy.name}
              </Link>
              <Link href="/" className="btn-secondary">
                Return to Orbital Hero
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
