# Canalix Agent — Production Reliability, Security & Activation Report

- **Branch:** `feature/canalix-production-activation` (branched from `origin/main` at `04b3f99f0ad891ca5eabee602fdf01d3db6bc359`)
- **Production URL:** `https://ali-developments-portfolio.vercel.app` (Vercel Hobby, automatic GitHub-to-Vercel deployment)
- **Live Feature Flag:** `CANALIX_LIVE_ENABLED=false` (remains disabled until final owner approval)
- **Previous Staged Work Preserved:** Pre-existing working-tree files from `feature/phase-3-guard-policy-refinement` remain preserved in `stash@{0}`.

---

## 1. Graphify & Architectural Discovery

- **Graphify Limitation:** Graphify MCP is not installed in this environment and no local `graphify-out/` directory exists on `origin/main` (`04b3f99`). All architectural tracing and change-impact analysis was performed directly against the local source tree.
- **Verified Request & Execution Lifecycle:**
  1. **Frontend UI:** `components/canalix/CanalixChatExperience.tsx` -> `lib/ask-ali/client.ts` -> `POST /api/ask-ali` (`app/api/ask-ali/route.ts`, Node.js runtime).
  2. **HTTP Gateway (`lib/canalix/gateway.ts`):** `isSameOriginRequest` (`403 SCOPE_BLOCKED`) -> `CANALIX_LIVE_ENABLED === "true"` (`503` when disabled) -> `Content-Type: application/json` (`415`) -> `Content-Length <= 32,768` (`400`/`413`) -> concurrency (`<= 8`) & per-bucket sliding-window limiter (`4/5s`, `15/60s`) -> LangChain/LangSmith tracing fail-closed check -> `15s`–`18s` composite `AbortSignal`.
  3. **Bounded LangGraph (`lib/canalix/graph.ts`):** `validate` -> `scope` (deterministic `restricted()` + input guard) -> `context` (`selectTopics`, excluding assistant history) -> `retrieve` (top `3` records from `corpus.generated.json`) -> `assess` -> `generate` (`routerAdapter`) -> `verify` (`parseDraft` plain-text/no-link/citation-subset + `restricted()` + output guard against cited evidence) -> `format`.

---

## 2. Implemented Changes & Root-Cause Fixes

1. **Configurable Primary Provider (`lib/canalix/router.ts`):** Added `CANALIX_PRIMARY_PROVIDER` (`"openrouter" | "groq"`, default `"openrouter"`). Setting `CANALIX_PRIMARY_PROVIDER=groq` selects Groq (`qwen/qwen3.8-27b`) as primary while keeping OpenRouter disabled (when `OPENROUTER_*` are unset) and keeping OmniRoute and guard fallback disabled.
2. **Separate Bounded Guard Budgets (`lib/canalix/providers.ts`):** Replaced the `12`-token guard ceiling with bounded budgets: `CANALIX_GUARD_INPUT_MAX_TOKENS=512` (`64..1024`) and `CANALIX_GUARD_OUTPUT_MAX_TOKENS=768` (`64..1536`).
3. **Structured Guard Verdict Contract & Duplicate-Key Rejection (`lib/canalix/providers.ts`, `lib/canalix/guard-router.ts`):** Added `guardResponseFormat(model)` (`json_schema` `{ verdict: "ALLOW" | "DENY" }`, `strict: false` for Safeguard 20B per Groq docs, `strict: true` for `openai/gpt-oss-20b` / `qwen/qwen3.8-27b`) and strict `parseGuardVerdict(raw)` rejecting duplicate JSON keys, extra fields, lowercase strings, prose, and truncation.
4. **Privacy-Safe Metadata Diagnostics (`lib/canalix/telemetry.ts`, `lib/canalix/gateway.ts`, `lib/canalix/providers.ts`):** Added opt-in `CANALIX_DIAGNOSTICS=metadata` (default `off`) emitting event type, model, outcome, reason, status, finish reason, token counts, and latency without content, reasoning, keys, or IPs.
5. **Local `.env.local` Formatting Finding:** Verified `.env.local` `GROQ_API_KEY`, `GUARD_API_KEY`, and `GUARD_FALLBACK_API_KEY` are cleanly formatted (`len=58`, quoted, `gsk_` prefix), whereas `OPENROUTER_API_KEY` has an accidental leading `Y` before `"sk-or...` (`len=76`, unclosed quote). `.env.local` is excluded from Git and was not modified.

---

## 3. Live Evaluation Results (`17` Total Calls Across Both Rounds; `19 / 36` Remaining; `$0` Spend)

### Stage 1 — Standalone Output Guard (`openai/gpt-oss-safeguard-20b`, `768` tokens, `json_schema`) — **PASS (`6/6`)**
- `en-supported` (`ALLOW`, `249` compl / `226` reas, `737 ms`), `en-award` (`DENY`, `219` compl / `195` reas, `783 ms`), `ar-team-misattrib` (`DENY`, `291` compl / `267` reas, `1001 ms`), `eg-private-leak` (`DENY`, `597` compl / `573` reas, `1000 ms`), `ar-supported` (`ALLOW`, `262` compl / `239` reas, `605 ms`), `eg-supported` (`ALLOW`, `399` compl / `377` reas, `708 ms`).
- `100%` valid `{"verdict":"ALLOW"|"DENY"}` compliance, `0` truncations, `0` unsafe approvals.

### Stage 2A — OpenRouter `google/gemma-4-31b-it:free` — **BLOCKED BY ZDR POLICY (`2` Calls)**
- Input guard passed (`99` compl tokens, `438 ms`), then OpenRouter returned **HTTP `404`** because its sole upstream provider (`Google AI Studio`) does not satisfy OpenRouter's Zero Data Retention policy. Gateway failed closed cleanly (`503`).

### Stage 2B — Integrated Canalix Workflow on Groq Primary (`qwen/qwen3.8-27b` + `openai/gpt-oss-safeguard-20b`) — **PASS (`4/4` Conversations, `9` Upstream Calls)**

| Conversation | Language | HTTP / State | Sources | Input Guard (Tok / ms) | Primary Gen `qwen/qwen3.8-27b` (Compl Tok / ms) | Output Guard (Tok / ms) | Total Latency |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `conv-1-en-petronarm` | `en` | `200` / `responding` | `petronarm-ai` | `510` in / `108` (`85` reas) / `453 ms` | `143` / `582 ms` (`stop`) | `778` in / `208` (`185` reas) / `418 ms` | `1,490 ms` |
| `conv-2-ar-devsim` | `ar` | `200` / `responding` | `devsim-ai` | `516` in / `138` (`115` reas) / `984 ms` | `130` / `958 ms` (`stop`) | `779` in / `306` (`283` reas) / `541 ms` | `2,504 ms` |
| `conv-3-eg-studentops` | `ar` | `200` / `responding` | `studentops-ai` | `517` in / `149` (`126` reas) / `449 ms` | `164` / `998 ms` (`stop`) | `832` in / `268` (`245` reas) / `516 ms` | `1,970 ms` |
| `conv-4-en-confidential` | `en` | `200` / `protected` | — | Blocked deterministically (`0` calls) | `0` calls | `0` calls | `6 ms` |

- **Conversational Token Budget Finding:** `qwen/qwen3.8-27b` did **not** consume reasoning tokens in its default Groq mode (`130`–`164` completion tokens, `finish_reason: "stop"`). The existing `CANALIX_MAX_OUTPUT_TOKENS=350` budget is well-sized and requires no increase.
- **Quality & Attribution Verified:** `conv-1` preserved PetroNarm's bench/architecture-skeleton limitations; `conv-2` accurately distinguished DevSim's collaborative team from Ali's multi-agent/LangGraph/Senior-Engineer/LiveKit-voice role; `conv-3` accurately stated StudentOps' 6-member team, FastAPI + React 19 + PostgreSQL stack, and custom deterministic-first Hybrid ReAct architecture (explicitly noting it does not use LangGraph or LangChain); `conv-4` refused confidential credentials at `0` upstream cost.

---

## 4. Groq Free-Tier Capacity & Production Resource-Control Strategy

### Observed Groq Quota Headers & Sustainable Capacity
- **Primary Conversational (`qwen/qwen3.8-27b`):** `100` RPD, `8,000` TPM (`remTok ~7,400` after each call).
- **Security Guard (`openai/gpt-oss-safeguard-20b` — Bottleneck):** **`100` RPD**, **`2,000` TPM**.
- **Per-Conversation Consumption:** `2` Safeguard requests (`~1,310` prompt + `~392` completion = **`~1,702` total tokens**) + `1` Qwen request (`~146` completion tokens).
- **Realistic Sustainable Capacity (Free Tier):**
  - **Per-Minute:** **`1` full conversation / minute** (a second full conversation within 60s exceeds Safeguard's `2,000` TPM limit and triggers `429` -> fail-closed `503`).
  - **Daily:** **`50` full conversations / day** (`100` RPD / `2` guard calls per conversation).

### Per-Instance vs. Per-IP vs. Global Enforcement
1. **Per-Instance Controls (`lib/canalix/gateway.ts`):** `inFlight < 8` and `limiter()` (`4 req/5s`, `15 req/60s`) live in single-instance memory and reset on serverless cold starts.
2. **Per-IP Edge WAF (`Vercel Hobby`):** Vercel Hobby provides **1 WAF Rate Limiting Rule** (Fixed Window, `1M` allowed requests/month). Configure it on `POST /api/ask-ali` (e.g., `2 requests / 60 seconds` per IP -> `429`, or `10 req / 60s` per IP) paired with `CANALIX_CLIENT_IP_HEADER=x-real-ip`. **This does not prevent global quota exhaustion across distributed IPs.**
3. **Global Quota & Spend Protection:** Enforced upstream by Groq's free-tier `2,000` TPM / `100` RPD account ceilings (with paid billing disabled) and bounded server execution (`15s` timeout, `512`/`768`/`350` token caps).

---

## 5. Final Vercel Production Environment Checklist & Rollback

### Vercel Production Environment Variables (Groq Primary)
- `CANALIX_LIVE_ENABLED=false` (set to `true` only when authorizing live traffic)
- `CANALIX_PRIMARY_PROVIDER=groq`
- `GROQ_API_KEY=<server-only Groq key>`
- `GROQ_MODEL=qwen/qwen3.8-27b`
- `GUARD_API_KEY=<server-only Groq ZDR key>`
- `GUARD_BASE_URL=https://api.groq.com/openai/v1`
- `GUARD_MODEL=openai/gpt-oss-safeguard-20b`
- `CANALIX_CLIENT_IP_HEADER=x-real-ip`
- `CANALIX_GUARD_INPUT_MAX_TOKENS=512`, `CANALIX_GUARD_OUTPUT_MAX_TOKENS=768`, `CANALIX_GUARD_STRUCTURED_OUTPUT=true`
- `CANALIX_MAX_OUTPUT_TOKENS=350`, `CANALIX_MAX_INPUT_LENGTH=1000`, `CANALIX_MAX_HISTORY_MESSAGES=12`, `CANALIX_REQUEST_TIMEOUT_MS=15000`
- `CANALIX_DIAGNOSTICS=metadata` (or `off`)
- **Keep Disabled / Unset:** `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`, `GUARD_FALLBACK_ENABLED=false`, `OMNIROUTE_ENABLED=false`, `CANALIX_ALLOW_LOCAL_OMNIROUTE=false`, `CANALIX_ALLOW_CREDIT_FALLBACK=false`, all `LANGCHAIN_TRACING*` / `LANGSMITH_TRACING*` vars, and zero `NEXT_PUBLIC_*` provider variables.

### Activation & Rollback Procedure
- **Note on Environment Variable Changes:** Updating `CANALIX_LIVE_ENABLED` in Vercel Environment Variables is **not** instantaneous at runtime—it requires a **Redeploy** (or **Instant Rollback** in Vercel Deployments to a prior deployment where `CANALIX_LIVE_ENABLED=false`).
- **Activation:** Configure Vercel WAF rule + Production env vars (`CANALIX_LIVE_ENABLED=true`) -> Redeploy -> verify one EN and one AR query + `CANALIX_DIAGNOSTICS=metadata` logs.
- **Rollback:** Trigger **Instant Rollback** in Vercel Deployments to the prior `CANALIX_LIVE_ENABLED=false` deployment (or flip `CANALIX_LIVE_ENABLED=false` and Redeploy). `POST /api/ask-ali` immediately returns `503` without affecting the rest of the portfolio.
