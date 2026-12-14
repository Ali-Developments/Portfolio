# AGENTS.md — Ali Mostafa Creative Portfolio

Concise operational guidelines for agents collaborating on this repository (**Google Antigravity**, **Codex**, **ChatGPT via Graphify**).

## 1. Project Purpose

Build a distinctive, generative-art-grade personal portfolio for **Ali Mostafa** centered on the concept *"Intelligence in Motion — Everything is Connected."*

- **Phase 1 (Merged):** Interactive Three.js orbital Motion Lab at `/motion-lab` comparing three motion variations (`Elegant Orbit`, `Living Intelligence`, `Cinematic Orbit`) with six navigable destinations.
- **Phase 2 (Merged):** Single-screen orbital-only homepage (`/`), dedicated editorial destinations (`/work/*`, `/about`, `/expertise`, `/contact`, `/resume`), exclusive `PetroNarm AI` public branding, and lazy-loaded local HTML5 demo video modals.
- **Phase 3 final integration** on `review/phase-3-final-integration` verifies Carbon's controls and mobile motion accessibility. Follow [the public release handoff](docs/HANDOFF.md). Use synthetic test providers. Never edit the generated corpus directly or approve records on Ali’s behalf. Run the npm build script to regenerate it. Production release remains gated by the readiness checklist.

## 2. Hard Constraints

- **Never invent** professional experience, credentials, metrics, publications, or project achievements.
- **Never commit** private personal files (`Qoder_Portfolio_Starter_Kit/`, `repos.json`, `WhatsApp Image*`, `knowledge/private/`, PDFs, local MCP configs, `.env.local`, secrets, or temporary screenshots).
- **Ask Ali security boundary:** Never expose provider keys via `NEXT_PUBLIC_`, never connect the browser directly to an LLM provider, never include `RESTRICTED` or `SECRET` materials in `knowledge/public/`, and never activate production retrieval until Ali approves the public knowledge base and Codex implements/audits `POST /api/ask-ali`.
- **Never deploy** publicly without explicit user instruction.
- **Never force-push** or overwrite unrelated Git history.
- **Do not install** additional agent skills, plugins, or unnecessary npm dependencies without approval.
- **Do not use** static images or video as substitutes for procedural Three.js geometry.

## 3. Design Direction & Quality Standards

- Provisional tokens live in `app/globals.css` and `config/orbital.ts` (`#08080C` void, `#A89BE8` primary orbital lavender, `#665B9B` secondary violet, `#F0EFF5` / `#9693A5` typography).
- Avoid generic AI aesthetics: excessive neon, cyberpunk HUD clutter, heavy post-processing bloom, generic SaaS card grids, or decorative middle-dot eyebrows.
- Maintain generous negative space and crisp mathematical hierarchy across desktop (`1920×1080`, `1440×900`), tablet (`768×1024`), and mobile (`390×844`).
- Preserve full accessibility: semantic HTML, conventional `AccessibleNavBar`, keyboard shortcuts (`1–6`, `Esc`, `R`/`0`), visible `:focus-visible` states, `prefers-reduced-motion`, and `WebGLFallback`.

## 4. Architectural Boundaries

- `config/` — Declarative parameters only (`destinations.ts`, `orbital.ts`, `motion.ts`). No Three.js runtime objects.
- `lib/` — Pure math and browser capability utilities (`orbital-math.ts`, `webgl.ts`). No React state.
- `components/orbital/` — R3F scene graph, shaders, zero-allocation `useFrame` loops, GSAP camera orchestration.
- `components/navigation/` & `components/ui/` — Accessible DOM chrome, variation switcher, destination preview, SVG fallback.
- **Animation separation:** R3F `useFrame` owns continuous orbital simulation; GSAP owns discrete timelines, camera transitions, and drawer entrances. Never let `OrbitControls` and GSAP tween the camera concurrently.
- **Zero-allocation loop rule:** Never allocate `THREE.Vector3`, `THREE.Quaternion`, geometries, or materials inside `useFrame`, and avoid calling React `setState` on every frame. Always dispose GPU resources and revert GSAP contexts on unmount.

## 5. Relevant Workspace Skills

- `.agents/skills/frontend-design/SKILL.md`
- `.agents/skills/threejs/SKILL.md`
- `.agents/skills/gsap-web/SKILL.md`
- Global `chrome-devtools` MCP server + plugin skills

## 6. Testing & Verification Standards

- Never claim tests or performance targets passed without running them.
- Every UI/3D change must pass `npm run typecheck`, `npm run build`, and real browser verification (console error inspection, visual screenshots, interaction checks, responsive viewport verification, reduced-motion check).

## 7. Git & Collaboration Workflow

- Keep `main` stable; perform feature work on dedicated branches (currently `feature/phase-3-intelligent-portfolio`).
- Keep `README.md` synchronized with actual code (Graphify Free plan indexes `README.md`).
- Update `docs/HANDOFF.md` and `docs/DECISIONS.md` before handing off between Antigravity and Codex.
- Never assume another coding agent is running concurrently; always inspect `git status` and `docs/HANDOFF.md` before starting work.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
