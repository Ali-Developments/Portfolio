# Asset Manifest — Phase 2 Revised Portfolio

All public portfolio imagery consists exclusively of the two genuine official clickable project demo thumbnails. Unreferenced gallery screenshots from the earlier technical-documentation checkpoint remain preserved in Git history (`ccb82bd`) and were pruned from `public/` to keep the active portfolio lean.

## 1. Active Local Image Assets (`public/images/projects/`)

| Local Path | Project | Origin / Provenance | Usage |
| :--- | :--- | :--- | :--- |
| `public/images/projects/devsim/demo-thumbnail.jpg` | DevSim AI | Authorized frame retrieved from official Google Drive demo (`12GMMNre1SPadZqyz4x2iAThTlSGAyhfJ`, HTTP 200) | Full-image clickable demo link on `/work/devsim-ai` (light vignette, single centered play control) |
| `public/images/projects/studentops/demo-thumbnail.png` | StudentOps AI | Official `docs/assets/demo-thumbnail.png` from `ZiadMD/StudentOps-AI-AWS` (PR #98 `feat/rbac-consistency-and-readme`) | Full-image clickable demo link on `/work/studentops-ai` (light vignette, single centered play control) |

*(PetroNarm AI / PW-ADAPT has no web UI screenshots yet; presented cleanly as concise editorial prose with zero fabricated mockups.)*

## 2. Optimized Native HTML5 Demo Videos (`public/videos/`)

Both project demos were transcoded with FFmpeg 8.1.1 (H.264 High L4.1, standard `yuv420p` TV range, 30 fps, stereo AAC 48 kHz, `+faststart` progressive streaming) and are served via relative URLs inside the strictly lazy-loaded `VideoDemoModal` (zero video bytes requested until the visitor clicks the thumbnail or `Watch Demo`):

| Relative Web Path | Project | Original File (Gitignored) | Original Size & Spec | Optimized Size & Spec | Reduction |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/videos/devsim-ai.mp4` | **DevSim AI** | `devsim-demo.mp4` | `26.00 MB`, 1920×1080, 60 fps, `yuv420p`, AAC 191 kbps, 3m 41.7s | **`19.03 MB`**, 1920×1080, 30 fps, `yuv420p`, AAC 112 kbps, 3m 41.7s, `+faststart` | `-26.8%` |
| `/videos/studentops-ai.mp4` | **StudentOps AI** | `StudentOps_AI_LinkedIn_Final.mp4` | `15.77 MB`, 1920×1080, 30 fps, `yuvj420p` (full range), AAC 146 kbps, 55.0s | **`6.99 MB`**, 1920×1080, 30 fps, `yuv420p` (TV range), AAC ~85 kbps, 55.0s, `+faststart` | `-55.7%` |

- **Combined Video Weight:** `26.02 MB` across two files (each `< 20 MB`, safely under GitHub's 50 MB warning / 100 MB hard limit, Cloudflare Pages' 25 MB single-asset limit, and Vercel's 100 MB static limit).
- **Future Scaling Path:** If more demo videos are added or high public egress occurs, migrate the MP4 files to **Cloudflare R2** (free tier: 10 GB storage, \$0 egress) by changing only `localVideoSrc` in `config/case-studies.ts`—keeping `VideoDemoModal` unchanged.

## 3. Official Google Drive Fallback Mirrors

| Project | URL | Verified Status |
| :--- | :--- | :--- |
| **DevSim AI** | `https://drive.google.com/file/d/12GMMNre1SPadZqyz4x2iAThTlSGAyhfJ/view?usp=sharing` | HTTP 200 anonymously (linked as `Drive Mirror` inside `VideoDemoModal`) |
| **StudentOps AI** | `https://drive.google.com/file/d/1NhXFKyRaMPGO0wUmUAmx6WtUJDjVK5E4/view?usp=sharing` | HTTP 200 anonymously (linked as `Drive Mirror` inside `VideoDemoModal`) |

## 4. Private & Excluded Assets (Never Committed)

- `devsim-demo.mp4` and `StudentOps_AI_LinkedIn_Final.mp4` — raw unoptimized originals in workspace root remain excluded via `*.mp4` in `.gitignore` (only `/public/videos/devsim-ai.mp4` and `/public/videos/studentops-ai.mp4` are allowlisted).
- `Ali_Mostafa_CV.pdf` — withheld from `public/` and `.gitignore`-excluded (contains personal phone number); replaced by privacy-safe `/resume` with `@media print` Save-as-PDF.
- `.agents/skills/{devsim-portfolio,studentops-ai-portfolio,ali-personal-branding}/`, root loose skill files (`DevSim AI_SKILL.md`, `StudentOps_AI_SKILL.md`, `SKILL.md`), `Qoder_Portfolio_Starter_Kit/`, `repos.json` — excluded in `.gitignore`.
