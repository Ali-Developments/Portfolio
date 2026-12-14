import { readFileSync, lstatSync, realpathSync, writeFileSync } from "node:fs";
import { join, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { approvals, approve, type Approvals, type Evidence } from "./knowledge.ts";
import { deriveScope } from "./scope.ts";

// Read only operator-pinned filenames once. Request data never reaches a path.
export function release(
  pinned: Approvals = approvals,
  baseDir: string = join(process.cwd(), "knowledge", "public"),
): Evidence[] {
  const entries = Object.entries(pinned);
  if (!entries.length) return [];
  const canonicalBase = realpathSync(baseDir);
  const result: Evidence[] = [];
  for (const [topic, digest] of entries) {
    if (!/^[a-z-]+$/.test(topic) || !digest) throw Error("Invalid approval");
    const path = join(baseDir, topic + ".md");
    try {
      const stat = lstatSync(path);
      if (!stat.isFile() || stat.size > 24000) throw Error();
      const canonicalFile = realpathSync(path);
      if (!canonicalFile.startsWith(canonicalBase + sep)) throw Error();
      const doc = approve(topic, readFileSync(canonicalFile, "utf8"), digest);
      if (!doc) throw Error();
      result.push(doc);
    } catch {
      throw Error("Knowledge release rejected for " + topic);
    }
  }
  return result;
}

const isEntrypoint = Boolean(
  process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)),
);

if (isEntrypoint) {
  const artifact = join(process.cwd(), "lib/canalix/corpus.generated.json");
  writeFileSync(artifact, "[]");
  const scopeArtifact = join(process.cwd(), "lib/canalix/scope.generated.json");
  writeFileSync(scopeArtifact, "[]");
  const corpus = release();
  const scope = deriveScope(corpus);
  writeFileSync(artifact, JSON.stringify(corpus));
  writeFileSync(scopeArtifact, JSON.stringify(scope));
}
