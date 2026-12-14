/**
 * Midnight Intelligence — Centralized Brand & Visual Design Tokens
 *
 * Inspired by Ali Mostafa's dark-navy & brushed-slate reference portrait.
 * All CSS, Three.js materials, SVG primitives, Canalix states, and ATS print
 * surfaces derive from this palette.
 */

export const BRAND_IDENTITY = {
  name: "Midnight Intelligence",
  tagline: "Intelligence in Motion",
  owner: "Ali Mostafa",
  role: "AI Engineer | Agentic AI Engineer",
} as const;

export const BRAND_TOKENS = {
  /** Primary brand navy (elevated panels, structural accents, ATS headings) */
  midnightNavy: "#242838",
  /** Main background canvas */
  deepMidnight: "#10141E",
  /** Deepest edge vignette for subtle atmospheric depth */
  obsidianMidnight: "#0B0E16",
  /** Elevated card / diagram surface */
  surfaceElevated: "#161B29",
  /** Orbital paths, muted metallic strokes, and subtle borders */
  steelBlue: "#526887",
  /** Active states, luminous intelligence signals, and primary orbital highlights */
  iceBlue: "#91B6E8",
  /** Bright specular highlight for focused nodes and optical accents */
  iceHighlight: "#C6DCFA",
  /** Secondary text (WCAG AA compliant: 7.8:1 on #10141E, 6.0:1 on #242838) */
  silverSlate: "#A9B1C0",
  /** Primary text (WCAG AAA compliant: 16.4:1 on #10141E) */
  frostWhite: "#F0F3F8",
  /** ATS print resume heading navy */
  printNavy: "#242838",
  /** ATS print body ink */
  printInk: "#141824",
  /** ATS print secondary ink */
  printMuted: "#465066",
} as const;

export const CANALIX_BRAND = {
  /** Pearl / brushed-silver outer shell gradient stops */
  shellLight: "#E2E8F2",
  shellMid: "#BCC7D8",
  shellShadow: "#526887",
  /** Midnight Navy material accents */
  navyAccent: "#242838",
  /** Dark digital visor */
  visorDark: "#0D111A",
  /** Ice Blue expressive eyes & core illumination */
  eyeIce: "#91B6E8",
  eyeBright: "#C6DCFA",
  /** Steel Blue orbital rings */
  ringSteel: "#526887",
  ringIce: "#91B6E8",
  /** Distinct state-specific accents */
  protectedTeal: "#6FAEC9",
  errorAmber: "#E09F7D",
  offlineSlate: "#6B768B",
} as const;

