# Release decisions

Preserve the approved visual direction and functionality. Consolidate reviewed Phase 3 implementation into one commit based on remote main, preserving checkpoint branches locally.

Keep inference behind a server-only default-off switch and preserve mandatory guards. Build and CI require no production keys.

Publish approved public knowledge and public operational documentation. Internal evaluation reports remain local. Prepare native Vercel integration using main for production and other branches for previews, subject to deployment approval.

## DEC-022 — Separate Bounded Guard Budgets, Structured Verdict Contract & Privacy-Safe Diagnostics

- **Separate Guard Budgets (`lib/canalix/providers.ts`):** Replaced the hardcoded `12`-token guard ceiling (which truncated reasoning models) with bounded environment budgets: `CANALIX_GUARD_INPUT_MAX_TOKENS=512` (`64..1024`) and `CANALIX_GUARD_OUTPUT_MAX_TOKENS=768` (`64..1536`).
- **Structured Verdict Contract (`guardResponseFormat`, `parseGuardVerdict`):** Request `response_format` JSON Schema `{ verdict: "ALLOW" | "DENY" }` (`strict: false` for `openai/gpt-oss-safeguard-20b` per Groq docs; `strict: true` for `openai/gpt-oss-20b` and `qwen/qwen3.8-27b`) and parse strictly (exact bare token or single-key plain JSON object only; truncated or extra-key responses fail closed).
- **Privacy-Safe Metadata Diagnostics (`lib/canalix/telemetry.ts`):** Added opt-in `CANALIX_DIAGNOSTICS=metadata` (default `off`) logging only event type, model, outcome, reason code, HTTP status, finish reason, token counts, and latency—never prompts, evidence, answers, reasoning, keys, or IPs. See [CANALIX-PRODUCTION-ACTIVATION-REPORT.md](CANALIX-PRODUCTION-ACTIVATION-REPORT.md).
