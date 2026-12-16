/**
 * 法规身份：门的输出必须可归属——「这版结论检的是哪版规范、哪版执行器」。
 *
 * 三个指纹：
 *   law   = 宪法 revision
 *   rules = 全部法条规则的规范化哈希（id:statement 排序）
 *   gates = 执行器源码哈希（scripts/**\/*.mjs）
 *
 * 为什么需要：门不可被审计时，所有「通过」都只是作者自述（A3）。
 * 有指纹后，任何一方改动都能被识别为「结论过期」。
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "./yaml-lite.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const sha = (s) => createHash("sha256").update(s).digest("hex").slice(0, 12);

function walk(dir, out = []) {
  // 目标块可能没有 scripts/（如 fixtures 样本块）：按空集合处理，不崩
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, e.name);
    if (e.isDirectory()) walk(full, out);
    else if (e.name.endsWith(".mjs")) out.push(full);
  }
  return out;
}

function govWalk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, e.name);
    if (e.isDirectory()) govWalk(full, out);
    else if (/\.(ya?ml|md)$/u.test(e.name)) out.push(full);
  }
  return out;
}

function stable(v) {
  if (Array.isArray(v)) return v.map(stable);
  if (v && typeof v === "object") {
    const o = {};
    for (const k of Object.keys(v).sort()) o[k] = stable(v[k]);
    return o;
  }
  return v;
}

export function lawIdentity(at = ROOT) {
  const constitution = parseYaml(readFileSync(join(at, "constitution.v1.yaml"), "utf8"));
  // 法条可能分处多个根：领域法条在 statutes/，基本法在 corpus/statutes/。
  // 此前只读 statutes/，导致六部基本法（54 条）从未进入指纹——
  // 那意味着 V1/V2 无法察觉基本法的变更，属严重的归属缺陷（2026-12-13 修正）。
  const statuteRoots = ["statutes", join("corpus", "statutes"), join("corpus", "meta")];
  const statuteFiles = [];
  for (const dir of statuteRoots) {
    const full = join(at, dir);
    if (!existsSync(full)) continue;
    for (const f of readdirSync(full).filter((x) => x.endsWith(".yaml")).sort()) statuteFiles.push({ dir, name: f });
  }
  const ruleLines = [];
  const metaLines = [];
  for (const { dir, name } of statuteFiles) {
    const st = parseYaml(readFileSync(join(at, dir, name), "utf8"));
    if (String(st.status ?? "") === "superseded") continue;
    metaLines.push(`${st.id}:meta:${JSON.stringify(stable({ title: st.title ?? null, owner: st.owner ?? null, layer: st.layer ?? null, scope: st.scope ?? null, purpose: st.purpose ?? null, note: st.note ?? null, g1Approval: st.g1Approval ?? null, ownerApproval: st.ownerApproval ?? null, covers: st.covers ?? null, derivesFrom: st.derivesFrom ?? null, revision: st.revision ?? null, grid: st.grid ?? null, effectiveAt: st.effectiveAt ?? null, effectiveCondition: st.effectiveCondition ?? null, transition: st.transition ?? null, reviewDue: st.reviewDue ?? null, amendment: st.amendment ?? null, amendments: st.amendments ?? null }))}`);
    // 两种形态都计入：rules（领域法条）与 clauses（基本法）
    for (const r of [...(st.rules ?? []), ...(st.clauses ?? [])].slice().sort((a, b) => String(a.id).localeCompare(String(b.id)))) {
      ruleLines.push(`${st.id}:${r.id}:${st.revision ?? ""}:${r.statement}:${r.testable ?? ""}:${r.consequence ?? ""}:${(r.covers ?? []).join(",")}`);
    }
  }
  // 空规则集的哈希会与任何无法条的块相同（sha256("") = e3b0c442…）：
  // 把块 id 作为锚一起哈希，避免不同块指纹碰撞
  let blockAnchor = "unknown";
  try {
    blockAnchor = String(parseYaml(readFileSync(join(at, "PROJECT.yaml"), "utf8")).id ?? "unknown");
  } catch { /* 无清单则用 unknown */ }
  const executorFiles = walk(join(at, "scripts")).sort();
  const executorSource = executorFiles.map((f) => readFileSync(f, "utf8")).join("\n");
  const governanceFiles = govWalk(join(at, "governance")).sort();
  const governanceSource = governanceFiles.map((f) => readFileSync(f, "utf8")).join("\n");
  return {
    law: String(constitution.revision ?? "unknown"),
    rules: sha(blockAnchor + "\n" + [...metaLines, ...ruleLines].join("\n")),
    gates: sha(executorSource),
    governance: sha(blockAnchor + "\n" + governanceSource),
    ruleCount: ruleLines.length,
    executorCount: executorFiles.length,
  };
}

/** 一行归属声明，门输出的首行。 */
export function versionLine(at = ROOT) {
  const v = lawIdentity(at);
  return `law ${v.law} · rules ${v.rules} (${v.ruleCount} 条) · gates ${v.gates} (${v.executorCount} 个执行器)`;
}
