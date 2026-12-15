import { existsSync, readFileSync } from "node:fs";
import { inspectProviderConfiguration, resolveTaskPool } from "./registry.ts";

function loadLocalEnv(): NodeJS.ProcessEnv {
  const merged: NodeJS.ProcessEnv = { ...process.env };
  if (existsSync(".env.local")) {
    const raw = readFileSync(".env.local", "utf-8");
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq <= 0) continue;
      const key = trimmed.slice(0, eq).trim();
      const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
      if (!(key in merged) || !merged[key]) merged[key] = val;
    }
  }
  return merged;
}

const env = loadLocalEnv();
const summary = inspectProviderConfiguration(env);

const pools = {
  input_judge: resolveTaskPool("input_judge", env).map((r) => `${r.providerId}:${r.model}`),
  generate: resolveTaskPool("generate", env).map((r) => `${r.providerId}:${r.model}`),
  output_judge: resolveTaskPool("output_judge", env).map((r) => `${r.providerId}:${r.model}`),
};

console.log(
  JSON.stringify(
    {
      multiProviderEnabled: env.CANALIX_MULTI_PROVIDER_ENABLED === "true",
      freeOnly: (env.CANALIX_FREE_ONLY ?? "true") !== "false",
      providers: summary,
      resolvedPools: pools,
    },
    null,
    2,
  ),
);

