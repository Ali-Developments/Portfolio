# Motion Specification — Orbital Motion Lab

## 1. Orbital Geometry System (`config/orbital.ts`)

Six harmonic elliptical paths arranged at ~30° rosette intervals around a central nested armillary wireframe core:

| Destination | Orbit ID | Radius (`a`) | Eccentricity (`e`) | Inclination | Plane Rotation | Precession | Base Speed (`rad/s`) | Node Geometry |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| PetroNarm AI | `orbit-petronarm` | `3.22` | `0.855` | `+16°` | `150°` | `-10°` | `+0.078` | `octahedron` |
| DevSim AI | `orbit-devsim` | `3.18` | `0.850` | `-19°` | `58°` | `+11°` | `-0.068` | `icosahedron` |
| StudentOps AI | `orbit-studentops` | `3.28` | `0.862` | `+13°` | `0°` | `+14°` | `+0.064` | `diamond` |
| Technical Expertise | `orbit-expertise` | `3.14` | `0.852` | `-16°` | `120°` | `-13°` | `+0.072` | `dodecahedron` |
| About Me | `orbit-about` | `3.16` | `0.858` | `+21°` | `90°` | `+8°` | `-0.066` | `box` |
| Contact | `orbit-contact` | `3.12` | `0.846` | `-14°` | `28°` | `-11°` | `+0.074` | `tetrahedron` |

Semi-minor axis is derived mathematically via `b = a * sqrt(1 - e^2)`. Initial phase offsets space all six nodes symmetrically around the outer perimeter on first frame.

### Central Wireframe Core (`CENTRAL_CORE_RINGS`)

Five nested wireframe rings (`r = 0.76, 0.66, 0.56, 0.42, 0.25`) with independent slow counter-rotations enclosing a faceted octahedral seed (`r = 0.06`), a subtle icosahedral wireframe halo (`r = 0.155`), and a restrained radial haze disc.

## 2. Motion Variations (`config/motion.ts`)

All three variations drive the shared orbital engine through configuration parameters:

| Parameter | Variation A — Elegant Orbit | Variation B — Living Intelligence | Variation C — Cinematic Orbit |
| :--- | :---: | :---: | :---: |
| Speed multiplier | `0.72` | `1.00` | `0.92` |
| Assembly breathing | `0.000` | `0.016` | `0.010` |
| Pointer parallax | `0.34` | `0.56` | `0.64` |
| Pointer tilt (rad) | `0.045` | `0.115` | `0.080` |
| Core rotation mult | `0.65` | `1.15` | `0.95` |
| Core evolution amp | `0.000` | `0.075` | `0.030` |
| Inter-node signals | Disabled | Enabled (`5` geodesic arcs) | Disabled |
| Cinematic formation | Disabled | Disabled | Enabled (`2.15s` GSAP timeline) |
| Focus camera duration | `1.05s` (`power3.inOut`) | `0.95s` (`power3.inOut`) | `1.35s` (`expo.inOut`) |
| Reset camera duration | `0.95s` (`power3.inOut`) | `0.90s` (`power3.inOut`) | `1.20s` (`expo.inOut`) |
| Focus camera distance | `2.85 u` | `2.75 u` | `2.45 u` |
| Hover slowdown factor | `0.12` | `0.08` | `0.10` |
| Dimmed orbit opacity | `0.34` | `0.30` | `0.24` |

## 3. Interaction States

1. **Default:** Continuous slow orbital travel; all six desktop labels visible at calm opacity (`0.80`) radiating outward from center, flipping inward automatically within `165px` of viewport edges.
2. **Hover (3D node or nav button):** Target node smoothly damps to `8–12%` angular speed; matching orbit illuminates (`highlightIntensity: 1.5–1.55`); node scales to `1.26x`; category label reveals; unrelated orbits and labels gently dim.
3. **Selected / Focus:** Target node damps to `3%` speed; GSAP smoothly glides camera and `OrbitControls.target` to frame the focused node in the left/top viewport beside `DestinationPreview`; duplicate 2D node label hides cleanly while preview dialog is open.
4. **Return / Reset (`Esc`, `R`, `0`, `Return to orbit`, `Reset view`, or Central Core click):** GSAP returns camera to canonical framing and target `(0, 0, 0)`, closes preview, and smoothly restores nominal angular speeds and visual hierarchy.

## 4. Easing & Duration Conventions

- **Camera focus / return:** `power3.inOut` (`0.9–1.05s`) in Elegant & Living; `expo.inOut` (`1.2–1.35s`) in Cinematic.
- **Cinematic intro formation:** Core unfold `0.72s` (`power3.out`) → staggered orbit draw-in `1.05s` (`power2.inOut`, `+0.11s` stagger) → node materialization `0.55s` (`back.out(1.4)`) + elevated camera arrival `2.15s` (`expo.out`).
- **Interface drawer:** `0.48s` (`power3.out`), GPU-composited `transform` + `autoAlpha` only.
- **Continuous shader & velocity damping:** Frame-rate-independent exponential smoothing (`1 - Math.exp(-dt * k)`).

## 5. Responsive & Reduced-Motion Behavior

- **Desktop (`>= 1100px`):** Camera `[0, 0.08, 10.4]`, FOV `40°`, DPR `[1, 2]`, `168` tubular segments, right-side preview drawer with `+0.92` X focus offset.
- **Tablet (`768px–1099px`):** Camera `[0, 0.1, 12.6]`, FOV `42°`, DPR `[1, 1.75]`, `144` segments, edge-aware inward label flipping.
- **Mobile (`< 768px`):** Camera `[0, 0.12, 16.4]` (portrait), FOV `44°`, DPR `[1, 1.5]`, `112` segments, floating 3D labels hidden by default (only shown on active hover), 3×2 touch destination grid at bottom, bottom-sheet destination preview (`max-height: 54dvh`).
- **Reduced Motion (`prefers-reduced-motion: reduce` or in-lab toggle):** Angular orbital speeds drop to `0`, pointer tilt/parallax and core rotation pause, Variation C skips draw-in animation, signal pulses hide, camera focus transitions snap cleanly (`0.01s`), and CSS transitions disable.
