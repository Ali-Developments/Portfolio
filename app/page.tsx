import {
  AboutSection,
  ContactSection,
  ExperienceSection,
  ExpertiseSection,
  ResearchAndSharingSection,
  SiteFooter,
} from "@/components/portfolio/PortfolioSections";
import { ProductionOrbitalHero } from "@/components/portfolio/ProductionOrbitalHero";
import { ScrollRevealOrchestrator } from "@/components/portfolio/ScrollRevealOrchestrator";
import { SelectedWorkSection } from "@/components/portfolio/SelectedWorkSection";
import { SiteHeader } from "@/components/portfolio/SiteHeader";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <ProductionOrbitalHero />
        <ScrollRevealOrchestrator>
          <SelectedWorkSection />
          <AboutSection />
          <ExpertiseSection />
          <ExperienceSection />
          <ResearchAndSharingSection />
          <ContactSection />
        </ScrollRevealOrchestrator>
      </main>
      <SiteFooter />
    </>
  );
}
