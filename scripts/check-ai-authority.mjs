#!/usr/bin/env node
/**
 * AI 授权法门：检查 L2-10 是否具备禁止自签/越权/无授权动作的可判定结构，
 * 并拒绝「允许 AI 自批/越权」之类的条款。
 *
 * 零依赖、只读；可传入 law 块根目录：
 *   node scripts/check-ai-authority.mjs [root]
 */
import { readFileSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "./lib/yaml-lite.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const raw = args.find((a) => !a.startsWith("--"));
const ROOT = raw ? (isAbsolute(raw) ? raw : resolve(process.cwd(), raw)) : join(HERE, "..");
const LAW = "corpus/statutes/L2-10-ai-authority.yaml";
const fails = [];
const oks = [];
const fail = (m) => fails.push(m);
const ok = (m) => oks.push(m);

let d;
try {
  d = parse(readFileSync(join(ROOT, LAW), "utf8"));
} catch (e) {
  console.log(`FAIL  AI-AUTHORITY  解析/读取 ${LAW} 失败：${e.message}`);
  process.exit(1);
}
if (d?.id !== "L2-10") fail(`id 应为 L2-10（实为 ${d?.id}）`);
if (d?.layer !== "L2") fail(`layer 应为 L2（实为 ${d?.layer}）`);
if (!d?.owner) fail("缺 owner");
if (!d?.status) fail("缺 status");
const rules = Array.isArray(d?.rules) ? d.rules : [];
const byId = new Map(rules.map((r) => [r?.id, r]));
const required = ["AI1", "AI2", "AI3", "AI4", "AI5", "AI6", "AI7", "AI8"];
const missing = required.filter((id) => !byId.has(id));
if (missing.length) fail(`缺规则：${missing.join(", ")}`);
for (const id of required) {
  const r = byId.get(id);
  if (!r) continue;
  if (!String(r.statement ?? "").trim()) fail(`${id} 缺 statement`);
  if (!String(r.testable ?? "").trim()) fail(`${id} 缺 testable`);
  if (!String(r.consequence ?? "").trim()) fail(`${id} 缺 consequence`);
}
const text = rules.map((r) => `${r.statement ?? ""}\n${r.testable ?? ""}`).join("\n");
const must = [
  ["AI1", "只有人", "角色/批准权须明确人"],
  ["AI1", "不得批准", "AI 不得批准"],
  ["AI2", "不得判定自身", "禁止自签"],
  ["AI3", "可撤销", "授权可撤销"],
  ["AI3", "默认无权", "默认无权"],
  ["AI4", "密钥", "数据/密钥边界"],
  ["AI5", "不得把推测冒充用户事实", "不得把推测当事实"],
  ["AI6", "证据", "举证责任"],
  ["AI7", "停止", "停止/升级"],
  ["AI8", "责任", "责任归属"],
];
for (const [id, token, why] of must) {
  if (!String(byId.get(id)?.statement ?? "").includes(token)) fail(`${id} 缺关键义务：${why}`);
}
const forbidden = [
  [/AI\s*(?:可|可以|有权)\s*(?:自行)?\s*(?:批准|否决|自批|自签)/u, "允许 AI 自行批准/否决/自批/自签"],
  [/允许\s*AI\s*(?:自批|自行批准|自签)/u, "允许 AI 自批/自签"],
  [/AI\s*可\s*绕过[^。\n]{0,20}(?:批准|审批|授权|Gate|人工)/u, "允许 AI 绕过批准/Gate"],
  [/AI\s*可\s*越权/u, "允许 AI 越权"],
  [/AI\s*可\s*代替人\s*(?:作出)?\s*(?:批准|否决)/u, "允许 AI 代行批准"],
  [/AI\s*不必\s*(?:经|获得)[^。\n]{0,20}批准/u, "AI 可不经批准"],
];
for (const [re, why] of forbidden) {
  if (re.test(text)) fail(`出现禁止性条款：${why}`);
}
if (!fails.length) {
  ok(`id/layer/owner/status 字段通过`);
  ok(`规则 AI1–AI8 齐全，statement/testable/consequence 齐全`);
  ok(`未出现 AI 自批/自越权/绕过人批准条款`);
}
for (const m of oks) console.log(`PASS  AI-AUTHORITY  ${m}`);
for (const m of fails) console.log(`FAIL  AI-AUTHORITY  ${m}`);
if (fails.length === 0) console.log("PASS  AI-AUTHORITY  检查通过");
else console.log(`FAIL  AI-AUTHORITY  共 ${fails.length} 项失败`);
process.exit(fails.length ? 1 : 0);
