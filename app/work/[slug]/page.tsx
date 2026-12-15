import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  CASE_STUDY_BY_SLUG,
  FLAGSHIP_CASE_STUDIES,
  type CaseStudySlug,
} from "@/config/case-studies";
import { DestinationShell } from "@/components/portfolio/DestinationShell";
import { PetroNarmCaseStudy } from "@/components/portfolio/PetroNarmCaseStudy";
import { ProjectEditorialBody } from "@/components/portfolio/ProjectEditorialBody";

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
  if (!Object.hasOwn(CASE_STUDY_BY_SLUG, slug)) {
    return { title: "Project Not Found" };
  }
  return {
    title: study.name,
    description: study.cardSummary,
    openGraph: { title: study.name, description: study.cardSummary, type: "website" },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const study = CASE_STUDY_BY_SLUG[slug as CaseStudySlug];
  if (!Object.hasOwn(CASE_STUDY_BY_SLUG, slug)) {
    notFound();
  }

  const currentIdx = FLAGSHIP_CASE_STUDIES.findIndex(
    (item) => item.slug === study.slug,
  );
  const nextStudy =
    FLAGSHIP_CASE_STUDIES[(currentIdx + 1) % FLAGSHIP_CASE_STUDIES.length];

  const environmentBySlug = {
    "devsim-ai": "devsim",
    "studentops-ai": "studentops",
    "petronarm-ai": "petronarm",
  } as const;

  return (
    <DestinationShell
      sectionLabel={`Work / ${study.index}`}
      environment={environmentBySlug[study.slug]}
      companionContext={study.slug}
    >
      {study.slug === "petronarm-ai" ? (
        <PetroNarmCaseStudy
          study={study}
          nextStudy={{ slug: nextStudy.slug, name: nextStudy.name }}
        />
      ) : (
        <ProjectEditorialBody
          study={study}
          nextStudy={{ slug: nextStudy.slug, name: nextStudy.name }}
        />
      )}
    </DestinationShell>
  );
}
