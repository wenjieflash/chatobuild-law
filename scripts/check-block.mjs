#!/usr/bin/env node
/**
 * 块自检：三份清单必须彼此一致，且不得声明尚未交付的东西。
 *
 * 起因：块的「身份」被三处表达 —— PROJECT.yaml（块清单）、package.json（npm/DSH 安装）、
 * skills/<id>/skill.yaml（DSH 技能分发）。三处漂移 = 同一事实多种说法（A1 违反）。
 *
 * 路径标准（2026-12-14 统一）：**skills/<块 id>/skill.yaml**
 *   依据：DSH 已安装的 15 个技能全部是 ~/.dsh/skills/<id>/skill.yaml；
 *   旧布局 skill/skill.yaml（单数、不按 id 分目录）已废弃，本门不再接受。
 * 本脚本把它变成机械检查，而不是靠记得同步。
 *
 * 零依赖，只读。
 */
import { existsSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, isAbsolute, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "./lib/yaml-lite.mjs";
import { versionLine } from "./lib/law-version.mjs";

const HERE = join(dirname(fileURLToPath(import.meta.url)), "..");
// 允许对任意块运行：node check-block.mjs <块目录>
const ARGS = process.argv.slice(2);
const RAW = ARGS.find((a) => !a.startsWith("--"));
const ROOT = RAW ? (isAbsolute(RAW) ? RAW : join(process.cwd(), RAW)) : HERE;
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const fails = [];
console.log(versionLine());
const oks = [];
const t = (name, fn) => {
  try {
    const d = fn();
    oks.push([name, typeof d === "string" ? d : "ok"]);
  } catch (e) {
    fails.push([name, e.message]);
  }
};
const assert = (c, m) => { if (!c) throw new Error(m); };

// 前置：被判对象必须先是"块"。缺件要报 FAIL 并说清缺什么，**不能崩**。
// 这条是 2026-12-14 判 chatobuild-engine 时暴露的：它没有 package.json，
// 于是本脚本 ENOENT 崩栈——判据崩溃比判定失败更坏，因为它看起来"没跑过"。
// ── 身份位置由块清单声明，判据不猜 ────────────────────────────────
// 三种形态都由同一个机制覆盖：
//   ① 单包块（law / judge / map / release）：distribution 省略或指向根
//   ② 多包仓库（handoff）：distribution.packageJson 指向 packages/dsh-handoff/package.json
// 声明缺失时才回退到约定（根 package.json + skills/<id>/skill.yaml）。
const _proj = (() => { try { return parseYaml(read("PROJECT.yaml")); } catch { return {}; } })();
const _blockId = _proj?.id ?? ROOT.replace(/\/+$/, "").split("/").pop();
const _dist = _proj?.distribution ?? {};
const PKG_PATH = _dist.packageJson ?? "package.json";
const PKG_DIR = PKG_PATH.includes("/") ? PKG_PATH.slice(0, PKG_PATH.lastIndexOf("/")) : "";
const SKILL_PATH = _dist.skillManifest ?? `skills/${_blockId}/skill.yaml`;
const CORDIS_PATH = _dist.cordisPatch ?? "cordis.patch.yml";
const _read = (p) => readFileSync(join(ROOT, p), "utf8");

// 前置缺件检查：缺件必须报 FAIL 并说清缺什么，**不能崩**。
// （2026-12-14 判 engine 时暴露：缺 package.json 导致 ENOENT 崩栈，
//  判据崩溃比判定失败更坏——它看起来像"没跑过"。）
const REQUIRED = ["PROJECT.yaml", PKG_PATH, SKILL_PATH, CORDIS_PATH];
const _missing = REQUIRED.filter((f) => !existsSync(join(ROOT, f)));
if (_missing.length) {
  const w = Math.max(...REQUIRED.map((f) => f.length));
  for (const f of REQUIRED) {
    const okf = !_missing.includes(f);
    console.log(`${okf ? "PASS" : "FAIL"}  PRE  ${f.padEnd(w)}  ${okf ? "存在" : "缺失"}`);
  }
  console.log("");
  console.log(`FAIL  前置  ${ROOT} 不是块：缺 ${_missing.join(" / ")}`);
  console.log("理由：块的「身份」由 PROJECT.yaml + package.json + 技能清单三处表达，");
  console.log("      安装补丁由 distribution.cordisPatch 声明（缺省根 cordis.patch.yml）；");
  console.log("      四者缺一，它就是目录而不是块。");
  console.log("注意：本门只产证据，不产批准（OS0）。");
  process.exit(1);
}

const project = parseYaml(read("PROJECT.yaml"));
const pkg = JSON.parse(_read(PKG_PATH));
const skill = parseYaml(_read(SKILL_PATH));

t("B1 id ↔ package name 可机械互转", () => {
  assert(project.id === "chatobuild-" + pkg.name.split("/").pop().replace(/^dsh-/, ""), `PROJECT.id=${project.id} 与 package.name=${pkg.name} 不互转`);
  assert(skill.id === project.id, `skill.id=${skill.id} ≠ PROJECT.id=${project.id}`);
  return `${project.id} ↔ ${pkg.name}`;
});

t("B2 版本三处一致", () => {
  assert(project.version === pkg.version, `PROJECT ${project.version} ≠ package ${pkg.version}`);
  assert(skill.version === project.version, `skill ${skill.version} ≠ PROJECT ${project.version}`);
  return project.version;
});

t("B3 作者/许可证一致", () => {
  assert(skill.author === project.owner, `skill.author=${skill.author} ≠ PROJECT.owner=${project.owner}`);
  assert(pkg.license === project.license, `package.license=${pkg.license} ≠ PROJECT.license=${project.license}`);
  return `${project.owner} · ${project.license}`;
});

t("B4 法规层必须只读（A3/A6 在安装层面成立）", () => {
  const perms = skill.permissions ?? [];
  assert(perms.length > 0, "skill.permissions 为空：未声明即默认可写");
  const write = perms.filter((p) => /write|exec|process\.local-cli/.test(p));
  const isLaw = String(project.layer ?? "").startsWith("L1");
  if (isLaw) {
    assert(write.length === 0, `法规块声明了写/执行权限：${write.join(", ")}`);
    return `${perms.join(", ")}（法规层：只读）`;
  }
  return `${perms.join(", ")}（非法规层：允许写，但必须声明）`;
});

t("B5 requires 与 skill.requires.skills 一致", () => {
  const a = [...(project.requires ?? [])].sort().join(",");
  const b = [...(skill.requires?.skills ?? [])].sort().join(",");
  assert(a === b, `PROJECT.requires=[${a}] ≠ skill.requires.skills=[${b}]`);
  const inbound = (project.integration?.consumes ?? []).length;
  assert(inbound === 0, `法规块不得消费任何块（方向应为 outbound-only），当前 consumes=${inbound}`);
  return a === "" ? "无依赖（法规层正确）" : a;
});

t("B6 DSH 补丁可解析且指向本包", () => {
  // 补丁位置同样按声明解析（CORDIS_PATH），不硬编码根目录——
  // 多包仓库（handoff）的补丁在 packages/dsh-handoff/ 下。
  assert(existsSync(join(ROOT, CORDIS_PATH)), `缺安装补丁 ${CORDIS_PATH}`);
  const declared = pkg.dsh?.bundle?.patch;
  assert(declared, `${PKG_PATH} 缺 dsh.bundle.patch`);
  // 声明的 relative 路径应指向同一个文件（相对 package.json 所在目录）
  const resolved = PKG_DIR ? join(PKG_DIR, declared) : declared;
  assert(resolved === CORDIS_PATH || existsSync(join(ROOT, resolved)),
    `dsh.bundle.patch=${declared} 解析为 ${resolved}，与 distribution.cordisPatch=${CORDIS_PATH} 不一致`);
  const patch = parseYaml(read(CORDIS_PATH));
  const names = patch.flatMap((x) => (x.insert ?? []).map((i) => i.name));
  assert(names.includes(pkg.name), `补丁未指向 ${pkg.name}，实际：${names.join(",")}`);
  return names.join(",");
});

t("B7 不得声明尚未交付的入口（M0）", () => {
  const st = project.standalone ?? {};
  assert(st.status, "standalone.status 缺失（planned / delivered）");
  if (st.status === "delivered") assert(existsSync(join(ROOT, st.entry)), `声明 delivered 但 ${st.entry} 不存在`);
  if (st.status === "planned") return `planned：${st.entry}（尚未交付，符合声明）`;
  return "delivered 且文件存在";
});

t("B9 插件入口真能加载（apply 可调用且注册出东西）", () => {
  // 起因：law / release / converge 三个插件都写成 `new URL("../")`——
  // 根目录算到仓库上一级，apply() 一调用就 ENOENT。三个插件的 bug 一模一样，
  // 而当时 check-block 只校验清单、不加载插件，所以没人发现。
  //
  // 口径（2026-12-14 修正）：不限定"注册 skill"。
  // DSH 插件可以注册 skills / tools / commands / inject，handoff 就是注册 tools 的。
  // 判据是「apply 能跑通且至少注册了一件事」，不是「必须是 skill provider」。
  const dist = project.distribution ?? {};
  // 目录推导：无斜杠时 pkgDir 必须为空（写成 replace(/\/[^/]+$/) 会把文件名留下 →
  // 得到 "package.json/index.js" 这种不存在的入口，判据自己把块判错）
  const pkgPath = String(dist.packageJson ?? "package.json");
  const pkgDir = pkgPath.includes("/") ? pkgPath.slice(0, pkgPath.lastIndexOf("/")) : "";
  const entry = dist.entry ?? (pkgDir ? `${pkgDir}/index.js` : "index.js");
  const entryAbs = join(ROOT, entry);
  assert(existsSync(entryAbs), `缺插件入口 ${entry}`);
  const probe = `
const reg = [];
const mk = (ns) => ({ register: (x) => reg.push(ns + ":" + (x && (x.name || x.id) || "anon")) });
const ctx = {
  skills: { registerProvider: () => reg.push("skills:provider") },
  tools: mk("tools"), commands: mk("commands"), routes: mk("routes"),
  inject: () => reg.push("inject"),
  logger: { info(){}, warn(){}, error(){}, debug(){}, child(){ return this; } },
};
const m = await import(process.argv[1]);
if (typeof m.apply !== "function") throw new Error("入口未导出 apply(ctx)");
m.apply(ctx, {});
if (reg.length === 0) throw new Error("apply() 未注册任何东西（skills/tools/commands 都没有）");
process.stdout.write(String(reg.length) + "|" + reg.slice(0, 3).join(","));
`;
  const out = execFileSync(process.execPath, ["--input-type=module", "-e", probe, entryAbs], {
    encoding: "utf8", cwd: ROOT, timeout: 60000, stdio: ["ignore", "pipe", "pipe"],
  }).trim();
  const [n, sample] = out.split("|");
  return `加载成功，注册 ${n} 项（${sample}）`;
});

t("B8 成熟度与开源状态自洽", () => {
  assert(["L0-runnable-locally", "L1-independently-installable", "L2-host-adapter-ready", "L3-external-users"].includes(project.maturity), `maturity 非法：${project.maturity}`);
  if (project.openSourceStatus !== "not-yet") {
    assert(existsSync(join(ROOT, "LICENSE")), "声明可开源但缺 LICENSE");
    assert(existsSync(join(ROOT, "README.md")), "声明可开源但缺 README.md");
  }
  return `${project.maturity} · ${project.openSourceStatus}`;
});

const w = Math.max(...[...oks, ...fails].map(([n]) => n.length));
for (const [n, d] of oks) console.log(`PASS  ${n.padEnd(w)}  ${d}`);
for (const [n, d] of fails) console.log(`FAIL  ${n.padEnd(w)}  ${d}`);
console.log(`\n${oks.length}/${oks.length + fails.length} 通过`);
process.exit(fails.length ? 1 : 0);
