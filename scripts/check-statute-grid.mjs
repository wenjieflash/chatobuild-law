#!/usr/bin/env node
/**
 * 法条草案网格完整性门：corpus/statutes/*.yaml 里的 grid 必须
 *   - 每格有处置（covered / n/a / pending），不许留白
 *   - n/a 必须给理由；pending 必须给 owner + due + gap
 *   - covered 引用的 clause 必须存在，且反向：每个 clause 至少覆盖一格
 *   - pending 数只降不升（棘轮，基线写在文件里）
 */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "./lib/yaml-lite.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIR = join(ROOT, "corpus", "statutes");
const fails = [];
let checked = 0;

if (!existsSync(DIR)) {
  console.log("SKIP  STATUTE-GRID  无法条草案目录");
  process.exit(0);
}

for (const f of readdirSync(DIR).filter((x) => x.endsWith(".yaml"))) {
  const d = parseYaml(readFileSync(join(DIR, f), "utf8"));
  if (d.status === "superseded" || d.status === "retired") continue;
  if (!d.grid?.cells) {
    fails.push(`${f}: status=${d.status} 但缺少结构网格`);
    continue;
  }
  checked++;
  const elems = (d.derivation?.elements ?? []).map((e) => e.id);
  const qs = ["Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Q7"];
  const clauseIds = new Set((d.clauses ?? d.rules ?? []).map((c) => c.id));
  const expected = elems.length * qs.length;
  const seen = new Set();
  const counts = { covered: 0, pending: 0, "n/a": 0 };

  for (const c of d.grid.cells) {
    const k = `${c.elem}·${c.q}`;
    if (seen.has(k)) fails.push(`${f}: 重复格 ${k}`);
    seen.add(k);
    counts[c.status] = (counts[c.status] ?? 0) + 1;
    if (c.status === "covered") {
      const refs = c.clauses ?? (c.clause ? [c.clause] : []);
      if (!refs.length) fails.push(`${f}: ${k} covered 但未引用条款`);
      for (const r of refs) if (!clauseIds.has(r)) fails.push(`${f}: ${k} 引用了不存在的条款 ${r}`);
    } else if (c.status === "n/a") {
      if (!c.reason || String(c.reason).length < 8) fails.push(`${f}: ${k} n/a 理由缺失或过短`);
    } else if (c.status === "pending") {
      if (!c.owner || !c.due) fails.push(`${f}: ${k} pending 缺 owner/due（未承认的债）`);
      if (!c.gap || String(c.gap).length < 8) fails.push(`${f}: ${k} pending 缺 gap 说明`);
    } else fails.push(`${f}: ${k} status 非法 ${c.status}`);
  }
  for (const e of elems) for (const q of qs) if (!seen.has(`${e}·${q}`)) fails.push(`${f}: 留白格 ${e}·${q}`);
  if (d.grid.cells.length !== expected) fails.push(`${f}: 格数 ${d.grid.cells.length} ≠ ${elems.length}×${qs.length}=${expected}`);

  const used = new Set(d.grid.cells.flatMap((c) => c.clauses ?? (c.clause ? [c.clause] : [])));
  for (const cid of clauseIds) if (!used.has(cid)) fails.push(`${f}: 条款 ${cid} 未覆盖任何格（死条款）`);

  const base = d.grid.baseline?.pending;
  if (typeof base === "number" && counts.pending > base) fails.push(`${f}: 棘轮违反，pending ${counts.pending} > 基线 ${base}`);

  if (!fails.length) console.log(`PASS  STATUTE-GRID  ${f} · ${d.grid.cells.length}/${expected} 格 · covered ${counts.covered} · pending ${counts.pending} · n/a ${counts["n/a"]}`);
  // 记账：立了规则但还没有检查器的部分必须可见（不阻断，但要说出来）
  for (const u of d.unexecuted ?? []) {
    console.log(`NOTE  STATUTE-GRID  ${f}: ${u.rule}（${u.part}）尚无检查器 · owner ${u.owner} · due ${u.due}`);
  }
}

if (fails.length) { for (const x of fails) console.log(`FAIL  STATUTE-GRID  ${x}`); process.exit(1); }
if (!checked) { console.log("SKIP  STATUTE-GRID  无法条草案"); process.exit(0); }
