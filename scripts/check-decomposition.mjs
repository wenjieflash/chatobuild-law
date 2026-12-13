#!/usr/bin/env node
/**
 * 分解律自检：把「块 = 独立变更驱动力」变成机械判定。
 * 零依赖、只读。存量问题若已登记 knownIssue（有 owner + due），视为已承认；未登记即违规。
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "./lib/yaml-lite.mjs";
import { versionLine } from "./lib/law-version.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const fails = [], oks = [];
console.log(versionLine());
const t = (n, fn) => { try { const d = fn(); oks.push([n, typeof d === "string" ? d : "ok"]); } catch (e) { fails.push([n, e.message]); } };
const assert = (c, m) => { if (!c) throw new Error(m); };

const statute = parseYaml(read("statutes/decomposition.statute.yaml"));
const index = parseYaml(read("blocks.index.yaml"));
const DRIVERS = new Set(statute.drivers.items.map((d) => d.id));
const STATUTE_DRIVERS = statute.drivers.items.length;

t("K1 驱动闭集与块数一致（块数 = 驱动力数）", () => {
  assert(index.blocks.length === STATUTE_DRIVERS, `块 ${index.blocks.length} 个，驱动力 ${STATUTE_DRIVERS} 个（D1/D5：应相等）`);
  return `${index.blocks.length} = ${STATUTE_DRIVERS}`;
});

t("K2 每个块声明唯一且合法的 driver（D1/D3）", () => {
  const seen = new Map();
  for (const b of index.blocks) {
    assert(DRIVERS.has(b.driver), `${b.id} 的 driver=${b.driver} 不在闭集（D3）`);
    assert(!seen.has(b.driver), `${b.id} 与 ${seen.get(b.driver)} 争同一驱动 ${b.driver}（D2：应合并）`);
    seen.set(b.driver, b.id);
  }
  return index.blocks.map((b) => `${b.driver}→${b.id.replace("chatobuild-", "")}`).join(" ");
});

t("K3 每个块有 driver 且无块缺位（闭集全覆盖）", () => {
  const used = new Set(index.blocks.map((b) => b.driver));
  const gap = [...DRIVERS].filter((d) => !used.has(d));
  assert(gap.length === 0, `有驱动力没有块：${gap.join(", ")}`);
  const missing = index.blocks.filter((b) => b.status === "missing").map((b) => b.id);
  if (missing.length) return `全覆盖，但缺位：${missing.join(",")}（已显式标记）`;
  return "全覆盖";
});

t("K4 每个 skill 必须落到某块，或是显式非块（D4）", () => {
  const nonBlock = new Set(["not-a-block", "obsolete"]);
  const bad = index.skills.filter((s) => !nonBlock.has(s.status) && (!s.driver || !s.target));
  assert(bad.length === 0, `未归属：${bad.map((s) => s.name).join(", ")}`);
  const misplaced = index.skills.filter((s) => s.status === "misplaced").map((s) => s.name);
  const homeless = index.skills.filter((s) => s.status === "homeless").map((s) => s.name);
  return `错位 ${misplaced.length} · 无家 ${homeless.length} · 非块 ${index.skills.filter((s) => nonBlock.has(s.status)).length}`;
});

t("K5 存量问题必须已登记（owner + due），未登记即违规", () => {
  const issues = new Map((index.knownIssues ?? []).map((i) => [i.id, i]));
  for (const i of issues.values()) {
    assert(i.owner && i.due, `${i.id} 缺 owner 或 due`);
  }
  const flagged = index.skills.filter((s) => s.knownIssue);
  const dangling = flagged.filter((s) => !issues.has(s.knownIssue));
  assert(dangling.length === 0, `引用了未登记的 knownIssue：${dangling.map((s) => `${s.name}→${s.knownIssue}`).join(", ")}`);
  const unacknowledged = index.skills.filter((s) => /duplicate|misplaced|obsolete|homeless/.test(s.status) && !s.knownIssue);
  assert(unacknowledged.length === 0, `存量问题未承认（应登记 knownIssue）：${unacknowledged.map((s) => s.name).join(", ")}`);
  return `${issues.size} 条已承认`;
});

t("K6 不得以「更纯/更清晰」为拆块理由（D7）", () => {
  const banned = ["更纯", "更清晰", "单一职责", "看起来独立", "职责单一"];
  const text = read("blocks.index.yaml");
  const hit = banned.filter((w) => text.includes(w));
  assert(hit.length === 0, `拆分说明命中禁用理由：${hit.join(", ")}`);
  return `禁用理由 ${banned.length} 个均未出现`;
});

t("K7 新块须声明互益性（D8）", () => {
  const missing = [];
  for (const b of index.blocks) {
    const m = b.mutual;
    if (!m) { missing.push(`${b.id}：缺 mutual 段`); continue; }
    if (m.root === true) continue;
    const improves = m.improves ?? [];
    if (improves.length === 0 && m.weak !== true) missing.push(`${b.id}：improves 为空且未标 weak=true`);
    for (const it of improves) if (!it.artifact) missing.push(`${b.id}：improves 项缺 artifact`);
  }
  assert(missing.length === 0, missing.join("; "));
  const root = index.blocks.filter((b) => b.mutual?.root === true).length;
  const weak = index.blocks.filter((b) => b.mutual?.weak === true).length;
  const strong = index.blocks.filter((b) => (b.mutual?.improves ?? []).length > 0).length;
  return `根 ${root} · 有产物替换 ${strong} · 显式 weak ${weak}`;
});

const w = Math.max(...[...oks, ...fails].map(([n]) => n.length));
for (const [n, d] of oks) console.log(`PASS  ${n.padEnd(w)}  ${d}`);
for (const [n, d] of fails) console.log(`FAIL  ${n.padEnd(w)}  ${d}`);
console.log(`\n${oks.length}/${oks.length + fails.length} 通过`);
process.exit(fails.length ? 1 : 0);
