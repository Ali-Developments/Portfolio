export type MotionVariationId = "elegant" | "living" | "cinematic";

export interface MotionVariationConfig {
  id: MotionVariationId;
  code: "A" | "B" | "C";
  label: string;
  shortLabel: string;
  description: string;
  /** Global multiplier on per-orbit angular speeds */
  speedMultiplier: number;
  /** Subtle breathing amplitude on orbital scale */
  breathingAmplitude: number;
  /** Camera pointer parallax strength (world units) */
  parallaxStrength: number;
  /** Pointer magnetic tilt applied to the whole orbital assembly (radians) */
  pointerTiltStrength: number;
  /** Central core rotation multiplier */
  coreRotationMultiplier: number;
  /** Core radial evolution amplitude (used in Living Intelligence) */
  coreEvolutionAmplitude: number;
  /** Enable inter-node & core-to-node communication pulses (Variation B) */
  enableSignals: boolean;
  /** Enable cinematic draw-in formation timeline on activation (Variation C) */
  enableCinematicIntro: boolean;
  /** Camera transition duration when focusing a destination (seconds) */
  cameraFocusDuration: number;
  /** Camera transition duration when returning to home view (seconds) */
  cameraResetDuration: number;
  /** Camera distance offset when focusing a node */
  cameraFocusDistance: number;
  /** GSAP easing string for camera & interface choreography */
  cameraEase: string;
  /** Hover speed factor applied to the hovered node (0 = paused, 1 = full speed) */
  hoverSlowdownFactor: number;
  /** Dimming opacity multiplier applied to unrelated orbits when one is hovered/selected */
  dimmedOrbitFactor: number;
}

export const MOTION_VARIATIONS: Record<
  MotionVariationId,
  MotionVariationConfig
> = {
  elegant: {
    id: "elegant",
    code: "A",
    label: "Elegant Orbit",
    shortLabel: "Elegant",
    description:
      "Refined, restrained orbital rhythm with subtle depth parallax and quiet hierarchy.",
    speedMultiplier: 0.72,
    breathingAmplitude: 0.0,
    parallaxStrength: 0.34,
    pointerTiltStrength: 0.045,
    coreRotationMultiplier: 0.65,
    coreEvolutionAmplitude: 0.0,
    enableSignals: false,
    enableCinematicIntro: false,
    cameraFocusDuration: 1.05,
    cameraResetDuration: 0.95,
    cameraFocusDistance: 2.85,
    cameraEase: "power3.inOut",
    hoverSlowdownFactor: 0.12,
    dimmedOrbitFactor: 0.34,
  },
  living: {
    id: "living",
    code: "B",
    label: "Living Intelligence",
    shortLabel: "Living",
    description:
      "Interconnected orbital system with controlled inter-node signals, responsive cursor field, and an evolving core.",
    speedMultiplier: 1.0,
    breathingAmplitude: 0.016,
    parallaxStrength: 0.56,
    pointerTiltStrength: 0.115,
    coreRotationMultiplier: 1.15,
    coreEvolutionAmplitude: 0.075,
    enableSignals: true,
    enableCinematicIntro: false,
    cameraFocusDuration: 0.95,
    cameraResetDuration: 0.9,
    cameraFocusDistance: 2.75,
    cameraEase: "power3.inOut",
    hoverSlowdownFactor: 0.08,
    dimmedOrbitFactor: 0.3,
  },
  cinematic: {
    id: "cinematic",
    code: "C",
    label: "Cinematic Orbit",
    shortLabel: "Cinematic",
    description:
      "Choreographed orbital formation timeline, expressive perspective depth, and dramatic focus sweeps.",
    speedMultiplier: 0.92,
    breathingAmplitude: 0.01,
    parallaxStrength: 0.64,
    pointerTiltStrength: 0.08,
    coreRotationMultiplier: 0.95,
    coreEvolutionAmplitude: 0.03,
    enableSignals: false,
    enableCinematicIntro: true,
    cameraFocusDuration: 1.35,
    cameraResetDuration: 1.2,
    cameraFocusDistance: 2.45,
    cameraEase: "expo.inOut",
    hoverSlowdownFactor: 0.1,
    dimmedOrbitFactor: 0.24,
  },
};

export const VARIATION_LIST: readonly MotionVariationConfig[] = [
  MOTION_VARIATIONS.elegant,
  MOTION_VARIATIONS.living,
  MOTION_VARIATIONS.cinematic,
] as const;

/**
 * Approved Phase 2 signature hybrid configuration (DEC-006):
 * combines Variation C's one-time GSAP formation intro with Variation B's
 * restrained geodesic signals and evolving central armillary core.
 */
export const PRODUCTION_HYBRID_VARIATION: MotionVariationConfig = {
  ...MOTION_VARIATIONS.living,
  id: "living",
  label: "Hybrid Intelligence",
  shortLabel: "Hybrid",
  description:
    "Cinematic formation entrance paired with living inter-node signals and an evolving wireframe core.",
  enableSignals: true,
  enableCinematicIntro: true,
  cameraFocusDuration: 0.78,
  cameraResetDuration: 0.85,
  cameraFocusDistance: 2.6,
  cameraEase: "power3.inOut",
};

export const MOTION_TIMING = {
  previewEnter: 0.48,
  previewExit: 0.32,
  cinematicIntroTotal: 2.4,
  uiEase: "power3.out",
} as const;
