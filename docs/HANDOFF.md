# Phase 1 engineering handoff

Review branch `review/phase-1-engineering` starts at fetched `feature/orbital-motion-lab` commit `600e36fd7b859d02f2fa12671b4b55906d38a9bf`. Graphify reported `main` at `51c42b4b2f3e122181f4225ac80f6b0ad86a1045` (102 nodes, 97 edges). The local feature tree supplied the implementation evidence.

The three variations and six destinations remain available. Preserve the approved one-time C entrance plus B signals and evolving core for Phase 2. Await explicit approval and supplied case study content. No deployment or merge.

## Findings and resolution

| Severity | Cause and action |
| --- | --- |
| High | Loss removed the canvas needed for restoration. OrbitalCanvas now retains it with paired listeners, pauses frames and exposes an SVG alternative. Check WebGL2 before mounting. |
| High | Two effects competed for the same camera tween. CameraRig now owns one interruptible timeline and releases controls on completion or cleanup. The portrait distance cap now allows 16.4. |
| Medium | Hidden entrance, refocusing on every step and absent return handling disrupted keyboard use. Keep focus through stepping, restore on close and dismiss the mobile sheet when focus reaches covered controls. Expose SVG buttons as a group, silence hover announcements and offer a shortcut toggle after the skip link. |
| Medium | Muted text on #08080C measured 3.76:1. Reusing #9693A5 gives 6.68:1 and 6.34:1 on solid #100F1B. Overview button minimum dimensions measured 28–30 CSS px. Manual assistive technology testing and full composited contrast coverage remain open. |
| Medium | Node updates could lag path and label projection. Explicit frame priorities and matrix refresh align them. Integrate hover velocity over each frame. Preserve ellipse geometry, rotation order and the 0.96 eccentricity cap. |
| Low | Transparent hit meshes and inactive signal lines consumed 12 draws. Skip their rendering, retain raycasting and avoid projecting hidden resting mobile labels. |

## Verification

- Node 24.18, eight tests for math, geometry, projection, damping and configuration. Typecheck, strict TypeScript lint checks and Next production build passed. The old Next lint command failed with an invalid directory. No ESLint dependency was installed.
- Chrome 158 production and StrictMode development smoke runs passed without console errors. Screenshots at 1920×1080, 1440×900, 768×1024 and 390×844. Checked shortcut opt-out, all six shortcuts, skip link focus, preview step and return, mobile reverse tab, rapid variation changes, replay, reset, reduced motion, node picking, core hover, forced loss and restoration on the same canvas, plus keyboard navigation in a separate WebGL-disabled launch.
- Reviewed geometry and material disposal effects, listener removal, timeline kill and drawer context revert. No long-session GPU leak test or physical mobile run. A permanently lost context stays in fallback.
- Next 16.5.1, React 19.3.1, Three 0.187.0, Fiber 9.8.2, Drei 10.7.9 and GSAP 3.15.1 built together. Fiber's installed events bundle constructs THREE.Clock and Chrome warns about deprecation. Keep the lockfile and revisit before adopting a Three release that removes Clock. Node reports a module format warning while loading TypeScript tests.

## Production samples

Baseline → final. Local headless Chrome, RTX 4060 Laptop via ANGLE D3D11, DPR 1.5, Elegant Orbit. Each row uses a fresh browser context, 1.3 s warmup and ~2.5 s of requestAnimationFrame sampling. Mobile uses viewport and touch emulation. CDP throttles CPU only.

| Viewport / CPU | Mean ms | Main task time % | JS heap MB | LCP ms | CLS | Dialog ms |
| --- | --- | --- | --- | --- | --- | --- |
| 1440×900 / 1× | 4.17 → 4.17 | 16.6 → 16.2 | 11.1 → 10.8 | 564 → 456 | .0056 → .0056 | 8 → 13 |
| 1440×900 / 4× | 4.17 → 4.17 | 60.7 → 57.0 | 8.6 → 7.7 | 152 → 152 | .0056 → .0056 | 51 → 53 |
| 390×844 / 1× | 4.17 → 4.17 | 17.1 → 9.8 | 10.2 → 9.5 | 52 → 68 | 0 → 0 | 9 → 8 |
| 390×844 / 4× | 4.22 → 4.17 | 69.0 → 47.8 | 11.3 → 8.5 | 160 → 312 | .0587 → 0 | 91 → 58 |

DrawElements plus drawArrays fell from 44 to 32 per frame. Encoded JS resource bodies rose from 424,898 to 425,438 bytes. Baseline and final p95 were 4.3 ms with zero intervals above 25 ms. These are scheduling proxies. Actual compositor drops and GPU execution time were not measured. Intermediate 4× runs varied up to 6.36 ms mean and 343 ms synthetic click-to-dialog DOM time. Dialog timing excludes animation completion and is not INP. Single local LCP/CLS observations, heap snapshots and task ratios do not establish field improvements. Recheck throttled mobile LCP on hardware.

See [README](../README.md) for commands and [decisions](DECISIONS.md) for ownership rules.
