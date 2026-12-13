# Ali Mostafa — Creative AI Engineer Portfolio

**Creative Vision:** *Intelligence in Motion — Everything is Connected.*

A distinctive interactive personal portfolio for **Ali Mostafa** (AI Engineering, Agentic AI, Multi-Agent Systems, LangGraph orchestration, and intelligent software architecture), built around a procedurally generated Three.js elliptical orbital system.

> **Current Development Phase:** Phase 2 — Complete Production Portfolio implemented on `feature/phase-2-portfolio-experience` (awaiting user visual approval and Codex engineering review before push/merge). Phase 1 Orbital Motion Lab remains available at `/motion-lab`.

---

## Technical Stack

- **Framework:** Next.js `16.5.1` (App Router, Turbopack), React `19.3.1`, TypeScript `5.9.3`
- **3D / WebGL:** Three.js `0.187.0`, `@react-three/fiber` `9.8.2`, `@react-three/drei` `10.7.9`, custom GLSL shaders
- **Motion Choreography:** GSAP `3.15.1` (camera transitions, cinematic formation timeline, preview drawer entrances)
- **Styling:** CSS custom properties (provisional design tokens in `app/globals.css`), `Space Grotesk` + `IBM Plex Mono` via `next/font/google`
- **Architecture Scope:** Frontend-only application (no backend, database, auth, or AI APIs in Phase 1)

---

## Architecture Summary

The Motion Lab separates mathematical orbital evaluation, procedural geometry construction, continuous WebGL rendering, GSAP choreography, and accessible DOM navigation into independent modules:

```text
Portfolio/
├── app/
│   ├── globals.css                      # Provisional design tokens, responsive HUD, reduced-motion CSS
│   ├── icon.svg                         # Vector orbital favicon
│   ├── layout.tsx                       # Root layout & Google font setup
│   ├── page.tsx                         # Redirects to /motion-lab during Phase 1
│   └── motion-lab/page.tsx              # Dedicated Motion Lab route
├── config/
│   ├── destinations.ts                  # Six portfolio destinations & Phase 1 preview metadata
│   ├── orbital.ts                       # Centralized 6-orbit parameters, central core rings, signal links
│   └── motion.ts                        # Variation A / B / C presets & GSAP timing conventions
├── lib/
│   ├── orbital-math.ts                  # Zero-allocation 3D ellipse math & analytic twist-free TubeGeometry
│   └── webgl.ts                         # WebGL detection & responsive viewport framing metrics
├── hooks/
│   ├── useReducedMotion.ts              # prefers-reduced-motion media query hook
│   └── useViewportTier.ts               # Responsive desktop / tablet / mobile scene tier hook
├── components/
│   ├── motion/MotionLabExperience.tsx   # Top-level state, keyboard shortcuts (1-6, Esc, R/0), ARIA live status
│   ├── orbital/OrbitalCanvas.tsx        # R3F <Canvas>, adaptive DPR, context-loss handling, WebGL fallback
│   ├── orbital/OrbitalScene.tsx         # Shared orbital engine, Variation C GSAP timeline, DOM label projection
│   ├── orbital/OrbitalPath.tsx          # Custom GLSL elliptical orbit shader (depth fade, highlight, draw-in)
│   ├── orbital/OrbitalNode.tsx          # Faceted procedural node, billboarded halo/ring, smooth hover slowdown
│   ├── orbital/CentralCore.tsx          # Layered armillary wireframe gyroscope & Home/Reset control
│   ├── orbital/SignalStreams.tsx        # Variation B inter-node geodesic signal arcs & diamond pulses
│   ├── orbital/CameraRig.tsx            # Drei OrbitControls + GSAP camera focus/reset + pointer tilt parallax
│   ├── orbital/ProjectedLabels.tsx      # Zero-re-render projected DOM labels with edge-aware flip logic
│   ├── navigation/MotionLabHUD.tsx      # Identity mark, Variation A/B/C switcher, reduced-motion & reset controls
│   ├── navigation/AccessibleNavBar.tsx  # Conventional recruiter & keyboard-accessible destination bar
│   ├── navigation/DestinationPreview.tsx# GSAP-animated destination preview drawer (non-invented Phase 1 copy)
│   └── ui/WebGLFallback.tsx             # Interactive 2D SVG orbital fallback when WebGL is unavailable
└── docs/
    ├── ARCHITECTURE.md                  # System architecture, dependencies, rendering & state design
    ├── MOTION-SPEC.md                   # Orbital parameters, 3 variations, easing, responsive & reduced motion
    ├── DECISIONS.md                     # Architectural and visual decision log
    └── HANDOFF.md                       # Engineering report and handoff
```

---

## Orbital Engine Overview

- **Procedural Geometry (`lib/orbital-math.ts`, `config/orbital.ts`):** Six elliptical orbital paths arranged in a balanced 3D rosette (`~30°` azimuthal spacing, eccentricities `0.846–0.862`, inclinations `-19°` to `+21°`) around a five-ring nested armillary wireframe core (`CENTRAL_CORE_RINGS`).
- **Twist-Free Elliptical Tubes:** Rather than Three.js's default `TubeGeometry` (which suffers Frenet-frame flips on closed planar ellipses), `createEllipticalTubeGeometry` builds a seamless closed tube using an analytic in-plane normal and constant plane binormal.
- **Custom GLSL Shading (`OrbitalPath.tsx`):** Attenuates luminance smoothly from near (`#A89BE8`) to far (`#665B9B`) arcs, adds subtle node-proximity luminescence, highlights active paths, and drives the sequential draw-in reveal in Variation C.
- **Reusable math storage:** Live node angles and 3D world positions live in mutable refs (`angleRefs`, `nodePositionsRef`) updated in R3F `useFrame` with module-level scratch `THREE.Vector3` instances, avoiding per-frame vector creation and React state updates.

---

## Animation & Motion Variations

All three variations reuse the same shared orbital engine via `config/motion.ts`:

1. **Variation A — Elegant Orbit:** Restrained angular velocity (`0.72x`), gentle nested core rotation, subtle cursor parallax, zero inter-node signal overlays.
2. **Variation B — Living Intelligence:** Coordinated multi-agent visual narrative with subtle dynamic geodesic signal arcs and traveling diamond pulses (`SignalStreams.tsx`), stronger cursor-responsive tilt, and an evolving central wireframe core.
3. **Variation C — Cinematic Orbit:** Choreographed GSAP formation timeline (central core unfolds → six orbits draw sequentially via `uDrawProgress` → nodes materialize → elevated camera sweep settles into hero framing) plus expressive `expo.inOut` focus transitions.

**Separation of Concerns:** R3F `useFrame` owns continuous orbital simulation, pointer tilt, and label projection; GSAP owns discrete cinematic timelines, camera focus/return flights (temporarily disabling `OrbitControls` during transitions so they never compete), and preview panel entrances.

---

## Interaction & Accessibility Architecture

- **Six Navigable Destinations:** `PetroNarm AI`, `DevSim AI`, `StudentOps AI`, `Technical Expertise`, `About Me`, `Contact`.
- **Hover State:** Smoothly damps hovered node velocity (`8–12%`), illuminates its orbital curve, scales the faceted node + halo ring, reveals category metadata, and dims unrelated orbits.
- **Click / Selection State:** GSAP smoothly frames the focused node in the open half of the viewport while opening `DestinationPreview` with orbital telemetry and `Prev`/`Next`/`Return to orbit` controls.
- **Central Core Reset:** Clicking the central armillary core restores the canonical overview without page reload.
- **Conventional & Keyboard Navigation:** Always-visible `AccessibleNavBar` (conventional desktop dock / 3×2 mobile touch grid), keyboard shortcuts (`1–6` to focus, `Esc`/`R`/`0` to reset, `Tab` focus rings, skip link, `aria-live="polite"` announcements).
- **Reduced Motion & Fallback:** Honors `prefers-reduced-motion: reduce` (plus in-lab toggle) and falls back cleanly to an interactive SVG orbital map (`WebGLFallback.tsx`) if WebGL is unavailable or context is lost.

---

## Current Implementation Status

- [x] Next.js App Router + TypeScript + Three.js + R3F + Drei + GSAP initialized
- [x] Procedural 6-orbit geometry & nested armillary wireframe core implemented
- [x] Three motion variations (Elegant, Living, Cinematic) + Motion Lab concept switcher
- [x] Hover, focus camera transition, temporary destination preview, central core reset
- [x] Accessible navigation bar, keyboard shortcuts, reduced-motion mode, SVG WebGL fallback
- [x] Real Chrome DevTools MCP testing across `1920×1080`, `1440×900`, `768×1024`, `390×844`
- [x] User visual direction approval — Hybrid (`Cinematic` intro + `Living Intelligence` signals) & visual tokens locked
- [x] Phase 1 engineering review and production tests (see [handoff](docs/HANDOFF.md))
- [ ] Graphify coverage of the feature/review branches
- [ ] Phase 2 approval and final content

## Verification

Node 24 runs the math and configuration tests directly. The lint script applies extra TypeScript diagnostics to project sources. Chrome checks use an existing Python Playwright installation and Chrome on loopback port 3187. Screenshots go to a temporary folder.

```bash
npm test
npm run lint
npm run typecheck
npm run build
python tests/browser.py --bench
```

Omit `--bench` for smoke checks only. Use `--dev` against an existing `npm run dev` server on localhost port 3000 for StrictMode checks. See [the engineering report](docs/HANDOFF.md) for measurements, limitations and the upstream THREE.Clock warning.

## Running Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the full portfolio, or [http://localhost:3000/motion-lab](http://localhost:3000/motion-lab) for the Orbital Motion Lab.

---

## Documentation Links

- [AGENTS.md](./AGENTS.md) — Shared conventions, constraints, and multi-agent collaboration rules
- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) — Detailed system and rendering architecture
- [docs/MOTION-SPEC.md](./docs/MOTION-SPEC.md) — Mathematical parameters, motion variations, and accessibility specs
- [docs/BRAND.md](./docs/BRAND.md) — Visual identity and editorial guardrails
- [docs/CONTENT-EVIDENCE.md](./docs/CONTENT-EVIDENCE.md) — Source provenance and claim verification matrix
- [docs/ASSET-MANIFEST.md](./docs/ASSET-MANIFEST.md) — Genuine project assets, demo checks, and privacy exclusions
- [docs/PHASE-2-REPORT.md](./docs/PHASE-2-REPORT.md) — Phase 2 verification, performance, and skills usage report
- [docs/DECISIONS.md](./docs/DECISIONS.md) — Architectural and design decision log
- [docs/HANDOFF.md](./docs/HANDOFF.md) — Phase 2 handoff report for Codex review
