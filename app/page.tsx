import { ProductionOrbitalHero } from "@/components/portfolio/ProductionOrbitalHero";

export const metadata = {
  openGraph: {
    title: "Ali Mostafa — AI Engineer | Agentic AI & Intelligent Systems",
    description:
      "Intelligence in Motion — Everything is Connected. Flagship case studies in multi-agent simulation, hybrid ReAct operations, and explainable cyber-physical AI.",
    type: "website",
  },
};

export default function HomePage() {
  return <ProductionOrbitalHero />;
}
