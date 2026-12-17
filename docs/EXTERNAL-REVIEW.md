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

#### 0.13.0 复核段写入后的复跑（同日，证明 V2 判的是"记录存在"）

写入本节后立即复跑，未改任何脚本：

```
$ node scripts/check-version.mjs
PASS  V1  指纹已变但已标注「未发布」（…）：作者同期在改 L2-05，属预期
PASS  V2  v0.13.0 有外部复核记录
PASS  V6  v0.13.0 有 tag
PASS  V7  清单与当前版本一致（0.13.0）
EXIT=0
```

但 `npm run audit` 随即红在 `LOCAL-PATH`：本节最初的命令示例里写了本机家目录绝对路径，
被 `check-local-paths` 判为泄漏（已脱敏为 `~`）。这条红不是缺陷，反而是本块门在起作用的证据：
**文档里写本机路径会被真判**。

---

## v0.14.0 复核（2026-12-14）

**复核者**：新上下文 agent（blocks-v2-reviewer），非本次改动的作者；人工签核：**待 wenjie**。

### 时间与环境

| 项 | 值 |
|---|---|
| 时间 | 2026-12-14（与 0.13.0 复核同一会话，连续时段） |
| 系统 | macOS 14.5（23F79）· arm64 |
| 运行时 | node v25.9.0 |
| 复核时点 | HEAD `f770aea`（清单从 tag 重新生成）· tag `v0.14.0` → commit `6c08df1`（annotated） |

### 依据的规范版本

- 宪法 `revision` = **0.3.0**（未修宪）；法规身份：`law 0.3.0 · rules 5556654b3891 (102 条) · gates d1629bdacf07 (14 个执行器)`
- 判定器：`chatobuild-judge` HEAD `3c66a33`（tag `v0.5.0` → `b9c251a`），V2 的 doc-only 分支已改为机器校验
- 本版改动性质：**立法变更**（`corpus/statutes/L2-05` 的 V2 收紧），不是新条款

### 逐条验证（实际命令 + 输出摘要）

#### 1. 版本 / tag / 清单

| 位置 | 值 |
|---|---|
| `PROJECT.yaml#version` | 0.14.0 |
| `package.json#version` | 0.14.0 |
| `skills/chatobuild-law/skill.yaml#version` | 0.14.0 |
| `release.manifest.json` | version 0.14.0 · tag v0.14.0 · files 57 |

```
$ git ls-tree -r v0.14.0 --name-only | wc -l      → 57
$ diff <tag 路径排序> <清单路径排序>              → 完全一致
逐文件 sha256（除清单自身，56 项）                → 56/56 一致
$ git show v0.14.0:release.manifest.json | jq .version → 0.13.0   ← tag 内仍是上一版清单（P3）
```

四处版本一致，清单与 tag 树内容吻合；清单本身仍提交在 tag **之后**（与 0.13.0 同一模式）。

#### 2. 逐判据

```
$ node scripts/check-version.mjs
PASS  V1  三指纹与发布清单一致（v0.14.0）
FAIL  V2  v0.14.0 已发布但无外部复核记录：补复核段，或声明 doc-only
PASS  V6  v0.14.0 有 tag
PASS  V7  清单与当前版本一致（0.14.0）
EXIT=1
```

V2 红是本节存在的理由；V1 绿说明清单里的三指纹（含收紧后的 L2-05）与工作区一致。

#### 3. 八个门

```
$ for f in scripts/check-*.mjs; do node "$f" >/dev/null 2>&1; echo "$f $?"; done
check-block 0 · check-decomposition 0 · check-disposition-templates 0 · check-gates 0
check-grid 0 · check-local-paths 0 · check-statute-grid 0 · check-version 1
$ npm run audit → 9 步，仅 V2 红，EXIT=1
```

7 绿 + 1 红（V2）。另外把 **tag 树**抽到 `/tmp/l14b` 单跑 `check-gates` / `check-block` / `check-local-paths`
→ 全 PASS（`GATE-LOCK 14 个门脚本与锁一致`）。即：本块发布物**能通过自己的门**。

#### 4. 收紧是否真堵住漏洞（不是又一层"看声明"）

法条侧只定义规则，执行在 judge。实测 judge 的 `docOnlyProblems()`（每个用例是一个独立 git 仓库：
一个基线提交 + tag `v1.0.0`，再一个提交改到 `1.0.1` 并在 CHANGELOG 声明 `doc-only: true`）：

| # | 用例 | 实际输出 | 期望 |
|---|---|---|---|
| 1 | 只改 `docs/guide.md` + 三个身份文件只改 version + 有 reason | `PASS V2 v1.0.1 纯文档（变更范围已机器校验）` | 放行 ✅ |
| 2 | 同样的文档改动，**另加** `scripts-x.mjs` 代码改动 | `FAIL V2 … 非文档改动（永不豁免）：scripts-x.mjs` | 拦住 ✅ |
| 3 | 纯文档但**缺** `doc-only-reason:` | `FAIL V2 … 缺 doc-only-reason（必须说明为何无行为变化）` | 拦住 ✅ |
| 4 | 纯文档但 `PROJECT.yaml` **多加了字段** `owner: someone` | `FAIL V2 … 身份文件 PROJECT.yaml 改了 version 之外的字段` | 拦住 ✅ |
| 5 | 纯文档但 `package.json` **新增** `dsh.bundle.patch` | `FAIL V2 … 身份文件 package.json 改了 version 之外的字段` | 拦住 ✅ |
| 6 | 基线**已含** `dsh.bundle.patch`，本次只改它的值 | `PASS V2 v1.0.1 纯文档（变更范围已机器校验）` | **应拦住 → 漏了 ❌** |
| 7 | 声明纯文档但仓库**没有任何 tag**（无法证明变更范围） | `FAIL V2 … 找不到上一发布 tag，无法证明变更范围` | 失败关闭 ✅ |

**判定：漏洞基本堵住了，但第 6 项漏了一个口子。**
它不是"看声明"——范围是 `git diff <上一 tag>..HEAD` 算出来的，缺 reason、缺 tag、改代码都会红；
但身份文件的"键感知比较"用 `JSON.stringify(o, Object.keys(o).sort())` 归一化，**键白名单只取顶层键**，
嵌套值（如 `dsh.bundle.patch`）在两侧都存在时会被抹平。实测第 6 项因此被判成"纯文档"。
根因在"法条写行级口径（只允许 version 行变化）、实现用键级口径"这一处偏差（P1）。

#### 5. 是否违反 metaRule 的 forbidden 条款（独立判断）

`constitution.v1.yaml#amendment.forbidden` 原文：

- 「感觉不够用」即修宪
- **以新增条款代替对既有条款的收紧（先判断：是模型缺接口，还是条款表述不严）**

我的独立判断：**不违反，且正是该条的正面用法。** 证据：

1. 改动落在既有 `V2` 条款内部（`id: V2`、`name: 外部复核触发规则` 均未变），**没有新增规则 id**；
2. 规则总数未变：0.13.0 清单记 `ruleCount: 102`，0.14.0 清单仍 `ruleCount: 102`；
3. forbidden 要求"先判断是模型缺接口还是条款表述不严"——本次反例是"写一行 `doc-only: true` 即可免复核"，
   属**条款表述不严**（法条从未定义"纯文档"），不是模型缺接口。因此正确处置是收紧既有条款，而不是加一条新条款；
4. 该判断在 `CHANGELOG#0.14.0` 里也被显式写出，与法条思路一致。

补充：这不是修宪（宪法 revision 未动，仍 0.3.0），所以 `amendment.procedure` 的四步（反例/论证/迁移/留痕）
严格说只约束宪法；但本次实质上都有：反例（doc-only 免检）、论证（表述不严）、迁移（judge 执行侧同步）、
留痕（CHANGELOG + git）。

### 发现的问题

| 编号 | 严重度 | 问题 |
|---|---|---|
| **P1** | **中** | 收紧的**执行侧**有一处漏判：身份文件的键感知比较只保留顶层键，`package.json` 的**嵌套字段**改动会被归一化抹平。实测"基线含 `dsh.bundle.patch`、只改其值"仍被判"纯文档"（上表第 6 项）。这与法条 (b) 的"只允许 version 行变化"不符——法条写对了，实现没跟上。 |
| **P2** | 低 | `corpus/statutes/L2-05` 自身的 `revision` 仍是 **2**（0.13.0 时也是 2）。法条改了实质内容（V2 定义 + 两个新字段），修订留痕只落在 CHANGELOG 与 git，法条内没有版本递增。建议随内容修订递增 `revision`，否则"这版结论检的是哪版法条"只能靠 rules 指纹反推。 |
| **P3** | 低 | 清单仍提交在 tag 之后：tag `v0.14.0` 树里的 `release.manifest.json` 仍是 **0.13.0**。与 0.13.0 的 P2 同构（`make-manifest` 自指设计使然），已在两版里重复出现，建议把"清单在 tag 后提交"写进发布流程文档，避免每个复核者都当新问题报一遍。 |
| **P4** | 低 | doc-only 校验的范围是 `git diff <上一 tag>..HEAD`，**未提交改动不可见**。对发布物无害（tarball 来自 tag），但意味着"我在工作区改代码、却用已提交的纯文档提交去申辩"这种状态不会被 V2 看见。建议在输出里显式写明"仅校验已提交范围"。 |

### 结论

**技术事实：成立（一处实现漏洞除外）。**

- ✅ 版本四处一致（0.14.0）+ tag `v0.14.0` 存在 + 清单与 tag 树 57/57 一致、56/56 哈希一致。
- ✅ `check-version` 逐项符合预期：V1/V6/V7 绿，V2 只因缺本节而红；八个门 7 绿 1 红。
- ✅ 收紧**不是**"又一层看声明"：范围由 git diff 算出，改代码 / 缺 reason / 改身份文件其它字段 /
  无上一 tag，四种情形实测全红；tag 树也能通过自己的门。
- ✅ 不违反 metaRule forbidden：改的是既有 V2 内部、规则数不变、属"条款表述不严"的收紧而非新增条款。
- ❌ 但身份文件嵌套字段可夹带（P1）——这是现行实现的洞，不是法条的洞；法条口径更严，实现更松。
- ⚠️ `L2-05#revision` 未递增（P2）；清单仍在 tag 后提交（P3）。

**发布批准：不由本记录给出。** 本记录只产证据（OS0 / BOOT-2）；人工签核待 wenjie。
本节写入后 V2 会转绿（只表示"记录存在"），P1 的实现漏洞不会因此消失。

## 复核空档台账：v0.9.0 ~ v0.12.0（补记于 2026-12-14）

> 本段是**补记**，不是复核记录。它存在的原因是：这五个版本**从未做过外部复核**，
> 而此前台账没写这件事——事实只散落在 CHANGELOG 与脚本注释里。
> 按 A5（不可变）原则，空档照实登记，不补造记录、不删历史。

| 版本 | 内容 | 外部复核 | 说明 |
|---|---|---|---|
| v0.9.0 | 处置模板库（4 模板 + 3 规则）+ 自检 | ❌ **无** | 当时无版本门，无从发现 |
| v0.10.0 | 技能清单路径统一（`skill/` → `skills/<id>/`） | ❌ **无** | 同上 |
| v0.10.1 | check-block 路径推导兜底 | ❌ **无** | 同上 |
| v0.11.0 | B9 判据「插件入口必须真能加载」 | ❌ **无** | 同上 |
| v0.12.0 | 身份位置按 `distribution` 声明解析 | ❌ **无** | 同上 |
| v0.13.0 | 版本与复核门（委托 judge） | ✅ 有 | 见上节：本门正是为暴露此空档而加 |
| v0.14.0 | V2 收紧：定义「纯文档版本」 | ✅ 有 | — |

**根因**：本块此前**没有任何版本/复核门**（v0.13.0 才补），所以"发布了但没复核"
在门禁层面不可见。这与 judge 块 V7 抓到的「陈旧清单让 V1/V2 永远免检」是同一个病。

**处置**：不追溯补复核（无法补造），但按 V3（版本标识不可变）保留这些 tag；
空档在此登记后，读者可据此判断哪些版本只有作者侧验证。

## v0.15.0 复核（2026-12-14）

**复核者**：新上下文 agent（blocks-v2-reviewer），非本次改动的作者；人工签核：**待 wenjie**。

### 时间与环境

| 项 | 值 |
|---|---|
| 时间 | 2026-12-14（第三轮，承接 v0.13.0 / v0.14.0 复核） |
| 系统 | macOS 14.5（23F79）· arm64 |
| 运行时 | node v25.9.0 |
| 复核时点 | HEAD `26f3029`（清单从 tag 重生成）· tag `v0.15.0` → commit `3e3b0c8` |

### 依据的规范版本

- 宪法 `revision` = **0.3.0**；法规身份：`law 0.3.0 · rules 5556654b3891 (102 条) · gates d1629bdacf07 (14 个执行器)`
- 判定器：`chatobuild-judge` **0.5.1**（HEAD `a42a384` = tag `v0.5.1`，`gates.lock` version 1，16 个门）
- 本版性质：文档补记 + 法条元数据（`L2-05#revision`）递增，不是判据变更

### 逐条验证（实际命令 + 输出摘要）

#### 1. 空档台账是否足以判断"哪些版本只有作者侧验证"

`docs/EXTERNAL-REVIEW.md` 新增：

```
$ grep -n "复核空档台账" docs/EXTERNAL-REVIEW.md
554:## 复核空档台账：v0.9.0 ~ v0.12.0（补记于 2026-12-14）
```

内容逐版本一行（v0.9.0 / 0.10.0 / 0.10.1 / 0.11.0 / 0.12.0 全部标 `❌ 无`，v0.13.0 / 0.14.0 标 `✅ 有`），
并写明：这是**补记不是复核记录**、根因（当时无版本门，门禁层面不可见）、处置（不追溯补造、按 A5 保留 tag）。

**判断：够用。** 一个外部读者拿这份台账能直接回答"哪几版只有作者侧验证"（0.9.0~0.12.0 五版），
也知道这不是补做的复核。台账还准确把我两轮复核（0.13.0 / 0.14.0）标为"有"，没有把补记冒充复核。

#### 2. `L2-05#revision` 是否真的改了

```
$ grep -m1 "^revision:" corpus/statutes/L2-05-versioning-and-retirement.yaml
revision: 3   # 2026-12-14：V2 收紧（定义纯文档版本），实质修订必须递增

$ git show v0.15.0:corpus/statutes/L2-05-versioning-and-retirement.yaml | grep -m1 "^revision:"
revision: 3
```

工作区与 tag 树都是 3（上一轮实测为 2）。`CHANGELOG#0.15.0` 也记了这条。

#### 3. 八个门

```
$ for f in scripts/check-*.mjs; do node "$f" >/dev/null 2>&1; echo "$f $?"; done
check-block 0 · check-decomposition 0 · check-disposition-templates 0 · check-gates 0
check-grid 0 · check-local-paths 0 · check-statute-grid 0 · check-version 1
$ node scripts/check-version.mjs
PASS  V1  三指纹与发布清单一致（v0.15.0）
FAIL  V2  v0.15.0 已发布但无外部复核记录：补复核段，或声明 doc-only
PASS  V6  v0.15.0 有 tag
PASS  V7  清单与当前版本一致（0.15.0）
EXIT=1
```

7 绿 + 1 红，红的只有版本门的 V2，与本轮"只剩 V2"的声明一致。

#### 4. 版本 / tag / 清单

| 位置 | 值 |
|---|---|
| `PROJECT.yaml` / `package.json` / `skills/chatobuild-law/skill.yaml` | 0.15.0 / 0.15.0 / 0.15.0 |
| `release.manifest.json` | version 0.15.0 · tag v0.15.0 · files 57 |
| tag | `v0.15.0` → `3e3b0c8`（annotated） |

```
$ git ls-tree -r v0.15.0 --name-only | wc -l        → 57
$ diff <tag 路径排序> <清单路径排序>                → 完全一致
$ git show v0.15.0:release.manifest.json | …version  → 0.14.0   ← tag 内仍是上一版清单
tag 树自检：check-gates / check-block / check-local-paths → 全 PASS
```

#### 5. 跨块一致性（本块为立法块，在此汇总）

| 块 | version | tag | 清单 | 备注 |
|---|---|---|---|---|
| law | 0.15.0 | `v0.15.0` → `3e3b0c8` | 0.15.0 · 57 文件 = tag 树 57 | tag 内清单是 0.14.0（发布记录在 tag 后提交） |
| judge | 0.5.1 | `v0.5.1` → `a42a384` = HEAD | 无清单（V1/V7 恒 SKIP） | tag 树 `GATE-LOCK` 已 PASS |
| release | 0.6.4 | `v0.6.4` → `7ac9456` | 0.6.4 · 20 文件 = tag 树 20 | `docs/SELF-ASSAY.md` 仍写 0.6.3（见该块复核 P1） |

三块的三处版本号与各自 tag 均一致；两处"tag 内清单是上一版"属 `make-manifest` 的自指设计（清单描述 tag 树、不能含自己），
不是新问题。

### 发现的问题

| 编号 | 严重度 | 问题 |
|---|---|---|
| **P1** | 低 | 首轮 P3 未处理（也未声称处理）：`package.json#files` 仍写 `"skill"`、无 `"skills"`，与 v0.10.0 自订的迁移指引不符。对 git-archive 产物无影响，仍属"迁移漏项"的活证据。 |
| **P2** | 低 | 第三次出现"tag 内清单是上一版"（tag 树 `release.manifest.json` = 0.14.0）。属自指设计，但已在三个版本里重复三次，建议在 `make-manifest` 输出或 README 里一句话说明"清单在 tag 之后提交"，省掉每个复核者都报一遍。 |
| **P3** | 低 | 台账把 v0.13.0 标 `✅ 有`：记录本身没错（我的 v0.13.0 复核确实存在），但它是随 v0.14.0 提交进去的，**tag `v0.13.0` 树里没有这份记录**。按 tag 取用的人仍会看到"无记录"。可在台账脚注里点明"记录落在其后的版本"。 |

### 结论

**技术事实：成立。**

- ✅ 空档台账真实、可判定、如实标注"补记不是复核"；三块里唯一能让人看出"哪些版本只有作者侧验证"的地方。
- ✅ `L2-05#revision` 由 2 → 3，工作区与 tag 树一致。
- ✅ 八门 7 绿 1 红（仅 V2）；V1/V6/V7 绿。
- ✅ 版本四处一致（0.15.0）+ tag 存在 + 清单 57 = tag 树 57；tag 树能通过自己的门。
- ⚠️ 遗留低项：`package.json#files` 旧路径（P1）、tag 内清单滞后（P2）、台账脚注（P3）。

**发布批准：不由本记录给出。** 本记录只产证据（OS0 / BOOT-2）；人工签核待 wenjie。
本节写入后 V2 会因"记录存在"转绿——那只证明记录在，不证明版本该发。

#### 写入后的复跑（同日）

```
$ node scripts/check-version.mjs
PASS V1 · PASS V2（v0.15.0 有外部复核记录）· PASS V6 · PASS V7      EXIT=0
$ npm run audit                                                      EXIT=0
$ node scripts/check-local-paths.mjs                                 PASS
```

三个块里唯一全绿的一个。转绿只证明"记录存在"，不证明该发布（OS0）。

## v0.15.1 复核（2026-12-14）

**复核者**：新上下文 agent（blocks-v2-reviewer），非本次改动的作者；人工签核：**待 wenjie**。

### 时间与环境

| 项 | 值 |
|---|---|
| 时间 | 2026-12-14（第四轮收尾） |
| 系统 | macOS 14.5（23F79）· arm64 · node v25.9.0 |
| 复核时点 | HEAD `e4c24da`（清单随版本重生成）· tag `v0.15.1` → commit `3f24edf` |
| 判定器 | `chatobuild-judge` **0.5.2**（tag `v0.5.2` = HEAD） |

### 依据的规范版本

- 宪法 `revision` = **0.3.0**；法规身份 `law 0.3.0 · rules 5556654b3891 (102 条) · gates d1629bdacf07 (14 个执行器)`
- 本版性质：纯修复（打包清单），判据与法条均未动

### 逐条验证（实际命令 + 输出摘要）

#### 1. `package.json#files`（第三轮 P1）

```
$ node -e "const f=require('./package.json').files;console.log('含 skill:',f.includes('skill'),'含 skills:',f.includes('skills'))"
含 skill: false 含 skills: true

$ git ls-files skills/ | wc -l        → 2
skills/chatobuild-law/SKILL.md
skills/chatobuild-law/skill.yaml

$ npm pack --dry-run --json | …（统计打包内容）
打包文件数 51 · 含 skills/ 2 项：
  skills/chatobuild-law/SKILL.md
  skills/chatobuild-law/skill.yaml
```

**真修好**：`npm pack` 现在真的把 `skills/` 打进去了（上一轮会漏掉整个目录）。
`git ls-files skills/` 的 2 个文件与 `files` 里的 `skills` 自洽。

#### 2. 八个门

```
$ for f in scripts/check-*.mjs; do node "$f" >/dev/null 2>&1; echo "$f $?"; done
check-block 0 · check-decomposition 0 · check-disposition-templates 0 · check-gates 0
check-grid 0 · check-local-paths 0 · check-statute-grid 0 · check-version 1
```

7 绿 + 1 红，红的只有版本门。

#### 3. 版本 / tag / 清单

```
$ node scripts/check-version.mjs
PASS  V1  三指纹与发布清单一致（v0.15.1）
FAIL  V2  v0.15.1 已发布但无外部复核记录
PASS  V6  v0.15.1 有 tag
PASS  V7  清单与当前版本一致（0.15.1）
EXIT=1
```

| 位置 | 值 |
|---|---|
| PROJECT.yaml / package.json / skill.yaml | 0.15.1 / 0.15.1 / 0.15.1 |
| release.manifest.json | 0.15.1 · tag v0.15.1 · files 57 |
| tag | `v0.15.1` → `3f24edf` |

```
$ diff <tag 路径排序> <清单路径排序>      → 完全一致（57 vs 57）
tag 树自检：node scripts/check-gates.mjs → PASS GATE-LOCK 14 个门脚本与锁一致
```

#### 4. 前几轮遗留项

- 空档台账（v0.15.0 补记）仍在，未被后续改动冲掉。
- `L2-05#revision` = 3。
- 未发现新的"声明 ≠ 事实"：`CHANGELOG#0.15.1` 只声明了一件事（把 `files` 的 `skill` 改成 `skills`），
  实测为真。

### 发现的问题

| 编号 | 严重度 | 问题 |
|---|---|---|
| **P1** | 低 | 第五次出现"tag 内清单是上一版"：tag `v0.15.1` 树里的 `release.manifest.json` 仍是 **0.15.0**（发布记录在 tag 后提交，`make-manifest` 自指设计使然）。不是缺陷，但每个复核者都会报一次，建议在 README/发布流程里写明。 |

### 结论

**技术事实：成立。**

- ✅ 第三轮 P1 真修好：`files` 已 `skills`，`npm pack` 实测把 2 个技能文件打进去。
- ✅ 八门 7 绿 1 红（仅 V2）；V1/V6/V7 绿；版本三处 + 清单 + tag 一致；清单 57 = tag 树 57；tag 树过自己的门。
- ✅ 无新自违；前几轮的台账与 revision 修正在位。
- ⚠️ 唯一遗留是低优先级的"tag 内清单滞后一版"（P1，自指设计）。

**发布批准：不由本记录给出。** 本记录只产证据（OS0 / BOOT-2）；人工签核待 wenjie。

#### 写入后的复跑（同日）

```
$ node scripts/check-version.mjs
PASS V1 · PASS V2（v0.15.1 有外部复核记录）· PASS V6 · PASS V7     EXIT=0
$ npm run audit                                                    EXIT=0
$ node scripts/check-local-paths.mjs                               PASS
```

三块里唯一全绿的一个；转绿只表示"记录存在"（OS0）。

## v0.15.2 复核（2026-12-14）

> **顺序说明**：本节写于 `v0.15.2` **尚未打 tag** 时（按 S4：复核 → tag → 清单）。
> 本记录针对提交 `69ef512` 的内容；若之后代码再变，本记录不再适用。

**复核者**：新上下文 agent（blocks-v2-reviewer），非本次改动的作者；人工签核：**待 wenjie**。

### 时间与环境

| 项 | 值 |
|---|---|
| 时间 | 2026-12-14（第十轮） |
| 系统 | macOS 14.5（23F79）· arm64 · node v25.9.0 |
| 复核时点 | HEAD `69ef512` · `package.json` = **0.15.2** · 最新 tag = `v0.15.1`（v0.15.2 未 tag） |

### 依据的规范版本

- `constitution.v1.yaml#revision` = **0.3.0**；法规身份 `law 0.3.0 · rules 5556654b3891 (102 条) · gates d1629bdacf07 (14 个执行器)`
- 本版性质：修复"证据包击穿本块自己的 LOCAL-PATH 门" + 更正一处失实表述

### 逐条验证（实际命令 + 输出摘要）

#### 1. 上一轮两处（第九轮）是否真改好

**① "八门全过"的失实表述**

```
$ sed -n '/^## \[0.15.2\]/,/^## \[未发布\]/p' CHANGELOG.md
… > 更正（外部复核指出）：本段原写"八门全过"，**失实**——版本门 `check-version` 此时是红的
  > （`FAIL V6 缺 tag v0.15.2`）。那在"准备中"状态下属预期，但"八门全过"是错的说法。
  > 准确表述：除版本门待 tag 外全过。
  验证：`check-local-paths` PASS（扫描 61 个文本文件）；其余七门全过；…
```

原文没有删，用引用块留了更正痕迹——符合"不删错话"的留痕要求。实测"其余七门全过"为真（见 §3）。

**② `exp-v1-forces-bump.sh` 以 1 退出**

```
$ tail -3 docs/experiments/exp-v1-forces-bump.sh
echo "说明：U1 预期为 FAIL（改判据不升版本会被 V1 拦下）；本脚本以 0 退出。"
exit 0
```

#### 2. 四个脚本重跑

```
$ for f in docs/experiments/*.sh; do bash "$f" >/dev/null 2>&1; echo "$f EXIT=$?"; done
exp-chain.sh EXIT=0 · exp-escape.sh EXIT=0 · exp-manifest-block.sh EXIT=0 · exp-v1-forces-bump.sh EXIT=0

$ bash docs/experiments/exp-chain.sh
S0 exit=0 FAIL=[] · S1 exit=0 FAIL=[] · S2 exit=1 FAIL=[V2,V6]
S3 exit=1 FAIL=[V6] · S4 exit=0 FAIL=[] · S5 exit=1 FAIL=[V6]
```

数值 **0/0/1/1/0/1**，与证据文档一致；四个脚本均以 0 退出。`exp-manifest-block.sh`（T0/T1/T2）与
`exp-escape.sh`（S6/S7）的结果也与文档一致。

#### 3. 门

```
$ node scripts/check-local-paths.mjs
PASS  LOCAL-PATH  未发现本机绝对路径（扫描 61 个文本文件）        EXIT=0

$ for f in scripts/check-*.mjs … → 7 个 EXIT=0
$ node scripts/check-version.mjs
PASS  V1  正在准备 0.15.2（上一版 0.15.1）
PASS  V2  正在准备 0.15.2（上一版 0.15.1）：复核在发布后进行
FAIL  V6  声明 published 但缺 tag v0.15.2（未打 tag 就宣称该版可用）
PASS  V7  正在准备 0.15.2，清单记录的是最近发布 0.15.1
```

版本门红在 V6 属"准备中"状态的预期（S3 形状），tag 后应转 S4。

#### 4. 本轮新发现：`CHANGELOG.md` 自 v0.9.0 起**每个版本段重复两次**

```
$ grep -nE "^## \[" CHANGELOG.md | head -12
5:## [0.9.0] …   26:[0.10.0] …   49:[0.10.1] …   62:[0.11.0] …   81:[0.12.0] …
116:[0.13.0] …  134:[0.14.0] …  154:[0.15.0] …  163:[0.15.1] …  170:[0.15.2] …  198:[未发布]
238:## [0.9.0] …（此后 0.10.0 … 0.15.2 再来一遍）…

$ grep -c "^## \[0.15.2\]" CHANGELOG.md → 2
$ diff <第一份 0.15.2> <第二份 0.15.2> → 逐字节相同
```

- 重复范围：**0.9.0 → 0.15.2 全部版本段 + `[未发布]`**，各出现两次；0.8.0 及更早只出现一次。
- 顺序也乱了：文件顶部是 0.9.0，向上递增到 0.15.2，再回到 0.8.0 递减——不是"最新在前"。
- **已发布的 tag `v0.15.1` 里同样如此**（784 行 / 38 个 `## [` 标题），所以这是 v0.9.0 起的**历史债**，
  与本次改动无关；本次提交把更正同时写进了两份（我实测两份 `0.15.2` 逐字节相同）。
- 没有任何门检查 CHANGELOG 结构，所以它一直没被发现。风险：V2 用 `.find` 只读**第一份**同名段，
  一旦两份分叉，判定会读错文本。

#### 5. 其余声明核对

| 声明 | 实测 | 结论 |
|---|---|---|
| 四个脚本改为 `$JUDGE_DIR` → 同级 → 失败关闭 | 头部实现即此；无同级时 `FAIL 前置` | ✅ |
| 证据文档头部改为指向仓内 `docs/experiments/*.sh` | 文档第 4 行即此，且给出重跑命令 | ✅ |
| "文档里写明第一版是错的、被哪个门抓到" | 证据文档第 16–17 行有更正留痕（写明 `/tmp` 与硬编码路径、被 LOCAL-PATH 抓到） | ✅ |
| "`check-local-paths` PASS（扫描 61 个文本文件）" | 实测 61 | ✅ |
| "其余七门全过" | 七个 EXIT=0；版本门红在 V6（预期） | ✅ |
| "四个脚本重跑结果与修改前完全一致" | 0/0/1/1/0/1，与文档表格一致 | ✅ |

### 发现的问题

| 编号 | 严重度 | 问题 |
|---|---|---|
| **P1** | 中低 | `CHANGELOG.md` 自 **v0.9.0** 起每个版本段重复两次（0.9.0–0.15.2 + `[未发布]`），顺序也从"最新在前"变成"升序块 + 降序旧块"。**已发布的 v0.15.1 同样如此**。属历史债，与本次改动无关；`.find` 取第一份的 V2 目前不受影响（两份相同），但两份一旦分叉会读到旧文本。建议在下个功能版一并清理（不要为它单独开一版）。 |
| **P2** | 低 | 没有任何门检查 CHANGELOG 的结构（版本段唯一、顺序、每条版本号对应一个 tag）。这类"文档索引正确性"目前完全靠人眼——和 VS1/VS2 想做的那类检查同族。 |

### 结论

**技术事实：成立，可以 tag。**

- ✅ 上一轮两处（"八门全过"失实、脚本以 1 退出）都真改好了，且保留了更正痕迹。
- ✅ 四脚本 exit 全 0；`exp-chain` 数值仍为 0/0/1/1/0/1。
- ✅ `check-local-paths` PASS（61 文件）；其余七门全过；版本门红在 V6（准备中，预期）。
- ✅ 证据文档的留痕、脚本的 `$JUDGE_DIR` 解析、`61` 这个数字，逐条与事实相符。
- ⚠️ 新发现 P1（CHANGELOG 自 0.9.0 起重复、顺序乱）是历史债，**不阻塞本次 tag**；
  P2（无门查 CHANGELOG 结构）建议随 P1 一起处理。

**发布批准：不由本记录给出。** 本记录只产证据（OS0 / BOOT-2）；人工签核待 wenjie。
打 tag 后请记得生成清单并同步装配仓 `BLOCKS.yaml`（当前它会因 law/judge 版本未登记而红）。

## v0.16.0 复核（2026-12-16）

- 对象：law 0.16.0；tag v0.16.0；release.manifest 0.16.0；tarball sha256 `6031a75ab3aa139f9702681967338a74f9edfa7e7cc6edad38e80de4ab5d7ae6`；files 230。
- lawIdentity：law 0.3.0 / rules 75068e90845f / gates 0122d4af71a0 / governance 9914e92a10e4 / 206 rules / 27 executors。
- 接受：L1-02 rev10、W1 八部、14 部 legacy 全部 acceptance，共 23 份；accepted 206/206；pending 0。
- 复核依据：L1-02/W1 red-team PASS + verifier PASS；legacy 14 red-team PASS + verifier conditional（条件随 acceptance/证据刷新关闭）。
- 已知 minor accepted-risk：L2-06 E1/Q5、L2-07 E1/Q7 两个 pending 网格；R1 风险理由；部分历史文案/修订记录；legacy 复核为 conditional。
- 未 npm publish；本记录不构成 owner 之外的批准。


## v0.17.0 复核（2026-12-17）

- 对象：law 0.17.0；9 部 legacy 内容清理 revision；23 份 acceptance。
- 复核：legacy-content-red2 PASS；legacy-content-ver2 conditional-GO，条件随新审阅记录/acceptance 落盘关闭。
- 已核：L2-01 rev5、L2-04 rev6、L2-05 rev6、L2-10 rev3、L3-01 rev3、release.* rev2；L2-08 等未改；L2-06/07 pending 保留。
- 检查：law audit PASS；23 acceptances；coverage 206/206；pending 0。
- 未发布 npm；本记录不构成 owner 之外的批准。
