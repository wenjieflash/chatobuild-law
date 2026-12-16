# 当前状态与审计证据

## lawIdentity

```json
{"law":"0.3.0","rules":"5b40462adde6","gates":"b7987946e516","governance":"5c564f0899b4","ruleCount":206,"executorCount":27}
```

## check-delegation

```
PASS  DELEGATION  legacy 清单/硬编码/LF21/到期日一致；到期后逐部要求补齐
PASS  DELEGATION  owner 手工台账：declaration 治理；抽样/撤回由 owner 记录（门只验证结构）
PASS  DELEGATION  授权书 OM-2026-12-15-LAW-GOV-01 有效（owner=wenjie，到期=2028-06-30）
PASS  DELEGATION  校验 0 份 acceptance；legacy 基线 14 份 grandfather；新 accepted 必须带 acceptance
PASS  DELEGATION  独立复核/风险/决策卡/证据约束满足
PASS  DELEGATION  检查通过

```

## check-law-coverage

```
PASS  LAW-COVERAGE  accepted 规则 125 条，覆盖 125 条，无缺漏/多余
PASS  LAW-COVERAGE  有自动检查 116 条；仅人工复核 9 条；每条均有 verifier 与 consequence
PASS  LAW-COVERAGE  检查通过

```

## check-statute-grid

```
PASS  STATUTE-GRID  L2-01-subjects-and-authority.yaml · 49/49 格 · covered 38 · pending 0 · n/a 11
PASS  STATUTE-GRID  L2-02-contract.yaml · 56/56 格 · covered 49 · pending 0 · n/a 7
PASS  STATUTE-GRID  L2-03-delivery.yaml · 49/49 格 · covered 41 · pending 0 · n/a 8
PASS  STATUTE-GRID  L2-04-evidence-and-procedure.yaml · 49/49 格 · covered 41 · pending 0 · n/a 8
PASS  STATUTE-GRID  L2-05-versioning-and-retirement.yaml · 49/49 格 · covered 42 · pending 0 · n/a 7
PASS  STATUTE-GRID  L2-06-liability-and-remedy.yaml · 49/49 格 · covered 40 · pending 1 · n/a 8
PASS  STATUTE-GRID  L2-07-records.yaml · 49/49 格 · covered 37 · pending 1 · n/a 11
PASS  STATUTE-GRID  L2-08-block-organization.yaml · 49/49 格 · covered 40 · pending 0 · n/a 9
PASS  STATUTE-GRID  L2-09-data-tenant-confidentiality.yaml · 49/49 格 · covered 43 · pending 0 · n/a 6
PASS  STATUTE-GRID  L2-10-ai-authority.yaml · 49/49 格 · covered 45 · pending 0 · n/a 4
PASS  STATUTE-GRID  L3-01-generation-and-artifacts.yaml · 49/49 格 · covered 43 · pending 0 · n/a 6
PASS  STATUTE-GRID  L3-02-evidence-and-judgment.yaml · 21/21 格 · covered 16 · pending 0 · n/a 5
PASS  STATUTE-GRID  L3-03-change-incident-recovery.yaml · 49/49 格 · covered 43 · pending 0 · n/a 6
PASS  STATUTE-GRID  L3-04-environment-release-readback.yaml · 49/49 格 · covered 40 · pending 0 · n/a 9
PASS  STATUTE-GRID  L3-05-quality-and-operations.yaml · 49/49 格 · covered 42 · pending 0 · n/a 7
PASS  STATUTE-GRID  L3-06-model-supplier-ai-assets.yaml · 49/49 格 · covered 42 · pending 0 · n/a 7
PASS  STATUTE-GRID  L3-07-security-and-supply-chain.yaml · 49/49 格 · covered 41 · pending 0 · n/a 8
PASS  STATUTE-GRID  L3-08-open-licensing-and-knowledge.yaml · 49/49 格 · covered 41 · pending 0 · n/a 8
PASS  STATUTE-GRID  law-framework.yaml · 49/49 格 · covered 39 · pending 0 · n/a 10
PASS  STATUTE-GRID  全部法条网格通过

```

## npm run audit

退出码：0

```
-self-review
PASS  DELEGATION-SELFTEST  same-reviewer
PASS  DELEGATION-SELFTEST  ai-approver
PASS  DELEGATION-SELFTEST  ai-suffix
PASS  DELEGATION-SELFTEST  open-critical
PASS  DELEGATION-SELFTEST  expired-mandate
PASS  DELEGATION-SELFTEST  r2-no-card
PASS  DELEGATION-SELFTEST  r3-no-explicit
PASS  DELEGATION-SELFTEST  r2-bad-card
PASS  DELEGATION-SELFTEST  review-conclusion-fail
PASS  DELEGATION-SELFTEST  major-accepted-risk
PASS  DELEGATION-SELFTEST  evidence-missing
授权门负向自测：14/14 符合预期
PASS  STATUTE-GRID  L2-01-subjects-and-authority.yaml · 49/49 格 · covered 38 · pending 0 · n/a 11
PASS  STATUTE-GRID  L2-02-contract.yaml · 56/56 格 · covered 49 · pending 0 · n/a 7
PASS  STATUTE-GRID  L2-03-delivery.yaml · 49/49 格 · covered 41 · pending 0 · n/a 8
PASS  STATUTE-GRID  L2-04-evidence-and-procedure.yaml · 49/49 格 · covered 41 · pending 0 · n/a 8
PASS  STATUTE-GRID  L2-05-versioning-and-retirement.yaml · 49/49 格 · covered 42 · pending 0 · n/a 7
PASS  STATUTE-GRID  L2-06-liability-and-remedy.yaml · 49/49 格 · covered 40 · pending 1 · n/a 8
PASS  STATUTE-GRID  L2-07-records.yaml · 49/49 格 · covered 37 · pending 1 · n/a 11
PASS  STATUTE-GRID  L2-08-block-organization.yaml · 49/49 格 · covered 40 · pending 0 · n/a 9
PASS  STATUTE-GRID  L2-09-data-tenant-confidentiality.yaml · 49/49 格 · covered 43 · pending 0 · n/a 6
PASS  STATUTE-GRID  L2-10-ai-authority.yaml · 49/49 格 · covered 45 · pending 0 · n/a 4
PASS  STATUTE-GRID  L3-01-generation-and-artifacts.yaml · 49/49 格 · covered 43 · pending 0 · n/a 6
PASS  STATUTE-GRID  L3-02-evidence-and-judgment.yaml · 21/21 格 · covered 16 · pending 0 · n/a 5
PASS  STATUTE-GRID  L3-03-change-incident-recovery.yaml · 49/49 格 · covered 43 · pending 0 · n/a 6
PASS  STATUTE-GRID  L3-04-environment-release-readback.yaml · 49/49 格 · covered 40 · pending 0 · n/a 9
PASS  STATUTE-GRID  L3-05-quality-and-operations.yaml · 49/49 格 · covered 42 · pending 0 · n/a 7
PASS  STATUTE-GRID  L3-06-model-supplier-ai-assets.yaml · 49/49 格 · covered 42 · pending 0 · n/a 7
PASS  STATUTE-GRID  L3-07-security-and-supply-chain.yaml · 49/49 格 · covered 41 · pending 0 · n/a 8
PASS  STATUTE-GRID  L3-08-open-licensing-and-knowledge.yaml · 49/49 格 · covered 41 · pending 0 · n/a 8
PASS  STATUTE-GRID  law-framework.yaml · 49/49 格 · covered 39 · pending 0 · n/a 10
PASS  STATUTE-GRID  全部法条网格通过
PASS  STATUTE-GRID-SELFTEST  valid
PASS  STATUTE-GRID-SELFTEST  missing-grid
PASS  STATUTE-GRID-SELFTEST  missing-cell
PASS  STATUTE-GRID-SELFTEST  na-short
PASS  STATUTE-GRID-SELFTEST  covered-no-clause
PASS  STATUTE-GRID-SELFTEST  pending-no-due
PASS  STATUTE-GRID-SELFTEST  dead-clause
PASS  STATUTE-GRID-SELFTEST  ratchet
网格门负向自测：8/8 符合预期
PASS  LOCAL-PATH  未发现本机绝对路径（扫描 192 个文本文件）
law 0.3.0 · rules 5b40462adde6 (206 条) · gates b7987946e516 (27 个执行器)
| 不变量 | Q1 存在 | Q2 可达 | Q3 唯一 | Q4 现行 | Q5 可验 | Q6 可逆 | Q7 有界 |
|---|---|---|---|---|---|---|---|
| **A1** | ✓ OS1 | ✓ CH1 | ✓ CH2 | ✓ OS9 | N/A | N/A | ✓ OS10 |
| **A2** | ✓ OS2 | ✓ OS11 | N/A | ✓ OS12 | N/A | N/A | N/A |
| **A3** | ✓ OS3 | ✓ OS7 | N/A | ✓ GATE-CI | ✓ GATE-LOCK | N/A | N/A |
| **A4** | ✓ OS4 | N/A | N/A | ✓ OS13 | N/A | N/A | ✓ OS4 |
| **A5** | ✓ OS5 | N/A | N/A | ✓ OS14 | N/A | N/A | N/A |
| **A6** | ✓ OS6 | N/A | N/A | N/A | N/A | ✓ OS15 | N/A |
| **A7** | ✓ OS7 | N/A | N/A | ✓ OS16 | N/A | N/A | ✓ CH3 |

格数 49/49 · covered 22 · pending 0 · n/a 27
覆盖率（适用格）= 22/22 = 100%
PASS  GRID  49/49 格齐全、三态合法、pending 未超基线
阶段视图与源一致（1 个）。
PASS  V1  指纹已变但已标注「未发布」（rules 5556654b3891→5b40462adde6 · gates d1629bdacf07→b7987946e516）
PASS  V2  v0.15.2 有外部复核记录
PASS  V6  v0.15.2 有 tag
PASS  V7  清单与当前版本一致（0.15.2）
PASS  BOOT-1  本块未为自身定义例外（扫描 189 个文件）
law 0.3.0 · rules 5b40462adde6 (206 条) · gates b7987946e516 (27 个执行器)
PASS  CH0 发布单元与平台解耦（未发布→N/A）      v0.15.2 · tarball 7bc633209dce… · 64 文件
PASS  CH1 渠道可达 + 安装指令平台无关         https://github.com/wenjieflash/chatobuild-law.git · 1 个分支可达（匿名 HTTPS）
PASS  CH2 跨渠道同源一致（无法本地比对时必须显式声明）  单渠道：github-wenjieflash 声明哈希与清单一致（7bc633209dce…）
PASS  CH3 渠道数量上限与责任人              1 个渠道
PASS  CH4 未验证渠道显式，已验证渠道有证据        未验证 1 项
PASS  CH5 提供 sha256 清单供外部独立校验     64 个文件有 sha256

发布渠道就绪：6/6
注意：本门只产证据，不产批准（OS0）。
law 0.3.0 · rules 5b40462adde6 (206 条) · gates b7987946e516 (27 个执行器)
PASS  OS1 有公开契约与版本号            0.15.2 · 契约 32 份 · MIT
PASS  OS2 环境矩阵已声明且未验证项非空（A2）   已验证 1 · 未验证 4
PASS  OS3 自检命令可复现（A3）          node scripts/check-block.mjs && node scripts/check-decomposition.mjs && node scripts/check-law-files.mjs && node scripts/check-ai-authority.mjs && node scripts/check-law-fingerprint.mjs && node scripts/check-generation-law.mjs && node scripts/check-law-coverage.mjs && node scripts/check-delegation.mjs && node scripts/check-delegation.mjs --self-test && node scripts/check-gates.mjs --tamper-test && node scripts/check-statute-grid.mjs --self-test && node scripts/check-pending-coverage.mjs
PASS  OS4 README 5 分钟跑通（A4）    8 行
PASS  OS5 兼容承诺与变更记录（A5）        v0.15.2 · 未承诺兼容
PASS  OS6 不伤害使用者（A6）           发售物 162 个 · 无密钥 · 无本机路径 · 权限最小
PASS  OS7 依赖有界且全公开（A7）         零依赖
PASS  OS9 契约声明的每一项都在实现中存在（A1）  12 项契约全部存在
PASS  OS10 契约数量不超预算（A1）        12/12 · 无余量
PASS  OS11 未验证项必须展示给读者（A2）     展示 4 项未验证环境
PASS  OS12 环境矩阵未过期（A2）         2026-12-13 · 3/180 天
PASS  OS13 README 命令与实现一致（A4）  6 条命令均可解析
PASS  OS14 废弃状态显式且指向继任者（A5）    显式声明无废弃版本
PASS  OS15 可干净卸载/回滚（A6）        卸载段有命令 · 无残留状态文件
PASS  OS16 依赖有下界与安全策略（A7）      零依赖 · 策略已声明
PASS  OS17 声明 ⊆ 授权（A3）         未声明任何权限能力 · 授权记录 0 条

开源就绪：16/16
  通用（任何软件都该满足）  8/8 条
  契约（对外承诺是否讲清）  4/4 条
  清单（块载体是否存在）    4/4 条
注意：本门只产证据，不产批准（OS0）。发布决定必须由人给出。
{
  "law": {
    "law": "0.3.0",
    "rules": "5b40462adde6",
    "gates": "b7987946e516",
    "governance": "5c564f0899b4",
    "ruleCount": 206,
    "executorCount": 27
  },
  "judge": {
    "law": "0.3.0",
    "rules": "5b40462adde6",
    "gates": "b7987946e516",
    "governance": "5c564f0899b4",
    "ruleCount": 206,
    "executorCount": 27
  }
}
PASS  LAW-IDENTITY-PARITY  law/judge lawIdentity 完全一致
PASS  PENDING-COVERAGE  草稿覆盖 81/81 条 pending 规则；verifier 已定义；不改变 accepted 口径

```

