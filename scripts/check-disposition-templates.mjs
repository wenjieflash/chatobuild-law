#!/usr/bin/env node
/** 处置模板自检：模板必须可校验，否则它只是散文。 */
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const F = join(ROOT, "procedures/disposition-templates.yaml");
const text = existsSync(F) ? readFileSync(F, "utf8") : "";
const errors = [];

const blocks = text.split(/^  - id: /m).slice(1);
const ids = [];
for (const b of blocks) {
  const id = b.split("\n", 1)[0].trim();
  if (!id.startsWith("DT-") || id.startsWith("DT-R")) continue; // rules 段不算模板
  ids.push(id);
  for (const f of ["name:", "when:", "requiredFields:", "deadline:", "closedWhen:", "checker:"]) {
    if (!new RegExp(`^    ${f}`, "m").test(b)) errors.push(`${id}: 缺 ${f.replace(":", "")}`);
  }
  const rf = /requiredFields:\s*\[([^\]]+)\]/.exec(b);
  if (rf && rf[1].split(",").length < 3) errors.push(`${id}: requiredFields 过少（<3）`);
}
if (new Set(ids).size !== ids.length) errors.push(`模板 id 重复`);
// 每条规则必须带 why
const rules = text.split(/\n  - id: DT-R/).slice(1);
for (const r of rules) if (!/why:/.test(r)) errors.push(`规则缺 why`);
if (!/deadline:/.test(text)) errors.push("无任何期限要求：无期限的例外会永久滞留");

for (const e of errors) console.log(`FAIL  ${e}`);
console.log(`${errors.length ? "FAIL" : "PASS"}  处置模板：${ids.length} 个模板 · ${rules.length} 条规则`);
process.exit(errors.length ? 1 : 0);
