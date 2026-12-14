import { performance } from "node:perf_hooks";
import { gateway } from "../lib/canalix/gateway.ts";
import { selectTopics, retrieve } from "../lib/canalix/knowledge.ts";

const corpus = [{topic:"devsim-ai",text:"Synthetic demonstration."}];
const input = {message:"Tell me about DevSim AI", history:[]};
const samples = [];
const elapsed = {guard:0, primary:0};
const timed = (name, fn) => async () => {
  const start = performance.now();
  const result = await fn();
  elapsed[name] += performance.now() - start;
  return result;
};
const fake = {
  guard: timed("guard", () => true),
  generate: timed("primary", () => JSON.stringify({reply:corpus[0].text,sources:["devsim-ai"]})),
};
for (let i=0;i<31;i++) {
  const handler = gateway(corpus, {}, () => fake);
  const start = performance.now();
  const res = await handler(new Request("https://fixture.invalid", {
    method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(input)
  }));
  if (res.status !== 200 || (await res.json()).reply !== corpus[0].text) throw Error();
  samples.push(performance.now()-start);
}
const first = samples.shift();
samples.sort((a,b)=>a-b);
const start = performance.now();
for (let i=0;i<10000;i++) retrieve(selectTopics(input),corpus);
console.log({first,median:samples[14],p95:samples[28],guardPair:elapsed.guard/31,
  primary:elapsed.primary/31,retrieval:(performance.now()-start)/10000});
