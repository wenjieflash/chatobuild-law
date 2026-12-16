#!/usr/bin/env node
/**
 * pending 覆盖草稿一致性门：
 *   - governance/coverage/pending-coverage-draft.yaml 必须覆盖所有 pending 规则
 *   - 不覆盖 accepted 规则、不出现不存在规则、每条 verifier 已定义
 *   - 草稿 status=draft；不改变 law-coverage 生效口径
 */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "./lib/yaml-lite.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const fails = [];
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const draftPath = "governance/coverage/pending-coverage-draft.yaml";
if (!existsSync(join(ROOT, draftPath))) {
  console.log(`FAIL  PENDING-COVERAGE  缺 ${draftPath}`);
  process.exit(1);
}
const cov = parse(read("law-coverage.yaml"));
const draft = parse(read(draftPath));
const defined = new Set(Object.keys(cov.verifiers ?? {}));
const expected = new Map();
for (const dir of ["corpus/statutes", "corpus/meta"]) {
  if (!existsSync(join(ROOT, dir))) continue;
  for (const f of readdirSync(join(ROOT, dir)).filter((x) => x.endsWith(".yaml"))) {
    const d = parse(read(join(dir, f)));
    if (d?.status !== "pending-review") continue;
    for (const r of [...(d.rules ?? []), ...(d.clauses ?? [])]) expected.set(`${d.id}#${r.id}`, true);
  }
}
if (draft?.kind !== "LawCoverageDraft") fails.push("kind 应为 LawCoverageDraft");
if (draft?.status !== "draft") fails.push("草稿 status 必须为 draft");
const seen = new Set();
for (const [i, e] of (draft?.entries ?? []).entries()) {
  const k = `${e.law}#${e.rule}`;
  if (seen.has(k)) fails.push(`重复草稿条目：${k}`);
  seen.add(k);
  if (!expected.has(k)) fails.push(`草稿覆盖了非 pending / 不存在的规则：${k}`);
  if (!Array.isArray(e.verifiers) || !e.verifiers.length) fails.push(`${k} 缺 verifiers`);
  for (const v of e.verifiers ?? []) if (!defined.has(v)) fails.push(`${k} 引用未定义 verifier：${v}`);
  if (!String(e.consequence ?? "").trim()) fails.push(`${k} 缺 consequence`);
}
for (const k of expected.keys()) if (!seen.has(k)) fails.push(`pending 规则缺草稿覆盖：${k}`);
if (fails.length) { for (const f of fails) console.log(`FAIL  PENDING-COVERAGE  ${f}`); process.exit(1); }
console.log(`PASS  PENDING-COVERAGE  草稿覆盖 ${seen.size}/${expected.size} 条 pending 规则；verifier 已定义；不改变 accepted 口径`);
