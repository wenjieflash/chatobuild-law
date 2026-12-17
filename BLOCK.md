# chatobuild-law · 块契约

> 一个**积木块**：能独立跑、能被宿主装、能单独开源。
> 形态对齐 DSH 的「一切即插件」：**块是发布/治理单位，插件是运行时单位**。

## 1. 它是什么

vibe coding 的宪法：**7 条必要条件 + 1 条检验律 + 修宪程序**。

治理对象是「人 + AI 协作做软件」这件事本身 → **包含所有块**（converge / judge / map / handoff / engine / release / intent / design）。
所以法律不能住在被治对象内部。

## 2. 块 ↔ DSH 插件的对应

| 我的概念 | DSH 的对应 | 关系 |
|---|---|---|
| `PROJECT.yaml`（块清单） | `skills/<id>/skill.yaml`（技能分发元数据） | **超集**：多出 layer / scope / maturity / openSourceStatus / provides |
| `id` | `skill.yaml#id` + `package.json#name` | 机械互转：`chatobuild-X` ↔ `@chatobuild/dsh-X` |
| `version` / `owner` / `license` | 三处同名或同义字段 | **必须一致**，由 `check-block.mjs` 校验 |
| `requires`（块间依赖） | `skill.yaml#requires.skills`（宿主服务依赖） | **不等同**：块间靠契约解耦，不靠 import |
| `hostAdapters[dsh]` | `package.json#dsh.bundle.patch` + `cordis.patch.yml` | 同 |
| `distribution.permissions` | `skill.yaml#permissions` | 法规块只声明 `fs.read` |
| — | `package.json#exports` / `index.js#apply(ctx)` | DSH 独有：运行时注入入口 |

**路径标准（2026-12-14 统一）**：技能清单在 `skills/<块 id>/skill.yaml`。
依据：DSH 已安装的 15 个技能全部是 `~/.dsh/skills/<id>/skill.yaml`；
旧布局 `skill/skill.yaml`（单数、不按 id 分目录）已废弃。

**结论：块清单不是新发明，是 DSH 插件清单的超集。** 新增的只有治理维度（层级/范围/成熟度/开源状态/对外契约）。

## 3. 它怎么被安装

```bash
# 作为 DSH 插件（首要宿主）
cd ~/.dsh && # 把本目录链接或复制为一个插件包
# cordis 补丁会 insert: @chatobuild/dsh-law
```

安装后它提供：
- **一个 skill**（`/law`）：告诉宿主何时该用宪法
- **零写权限**：只声明 `fs.read`——**只读在安装层面就是硬约束，不是口头承诺**

## 4. 它能独立做什么（`standalone.status: planned`）

已交付（自检）：
- `node scripts/check-block.mjs` —— 块清单一致性自检（8 项，零依赖；可对任意块运行）
- `node scripts/check-decomposition.mjs` —— 分解律自检（6 项：块=驱动力、无争驱动、债务已承认）

阶段作战图（`stages/` + 渲染器）已随开源规范迁至 release 块。

**判定器不在本块**：开源就绪（OS）、发布渠道（CH）、合规网格（grid）、自举（BOOT）
位于 `chatobuild-judge` 块（从 release 拆出的独立判定块）。理由：判定器的变更是 verification 驱动，不是 law 驱动；
且判定器与被告同仓会让外部无法分辨"规则错"还是"判定错"（A3）。

**权属口径**：Law 只定义规范与授权，不执行、不判定、不批准；Judge 独立执行已登记判据并产 evidence/verdict，不产批准；
Converge 拥有 Program / Workstream / Phase / WorkUnit 与 evidence plan / proof 计划，不拥有独立 verdict；
Design 拥有设计语义与能力编排，不拥有 Program / WorkUnit / verdict；人类 Owner 是唯一批准/否决主体。

**未交付就标 planned，不许标 delivered**（B7 会拦）。

## 5. 开源成熟度阶梯与闸门

| 级别 | 含义 |
|---|---|
| L0 | 本地可跑、自检绿 |
| **L1** | 无外部依赖、无内部路径、无密钥；别人 clone 后一条命令跑通 → **可开源** |
| L2 | 有宿主适配器 + 契约 schema + 版本化 |
| L3 | 有外部使用者与兼容性承诺 |

闸门 8 条（`check-block.mjs` B8 已机械拦截部分）：无密钥、无内部绝对路径、LICENSE 齐、README 5 分钟跑通、自检绿、依赖已声明、scope 已声明、版本化。

当前：**L0 · not-yet**。缺 `LICENSE`、`README.md`、`bin/cons-law.mjs`、`adapters/ci`。

## 6. 块自检（这就是「一切即插件」的验收）

```
$ npm run check
PASS  B1 id ↔ package name 可机械互转
PASS  B2 版本三处一致
PASS  B3 作者/许可证一致
PASS  B4 法规层必须只读（A3/A6 在安装层面成立）
PASS  B5 requires 与 skill.requires.skills 一致
PASS  B6 DSH 补丁可解析且指向本包
PASS  B7 不得声明尚未交付的入口（M0）
PASS  B8 成熟度与开源状态自洽
8/8 通过
PASS  K1 驱动闭集与块数一致
...
6/6 通过
```

**B7 抓过一次真实的虚报**：`standalone.entry` 指向不存在的 `bin/cons-law.mjs`，已经把 status 改成 `planned`。
**B8 抓过一次**：声称可开源但缺 LICENSE。

## 7. 与其它块

```
        chatobuild-law  (L1 法规 · 治理所有块 · 只读)
                    ▲ read-only
   ┌────────────┬───┴────────┬─────────────┬──────────┬──────────┐
converge      judge        map        handoff        engine        release
(流程与证据)  (判定)       (空间)     (上下文)       (能力)        (交付/开源规范)
intent        design
(意图正源)    (设计语义/能力编排)
                    ▲
                  DSH  ← 首要宿主（一切即插件）
```
