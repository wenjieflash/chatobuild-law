#!/usr/bin/env node
/**
 * law 指纹约定门（W5）：
 *  - schema/law-fingerprint.schema.json 必须要求 law/rules/gates 三指纹、verdict/status/issuedAt；
 *  - status 闭集含 current/expired；过期判定不得延续；
 *  - L2-04 必须有可执行的指纹/过期/独立证据/复核条款。
 * 零依赖、只读；可传入 law 块根目录。
 */
import { readFileSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "./lib/yaml-lite.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const raw = args.find((a) => !a.startsWith("--"));
const ROOT = raw ? (isAbsolute(raw) ? raw : resolve(process.cwd(), raw)) : join(HERE, "..");
const fails = [];
const oks = [];
const fail = (m) => fails.push(m);
const ok = (m) => oks.push(m);

let schema;
try { schema = JSON.parse(readFileSync(join(ROOT, "schema/law-fingerprint.schema.json"), "utf8")); }
catch (e) { console.log(`FAIL  LAW-FINGERPRINT  读取/解析 schema 失败：${e.message}`); process.exit(1); }
const req = new Set(schema.required ?? []);
for (const k of ["law", "rules", "gates", "verdict", "status", "issuedAt"]) {
  if (!req.has(k)) fail(`schema required 缺 ${k}`);
}
for (const k of ["law", "rules", "gates"]) {
  const p = schema.properties?.[k];
  if (!p || p.type !== "object" || !(p.required ?? []).includes("fingerprint")) fail(`schema 的 ${k} 必须要求 fingerprint`);
  if (!p?.properties?.fingerprint?.minLength) fail(`schema 的 ${k}.fingerprint 必须非空`);
}
const statusEnum = schema.properties?.status?.enum ?? [];
if (!statusEnum.includes("current") || !statusEnum.includes("expired")) fail("schema status 必须含 current 与 expired");
const verdictEnum = schema.properties?.verdict?.enum ?? [];
if (!verdictEnum.includes("pass") || !verdictEnum.includes("fail")) fail("schema verdict 必须含 pass 与 fail");

let law;
try { law = parse(readFileSync(join(ROOT, "corpus/statutes/L2-04-evidence-and-procedure.yaml"), "utf8")); }
catch (e) { fail(`读取/解析 L2-04 失败：${e.message}`); }
const rules = new Map((law?.rules ?? []).map((r) => [r?.id, r]));
for (const id of ["JD2", "JD3", "JD6", "JD7"]) {
  if (!rules.has(id)) fail(`L2-04 缺规则 ${id}`);
}
const text = (id) => String(rules.get(id)?.statement ?? "");
const must = [
  ["JD2", ["law", "rules", "gates", "指纹", "过期"], "三指纹与过期判定"],
  ["JD3", ["独立", "失效"], "证据独立与失效条件"],
  ["JD6", ["复核", "过期"], "复核与过期重判"],
  ["JD7", ["指纹", "过期", "不擦除"], "记录指纹/过期/不擦除"],
];
for (const [id, tokens, why] of must) {
  for (const token of tokens) if (!text(id).includes(token)) fail(`${id} 缺关键要求（${why}）：${token}`);
}
const forbidden = [
  [/无指纹[^。\n]{0,12}(?:也可|仍可|可以)[^。\n]{0,8}有效/u, "允许无指纹判定有效"],
  [/过期判定[^。\n]{0,12}(?:仍|继续|可以)[^。\n]{0,8}有效/u, "允许过期判定继续有效"],
  [/过期[^。\n]{0,12}继续沿用/u, "允许过期判定继续沿用"],
];
const all = [...rules.values()].map((r) => String(r.statement ?? "")).join("\n");
for (const [re, why] of forbidden) if (re.test(all)) fail(`出现禁止性条款：${why}`);
if (!fails.length) {
  ok("schema 要求 law/rules/gates 三指纹，status=current|expired，verdict=pass|fail");
  ok("L2-04 JD2/JD3/JD6/JD7 含三指纹/过期/独立证据/复核要求");
  ok("未出现无指纹或过期判定继续有效的条款");
}
for (const m of oks) console.log(`PASS  LAW-FINGERPRINT  ${m}`);
for (const m of fails) console.log(`FAIL  LAW-FINGERPRINT  ${m}`);
if (fails.length === 0) console.log("PASS  LAW-FINGERPRINT  检查通过");
else console.log(`FAIL  LAW-FINGERPRINT  共 ${fails.length} 项失败`);
process.exit(fails.length ? 1 : 0);
