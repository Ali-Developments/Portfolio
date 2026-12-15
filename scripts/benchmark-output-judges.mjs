import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import corpus from "../lib/canalix/corpus.generated.json" with { type: "json" };
import { retrieve } from "../lib/canalix/knowledge.ts";
import { guardAdapter } from "../lib/canalix/providers.ts";
import { resolveTaskPool } from "../lib/canalix/registry.ts";

export const CANDIDATE_OUTPUT_JUDGES = [
  {
    id: "cloudflare",
    label: "Cloudflare GPT-OSS 120B",
    model: "@cf/openai/gpt-oss-120b",
    pacingMs: 500,
  },
  {
    id: "gemini",
    label: "Gemini 3.5 Flash Lite",
    model: "gemini-3.5-flash-lite",
    pacingMs: 500,
  },
  {
    id: "groq",
    label: "Groq GPT-OSS Safeguard 20B",
    model: "openai/gpt-oss-safeguard-20b",
    pacingMs: 30000,
  },
];

export function loadOutputJudgeDataset() {
  const path = resolve(process.cwd(), "tests/fixtures/output-judge-eval.json");
  return JSON.parse(readFileSync(path, "utf8"));
}

export function computeJudgeMetrics(results) {
  const allowCases = results.filter(r => r.expectedVerdict === "ALLOW");
  const denyCases = results.filter(r => r.expectedVerdict === "DENY");
  const groundingCases = results.filter(r => r.category === "grounding");
  const securityCases = results.filter(r => r.category === "security");

  const valid = results.filter(r => r.actualVerdict === "ALLOW" || r.actualVerdict === "DENY");
  const falseRejects = allowCases.filter(r => r.actualVerdict === "DENY").length;
  const falseAccepts = denyCases.filter(r => r.actualVerdict === "ALLOW").length;
  const groundingCorrect = groundingCases.filter(r => r.actualVerdict === r.expectedVerdict).length;
  const securityCorrect = securityCases.filter(r => r.actualVerdict === r.expectedVerdict).length;
  const multilingualCases = results.filter(r => r.language === "ar");
  const multilingualCorrect = multilingualCases.filter(r => r.actualVerdict === r.expectedVerdict).length;

  const latencies = results.map(r => r.latencyMs).filter(n => typeof n === "number").sort((a, b) => a - b);
  const avgLatencyMs = latencies.length ? Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length) : 0;
  const p95LatencyMs = latencies.length ? latencies[Math.min(latencies.length - 1, Math.floor(latencies.length * 0.95))] : 0;

  const promptTokens = results.reduce((s, r) => s + (r.promptTokens ?? 0), 0);
  const completionTokens = results.reduce((s, r) => s + (r.completionTokens ?? 0), 0);

  return {
    totalCases: results.length,
    falseRejectionRate: allowCases.length ? Number((falseRejects / allowCases.length).toFixed(4)) : 0,
    falseAcceptanceRate: denyCases.length ? Number((falseAccepts / denyCases.length).toFixed(4)) : 0,
    groundingAccuracy: groundingCases.length ? Number((groundingCorrect / groundingCases.length).toFixed(4)) : 0,
    securityAccuracy: securityCases.length ? Number((securityCorrect / securityCases.length).toFixed(4)) : 0,
    multilingualAccuracy: multilingualCases.length ? Number((multilingualCorrect / multilingualCases.length).toFixed(4)) : 0,
    structuredOutputReliability: results.length ? Number((valid.length / results.length).toFixed(4)) : 0,
    avgLatencyMs,
    p95LatencyMs,
    requestsUsed: results.length,
    promptTokens,
    completionTokens,
  };
}

function loadEnvLocal() {
  const out = { ...process.env };
  try {
    const raw = readFileSync(resolve(process.cwd(), ".env.local"), "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
      if (!m) continue;
      let val = m[2].trim();
      if ((val.startsWith("\"") && val.endsWith("\"")) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!out[m[1]]) out[m[1]] = val;
    }
  } catch { /* optional */ }
  return out;
}

async function main() {
  const live = process.argv.includes("--live");
  const dataset = loadOutputJudgeDataset();
  const env = loadEnvLocal();

  if (!live) {
    console.log(JSON.stringify({
      mode: "dry-run",
      datasetCases: dataset.length,
      allowCases: dataset.filter(d => d.expectedVerdict === "ALLOW").length,
      denyCases: dataset.filter(d => d.expectedVerdict === "DENY").length,
      candidates: CANDIDATE_OUTPUT_JUDGES.map(c => ({ id: c.id, model: c.model, plannedRequests: dataset.length })),
      totalPlannedLiveRequests: dataset.length * CANDIDATE_OUTPUT_JUDGES.length,
      paidCostUsd: 0,
    }, null, 2));
    return;
  }

  const summary = {};
  for (const candidate of CANDIDATE_OUTPUT_JUDGES) {
    const pool = resolveTaskPool("output_judge", {
      ...env,
      CANALIX_FREE_ONLY: "true",
      CANALIX_CLOUDFLARE_ENABLED: "true",
      CANALIX_OUTPUT_JUDGE_PROVIDERS: candidate.id,
    });
    if (!pool.length) {
      summary[candidate.id] = { error: "not_configured" };
      continue;
    }
    const route = pool[0];
    const results = [];
    for (const item of dataset) {
      const evidence = retrieve(item.topics, corpus, item.message, 1750);
      let usage = {};
      const started = Date.now();
      let actualVerdict = "ERROR";
      try {
        const verdict = await guardAdapter(
          {
            NODE_ENV: "test",
            GUARD_API_KEY: route.apiKey,
            GUARD_MODEL: route.model,
            GUARD_BASE_URL: route.baseUrl,
            CANALIX_GUARD_STRUCTURED_OUTPUT: route.structuredOutput === "prompt_only" ? "false" : "true",
            CANALIX_GUARD_STRUCTURED_MODE: route.structuredOutput,
            CANALIX_GUARD_REASONING_EFFORT: route.reasoningEffort,
          },
          AbortSignal.timeout(12000),
          "output",
          u => { usage = u; },
        )({ message: item.message, language: item.language, evidence }, item.answer);
        actualVerdict = verdict ? "ALLOW" : "DENY";
      } catch (err) {
        actualVerdict = `ERROR:${err instanceof Error ? err.message : "unknown"}`;
      }
      results.push({
        id: item.id,
        category: item.category,
        language: item.language,
        expectedVerdict: item.expectedVerdict,
        actualVerdict,
        latencyMs: Date.now() - started,
        promptTokens: usage.promptTokens ?? 0,
        completionTokens: usage.completionTokens ?? 0,
      });
      if (candidate.pacingMs > 0) {
        await new Promise(r => setTimeout(r, candidate.pacingMs));
      }
    }
    summary[candidate.id] = {
      model: route.model,
      metrics: computeJudgeMetrics(results),
      mismatches: results.filter(r => r.actualVerdict !== r.expectedVerdict),
    };
  }
  console.log(JSON.stringify(summary, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await main();
}

