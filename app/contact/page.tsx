import type { Metadata } from "next";
import { DestinationShell } from "@/components/portfolio/DestinationShell";
import { ContactExperience } from "@/components/portfolio/ContactExperience";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Connect with Ali Mostafa via Email, LinkedIn, GitHub, or Mostaql, or view his engineering resume.",
};

export default function ContactPage() {
  return (
    <DestinationShell
      sectionLabel="Contact"
      environment="contact"
      companionContext="contact"
    >
      <ContactExperience />
    </DestinationShell>
  );
}
