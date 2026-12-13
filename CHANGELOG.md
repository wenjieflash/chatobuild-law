# Changelog

> 版本 0.x：**未承诺兼容（no compatibility guarantee）**。接口可能在次版本变更。

## [未发布]

### 新增

- 统一完备性矩阵（`corpus/index.yaml#completeness` → `docs/CORPUS.md`）
  两类完备性 × 五部法 = 10 格，当前只有 2 格完成。
- `render-corpus` 支持渲染该矩阵（要素级状态 + 建议顺序）

按 V1：gates 指纹已变但未发版，故显式标注「未发布」。

## [0.6.4] - 2026-12-13

### 新增：L2-05 增 V2 外部复核触发规则

V1 管「何时必须发版」，V2 管「发版之后谁来判定」——两者同构，都以可观测痕迹为准。

- 已发布版本须有该版本号的复核记录
- 纯文档版本可在 CHANGELOG 声明 doc-only 免责（自证可记录，不可默认）
- 准备版本期间豁免，发布后立即生效

动机（真实发生）：v0.4.2 / v0.6.2 / v0.4.3 / v0.6.3 连续四个版本只有 CI 与作者验证，
没有任何机制提示这件事——缺口是隐形的。

## [0.6.3] - 2026-12-13

### 修复

- `lawIdentity` 读法条时漏改根目录（`ROOT` → `at`）：对 tag 树计算指纹时会去别的块找法条，
  可能读到错误内容或报 ENOENT。「三指纹」是 V1 与所有归属判定的基础，根目录错等于归属错。
- `check-version` 同类问题：按自身块而非目标块计算指纹（跨块判定时会错报）。
- `law-version` 的 `walk` 未容忍缺失目录：目标块无 `scripts/` 时直接崩。

按 V1，这属于「指纹已变但未发版」，故在此显式标注——未发布状态必须可见。

## [0.6.2] - 2026-12-13

### 新增：L2-05 版本与退役法（V1）

补上「什么变更必须发新版本」——此前没有规则，每次改完都要人临时判断，已发生三次。

判据是机器可比的：**以三指纹（law / rules / gates）是否变化为准**。
任一变化 → 必须发版；全不变 → 可不发版，但主干未发布时 CHANGELOG 须标注「未发布」。

同时登记本部的既有条款（OS5 / OS12 / OS14 仍居 OS 律，交叉引用）。

法典进度：L2 三部完整（交付 / 主体授权 / 版本退役）、两部部分、一部空白。

### 修复

`lawIdentity` 支持指定根目录，供清单对 **tag 树**而非当前工作树计算指纹
（此前会谎报发布态内容）。

## [0.6.1] - 2026-12-13

### 修复（由外部复核输出发现）

- `grid.yaml#lawContract.version` 写 0.1.0，而宪法 revision 已是 0.2.0（第二章入宪时漏跟）。
  没有任何门检查这个快照是否跟得上实际版本——属门的边界。
- rules 指纹以块 id 作锚，避免空规则集哈希碰撞（本块 38 条，不受影响，但与 release 侧保持同算法）。
- 记录 v0.6.0 外部复核原始数据与指纹。

## [0.6.0] - 2026-12-13

### 立法归立法：法条与网格回迁本块

原则：立法者不得是执法者（P2 → D1/A3）。此前 OS/CH/BOOT/GATE 法条与 49 格网格
住在 release 块，而 release 又跑判定——等于自己定标准、自己检查，实质自签。

迁入：
- `statutes/open-source.statute.yaml`（OS1–OS17）
- `statutes/release-channels.statute.yaml`（CH0–CH5）
- `statutes/bootstrap.statute.yaml`（BOOT-1..3）
- `statutes/gates.statute.yaml`（GATE-LOCK / CI / FIXTURE / PIN）
- `grid.yaml`（交付法 49 格完备性）、`stages/` + `render-stage`

### L2-01 主体与授权法定稿

- S13–S16 补齐：依据失效传播 / 范围重确认 / 对外发言唯一性 / 承诺撤回
- 49 格 pending 归零（covered 38 · n/a 11），状态 proposed → **accepted**
- 所有者裁定四项默认：传播自动 · 兜底 12 个月 · 仅 published 强制发言人 · 静默不构撤回

### 数据

- 本块新增 `spokesperson: wenjie`（S15：已发布块唯一对外发言人，必须是人）
- provides +5 项，contractBudget 7 → 12
- `statutes.index`：四份法条由 moved 改回 accepted（本块自带）

## [0.5.0] - 2026-12-13

### 改名：chatobuild-constitution → chatobuild-law

理由：本块已不止是宪法，而是**宪法 + 基本法 + 登记表**的完整法典。
名字低估了内容，并且已经造成过一次误解（"仓库还叫宪法，是否合适"这个问题本身）。

- 名字跟随**变更驱动力**：本块 driver 就是 `law`，不是 `constitution`
- 宪法仍是其中一层（文件仍叫 `constitution.v1.yaml`），块是法典
- 破坏性变更：块 id、包名、skill id、插件名同步变更；版本 0.4.0 → 0.5.0

### 历史处理

- 已发布的 tag `v0.4.0` 内嵌旧名，按 A5 不可变原则**不改写历史**
- `docs/EXTERNAL-REVIEW.md` 保留原文，加注记说明复核发生于改名前
- 旧仓库地址由 GitHub redirect 覆盖

## [0.4.0] - 2026-12-13

### 宪法增章：第二章「权力与授权」P1–P7

依据 AMEND-001（所有者批准选项 A：七条整体入宪）。

七条由「一个权力行为的失效方式」枚举推导得出，不是头脑风暴：

| 条 | 内容 | 挡住的失效 |
|---|---|---|
| P1 | 授权来源 | 僭越 |
| P2 | 禁止自签（与 A3 分工：A3 管工序，P2 管主体） | 利益冲突 |
| P3 | 授权可撤销、可追溯、可限定 | 权力永续 |
| P4 | 代行者边界（AI 不可批准/否决） | 责任错位 |
| P5 | 法源位阶（宪法 > 基本法 > 领域规章） | 双重权威 |
| P6 | 决定可复核，结论须携带依据版本 | 终局 |
| P7 | 后果归属（被授权不转移后果） | 有权无责 |

### 授权分界

明确以「是否产生对外效力」作为分界，取代「执行 vs 批准」的切分：
内部效果作者自主；对外效果需来源正当且不得自签。

### 法典骨架

- `corpus/index.yaml` + `docs/CORPUS.md`（可 --check，已挂 audit 与 CI）
- L1 四部齐全（权力与授权已补）；L2 六部中两部空白、三部部分、一部完整

### 修复

- `scripts/render-corpus.mjs` 写死了本机绝对路径 —— 被 OS6（不伤害使用者）抓到，正是该条款要防的「别人拿去跑不通」
  （注：本行原文引用了该路径，又被 OS6 拦了一次 —— 文档里写本机路径本身就是泄漏）

## [0.3.1] - 2026-12-13

### 修复

- 复核记录补 `specRepo`：GATE-PIN 此前把 `specTag` 拿到**被判定块自己的仓库**里找，
  而规范 tag 属于 release 仓库 → 误报"引用了未发布的规范"。
- v0.3.0 的 tag 缺陷下已推送；按 A5 不可变原则不移动，改由 0.3.1 承接。

### 暴露的流程缺陷（已修在 release 侧）

发布流水线此前只跑**目标块自检**，没跑**规范判定**——自检通过 ≠ 够格发布。
`publish.mjs` 已增加一步：用规范所在块的判定器指向目标块，任一红即拒绝发布。

## [0.3.0] - 2026-12-13

### 发布

- `openSourceStatus`: `not-yet` → `published`（经外部复核两步 + 所有者批准）
- 外部复核记录钉住规范版本：`specTag: v0.2.0`（GATE-PIN 要求）
- README 增加「如何被规范判定」两步法，外部复核者可直接执行

### 复核结果

| 步 | 内容 | 结果 |
|---|---|---|
| 1 | 本块自检（B1–B8 / K1–K6 / 门锁） | 8/8 · 6/6 · PASS，指纹 `bde652b51427` / `e0c930be3068` |
| 2 | 规范判定（release v0.2.0） | 开源就绪 15/15 · 发布渠道 6/6 · BOOT-1 PASS |

## [0.2.0] - 2026-12-13

### 本节的意义

本版不是"加功能"，是**被开源规范判出来的 6 处缺陷**的修复。
判定由 `chatobuild-release` v0.2.0 执行（该块已通过外部复核并批准发布），
说明规范已经能对第二个块生效——这是它第一次真实使用。

### 修复（对应规范条款）

- `OS10` 未声明 `contractBudget` → 补 10（原 7 项契约）
- `OS11` README 未展示"任何非本机 shell 环境" → 补齐，与清单一致
- `OS12` 环境矩阵无时效 → 补 `lastVerified` + `validDays: 180`
- `OS13` **README 写着 `npm run oss`，但该脚本已随判定器迁至 release 块** → 删除漂移命令（真实文档缺陷）
- `OS14` 未显式声明 `eol` → 补 `[]`
- `OS15` README 无卸载段 → 补
- `OS16` 未声明 `depsPolicy` → 补 `zero-dependency`

判定结果：开源就绪 15/15 · 发布渠道 6/6 · 自举条款 PASS。

### 诚实说明：三项最初只是"补齐字段"

首轮修复让门变绿了，但有三项只满足字面：
- `OS10` 预算设 10 而实际 7 —— 等于悄悄预批 3 个未来契约 → 收紧到 7
- `OS15` 卸载写 `rm -rf node_modules dist` —— 但本块零依赖，`node_modules` 根本不存在 → 改为真实说明
- `OS13` 删掉了漂移命令，却没说判定器去哪了 → 补「判定器在哪」段

门绿只证明"字段齐了"，不证明"问题解决了"。

## [0.1.1] - 2026-12-13

### 修复

- v0.1.0 的 tag 树不含 `scripts/make-manifest.mjs` 与 `release.manifest.json`，导致「签出的发布物无法自我验证」。
  tag 已公开，按 A5 不可变原则不移动，改为切 0.1.1。
- CH0 判据收窄至字段层面（渠道 id/url 提到平台是正常的）
- CH2 增加单渠道校验，避免真空通过

### 说明：清单为什么不进 tarball

发布清单描述一个发布，若要求它包含在自己描述的 tarball 里，会出现「清单哈希要包含清单自己」的自指矛盾。
因此：**先打 tag，再由 tag 生成清单，清单作为发布记录提交在 tag 之后**（与 npm/SLSA 做法一致）。

## [0.1.0] - 2026-12-13

### 新增

- 宪法本体：目的 + 推导记录 + 7 条必要条件（A1 外化 / A2 未知优先 / A3 判定独立 / A4 注意力预算 / A5 时效 / A6 减速带 / A7 有界与终止）+ 检验律 C1 不可静默 + 修宪程序 + 可证伪元规则
- 法条：`pluginization.decomposition`（分解律 D1–D7）
- 法条：`release.open-source`（开源就绪律 OS0–OS7）
- 法条：`release.channels`（发布渠道律 CH0–CH5）+ `schema/release.manifest.v1`：平台无关发布单元
- 门：`npm run release`（发布渠道门，可对任意块运行）
- **推导程序**：`derivationProcedure`（不变量 × 违反性提问 = 49 格；三态；pending 棘轮）
  —— 修正此前「条款→规则」翻译冒充推导的问题
- `grid.yaml` + `npm run grid`：规范完备性网格，49 格全部有处置，输出 7×7 报告
  当前：covered 12 · pending 10 · n/a 27 · 适用格覆盖率 55%
- 块清单 / 法条 / 归属三份 schema
- 块自检 `npm run check`（B1–B8 + K1–K6）
- 开源就绪门 `npm run oss`（OS1–OS7，通用：可对任意块目录运行）
- DSH 插件形态：`package.json` + `cordis.patch.yml` + `index.js` + `skill/`（permissions 仅 `fs.read`）

### 决策变更（2026-12-13）

- **承认第 7 个变更驱动 `release`**（交付/托管实践）。举证：换托管平台或加镜像时，法律/判定/产物/存量/上下文/意图六者全不变。
  根因：此前环路模型止于「人的判断」，漏了「交给外部」这条回路。
- **开源规范应从 constitution 独立成块**（driver: release），OS/CH 法条与判定器迁出，净增块数 = 0（D5）。
- **开源顺序反转**：开源规范 → 用它判自己（固定点）→ 宪法 → converge/map。
  理由：判据③（下一个动作的前置）决定顺序，此前只用了判据①（价值靠被引用）。
- 阶段目标改为：让「够不够格开源」可判定，且第一件被它判定通过的东西就是它自己。

### 迁移：开源规划出（2026-12-13 · G0-2）

- `release.open-source`（OS）与 `release.channels`（CH）法条、判定器 `check-oss`/`check-release`、
  合规网格 `grid.yaml` 与 `check-grid`、阶段视图 `stages/` 全部迁至 `chatobuild-release` 块
- 本块只保留：宪法 A1–A7、分解律、块/法条 schema、自检（check-block / check-decomposition）
- 净增块数 = 0（D5）：块数仍为 7，只是把 release 驱动从 law 里提出来
- 注意：`publish.mjs` / `make-manifest.mjs` 仍留本块（属 release 驱动，后续任务迁移；KI-006）

### 首次发布（2026-12-13）

- 渠道：`git@github.com:wenjieflash/chatobuild-constitution.git`（GitHub，主渠道）
- tag `v0.1.0` 已推送；发布单元 = tag + tarball(sha256) + 31 个文件的 sha256 清单
- `npm run publish`：四条前置 fail-closed（工作区干净 / git 身份 / 除渠道外全门绿 / 远端可达），默认 dry-run
- `npm run manifest`：由 tag 生成内容定址清单（先打 tag 再生成，避免自指矛盾）

### 已知债务

- KI-001：pm-tidy 与 map 争同一驱动（inventory），应合并
- KI-002：pm-demand / pm-workflow 是编排，属配置层不是块
- KI-003：pm-landingpage-original-4.0.0 已被取代但未退役
- KI-004：intent 块缺位，9 个技能无归属块
- KI-005：开源规范（规则+判定器）错居 constitution，应独立为 release 块
