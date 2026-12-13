# Asset Manifest — Phase 2 Portfolio

All portfolio imagery consists exclusively of genuine application screenshots, official product demo frames, or programmatic SVG architectural diagrams. Zero AI-generated fake application mockups were created.

## 1. Local Image Assets (`public/images/projects/`)

| Local Path | Project | Origin / Provenance | Usage | Privacy Review |
| :--- | :--- | :--- | :--- | :--- |
| `public/images/projects/devsim/demo-thumbnail.jpg` | DevSim AI | Authorized thumbnail frame retrieved directly from official Google Drive demo (`12GMMNre1SPadZqyz4x2iAThTlSGAyhfJ`, HTTP 200) | Mandatory clickable demo thumbnail (`/` & `/work/devsim-ai`) | Verified clean (product landing screen only) |
| `public/images/projects/devsim/task-details.png` | DevSim AI | `Ali-Developments/DevSim-AI` (`main`, `docs/screenshots/task-details.png`) | DevSim AI case study gallery | Verified clean (open-source TinyDB scenario) |
| `public/images/projects/devsim/voice-meeting.png` | DevSim AI | `Ali-Developments/DevSim-AI` (`main`, `docs/screenshots/voice-meeting.png`) | DevSim AI case study gallery | Verified clean (synthetic room ID, no credentials) |
| `public/images/projects/devsim/review-pipeline.png` | DevSim AI | `Ali-Developments/DevSim-AI` (`main`, `docs/screenshots/review-pipeline.png`) | DevSim AI case study gallery | Verified clean (TinyDB review attempt) |
| `public/images/projects/devsim/developer-performance.png` | DevSim AI | `Ali-Developments/DevSim-AI` (`main`, `docs/screenshots/developer-performance.png`) | DevSim AI case study gallery | Verified clean (evaluation rubric telemetry) |
| `public/images/projects/studentops/demo-thumbnail.png` | StudentOps AI | `ZiadMD/StudentOps-AI-AWS` (PR #98 `feat/rbac-consistency-and-readme`, `docs/assets/demo-thumbnail.png`) | Mandatory clickable demo thumbnail (`/` & `/work/studentops-ai`) | Verified clean (clean assistant prompt screen) |
| `public/images/projects/studentops/02-dashboard.png` | StudentOps AI | `ZiadMD/StudentOps-AI-AWS` (`feat/rbac-consistency-and-readme`, `docs/assets/02-dashboard.png`) | StudentOps AI case study gallery | Verified clean (demo workspace data) |
| `public/images/projects/studentops/03-operations-assistant.png` | StudentOps AI | `ZiadMD/StudentOps-AI-AWS` (`feat/rbac-consistency-and-readme`, `docs/assets/03-operations-assistant.png`) | StudentOps AI case study gallery | Verified synthetic placeholder phone `+201055551234` & demo attendee |
| `public/images/projects/studentops/04-hitl-confirmation.png` | StudentOps AI | `ZiadMD/StudentOps-AI-AWS` (`feat/rbac-consistency-and-readme`, `docs/assets/04-hitl-confirmation.png`) | StudentOps AI case study gallery | Verified synthetic placeholder phone `+201055551234` & demo payload |
| `public/images/projects/studentops/05-evaluations-scoreboard.png` | StudentOps AI | `ZiadMD/StudentOps-AI-AWS` (`feat/rbac-consistency-and-readme`, `docs/assets/05-evaluations-scoreboard.png`) | StudentOps AI case study gallery | Verified clean (demo scoreboard) |
| `public/images/projects/studentops/07-executive-reports.png` | StudentOps AI | `ZiadMD/StudentOps-AI-AWS` (`feat/rbac-consistency-and-readme`, `docs/assets/07-executive-reports.png`) | StudentOps AI case study gallery | Verified clean (demo reports) |

*(Only referenced genuine images are retained in `public/images/projects/`; unused extra screenshots were removed before commit.)*

## 2. Official Video Demo Links Verification

| Project | URL | Anonymous HTTP Check | Status |
| :--- | :--- | :--- | :--- |
| **DevSim AI** | `https://drive.google.com/file/d/12GMMNre1SPadZqyz4x2iAThTlSGAyhfJ/view?usp=sharing` | HTTP 200; document title resolved publicly (`WhatsApp Video 2026-12-10 at 9.41.39 PM.mp4 - Google Drive`); Drive thumbnail endpoint returned HTTP 200 image/jpeg (`99,534 bytes`) anonymously. | **Publicly reachable** (verify incognito playback in a real browser if Drive quota limits ever apply) |
| **StudentOps AI** | `https://drive.google.com/file/d/1NhXFKyRaMPGO0wUmUAmx6WtUJDjVK5E4/view?usp=sharing` | HTTP 200; document title resolved publicly (`StudentOps_AI_LinkedIn_Final.mp4 - Google Drive`). | **Publicly reachable** (verify incognito playback if Drive sharing changes) |

## 3. Private & Excluded Assets (Never Committed)

- `Ali_Mostafa_CV.pdf` — withheld from `public/` and `.gitignore`-excluded because it contains a personal phone number. Replaced publicly by privacy-safe `/resume` with clean `@media print` Save-as-PDF support until user approves raw PDF publication.
- `.agents/skills/devsim-portfolio/`, `.agents/skills/studentops-ai-portfolio/`, `.agents/skills/ali-personal-branding/`, root loose skill files (`DevSim AI_SKILL.md`, `StudentOps_AI_SKILL.md`, `SKILL.md`), `Qoder_Portfolio_Starter_Kit/`, `repos.json` — all excluded in `.gitignore`.
