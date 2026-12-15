import type { DestinationId } from "@/config/destinations";

/**
 * Phase 7 — Midnight Intelligence: System Awakening (Refined Motion Pass)
 *
 * Centralized storyboard timings, stagger order, and zero-allocation
 * numeric channels mutated by GSAP and read inside R3F useFrame loops.
 */

export const AWAKENING_DURATION = 3.3;

export const AWAKENING_PHASES = {
  signal: { start: 0.0, end: 0.6 },
  canalix: { start: 0.6, end: 1.3 },
  network: { start: 1.3, end: 2.4 },
  motion: { start: 2.4, end: 3.3 },
} as const;

/** Exact staggered activation order for the six orbital navigation nodes */
export const NODE_AWAKENING_ORDER: readonly DestinationId[] = [
  "devsim-ai",
  "studentops-ai",
  "petronarm-ai",
  "technical-expertise",
  "about-me",
  "contact",
] as const;

export interface AwakeningChannels {
  /** Scene 1: restrained Ice Blue center point of light (0 -> 1 -> 0) */
  signalGlow: number;
  /** Scene 2: directional & ambient lighting reveal on Canalix's silver shell (0 -> 1) */
  lightReveal: number;
  /** Scene 2: subtle Canalix breathing settle (0.94 -> 1.0, never tiny-to-large) */
  coreScale: number;
  /** Scene 2: Canalix eyes opening from slumber (0.02 -> 1) */
  eyeOpen: number;
  /** Scene 2: Canalix eye luminance ignition (0 -> 1) */
  eyeGlow: number;
  /** Scene 2: subtle silver-surface rim reflection sweep (0 -> 1 -> 0) */
  shellGlint: number;
  /** Scene 2-3: thin luminous Ice Blue expanding wave radius (0 -> 1) */
  pulseRadius: number;
  /** Scene 2-3: thin luminous Ice Blue expanding wave opacity (0 -> 0.85 -> 0) */
  pulseOpacity: number;
  /** Scene 3: six outward radial energy signals from Canalix -> each orbit index (0 -> 1) */
  spokeProgress: [number, number, number, number, number, number];
  /** Scene 3: ambient inter-node SignalStreams reveal (0 -> 1) */
  signalsReveal: number;
  /** Continuous cinematic camera pullback from Canalix close-up to resting view (0 -> 1) */
  cameraPullback: number;
  /** True once the introduction completes or is skipped */
  completed: boolean;
}

export function createInitialAwakeningChannels(): AwakeningChannels {
  return {
    signalGlow: 0,
    lightReveal: 0,
    coreScale: 0.94,
    eyeOpen: 0.02,
    eyeGlow: 0,
    shellGlint: 0,
    pulseRadius: 0.06,
    pulseOpacity: 0,
    spokeProgress: [0, 0, 0, 0, 0, 0],
    signalsReveal: 0,
    cameraPullback: 0,
    completed: false,
  };
}

export function createRestingAwakeningChannels(): AwakeningChannels {
  return {
    signalGlow: 0,
    lightReveal: 1,
    coreScale: 1,
    eyeOpen: 1,
    eyeGlow: 1,
    shellGlint: 0,
    pulseRadius: 1,
    pulseOpacity: 0,
    spokeProgress: [1, 1, 1, 1, 1, 1],
    signalsReveal: 1,
    cameraPullback: 1,
    completed: true,
  };
}

export function snapAwakeningToRest(target: AwakeningChannels): void {
  target.signalGlow = 0;
  target.lightReveal = 1;
  target.coreScale = 1;
  target.eyeOpen = 1;
  target.eyeGlow = 1;
  target.shellGlint = 0;
  target.pulseRadius = 1;
  target.pulseOpacity = 0;
  target.spokeProgress[0] = 1;
  target.spokeProgress[1] = 1;
  target.spokeProgress[2] = 1;
  target.spokeProgress[3] = 1;
  target.spokeProgress[4] = 1;
  target.spokeProgress[5] = 1;
  target.signalsReveal = 1;
  target.cameraPullback = 1;
  target.completed = true;
}

export interface AwakeningPolicyInput {
  reducedMotion: boolean;
  userPaused: boolean;
  sessionPlayed: boolean;
  webglAvailable: boolean;
}

export function shouldPlaySystemAwakening(input: AwakeningPolicyInput): boolean {
  if (input.reducedMotion || input.userPaused || !input.webglAvailable) {
    return false;
  }
  return !input.sessionPlayed;
}
