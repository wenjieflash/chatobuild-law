/**
 * 把 law 的 release.* 规则覆盖映射委托给 judge 的自动门。
 * 判定仍在 chatobuild-judge，law 只做适配；不把实现搬进 law（A3 分离）。
 */
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL("../../", import.meta.url)));

function findJudge() {
  const cands = [
    process.env.JUDGE_DIR,
    join(ROOT, "..", "chatobuild-judge"),
    join(ROOT, "..", "Personal", "Chatobuild", "..", "chatobuild-judge"),
  ].filter(Boolean);
  for (const c of cands) if (existsSync(join(c, "scripts", "check-version.mjs"))) return c;
  return null;
}

export function runJudgeGate(script) {
  const args = process.argv.slice(2);
  if (!args.some((a) => !a.startsWith("--"))) {
    console.error("FAIL  前置  需要给出目标块目录");
    process.exit(1);
  }
  const judge = findJudge();
  if (!judge) {
    console.error("FAIL  前置  找不到判定器块 chatobuild-judge（设 JUDGE_DIR）");
    process.exit(1);
  }
  try {
    const out = execFileSync(process.execPath, [join(judge, "scripts", script), ...args], {
      encoding: "utf8", stdio: "pipe",
    });
    process.stdout.write(out);
  } catch (e) {
    process.stdout.write(String(e.stdout ?? ""));
    process.stderr.write(String(e.stderr ?? ""));
    process.exit(e.status ?? 1);
  }
}
