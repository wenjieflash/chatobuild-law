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
// skill 清单路径按块 id 推导（先读 PROJECT.yaml 拿 id，读不到则用目录名兜底）
// 兜底顺序：PROJECT.yaml#id → 目录名（无 PROJECT.yaml 时仍能定位 skill 清单，
// 否则报错会变成 "skills/?/skill.yaml"，等于用"缺件"掩盖"缺件"）
let _blockId = null;
try { _blockId = parseYaml(read("PROJECT.yaml")).id; } catch { _blockId = null; }
if (!_blockId) {
  const base = ROOT.replace(/\/+$/, "").split("/").pop();
  _blockId = base || null;
}
const SKILL_PATH = `skills/${_blockId ?? "?"}/skill.yaml`;
const SKILL_DIR = `skills/${_blockId ?? "?"}`;

// cordis 固定在根：块的形态是「根即插件」（与 B6 的断言一致）。
// 曾尝试"按 package.json#dsh.bundle.patch 解析位置"以兼容 skills/<id>/ 形态，
// 但 B6 仍要求根目录有 cordis.patch.yml —— 两处规则会互相矛盾，
// 所以选一个形态而不是兼容两个：**根即插件**。
const REQUIRED = ["PROJECT.yaml", "package.json", SKILL_PATH, "cordis.patch.yml"];
const missing = REQUIRED.filter((f) => !existsSync(join(ROOT, f)));
if (missing.length) {
  const w = Math.max(...REQUIRED.map((f) => f.length));
  for (const f of REQUIRED) {
    const okf = !missing.includes(f);
    console.log(`${okf ? "PASS" : "FAIL"}  PRE  ${f.padEnd(w)}  ${okf ? "存在" : "缺失"}`);
  }
  console.log("");
  console.log(`FAIL  前置  ${ROOT} 不是块：缺 ${missing.join(" / ")}`);
  console.log(`理由：块的「身份」由 PROJECT.yaml + package.json + ${SKILL_PATH} 三处表达，`);
  console.log("      安装补丁由 package.json#dsh.bundle.patch 声明（根或 skills/<id>/ 均可）；");
  console.log("      四者缺一，它就是目录而不是块。");
  console.log("注意：本门只产证据，不产批准（OS0）。");
  process.exit(1);
}

const project = parseYaml(read("PROJECT.yaml"));
const pkg = JSON.parse(read("package.json"));
const skill = parseYaml(read(SKILL_PATH));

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
  assert(existsSync(join(ROOT, "cordis.patch.yml")), "缺 cordis.patch.yml");
  assert(pkg.dsh?.bundle?.patch === "./cordis.patch.yml", "package.json 缺 dsh.bundle.patch");
  const patch = parseYaml(read("cordis.patch.yml"));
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

t("B9 插件入口真能加载（apply 可调用且注册出 skill）", () => {
  // 起因：law 自己的 index.js 把根目录算成 "../"（仓库上一级），
  // apply() 一调用就 ENOENT，而 check-block 当时只校验清单、不加载插件——
  // 于是「L1 可独立安装」这个声明与事实不符，却没有任何门能发现。
  // 验证的是**插件入口** index.js（「根即插件」形态），不是 standalone CLI
  const entry = "index.js";
  const entryAbs = join(ROOT, entry);
  assert(existsSync(entryAbs), `缺插件入口 ${entry}（根即插件形态要求根有 index.js）`);
  // 在子进程里真加载：apply(ctx) → 注册 provider → list() 至少 1 个 skill
  const probe = `
import(process.argv[1]).then(async (m) => {
  if (typeof m.apply !== "function") throw new Error("入口未导出 apply(ctx)");
  let provider;
  const ctx = { skills: { registerProvider: (fn) => { provider = fn; } } };
  m.apply(ctx);
  if (!provider) throw new Error("apply() 未注册 skills provider");
  const p = provider();
  const list = await p.list();
  if (!Array.isArray(list) || list.length === 0) throw new Error("provider.list() 返回空");
  const first = await p.get(list[0]);
  if (!first || typeof first.content !== "string" || first.content.length === 0)
    throw new Error("provider.get() 未返回正文");
  process.stdout.write(String(list.length));
}).catch((e) => { console.error(e.message); process.exit(1); });
`;
  const out = execFileSync(process.execPath, ["--input-type=module", "-e", probe, entryAbs], {
    encoding: "utf8", cwd: ROOT, timeout: 60000,
  });
  return `加载成功，注册 ${out.trim()} 个 skill`;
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
