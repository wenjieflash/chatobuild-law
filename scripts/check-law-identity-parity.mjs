#!/usr/bin/env node
/**
 * R4 一致性门：law 与 judge 对同一 law 仓必须算出同一 lawIdentity。
 * judge 路径：$JUDGE_DIR → 同级 ../chatobuild-judge → 失败关闭。
 */
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { lawIdentity as lawSide } from "./lib/law-version.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
function findJudge() {
  const cands = [
    process.env.JUDGE_DIR,
    join(ROOT, "..", "chatobuild-judge"),
    join(ROOT, "..", "Personal", "Chatobuild", "..", "chatobuild-judge"),
  ].filter(Boolean);
  for (const c of cands) if (existsSync(join(c, "scripts", "lib", "law-version.mjs"))) return c;
  return null;
}
const judge = findJudge();
if (!judge) {
  console.error("FAIL  LAW-IDENTITY-PARITY  找不到 chatobuild-judge（设 JUDGE_DIR）");
  process.exit(1);
}
const judgeMod = await import(pathToFileURL(join(judge, "scripts", "lib", "law-version.mjs")).href);
const a = lawSide(ROOT);
const b = judgeMod.lawIdentity(ROOT);
const keys = ["law", "rules", "gates", "governance", "ruleCount", "executorCount"];
const diffs = keys.filter((k) => a[k] !== b[k]);
console.log(JSON.stringify({ law: a, judge: b }, null, 2));
if (diffs.length) {
  console.log(`FAIL  LAW-IDENTITY-PARITY  差异字段：${diffs.join(", ")}`);
  process.exit(1);
}
console.log("PASS  LAW-IDENTITY-PARITY  law/judge lawIdentity 完全一致");
