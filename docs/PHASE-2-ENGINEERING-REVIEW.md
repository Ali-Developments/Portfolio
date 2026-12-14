# Phase 2 engineering review

14 December 2026 · Local branch `review/phase-2-engineering` · Source `338ce44e451550a845649b0d38964665175d1229`

**Recommendation:** Approve the engineering changes for integration review. Hold public release for the device, media and hosting checks below. No push, merge or deployment occurred.

Graphify resolved OrbitalCanvas against Phase 1 main at `1ea9d2c35dbf65a21f6e2f684327b47f0430b8dd` (228 nodes, 436 edges). The Phase 2 route and media audit used the local tree. The orbital components matched Phase 1 main.

## Findings and fixes

| Priority | Evidence | Resolution |
| --- | --- | --- |
| High | The video overlay declared dialog semantics without isolating background controls. Closing only paused the player. | Native showModal, accessible title, focus return, explicit pause, src removal, load, scroll restoration and GSAP revert. Announce buffering, blocked autoplay and failure. |
| High | Index numbered rows by position, so four displayed numbers opened different destinations. | Derive href, name and shortcut from the destination record. Preserve the approved Index order. |
| Medium | Timers could leave the veil active after reselection or history traversal. Auto motion had no local pause on the homepage. | Reset the veil on replacement, cancel pending timers on history and persisted page restoration, ignore repeated keys, provide a keyboard pause control, and guard against intro replay. Short viewports get a scrollable Index. |
| Medium | Every route was prefetched immediately. Project client components received whole case study records. | Prefetch the selected route during the camera glide. Render editorial content on the server. Only the thumbnail and player require interactive media state. |
| Medium | Project shares inherited homepage Open Graph fields. Lab was advertised in production navigation. | Scope homepage metadata to the home route, provide project-specific social fields, reject unknown project keys, remove the lab link and mark the direct route noindex/nofollow. |
| Low | Default static video caching and response headers lacked explicit policy. | Set one-hour public freshness with revalidation, nosniff, strict-origin-when-cross-origin and limited CSP directives for framing, objects and base URLs. Disable the framework signature. |

Preserved all six routes, single-screen hybrid formation, typography, colors, native controls, thumbnail-only activation and simplified project copy. The public allowlist covers two thumbnails and two MP4s. Regression checks scan page HTML for legacy branding, repository URLs, Drive URLs, phone patterns and PDF references. This does not review every video frame, spoken word or historical Git object. Keep the repository private pending a separate provenance review. Demo assets are public once hosted, regardless of native download controls.

## Verification

Node 24.18, Next 16.5.1, Chrome 158, Windows. Reproduce with `npm test` (11 passing), `npm run typecheck`, `npm run lint` (TypeScript diagnostics), `npm run build` (12/12 static generation), then the following commands using existing Chrome and Python Playwright.

- `python -B tests/browser.py --portfolio` passed. Screenshots at 1920×1080, 1440×900, 768×1024 and 390×844. Checked Index numbering and Escape, motion pause/resume, interrupted navigation, back/forward, all six keyboard routes under reduced motion, context loss/restoration, HTML privacy and metadata guards, unknown project 404 and simulated media failure. No unexpected console errors in instrumented navigation and playback runs.
- `python -B tests/browser.py` passed the retained lab smoke suite including WebGL-disabled navigation. The upstream Fiber THREE.Clock warning and Node test module detection warning remain.
- `python -B tests/browser.py --home-bench` produced the samples below. Browser scripts use loopback only. No deployment environment was tested.

### Native media

FFprobe confirmed H.264 High, 1920×1080, 30 fps, yuv420p and stereo AAC-LC at 48 kHz. Both have moov before mdat. DevSim runs 221.72 s and StudentOps 55.018 s. Their respective sizes are 19,955,494 and 7,324,969 bytes, **27,280,463 bytes combined (26.02 MiB)**.

Chrome observed zero video requests before activation on either project and in homepage samples. Both files returned 206 video/mp4 with correct Content-Range and 512-byte bodies at offsets 0 and 102400. Local video responses carried the configured cache header. Each demo completed three open/close cycles per desktop and emulated mobile context. Verified playback progress, decoded audio bytes, inline attribute, midpoint seek, actual Fullscreen API entry/exit with user activation, keyboard traversal, Escape/backdrop/button dismissal and restored focus. Separate contexts isolate fullscreen permissions. Audio decode does not verify speaker output. Chrome can retain the old currentSrc string even when the detached player is paused, src-free, NETWORK_EMPTY and HAVE_NOTHING.

Post-GC JS heap after three cycles per file ranged from 4.10 to 4.27 MB. An additional desktop DevSim stress run in reduced motion stored WeakRefs to each player, waited for playback, closed with Escape and forced GC every five cycles. At cycles 5/10/15/20, zero players remained reachable and heap was 3.97/4.05/4.07/4.08 MB. Across six distinct route returns the JS heap rose from 9.60 to 10.21 MB desktop and 9.50 to 10.27 MB mobile emulation. Route caching may contribute. These short runs cannot rule out native decoder or GPU leaks. The shared scene retains explicit disposal, paired listeners, context fallback and a single camera timeline.

## Production samples

Source → final build. Local headless Chrome, RTX 4060 Laptop GPU via ANGLE D3D11, DPR 1.5, fresh contexts, 2.6 s warmup after drawing starts and ~2.5 s requestAnimationFrame sampling. CDP CPU throttling affects CPU work only.

| Size / CPU | Mean ms | p95 ms | Main task % | LCP ms | JS heap MB |
| --- | --- | --- | --- | --- | --- |
| 1440×900 / 1× | 4.19 → 4.18 | 4.4 → 4.5 | 31.6 → 33.1 | 544 → 472 | 9.1 → 11.4 |
| 1440×900 / 4× | 5.06 → 5.10 | 8.4 → 12.4 | 71.0 → 67.1 | 752 → 672 | 10.4 → 9.9 |
| 390×844 / 1× | 4.24 → 4.18 | 4.4 → 4.4 | 22.5 → 21.6 | 100 → 80 | 12.2 → 9.2 |
| 390×844 / 4× | 4.29 → 4.74 | 4.3 → 8.4 | 55.9 → 69.7 | 268 → 160 | 10.7 → 9.2 |

Encoded JS resource bodies fell from 450,936 to 435,803 bytes (3.4%). Hybrid rendering stayed at 42 draw calls/frame. CLS stayed near 0.0062 desktop and zero mobile. Intervals over 25 ms fell from three to one on throttled desktop and stayed zero elsewhere. An intermediate build measured 4.17 ms mean at 4× mobile. The final throttled tail and mobile busy time worsened versus baseline. Repeat on hardware before claiming a frame-time gain. No field vitals, GPU timers or compositor drop counts were collected.

## Deployment decision

- **First choice for minimal build changes:** [Vercel Next.js](https://vercel.com/docs/frameworks/full-stack/nextjs). Use the repository root, locked npm install, Next preset and npm run build. Leave output detection automatic. [Vercel limits](https://vercel.com/docs/limits) list 100 MB Hobby static uploads. Both files fit, but check the full upload and [Hobby personal non-commercial eligibility](https://vercel.com/docs/plans/hobby) first. No plan purchase proposed.
- **Bandwidth alternative:** [Cloudflare Workers](https://developers.cloudflare.com/workers/platform/limits/) and [Pages](https://developers.cloudflare.com/pages/platform/limits/) cap individual static assets at 25 MiB. Both files fit separately. [Workers static requests](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) are free and unlimited when served as assets. Worker execution has separate limits. [Cloudflare's current Next.js guide](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/) recommends vinext. Validate framework compatibility, image optimization, headers and range handling before adopting it. Pages static export would need explicit export configuration, image handling and host-level headers.
- Keep /videos/*.mp4 as direct static assets. 1,000 complete views of both transfer about 27.28 GB before cache reuse. Check [Vercel CDN usage](https://vercel.com/docs/pricing/networking), transfer allowance and repeat seeks. Purge or version replaced media. No app environment variables required. Build needs Google font access or cache. No canonical production hostname was supplied.
- Before release verify HTTPS, preview indexing, cache hits, HTTP 206 and headers through the selected CDN. The CSP is intentionally partial. Keep /motion-lab available locally and exclude it from launch routing if direct public access is unwanted. Noindex does not restrict access.
- Test Safari/iOS and Android playback, fullscreen, low-power GPU behavior, throttled networks, zoom, screen readers and long sessions. Review embedded content and supply verified captions or transcripts where needed. No separate caption files were provided.
