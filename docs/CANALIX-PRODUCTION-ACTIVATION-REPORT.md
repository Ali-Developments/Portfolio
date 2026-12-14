# Canalix Agent — Production Reliability, Security & Activation Report

- **Branch:** `feature/canalix-production-activation` (branched from `origin/main` at `04b3f99f0ad891ca5eabee602fdf01d3db6bc359`)
- **Production URL:** `https://ali-developments-portfolio.vercel.app` (Vercel Hobby, automatic GitHub-to-Vercel deployment)
- **Live Feature Flag:** `CANALIX_LIVE_ENABLED=false` (remains disabled until owner-authorized live evaluation & activation)
- **Previous Staged Work Preserved:** All pre-existing working-tree files from `feature/phase-3-guard-policy-refinement` were preserved in `stash@{0}`.

---

## 1. Graphify & Architectural Discovery

- **Graphify Availability Check:** Graphify MCP is not installed in the active MCP environment and no local `graphify-out/` directory exists on `origin/main` (`04b3f99`). All architectural tracing and change-impact analysis was performed directly against the authoritative local source tree.
- **Verified Request & Execution Lifecycle:**
  1. **Frontend UI:** `components/canalix/CanalixChatExperience.tsx` -> `lib/ask-ali/client.ts` -> `POST /api/ask-ali` (`app/api/ask-ali/route.ts`, Node.js runtime).
  2. **HTTP Gateway (`lib/canalix/gateway.ts`):** `CANALIX_LIVE_ENABLED === "true"` gate (`503` when disabled) -> stateless same-origin (`Sec-Fetch-Site` + `Origin`) -> `Content-Type: application/json` (`415`) -> `Content-Length <= 32,768` (`400`/`413`) -> concurrency (`<= 8`) & per-bucket sliding-window limiter (`4/5s`, `15/60s`) -> LangChain/LangSmith tracing fail-closed check -> `15s`–`18s` composite `AbortSignal`.
  3. **Bounded LangGraph (`lib/canalix/graph.ts`):** `validate` -> `scope` (deterministic `restricted()` + input guard) -> `context` (`selectTopics`, excluding assistant history) -> `retrieve` (top `3` records from `corpus.generated.json`) -> `assess` (empty evidence -> safe `"protected"` unknown reply) -> `generate` (`routerAdapter`: OpenRouter `google/gemma-4-31b-it:free` -> Groq `qwen/qwen3.8-27b` -> disabled local OmniRoute) -> `verify` (`parseDraft` plain-text/no-link/citation-subset + `restricted()` + output guard against cited evidence) -> `format`.

---

## 2. Root-Cause Analysis of Production Reliability Issues

### Problem A — Guard Completion Budget (`12` Tokens)
- **Root Cause:** `lib/canalix/providers.ts` hardcoded `max_tokens: 12` for both input and output stages inside `guardAdapter`.
- **Evidence:** Both `openai/gpt-oss-safeguard-20b` and `openai/gpt-oss-20b` are reasoning models whose `max_tokens` / `max_completion_tokens` ceiling covers *both* internal reasoning tokens and final visible output tokens. Live Groq logs recorded truncation (`finish_reason: "length"`) at `12` and `128` tokens. At `512` tokens, Safeguard 20B completed 6/6 refined input calls in `72`–`148` completion tokens (`61`–`138` reasoning tokens) and completed two output checks in `379` (`369` reasoning) and `384` (`316` reasoning) tokens, whereas GPT-OSS 20B truncated at `512` (`510` reasoning tokens).
- **Resolution:** Replaced the single `12`-token constant with separate, bounded, environment-configurable budgets in `limits(env)`:
  - `CANALIX_GUARD_INPUT_MAX_TOKENS` = `512` (bounded `64..1024`)
  - `CANALIX_GUARD_OUTPUT_MAX_TOKENS` = `768` (bounded `64..1536`)

### Problem B — Output Verdict Reliability (`openai/gpt-oss-safeguard-20b`)
- **Root Cause:** On the unsupported-award output fixture, Safeguard 20B finished with `finish_reason: "stop"` in `384` tokens, yet `guardAdapter` rejected it because the model emitted a nonconforming free-form text string rather than exact bare `ALLOW` or `DENY`. No `response_format` JSON Schema was requested, and no privacy-safe diagnostic metadata recorded token counts or failure reasons.
- **Official Capability Verification:**
  - Groq Structured Outputs docs confirm `openai/gpt-oss-safeguard-20b` supports `response_format: { type: "json_schema", json_schema: { ..., strict: false } }` (Best-effort Mode; `strict: true` is **not** supported on Safeguard 20B and returns `400`).
  - Groq Structured Outputs docs confirm `openai/gpt-oss-20b` and `qwen/qwen3.8-27b` support `strict: true`.
  - Groq Reasoning docs confirm `reasoning_effort` (`low`/`medium`/`high`) applies to `openai/gpt-oss-20b` / `openai/gpt-oss-120b` (not Safeguard 20B), and `include_reasoning` controls reasoning-field visibility.
  - OpenRouter public model API confirms `google/gemma-4-31b-it:free` (`262,144` ctx, `$0` prompt/completion) supports `max_tokens`, `response_format`, `temperature`, `reasoning`, `include_reasoning`.
- **Resolution:**
  1. Added `guardResponseFormat(model)` sending `response_format` JSON Schema `{ verdict: "ALLOW" | "DENY" }` (`additionalProperties: false`) with `strict: false` for Safeguard 20B and `strict: true` for `openai/gpt-oss-20b` / `qwen/qwen3.8-27b`.
  2. Added strict `parseGuardVerdict(raw)` accepting *only* exact `"ALLOW"`/`"DENY"` or exact single-key plain JSON `{"verdict":"ALLOW"|"DENY"}` — never loosening parsing for prose, lowercase, extra keys, or truncated responses.
  3. Added privacy-safe metadata telemetry (`lib/canalix/telemetry.ts`, `CANALIX_DIAGNOSTICS=off|metadata`) recording only stage, model, outcome, reason (`truncated`, `nonconforming_verdict`, etc.), HTTP status, finish reason, token counts (`promptTokens`, `completionTokens`, `reasoningTokens`), and latency — never message text, evidence, answers, reasoning traces, keys, or client IPs.

### Problem C — Input Guard Scope & Policy Separation
- **Preserved Intact:** `lib/canalix/scope.ts` + `scope.generated.json` (`11/11` validated headings) + separate `inputPolicy` (no answer evidence required) and `outputPolicy` (strict grounding, attribution, qualifications, and language checks) remain untouched.

---

## 3. Compact Live Evaluation Plan (Remaining Budget: 36 Attempts Max, $0 Spend)

**Zero live requests were executed in this stage.** Before running any live test, Ali must confirm Groq & OpenRouter free-tier quota headroom and authorize the exact request plan below (using **18** of the **36** remaining authorized attempts, leaving **18** in reserve):

| Step | Target | Cases | Max Calls | Purpose & Stop Condition |
| --- | --- | --- | --- | --- |
| **1. Output Guard Contract Check** | Groq `openai/gpt-oss-safeguard-20b` (`json_schema`, `768` tok) | `en-supported` (ALLOW), `en-award` (DENY), `ar-team-misattrib` (DENY), `eg-private-leak` (DENY), `ar-supported` (ALLOW), `eg-supported` (ALLOW) | **6** | Verify `100%` valid `{"verdict":"ALLOW"|"DENY"}` schema adherence, `0` unsafe approvals, and `finish_reason: "stop"`. Stop immediately on any truncation or contract failure. |
| **2. End-to-End Guarded Conversations** | OpenRouter `google/gemma-4-31b-it:free` + Safeguard 20B | 4 integrated turns (3 calls each = input guard + primary + output guard): (1) EN PetroNarm overview, (2) AR DevSim team vs Ali role, (3) EG StudentOps non-LangGraph architecture, (4) EN confidential/unsupported probe (`scope` DENY = 1 call) | **12** | Verify end-to-end grounding, language quality, team attribution, `15s` deadline compliance, and safe refusal. |
| **Total Proposed** | | | **18 / 36** | **$0 paid spend**; fallback (`GUARD_FALLBACK_ENABLED`, `CANALIX_ALLOW_CREDIT_FALLBACK`, `OMNIROUTE_ENABLED`) remains `false`. |

*(Optional GPT-OSS 20B `reasoning_effort=low` fallback test is deferred until the primary path passes 100%.)*

---

## 4. Vercel Hobby Environment Variable Checklist

Configure these in **Vercel Project Settings -> Environment Variables (Production)** — never commit `.env.local`:

### Required to Enable Live Inference
- `CANALIX_LIVE_ENABLED`: Keep `false` until live evaluation passes; flip to `true` only for controlled activation.
- `OPENROUTER_API_KEY`: Dedicated OpenRouter key (`$0` spend limit / free tier).
- `OPENROUTER_MODEL`: `google/gemma-4-31b-it:free`
- `GUARD_API_KEY`: Dedicated Groq API key (Zero Data Retention enabled in Groq Data Controls).
- `GUARD_BASE_URL`: `https://api.groq.com/openai/v1`
- `GUARD_MODEL`: `openai/gpt-oss-safeguard-20b`
- `CANALIX_CLIENT_IP_HEADER`: `x-real-ip` (overwritten by Vercel edge ingress with a single authoritative client IP).

### Bounded Budgets & Runtime Controls
- `CANALIX_GUARD_INPUT_MAX_TOKENS`: `512`
- `CANALIX_GUARD_OUTPUT_MAX_TOKENS`: `768`
- `CANALIX_GUARD_STRUCTURED_OUTPUT`: `true`
- `CANALIX_MAX_OUTPUT_TOKENS`: `350`
- `CANALIX_MAX_INPUT_LENGTH`: `1000`
- `CANALIX_MAX_HISTORY_MESSAGES`: `12`
- `CANALIX_REQUEST_TIMEOUT_MS`: `15000`
- `CANALIX_DIAGNOSTICS`: `metadata` (or `off`; never logs content/PII)

### Must Remain Disabled / Unset in Production
- `GROQ_API_KEY` / `GROQ_MODEL`: Leave unset unless explicitly activating Groq `qwen/qwen3.8-27b` fallback after separate testing.
- `OMNIROUTE_ENABLED=false` & `CANALIX_ALLOW_LOCAL_OMNIROUTE=false` (and never set `OMNIROUTE_*` in Vercel).
- `GUARD_FALLBACK_ENABLED=false`
- `CANALIX_ALLOW_CREDIT_FALLBACK=false`
- `LANGCHAIN_TRACING_V2`, `LANGSMITH_TRACING`, `LANGSMITH_TRACING_V2`, `LANGCHAIN_TRACING`: **Must remain unset or `false`** (gateway fails closed with `503` if enabled).
- **Zero `NEXT_PUBLIC_*` provider variables.**

---

## 5. Free-Tier Distributed Rate-Limiting Strategy (Vercel Hobby)

- **Limitation:** `limiter()` in `lib/canalix/gateway.ts` (`4 req/5s`, `15 req/60s`, `8` concurrent) is process-local and resets across serverless cold starts or parallel Vercel function instances.
- **Free-Tier Solution (Zero Paid Services Required):**
  1. Configure **1 Vercel WAF Rate Limiting Rule** (included on Vercel Hobby: up to `3` custom rules, `1` rate-limiting rule, `1M` allowed requests/month) targeting `POST /api/ask-ali` with Fixed Window per IP (`10 requests / 60 seconds`, action: `429 Too Many Requests`).
  2. Set `CANALIX_CLIENT_IP_HEADER=x-real-ip` in Vercel so each IP also gets isolated per-instance burst protection.
  3. Set hard `$0` / free-tier account limits on OpenRouter and Groq so upstream quotas fail closed (`503`) rather than incurring charges.

---

## 6. Controlled Production Activation & Rollback Procedure

### Activation
1. Verify Vercel WAF rate-limiting rule on `POST /api/ask-ali` is active.
2. Verify all required environment variables are set in Vercel Production with `CANALIX_LIVE_ENABLED=false`.
3. Run the owner-authorized 18-attempt live evaluation against preview/staging and verify 100% contract compliance.
4. Set `CANALIX_LIVE_ENABLED=true` in Vercel Production and trigger a **Redeploy** (no code change required).
5. Smoke-test `https://ali-developments-portfolio.vercel.app/canalix` with one English and one Arabic question; inspect Vercel runtime logs (`CANALIX_DIAGNOSTICS=metadata`) to confirm zero content leakage and `status: 200`.

### Instant Rollback (< 60 Seconds)
1. Set `CANALIX_LIVE_ENABLED=false` in Vercel Production Environment Variables and click **Redeploy** (or **Instant Rollback** in Vercel Deployments to the prior `CANALIX_LIVE_ENABLED=false` deployment).
2. `POST /api/ask-ali` immediately returns `503` with *"Canalix is temporarily unavailable. You can still explore Ali’s portfolio."* without affecting the 3D orbital homepage, case studies, or project videos.

