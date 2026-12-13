# 外部复核记录（BOOT-2）

> **注记（2026-12-13）**：本记录发生于块改名前（当时 id 为 `chatobuild-constitution`）。
> 按 A5 不可变原则保留原文，不改写历史；现 id 为 `chatobuild-law`。

> 本文件是**记录**，不是渲染产物：保存一次真实发生的外部执行结果。
> 按 OS0/BOOT-2，发布批准只能由作者以外的人给出；本文件记录判定是否已发生。

## 复核依据的规范版本

```
specTag: v0.2.0
specRepo: https://github.com/wenjieflash/chatobuild-release.git
```

外部复核实际使用的规范版本为 `chatobuild-release v0.2.0`（已批准发布版），
指纹 `rules cf3b4b94b82e` · `gates 4112542d6aae` 可归属到该 tag。

此后 release 发布了 v0.3.0（新增 GATE-PIN「判定必须钉住已发布版本」）。
本块在 v0.3.0 下同样通过（作者侧已验证）；外部可在下次复核时改用 v0.3.0。

## 复核者

`wenjie`，以**作者以外的身份**执行：只运行命令、读取输出。

## 时间与环境

- 日期：2026-12-13
- 环境：macOS 26 终端（`ttys000`）
- Node 版本：**未记录**（复核者未提供 `node -v`）

## 复核方式（第一步：自检）

```bash
git clone https://github.com/wenjieflash/chatobuild-constitution.git
cd chatobuild-constitution && npm run audit
```

## 复核者原始输出（摘要）

```
law 0.1.0 · rules bde652b51427 (7 条) · gates e0c930be3068 (6 个执行器)

B1–B8  8/8 通过
K1–K6  6/6 通过
GATE-LOCK  6 个门脚本与锁一致，无未登记脚本
GATE-TAMPER 篡改 scripts/check-block.mjs 首字节被检出
```

## 这一步证明了什么 / 没证明什么

| 证明了 | 没证明 |
|---|---|
| 本块自检可被外部复现（指纹 `bde652b51427` / `e0c930be3068`） | 「够不够格开源」——那要用 release 块的规范判 |
| 门锁未被篡改 | 契约↔实现、文档↔实现等 OS 条款 |
| 块清单与分解律自洽 | 发布渠道 CH 条款 |

**判定器与被判定者分离**是刻意的：本块不能自带裁判。

## 复核方式（第二步：规范判定）

```bash
node ../chatobuild-release/scripts/check-oss.mjs .
node ../chatobuild-release/scripts/check-release.mjs .
node ../chatobuild-release/scripts/check-bootstrap.mjs .
```

## 复核者原始输出（第二步）

```
law 0.1.0 · rules cf3b4b94b82e (29 条) · gates 4112542d6aae (14 个执行器)

OS1 … OS16   开源就绪：15/15
CH0 … CH5    发布渠道就绪：6/6
BOOT-1       PASS  本块未为自身定义例外（扫描 24 个文件）
```

## 重要：使用的是哪一版规范

复核者机器上已存在 `../chatobuild-release` 克隆（`git clone` 因目录已存在而跳过），
因此用的是该克隆的状态。其指纹为：

```
rules cf3b4b94b82e · gates 4112542d6aae
```

这与 **chatobuild-release v0.2.0（已批准发布的那一版）** 的指纹一致。

| | 指纹 |
|---|---|
| 本次复核所用（= release v0.2.0） | `rules cf3b4b94b82e` · `gates 4112542d6aae` |
| release 当前 main | `rules 352a44673353` · `gates cd2b738af4fc` |

**这其实是正确做法**：判定应当钉住一个**已批准发布**的规范版本，而不是作者本地未发布的改动。
当前 main 比 v0.2.0 多了「OS10 余量需说明理由」这一更严条款；本块契约 7/7 无余量，
在更严条款下同样通过（作者侧验证，外部可复现）。

## 暴露的规范缺口

**「判定用了哪一版规范」目前没有被强制。**

`run-audit` 会打印指纹，但没有任何规则要求结论必须注明**已发布的版本号（tag）**，
也没有检查该 tag 是否存在。本次若不是人工核对，无法事后确认"用的是 v0.2.0 还是本地改动"。

建议（未实施）：新增一条规则，要求复核结论必须引用一个**存在且已发布**的规范 tag。

## 判定状态

| 项 | 状态 |
|---|---|
| 自检外部复现 | ✅ 已通过（2026-12-13） |
| 规范判定外部复现 | ✅ **已通过**（2026-12-13，依据 release v0.2.0） |
| BOOT-2 条件 | ✅ 满足（判定由作者以外的人执行，双方指纹可归属且一致） |
| 发布批准 | ✅ **已给出**（2026-12-13，见下） |

## 发布批准

| 项 | 内容 |
|---|---|
| 决定 | **批准发布** |
| 批准人 | `wenjie`（项目所有者） |
| 依据 | 自检与规范判定两步均由外部复现且指纹一致；BOOT-1/BOOT-2 条件满足 |
| 指示原文 | 「先补规则 → 一起切 v0.3.0 发布」 |
| 范围 | 允许他人依赖本块；公开仓库继续公开 |
| 版本 | `v0.3.0` |

历史：批准前 `openSourceStatus` 为 `not-yet`，作者（AI）未自行填写该字段。

## v0.6.0 复核（2026-12-13）

**方式**：外部执行者从公开仓库**重新 clone**（非作者工作目录），跑自检 + 由 release 块判定。

| 步 | 命令 | 结果 |
|---|---|---|
| 1 | `npm run audit` | 8/8 · 6/6 · GATE-LOCK 11 · CORPUS · STATUTE-GRID 49/49（covered 38 · pending 0）· LOCAL-PATH 40 文件 · GRID 49/49 |
| 2 | `check-oss .`（在 release 块执行） | 开源就绪 **16/16** |
| 3 | `check-release .` | 发布渠道 **6/6** |
| 4 | `check-authority .` | 主体与授权 **4/4** · 发言人 wenjie · v0.6.0 0/180 天 |

**指纹**：`law 0.2.0 · rules 2f3216f0cce2 (38 条) · gates 79d0c0c8d052 (11 个执行器)`
**HEAD**：`5d93e7c`（v0.6.0 发布清单）

判定：外部复核通过。发布批准沿用 2026-12-13 所有者决定。

## v0.6.1 复核（2026-12-13）

**方式**：外部执行者 `git pull` 自己的克隆后跑自检；再由 release 块的判定器判定本块。

| 项 | 值 |
|---|---|
| 版本 / HEAD | `0.6.1` / `ec43440` |
| 指纹 | `law 0.2.0 · rules 444de423a9dc (38 条) · gates c9fe8639d899 (11 个执行器)` |
| 自检 | B1–B8 8/8 · K1–K6 6/6 · GATE-LOCK 11 · GATE-TAMPER 检出 · CORPUS · STATUTE-GRID 49/49（38/0/11）· LOCAL-PATH 40 · GRID 49/49 |
| 规范判定 | 开源就绪 **16/16** · 发布渠道 **6/6** · 主体与授权 **4/4**（发言人 wenjie · v0.6.1 0/180 天） |

与作者侧指纹逐位一致，判定：**外部复核通过**。

## v0.6.4 复核（2026-12-13）

**方式**：外部执行者 `git pull` 后跑自检；并由 release 块的判定器判定本块。

| 项 | 值 |
|---|---|
| 版本 | `0.6.4` |
| 指纹 | `law 0.2.0 · rules 444de423a9dc (38 条) · gates 52b4f483110a (11 个执行器)` |
| 自检 | B1–B8 8/8 · K1–K6 6/6 · GATE-LOCK 11 · GATE-TAMPER 检出 · CORPUS · STATUTE-GRID 49/49（38/0/11）· LOCAL-PATH 41 文件 · GRID 49/49 · 阶段视图一致 |

判定：外部复核**通过**。

## 追溯记账：v0.6.2 / v0.6.3 未做外部复核

这两个版本只有 CI 与作者验证。当时 V2 尚未存在，无机制提示该缺口。
**不补 `doc-only: true`** —— 它们改的是判定器依赖的 `law-version`，不是文档。
如实记录于此；后续版本由 V2 强制要求复核。

## v0.7.0 复核（2026-12-13）

**方式**：外部执行者 `git pull` 后跑 `npm run audit`。

| 项 | 值 |
|---|---|
| 版本 | `0.7.0` |
| 输出指纹 | `law 0.2.0 · rules 444de423a9dc (38 条) · gates 5fbaf9ccc22a (11 个执行器)` |
| 自检 | B1–B8 8/8 · K1–K6 6/6 · GATE-LOCK 11 · GATE-TAMPER 检出 · CORPUS · STATUTE-GRID ×6（L2-06 为 40/1/8）· LOCAL-PATH 45 文件 · GRID 49/49 · 阶段视图一致 |

判定：**外部复核通过**。

### 归属缺陷（同日发现并修正）

本次输出显示 `rules … (38 条)`，而实际法条为 92 条：`lawIdentity` 只读 `statutes/`，
**六部基本法（54 条）从未进入指纹**。

这意味着 v0.7.0 的「六部齐备」在指纹上完全不可见——外部看到的 38 条里
一条基本法都没有。已修正（同时读取 `corpus/statutes/`，并计入 `clauses`）。
修正后 law 指纹：`rules c8e5a23cf4d0 (92 条)`。

**本段保留旧指纹**，如实反映当时的判定依据。

## v0.7.1 复核（2026-12-13）

**方式**：外部执行者 `git pull` 后跑 `npm run audit`。

| 项 | 值 |
|---|---|
| 版本 | `0.7.1` |
| 指纹 | `law 0.2.0 · rules c8e5a23cf4d0 (92 条) · gates 758513df1989 (11 个执行器)` |
| 自检 | B1–B8 8/8 · K1–K6 6/6 · GATE-LOCK 11 · GATE-TAMPER 检出 · CORPUS · STATUTE-GRID ×6（L2-06 40/1/8）· LOCAL-PATH 45 文件 · GRID 49/49 · 阶段视图一致 |

**本版的关键变化**：`rules 444de423a9dc (38 条) → c8e5a23cf4d0 (92 条)`。
六部基本法的 54 条此前完全不在指纹内；本版的 92 条才真正代表「本块所依附的法」。

判定：外部复核**通过**。

## v0.7.4 复核（2026-12-13）

**方式**：外部执行者 `git pull` 后跑 `npm run audit`。

| 项 | 值 |
|---|---|
| 版本 | `0.7.4` |
| 指纹 | `law 0.2.0 · rules 4ba91ca78fea (93 条) · gates d6e404ffc4ce (11 个执行器)` |
| 自检 | B1–B8 8/8 · K1–K6 6/6 · GATE-LOCK 11 · GATE-TAMPER 检出 · CORPUS · STATUTE-GRID ×6（L2-06 40/1/8）· LOCAL-PATH 45 文件 · GRID 49/49 · 阶段视图一致 |

**93 条**：五份领域法条 38 条 + 六部基本法 55 条（其中 L2-04 含 JD8 三环）。

判定：外部复核**通过**。

## 追溯记账：v0.7.2 / v0.7.3 未做外部复核

两版处于紧循环（修指纹 → 修解析器），被 v0.7.4 取代，未及外部复核。
**不补 doc-only 声明**（它们改的是法条与判定器），如实记录于此。

## v0.8.0 复核（2026-12-13）

| 项 | 值 |
|---|---|
| 版本 | `0.8.0` |
| 指纹 | `law 0.3.0 · rules f7b478651be4 (101 条) · gates d6e404ffc4ce (11 个执行器)` |
| 自检 | B1–B8 8/8 · K1–K6 6/6 · GATE-LOCK 11 · GATE-TAMPER 检出 · CORPUS · **STATUTE-GRID ×7**（L2-06 40/1/8 · L2-07 37/1/11）· LOCAL-PATH 46 文件 · GRID 49/49 · 阶段视图一致 |

**101 条** = 领域法条 38 + 六部关系法 55 + 主题法 8（RC1–RC8）。
**law 0.3.0** = 含 singleSource 修正的宪法 revision。

判定：外部复核**通过**。

