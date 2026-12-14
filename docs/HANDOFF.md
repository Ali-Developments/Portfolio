# Phase 2 Engineering Handoff — Antigravity → Codex (Creative Direction Revision)

## Current Phase
**Phase 2 Revised — Orbital-Only Single-Screen Homepage & Concise Editorial Destinations Implemented Locally on `feature/phase-2-portfolio-experience` (Awaiting User Visual Approval Before Codex Review — Not Pushed or Merged)**

## Summary of Revision (Preserving Earlier Checkpoint `ccb82bd` in Git History)
- **Orbital-Only Homepage (`/`):** Removed all scrolling sections underneath the hero (`SelectedWorkSection`, `PortfolioSections`, `ScrollRevealOrchestrator`, `SiteHeader`, `ArchitectureDiagrams`). `/` is now a pure single-screen (`100dvh`, zoom-accessible `< 540px` height) interactive 3D Hybrid Orbital navigation experience with whisper-quiet identity typography, unobtrusive top-right `Resume` + `Index` popover, bottom-left concept cue, and `Reset view`.
- **Dedicated Orbital Destination Routes:** Every orbital node smoothly illuminates its orbit, glides the camera inward, cross-fades cleanly through an obsidian veil (`orbital-route-veil`), and navigates directly to its dedicated route:
  - `DevSim AI` → `/work/devsim-ai`
  - `StudentOps AI` → `/work/studentops-ai`
  - `PetroNarm AI` → `/work/petronarm-ai`
  - `About Me` → `/about` (narrative, principles, experience/education, knowledge sharing & awards)
  - `Technical Expertise` → `/expertise` (core domains, research direction & training)
  - `Contact` → `/contact` (direct channels + View/Download Resume, zero personal phone number)
  - Secondary: `/resume` (privacy-safe web & print-to-PDF resume), `/motion-lab` (preserved Phase 1 dev lab)
- **Unified `DestinationShell`:** Minimal sticky top bar with consistent `← Back to Orbit` control and `Index` popover + subtle GSAP entrance (`gsap.context()` cleanup, honors `prefers-reduced-motion`). Returning to `/` preserves session state so the full cinematic formation intro does not replay unnecessarily.
- **Simplified Editorial Project Pages (`/work/[slug]`):** Removed screenshot galleries, SVG architecture diagrams, long breakdowns, benchmark tables, large status tables, standalone `Watch Demo` buttons, Google Drive Mirror redirects, and private GitHub repository buttons (with empty `.action-row` containers removed cleanly; personal GitHub profile link remains on `/contact` and `/resume`). Retained title, short subtitle, one large lightly framed clickable demo thumbnail (single centered play control, minimal vignette), concise overview, individual contribution, 5–6 key technologies, and brief status/team credit.
- **Exclusive `PetroNarm AI` Public Branding:** Removed all public-facing `PW-ADAPT` / `(PW-ADAPT)` text from project pages, page metadata, root layout keywords, next-project links, `/resume`, and orbital labels while keeping internal repository provenance in documentation only.
- **Native HTML5 Video Demo Modal (`VideoDemoModal.tsx` & `ProjectEditorialBody.tsx`):** Transcoded both project demos to web-ready H.264/AAC MP4s (`+faststart`, `yuv420p`, 30 fps) at `public/videos/devsim-ai.mp4` (`19.03 MB`, `-26.8%`) and `public/videos/studentops-ai.mp4` (`6.99 MB`, `-55.7%`). Clicking the 16:9 project thumbnail opens the accessible modal (`role="dialog"`, single `Close` button, Escape/backdrop close, focus restoration, zero external video redirects) that strictly lazy-loads `/videos/*.mp4` (`0` `<video>` elements and `0` `.mp4` network requests prior to click). Verified live in desktop (`1440×900`) and mobile (`390×844` touch) Chrome for playback, audio decode, seeking, `playsInline`, fullscreen API support, layout fit, and zero console errors. Raw root `.mp4` originals remain gitignored.
- **Preserved Engineering Foundations:** Phase 1 Codex improvements (`OrbitalCanvas` WebGL2 check & context loss/recovery, single-timeline `CameraRig`, frame-priority sync, `VARIATION_LIST`, shortcut opt-out toggle) and all 8 `tests/orbital.test.mjs` unit tests remain 100% intact.

## Recommended Codex Review Focus (After User Visual Approval)
1. Benchmark the single-screen Hybrid Orbital homepage (`/`) under 4× CPU throttling and verify GPU resource disposal across repeated `/` ↔ `/work/*` navigations.
2. Audit focus management and keyboard navigation inside `DestinationIndexMenu`, `.orbital-touch-rail`, and `DestinationShell` across desktop, mobile, and 200%+ browser zoom.
3. Add automated tests for `ORBIT_ROUTES` / `DESTINATION_ROUTES` alignment, link/privacy guards (no phone leakage), and `PRODUCTION_HYBRID_VARIATION`.
4. Confirm raw CV PDF publication policy and public visibility of `DevSim-AI`, `StudentOps-AI-AWS`, and `PW-ADAPT` before launch.
