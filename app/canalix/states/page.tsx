import type { Metadata } from "next";
import { CANALIX_EXPRESSIONS, CANALIX_IDENTITY } from "@/config/canalix";
import { DestinationShell } from "@/components/portfolio/DestinationShell";
import { CanalixCharacter } from "@/components/canalix/CanalixCharacter";
import { CanalixAvatar } from "@/components/canalix/CanalixAvatar";

export const metadata: Metadata = {
  title: "Canalix Character System",
  description:
    "Visual expression and animated avatar showcase for Canalix Agent — Intelligence in Motion.",
};

export default function CanalixStatesShowcasePage() {
  return (
    <DestinationShell
      sectionLabel="Canalix System"
      environment="canalix"
      hideCompanion
    >
      <article className="editorial-page">
        <header className="editorial-header">
          <p className="editorial-kicker">{CANALIX_IDENTITY.tagline}</p>
          <h1 className="editorial-title">Canalix Character System</h1>
          <p className="editorial-lead" style={{ marginTop: "18px" }}>
            Concept A (Orbital Pearl Core): sculpted pearl-lavender geometric
            capsule nestled within tilted orbital rings, paired with a recessed
            obsidian visor and 13 live browser-rendered expression states.
          </p>
        </header>

        <section className="canalix-showcase-grid" aria-label="13 Canalix expression states">
          {CANALIX_EXPRESSIONS.map((item) => (
            <div key={item.id} className="canalix-showcase-card">
              <div className="canalix-showcase-stage">
                <CanalixCharacter
                  expression={item.id}
                  size={108}
                  showRings
                  decorative={false}
                />
              </div>
              <div className="canalix-showcase-meta">
                <div className="canalix-showcase-row">
                  <h2 className="principle-title">{item.label}</h2>
                  <CanalixAvatar expression={item.id} size={26} />
                </div>
                <p className="canalix-showcase-desc">{item.behavior}</p>
              </div>
            </div>
          ))}
        </section>
      </article>
    </DestinationShell>
  );
}
