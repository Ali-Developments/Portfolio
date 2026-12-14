import { Suspense } from "react";
import type { Metadata } from "next";
import { DestinationShell } from "@/components/portfolio/DestinationShell";
import { CanalixChatExperience } from "@/components/canalix/CanalixChatExperience";

export const metadata: Metadata = {
  title: "Canalix Agent",
  description:
    "Meet Canalix — Ali Mostafa's AI portfolio companion for exploring his Agentic AI projects, technical expertise, and research direction.",
};

export default function CanalixPage() {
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
