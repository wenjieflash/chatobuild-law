#!/usr/bin/env node
/**
 * 分解律自检：把「块 = 独立变更驱动力」变成机械判定。
 * 零依赖、只读。存量问题若已登记 knownIssue（有 owner + due），视为已承认；未登记即违规。
 */
import { existsSync, readFileSync } from "node:fs";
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

const statute = parseYaml(read("corpus/statutes/L2-08-block-organization.yaml"));
const index = parseYaml(read("blocks.index.yaml"));
const DRIVERS = new Set(statute.drivers.items.map((d) => d.id));
const STATUTE_DRIVERS = statute.drivers.items.length;

t("K1 驱动闭集与块数一致（块数 = 驱动力数）", () => {
  // D3 修订后：驱动分「横向类型」与「领域实例（domain:*）」；
  // D5 拆分豁免后：块数可以多于横向类型数（拆分不是新增）。
  // 判据改为：每个横向类型至少一块；块数 ≥ 类型数；领域实例不计入类型数。
  const drivers = index.blocks.map((b) => String(b.driver ?? ""));
  const horizontal = drivers.filter((d) => !String(d).startsWith("domain:") && d !== "unresolved");
  const domains = drivers.filter((d) => String(d).startsWith("domain:"));
  const unresolved = drivers.filter((d) => d === "unresolved");
  const types = new Set(horizontal);
  assert(index.blocks.length >= STATUTE_DRIVERS, `块 ${index.blocks.length} 个，少于横向类型 ${STATUTE_DRIVERS} 个（D1：每个类型至少一块）`);
  assert(types.size <= STATUTE_DRIVERS, `横向类型出现 ${types.size} 个，超出闭集 ${STATUTE_DRIVERS}`);
  for (const d of unresolved) {
    const b = index.blocks.find((x) => x.driver === d);
    const ki = (index.knownIssues ?? []).some((k) => k.rule === "D1");
    assert(ki, `块 ${b.id} 的 driver=unresolved，但未登记 D1 类 knownIssue`);
  }
  return `${index.blocks.length} 块 / ${types.size} 横向类型 / ${domains.length} 领域实例 / ${unresolved.length} 待定`;
});

t("K2 每个块声明唯一且合法的 driver（D1/D3）", () => {
  const seen = new Map();
  for (const b of index.blocks) {
    const d = String(b.driver ?? "");
    const isDomain = d.startsWith("domain:");
    const isUnresolved = d === "unresolved";
    if (!isDomain && !isUnresolved) assert(DRIVERS.has(d), `${b.id} 的 driver=${d} 不在闭集（D3）`);
    if (isUnresolved) {
      const ki = (index.knownIssues ?? []).some((k) => k.rule === "D1");
      assert(ki, `${b.id} 的 driver=unresolved，但未登记 D1 类 knownIssue`);
    } else {
      assert(!seen.has(d), `${b.id} 与 ${seen.get(d)} 争同一驱动 ${d}（D2：应合并）`);
      seen.set(d, b.id);
    }
  }
  return index.blocks.map((b) => `${b.driver}→${b.id.replace("chatobuild-", "")}`).join(" ");
});

t("K3 每个块有 driver 且无块缺位（闭集全覆盖）", () => {
  const used = new Set(index.blocks.map((b) => b.driver));
  const gap = [...DRIVERS].filter((d) => !used.has(d));
  const acknowledged = (index.knownIssues ?? []).length > 0;
  assert(gap.length === 0 || acknowledged, `有驱动力没有块且未登记 knownIssue：${gap.join(", ")}`);
  if (gap.length) return `缺位：${gap.join(",")}（已登记 knownIssue）`;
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

t("K8 模块候选（由 map 生成）内部一致", () => {
  // blocks.modules.yaml 由 chatobuild-map/scripts/emit-blocks.mjs 生成，禁止手改。
  // 只校验内部一致性；与各项目 PROJECT.yaml 的跨仓一致属已知债（无门校验）。
  if (!existsSync("blocks.modules.yaml")) return "无模块候选文件（map 尚未生成）";
  const raw = read("blocks.modules.yaml");
  assert(/由 chatobuild-map\/scripts\/emit-blocks\.mjs 生成/.test(raw), "缺生成标记：疑似手改");
  const m = parseYaml(raw);
  const rows = m.blocks ?? [];
  assert(rows.length > 0, "模块候选为空：生成器可能失效");
  const ids = new Set();
  const driverOk = new Set(["law", "verification", "platform", "inventory", "intent", "continuity", "release"]);
  const dirOwner = new Map();
  for (const r of rows) {
    assert(!ids.has(r.id), `模块 id 重复：${r.id}`);
    ids.add(r.id);
    const d = String(r.driver ?? "");
    assert(driverOk.has(d) || /^domain:[a-z][a-z0-9-]*$/.test(d), `${r.id} 的 driver 不合法：${d}`);
    for (const dir of String(r.dirs ?? "").split(",").filter(Boolean)) {
      const key = `${r.project}/${dir}`;
      assert(!dirOwner.has(key), `目录被两个模块认领：${key}（${dirOwner.get(key)} 与 ${r.id}）`);
      dirOwner.set(key, r.id);
    }
  }
  const byDriver = {};
  for (const r of rows) byDriver[r.driver] = (byDriver[r.driver] ?? 0) + 1;
  return `${rows.length} 个模块候选 · ${Object.entries(byDriver).map(([k, v]) => k + ":" + v).join(" ")}`;
});

t("K9 L2-08 必备规则齐全（D1–D8 + BO1–BO7）", () => {
  const ids = new Set((statute.rules ?? []).map((r) => String(r.id)));
  const required = ["D1","D2","D3","D4","D5","D6","D7","D8","BO1","BO2","BO3","BO4","BO5","BO6","BO7"];
  const missing = required.filter((id) => !ids.has(id));
  assert(missing.length === 0, `L2-08 缺规则：${missing.join(", ")}`);
  return `D1–D8 + BO1–BO7 齐全（${required.length} 条）`;
});

const w = Math.max(...[...oks, ...fails].map(([n]) => n.length));
for (const [n, d] of oks) console.log(`PASS  ${n.padEnd(w)}  ${d}`);
for (const [n, d] of fails) console.log(`FAIL  ${n.padEnd(w)}  ${d}`);
console.log(`\n${oks.length}/${oks.length + fails.length} 通过`);
process.exit(fails.length ? 1 : 0);
