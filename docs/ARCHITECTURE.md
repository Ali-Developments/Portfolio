# System Architecture — Ali Mostafa Portfolio (Phases 1 and 2)

## Phase 2 production routes

The single-screen homepage uses ProductionOrbitalHero and the same OrbitalCanvas with hybrid motion. Destination records supply the href and shortcut for the rail, Index and keyboard. Selection schedules a cancellable camera-to-route transition. DestinationShell supplies return navigation, Index and a scoped GSAP entrance.

The three work routes generate static pages. ProjectEditorialBody keeps the full study on the server. ClickableDemoThumbnail mounts VideoDemoModal on activation. Its native dialog isolates focus and its layout effect releases the player on unmount. About, Expertise, Contact and Resume are separate routes.

## 1. Phase 1 lab and shared engine

Phase 1 implements a self-contained frontend Motion Lab at `/motion-lab` built on Next.js App Router, React 19, Three.js, React Three Fiber, Drei (`OrbitControls`), and GSAP.

The system is intentionally split into four decoupled layers:

1. **Configuration Layer (`config/`)** — Single source of truth for destinations, orbital geometry parameters, central core rings, signal links, and motion variation presets.
2. **Pure Math & Capabilities Layer (`lib/`, `hooks/`)** — Elliptical curve kinematics, twist-free planar tube generation, 2D SVG fallback projection, WebGL detection, responsive viewport metrics, and `prefers-reduced-motion` detection.
3. **3D Orbital Engine (`components/orbital/`)** — Shared R3F scene rendering the six orbits, six procedural geometric nodes, nested armillary central core, Variation B signal arcs, and GSAP-coordinated camera rig.
4. **Accessible Interface Layer (`components/navigation/`, `components/ui/`, `components/motion/`)** — Minimal HUD, Motion Lab variation switcher, conventional recruiter navigation bar, GSAP-animated destination preview drawer, projected DOM node labels, and SVG fallback.

## 2. Component Responsibilities & Dependency Graph

```text
app/motion-lab/page.tsx
  └── MotionLabExperience.tsx (state: variationId, hoveredId, selectedId, reducedMotionOverride, counters)
        ├── OrbitalCanvas.tsx (WebGL capability check, context-loss listener, <Canvas>, DPR)
        │     ├── WebGLFallback.tsx (SVG fallback if WebGL unavailable/lost)
        │     ├── ProjectedLabels.tsx (DOM nodes positioned via direct transform refs)
        │     └── OrbitalScene.tsx (shared mutable refs: angleRefs, nodePositionsRef, drawProgressRefs)
        │           ├── CameraRig.tsx (OrbitControls + GSAP focus/reset/intro + pointer tilt)
        │           ├── CentralCore.tsx (5 nested armillary rings + faceted seed + reset click)
        │           ├── OrbitalPath.tsx × 6 (custom GLSL ShaderMaterial on analytic elliptical tube)
        │           ├── OrbitalNode.tsx × 6 (faceted core + billboarded ring/aura + hit sphere)
        │           └── SignalStreams.tsx (Variation B dynamic quadratic Bezier arcs + pulse beads)
        ├── MotionLabHUD.tsx (identity, Variation A/B/C switcher, Replay intro, Reduce motion, Reset)
        ├── AccessibleNavBar.tsx (semantic <nav> with 6 buttons synced to 3D hover/focus)
        └── DestinationPreview.tsx (GSAP entrance drawer with orbital metadata & Prev/Next/Return)
```

## 3. Rendering Architecture

- **Canvas Configuration (`OrbitalCanvas.tsx`):** Adaptive `dpr` (`[1, 2]` desktop, `[1, 1.75]` tablet, `[1, 1.5]` mobile), `alpha: true` over the CSS radial coordinate-dot background, `ACESFilmicToneMapping` (`exposure: 1.08`), `antialias: true`, no heavy post-processing composer passes.
- **Analytic Twist-Free Orbital Tubes (`lib/orbital-math.ts`):** `createEllipticalTubeGeometry` constructs closed elliptical tubes using the exact in-plane outward normal `(b cos θ, a sin θ, 0)` and constant plane binormal `(0, 0, 1)` rotated by the orbit quaternion. This prevents Three.js `TubeGeometry` Frenet-frame twisting/culling seams on planar ellipses.
- **Custom GLSL Shaders:**
  - `OrbitalPath.tsx`: Computes smooth front-to-back world-Z depth color attenuation (`#665B9B` → `#A89BE8`), node-proximity glow (`fract(uNodeProgress)`), hover/selection boost (`uHighlight`), and Variation C sequential draw-in (`uDrawProgress`).
  - `OrbitalNode.tsx` & `CentralCore.tsx`: Restrained exponential radial aura quads (`AdditiveBlending`, `depthWrite: false`) billboarded toward the camera, giving soft luminous presence without full-screen bloom overhead.

## 4. Animation Architecture & Ownership

- **Continuous Motion (R3F `useFrame`):**
  - Frame-rate-independent `delta` clamped at `50ms` (`Math.min(delta, 0.05)`) to prevent jumps on tab switch.
  - Exponential damping (`1 - Math.exp(-dt * k)`) for velocity slowdown on hover, opacity/highlight transitions, pointer tilt, and core hover scaling.
  - Reusable math storage (DOM transforms still allocate strings). Scratch `THREE.Vector3` instances are declared at module scope.
- **Discrete Choreography (GSAP `3.15.1`):**
  - `OrbitalScene.tsx`: Variation C formation timeline mutating `coreRevealRef`, `drawProgressRefs`, and `nodeRevealRefs` sequentially.
  - `CameraRig.tsx`: Camera focus glide, canonical reset glide, and Variation C arrival sweep. Temporarily sets `controls.enabled = false` during active tweens and orients the camera with `lookAt` until completion or interruption. A single effect owns all flights.
  - `DestinationPreview.tsx`: Drawer entrance wrapped in `gsap.context()` with deterministic `ctx.revert()` cleanup.

## 5. State Management & Zero-Re-Render Bridge

- Low-frequency interaction state (`variationId`, `hoveredId`, `selectedId`, `reducedMotionOverride`) lives in `MotionLabExperience.tsx`.
- High-frequency 60–240 Hz orbital telemetry (`angleRefs`, `nodePositionsRef`, `drawProgressRefs`, `nodeRevealRefs`, `pointerRef`) lives in React refs shared across the scene graph.
- **DOM Label Projection:** Instead of `@react-three/drei`'s `<Html>` (which triggers React 19 StrictMode synchronous root-unmount race errors), After controls, assembly tilt and node simulation run at negative frame priorities, `OrbitalScene` projects `nodePositionsRef` through `assembly.matrixWorld` and `camera` each frame and mutates `transform: translate3d(...)` directly on `ProjectedLabels` DOM refs.

## 6. Navigation & Accessibility Architecture

- Every destination is reachable via three synchronized input channels:
  1. Direct 3D orbital node hover & click (generous `r = 0.36` invisible raycast hit sphere).
  2. Conventional semantic `<nav>` (`AccessibleNavBar`) synced to 3D hover/highlight states.
  3. Global keyboard shortcuts (`1–6` to focus, `Esc`/`R`/`0` to return/reset) plus standard `Tab` navigation and focus management into `DestinationPreview`.
- `CentralCore` acts as a spatial Home/Reset control.
- `WebGLFallback` projects the exact same `config/orbital.ts` data into an interactive, keyboard-accessible SVG orbital map when WebGL2 is unavailable or the context is lost. On loss the original canvas stays mounted, inert and paused. An effect in the R3F tree pairs both event registrations with cleanup and resumes rendering on restoration.
- The preview is a nonmodal dialog. Focus enters once and returns to the opener on dismissal. Moving focus into the covered mobile dock dismisses the sheet. The second keyboard stop toggles character shortcuts. Escape remains available.
