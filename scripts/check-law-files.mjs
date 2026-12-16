#!/usr/bin/env node
/**
 * 法文件一致性门（W1）：
 *  1) statutes/*.yaml 与 corpus/statutes/*.yaml 可被 yaml-lite 完整解析（无 dropped/ignored）
 *  2) 值内未加引号的 "冒号+空格" 会被严格 YAML 解析器拒绝——提前判 FAIL
 *  3) 每份法有 id/title/status/owner，status 在闭集内，owner 非空
 *  4) statutes.index.yaml 与 statutes/*.yaml 的 id/status/covers 一一对应（无缺项/多项）
 *  5) corpus/index.yaml 的 L3 不再是块级规章，旧块规章已迁到 L4
 *
 * 零依赖、只读；可对任意 law 块路径运行：
 *   node scripts/check-law-files.mjs [root]
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseAudited } from "./lib/yaml-lite.mjs";
import { createValidator } from "./lib/json-schema-lite.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ARGS = process.argv.slice(2);
const LAW_IDX = ARGS.indexOf("--law");
const LAW_ARG = LAW_IDX >= 0 ? ARGS[LAW_IDX + 1] : null;
const RAW = ARGS.find((a, i) => !a.startsWith("--") && i !== LAW_IDX + 1);
const ROOT = RAW ? (isAbsolute(RAW) ? RAW : resolve(process.cwd(), RAW)) : join(HERE, "..");

const schemaValidator = createValidator(join(ROOT, "schema"));
const STATUSES = new Set(["draft", "proposed", "pending-review", "accepted", "superseded", "retired"]);
const fails = [];
const oks = [];
const fail = (m) => fails.push(m);
const ok = (m) => oks.push(m);
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const exists = (p) => existsSync(join(ROOT, p));
const listYaml = (dir) => {
  const full = join(ROOT, dir);
  if (!existsSync(full)) return [];
  return readdirSync(full).filter((n) => n.endsWith(".yaml")).sort();
};
const norm = (arr) => (Array.isArray(arr) ? arr.map(String).sort() : []);

/** 严格 YAML 的标量冒号检查：只拦「值内未加引号的 `: `」。 */
function scanStrictScalars(rel, text) {
  const lines = text.split("\n");
  let blockIndent = null;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].replace(/\s+$/u, "");
    if (!line.trim() || line.trimStart().startsWith("#")) continue;
    const indent = line.search(/\S/u);
    if (blockIndent !== null) {
      if (indent > blockIndent) continue;
      blockIndent = null;
    }
    const m = /^(\s*(?:-\s+)?[A-Za-z0-9_.-]+):\s+(.*)$/u.exec(line);
    if (!m) continue;
    const v = m[2].trim();
    if (!v) continue;
    if (/^[>|][-+]?$/u.test(v)) { blockIndent = indent; continue; }
    if (/^[\[{"'|>]/u.test(v)) continue;
    if (/: \S/u.test(v) || v.endsWith(":")) {
      fail(`${rel}:${i + 1}: 标量值含未加引号的 "冒号+空格"（严格 YAML 会解析失败；给值加引号）`);
    }
  }
}

const parseCache = new Map();
function parseFile(rel) {
  if (parseCache.has(rel)) return parseCache.get(rel);
  const text = read(rel);
  const topSeen = new Map();
  for (const [i, line] of text.split("\n").entries()) {
    const m = /^([A-Za-z][A-Za-z0-9_]*):/.exec(line);
    if (!m) continue;
    if (topSeen.has(m[1])) fail(`${rel}: 顶层键重复：${m[1]}（第 ${topSeen.get(m[1]) + 1} 行与第 ${i + 1} 行），会被解析器静默覆盖`);
    else topSeen.set(m[1], i);
  }
  scanStrictScalars(rel, text);
  let parsed;
  try {
    parsed = parseAudited(text);
  } catch (e) {
    fail(`${rel}: 解析异常：${e.message}`);
    parseCache.set(rel, null);
    return null;
  }
  if (parsed.dropped?.length) fail(`${rel}: 有未被解析器消费的行：${parsed.dropped.map((d) => d.line).join(", ")}`);
  if (parsed.ignored?.length) fail(`${rel}: 有被静默丢弃的内容：${parsed.ignored.map((d) => d.line).join(", ")}`);
  const d = parsed.value;
  if (!d || typeof d !== "object" || Array.isArray(d)) { fail(`${rel}: 顶层不是对象`); parseCache.set(rel, null); return null; }
  parseCache.set(rel, d);
  return d;
}

function validateLawFile(rel, d, category) {
  for (const e of schemaValidator.validate("statute.schema.json", d)) fail(`${rel}: schema ${e}`);
  for (const key of ["apiVersion", "kind", "id", "title", "status", "owner"]) {
    if (d[key] === undefined || d[key] === null || String(d[key]).trim() === "") fail(`${rel}: 缺字段 ${key}`);
  }
  if (d.apiVersion && d.apiVersion !== "chatobuild-law/v1") fail(`${rel}: apiVersion 应为 chatobuild-law/v1`);
  if (d.kind && !["Statute", "StatuteProposal"].includes(String(d.kind))) fail(`${rel}: kind 非法（${d.kind}）`);
  if (d.status && !STATUSES.has(String(d.status))) fail(`${rel}: status 非法（${d.status}）`);
  if (typeof d.id === "string" && !/^[A-Za-z][A-Za-z0-9.-]*$/u.test(d.id)) fail(`${rel}: id 格式非法（${d.id}）`);
  if (Array.isArray(d.amendments) && d.amendments.length) {
    const max = Math.max(...d.amendments.map((a) => Number(a.revision)));
    if (Number(d.revision) !== max) fail(`${rel}: revision 必须等于 amendments 最新 revision（revision=${d.revision}, amendments=${max}）`);
  }
  const rules = [...(Array.isArray(d.rules) ? d.rules : []), ...(Array.isArray(d.clauses) ? d.clauses : [])];
  if (rules.length === 0) fail(`${rel}: 缺少 rules/clauses`);
  for (const [i, rule] of rules.entries()) {
    if (!rule || rule.id === undefined || rule.statement === undefined) fail(`${rel}: 第 ${i + 1} 条缺 id/statement`);
  }
  if (category === "corpus" && !["L2", "L3"].includes(String(d.layer))) fail(`${rel}: corpus 法条 layer 须为 L2 或 L3（实为 ${d.layer}）`);
  if (category === "meta" && d.layer !== "L1") fail(`${rel}: corpus/meta 元法须有 layer: L1`);
  if (category === "corpus" && String(d.status) === "accepted") {
    const rat = d.ratification && typeof d.ratification === "object" ? d.ratification : null;
    const approver = String(rat?.countersignedBy ?? rat?.decidedBy ?? "");
    const ratOk = approver.includes("所有者");
    const note = String(d.status_note ?? "");
    const noteOk = /所有者/u.test(note) && /(通过|追认|裁定|批准)/u.test(note);
    const g1 = d.g1Approval && typeof d.g1Approval === "object" ? d.g1Approval : null;
    const g1Ok = /所有者/u.test(String(g1?.decidedBy ?? ""));
    if (!ratOk && !noteOk && !g1Ok) fail(`${rel}: status=accepted 但缺 owner 批准证据（ratification/g1Approval 含所有者，或 status_note 中所有者批准记录）`);
  }
  if (d.id === "L1-02") {
    const lf1 = rules.find((r) => r.id === "LF1");
    if (!Array.isArray(d.interpretations) || !d.interpretations.includes("INT-2026-12-15-P5-L3")) fail(`${rel}: L1-02 必须引用 owner 解释 INT-2026-12-15-P5-L3`);
    if (!lf1 || !String(lf1.statement ?? "").includes("INT-2026-12-15-P5-L3")) fail(`${rel}: LF1 必须引用 INT-2026-12-15-P5-L3`);
  }
  if (Array.isArray(d.interpretations)) {
    for (const id of d.interpretations) {
      const ip = join(ROOT, "governance", "interpretations", `${id}.md`);
      if (!existsSync(ip)) { fail(`${rel}: interpretations 文件不存在：governance/interpretations/${id}.md`); continue; }
      const it = readFileSync(ip, "utf8");
      for (const key of ["解释人", "依据", "生效日", "影响范围"]) {
        if (!it.includes(key)) fail(`${rel}: 解释记录 ${id} 缺字段 ${key}`);
      }
      if (!/wenjie|所有者/u.test(it)) fail(`${rel}: 解释记录 ${id} 缺 owner/解释人`);
    }
  }
  for (const [i, rule] of rules.entries()) {
    if (d.id === "L1-02" && (!Array.isArray(rule.covers) || rule.covers.length === 0)) fail(`${rel}: L1-02 规则 ${rule.id} 缺 covers`);
    if (Array.isArray(rule.covers)) for (const c of rule.covers) if (!/^(A[1-7]|P[1-7]|C1)$/.test(String(c))) fail(`${rel}: 规则 ${rule.id} covers 非法/悬空：${c}`);
  }
  if (category === "meta") {
    for (const [i, rule] of rules.entries()) {
      if (rule?.testable === undefined || rule?.testable === null || String(rule.testable).trim() === "") fail(`${rel}: 第 ${i + 1} 条缺少 testable`);
      if (rule?.consequence === undefined || rule?.consequence === null || String(rule.consequence).trim() === "") fail(`${rel}: 第 ${i + 1} 条缺少 consequence`);
    }
    const text = read(rel);
    const inversions = [
      /下位法[^。\n]{0,30}(?:优先|覆盖)[^。\n]{0,20}宪法/u,
      /(?:lower|subordinate)[^\n]{0,40}(?:override|prevail)[^\n]{0,30}constitution/iu,
    ];
    for (const re of inversions) if (re.test(text)) fail(`${rel}: 出现「下位法优先/覆盖宪法」的层级倒置表述`);
  }
  ok(`${rel} 解析/字段/状态/owner 通过`);
}

const categoryOf = (rel) => {
  if (rel.startsWith("statutes/")) return "statutes";
  if (rel.startsWith("corpus/statutes/")) return "corpus";
  if (rel.startsWith("corpus/meta/")) return "meta";
  return null;
};

// --law <file>：只校验单份法（W2/W3/W5/W7 验收用）
if (LAW_IDX >= 0) {
  if (!LAW_ARG) {
    fail("--law 缺路径");
  } else {
    const abs = isAbsolute(LAW_ARG) ? LAW_ARG : resolve(ROOT, LAW_ARG);
    const rel = relative(ROOT, abs).replaceAll("\\", "/");
    const category = categoryOf(rel);
    if (!category) fail(`--law 路径不在 statutes/、corpus/statutes/ 或 corpus/meta/：${rel}`);
    else if (!existsSync(abs)) fail(`--law 文件不存在：${rel}`);
    else {
      const d = parseFile(rel);
      if (d) validateLawFile(rel, d, category);
    }
  }
  for (const m of oks) console.log(`PASS  LAW-FILES  ${m}`);
  for (const m of fails) console.log(`FAIL  LAW-FILES  ${m}`);
  process.exit(fails.length ? 1 : 0);
}

const seenIds = new Map();
const files = [
  ...listYaml("statutes").map((n) => ({ rel: `statutes/${n}`, category: "statutes" })),
  ...listYaml("corpus/statutes").map((n) => ({ rel: `corpus/statutes/${n}`, category: "corpus" })),
  ...listYaml("corpus/meta").map((n) => ({ rel: `corpus/meta/${n}`, category: "meta" })),
];
if (files.length === 0) fail("找不到任何法文件（statutes/、corpus/statutes/ 或 corpus/meta/）");
const fileData = new Map();
for (const { rel, category } of files) {
  const d = parseFile(rel);
  if (!d) continue;
  validateLawFile(rel, d, category);
  if (typeof d.id === "string") {
    if (seenIds.has(d.id)) fail(`法条 id 重复：${d.id}（${seenIds.get(d.id)} 与 ${rel}）`);
    else seenIds.set(d.id, rel);
  }
  fileData.set(rel, d);
}

// statutes.index ↔ statutes/*.yaml
if (!exists("statutes.index.yaml")) {
  fail("缺少 statutes.index.yaml");
} else {
  const idx = parseFile("statutes.index.yaml");
  if (idx) {
    if (!Array.isArray(idx.statutes)) fail("statutes.index.yaml 缺 statutes 数组");
    const indexIds = new Set();
    const listedLocal = new Set();
    for (const entry of idx.statutes ?? []) {
      if (!entry || typeof entry !== "object") { fail("statutes.index 存在非对象条目"); continue; }
      if (indexIds.has(entry.id)) fail(`statutes.index id 重复：${entry.id}`);
      indexIds.add(entry.id);
      const isLocal = String(entry.location ?? "").startsWith("statutes/");
      if (!isLocal) continue;
      listedLocal.add(entry.location);
      if (!exists(entry.location)) { fail(`statutes.index 指向不存在的文件：${entry.location}`); continue; }
      const d = parseFile(entry.location);
      if (!d) continue;
      if (String(d.id) !== String(entry.id)) fail(`${entry.location}: 文件 id=${d.id} 与索引 id=${entry.id} 不一致`);
      if (String(d.status) !== String(entry.status)) fail(`${entry.location}: 文件 status=${d.status} 与索引 status=${entry.status} 不一致`);
      if (JSON.stringify(norm(d.covers)) !== JSON.stringify(norm(entry.covers))) fail(`${entry.location}: 文件 covers 与索引 covers 不一致`);
    }
    for (const n of listYaml("statutes")) {
      const rel = `statutes/${n}`;
      if (!listedLocal.has(rel)) fail(`statutes.index 未登记本地法文件：${rel}`);
    }
    ok(`statutes.index 与 statutes/*.yaml 的 id/status/covers 一致（本地文件 ${listYaml("statutes").length} 份）`);
  }
}

// corpus/index 的 L3/L4 迁移标记
if (!exists("corpus/index.yaml")) {
  fail("缺少 corpus/index.yaml");
} else {
  const corpus = parseFile("corpus/index.yaml");
  if (corpus) {
    const layers = Array.isArray(corpus.layers) ? corpus.layers : [];
    const l3 = layers.find((x) => x?.id === "L3");
    const l4 = layers.find((x) => x?.id === "L4");
    if (!l3) fail("corpus/index.yaml 缺 L3 层");
    if (!l4) fail("corpus/index.yaml 缺 L4 层（旧 L3 块级规章应迁入）");
    if (l3?.name !== "一般性法律") fail(`corpus/index.yaml L3 应为「一般性法律」，实为「${l3?.name}」`);
    if ((l3?.parts ?? []).some((p) => p?.block)) fail("corpus/index.yaml L3 仍含块级规章（有 block 字段），应迁入 L4");
    if (l4) ok("corpus/index.yaml L3=一般性法律、旧块级规章已迁 L4");
  }
}

for (const m of oks) console.log(`PASS  LAW-FILES  ${m}`);
for (const m of fails) console.log(`FAIL  LAW-FILES  ${m}`);
if (fails.length === 0) {
  console.log(`PASS  LAW-FILES  共有 ${files.length} 份法文件通过解析/字段/状态/owner/索引/层级校验`);
} else {
  console.log(`FAIL  LAW-FILES  共 ${fails.length} 项失败`);
}
process.exit(fails.length ? 1 : 0);
