#!/usr/bin/env node
/**
 * 法条草案网格完整性门：corpus/statutes/*.yaml 里的 grid 必须
 *   - 每格有处置（covered / n/a / pending），不许留白
 *   - n/a 必须给理由；pending 必须给 owner + due + gap
 *   - covered 引用的 clause 必须存在，且反向：每个 clause 至少覆盖一格
 *   - pending 数只降不升（棘轮，基线写在文件里）
 *   - --self-test 提供负向反例
 */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "./lib/yaml-lite.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIRS = [join(ROOT, "corpus", "statutes"), join(ROOT, "corpus", "meta")];
const QS = ["Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Q7"];

export function validateStatuteGrid(d, f, fails) {
  if (!d.grid?.cells) {
    fails.push(`${f}: status=${d.status} 但缺少结构网格`);
    return null;
  }
  const elems = (d.derivation?.elements ?? []).map((e) => e.id);
  const clauseIds = new Set((d.clauses ?? d.rules ?? []).map((c) => c.id));
  const expected = elems.length * QS.length;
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
  for (const e of elems) for (const q of QS) if (!seen.has(`${e}·${q}`)) fails.push(`${f}: 留白格 ${e}·${q}`);
  if (d.grid.cells.length !== expected) fails.push(`${f}: 格数 ${d.grid.cells.length} ≠ ${elems.length}×${QS.length}=${expected}`);
  const used = new Set(d.grid.cells.flatMap((c) => c.clauses ?? (c.clause ? [c.clause] : [])));
  for (const cid of clauseIds) if (!used.has(cid)) fails.push(`${f}: 条款 ${cid} 未覆盖任何格（死条款）`);
  const base = d.grid.baseline?.pending;
  if (typeof base === "number" && counts.pending > base) fails.push(`${f}: 棘轮违反，pending ${counts.pending} > 基线 ${base}`);
  return { expected, counts };
}

function makeBase() {
  const cells = [];
  for (const e of ["E1", "E2"]) for (const q of QS) cells.push({ elem: e, q, status: "covered", clause: e === "E1" ? "R1" : "R2" });
  return {
    id: "LT-TEST",
    status: "pending-review",
    derivation: { elements: [{ id: "E1" }, { id: "E2" }] },
    rules: [{ id: "R1", statement: "test" }, { id: "R2", statement: "test" }],
    grid: { baseline: { pending: 0 }, cells },
  };
}

function selfTest() {
  const cases = [];
  const run = (name, mutate, shouldFail) => {
    const d = makeBase();
    mutate(d);
    const fails = [];
    validateStatuteGrid(d, "LT-TEST", fails);
    const failed = fails.length > 0;
    const ok = failed === shouldFail;
    console.log(`${ok ? "PASS" : "FAIL"}  STATUTE-GRID-SELFTEST  ${name}`);
    if (!ok) console.log(`  expected=${shouldFail ? "FAIL" : "PASS"} got=${failed ? "FAIL" : "PASS"} · ${fails[0] ?? ""}`);
    return ok;
  };
  cases.push(run("valid", () => {}, false));
  cases.push(run("missing-grid", (d) => { delete d.grid; }, true));
  cases.push(run("missing-cell", (d) => { d.grid.cells.pop(); }, true));
  cases.push(run("na-short", (d) => { d.grid.cells[0] = { elem: "E1", q: "Q1", status: "n/a", reason: "x" }; }, true));
  cases.push(run("covered-no-clause", (d) => { d.grid.cells[1] = { elem: "E1", q: "Q2", status: "covered" }; }, true));
  cases.push(run("pending-no-due", (d) => { d.grid.cells[2] = { elem: "E1", q: "Q3", status: "pending", owner: "w", gap: "0123456789" }; }, true));
  cases.push(run("dead-clause", (d) => { d.rules.push({ id: "R3", statement: "unused" }); }, true));
  cases.push(run("ratchet", (d) => { d.grid.baseline.pending = -1; d.grid.cells[3] = { elem: "E1", q: "Q4", status: "pending", owner: "w", due: "2027-01-01", gap: "0123456789" }; }, true));
  const all = cases.every(Boolean);
  console.log(`网格门负向自测：${cases.filter(Boolean).length}/${cases.length} 符合预期`);
  process.exit(all ? 0 : 1);
}

if (process.argv.includes("--self-test")) selfTest();

const fails = [];
let checked = 0;
if (!DIRS.some((d) => existsSync(d))) {
  console.log("SKIP  STATUTE-GRID  无法条草案目录");
  process.exit(0);
}
for (const dir of DIRS) {
  if (!existsSync(dir)) continue;
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".yaml"))) {
    const d = parseYaml(readFileSync(join(dir, f), "utf8"));
    if (d.status === "superseded" || d.status === "retired") continue;
    const res = validateStatuteGrid(d, f, fails);
    if (!res) continue;
    checked++;
    if (!fails.length) console.log(`PASS  STATUTE-GRID  ${f} · ${d.grid.cells.length}/${res.expected} 格 · covered ${res.counts.covered} · pending ${res.counts.pending} · n/a ${res.counts["n/a"]}`);
    for (const u of d.unexecuted ?? []) console.log(`NOTE  STATUTE-GRID  ${f}: ${u.rule}（${u.part}）尚无检查器 · owner ${u.owner} · due ${u.due}`);
  }
}
if (fails.length) { for (const x of fails) console.log(`FAIL  STATUTE-GRID  ${x}`); process.exit(1); }
if (!checked) { console.log("SKIP  STATUTE-GRID  无法条草案"); process.exit(0); }
console.log("PASS  STATUTE-GRID  全部法条网格通过");
