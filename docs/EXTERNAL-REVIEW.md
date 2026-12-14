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
node ../chatobuild-judge/scripts/check-oss.mjs .
node ../chatobuild-judge/scripts/check-release.mjs .
node ../chatobuild-judge/scripts/check-bootstrap.mjs .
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


## v0.13.0 复核（2026-12-14）

**复核者**：新上下文 agent（blocks-v2-reviewer），非本次改动的作者；人工签核：**待 wenjie**。

### 时间与环境

| 项 | 值 |
|---|---|
| 时间 | 2026-12-14 10:10–10:30 CST |
| 系统 | macOS 14.5（23F79）· arm64 |
| 运行时 | node v25.9.0 |
| 复核时点 | law HEAD `a80faa0`（工作区干净）· tag `v0.13.0`（annotated `a64d296` → commit `6a8c811`） |

时间说明：复核期间作者仍在提交（10:09–10:12，law / judge / release 各有新提交）。
下述所有证据以 `a80faa0` 为准；若之后又有提交，请以本节的"复核时点"判断证据归属。

### 依据的规范版本

- `constitution.v1.yaml#revision` = **0.3.0**
- 法规身份（`lawIdentity`）：`law 0.3.0 · rules 10d4879b75c5 (102 条) · gates d1629bdacf07 (14 个执行器)`
- 判定器：`chatobuild-judge` **0.5.0**（其 `gates.lock.yaml` version 1，16 个门脚本）
- 版本与复核判据 V1 / V2 / V6 / V7 来自 law 的 `L2-05`，执行在 judge；本块 `scripts/check-version.mjs` 只做委派。

### 逐条验证（实际运行的命令 + 输出摘要）

#### 1. 委托门本身

```
$ node scripts/check-version.mjs
PASS  V1  三指纹与发布清单一致（v0.13.0）
FAIL  V2  v0.13.0 已发布但无外部复核记录：补复核段，或声明 doc-only
PASS  V6  v0.13.0 有 tag
PASS  V7  清单与当前版本一致（0.13.0）
EXIT=1
```

**与声明的对照**：V1 / V6 / V7 确实是绿的；V2 确实因"本版本还没有复核记录"而红（也就是本节存在的理由）。
`node scripts/check-version.mjs <law目录>` 结果相同（同一份代码、同一份数据）。

#### 2. 七个 + 一个新门是否都真能跑

```
$ for f in scripts/check-*.mjs; do node "$f" >/dev/null 2>&1; echo "$f $?"; done
scripts/check-block.mjs 0
scripts/check-decomposition.mjs 0
scripts/check-disposition-templates.mjs 0
scripts/check-gates.mjs 0
scripts/check-grid.mjs 0
scripts/check-local-paths.mjs 0
scripts/check-statute-grid.mjs 0
scripts/check-version.mjs 1
```

7 绿 + 1 红，红的就是 `check-version.mjs`，且红因只有 V2。
`npm run audit`（端到端串起 9 步）同样收在 `FAIL V2`，其余步全 PASS，`EXIT=1`。
`check-version.mjs` 已登记进 `gates.lock.yaml`（`check-gates` 报 `14 个门脚本与锁一致`），说明新门进了门锁，不是游离脚本。

#### 3. `release.manifest.json` 与 tag 树

```
$ git ls-tree -r v0.13.0 --name-only | wc -l        → 57
$ node -e "…manifest.files.length"                  → 57
$ diff <tag 路径排序> <清单路径排序>                → 完全一致（IDENTICAL SETS）
$ shasum -a 256 dist/dsh-law-0.13.0.tar.gz          → 4912d9dd…（= 清单 tarball.sha256）
```

我进一步做了**逐文件哈希核对**（不只是数量）：清单 57 项中除自身外 56 项，逐个与 `git archive v0.13.0`
解出的文件比对 sha256 → **56/56 一致，0 不一致**。tarball sha256 与清单记录逐字符相同。

结论：清单确实是从 tag `v0.13.0` 生成的，`version`/`tag` 与 `package.json`（0.13.0）一致，文件数与内容吻合。
但**清单本身不在 tag 里**，见 P2。

#### 4. 三处版本同步

| 位置 | 值 |
|---|---|
| `PROJECT.yaml#version` | 0.13.0 |
| `package.json#version` | 0.13.0 |
| `skills/chatobuild-law/skill.yaml#version` | 0.13.0 |

三处一致，且与 `release.manifest.json#version` / `#tag` 一致。

#### 5. 委托关系是否 fail-closed

**证明"确实在委托"**：把 `JUDGE_DIR` 指向一个只会打印标记的假判定器：

```
$ JUDGE_DIR=/tmp/fakejudge node scripts/check-version.mjs
FAKE-JUDGE-RAN target=~/Projects/chatobuild-law
EXIT=0
```

本块没有输出任何 V1/V2/V6/V7 结论，而是把**目标目录作为参数**交给了 `$JUDGE_DIR/scripts/check-version.mjs`。
"立法者不自己执法"这件事在运行层面成立，不是只在注释里声明成立。

**证明"缺席即失败关闭"**：把脚本复制到 `/tmp/simlaw`（无同级 judge，模拟判定器彻底缺席）：

```
$ node /tmp/simlaw/scripts/check-version.mjs
FAIL  前置  找不到判定器块 chatobuild-judge（设 JUDGE_DIR）
理由：版本与复核的执法在 judge，不在本块；缺失即失败关闭，不静默跳过。
EXIT=1
```

→ 真·缺席时是失败关闭，不是跳过。但有一个边界见 P4。

#### 6. v0.9.0~v0.12.0 无复核记录这件事，是否被如实记录

| tag | package.json | 该 tag 内 `release.manifest.json` | 有无复核段 |
|---|---|---|---|
| v0.8.0 | 0.8.0 | 0.7.4 | 有 |
| v0.9.0 | 0.9.0 | 0.8.0 | **无** |
| v0.10.0 | 0.10.0 | 0.8.0 | **无** |
| v0.10.1 | 0.10.1 | 0.8.0 | **无** |
| v0.11.0 | 0.11.0 | 0.8.0 | **无** |
| v0.12.0 | 0.12.0 | 0.8.0 | **无** |
| v0.13.0 | 0.13.0 | 0.8.0（清单修复未进 tag） | 本节 |

```
$ grep -nE '^#{1,3} ' docs/EXTERNAL-REVIEW.md | tail -3
233:## v0.8.0 复核（2026-12-13）
$ grep -n "0.9.0\|0.10\|0.11.0\|0.12.0" docs/EXTERNAL-REVIEW.md
（无匹配）
```

**如实记录的现实状态**：这五个版本缺复核的事实，只出现在两处——
`CHANGELOG.md [0.13.0]` 的正文（"0.9.0~0.12.0 五个版本…没人发现"）和 `scripts/check-version.mjs` 的头注释。
**本文件（BOOT-2 的复核台账）完全没有这块记账**，而 v0.6.2/v0.6.3、v0.7.2/v0.7.3 都按同一体例写了"追溯记账"段。
体例没有一致执行 → P1。

另外要指出一个结构事实：V2 只校验**当前** `package.json` 版本，所以 v0.9.0~v0.12.0 这五个已发布版本
**永远不会**再被任何门翻出来。这个缺口只能靠人补台账，不能靠 V7。

### 发现的问题

| 编号 | 严重度 | 问题 |
|---|---|---|
| **P1** | **中** | 复核台账缺 0.9.0~0.12.0 的"追溯记账"。本文件止于 v0.8.0，而同一体例在 0.6.2/0.6.3、0.7.2/0.7.3 都用过。五个已发布版本无复核、且 V2 只查当前版本 → 若无人工记账，这段历史就等于被抹掉。 |
| **P2** | **中** | 0.13.0 的清单提交在 tag **之后**（`a80faa0` 无 tag）。tag `v0.13.0` 树里的 `release.manifest.json` 仍是 **0.8.0**。实测：把 tag 树抽出到 `/tmp` 用 judge 0.5.0 判 → `FAIL V7 清单 0.8.0 vs 当前 0.13.0（落后 5 个 minor）`。按 tag 取用/审计本块的人拿到的是旧清单，`EXIT=1`。注：这是 `make-manifest` 的自指设计使然（清单描述 tag 树，不能含自己），历史各版也如此；但"清单在 tag 后"这条约定目前没有任何文档写明，读者会当真。 |
| **P3** | 低 | `package.json#files` 仍是旧路径 `"skill"`（v0.10.0 迁移后该目录已不存在），且没有 `"skills"`。对 git-archive 产物无影响（本块 `private: true`，tarball 由 `git archive` 出），但它是"迁移漏项"的活证据，与 v0.10.0 自己写的迁移指引（"同步 package.json#files（如有）"）不符。 |
| **P4** | 低 | fail-closed 对"显式设置但无效的 `JUDGE_DIR`"不成立。`JUDGE_DIR=/nonexistent/judge` 时不会报错，而是**静默回退**到同级 `../chatobuild-judge` 并正常出结论（实测 `EXIT=1` 只因 V2）。真正的缺席才会失败关闭。建议：`JUDGE_DIR` 一旦被显式设置却找不到判定器就报错，而不是静默换源——否则"我把判定器钉在某个版本"这个意图会失效。 |
| **P5** | 低 | `findJudge()` 的第三个候选 `join(ROOT, "..", "Personal", "Chatobuild", "..", "chatobuild-judge")` 是**死路径**（实测解析为 `~/Projects/Personal/chatobuild-judge`，不存在），并且把个人目录布局写死在代码里。`check-local-paths` 不会报它（不是绝对路径字面量）。 |
| **P6** | 低 | `CHANGELOG.md [0.13.0]` 写"落后 4 个 minor"（写作时 package 还是 0.12.0），升到 0.13.0 后实际是 5（实测 V7 报 5）。文档随版本递增没同步，属小的事实漂移。 |

### 结论

**技术事实：成立。** 逐项：

- ✅ "不实现判据、委托 judge 执行 V1/V2/V6/V7" —— 运行层面成立（假判定器被调用且参数正确），不是只在注释里声明。
- ✅ 三处版本 0.13.0 同步一致，`release.manifest.json` 的 version/tag 与 `package.json` 一致。
- ✅ 清单从 tag `v0.13.0` 生成这件事可证：路径集合 57=57 完全一致，56/56 逐文件哈希一致，tarball sha256 一致。
- ✅ V1/V6/V7 真绿，V2 真红（因缺本记录），八个门里 7 绿 1 红。
- ✅ 判定器彻底缺席时失败关闭（`EXIT=1` + 明确文案）；但显式无效 `JUDGE_DIR` 会静默回退（P4）。
- ❌ 0.9.0~v0.12.0 的缺失**没有进复核台账**（P1）——事实在 CHANGELOG 与代码注释里有，在 BOOT-2 的证据载体里没有。
- ⚠️ 清单修复只落在 tag 之后的提交里，tag 树内仍是 0.8.0（P2）。

**发布批准：不由本记录给出。** 本记录只产证据（OS0 / BOOT-2）。
本节写入后 V2 会因"记录存在"转绿——**这只证明 V2 判的是记录存在性，不证明 0.13.0 该发布**；
人工签核仍待 wenjie。
