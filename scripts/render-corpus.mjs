#!/usr/bin/env node
/**
 * 法典骨架视图渲染器：corpus/index.yaml → docs/CORPUS.md
 * 目的：一眼看到「法体系长什么样、哪里是空的」，而不是从一堆块里推。
 * 确定性渲染（无时间戳），支持 --check 校验视图与源一致。
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "docs", "CORPUS.md");
const CHECK = process.argv.includes("--check");

import { parse } from "./lib/yaml-lite.mjs";

const corpus = parse(readFileSync(join(ROOT, "corpus/index.yaml"), "utf8"));
const MARK = { present: "✅ 已有", partial: "⚠️ 部分", missing: "❌ 空白", unanchored: "⚠️ 未挂靠", proposed: "📝 已出草案" };

const L = [];
L.push("<!-- GENERATED FILE — 改内容请改 corpus/index.yaml，然后运行 node scripts/render-corpus.mjs -->");
L.push("# 法典骨架", "");
L.push("> 由「主体关系 × 阶段」演绎得出，**不由现存块倒推**。");
L.push("> 骨架可演绎，条文必须由真实使用长出。", "");

L.push("## 为什么这样分", "");
L.push("分类的两条轴是**主体关系**与**阶段**，不是「有哪些部门（块）」：", "");
L.push("| 关系 | 之间 | 要回答什么 |");
L.push("|---|---|---|");
for (const r of corpus.derivation.relations) L.push(`| \`${r.id}\` | ${r.between} | ${r.asks} |`);
L.push("");
L.push(`**阶段**：${corpus.derivation.phases.join(" → ")}`, "");
L.push(`**归部规则**：${corpus.derivation.rule}`, "");

L.push("## 法系结构", "");
for (const layer of corpus.layers) {
  L.push(`### ${layer.id} · ${layer.name}`, "");
  L.push(`> ${layer.governs}`, "");
  L.push("| 部 | 名称 | 关系 | 状态 | 现有条款 |");
  L.push("|---|---|---|---|---|");
  for (const p of layer.parts) {
    const rel = (p.relations ?? []).join(" ") || "—";
    const existing = (p.existing ?? []).join(", ") || (p.source ?? p.proposal ?? p.why ?? "—");
    L.push(`| \`${p.id}\` | ${p.name} | ${rel} | ${MARK[p.status] ?? p.status} | ${existing} |`);
  }
  L.push("");
}

L.push("## 缺口汇总", "");
const s = corpus.summary;
L.push("| 层 | 已有 | 部分 | 空白 / 未挂靠 | 草案 |");
L.push("|---|---|---|---|---|");
for (const id of ["L1", "L2", "L3", "L4"]) {
  const v = s[id];
  L.push(`| ${id} | ${v.present ?? 0} | ${v.partial ?? 0} | ${(v.missing ?? 0) + (v.unanchored ?? 0)} | ${v.proposed ?? 0} |`);
}
L.push("");
L.push(`**判定**：${s.verdict}`, "");


// ── 统一完备性矩阵（两类完备性 × 五部法）──────────────────────────────
if (corpus.completeness?.statutes?.length) {
  const C = corpus.completeness;
  const MK = { grid: "✅ 网格", partial: "⚠️ 部分", none: "❌ 未做", proposed: "📝 仅提要素轴" };
  L.push(`## 完备性矩阵（两类 × ${C.statutes.length} 部）`, "");
  L.push("> **结构完备性**问「对象的要素是否都被规制」；**宪法一致性**问「宪法条款是否都被落实」。", "");
  L.push("| 部 | 对象 | 结构完备性 | 宪法一致性 |");
  L.push("|---|---|---|---|");
  for (const st of C.statutes) {
    const sDesc = `${MK[st.structural.status] ?? st.structural.status}` +
      (st.structural.cells ? ` ${st.structural.cells.covered}/${st.structural.cells.total}` : "");
    const cDesc = `${MK[st.constitutional.status] ?? st.constitutional.status}` +
      (st.constitutional.cells ? ` ${st.constitutional.cells.covered}/${st.constitutional.cells.total}` : "") +
      (st.constitutional.mapped ? ` 挂 ${st.constitutional.mapped.join(",")}` : "");
    L.push(`| \`${st.id}\` ${st.name} | ${st.object} | ${sDesc} | ${cDesc} |`);
  }
  L.push("");
  L.push(`**汇总**：${C.summary.cells.total} 格中完成 ${C.summary.cells.done} · 部分 ${C.summary.cells.partial} · 未做 ${C.summary.cells.none}`, "");
  L.push(`> ${C.summary.verdict.replace(/\n\s*/g, " ")}`, "");

  L.push("### 结构完备性：要素级现状", "");
  L.push("| 部 | 要素轴 | 逐要素状态 |");
  L.push("|---|---|---|");
  for (const st of C.statutes) {
    const axis = (st.structural.axis ?? []).join(" / ") || "—";
    let detail = MK[st.structural.status] ?? st.structural.status;
    if (st.structural.elements) {
      detail = st.structural.elements.map((e) => `${e.name}:${MK[e.status] ? MK[e.status].replace(/^[^ ]+ /, "") : e.status}`).join(" · ");
    } else if (st.structural.cells) {
      detail = `${MK[st.structural.status]} ${JSON.stringify(st.structural.cells)}`;
    }
    L.push(`| \`${st.id}\` | ${axis} | ${detail} |`);
  }
  L.push("");
  L.push("### 建议顺序（按缺口与成本）", "");
  for (const n of C.summary.nextByGapAndCost ?? []) L.push(`1. **${n.id}** — ${n.why}`);
  L.push("");
}

// ── 宪法一致性矩阵：条款 × 部 ─────────────────────────────────────────
if (corpus.completeness?.conformance) {
  const cf = corpus.completeness.conformance;
  const statutes = Object.keys(cf.byStatute);
  L.push("### 宪法一致性：条款 × 部", "");
  L.push(`> ${cf.note.replace(/\n\s*/g, " ")}`, "");
  L.push("| 条款 | " + statutes.join(" | ") + " | 覆盖数 |");
  L.push("|---|" + "---|".repeat(statutes.length) + "---|");
  for (const a of cf.articles) {
    const marks = statutes.map((id) => ((cf.byStatute[id] ?? []).includes(a) ? "✓" : "·"));
    const n = marks.filter((m) => m === "✓").length;
    L.push(`| \`${a}\` | ${marks.join(" | ")} | ${n || "**0**"} |`);
  }
  L.push("");
  const unc = cf.uncovered ?? [];
  L.push(unc.length ? `**无人覆盖：${unc.join(", ")}**` : "**每条宪法要求至少被一部覆盖。**", "");
}
// ── 主题法候选评估 ───────────────────────────────────────────────────
if (corpus.thematicCandidates?.candidates?.length) {
  const tc = corpus.thematicCandidates;
  L.push("### 主题法候选：为什么不再立第二部", "");
  L.push(`> ${tc.method.replace(/\n\s*/g, " ")}`, "");
  L.push("| 主题 | 子句 | 部数 | 最高包含度 | 判定 | 理由 |");
  L.push("|---|---|---|---|---|---|");
  for (const c of tc.candidates) {
    L.push(`| ${c.theme} | ${c.clauses} | ${c.statutes} | ${c.maxContainment} | **${c.verdict}** | ${c.why} |`);
  }
  L.push("");
  L.push(`> ${tc.conclusion.replace(/\n\s*/g, " ")}`, "");
}
L.push("## 现在该做什么（按立法视角，不按维护视角）", "");
L.push("1. **补宪法「权力与授权」章**（提案 `AMEND-001`）——它决定后面所有「谁有权」的问题");
L.push("2. **立「主体与授权法」与「责任与救济法」**——两部空白，且被其他所有部依赖");
L.push("3. 再把已有的领域规章挂靠宪法（converge 三套、map 两套）");
L.push("");
L.push("> 维护视角（先修哪个块）不是错的，只是应当排在立法视角之后。", "");

const content = L.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n";
if (CHECK) {
  const disk = existsSync(OUT) ? readFileSync(OUT, "utf8") : "";
  if (disk !== content) {
    console.error("FAIL  CORPUS  docs/CORPUS.md 与 corpus/index.yaml 不一致");
    console.error("修复：node scripts/render-corpus.mjs");
    process.exit(1);
  }
  console.log("PASS  CORPUS  法典骨架视图与源一致");
  process.exit(0);
}
mkdirSync(join(ROOT, "docs"), { recursive: true });
writeFileSync(OUT, content, "utf8");
console.log(`docs/CORPUS.md 已生成（${content.split("\n").length} 行）`);
