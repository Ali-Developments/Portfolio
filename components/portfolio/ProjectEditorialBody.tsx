import Link from "next/link";
import type { FlagshipCaseStudy } from "@/config/case-studies";
import { ClickableDemoThumbnail } from "@/components/portfolio/ClickableDemoThumbnail";

interface ProjectEditorialBodyProps {
  study: FlagshipCaseStudy;
  nextStudy: Pick<FlagshipCaseStudy, "slug" | "name">;
}

export function ProjectEditorialBody({
  study,
  nextStudy,
}: ProjectEditorialBodyProps) {
  return (
    <article className="editorial-page">
      <header className="editorial-header">
        <p className="editorial-kicker">{study.statusLabel}</p>
        <h1 className="editorial-title">{study.name}</h1>
        <p className="editorial-subtitle">{study.subtitle}</p>
      </header>

      {study.localVideoSrc &&
        study.demoThumbnailSrc &&
        study.demoThumbnailAlt && (
          <div className="project-hero-media">
            <ClickableDemoThumbnail
              projectName={study.name}
              thumbnailSrc={study.demoThumbnailSrc}
              thumbnailAlt={study.demoThumbnailAlt}
              videoSrc={study.localVideoSrc}
              priority
            />
          </div>
        )}

      <section className="editorial-block" aria-labelledby="overview-heading">
        <h2 id="overview-heading" className="editorial-label">
          Overview
        </h2>
        <div className="editorial-body-col">
          <p className="editorial-lead">{study.cardSummary}</p>
          <p className="editorial-prose">{study.solution}</p>
        </div>
      </section>

      <section
        className="editorial-block"
        aria-labelledby="contribution-heading"
      >
        <h2 id="contribution-heading" className="editorial-label">
          Contribution
        </h2>
        <div className="editorial-body-col">
          <p className="editorial-prose">
            {study.individualContribution.summary}
          </p>
          <ul className="editorial-bullets">
            {study.individualContribution.points.slice(0, 3).map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="editorial-block" aria-labelledby="tech-heading">
        <h2 id="tech-heading" className="editorial-label">
          Technologies
        </h2>
        <div className="editorial-body-col">
          <div className="tag-row" style={{ marginTop: 0 }}>
            {study.tags.slice(0, 6).map((tag) => (
              <span key={tag} className="tech-tag">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="editorial-block" aria-labelledby="notes-heading">
        <h2 id="notes-heading" className="editorial-label">
          Status &amp; Credit
        </h2>
        <div className="editorial-body-col">
          <p className="editorial-note">
            {study.individualContribution.teamAttribution}
          </p>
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
    </article>
  );
}
