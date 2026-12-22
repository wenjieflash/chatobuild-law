# Changelog

## [0.18.1] - 2026-12-22

### 修复

- DSH 插件 `list()` / `get()` 保留 `invocation` 元数据，避免加载后破坏全局对话。
- npm 包 `files` 纳入 `cordis.patch.yml`，保证 DSH plugin 安装可读到 overlay。
- 重新生成 v0.18.1 release manifest。

## [0.18.0] - 2026-12-21

### 新增

- 专用 `law identity` CLI：`node cli.js law-identity [--root <law-root>]`，输出 `LawIdentity` JSON。
- package `bin` 暴露 `chatobuild-law`。

### 变更

- package / PROJECT / skill distribution version：0.18.0。
- 重新生成 v0.18.0 release manifest。

## [0.17.0] - 2026-12-17

### 变更

- legacy 内容 minor 清理：L2-01 kind/错字、L2-04 规则顺序、L2-05 外部引用、L2-10/L3-01 草案残留、release.* revision/amendment。
- 9 部受影响法重新独立复核并重写 acceptance（rev 5/6/6/3/3/2）。
- L2-06/07 pending 格保留（accepted-risk）。
- 23 份 acceptance；206 条规则 accepted；pending 0。


## [0.16.0] - 2026-12-16

### 新增 / 变更

- L1-02 rev10 与 W1 八部法 acceptance 完成；14 部 legacy 全部补 acceptance（23 份）。
- accepted 206 条规则；coverage 206/206；pending 0。
- DT12 事件等级与 L3-03 CH3 对齐；CR 事件权威 owner 确认；L2-09 rev8。
- 14 部 legacy 修订记录/引用/owner 证据补齐；legacy 过渡完成。
- lawIdentity 更新；release.manifest 按 0.16.0 重建。


> 版本 0.x：**未承诺兼容（no compatibility guarantee）**。接口可能在次版本变更。

## [0.9.0] - 2026-12-14

### 新增

**跨块判定能力（M2 真实战场）**：law 第一次判自己之外的块。

- 对 6 个块运行 `check-block.mjs`：**只有 2 个符合块的宪法定义**（law 自己 + release），
  其余 5 个缺 `skill/skill.yaml` / `cordis.patch.yml`（engine 还缺 `package.json`）
- 详见 `docs/FINDINGS-20261214-cross-block.md`

### 修复

- `check-block.mjs` 在目标块缺 `package.json` 时**崩栈（ENOENT）**。
  判据崩溃比判定失败更坏——它看起来像"没跑过"而不是"不合格"。
  已改为 fail-closed：四件套缺任一即报 `FAIL 前置 … 不是块：缺 X / Y`，退出码 1。

### 提出（未裁决）

块的定义是否适用于"被代码调用的库类块"（judge / map）——需按
`constitution.v1.yaml#amendment` 由所有者裁决。本文只提交反例与论证，不自行修宪。

## [0.10.0] - 2026-12-14

### 变更（破坏性）

**技能清单路径统一**：`skill/skill.yaml` → **`skills/<块 id>/skill.yaml`**

依据：DSH 已安装的 15 个技能全部是 `~/.dsh/skills/<id>/skill.yaml`。
旧布局（单数 `skill/`、不按 id 分目录）在同一个 `~/.dsh/skills` 命名空间里会与真技能冲突，
且 `check-block.mjs` 只认单数路径 → 对 `skills/<id>/skill.yaml` 的块（如 converge）**假阴性**。

- `check-block.mjs`：skill 路径按块 id 推导；旧路径不再接受
- 本块自身迁移：`skill/skill.yaml` → `skills/chatobuild-law/skill.yaml`
- `PROJECT.yaml#skillManifest` 同步；`BLOCK.md` 的三方对齐表更新

### 迁移指引（其它块）

```bash
mkdir -p skills/<块 id>
git mv skill/skill.yaml skills/<块 id>/skill.yaml
rmdir skill
# 同步 PROJECT.yaml#skillManifest 与 package.json#files（如有）
```

## [0.10.1] - 2026-12-14

### 修复

`check-block` 的两处路径问题（都是在判 converge 时暴露的）：

1. **无 PROJECT.yaml 时无法定位 skill 清单**：原来用 `PROJECT.yaml#id` 推导路径，
   缺 PROJECT.yaml 就变成 `skills/?/skill.yaml` —— 用"缺件"掩盖"缺件"。
   已加目录名兜底。
2. 曾尝试"按 `package.json#dsh.bundle.patch` 解析 cordis 位置"以兼容
   `skills/<id>/` 形态，但 B6 仍要求根目录有 `cordis.patch.yml` —— **两处规则互相矛盾**。
   已选定单一形态：**根即插件**（根 package.json 声明补丁，补丁在根）。

## [0.11.0] - 2026-12-14

### 新增

**B9 判据：插件入口必须真能加载**（apply(ctx) → 注册 provider → list/get 返回非空正文）。

起因是本块自己的一个真缺陷：
`index.js` 用 `new URL("../", import.meta.url)` 取仓库根，实际指向**上一级目录**，
`apply()` 一调用就 ENOENT。而当时 check-block 只校验清单、不加载插件，
于是「L1 可独立安装」这个声明**与事实不符，却没有任何门能发现**。

这是"声明与兑现分离"的典型：清单写得再一致，不真跑一遍就不知道能不能装。
负例验证：把 `./` 改回 `../` → B9 立刻红。

### 迁移补漏

`skill/SKILL.md` 在 v0.10.0 迁移时被遗漏（只移了 skill.yaml），已补到
`skills/chatobuild-law/SKILL.md`，并同步 `index.js` 的 locator。

## [0.12.0] - 2026-12-14

### 变更

**身份位置由块清单声明，判据不再按约定猜。**

三种块形态此前只有一种能被判对：

| 形态 | 例子 | 身份位置 |
|---|---|---|
| 单包块 | law / judge / map / release | 根 |
| 插件在子目录 | converge（已迁到根） | 根 |
| **多包仓库** | **handoff**（4 个包，插件在 `packages/dsh-handoff/`） | **不在根** |

现在 `check-block` 从 `PROJECT.yaml#distribution` 读三处位置：
`packageJson` / `skillManifest` / `cordisPatch`，缺省才回退到根。
这样多包仓库不必为了合规把插件搬到根，单包块也不必写多余声明。

### B9 口径修正

原判据要求"注册 skill"，但 DSH 插件可以注册 tools / commands / inject——
handoff 注册的就是 3 个 tools。改为「apply 跑通且至少注册一件事」。

### 修掉的 bug

1. 入口路径推导：`packageJson` 无斜杠时目录算成文件名 → 得到 `package.json/index.js`
2. 缺件检查一度被我误删，导致缺文件时 ENOENT 崩栈（判据崩溃比判定失败更坏）

### 顺带（判六个块时暴露）

- **release / converge 的 `index.js` 与 law 有同一个 bug**：`new URL("../")` 把根算到仓库上一级，
  `apply()` 一调用就 ENOENT。三个插件（law/release/converge）此前**从来加载不起来**，
  而没有任何门能发现——B9 第一次运行就抓到了。
- release 的 `skill/SKILL.md` 迁移漏项（与 law 同一处）

## [0.13.0] - 2026-12-14

### 新增

**版本与复核门（执法委托 judge）**：`scripts/check-version.mjs`。

本块此前**完全没有版本/复核门**——于是 0.9.0~0.12.0 五个版本在无外部复核记录的情况下
被标为 `published` 也没人发现。这是"立法者不受自己法律约束"的结构缺口。

- 本块**不实现** V1/V2/V6/V7，委托 `chatobuild-judge`（$JUDGE_DIR → 同级目录 → 失败关闭）
- 理由：L2-05（版本递增 / 外部复核）是本块立的法，执法应在 judge——否则取消制衡（A3）

### 同时暴露的债（V7 抓到）

本块 `release.manifest.json` 停在 **0.8.0**，而 package 已到 0.13.0（落后 4 个 minor）。
陈旧清单让 V1/V2 一直走「正在准备」的捷径——**清单自己从不被校验新鲜度**。
judge 已新增 V7 判据补这一维；本块需按发布流程重新生成清单（release 块有 make-manifest）。

## [0.14.0] - 2026-12-14

### 变更（立法）

**V2 收紧：定义「纯文档版本」——堵住 doc-only 免检漏洞**

此前 V2 只写「纯文档版本可在 CHANGELOG 声明 `doc-only: true` 免除复核」，
**从未定义"纯文档"**。于是任何人写下这一行就能跳过复核——条款表述不严造成的漏洞
（按本宪法 metaRule，应先判"模型缺接口还是条款不严"，此处是**条款不严**，故收紧而非新增条款）。

现在 `pureDocDefinition` 给出可机械验证的判据：
1. 自上一发布 tag 起的 changed-file 全在 `docs/**` 或 `*.md`
2. 身份文件只允许 `version:` 一行变化（键感知比较，单行 JSON 不会误杀）
3. CHANGELOG 该版本条目下必须有 `doc-only: true` **且** `doc-only-reason: <一句话>`

并给出负面清单 `notPureDoc`（永不豁免）：`scripts/**`、`*.mjs|js|py|sh`、`schema/**`、
任意 `*.json`（身份文件 version 行除外）、`corpus/**`、`gates.lock.yaml`、`*.patch.yml`、依赖与锁文件。

执行侧在 judge v0.5.0（V2 的 doc-only 分支改为机器校验）。

## [0.15.0] - 2026-12-14

### 文档 / 立法程序

- **补记复核空档台账**：v0.9.0~v0.12.0 五个版本从未做外部复核，此前台账没写这件事
  （事实只散在 CHANGELOG 与脚本注释里）。按 A5 照实登记，不补造记录、不删历史。
- **L2-05 的 `revision` 由 2 递增到 3**：V2 的收紧是实质修订，修订号必须跟着变
  （外部复核 P2 指出：改了条文却没动 revision）。

## [0.15.1] - 2026-12-14

### 修复

`package.json#files` 仍写 `skill`（单数），而技能清单早已迁到 `skills/<id>/`（v0.10.0）。
按 `files` 打包时会漏掉整个 `skills/` 目录——首轮外部复核即指出，v0.13/0.14 未处理。

## [0.15.2] - 2026-12-14

### 修复

**本块过不了自己的 LOCAL-PATH 门**（外部复核第八轮指出，责任在我）。

起因：为"法条修订提案"补证据时，把四个实验脚本放进 `docs/experiments/*.sh`，
里面写死了本机的 judge 绝对路径（形如 `<家目录>/Projects/chatobuild-judge/...`）。

```
FAIL  LOCAL-PATH  本机绝对路径：docs/experiments/exp-chain.sh:2
（四个脚本全中）→ npm run audit EXIT=1
```

这正好是 LOCAL-PATH 判据要防的：**本地能跑 ≠ 别人能跑**。
而且它出现在"用来证明我值得信任"的证据包里，讽刺得很具体。

- 四个脚本改为 `$JUDGE_DIR` → 同级 `../chatobuild-judge` → 失败关闭（各块已有的解析方式）
- 证据文档头部从 `/tmp/chain2.sh…` 改为指向仓内 `docs/experiments/*.sh`
- 并留痕：文档里写明第一版是错的、被哪个门抓到

> 更正（外部复核指出）：本段原写"八门全过"，**失实**——版本门 `check-version` 此时是红的
> （`FAIL V6 缺 tag v0.15.2`）。那在"准备中"状态下属预期，但"八门全过"是错的说法。
> 准确表述：除版本门待 tag 外全过。

验证：`check-local-paths` PASS（扫描 61 个文本文件）；其余七门全过；
四个脚本重跑结果与修改前完全一致。

## [未发布]

### W1 L2/L3 dry-run 修复（2026-12-16）

- L2-09 rev5：DT11/DT13 纳入推导路径；path C 修正；补 amendments。
- L3-04 EN6/EN7、L3-08 OP5 文本矛盾修正；L3-02 E1/Q6 改 covered。
- L3-03–L3-08：asks 改为要素功能性问句；Q6/Q7 去模板化，按条款语义转换矛盾格。
- 仍保持 pending；无 acceptance、无发布。

### owner 全选 A 落地（2026-12-15）

- L1-02 rev5：新增 LF21 存量法过渡（14 部 legacy 至 2027-06-30）；LF9 澄清 owner 授权标准执行不构成 AI 批准；LF1 加“同层内”与 P5 细化说明；LF2 增 accepted→pending-review；LF6 引用 L2-04 JD2/JD7；LF18 存量过渡例外。
- 修订记录改为 amendments[]（schema 化，含 counterexample/impact/effectiveAt）；移除一次性 amendmentRev3/Rev4。
- check-delegation：critical/major 均须 closed；仅 minor 可 accepted-risk；自测 14/14。
- 内容指纹扩展：title/owner/covers/derivesFrom/effective/transition/reviewDue/amendment(s) 纳入 rules 与 acceptance contentFingerprint。
- L1-02 仍 pending-review，尚无 R3 acceptance；L2-09/L3 仍 pending；不发布。

### L1-02 rev4 文本修复（2026-12-15）

- LF1 改为与宪法 P5 一致：同层特别法优先；以新替旧必须显式声明，未声明并存。
- LF5 删除不可表示的 `expired` 状态，统一为 `pending-review`。
- 补 `effectiveAt` / `effectiveCondition` / `transition`；补 `amendmentRev3`、`amendmentRev4` 修订记录。
- revision 3 → 4；L1-02 仍待 R3 acceptance/新复核，尚未移出 legacy。

### M7 证据入仓与指纹口径说明（2026-12-15）

- 新增 law 仓内 `evidence/`（law-files/statute-grid/law-coverage/delegation/law-identity-parity/audit/judge-audit），acceptance/review 可直接引用仓内路径。
- 新增 `docs/IDENTITY.md`：明确三指纹（law/rules/gates）用于判定，governance 为发布/审计辅助指纹；四字段 lawIdentity 与 versionLine 三字段的差异显式记录。
- 当前仍未接受任何法；M2（L1-02 rev3 legacy）、M6（口径同步）、schema 接线仍待处理。

### owner 决定与第四轮后修复（2026-12-15）

- 落地 owner 边界：`governanceModel.mode=declaration`；`governance/owner-ledger.yaml`+schema（手工抽样/撤回台账）；L1-02 加入 mandate scope/pilot（仍暂留 legacy 待复核后接受）。
- decisionCard 真正校验：`适用法案` 精确单法、`适用 revision` 匹配、owner 决定精确行；`r2-bad-card` 自测。
- CI full-audit 增加 fetch-depth/fetch-tags，避免 V6 因缺 tag 失败。
- 第四轮独立复核：red-team fail / verifier fail（详见 governance/reviews 之后的记录）；未接受任何法。

### 第三轮复核后修复（2026-12-15）

- decision card 必须 acceptance、单法案、revision 匹配、owner 决定精确行；process 卡不可复用；自测 12/12。
- lawIdentity.rules 纳入 status/revision/testable/consequence/grid/acceptance；当前内容指纹变化可被 V1 观察到。
- release.manifest 记录 governance 基线；V1 可比较（旧清单兼容）。
- CI judge 检出为同级 chatobuild-judge；README 判定器指向 judge；judge 适配器 versionLine 绑定目标块。
- L3 网格：修正 CH2/CH5/CH6/CH7、EN3/EN4/EN5、QU3/QU7、SC3/SC7 等矛盾 n/a；asks 改为基于规则实质的验证问句；revision 递增。
- CR/index/L2-09 transition/decision card 更新为 L3-02 窄化保留；旧 release readiness 事实修正；第三轮复核记录入 governance/reviews。
- 当前 lawIdentity 以实跑为准；audit/parity/judge audit 通过。

### L3-03 CH9 与 judge 自动门实跑（2026-12-15）

- L3-03 增加 CH9 事件通知（适用期限、owner/受影响方/合同相对方、记录、高风险人工批准、不得隐瞒）。
- L2-09 DT12 引用 L3-03 CH9 的一般通知程序；L3-07 SC6 引用 L3-03（登记/分级/通知）。
- `npm run audit` 增跑 `judge-bootstrap.mjs`、`judge-release.mjs`、`judge-oss.mjs`（law 块），23 条 release 映射规则不再是“只映射未执行”。
- 当前 lawIdentity `rules ef1d3caae4ec` / `gates 42d3d7047064` / `governance eede3a1c4cd9` / 205 rules / 26 executors；accepted 145 / pending 60。

### 治理文件纳入 lawIdentity（2026-12-15）

- law/judge `law-version` 增加 `governance` 指纹（governance/**/*.yaml|md：mandate、decision cards、reviews、CR 等）。
- lawIdentity 现为 `law/rules/gates/governance` 四指纹；judge V1 对旧清单向后兼容：仅当清单声明 governance 时比较；新清单可启用。
- `check-law-identity-parity` 比对四指纹；judge audit 通过。
- 当前 `rules 41238ca44409` / `gates 42d3d7047064` / `governance eede3a1c4cd9` / 204 rules / 26 executors。

### L3-02 窄化保留（第二轮复核后，2026-12-15）

- L3-02 从完全退役改为「判定与证据补充法」：仅保留 L2-04 未覆盖的 EV3（覆盖/抽样）、EV4（负例/对抗）、EV6（记录/公开/失败）。
- EV1/EV2/EV5/EV7 由 L2-04 权威覆盖，不再复制；status=pending-review，revision 3；21 格网格；mandate 试点加回 L3-02（R2）。
- CR-2026-12-15-LAW-CONVERGENCE 追加修订说明；corpus/index L3 summary 恢复 proposed 7。
- 当前 ruleCount 204（145 accepted + 59 pending）；audit 通过。

### L3-03 发现/报告与 owner 决定记录（2026-12-15）

- L3-03 增加 CH8 事件发现与报告（内部/外部通道、受理、分级、反馈、不得压制/报复；高风险按 LF19 + owner 批准）；CH2 高风险映射 LF19 R2/R3。
- CH8 映射到现有网格 E3/Q4（clauses: [CH3, CH8]）；revision 3。
- `request.md` / owner-governance-instruction 追加 owner 第二条决定（不按现稿接受；先收敛 + 补网格；再复核）。
- 当前 ruleCount 201（L3-02 仍 superseded；待 owner 决定是否窄化保留 EV3/EV4/EV6）。

### 第二轮复核后修复续（2026-12-15）

- L2-09 增加 DT13 数据地域/跨境；openQuestions 清零；规则 13 条（pending）。
- L3-03/04/06/08 修正与回滚/撤回矛盾的 n/a 格（E4/Q6、E6/Q6、E5/Q6、E5/Q6）；asks 改为要素化问句。
- check-statute-grid：所有非 superseded/retired 法缺网格都 FAIL；修复 checked=0 掩盖 fails 的路径。
- 新增 `scripts/check-law-identity-parity.mjs`（JUDGE_DIR/sibling），纳入 `npm run audit`；executor 26。
- 当前 lawIdentity `rules a049...` 需以本轮实跑为准；ruleCount 200（145 accepted + 55 pending）。

### 跨法收敛（owner 决定后，2026-12-15）

- L3-02 判定与证据法退役（supersededBy: L2-04）；内容由 L2-04 权威覆盖；冲突裁决 CR-2026-12-15-LAW-CONVERGENCE。
- 事件：L3-03 为登记/分级一般权威；L2-09 DT9、L3-07 SC6 引用。
- 发布：L3-04 为环境/发布/回读权威；L3-08 OP5 引用 L3-04 发布程序。
- 供应商/模型：L2-09 DT8 为第三方数据流向权威；L3-06 MI1/MI3 引用；L2-10 AI4 为 AI 工具/模型授权权威；L3-06 MI2/MI5 引用；L3-08 OP1 为资产归属权威，MI7 引用。
- 构建/产物：L3-01 GEN2/GEN5 权威；L3-04 EN2、L3-07 SC5 引用；L3-07 SC2 引用 L3-08 OP3；SC7 明确 owner 明示批准、AI 不得批准。
- `check-statute-grid`：superseded 跳过；accepted 法条缺网格即 FAIL（关闭 fail-open）。
- `corpus/index` L3-02 移除、L3 summary 更新；audit 通过。

### 复核修复：L2-09 隐私/泄露、L3-08 许可撤回、事件权威（2026-12-15）

- L2-09 增加 DT11 数据主体权利、DT12 数据泄露通知；网格通过 clauses 引用新规则；规则数 10→12（pending）。
- L3-08 OP5 改为「公开许可发布后不得单方撤回，只能新版/退役/按许可证处理」，同步 testable/consequence。
- L3-03 CH3 声明为事件登记与分级的一般权威；L3-07 SC6 引用 L3-03，不另设平行登记。
- audit 通过；law-coverage 仍 145（L2-09 未 accepted）。

### 治理门 schema 接线与 revision 绑定（2026-12-15）

- 新增 `scripts/lib/json-schema-lite.mjs`：零依赖校验 `owner-mandate` / `acceptance-record` / `review-record` 三份 schema。
- acceptance 必填 `lawRevision`、每个 review 必填 `reviewedRevision`；check-delegation 校验与法条 revision 一致。
- schema 校验已在 check-delegation 主检查与 mandate 加载中执行；负向自测仍 11/11。
- audit 通过；law-coverage 145/145。

### L3 结构网格补全与 L2-09 证据冲突修复（2026-12-15）

- L3-02–L3-08 各补 49 格结构网格（7 要素 × 7 问；covered 35 / pending 0 / n/a 14）。
- L2-09 DT9 改为判定/证据记录按 L2-04/L2-07 只追加、不擦除，过期标记 expired；修复与 JD7/RC7 的冲突。
- `check-statute-grid` 覆盖新增 7 部；audit 通过。

### 治理机制修复第一轮（独立复核后，2026-12-15）

- 试点风险分级统一为 R2（L3-02–L3-05 原 R1 与 LF19 冲突），全部需 owner 决策卡。
- 8 份草案补 `effectiveAt` / `effectiveCondition` / `transition`，修复 LF11/LF15 缺失。
- check-delegation 强化：legacy 基线（存量 15 部 grandfather，新 accepted 必须有 acceptance）、严格 owner 签名、复核者去重、证据文件存在、R2/R3 decisionCard 路径+owner 决定内容、R3 ownerExplicit、读取 mandate 字段；负向自测 11/11。
- 独立复核记录入 `governance/reviews/`（red-team fail / verifier conditional）；**未接受任何草案**。
- CI 新增 `full-audit-with-judge` 作业，检出 judge 后运行完整 audit。
- 仍待修：L3 结构网格、跨法冲突/重复、schema 接线、pending 进入 lawIdentity、evidence 旧快照等。

### 人机治理固化：owner 授权 + 独立复核 + 决策卡（2026-12-15）

- L1-02 立法法 revision 3，新增 LF17–LF20：授权批准、独立复核、风险分级、决策卡/抽样/撤回；owner 批准记录已写入。
- 新增 `governance/owner-mandate.yaml`（OM-2026-12-15-LAW-GOV-01，owner=wenjie，active；试点 L2-09/L3-02–L3-08）。
- 新增 schema：`schema/owner-mandate.schema.json`、`review-record.schema.json`、`acceptance-record.schema.json`。
- 新增 `scripts/check-delegation.mjs`：校验授权书、owner 记录、风险等级、两轮独立复核、作者不自审、关键 finding 关闭、R2/R3 决策卡；含 7 项负向自测。
- 新增 `docs/REVIEW-PROTOCOL.md`、`docs/DECISION-CARD.md`；`package.json` 包含 `governance/`；`gates.lock` 已重生成。
- law-coverage 增补 LF17–LF20；当前 145 条 accepted 规则，自动 131 / 仅人工 14（试点法未 accepted，不计入）。

### 降低人工覆盖：release 规则接 judge 自动门（2026-12-15）

- 新增 law 侧委托适配器 `scripts/judge-oss.mjs`、`judge-release.mjs`、`judge-bootstrap.mjs`（判定仍在 chatobuild-judge，不搬实现）。
- `law-coverage`：release.open-source OS1–OS7/OS9–OS17（16 条）→ judge-oss；release.channels CH0–CH5（6 条）→ judge-release；release.bootstrap BOOT-1（1 条）→ judge-bootstrap。
- 保留人工：OS0、OS8、BOOT-2/3、L2-08 BO1/2/4/5/7、L1-02 LF10/12/14/15/16，共 14 条。
- 结果：141 条 accepted 规则中自动 127 条、仅人工 14 条（原为 104/37）。
- `gates.lock.yaml` 重生成；audit 通过。

### 结构网格债务清偿（2026-12-15）

- 为 L2-08 块与组织法、L2-10 AI 行为与授权法、L3-01 生成与产物法补 49 格结构网格：
  - L2-08：covered 40 / pending 0 / n/a 9
  - L2-10：covered 45 / pending 0 / n/a 4
  - L3-01：covered 43 / pending 0 / n/a 6
- `corpus/index.yaml` 完备性矩阵同步；L2-08/L2-10 债务关闭；L3-02–L3-08 草案网格债务保留。
- `docs/CORPUS.md` 重生成；audit 通过。

### L3-02–L3-08 一般性法律草案（2026-12-15）

- 新增 L3-02 判定与证据法、L3-03 变更/事故/恢复法、L3-04 环境/发布/回读法、L3-05 质量与运行法、L3-06 模型/供应商/AI 资产法、L3-07 安全与供应链法、L3-08 开放/许可/知识成果法；均为 pending-review，未 accepted。
- 每部 7 条规则，均含 testable/consequence；`corpus/index.yaml` L3 条目改为 proposed，`docs/CORPUS.md` 重生成。
- `law-coverage` 保持 141 accepted 规则（新草案未 accepted，不纳入）；audit 通过。

### L2-09 数据、租户与保密法（草案，2026-12-15）

- 新增 `corpus/statutes/L2-09-data-tenant-confidentiality.yaml`（DT1–DT10；49 格：covered 43 / pending 0 / n/a 6）；状态 `pending-review`，待 owner 按立法法批准。
- `corpus/index.yaml` 增加 L2-09（proposed）、完备性矩阵加入 L2-09；缺口汇总新增“草案”列。
- `law-coverage` 保持 141 条 accepted 规则；L2-09 未 accepted，不纳入覆盖。audit 通过。

### 立法法：L1-02 正名并补全（2026-12-15）

- `corpus/meta/law-framework.yaml` 正名为「立法法」，revision 2；保留 LF1–LF8，新增 LF9–LF16：立法主体与提案权、审议与公开、批准/公布/生效、法律解释、冲突裁决与法律审查、法律清理与法典编纂、过渡与溯及、块规章与外部规则接入。
- 记录 owner 指示为修法依据；status 保持 accepted；`corpus/index.yaml` L1-P5 改名并重生成 `docs/CORPUS.md`。
- `law-coverage.yaml` 同步至 141 条 accepted 规则（自动 104 / 仅人工 37）；audit 通过。

### W9：索引/corpus/审计与指纹同步（2026-12-15）

- `corpus/index.yaml`：L1 增 L1-P5（L1-02）；L2 增 L2-08/L2-10；L3 增 L3-01 并登记待立目录 L3-02..08；L4-04 注明通用规则迁 L3-01。
- 完备性矩阵新增 L2-08/L2-10（结构完备性网格未建，记 none 债务）；summary 更新为 9 部 × 两类。
- `docs/CORPUS.md` 由 `render-corpus.mjs` 重生成；`npm run audit` PASS。
- 未改 release/版本发布：保持 `[未发布]`；未发布、未改 judge/engine。

### W8：law-coverage 约定与校验器（2026-12-15）

- 新增 `law-coverage.yaml`：133 条 accepted 规则逐条映射到 verifier 与 consequence；自动检查 101 条、仅人工复核 32 条（语义项由 owner-law-review 复核）。
- 新增 `schema/law-coverage.schema.json` 与 `scripts/check-law-coverage.mjs`：校验 accepted 规则全覆盖、无多余/重复、verifier 可解析、manual 程序有 owner/trigger/record、consequence 非空；纳入 check/audit。
- `gates.lock.yaml` 同步；audit 通过。

### G1：owner 批准第一批法条（2026-12-15）

- owner 指示继续 W8–W10 并记录 G1 批准；七部首批法条状态转 `accepted`（L1-02、L2-04 rev4、L2-06、L2-07、L2-08、L2-10、L3-01），每部加 `g1Approval`。
- `check-law-files.mjs` 认可 `g1Approval` 作为 accepted 的 owner 批准证据；`gates.lock.yaml` 同步。
- 已知债务继续公开（L2-06/L2-07 pending 格、L2-08/L2-10/L3-01 网格待补、judge 集成另立），不假装已解决。

### G1 前一致性补齐（2026-12-15）

- L2-04 的 JD1/JD4/JD5/JD8 补 `testable` / `consequence`；L2-08 的 D1–D8 补 `consequence`。
- 首批全部法条（L1-02、L2-04、L2-06、L2-07、L2-08、L2-10、L3-01）现有每条规则均含 `testable` 与 `consequence`。
- 状态未变：pending-review / proposed；审计通过。

### W7：L3-01 生成与产物法（2026-12-15）

- 新增 `corpus/statutes/L3-01-generation-and-artifacts.yaml`：GEN1–GEN8（确定性/可复现、产物指纹与身份、来源与谱系、spec→artifact 映射、不可变与版本、契约兼容、独立验证与证据、失败/未知/例外）；status pending-review，待 G1。
- 新增 `scripts/check-generation-law.mjs`：校验 GEN1–GEN8、testable/consequence、关键义务词，拒绝指纹可选/静默丢弃类表述；纳入 check/audit。
- 旧 L3-04 的通用内容由本法定性承接；Engine/块专属细则留 L4（不预写未成立块的规章）。
- `gates.lock.yaml` 同步；audit 通过。

### W6：L2-06/L2-07 审定材料（2026-12-15）

- L2-06 责任与救济法、L2-07 记录与留痕法：为规则补 `testable` / `consequence`；状态保持 proposed，待 G1 owner 批准后转 accepted。
- `check-law-files.mjs` 增加批准证据检查：corpus 中 `status: accepted` 必须有 ratification（countersignedBy/decidedBy 含所有者）或 status_note 中的所有者批准记录；无批准即 FAIL。
- `gates.lock.yaml` 同步；audit 通过。

### W5：L2-04 证据与程序法修订 + law 指纹约定（2026-12-15）

- L2-04 修订（revision 4，status pending-review）：JD2 三指纹绑定与过期；JD3 证据独立性/失效；JD6 复核与过期重判；JD7 记录含三指纹/过期/不擦除。
- 新增 `schema/law-fingerprint.schema.json`：要求 law/rules/gates 三指纹、verdict、status=current|expired、issuedAt。
- 新增 `scripts/check-law-fingerprint.mjs`：校验 schema 与 L2-04 条款，拒绝「无指纹/过期判定继续有效」；纳入 check/audit。
- `gates.lock.yaml` 同步（17 个门脚本）；audit 通过。

### W4：L2-10 AI 行为与授权法（2026-12-15）

- 新增 `corpus/statutes/L2-10-ai-authority.yaml`：AI1–AI8（角色/批准权、禁止自签、授权范围与可撤销、工具/模型/数据边界、意图与不确定性、举证与可追溯、停止/升级/人工 Gate、责任与救济）；状态 pending-review，待 G1。
- 新增 `scripts/check-ai-authority.mjs`：校验 AI1–AI8/testable/consequence 与关键义务，并拒绝「允许 AI 自批/越权/绕过人批准」条款；纳入 check/audit。
- `gates.lock.yaml` 同步（16 个门脚本）；audit 通过。

### W3：L2-08 块与组织法（2026-12-15）

- 新增 `corpus/statutes/L2-08-block-organization.yaml`：D1–D8 升格 + BO1–BO7（独立重大问题、高内聚低耦合、独立安装/开源、所有权/单写者、契约边界、身份/索引、独立验收）；状态 pending-review，待 G1。
- 旧 `statutes/decomposition.statute.yaml` 标记 superseded（supersededBy: L2-08），保留历史；`statutes.index`、`blocks.index` 引用同步。
- `check-decomposition.mjs` 改读 L2-08，并新增 K9 校验 D1–D8 + BO1–BO7 齐全；`law-version.mjs` 跳过 superseded 法条。
- `gates.lock.yaml` 同步；audit 通过。

### W2：L1-02 法源与立法程序元法（2026-12-15）

- 新增 `corpus/meta/law-framework.yaml`：法源位阶/冲突规则、法的生命周期与版本、先立法后执法、修法/废止、日落/复审、法与判定三指纹绑定、反死条文、例外与自豁免禁止。
- `check-law-files.mjs` 支持 `corpus/meta`（L1 元法须有 testable + consequence，禁止层级倒置）与 `--law <file>` 单文件校验。
- `law-version.mjs` 将 `corpus/meta` 纳入规则指纹；跳过 superseded 法条（为 W3 迁移准备）。
- 状态保持 `pending-review`，待 G1 owner 批准；`gates.lock.yaml` 同步。

### W1：法系清理与状态正源（2026-12-15）

- 统一 `release.open-source` / `release.channels` 的文件状态为 `accepted`（与 `statutes.index`、0.6.0 迁移记录一致）；`release.gates` 纳入 `statutes.index`。
- 修复 `statutes/bootstrap.statute.yaml` 的严格 YAML 解析（`testable` 值加引号）。
- 所有 `statutes/*.yaml` 与 `corpus/statutes/*.yaml` 补 `owner: wenjie`；`schema/statute.schema.json` 允许 `owner` 与 `proposed` / `retired` 状态。
- 旧 L3 块级规章迁为 L4（`L4-01..L4-04`）；L3 改为「一般性法律」层（待建）；`render-corpus` 与 `docs/CORPUS.md` 同步。
- 新增 `scripts/check-law-files.mjs` 并纳入 `check`/`audit`：校验解析、字段、状态、owner、索引与 L3/L4 层级；`gates.lock.yaml` 同步。

### 新增：模块候选入法（K8）—— blocks.modules.yaml 由 map 生成

`chatobuild-map` 的模块级盘点（Module 概念）已在 engine 落地：41 个顶层目录 →
8 个可独立变化的模块（机制 2 · 判定 1 · 交付 1 · 业务域 4）。
生成物写入本块 `blocks.modules.yaml`，K8 校验其内部一致性
（id 唯一、driver 合法、目录不被两个模块认领、必须有生成标记防手改）。

这是 D8 说的「产物替换」第一次真实发生：**模块边界从猜变成可查**。

已知债：本文件与各项目 PROJECT.yaml 的跨仓一致性目前无门校验
（与 lawContractRevision、内嵌分级表同类）。

### 新增：D8 互益性准入（2+1 > 3）+ K7 检查

新增一块必须声明 `mutual.consumes` / `mutual.improves`；
至少一处应是**产物替换**（某存量块的产物从「人工维护」变为「生成或判定」）。
无法给出产物替换者必须显式标 `weak: true` 并说明理由——独立痛点可以是立项理由，但不能冒充互益。

K7 校验该声明；四个候选块的实际互益已写入 `blocks.index.yaml` 作为选块证据：
只有 **map** 有产物替换（`blocks.index.yaml` 从手工 → 生成、待判定清单从人工点名 → 全量），
converge / engine / intent 均标 weak。

### 修正：测试

`check-decomposition` 增 K7（7/7）；D8 立为分解律第 8 条。

### 新增：OS 16 条分级（appliesTo）

对 handoff 实测发现：合并口径的 2/16 会被读成「这个项目很差」，
但 12 项失败只是缺块清单字段。故把 16 条按「失败说明什么」分三级：

- `general`（8 条）任何软件都该满足——失败即对外部使用者有真实亏欠
- `contract`（4 条）需要「对外承诺」概念——失败即没讲清承诺
- `manifest`（4 条）需要块清单载体——失败即缺载体，不等于内容不存在

判读规则写入 `statutes/open-source.statute.yaml#grading`：
**三类分数必须分开报，不得合并成单一总分。**

## [0.9.0] - 2026-12-14

### 新增

**跨块判定能力（M2 真实战场）**：law 第一次判自己之外的块。

- 对 6 个块运行 `check-block.mjs`：**只有 2 个符合块的宪法定义**（law 自己 + release），
  其余 5 个缺 `skill/skill.yaml` / `cordis.patch.yml`（engine 还缺 `package.json`）
- 详见 `docs/FINDINGS-20261214-cross-block.md`

### 修复

- `check-block.mjs` 在目标块缺 `package.json` 时**崩栈（ENOENT）**。
  判据崩溃比判定失败更坏——它看起来像"没跑过"而不是"不合格"。
  已改为 fail-closed：四件套缺任一即报 `FAIL 前置 … 不是块：缺 X / Y`，退出码 1。

### 提出（未裁决）

块的定义是否适用于"被代码调用的库类块"（judge / map）——需按
`constitution.v1.yaml#amendment` 由所有者裁决。本文只提交反例与论证，不自行修宪。

## [0.10.0] - 2026-12-14

### 变更（破坏性）

**技能清单路径统一**：`skill/skill.yaml` → **`skills/<块 id>/skill.yaml`**

依据：DSH 已安装的 15 个技能全部是 `~/.dsh/skills/<id>/skill.yaml`。
旧布局（单数 `skill/`、不按 id 分目录）在同一个 `~/.dsh/skills` 命名空间里会与真技能冲突，
且 `check-block.mjs` 只认单数路径 → 对 `skills/<id>/skill.yaml` 的块（如 converge）**假阴性**。

- `check-block.mjs`：skill 路径按块 id 推导；旧路径不再接受
- 本块自身迁移：`skill/skill.yaml` → `skills/chatobuild-law/skill.yaml`
- `PROJECT.yaml#skillManifest` 同步；`BLOCK.md` 的三方对齐表更新

### 迁移指引（其它块）

```bash
mkdir -p skills/<块 id>
git mv skill/skill.yaml skills/<块 id>/skill.yaml
rmdir skill
# 同步 PROJECT.yaml#skillManifest 与 package.json#files（如有）
```

## [0.10.1] - 2026-12-14

### 修复

`check-block` 的两处路径问题（都是在判 converge 时暴露的）：

1. **无 PROJECT.yaml 时无法定位 skill 清单**：原来用 `PROJECT.yaml#id` 推导路径，
   缺 PROJECT.yaml 就变成 `skills/?/skill.yaml` —— 用"缺件"掩盖"缺件"。
   已加目录名兜底。
2. 曾尝试"按 `package.json#dsh.bundle.patch` 解析 cordis 位置"以兼容
   `skills/<id>/` 形态，但 B6 仍要求根目录有 `cordis.patch.yml` —— **两处规则互相矛盾**。
   已选定单一形态：**根即插件**（根 package.json 声明补丁，补丁在根）。

## [0.11.0] - 2026-12-14

### 新增

**B9 判据：插件入口必须真能加载**（apply(ctx) → 注册 provider → list/get 返回非空正文）。

起因是本块自己的一个真缺陷：
`index.js` 用 `new URL("../", import.meta.url)` 取仓库根，实际指向**上一级目录**，
`apply()` 一调用就 ENOENT。而当时 check-block 只校验清单、不加载插件，
于是「L1 可独立安装」这个声明**与事实不符，却没有任何门能发现**。

这是"声明与兑现分离"的典型：清单写得再一致，不真跑一遍就不知道能不能装。
负例验证：把 `./` 改回 `../` → B9 立刻红。

### 迁移补漏

`skill/SKILL.md` 在 v0.10.0 迁移时被遗漏（只移了 skill.yaml），已补到
`skills/chatobuild-law/SKILL.md`，并同步 `index.js` 的 locator。

## [0.12.0] - 2026-12-14

### 变更

**身份位置由块清单声明，判据不再按约定猜。**

三种块形态此前只有一种能被判对：

| 形态 | 例子 | 身份位置 |
|---|---|---|
| 单包块 | law / judge / map / release | 根 |
| 插件在子目录 | converge（已迁到根） | 根 |
| **多包仓库** | **handoff**（4 个包，插件在 `packages/dsh-handoff/`） | **不在根** |

现在 `check-block` 从 `PROJECT.yaml#distribution` 读三处位置：
`packageJson` / `skillManifest` / `cordisPatch`，缺省才回退到根。
这样多包仓库不必为了合规把插件搬到根，单包块也不必写多余声明。

### B9 口径修正

原判据要求"注册 skill"，但 DSH 插件可以注册 tools / commands / inject——
handoff 注册的就是 3 个 tools。改为「apply 跑通且至少注册一件事」。

### 修掉的 bug

1. 入口路径推导：`packageJson` 无斜杠时目录算成文件名 → 得到 `package.json/index.js`
2. 缺件检查一度被我误删，导致缺文件时 ENOENT 崩栈（判据崩溃比判定失败更坏）

### 顺带（判六个块时暴露）

- **release / converge 的 `index.js` 与 law 有同一个 bug**：`new URL("../")` 把根算到仓库上一级，
  `apply()` 一调用就 ENOENT。三个插件（law/release/converge）此前**从来加载不起来**，
  而没有任何门能发现——B9 第一次运行就抓到了。
- release 的 `skill/SKILL.md` 迁移漏项（与 law 同一处）

## [0.13.0] - 2026-12-14

### 新增

**版本与复核门（执法委托 judge）**：`scripts/check-version.mjs`。

本块此前**完全没有版本/复核门**——于是 0.9.0~0.12.0 五个版本在无外部复核记录的情况下
被标为 `published` 也没人发现。这是"立法者不受自己法律约束"的结构缺口。

- 本块**不实现** V1/V2/V6/V7，委托 `chatobuild-judge`（$JUDGE_DIR → 同级目录 → 失败关闭）
- 理由：L2-05（版本递增 / 外部复核）是本块立的法，执法应在 judge——否则取消制衡（A3）

### 同时暴露的债（V7 抓到）

本块 `release.manifest.json` 停在 **0.8.0**，而 package 已到 0.13.0（落后 4 个 minor）。
陈旧清单让 V1/V2 一直走「正在准备」的捷径——**清单自己从不被校验新鲜度**。
judge 已新增 V7 判据补这一维；本块需按发布流程重新生成清单（release 块有 make-manifest）。

## [0.14.0] - 2026-12-14

### 变更（立法）

**V2 收紧：定义「纯文档版本」——堵住 doc-only 免检漏洞**

此前 V2 只写「纯文档版本可在 CHANGELOG 声明 `doc-only: true` 免除复核」，
**从未定义"纯文档"**。于是任何人写下这一行就能跳过复核——条款表述不严造成的漏洞
（按本宪法 metaRule，应先判"模型缺接口还是条款不严"，此处是**条款不严**，故收紧而非新增条款）。

现在 `pureDocDefinition` 给出可机械验证的判据：
1. 自上一发布 tag 起的 changed-file 全在 `docs/**` 或 `*.md`
2. 身份文件只允许 `version:` 一行变化（键感知比较，单行 JSON 不会误杀）
3. CHANGELOG 该版本条目下必须有 `doc-only: true` **且** `doc-only-reason: <一句话>`

并给出负面清单 `notPureDoc`（永不豁免）：`scripts/**`、`*.mjs|js|py|sh`、`schema/**`、
任意 `*.json`（身份文件 version 行除外）、`corpus/**`、`gates.lock.yaml`、`*.patch.yml`、依赖与锁文件。

执行侧在 judge v0.5.0（V2 的 doc-only 分支改为机器校验）。

## [0.15.0] - 2026-12-14

### 文档 / 立法程序

- **补记复核空档台账**：v0.9.0~v0.12.0 五个版本从未做外部复核，此前台账没写这件事
  （事实只散在 CHANGELOG 与脚本注释里）。按 A5 照实登记，不补造记录、不删历史。
- **L2-05 的 `revision` 由 2 递增到 3**：V2 的收紧是实质修订，修订号必须跟着变
  （外部复核 P2 指出：改了条文却没动 revision）。

## [0.15.1] - 2026-12-14

### 修复

`package.json#files` 仍写 `skill`（单数），而技能清单早已迁到 `skills/<id>/`（v0.10.0）。
按 `files` 打包时会漏掉整个 `skills/` 目录——首轮外部复核即指出，v0.13/0.14 未处理。

## [0.15.2] - 2026-12-14

### 修复

**本块过不了自己的 LOCAL-PATH 门**（外部复核第八轮指出，责任在我）。

起因：为"法条修订提案"补证据时，把四个实验脚本放进 `docs/experiments/*.sh`，
里面写死了本机的 judge 绝对路径（形如 `<家目录>/Projects/chatobuild-judge/...`）。

```
FAIL  LOCAL-PATH  本机绝对路径：docs/experiments/exp-chain.sh:2
（四个脚本全中）→ npm run audit EXIT=1
```

这正好是 LOCAL-PATH 判据要防的：**本地能跑 ≠ 别人能跑**。
而且它出现在"用来证明我值得信任"的证据包里，讽刺得很具体。

- 四个脚本改为 `$JUDGE_DIR` → 同级 `../chatobuild-judge` → 失败关闭（各块已有的解析方式）
- 证据文档头部从 `/tmp/chain2.sh…` 改为指向仓内 `docs/experiments/*.sh`
- 并留痕：文档里写明第一版是错的、被哪个门抓到

> 更正（外部复核指出）：本段原写"八门全过"，**失实**——版本门 `check-version` 此时是红的
> （`FAIL V6 缺 tag v0.15.2`）。那在"准备中"状态下属预期，但"八门全过"是错的说法。
> 准确表述：除版本门待 tag 外全过。

验证：`check-local-paths` PASS（扫描 61 个文本文件）；其余七门全过；
四个脚本重跑结果与修改前完全一致。

## [未发布]

### 新增：模块候选入法（K8）—— blocks.modules.yaml 由 map 生成

`chatobuild-map` 的模块级盘点（Module 概念）已在 engine 落地：41 个顶层目录 →
8 个可独立变化的模块（机制 2 · 判定 1 · 交付 1 · 业务域 4）。
生成物写入本块 `blocks.modules.yaml`，K8 校验其内部一致性
（id 唯一、driver 合法、目录不被两个模块认领、必须有生成标记防手改）。

这是 D8 说的「产物替换」第一次真实发生：**模块边界从猜变成可查**。

已知债：本文件与各项目 PROJECT.yaml 的跨仓一致性目前无门校验
（与 lawContractRevision、内嵌分级表同类）。

### 新增：D8 互益性准入（2+1 > 3）+ K7 检查

新增一块必须声明 `mutual.consumes` / `mutual.improves`；
至少一处应是**产物替换**（某存量块的产物从「人工维护」变为「生成或判定」）。
无法给出产物替换者必须显式标 `weak: true` 并说明理由——独立痛点可以是立项理由，但不能冒充互益。

K7 校验该声明；四个候选块的实际互益已写入 `blocks.index.yaml` 作为选块证据：
只有 **map** 有产物替换（`blocks.index.yaml` 从手工 → 生成、待判定清单从人工点名 → 全量），
converge / engine / intent 均标 weak。

### 修正：测试

`check-decomposition` 增 K7（7/7）；D8 立为分解律第 8 条。

### 文档：主题法候选评估（为什么不再立第二部）

对四个候选主题按「跨部子句包含度」实测：
标识与命名 0.57 · 时效与期限 0 · 可归属 0 · 有界与限额 0.67。

对比 L2-07 立项证据（1.00 × 4 部逐字重复），均不达标 → **不立**。
判据与结论已存入 `corpus/index.yaml#thematicCandidates`，避免将来重复讨论。

`render-corpus` 增加该表渲染，故指纹变化，按 V1 标注未发布。

## [0.8.0] - 2026-12-13

### 新增：L2-07 记录与留痕法（第一部主题法）

**立法的依据是重复，不是想象。** 实测：
- 「记录/留痕/清单」主题出现在 **8 部 / 24 条**法条中
- 「记录不擦除」被**逐字写入 4 部**（CT8 / DL7 / JD7 / RM7）

同一规则被迫在每部重写一遍 → 说明它不属于任何单一关系，缺的是「主题维度」。

49 格（37/1/11），7 要素：记录对象 / 归属 / 时序 / 完整性 / 唯一性 / 可读取 / 处置。
`kindOfLaw: thematic`，与 `relational` 区分；六部关系法已补标。

### 收敛（单一来源）

CT8 / DL7 / JD7 / RM7 / V9 / S10 的通用记录条款改为引用 L2-07，只保留部特有用例。

### 宪法修正（待追认）：singleSource

新增「同一规则只在一处规定，其他处引用」，revision 0.2.0 → **0.3.0**。
判据写明用「包含度」而非关键词，并记录原因（引用也会提到同词）。

### 追认

宪法 `singleSource` 修正（revision 0.2.0 → 0.3.0）已由所有者追认，
修订记录写入 `constitution.v1.yaml#amendment.amendments`。

## [0.7.4] - 2026-12-13

### JD8 拆为三环：枚举 / 解析 / 计数

原 JD8 声称「独立重算不得复用被判据的代码路径」，但 JD8a 的两个计数共用同一解析器——
**规则自我违反**。第二次缺陷（yaml-lite 静默丢整段）因此无人发现。

现拆为：
- （a）枚举完整性：独立重算基数
- （b）**解析完整性**：解析器须逐行交代，零丢弃零忽略
- （c）测试覆盖：每门须有测试手段

并记录结论：独立性是链条的性质，单一判据无法自证其所在链。

## [0.7.3] - 2026-12-13

### 修复：L2-06 的 7 条规则曾被解析器静默丢弃

`yaml-lite` 不支持列表项块标量（`- >-`）：`>-` 被当字符串、后续缩进行逐行丢弃，
L2-06 的 RM1–RM7 与 49 格网格在解析结果里整个消失，法条计数 93 → 86，
而所有门仍报绿。

v0.7.2 的发布清单记录的正是这个错误计数（86），故重新发布：
**v0.7.3 的 93 条才是本块真实的法条数。**

### 同时

`check-statute-grid` 增加解析截断守卫；`yaml-lite` 支持 `- >-` / `- |`。

## [0.7.2] - 2026-12-13

### 新增：L2-04 增 JD8 判据覆盖自检

任何以「枚举文件或条目」为范围的判据，必须独立重算枚举基数并比对；
独立重算不得复用被判据的代码路径（否则同错同对）。
同一要求适用于门的测试覆盖：每门须有测试手段（fixtures 或内置自测）。

动机：lawIdentity 漏读 corpus/statutes 的 54 条，而所有门都报绿。

### L2-06 knownGaps 更新

「损害发现机制」由「完全缺失」改为「部分解决」：
判据覆盖不全这一类已可机械发现；语义错误类仍依赖人。
并记录教训：六个根基层缺陷全是「门站错房间」——机器能发现自相矛盾，
发现不了看漏一个房间，除非专门写一条判据去数房间。

## [0.7.1] - 2026-12-13

### 修复：法规指纹对六部基本法失明

外部复核输出显示 `rules … (38 条)`，而实际法条 92 条——
`lawIdentity` 只读 `statutes/`，不读 `corpus/statutes/`，
L2-01..06 共 54 条从未进入指纹。

后果：v0.7.0 宣称「六部齐备」，但指纹上一条基本法都看不见；
V1/V2 对基本法的任何变更都不会有反应。

已修正并标注未发布。

## [0.7.0] - 2026-12-13

### 六部基本法齐备

本版把 L2 基本法从「一部完整、五部残缺」推到 **六部齐备**：

| 部 | 结构网格 | 要素 |
|---|---|---|
| L2-01 主体与授权 | 49 格（38/0/11） | 主体/授予行为/依据/范围/效期/效力/形式 |
| L2-02 契约 | 56 格（49/0/7） | 当事方/承诺内容/范围/前提条件/期限/终止/违反后果/形式 |
| L2-03 交付 | 49 格（41/0/8） | 交付物/接收方/渠道/完整性/可达性/撤回/记录 |
| L2-04 证据与程序 | 49 格（41/0/8） | 判定者/依据/输入/方法/结论/复核/记录 |
| L2-05 版本与退役 | 49 格（42/0/7） | 版本标识/内容/兼容承诺/生效/终止/通知/记录 |
| L2-06 责任与救济 | 49 格（40/1/8） | 损害/因果/责任主体/补救手段/救济范围/时效/形式 |

结构网格共 301 格，仅 1 个 pending（L2-06 损害可验性）。

### 宪法一致性

A1–A7 + P1–P7 + C1 共 15 条，每条至少被一部覆盖（见 corpus/conformance）。
**已知冗余风险**：A2/A4/P1/P4/P5/C1 六条为单点覆盖。

### 追认

L2-02/03/04 由 AI 代拟的 9 个裁定，已由所有者一次性追认（countersigned）。

### 其他

- L2-06 的救济手段由系统可执行能力倒推（追溯/降级/回滚/阻断），非枚举
- knownGaps 记录「损害发现机制未定义」——不属构成要素，但是最大盲区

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
