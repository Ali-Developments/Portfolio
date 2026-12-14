# Canalix Live Validation Complete — Awaiting Owner Decision on Primary ZDR Model

- **Branch:** `feature/canalix-production-activation` (from `origin/main` `04b3f99f0ad891ca5eabee602fdf01d3db6bc359`)
- **Preserved Work:** Earlier dirty files from `feature/phase-3-guard-policy-refinement` remain in `stash@{0}`.
- **Live Feature Flag:** `CANALIX_LIVE_ENABLED=false` (remains disabled).

## Summary of Authorized Live Evaluation (`8 / 18` attempts used; `28 / 36` remaining; `$0` spent)
1. **Stage 1 — Output Guard (`openai/gpt-oss-safeguard-20b`, `768` tok, `json_schema`):** **6/6 PASS** (`100%` exact `{"verdict":"ALLOW"|"DENY"}` compliance, `0` truncations, `0` unsafe approvals, max `597` completion tokens).
2. **Stage 2 — Integrated Workflow:** Input guard returned `ALLOW` (`99` tok, `438 ms`), then OpenRouter `google/gemma-4-31b-it:free` returned **HTTP `404`** because its sole upstream host (Google AI Studio free tier) does not meet OpenRouter's Zero Data Retention (ZDR) account policy. Gateway failed closed (`503 PROVIDER_UNAVAILABLE`) and evaluation stopped cleanly after 2 calls.

See [CANALIX-PRODUCTION-ACTIVATION-REPORT.md](CANALIX-PRODUCTION-ACTIVATION-REPORT.md) for full tables, duplicate-key parser verification, Vercel WAF Hobby limits, global resource-control strategy, and `.env.local` `OPENROUTER_API_KEY` typo notice.

Next step: Ali decides whether to authorize testing ZDR-compliant Groq `qwen/qwen3.8-27b` for Stage 2 integrated conversations (`<= 12` of the `28` remaining attempts) before pushing, merging, or activating production.
