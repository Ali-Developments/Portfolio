import type { DestinationId } from "./destinations";
import { BRAND_TOKENS } from "./brand.ts";

export type NodeGeometryType =
  | "octahedron"
  | "icosahedron"
  | "dodecahedron"
  | "diamond"
  | "tetrahedron"
  | "box";

export interface OrbitConfig {
  id: string;
  destinationId: DestinationId;
  /** Semi-major axis length in world units */
  radius: number;
  /** Elliptical eccentricity (0 = circle, 0.88 = elongated ellipse matching reference) */
  eccentricity: number;
  /** Out-of-plane 3D tilt around X axis (radians) */
  inclination: number;
  /** In-plane rosette orientation around Z axis (radians) */
  rotation: number;
  /** Secondary 3D precession yaw around Y axis (radians) */
  precession: number;
  /** Initial orbital angle along the ellipse (radians) */
  phaseOffset: number;
  /** Angular velocity in radians per second (signed for subtle counter-motion) */
  animationSpeed: number;
  /** Base line opacity (0–1) */
  lineOpacity: number;
  /** Primary hex color for this orbital curve */
  lineColor: string;
  /** Secondary deeper violet hex color for far-arc depth attenuation */
  secondaryColor: string;
  /** Core node radius in world units */
  nodeSize: number;
  /** Procedural geometric primitive for the node core */
  nodeGeometry: NodeGeometryType;
  /** Peak luminance multiplier when hovered or selected */
  highlightIntensity: number;
  /** Tube cross-section radius for smooth anti-aliased lines */
  tubeRadius: number;
}

export interface CoreRingConfig {
  radius: number;
  eccentricity: number;
  tiltX: number;
  tiltY: number;
  tiltZ: number;
  speedX: number;
  speedY: number;
  opacity: number;
  color: string;
}

export const ORBITAL_TOKENS = {
  background: BRAND_TOKENS.deepMidnight,
  primary: BRAND_TOKENS.iceBlue,
  secondary: BRAND_TOKENS.steelBlue,
  highlight: BRAND_TOKENS.iceHighlight,
  nodeCore: BRAND_TOKENS.frostWhite,
} as const;

const DEG = Math.PI / 180;

/**
 * Six harmonic elliptical orbits calibrated to the primary orbital artwork:
 * evenly distributed rosette angles (~30 deg spacing) with distinct 3D inclinations,
 * radii, and eccentricities so intersections remain balanced from every camera angle.
 * Initial phase offsets place the 6 nodes symmetrically around the outer perimeter:
 *   - PetroNarm AI (upper-left)
 *   - DevSim AI (upper-right)
 *   - StudentOps AI (mid-right)
 *   - Technical Expertise (lower-right)
 *   - About Me (bottom)
 *   - Contact (mid-left)
 */
export const ORBITS: readonly OrbitConfig[] = [
  {
    id: "orbit-petronarm",
    destinationId: "petronarm-ai",
    radius: 3.22,
    eccentricity: 0.855,
    inclination: 16 * DEG,
    rotation: 150 * DEG,
    precession: -10 * DEG,
    phaseOffset: 0.08,
    animationSpeed: 0.078,
    lineOpacity: 0.62,
    lineColor: "#89ACE0",
    secondaryColor: "#4A5E7A",
    nodeSize: 0.064,
    nodeGeometry: "octahedron",
    highlightIntensity: 1.55,
    tubeRadius: 0.0085,
  },
  {
    id: "orbit-devsim",
    destinationId: "devsim-ai",
    radius: 3.18,
    eccentricity: 0.85,
    inclination: -19 * DEG,
    rotation: 58 * DEG,
    precession: 11 * DEG,
    phaseOffset: 0.06,
    animationSpeed: -0.068,
    lineOpacity: 0.64,
    lineColor: "#91B6E8",
    secondaryColor: "#4C617E",
    nodeSize: 0.064,
    nodeGeometry: "icosahedron",
    highlightIntensity: 1.55,
    tubeRadius: 0.0085,
  },
  {
    id: "orbit-studentops",
    destinationId: "studentops-ai",
    radius: 3.28,
    eccentricity: 0.862,
    inclination: 13 * DEG,
    rotation: 0 * DEG,
    precession: 14 * DEG,
    phaseOffset: 0.04,
    animationSpeed: 0.064,
    lineOpacity: 0.68,
    lineColor: "#A6C5EE",
    secondaryColor: "#526887",
    nodeSize: 0.064,
    nodeGeometry: "diamond",
    highlightIntensity: 1.55,
    tubeRadius: 0.009,
  },
  {
    id: "orbit-expertise",
    destinationId: "technical-expertise",
    radius: 3.14,
    eccentricity: 0.852,
    inclination: -16 * DEG,
    rotation: 120 * DEG,
    precession: -13 * DEG,
    phaseOffset: 3.04,
    animationSpeed: 0.072,
    lineOpacity: 0.56,
    lineColor: "#7592B8",
    secondaryColor: "#3E5069",
    nodeSize: 0.062,
    nodeGeometry: "dodecahedron",
    highlightIntensity: 1.5,
    tubeRadius: 0.0082,
  },
  {
    id: "orbit-about",
    destinationId: "about-me",
    radius: 3.16,
    eccentricity: 0.858,
    inclination: 21 * DEG,
    rotation: 90 * DEG,
    precession: 8 * DEG,
    phaseOffset: 3.12,
    animationSpeed: -0.066,
    lineOpacity: 0.6,
    lineColor: "#89ACE0",
    secondaryColor: "#4A5E7A",
    nodeSize: 0.063,
    nodeGeometry: "box",
    highlightIntensity: 1.5,
    tubeRadius: 0.0085,
  },
  {
    id: "orbit-contact",
    destinationId: "contact",
    radius: 3.12,
    eccentricity: 0.846,
    inclination: -14 * DEG,
    rotation: 28 * DEG,
    precession: -11 * DEG,
    phaseOffset: 3.22,
    animationSpeed: 0.074,
    lineOpacity: 0.58,
    lineColor: "#82A3D1",
    secondaryColor: "#455873",
    nodeSize: 0.062,
    nodeGeometry: "tetrahedron",
    highlightIntensity: 1.5,
    tubeRadius: 0.0082,
  },
] as const;

export const ORBIT_BY_DESTINATION: Record<DestinationId, OrbitConfig> =
  ORBITS.reduce(
    (acc, orbit) => {
      acc[orbit.destinationId] = orbit;
      return acc;
    },
    {} as Record<DestinationId, OrbitConfig>,
  );

/**
 * Nested armillary / gyroscope core configuration matching the central structure
 * in the primary visual reference.
 */
export const CENTRAL_CORE_RINGS: readonly CoreRingConfig[] = [
  {
    radius: 0.76,
    eccentricity: 0.0,
    tiltX: 4 * DEG,
    tiltY: 4 * DEG,
    tiltZ: 0,
    speedX: 0.025,
    speedY: 0.045,
    opacity: 0.52,
    color: "#91B6E8",
  },
  {
    radius: 0.66,
    eccentricity: 0.42,
    tiltX: 52 * DEG,
    tiltY: 22 * DEG,
    tiltZ: 18 * DEG,
    speedX: -0.08,
    speedY: 0.11,
    opacity: 0.38,
    color: "#5E779A",
  },
  {
    radius: 0.56,
    eccentricity: 0.5,
    tiltX: -46 * DEG,
    tiltY: -34 * DEG,
    tiltZ: 64 * DEG,
    speedX: 0.1,
    speedY: -0.08,
    opacity: 0.36,
    color: "#7B9EC9",
  },
  {
    radius: 0.42,
    eccentricity: 0.28,
    tiltX: 28 * DEG,
    tiltY: 70 * DEG,
    tiltZ: -32 * DEG,
    speedX: -0.13,
    speedY: -0.1,
    opacity: 0.44,
    color: "#B4CEF2",
  },
  {
    radius: 0.25,
    eccentricity: 0.14,
    tiltX: -16 * DEG,
    tiltY: 16 * DEG,
    tiltZ: 45 * DEG,
    speedX: 0.15,
    speedY: 0.18,
    opacity: 0.58,
    color: "#C6DCFA",
  },
] as const;

export const SIGNAL_LINKS: readonly (readonly [number, number])[] = [
  [0, 1], // PetroNarm AI <-> DevSim AI
  [1, 2], // DevSim AI <-> StudentOps AI
  [2, 3], // StudentOps AI <-> Technical Expertise
  [0, 5], // PetroNarm AI <-> Contact
  [3, 4], // Technical Expertise <-> About Me
] as const;
