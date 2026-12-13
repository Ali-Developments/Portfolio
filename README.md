# Ali Mostafa — Creative AI Engineer Portfolio

**Creative Vision:** *Intelligence in Motion — Everything is Connected.*

A distinctive interactive personal portfolio for **Ali Mostafa** (AI Engineering, Agentic AI, Multi-Agent Systems, LangGraph orchestration, and intelligent software architecture), built around a procedurally generated Three.js elliptical orbital system.

> **Current Development Phase:** Phase 1 — Orbital Motion Lab (`/motion-lab`) visually approved (**Hybrid: Cinematic intro + Living Intelligence signals**, locked `#08080C` / `#A89BE8` palette & `Space Grotesk` + `IBM Plex Mono` typography). Currently paused for Codex architecture/performance/accessibility review and Graphify indexing before Phase 2.

---

## Technical Stack

- **Framework:** Next.js `16.5.1` (App Router, Turbopack), React `19.3.1`, TypeScript `5.8.3`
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
    └── HANDOFF.md                       # Antigravity -> Codex collaboration handoff & test measurements
```

---

## Orbital Engine Overview

- **Procedural Geometry (`lib/orbital-math.ts`, `config/orbital.ts`):** Six elliptical orbital paths arranged in a balanced 3D rosette (`~30°` azimuthal spacing, eccentricities `0.846–0.862`, inclinations `-19°` to `+21°`) around a five-ring nested armillary wireframe core (`CENTRAL_CORE_RINGS`).
- **Twist-Free Elliptical Tubes:** Rather than Three.js's default `TubeGeometry` (which suffers Frenet-frame flips on closed planar ellipses), `createEllipticalTubeGeometry` builds a seamless closed tube using an analytic in-plane normal and constant plane binormal.
- **Custom GLSL Shading (`OrbitalPath.tsx`):** Attenuates luminance smoothly from near (`#A89BE8`) to far (`#665B9B`) arcs, adds subtle node-proximity luminescence, highlights active paths, and drives the sequential draw-in reveal in Variation C.
- **Zero Per-Frame Allocations:** Live node angles and 3D world positions live in mutable refs (`angleRefs`, `nodePositionsRef`) updated in R3F `useFrame` with module-level scratch `THREE.Vector3` instances, avoiding per-frame GC allocations and React re-renders.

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
- [x] Three motion variations (Elegant, Living, Cinematic) + dev-only concept switcher
- [x] Hover, focus camera transition, temporary destination preview, central core reset
- [x] Accessible navigation bar, keyboard shortcuts, reduced-motion mode, SVG WebGL fallback
- [x] Real Chrome DevTools MCP testing across `1920×1080`, `1440×900`, `768×1024`, `390×844`
- [x] User visual direction approval — Hybrid (`Cinematic` intro + `Living Intelligence` signals) & visual tokens locked
- [ ] Graphify repository indexing activation (manual user step)
- [ ] Codex architecture, performance, and accessibility review
- [ ] Phase 2 full portfolio pages and approved personal branding content

---

## Testing Summary & Measured Performance

Verified in live Chrome via `chrome-devtools` MCP against `http://localhost:3000/motion-lab`:

- **Console Errors:** `0` runtime errors across all interactions and viewport sizes (`1` upstream deprecation warning from `@react-three/fiber@9.8.2` calling `THREE.Clock` under `three@0.187.0`).
- **Animation Verification:** `6/6` nodes confirmed actively translating across frames in default mode; `0/6` moving under `prefers-reduced-motion: reduce`.
- **Core Web Vitals (1920×1080 trace, local dev server, 1x CPU):** LCP `280 ms` (TTFB `49 ms`, render delay `231 ms`), CLS `0.00`.
- **Measured Frame Timing (`requestAnimationFrame`):**
  - Variation A (1440×900, DPR 1.5): `4.21 ms` avg (`8.4 ms` max, ~`237.5 FPS`)
  - Variation B (1440×900, DPR 1.5): `4.26 ms` avg (~`234.9 FPS`)
  - Variation C (1440×900, DPR 1.5): `4.20 ms` avg (~`238.3 FPS`)
  - Mobile Emulation (390×844, touch, DPR capped at `1.5`): `4.17 ms` avg (~`240.0 FPS`)
- **Testing Limitation:** Measurements were captured on a high-refresh-rate desktop GPU running local Next.js dev mode; physical low-end mobile devices and throttled-CPU GPU benchmarks remain for Codex QA.

---

## Known Limitations & Pending Tasks

- Upstream `@react-three/fiber@9.8.2` logs a benign `THREE.Clock` deprecation warning with `three@0.187.0`.
- Destination previews intentionally use non-invented Phase 1 placeholder summaries until final approved branding copy is supplied.
- Root `/` currently redirects to `/motion-lab` while Phase 1 is under visual review.
- No automated unit/E2E test suite yet (scheduled for Codex review phase).

---

## Running Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000/motion-lab](http://localhost:3000/motion-lab).

Production verification:

```bash
npm run typecheck
npm run build
```

---

## Documentation Links

- [AGENTS.md](./AGENTS.md) — Shared conventions, constraints, and multi-agent collaboration rules
- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) — Detailed system and rendering architecture
- [docs/MOTION-SPEC.md](./docs/MOTION-SPEC.md) — Mathematical parameters, motion variations, and accessibility specs
- [docs/DECISIONS.md](./docs/DECISIONS.md) — Architectural and design decision log
- [docs/HANDOFF.md](./docs/HANDOFF.md) — Phase 1 handoff report for Codex review

