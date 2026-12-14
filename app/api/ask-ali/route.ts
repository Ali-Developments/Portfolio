import "server-only";
import { gateway } from "@/lib/canalix/gateway";
import corpus from "@/lib/canalix/corpus.generated.json";

export const runtime = "nodejs";
export const POST = gateway(corpus, process.env);
