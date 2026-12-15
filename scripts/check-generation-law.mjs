#!/usr/bin/env node
/**
 * 生成与产物法门（W7）：检查 L3-01 的 8 条规则、可判定性/后果，
 * 以及必须出现的生成契约关键要求；拒绝「指纹可选/静默丢弃」类表述。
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
const LAW = "corpus/statutes/L3-01-generation-and-artifacts.yaml";
const fails = [];
const oks = [];
const fail = (m) => fails.push(m);
const ok = (m) => oks.push(m);
let d;
try { d = parse(readFileSync(join(ROOT, LAW), "utf8")); }
catch (e) { console.log(`FAIL  GENERATION-LAW  读取/解析失败：${e.message}`); process.exit(1); }
if (d?.id !== "L3-01") fail(`id 应为 L3-01（实为 ${d?.id}）`);
if (d?.layer !== "L3") fail(`layer 应为 L3（实为 ${d?.layer}）`);
if (!d?.owner) fail("缺 owner");
if (!d?.status) fail("缺 status");
const rules = new Map((d?.rules ?? []).map((r) => [r?.id, r]));
const required = ["GEN1","GEN2","GEN3","GEN4","GEN5","GEN6","GEN7","GEN8"];
const missing = required.filter((id) => !rules.has(id));
if (missing.length) fail(`缺规则：${missing.join(", ")}`);
for (const id of required) {
  const r = rules.get(id);
  if (!r) continue;
  if (!String(r.statement ?? "").trim()) fail(`${id} 缺 statement`);
  if (!String(r.testable ?? "").trim()) fail(`${id} 缺 testable`);
  if (!String(r.consequence ?? "").trim()) fail(`${id} 缺 consequence`);
}
const tokens = [
  ["GEN1", ["确定性", "可复现"], "确定性与可复现"],
  ["GEN2", ["产物指纹", "身份"], "产物指纹/身份"],
  ["GEN3", ["来源", "谱系"], "来源与谱系"],
  ["GEN4", ["spec", "产物"], "spec→artifact 映射"],
  ["GEN5", ["不可变", "版本"], "不可变与版本"],
  ["GEN6", ["契约", "兼容"], "契约与兼容"],
  ["GEN7", ["独立", "证据"], "独立验证/证据"],
  ["GEN8", ["失败", "例外"], "失败/例外显式化"],
];
for (const [id, toks, why] of tokens) {
  const stmt = String(rules.get(id)?.statement ?? "");
  for (const t of toks) if (!stmt.includes(t)) fail(`${id} 缺关键要求（${why}）：${t}`);
}
const all = [...rules.values()].map((r) => String(r.statement ?? "")).join("\n");
const forbidden = [
  [/产物指纹[^。\n]{0,12}(?:可选|可省略|不需要)/u, "产物指纹可选/可省略"],
  [/允许[^。\n]{0,20}(?:静默丢弃|静默产出)/u, "允许静默丢弃/静默产出"],
  [/未知字段[^。\n]{0,12}(?:可|允许)[^。\n]{0,8}丢弃/u, "允许丢弃未知字段"],
];
for (const [re, why] of forbidden) if (re.test(all)) fail(`出现禁止性条款：${why}`);
if (!fails.length) {
  ok("L3-01 字段通过；GEN1–GEN8 齐全且含 testable/consequence");
  ok("确定性与可复现/产物指纹/来源/映射/不可变/契约兼容/独立验证/失败例外均覆盖");
  ok("未出现指纹可选/静默丢弃等条款");
}
for (const m of oks) console.log(`PASS  GENERATION-LAW  ${m}`);
for (const m of fails) console.log(`FAIL  GENERATION-LAW  ${m}`);
if (fails.length === 0) console.log("PASS  GENERATION-LAW  检查通过");
else console.log(`FAIL  GENERATION-LAW  共 ${fails.length} 项失败`);
process.exit(fails.length ? 1 : 0);
