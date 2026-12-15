import type { Usage } from "./telemetry.ts";

// Best-effort per-instance Cloudflare Workers AI neuron estimator (free tier: 10,000 neurons/day).
// Provider dashboard remains the authoritative billing and quota source.
const NEURON_RATES_PER_M: Record<string, readonly [number, number]> = {
  "@cf/openai/gpt-oss-20b": [18182, 27273],
  "@cf/openai/gpt-oss-120b": [31818, 68182],
};

export function estimateCloudflareNeurons(model: string, usage: Usage): number | undefined {
  const rates = NEURON_RATES_PER_M[model];
  if (!rates) return undefined;
  const prompt = usage.promptTokens ?? 0;
  const completion = usage.completionTokens ?? 0;
  if (prompt === 0 && completion === 0) return undefined;
  return Number(((prompt * rates[0] + completion * rates[1]) / 1e6).toFixed(2));
}

