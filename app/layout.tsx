import type { Metadata, Viewport } from "next";
import { Space_Grotesk, IBM_Plex_Mono } from "next/font/google";
import { MotionPreferenceProvider } from "@/hooks/useMotionPreference";
import { BRAND_TOKENS } from "@/config/brand";
import "./globals.css";
import "./portfolio.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Ali Mostafa — AI Engineer | Agentic AI & Intelligent Systems",
    template: "%s — Ali Mostafa",
  },
  description:
    "Portfolio of Ali Mostafa, AI Engineer specializing in Agentic AI, multi-agent orchestration, tool-grounded LLM systems, and verifiable intelligent architectures.",
  keywords: [
    "Ali Mostafa",
    "AI Engineer",
    "Agentic AI",
    "Multi-Agent Systems",
    "LangGraph",
    "DevSim AI",
    "StudentOps AI",
    "PetroNarm AI",
  ],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: BRAND_TOKENS.deepMidnight,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${ibmPlexMono.variable}`}
    >
      <body>
        <MotionPreferenceProvider>{children}</MotionPreferenceProvider>
      </body>
    </html>
  );
}
