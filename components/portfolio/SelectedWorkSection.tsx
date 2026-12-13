import Link from "next/link";
import {
  FLAGSHIP_CASE_STUDIES,
  SECONDARY_PROJECTS,
} from "@/config/case-studies";
import { PetroNarmArchitectureSVG } from "./ArchitectureDiagrams";
import { ClickableDemoThumbnail } from "./ClickableDemoThumbnail";

export function SelectedWorkSection() {
  return (
    <section id="work" className="portfolio-section" aria-labelledby="work-heading">
      <div className="portfolio-container">
        <div className="section-intro">
          <p className="section-index">01 / Selected Work</p>
          <div>
            <h2 id="work-heading" className="section-heading">
              Flagship intelligent systems built for real workflows.
            </h2>
            <p className="section-lead">
              Three core engineering systems spanning multi-agent simulation,
              human-controlled organizational automation, and explainable
              cyber-physical decision support. Click either video preview to watch
              the official product demo, or open the technical case study.
            </p>
          </div>
        </div>

        <div className="flagship-list">
          {FLAGSHIP_CASE_STUDIES.map((project, idx) => (
            <article
              key={project.slug}
              className="flagship-showcase"
              data-reverse={idx % 2 === 1 ? "true" : "false"}
            >
              <div className="flagship-media-col">
                {project.demoVideoUrl &&
                project.demoThumbnailSrc &&
                project.demoThumbnailAlt ? (
                  <ClickableDemoThumbnail
                    projectName={project.name}
                    demoVideoUrl={project.demoVideoUrl}
                    thumbnailSrc={project.demoThumbnailSrc}
                    thumbnailAlt={project.demoThumbnailAlt}
                    durationNote={project.demoDurationNote}
                    priority={idx === 0}
                  />
                ) : (
                  <Link
                    href={`/work/${project.slug}`}
                    className="blueprint-frame"
                    aria-label={`Inspect ${project.name} architecture blueprint and technical case study`}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "10px",
                      }}
                    >
                      <span className="status-pill">
                        Architecture Blueprint · Graduation Project
                      </span>
                      <span
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontSize: "0.7rem",
                          color: "var(--color-text-secondary)",
                        }}
                      >
                        Hexagonal v1 · OpenAPI Backend
                      </span>
                    </div>
                    <PetroNarmArchitectureSVG />
                  </Link>
                )}
              </div>

              <div className="flagship-copy-col">
                <div className="flagship-meta-row">
                  <span className="flagship-index">
                    {project.index} / {project.domain.split(" · ")[0]}
                  </span>
                  <span className="flagship-status">{project.statusLabel}</span>
                </div>

                <h3 className="flagship-title">{project.name}</h3>
                <p className="flagship-subtitle">{project.subtitle}</p>
                <p className="flagship-summary">{project.cardSummary}</p>
                <p className="flagship-tech-line">{project.technicalLine}</p>

                <div className="tag-row" aria-label={`${project.name} technologies`}>
                  {project.tags.slice(0, 6).map((tag) => (
                    <span key={tag} className="tech-tag">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="action-row">
                  <Link href={`/work/${project.slug}`} className="btn-primary">
                    View Case Study
                  </Link>

                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary"
                    aria-label={`View ${project.name} repository on GitHub (opens in a new tab)`}
                  >
                    GitHub Repository
                  </a>

                  {project.demoVideoUrl && (
                    <a
                      href={project.demoVideoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary"
                      aria-label={`Watch ${project.name} demo video (opens in a new tab)`}
                    >
                      Watch Demo
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="secondary-work-wrap">
          <h3 className="secondary-work-heading">
            Additional Applied AI Systems &amp; Prototypes
          </h3>
          <div className="hairline-index">
            {SECONDARY_PROJECTS.map((item) => (
              <div key={item.id} className="hairline-row">
                <div>
                  <h4 className="hairline-row-title">{item.name}</h4>
                  <p className="hairline-row-role">{item.role}</p>
                </div>
                <div>
                  <p className="hairline-row-body">{item.summary}</p>
                  <p className="hairline-row-evidence">{item.evidence}</p>
                </div>
                <div>
                  {item.repoUrl ? (
                    <a
                      href={item.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary"
                    >
                      GitHub
                    </a>
                  ) : (
                    <span className="status-pill">MVP Stage</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
