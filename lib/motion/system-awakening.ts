import type { DestinationId } from "@/config/destinations";

/**
 * Phase 7 — Midnight Intelligence: System Awakening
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
  /** Scene 2: Canalix shell emergence (0 -> 1) */
  coreScale: number;
  /** Scene 2: Canalix eyes opening from slumber (0.02 -> 1) */
  eyeOpen: number;
  /** Scene 2: subtle silver-surface reflection sweep (0 -> 1 -> 0) */
  shellGlint: number;
  /** Scene 2-3: expanding circular Ice Blue energy pulse (0 -> 1) */
  pulseRadius: number;
  /** Scene 2-3: expanding pulse opacity (0 -> 0.52 -> 0) */
  pulseOpacity: number;
  /** Scene 3: connecting SignalStreams reveal (0 -> 1) */
  signalsReveal: number;
  /** Scene 3-4: camera pullback progress from Canalix close-up to resting view (0 -> 1) */
  cameraPullback: number;
  /** True once the introduction completes or is skipped */
  completed: boolean;
}

export function createInitialAwakeningChannels(): AwakeningChannels {
  return {
    signalGlow: 0,
    coreScale: 0,
    eyeOpen: 0.02,
    shellGlint: 0,
    pulseRadius: 0.12,
    pulseOpacity: 0,
    signalsReveal: 0,
    cameraPullback: 0,
    completed: false,
  };
}

export function createRestingAwakeningChannels(): AwakeningChannels {
  return {
    signalGlow: 0,
    coreScale: 1,
    eyeOpen: 1,
    shellGlint: 0,
    pulseRadius: 1,
    pulseOpacity: 0,
    signalsReveal: 1,
    cameraPullback: 1,
    completed: true,
  };
}

export function snapAwakeningToRest(target: AwakeningChannels): void {
  target.signalGlow = 0;
  target.coreScale = 1;
  target.eyeOpen = 1;
  target.shellGlint = 0;
  target.pulseRadius = 1;
  target.pulseOpacity = 0;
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

