export type DestinationId =
  | "petronarm-ai"
  | "devsim-ai"
  | "studentops-ai"
  | "about-me"
  | "technical-expertise"
  | "contact";

export type DestinationCategory = "Featured System" | "Profile";

export interface DestinationConfig {
  id: DestinationId;
  href: string;
  name: string;
  shortName: string;
  category: DestinationCategory;
  orbitId: string;
  shortcutKey: string;
  labelAlign: "left" | "right";
  previewSummary: string;
  phaseNote: string;
}

export const DESTINATIONS: readonly DestinationConfig[] = [
  {
    id: "petronarm-ai",
    href: "/work/petronarm-ai",
    name: "PetroNarm AI",
    shortName: "PetroNarm AI",
    category: "Featured System",
    orbitId: "orbit-petronarm",
    shortcutKey: "1",
    labelAlign: "left",
    previewSummary:
      "Destination preview for the PetroNarm AI intelligent system case study.",
    phaseNote:
      "Phase 1 Motion Lab preview. Final system architecture narrative and approved project details will be added after visual direction sign-off.",
  },
  {
    id: "devsim-ai",
    href: "/work/devsim-ai",
    name: "DevSim AI",
    shortName: "DevSim AI",
    category: "Featured System",
    orbitId: "orbit-devsim",
    shortcutKey: "2",
    labelAlign: "right",
    previewSummary:
      "Destination preview for the DevSim AI agentic simulation environment.",
    phaseNote:
      "Phase 1 Motion Lab preview. Final architecture breakdown and approved project content will be integrated in Phase 2.",
  },
  {
    id: "studentops-ai",
    href: "/work/studentops-ai",
    name: "StudentOps AI",
    shortName: "StudentOps AI",
    category: "Featured System",
    orbitId: "orbit-studentops",
    shortcutKey: "3",
    labelAlign: "right",
    previewSummary:
      "Destination preview for the StudentOps AI multi-agent workflow platform.",
    phaseNote:
      "Phase 1 Motion Lab preview. Final verified system documentation and visuals will be added after Motion Lab approval.",
  },
  {
    id: "technical-expertise",
    href: "/expertise",
    name: "Technical Expertise",
    shortName: "Expertise",
    category: "Profile",
    orbitId: "orbit-expertise",
    shortcutKey: "4",
    labelAlign: "right",
    previewSummary:
      "Overview of AI engineering, agentic orchestration, LangGraph systems, and software architecture.",
    phaseNote:
      "Phase 1 Motion Lab preview. Approved capability matrix and engineering focus areas will be finalized in Phase 2.",
  },
  {
    id: "about-me",
    href: "/about",
    name: "About Me",
    shortName: "About Me",
    category: "Profile",
    orbitId: "orbit-about",
    shortcutKey: "5",
    labelAlign: "right",
    previewSummary:
      "Profile destination introducing Ali Mostafa's engineering perspective and AI research direction.",
    phaseNote:
      "Phase 1 Motion Lab preview. Approved personal narrative and background details will be supplied in Phase 2.",
  },
  {
    id: "contact",
    href: "/contact",
    name: "Contact",
    shortName: "Contact",
    category: "Profile",
    orbitId: "orbit-contact",
    shortcutKey: "6",
    labelAlign: "left",
    previewSummary:
      "Direct communication channels for AI engineering collaboration, research, and product architecture.",
    phaseNote:
      "Phase 1 Motion Lab preview. Approved contact channels and links will be configured before production launch.",
  },
] as const;

export const DESTINATION_BY_ID: Record<DestinationId, DestinationConfig> =
  DESTINATIONS.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<DestinationId, DestinationConfig>,
  );

export const CANALIX_CORE_DESTINATION = {
  id: "canalix",
  href: "/canalix",
  legacyHref: "/ask-ali",
  name: "Canalix Agent",
  subtitle: "Intelligence in Motion",
  shortcutKey: "A",
} as const;

export const ASK_ALI_CORE_DESTINATION = CANALIX_CORE_DESTINATION;
