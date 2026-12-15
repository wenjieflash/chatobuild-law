#!/usr/bin/env node
/**
 * law-coverage 门（W8）：
 *  - 每个 accepted 法条规则必须有恰好一条 coverage 映射；
 *  - 每条映射至少一个 verifier；auto verifier 的脚本必须存在；
 *  - manual verifier 必须引用 manualProcedures 中定义的 owner/trigger/record；
 *  - consequence 非空；无覆盖/无路径即 FAIL。
 * 只读、零依赖；可传入 law 块根目录。
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "./lib/yaml-lite.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const raw = args.find((a) => !a.startsWith("--"));
const ROOT = raw ? (isAbsolute(raw) ? raw : resolve(process.cwd(), raw)) : join(HERE, "..");
const fails = [], oks = [];
const fail = (m) => fails.push(m);
const ok = (m) => oks.push(m);
const read = (p) => readFileSync(join(ROOT, p), "utf8");

let schema;
try { schema = JSON.parse(read("schema/law-coverage.schema.json")); }
catch (e) { console.log(`FAIL  LAW-COVERAGE  读取/解析 schema 失败：${e.message}`); process.exit(1); }
const sreq = new Set(schema.required ?? []);
for (const k of ["apiVersion", "kind", "version", "manualProcedures", "verifiers", "entries"]) {
  if (!sreq.has(k)) fail(`schema required 缺 ${k}`);
}
const entryReq = new Set(schema.properties?.entries?.items?.required ?? []);
for (const k of ["law", "rule", "verifiers", "consequence"]) if (!entryReq.has(k)) fail(`schema entry required 缺 ${k}`);
if (!schema.properties?.entries?.items?.properties?.verifiers?.minItems) fail("schema 要求 entries[].verifiers≥1");

let cov;
try { cov = parse(read("law-coverage.yaml")); }
catch (e) { console.log(`FAIL  LAW-COVERAGE  读取/解析 law-coverage.yaml 失败：${e.message}`); process.exit(1); }
if (cov?.kind !== "LawCoverage") fail("kind 应为 LawCoverage");
if (!Array.isArray(cov?.entries) || cov.entries.length === 0) fail("entries 缺失或为空");
const manuals = cov?.manualProcedures ?? {};
const verifiers = cov?.verifiers ?? {};
if (!Object.keys(manuals).length) fail("manualProcedures 为空");
if (!Object.keys(verifiers).length) fail("verifiers 为空");
for (const [id, v] of Object.entries(verifiers)) {
  if (!v || !["auto", "manual"].includes(String(v.type))) { fail(`verifier ${id} type 非法`); continue; }
  if (v.type === "auto") {
    if (!v.script || !existsSync(join(ROOT, v.script))) fail(`verifier ${id} 的 auto 脚本不存在：${v.script}`);
  } else {
    if (!v.procedure || !manuals[v.procedure]) fail(`verifier ${id} 的 manual 程序未定义：${v.procedure}`);
  }
}
for (const [id, p] of Object.entries(manuals)) {
  if (!p?.owner || !p?.trigger || !p?.record) fail(`manualProcedure ${id} 缺 owner/trigger/record`);
}

// collect accepted rules
const expected = new Map();
function scanDir(dir) {
  const full = join(ROOT, dir);
  if (!existsSync(full)) return;
  for (const n of readdirSync(full).filter((x) => x.endsWith(".yaml")).sort()) {
    const d = parse(readFileSync(join(full, n), "utf8"));
    if (d?.status !== "accepted") continue;
    const lid = String(d.id ?? "");
    const rules = [...(Array.isArray(d.rules) ? d.rules : []), ...(Array.isArray(d.clauses) ? d.clauses : [])];
    for (const r of rules) {
      const key = `${lid}#${r?.id}`;
      if (expected.has(key)) fail(`重复规则：${key}`);
      expected.set(key, { law: lid, rule: r?.id });
    }
  }
}
for (const dir of ["statutes", "corpus/statutes", "corpus/meta"]) scanDir(dir);
if (expected.size === 0) fail("未找到任何 accepted 规则");

const seen = new Map();
for (const [i, e] of (cov?.entries ?? []).entries()) {
  if (!e || typeof e !== "object") { fail(`entries[${i}] 非对象`); continue; }
  for (const k of ["law", "rule", "verifiers", "consequence"]) {
    if (e[k] === undefined || e[k] === null || (typeof e[k] === "string" && !e[k].trim())) fail(`entries[${i}] 缺 ${k}`);
  }
  const key = `${e.law}#${e.rule}`;
  if (seen.has(key)) fail(`重复覆盖：${key}`);
  seen.set(key, e);
  if (!expected.has(key)) fail(`覆盖了不存在/非 accepted 的规则：${key}`);
  const vs = Array.isArray(e.verifiers) ? e.verifiers : [];
  if (!vs.length) fail(`${key} 没有任何 verifier`);
  for (const v of vs) if (!verifiers[v]) fail(`${key} 引用未定义 verifier：${v}`);
  if (!String(e.consequence ?? "").trim()) fail(`${key} 缺 consequence`);
}
for (const [key, meta] of expected) {
  if (!seen.has(key)) fail(`accepted 规则缺覆盖：${key}（${meta.law} ${meta.rule}）`);
}

const autoCount = [...seen.values()].filter((e) => (e.verifiers ?? []).some((v) => verifiers[v]?.type === "auto")).length;
const manualOnly = [...seen.values()].filter((e) => !(e.verifiers ?? []).some((v) => verifiers[v]?.type === "auto")).length;
if (!fails.length) {
  ok(`accepted 规则 ${expected.size} 条，覆盖 ${seen.size} 条，无缺漏/多余`);
  ok(`有自动检查 ${autoCount} 条；仅人工复核 ${manualOnly} 条；每条均有 verifier 与 consequence`);
}
for (const m of oks) console.log(`PASS  LAW-COVERAGE  ${m}`);
for (const m of fails) console.log(`FAIL  LAW-COVERAGE  ${m}`);
if (fails.length === 0) console.log("PASS  LAW-COVERAGE  检查通过");
else console.log(`FAIL  LAW-COVERAGE  共 ${fails.length} 项失败`);
process.exit(fails.length ? 1 : 0);
