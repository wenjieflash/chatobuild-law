/**
 * DSH 插件入口：把宪法块注入宿主。
 *
 * 本插件只做两件事：
 *   1. 注册一个 skill（告诉宿主「何时该用宪法」）
 *   2. 声明所需服务（inject），不实现任何执行逻辑
 *
 * 它不执行、不判定、不批准：只定义规范与授权；已登记判据由 chatobuild-judge 独立执行并产
 * evidence/verdict（不产批准），批准与否决只由人类 Owner 给出（A3：立法与判定分离）。
 * 它是只读的：不写被审对象（A6）。
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const name = "chatobuild-law";
export const inject = ["skills"];

const PROVIDER = "chatobuild-law";
const BUNDLED_SKILL_RANK = 650;
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/u;

function parseSkill(raw, skillPath) {
  const match = FRONTMATTER.exec(raw);
  if (!match) throw new Error(`${PROVIDER}: ${skillPath} missing YAML frontmatter`);
  const body = match[1];
  const field = (key) => (body.match(new RegExp(`^${key}:\\s*(.+)$`, "mu")) ?? [])[1];
  const skillName = field("name");
  const description = field("description");
  if (!skillName) throw new Error(`${PROVIDER}: ${skillPath} missing name`);
  if (!description) throw new Error(`${PROVIDER}: ${skillPath} missing description`);
  return {
    name: skillName,
    description,
    invocation: {
      modelInvocable: field("disable-model-invocation") !== "true",
      userInvocable: field("user-invocable") !== "false",
    },
    content: raw.slice(match[0].length).trim(),
  };
}

export function apply(ctx) {
  // 注意：这里必须是 "./"，不是 "../"。
// "../" 会指向本仓库的**上一级目录**（Projects/），导致 locator 落在仓库外，
// apply() 一调用就 ENOENT。这个错误此前没有任何门能发现——
// 因为 check-block 只校验清单，不加载插件。现已加 B9 判据。
  const root = fileURLToPath(new URL("./", import.meta.url));
  const locator = join(root, "skills", "chatobuild-law", "SKILL.md");
  const skill = parseSkill(readFileSync(locator, "utf8"), locator);
  const candidate = {
    ...skill,
    provider: PROVIDER,
    source: "bundled",
    rank: BUNDLED_SKILL_RANK,
    resourceBase: { kind: "directory", path: root },
    locator,
  };
  ctx.skills.registerProvider(() => ({
    name: PROVIDER,
    list: () => Promise.resolve([candidate]),
    async get(current, options = {}) {
      const raw = await import("node:fs/promises").then(({ readFile }) =>
        readFile(current.locator, { encoding: "utf8", signal: options.signal }),
      );
      const loaded = parseSkill(raw, current.locator);
      const { rank: _rank, locator: _locator, ...summary } = current;
      return { ...summary, content: loaded.content };
    },
  }));
}
