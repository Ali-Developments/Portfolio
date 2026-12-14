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
- **Reason:** Prevents React reconciliation during the animation loop and avoids per-frame vector allocations alongside module-level scratch `THREE.Vector3` instances.
- **Alternatives Considered:** Zustand store updates in `useFrame` or React state.
- **Trade-offs:** Slight indirection via ref props, fully typed in TypeScript with minimal complexity.
- **Approval Status:** Implemented (subject to Codex review).

## DEC-005: Provisional Visual Tokens & Redirect Root to `/motion-lab`
- **Decision:** Adopt `#08080C` void, `#A89BE8` primary orbital lavender, `#665B9B` secondary violet, `#F0EFF5` / `#9693A5` typography, and `Space Grotesk` + `IBM Plex Mono`, while redirecting `/` to `/motion-lab` during Phase 1.
- **Reason:** Visual tokens and font hierarchy matched the reference aesthetic cleanly in live browser review; `/` remains redirected until Phase 2 assembly begins.
- **Alternatives Considered:** Revising color palette or typography before Phase 2.
- **Trade-offs:** `/` will be replaced with the full portfolio entry in Phase 2 once Codex review completes and personal branding content is supplied.
- **Approval Status:** Approved by user (visual tokens and typography locked for Phase 2).

## DEC-006: Signature Motion Direction — Hybrid (Cinematic Intro + Living Intelligence)
- **Decision:** Lock the portfolio's signature orbital experience as a hybrid combining Variation C's one-time GSAP formation intro (respecting `prefers-reduced-motion`) with Variation B's restrained inter-node geodesic signals and evolving armillary core.
- **Reason:** Delivers an architectural first impression on load while continuously communicating multi-agent systems intelligence at negligible GPU overhead (`+0.05 ms/frame`).
- **Alternatives Considered:** Standalone Variation A, Variation B, or Variation C.
- **Trade-offs:** Motion Lab switcher remains on `/motion-lab` during Phase 1 review; the hybrid preset will be promoted to the primary hero configuration in Phase 2 after Codex review.
- **Approval Status:** Approved by user (Phase 1 paused for Codex review and Graphify indexing prior to Phase 2).

## DEC-007 — Phase 1 engineering review

- Preserve the R3F canvas through context loss. Pause rendering, show SVG controls and resume on restoration. Three r187 requires WebGL2.
- Keep one camera timeline at a time. Prioritize continuous simulation before projection. Integrate damped velocity analytically within the existing 50 ms time cap.
- Keep the preview nonmodal for access to other destinations. Use the approved secondary color for small muted text and allow character shortcuts to be disabled.
- Keep locked packages. R3F owns the deprecated clock. Recheck when a compatible upstream release changes it.

## DEC-008: Phase 2 Production Hybrid Hero & Session-Scoped Intro
- **Decision:** Export `PRODUCTION_HYBRID_VARIATION` in `config/motion.ts` (Variation C intro + Variation B geodesic signals + evolving core) without mutating `VARIATION_LIST`, and gate the formation intro once per browsing session via `sessionStorage`.
- **Reason:** Preserves all 8 Phase 1 orbital tests and `/motion-lab` unchanged while giving returning visitors instant access to the live orbital hero without repeating the intro animation on every back-navigation.
- **Approval Status:** Implemented on `feature/phase-2-portfolio-experience` (pending user visual approval and Codex review).

## DEC-009: Privacy-Safe `/resume` Route Withholding Raw CV PDF
- **Decision:** Build `/resume` (with `@media print` Save-as-PDF support and `?download=1` trigger) populated from verified CV facts while omitting the personal phone number and keeping `Ali_Mostafa_CV.pdf` out of `public/` and Git.
- **Reason:** Prevents accidental public publication of personal phone contact details while still providing functional View Resume and Download Resume actions.
- **Approval Status:** Implemented (raw PDF publication awaits explicit user authorization).

## DEC-010: Separate Private Workspace Skills in `.gitignore`
- **Decision:** Register `devsim-portfolio`, `studentops-ai-portfolio`, and `ali-personal-branding` under `.agents/skills/<name>/SKILL.md` for local Antigravity discovery while ignoring all three directories and root source markdown files in `.gitignore`.
- **Reason:** Enables workspace-scoped skill discovery without committing private personal branding records or internal project reports to Git.
- **Approval Status:** Implemented and verified via `npx skills list` and `git status`.

## DEC-011: Orbital-Only Single-Screen Homepage & Concise Editorial Destinations
- **Decision:** Remove all conventional scrolling sections below the hero on `/` so the Hybrid 3D Orbital System IS the portfolio interface, routing every orbital node directly to a dedicated page (`/work/devsim-ai`, `/work/studentops-ai`, `/work/petronarm-ai`, `/about`, `/expertise`, `/contact`) with a unified `← Back to Orbit` `DestinationShell` and unobtrusive `Index` popover. Simplify project pages to concise editorial presentations with one large, lightly framed clickable demo thumbnail (single play control, zero galleries/diagrams/tables).
- **Reason:** Aligns the information architecture with the core creative thesis (*Intelligence in Motion — Everything is Connected*) so the site feels like an immersive interactive digital experience rather than technical documentation or a template scrolling portfolio.
- **Alternatives Considered:** Keeping scrolling sections beneath the orbital hero and full technical documentation case studies (preserved in earlier commit `ccb82bd`).
- **Trade-offs:** Deep technical breakdowns remain in GitHub READMEs and workspace skills rather than dominating the public portfolio pages; mobile viewports retain a compact 3×2 touch link strip and `Index` popover for effortless discoverability.
- **Approval Status:** Implemented per user Creative Direction Revision (awaiting final visual approval before Codex review).

## DEC-012: Web-Optimized Native HTML5 Video Modals Over External Drive Redirects
- **Decision:** Transcode both demo videos with FFmpeg into web-standard H.264 (`yuv420p`, 30 fps, `+faststart`) + AAC MP4s under `public/videos/` (`devsim-ai.mp4` at `19.03 MB`, `studentops-ai.mp4` at `6.99 MB`) and play them in a strictly lazy-loaded native HTML5 `VideoDemoModal` using relative URLs (`/videos/*.mp4`), while retaining the official Google Drive links as secondary `Drive Mirror` fallbacks.
- **Reason:** Eliminates clunky external Google Drive redirects so visitors stay immersed inside the portfolio while keeping initial page load weight at `0` video bytes (the `<video>` element does not mount until the modal opens).
- **Alternatives Considered:** Keeping external Google Drive links only, or provisioning Cloudflare R2 immediately.
- **Trade-offs:** Combined repo weight increases by `26.02 MB`, which fits cleanly inside GitHub (`< 50 MB` warning / `< 100 MB` limit), Cloudflare Pages (`< 25 MB`/file), and Vercel static limits with zero extra infrastructure or paid services. If additional demos or high traffic are added later, moving only the MP4 URLs to Cloudflare R2 (10 GB free storage, \$0 egress) requires changing just `localVideoSrc` in `config/case-studies.ts`.
- **Approval Status:** Implemented locally on `feature/phase-2-portfolio-experience` and verified in live desktop & mobile Chrome (not pushed or deployed).

## DEC-013: Final Public Content & UI Simplification (Exclusive PetroNarm AI Branding, Thumbnail-Only Demo Trigger, No Private Repo Links)
- **Decision:** Standardize all public-facing branding on `PetroNarm AI` (removing `PW-ADAPT` from visible UI, metadata, and `/resume`), remove standalone `Watch Demo` buttons, Google Drive Mirror links, and private GitHub repository links from all three project pages (along with empty `.action-row` containers), while preserving the clickable 16:9 project thumbnails, native lazy-loaded HTML5 video modals, and personal GitHub profile links on `/contact` and `/resume`.
- **Reason:** Prevents dead/404 links to private repositories, eliminates redundant demo buttons and external video redirects, and establishes crisp, consistent product branding across every route.
- **Approval Status:** Implemented locally on `feature/phase-2-portfolio-experience` and verified across all routes in live Chrome (awaiting visual approval before push/merge).

## DEC-014 — Phase 2 review

- Use the destination record for paths, keyboard numbers and labels. Keep Index presentation order independent. Prefetch on selection during the existing camera glide.
- Keep detailed case study records on the server. Mount the native modal only after thumbnail activation. Reset media explicitly on unmount. Cache unversioned MP4s for one hour.
- Preserve the lab for regression checks while omitting it from public navigation and indexing. A deployment rule is required for actual access exclusion.
- See [review evidence and release gates](PHASE-2-ENGINEERING-REVIEW.md). Local changes await approval.
