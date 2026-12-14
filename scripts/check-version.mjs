#!/usr/bin/env node
/**
 * 版本与复核门（执法委托）：本块不实现 V1/V2/V6/V7，委托 chatobuild-judge。
 *
 * 为什么委托而不自实现：法条（L2-05 版本递增 / 外部复核）是本块立的，
 * 执法应当留在 judge——否则"立法者同时执法"就取消了制衡（A3）。
 * 与 chatobuild-release 的 scripts/judge.mjs 同一策略：
 * 解析顺序 $JUDGE_DIR → 同级 ../chatobuild-judge → 失败关闭（不静默跳过）。
 *
 * 起因：本块此前**完全没有版本/复核门**，于是 0.9.0~0.12.0 五个版本
 * 在无外部复核记录的情况下被标为 published 也没人发现（跨块观察）。
 */
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..");
const ARGS = process.argv.slice(2);
const RAW = ARGS.find((a) => !a.startsWith("--"));
const TARGET = RAW ? (isAbsolute(RAW) ? RAW : resolve(process.cwd(), RAW)) : ROOT;

function findJudge() {
  const cands = [
    process.env.JUDGE_DIR,
    join(ROOT, "..", "chatobuild-judge"),
    join(ROOT, "..", "Personal", "Chatobuild", "..", "chatobuild-judge"),
  ].filter(Boolean);
  for (const c of cands) if (existsSync(join(c, "scripts", "check-version.mjs"))) return c;
  return null;
}

const judge = findJudge();
if (!judge) {
  console.error("FAIL  前置  找不到判定器块 chatobuild-judge（设 JUDGE_DIR）");
  console.error("理由：版本与复核的执法在 judge，不在本块；缺失即失败关闭，不静默跳过。");
  process.exit(1);
}
try {
  const out = execFileSync(process.execPath, [join(judge, "scripts", "check-version.mjs"), TARGET], {
    encoding: "utf8", stdio: "pipe",
  });
  process.stdout.write(out);
} catch (e) {
  process.stdout.write(String(e.stdout ?? ""));
  process.stderr.write(String(e.stderr ?? ""));
  process.exit(e.status ?? 1);
}
