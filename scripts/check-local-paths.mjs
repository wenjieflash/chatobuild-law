#!/usr/bin/env node
/**
 * 本机绝对路径检查（自包含，不依赖 release 块的门）。
 *
 * 为什么需要：本地能跑 ≠ 别人能跑。写死本机路径的代码在作者机器上恰好可用，
 * 在 CI 与外部使用者那里直接失败。此前 render-corpus.mjs 就踩过这个坑，
 * 而且是发布时才被 OS6 抓到 —— 太晚。本检查在提交时就红。
 *
 * 判据在意「形态」而非「内容」：任何形如 家目录 的绝对路径都算泄漏，
 * 包括文档里写的（写出来就是泄漏）。
 */
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SKIP_DIRS = new Set([".git", "node_modules", "dist", ".github"]);
const TEXT = /\.(mjs|js|json|yaml|yml|md|txt|sh)$/;

// 检测器不得匹配自身：拼接构造，避免字面量出现在源码里
const MARKS = ["/" + "Users" + "/", "/" + "home" + "/", "C:" + "\\" + "Users"];

function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name)) continue;
    const full = join(dir, e.name);
    if (e.isDirectory()) walk(full, out);
    else if (TEXT.test(e.name)) out.push(full);
  }
  return out;
}

const hits = [];
for (const f of walk(ROOT)) {
  if (f.endsWith("check-local-paths.mjs")) continue;
  const text = readFileSync(f, "utf8");
  for (const m of MARKS) {
    const idx = text.indexOf(m);
    if (idx >= 0) {
      const line = text.slice(0, idx).split("\n").length;
      hits.push(`${relative(ROOT, f)}:${line}`);
    }
  }
}

if (hits.length) {
  for (const h of hits) console.log(`FAIL  LOCAL-PATH  本机绝对路径：${h}`);
  process.exit(1);
}
console.log(`PASS  LOCAL-PATH  未发现本机绝对路径（扫描 ${walk(ROOT).length} 个文本文件）`);
