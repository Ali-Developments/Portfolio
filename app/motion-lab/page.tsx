import { MotionLabExperience } from "@/components/motion/MotionLabExperience";

export const metadata = {
  title: "Orbital Motion Lab",
  robots: { index: false, follow: false },
};

export default function MotionLabPage() {
  return <MotionLabExperience />;
}
