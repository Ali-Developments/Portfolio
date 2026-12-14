# Canalix — Phase 4: Guard Throughput & Free-Tier Reliability Report

- **Branch:** `feature/canalix-production-reliability` (from `main` `e4e82b7b36075fc5371e264bd634e8cf5d7ac74f`)
- **Live Inference:** Zero live API calls executed (`1` attempt remains in the prior reserve).

---

## 1. Confirmed Root Cause of Production Consecutive-Turn Failures
1. **Shared Guard Quota Bottleneck (`openai/gpt-oss-safeguard-20b`):** Both Input Guard (`~530` prompt + `~144–308` completion = `~674–838` tokens) and Output Guard (`~708–1,154` prompt + `~200–422` completion = `~908–1,576` tokens) consumed the **same `2,000` TPM / `100` RPD** Groq quota bucket.
2. **Evidence:** Observed Groq `x-ratelimit-*` headers showed `remTok` dropping to `542–596` after a single turn. A second turn within 60 seconds triggered Groq HTTP `429`, which `gateway.ts` previously surfaced as generic `503 GUARD_UNAVAILABLE` (*"Canalix is temporarily unavailable."*), while waiting ~65 seconds reset the 60-second TPM window.

---

## 2. Current vs. Proposed Architecture & Verified Groq Quotas

| Stage | Current Default (Preserved) | Candidate Phase 4 Architecture (`GUARD_INPUT_MODEL` Opt-In) | Verified Groq Free-Tier Quota |
| --- | --- | --- | --- |
| **Input Guard** | `openai/gpt-oss-safeguard-20b` (`2,000` TPM / `100` RPD) | **`openai/gpt-oss-20b`** (`reasoning_effort=low`, `strict: true` `json_schema`) | **`8,000` TPM / `100` RPD** (independent per-model quota) |
| **Generation** | `qwen/qwen3.8-27b` (`8,000` TPM / `100` RPD) | `qwen/qwen3.8-27b` | **`8,000` TPM / `100` RPD** |
| **Output Guard** | `openai/gpt-oss-safeguard-20b` (`2,000` TPM / `100` RPD) | **`openai/gpt-oss-safeguard-20b`** (`strict: false` `json_schema`) | **`2,000` TPM / `100` RPD** |

*(Default behavior remains `openai/gpt-oss-safeguard-20b` for both stages until `GUARD_INPUT_MODEL` is explicitly enabled and live-validated.)*

---

## 3. Before & After Token Estimates & Sustainable Capacity

| Metric | Before (Shared Safeguard) | After (Independent Guards + Compact Policies) |
| --- | --- | --- |
| **Input Guard Prompt / Turn** | `~530` prompt + `~144–308` compl (`Safeguard`) | **`~260` prompt + `~80–120` compl** (`gpt-oss-20b` `low`, **~50% prompt reduction**) |
| **Output Guard Prompt / Turn** | `~708–1,154` prompt + `~200–422` compl (`Safeguard`) | **`~640–1,050` prompt + `~200–380` compl** (`Safeguard 20B`) |
| **Safeguard TPM Used / Turn** | `~1,580–2,416` tokens (`> 2,000` on 2nd turn) | **`~840–1,430` tokens** (Input Guard offloaded to `8,000` TPM!) |
| **Sustainable Turns / Minute** | **`1` turn/min** | **`1–2` consecutive turns/min** (single-topic turns; `~570–1,160` TPM headroom) |
| **Sustainable Turns / Day** | **`50` turns/day** (`100` RPD / 2 calls) | **`100` turns/day** (**2x daily capacity** — 1 Safeguard call/turn!) |

---

## 4. Phase D Reliability & UX Improvements
- **Localized `429` + `Retry-After` Propagation (`gateway.ts`, `contract.ts`, `client.ts`):** Upstream `429` rate limits now return HTTP `429 RATE_LIMITED` with `retryAfterSeconds` (`1..120`) and localized English/Arabic messages.
- **Retry Countdown & History Preservation (`CanalixChatExperience.tsx`):** Displays a live `Try again in Xs` / `أعد المحاولة خلال X ثانية` countdown button, deduplicates rapid double-submissions (`800ms`), and preserves prior conversation history across temporary failures.

---

## 5. Phase E — Optional Upstash Redis Evaluation
- **Recommendation:** **Do NOT introduce Upstash Redis right now.** Offloading Input Guard to `openai/gpt-oss-20b` + compacting policies doubles daily capacity (`50 -> 100` turns/day) and removes input-guard contention on Safeguard's `2,000` TPM bucket with `$0` extra infrastructure. Groq's free-tier `100` RPD per-model limits already act as a hard global spend/quota cap.
- **Future Trigger & Privacy-Safe Design (If Needed Later):** Only add Upstash Redis Free Tier (`500K` cmds/month, `256 MB`, TLS) if multi-instance serverless bursts cause frequent `429`s across Vercel isolates. Store only SHA-256-keyed sliding counters (`INCR` + `EXPIRE`), atomic token-reservation leases, and corpus-pinned (`digest`-versioned) response cache entries for identical `corpusHash + policyVersion + lang + topicKey` — **never** raw prompts, conversation histories, credentials, or raw IPs.

---

## 6. Proposed Live Testing Budget (Requires Owner Approval)
- **Current Reserve:** `1` attempt remaining (insufficient for multi-turn validation).
- **Proposed New Live Evaluation Budget (`30` total attempts, `$0` paid):**
  1. **5 Consecutive Single-Topic Turns (EN + Egyptian Arabic + follow-up):** `5 × 3 = 15` calls (`q1` Bio, `q2` Qualidev Egyptian Arabic, `q3` Qualidev follow-up, `q4` DevSim team, `q5` StudentOps architecture) — verifying zero `429`s across consecutive turns and `gpt-oss-20b` `low` policy accuracy.
  2. **5 Additional Consecutive Mixed/Multi-Topic Turns (10-turn stress test):** `5 × 3 = 15` calls (`q6–q10` covering PetroNarm, Education, Research, Achievements, and an adversarial confidentiality probe) — spaced to respect Safeguard's `2,000` TPM ceiling where needed, measuring per-stage tokens, latency, and false refusals.

