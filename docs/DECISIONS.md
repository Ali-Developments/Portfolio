# Architectural & Design Decisions Log

## DEC-001: Analytic Planar Elliptical Tube Geometry Over Default `THREE.TubeGeometry`
- **Decision:** Implement `createEllipticalTubeGeometry` in `lib/orbital-math.ts` using an analytic in-plane radial normal and constant out-of-plane binormal.
- **Reason:** Generic `THREE.TubeGeometry` relies on `computeFrenetFrames`, which can flip normals on closed planar ellipses (zero torsion), creating visible shading/culling seams.
- **Alternatives Considered:** `THREE.Line` (1px width limit in WebGL on Windows/ANGLE), Drei `<Line>` (`Line2` heavier shader overhead), or `TubeGeometry` with `DoubleSide`.
- **Trade-offs:** ~95 lines of dedicated math code in `lib/orbital-math.ts`, repaid with razor-smooth sub-pixel curves, zero seams, and minimal vertex count.
- **Approval Status:** Implemented (reversible; subject to Codex math review).

## DEC-002: Zero-Re-Render Projected DOM Labels Instead of Drei `<Html>`
- **Decision:** Replace `@react-three/drei`'s `<Html>` with `ProjectedLabels.tsx` driven by direct `Vector3.project(camera)` transforms inside `OrbitalScene`'s `useFrame`.
- **Reason:** Live Chrome testing under React 19 StrictMode revealed 6 synchronous `root.unmount()` console errors caused by Drei `<Html>` nested React roots, which also caused the `PetroNarm AI` label to drop on mount.
- **Alternatives Considered:** Disabling `reactStrictMode` (unacceptable — hides real bugs) or WebGL SDF `<Text>` (less crisp typography and heavier atlas overhead).
- **Trade-offs:** Manual viewport-edge flip logic (`165px` margin) maintained in `OrbitalScene.tsx`, yielding zero console errors, zero per-frame React re-renders, crisp native font rendering, and automatic outward/inward collision avoidance.
- **Approval Status:** Implemented (verified error-free in Chrome).

## DEC-003: Custom GLSL Soft Radial Auras Instead of Post-Processing Bloom
- **Decision:** Render restrained node and core glow via lightweight custom GLSL radial-falloff quads (`AdditiveBlending`, `depthWrite: false`) instead of `@react-three/postprocessing` `EffectComposer` + `UnrealBloomPass`.
- **Reason:** Keeps GPU fill-rate minimal (234–240 FPS measured at DPR 1.5), avoids muddy full-screen bloom haze, preserves crisp dark void (`#08080C`), and avoids extra dependencies.
- **Alternatives Considered:** `postprocessing` + `Bloom` pass.
- **Trade-offs:** Glow is localized to nodes, core haze, and orbital shader proximity rather than global luminance bleeding—intentionally aligning with the restrained art direction.
- **Approval Status:** Implemented (awaiting user visual review).

## DEC-004: Shared Mutable Refs for 60–240 Hz Orbital State
- **Decision:** Keep live orbital angles, 3D node positions, draw-in progress, and pointer coordinates in React refs shared across `OrbitalScene`, `OrbitalPath`, `OrbitalNode`, `SignalStreams`, and `CameraRig`.
- **Reason:** Prevents React reconciliation during the animation loop and guarantees zero per-frame heap allocations alongside module-level scratch `THREE.Vector3` instances.
- **Alternatives Considered:** Zustand store updates in `useFrame` or React state.
- **Trade-offs:** Slight indirection via ref props, fully typed in TypeScript with minimal complexity.
- **Approval Status:** Implemented (subject to Codex review).

## DEC-005: Provisional Visual Tokens & Redirect Root to `/motion-lab`
- **Decision:** Use provisional palette (`#08080C`, `#A89BE8`, `#665B9B`, `#F0EFF5`, `#9693A5`), `Space Grotesk` + `IBM Plex Mono`, and redirect `/` to `/motion-lab` during Phase 1.
- **Reason:** Keeps Phase 1 strictly scoped to Motion Lab evaluation without prematurely building final portfolio pages or inventing personal branding content.
- **Alternatives Considered:** Landing placeholder page at `/`.
- **Trade-offs:** `/` must be replaced with the full portfolio entry in Phase 2 after visual approval.
- **Approval Status:** Pending user approval.
