import { createHash } from "node:crypto";
import { approvals, restricted, type Evidence } from "./knowledge.ts";

export type ScopeEntry = { topic: string; label: string; digest: string; evidenceHash: string };
const hash = (text: string) => createHash("sha256").update(text).digest("hex");

// Call only after release() has validated the owner-pinned source documents.
export function deriveScope(corpus: Evidence[]): ScopeEntry[] {
  if (corpus.length !== Object.keys(approvals).length) throw Error("Incomplete scope");
  const seen = new Set<string>();
  return corpus.map(doc => {
    const digest = approvals[doc.topic as keyof typeof approvals];
    const headings = doc.text.match(/^# .+$/gm);
    const label = headings?.[0]?.slice(2);
    if (!digest || seen.has(doc.topic) || headings?.length !== 1 || !label ||
        label.length > 160 || restricted(label)) throw Error("Invalid public scope");
    seen.add(doc.topic);
    return { topic: doc.topic, label, digest, evidenceHash: hash(doc.text) };
  });
}

export function validateScope(catalog: ScopeEntry[], corpus: Evidence[]) {
  if (JSON.stringify(catalog) !== JSON.stringify(deriveScope(corpus))) throw Error("Stale public scope");
  return Object.freeze(catalog.map(entry => Object.freeze({ ...entry })));
}
