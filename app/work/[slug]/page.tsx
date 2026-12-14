import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CASE_STUDY_BY_SLUG,
  FLAGSHIP_CASE_STUDIES,
  type CaseStudySlug,
} from "@/config/case-studies";
import { ClickableDemoThumbnail } from "@/components/portfolio/ClickableDemoThumbnail";
import { DestinationShell } from "@/components/portfolio/DestinationShell";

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
    return { title: "Project Not Found" };
  }
  return {
    title: study.name,
    description: study.cardSummary,
  };
}

export default async function ProjectPage({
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
    <DestinationShell sectionLabel={`Work / ${study.index}`}>
      <article className="editorial-page">
        <header className="editorial-header">
          <p className="editorial-kicker">{study.statusLabel}</p>
          <h1 className="editorial-title">{study.name}</h1>
          <p className="editorial-subtitle">{study.subtitle}</p>
        </header>

        {study.demoVideoUrl &&
          study.demoThumbnailSrc &&
          study.demoThumbnailAlt && (
            <div className="project-hero-media">
              <ClickableDemoThumbnail
                projectName={study.name}
                demoVideoUrl={study.demoVideoUrl}
                thumbnailSrc={study.demoThumbnailSrc}
                thumbnailAlt={study.demoThumbnailAlt}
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

            <div className="action-row" style={{ marginTop: "28px" }}>
              {study.demoVideoUrl && (
                <a
                  href={study.demoVideoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                >
                  Watch Demo
                </a>
              )}
              <a
                href={study.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={study.demoVideoUrl ? "btn-secondary" : "btn-primary"}
              >
                GitHub
              </a>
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
    </DestinationShell>
  );
}
