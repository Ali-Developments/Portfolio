# Asset Manifest — Phase 2 Revised Portfolio

All public portfolio imagery consists exclusively of the two genuine official clickable project demo thumbnails. Unreferenced gallery screenshots from the earlier technical-documentation checkpoint remain preserved in Git history (`ccb82bd`) and were pruned from `public/` to keep the active portfolio lean.

## 1. Active Local Image Assets (`public/images/projects/`)

| Local Path | Project | Origin / Provenance | Usage |
| :--- | :--- | :--- | :--- |
| `public/images/projects/devsim/demo-thumbnail.jpg` | DevSim AI | Authorized frame retrieved from official Google Drive demo (`12GMMNre1SPadZqyz4x2iAThTlSGAyhfJ`, HTTP 200) | Full-image clickable demo link on `/work/devsim-ai` (light vignette, single centered play control) |
| `public/images/projects/studentops/demo-thumbnail.png` | StudentOps AI | Official `docs/assets/demo-thumbnail.png` from `ZiadMD/StudentOps-AI-AWS` (PR #98 `feat/rbac-consistency-and-readme`) | Full-image clickable demo link on `/work/studentops-ai` (light vignette, single centered play control) |

*(PetroNarm AI / PW-ADAPT has no web UI screenshots yet; presented cleanly as concise editorial prose with zero fabricated mockups.)*

## 2. Official Video Demo Links

| Project | URL | Verified Status |
| :--- | :--- | :--- |
| **DevSim AI** | `https://drive.google.com/file/d/12GMMNre1SPadZqyz4x2iAThTlSGAyhfJ/view?usp=sharing` | HTTP 200 anonymously (`WhatsApp Video 2026-12-10 at 9.41.39 PM.mp4 - Google Drive`) |
| **StudentOps AI** | `https://drive.google.com/file/d/1NhXFKyRaMPGO0wUmUAmx6WtUJDjVK5E4/view?usp=sharing` | HTTP 200 anonymously (`StudentOps_AI_LinkedIn_Final.mp4 - Google Drive`) |

## 3. Private & Excluded Assets (Never Committed)

- `Ali_Mostafa_CV.pdf` — withheld from `public/` and `.gitignore`-excluded (contains personal phone number); replaced by privacy-safe `/resume` with `@media print` Save-as-PDF.
- `.agents/skills/{devsim-portfolio,studentops-ai-portfolio,ali-personal-branding}/`, root loose skill files (`DevSim AI_SKILL.md`, `StudentOps_AI_SKILL.md`, `SKILL.md`), `Qoder_Portfolio_Starter_Kit/`, `repos.json` — excluded in `.gitignore`.
