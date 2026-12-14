import { Suspense } from "react";
import type { Metadata } from "next";
import { DestinationShell } from "@/components/portfolio/DestinationShell";
import { CanalixChatExperience } from "@/components/canalix/CanalixChatExperience";

export const metadata: Metadata = {
  title: "Canalix Agent",
  description:
    "Compatibility route for Canalix Agent — Ali Mostafa's AI portfolio companion.",
};

/**
 * Preserves full backward compatibility with /ask-ali links while serving the
 * canonical Canalix Agent experience.
 */
export default function AskAliCompatiblePage() {
  return (
    <DestinationShell
      sectionLabel="Canalix Agent"
      environment="canalix"
      hideCompanion
    >
      <Suspense fallback={null}>
        <CanalixChatExperience />
      </Suspense>
    </DestinationShell>
  );
}
