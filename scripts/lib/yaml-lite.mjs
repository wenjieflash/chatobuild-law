/**
 * 极简 YAML 子集解析器：只支持本块清单用到的结构
 * （块映射、序列、流式数组、双/单引号字符串、注释、行内注释）。
 *
 * 为什么自己写：块自检必须零依赖才能独立安装（开源闸门要求）。
 * 为防「解析器本身说谎」，check-block.mjs 会先断言解析结果的关键字段存在。
 */
export function parse(text) {
  const lines = text.split("\n").map((l) => l.replace(/\s+$/, "")).filter((l) => l && !l.trimStart().startsWith("#"));
  let i = 0;
  const unquote = (s) => {
    s = s.trim();
    if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) return s.slice(1, -1);
    return s.replace(/\s+#.*$/, "").trim();
  };
  const flow = (s) => {
    const inner = s.trim().replace(/^\[|\]$/g, "");
    if (!inner.trim()) return [];
    return inner.split(",").map((x) => unquote(x)).filter(Boolean);
  };
  function parseBlock(indent) {
    const first = lines[i];
    if (first === undefined) return null;
    if (first.trimStart().startsWith("- ")) {
      const arr = [];
      while (i < lines.length && lines[i].startsWith(" ".repeat(indent)) && lines[i].trimStart().startsWith("- ")) {
        const rest = lines[i].slice(indent + 2);
        if (/^[\w-]+:/.test(rest)) {
          lines[i] = " ".repeat(indent + 2) + rest;
          arr.push(parseBlock(indent + 2));
        } else {
          arr.push(unquote(rest));
          i++;
        }
      }
      return arr;
    }
    const obj = {};
    while (i < lines.length && lines[i].startsWith(" ".repeat(indent)) && !lines[i].trimStart().startsWith("- ")) {
      const line = lines[i];
      const m = /^([\w-]+):\s*(.*)$/.exec(line.trim());
      if (!m) { i++; continue; }
      const [, key, rawVal] = m;
      i++;
      if (rawVal.trim() === "") {
        const next = lines[i];
        if (next !== undefined && next.startsWith(" ".repeat(indent + 2))) obj[key] = parseBlock(indent + 2);
        else obj[key] = null;
      } else if (rawVal.trim().startsWith("[")) {
        obj[key] = flow(rawVal);
      } else {
        obj[key] = unquote(rawVal);
      }
    }
    return obj;
  }
  const result = parseBlock(0);
  return result ?? {};
}
