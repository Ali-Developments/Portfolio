# Phase 2 engineering handoff

Local `review/phase-2-engineering` branches from `feature/phase-2-portfolio-experience` at `338ce44e451550a845649b0d38964665175d1229`. The source branch is preserved. Await owner review before push, merge or deployment.

Read [the engineering report](PHASE-2-ENGINEERING-REVIEW.md) for measurements, evidence and release gates. Graphify still describes Phase 1 main.

- Preserve the single-screen hybrid home, six dedicated routes, simplified editorial pages, exclusive PetroNarm AI naming and local thumbnail-only playback. Keep private files, repository links and external demos out of the public experience.
- Route configuration lives in config/destinations.ts. The homepage manages timed selection and history cleanup. The Index uses the same shortcut values. The lab remains directly accessible and unlisted.
- ProjectEditorialBody renders server-side. ClickableDemoThumbnail owns the player mount. VideoDemoModal manages native dialog focus, GSAP and media teardown. Keep both public MP4 paths stable.
- Passed 11 unit tests, typecheck, diagnostic lint, production build and both Chrome suites. Run commands in README. Throttled timing varied. Prioritize physical mobile, assistive technology, media accessibility, CDN verification and longer GPU/heap checks before release.
