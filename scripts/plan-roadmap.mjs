#!/usr/bin/env node
/**
 * 块化路径规划：按「多度互益」排最优顺序。
 *
 * 模型（见 blocks.roadmap.yaml#model）：
 *   orderScore(π) = Σ_edges gain × (+1 | -0.5)
 *   —— 改善方先建则收益实现；晚建则双输（先建者没吃到，且要回头改）
 *
 * 为什么不能只看「直接互益」：收益沿依赖边传递，只有先建的一方吃到。
 * 所以比较的是**路径总分**，不是单块分数。
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "./lib/yaml-lite.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const R = parseYaml(readFileSync(join(ROOT, "blocks.roadmap.yaml"), "utf8"));
const cands = (R.candidates ?? []).map((c) => c.id);
const cost = new Map((R.candidates ?? []).map((c) => [c.id, Number(c.cost)]));
const edges = (R.edges ?? []).map((e) => ({ from: e.from, to: e.to, gain: Number(e.gain) }));
const hard = R.hardDeps ?? [];

const W_IN = 1, W_OUT = -0.5;
function orderScore(order) {
  const pos = new Map(order.map((id, i) => [id, i]));
  let s = 0;
  for (const e of edges) {
    const a = pos.get(e.from), b = pos.get(e.to);
    if (a === undefined || b === undefined) continue;   // 只算候选之间的边
    s += e.gain * (a < b ? W_IN : W_OUT);
  }
  return s;
}
function depsOk(order) {
  const pos = new Map(order.map((id, i) => [id, i]));
  return hard.every((h) => {
    if (!pos.has(h.block)) return true;
    return (h.needs ?? []).every((n) => !pos.has(n) || pos.get(n) < pos.get(h.block));
  });
}
function* perms(arr, cur = []) {
  if (!arr.length) { yield cur; return; }
  for (let i = 0; i < arr.length; i++) yield* perms([...arr.slice(0, i), ...arr.slice(i + 1)], [...cur, arr[i]]);
}

const all = [];
for (const p of perms(cands)) if (depsOk(p)) all.push({ order: p, score: orderScore(p), cost: p.reduce((s, id) => s + (cost.get(id) ?? 0), 0) });
all.sort((x, y) => y.score - x.score);

console.log(`候选 ${cands.length} 个 · 合法排列 ${all.length} 个（含硬依赖约束）`);
console.log("\n=== 总分前 5 的顺序 ===");
for (const { order, score, cost: c } of all.slice(0, 5)) {
  console.log(`  ${score.toFixed(1).padStart(5)}  成本 ${String(c).padStart(2)}  ${order.join(" → ")}`);
}
console.log("\n=== 末位 3 个（反面教材）===");
for (const { order, score } of all.slice(-3)) console.log(`  ${score.toFixed(1).padStart(5)}  ${order.join(" → ")}`);

// 单块「直接互益」排名——用于对照：它为什么不能决定顺序
const direct = new Map();
for (const e of edges) direct.set(e.from, (direct.get(e.from) ?? 0) + e.gain);
const byDirect = [...direct.entries()].filter(([id]) => cands.includes(id)).sort((a, b) => b[1] - a[1]);
console.log("\n=== 只按「直接互益」排名（会误导）===");
for (const [id, g] of byDirect) console.log(`  ${String(g).padStart(3)}  ${id}`);

// 子集选择：收益/成本，硬依赖约束下
console.log("\n=== 子集性价比（收益/成本）===");
const rows = cands.map((id) => {
  const out = edges.filter((e) => e.from === id && cands.includes(e.to)).reduce((s, e) => s + e.gain, 0);
  return { id, out, cost: cost.get(id) ?? 1, ratio: out / (cost.get(id) ?? 1) };
}).sort((a, b) => b.ratio - a.ratio);
for (const r of rows) console.log(`  ${r.ratio.toFixed(2)}  收益 ${String(r.out).padStart(2)} / 成本 ${r.cost}  ${r.id}`);
