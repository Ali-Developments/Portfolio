import { Suspense } from "react";
import type { Metadata } from "next";
import { DestinationShell } from "@/components/portfolio/DestinationShell";
import { LivingResumeExperience } from "@/components/portfolio/LivingResumeExperience";

export const metadata: Metadata = {
  title: "Resume",
  description:
    "Living Engineering Resume for Ali Mostafa — AI Engineer & Agentic AI Engineer. Interactive experience, featured systems, technical capabilities, and ATS print view.",
};

export default function ResumePage() {
  return (
    <DestinationShell sectionLabel="Resume" hideCompanion>
      <div className="resume-wrap resume-wrap-living">
        <Suspense fallback={null}>
          <LivingResumeExperience />
        </Suspense>
      </div>
    </DestinationShell>
  );
}
