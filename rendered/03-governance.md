# 治理文件

## Owner Mandate

```yaml
apiVersion: chatobuild-law/v1
kind: OwnerMandate
id: OM-2026-12-15-LAW-GOV-01
owner: wenjie
governanceModel:
  mode: declaration
  limitation: 门只验证 owner 文本声明与复核记录，不能证明密码学签名或复核者真实独立；owner 人工确认与 commit 历史作为信任锚。
issuedAt: '2026-12-15'
expiresAt: '2028-06-30'
status: active
source: owner instruction 2026-12-15：按这个方案固化，并以当前 L2-09/L3-02–L3-08 为试点； 常规项走授权流程，重大、不可逆、对外发布给
  owner 决策卡。 2026-12-15 owner 确认 B2：把 14 部 legacy 加入 mandate scope；L2-01..08、L2-10、L3-01
  定 R2； release.open-source、release.channels 定 R3；release.bootstrap、release.gates
  定 R1； 允许 2027-06-30 前按 owner 决定补 acceptance。 2026-12-15 owner 决定 F3=A、F4=A：LF1 位阶按
  owner 解释记录 INT-2026-12-15-P5-L3 确认； LF21 过渡期改为 max(2027-06-30, 生效日+180天) 且不晚于 2028-06-30；mandate
  同步延至 2028-06-30。
scope:
  programs:
  - law-governance-pilot
  laws:
  - L1-02
  - L2-09
  - L3-02
  - L3-03
  - L3-04
  - L3-05
  - L3-06
  - L3-07
  - L3-08
  - release.bootstrap
  - release.gates
  - release.open-source
  - release.channels
  - L2-01
  - L2-02
  - L2-03
  - L2-04
  - L2-05
  - L2-06
  - L2-07
  - L2-08
  - L2-10
  - L3-01
  activities:
  - acceptance
  - coverage
  - grid
  - review
  - decision-card
riskPolicy:
  R0:
    mode: auto
    ownerDecisionCard: false
  R1:
    mode: delegated-accept
    ownerDecisionCard: false
  R2:
    mode: owner-decision-card
    ownerDecisionCard: true
    defaultOnSilence: hold
  R3:
    mode: owner-explicit
    ownerDecisionCard: true
    defaultOnSilence: hold
review:
  minIndependentReviews: 2
  roles:
  - red-team
  - verifier
  authorMayReview: false
  requireEvidence: true
  requireNoOpenCritical: true
  diversity: different prompt/context; different model when available
acceptance:
  requireOwnerOnRecord: true
  aiMayApprove: false
  requireBasis: true
  requireReview: true
  requireEvidence: true
reserved:
- 宪法/宪制修改
- 权限/授权/主权
- 不可逆变更
- 安全/隐私重大
- 对外发布
- owner 否决/撤回
pilot:
- law: L1-02
  risk: R3
- law: L2-09
  risk: R3
- law: L3-02
  risk: R2
- law: L3-03
  risk: R2
- law: L3-04
  risk: R3
- law: L3-05
  risk: R2
- law: L3-06
  risk: R2
- law: L3-07
  risk: R3
- law: L3-08
  risk: R3
- law: release.bootstrap
  risk: R1
- law: release.gates
  risk: R1
- law: release.open-source
  risk: R3
- law: release.channels
  risk: R3
- law: L2-01
  risk: R2
- law: L2-02
  risk: R2
- law: L2-03
  risk: R2
- law: L2-04
  risk: R2
- law: L2-05
  risk: R2
- law: L2-06
  risk: R2
- law: L2-07
  risk: R2
- law: L2-08
  risk: R2
- law: L2-10
  risk: R2
- law: L3-01
  risk: R2
sampling:
  mode: manual
  ownerSampleRate: 0.1
  note: owner samples acceptance/review records; any finding -> rollback/re-review
revocation:
  revocable: true
  note: owner may revoke at any time; revocation recorded by owner
```

## Owner 决定原文

# Owner 决定记录（原文）

## 2026-12-15 治理固化与试点
> 按这个方案固化，并以当前 L2-09/L3-02–L3-08 为试点；常规项走授权流程，重大、不可逆、对外发布给我决策卡。

## 2026-12-15 跨法收敛
> 不按现稿接受；先执行跨法收敛 + 补 L3 结构网格，再重新独立复核

## 2026-12-15 治理边界与第四轮
> 接受声明级治理；抽样/撤回先用手工记录；L1-02 rev3 不 grandfather，补复核；继续第四轮，通过后按推荐接受；暂不发布。

- 声明级治理：governanceModel.mode=declaration；门只验证 owner 文本声明与复核记录，不能证明密码学签名/复核者真实独立。
- 手工台账：governance/owner-ledger.yaml（sampling/revocations）。

## 2026-12-15 四项治理问题（全部选 A）

> 全部选A

- 14 部 legacy 存量法：在 L1-02 增加明示存量过渡条款（LF21），过渡至 2027-06-30，到期前补齐 owner 批准/acceptance/复核。
- LF9/P4 委托接受：owner 授权书下的标准执行视为 owner 预先批准标准的适用，AI 只执行，不构成 AI 批准。
- major 问题：也阻断，必须关闭；只有 minor 可 accepted-risk。
- L1-02 rev4 文本：继续修自洽问题，再重新独立复核。

## 2026-12-15 B2 legacy 授权（owner）

> 把 14 部 legacy 法加入 mandate scope；L2-01..08、L2-10、L3-01 定 R2；release.open-source、release.channels 定 R3；release.bootstrap、release.gates 定 R1；允许 2027-06-30 前按 owner 决定补 acceptance。


## 2026-12-15 F3/F4（owner）

> F3 选 A（owner 按 LF12 出解释记录）；F4 选 A（max(2027-06-30, 生效日+180天)，并延长 mandate 至 2028-06-30）。


## 决策卡

# 决策卡：Law 治理试点（2026-12-15）

- 决策卡 id：DEC-2026-12-15-LAW-PILOT
- 卡片类型：process
- 适用法案：—
- 适用 revision：—
- 事项 / 法条：L2-09、L3-02（窄化保留）、L3-03–L3-08（pending-review，未 accepted）
- 风险等级：R2/R3（L2-09、L3-04、L3-07、L3-08 为 R3；L3-02、L3-03、L3-05、L3-06 为 R2）
- 推荐：**不按现稿接受；先执行跨法收敛 + 补 L3 结构网格，再重新独立复核**
- 变更摘要：两路独立复核均未通过（red-team fail；verifier conditional）。主要阻断：L3-02 重复/削弱 L2-04；L2-09 DT9 与 L2-04/L2-07 证据不擦除冲突；事故/安全事件/数据事件规则三法重叠；L3-04 发布规则与 L3-08 重叠；L3-02–L3-08 原缺结构网格（2026-12-15 已补，仍需复核）；L2-09 隐私/导出/删除/跨境缺口。
- 依据：L1-02 LF17–LF20；owner-mandate `OM-2026-12-15-LAW-GOV-01`；review 记录 `governance/reviews/REV-2026-12-15-red-team.md`、`REV-2026-12-15-verifier.md`。
- 证据：独立复核报告；law audit PASS；law-coverage 145/145；check-delegation 11 项负向自测通过。
- 主要风险与未决问题：
  1. L3-02 是否并入 L2-04 / 退役？
  2. 事故/安全/数据事件是否统一由 L3-03 为单一权威（L2-09/L3-07 引用）？
  3. 发布/环境是否统一由 L3-04 为单一权威（L3-08 引用）？
  4. L3-06/07/08 的域边界与 L2-09 的重复如何收敛？
  5. L3-02–L3-08 是否先补 49 格网格再接受？
  6. lawIdentity 是否只计 accepted 规则（当前 205 含 60 pending）？
- 回滚/撤回方式：所有草案均 pending-review；可撤回任何草案，不影响已 accepted 的 145 条规则。
- 需要 owner 决定的具体问题：是否同意先做上述收敛与补网格；还是指定其他处理方案。
- owner 决定：接受推荐（2026-12-15：不按现稿接受；先执行跨法收敛 + 补 L3 结构网格，再重新独立复核）

> 校验要求：R2/R3 的 decisionCard 必须位于 `governance/decision-cards/`，并在文本中写出 `owner 决定：接受推荐`（或 `接受`/`批准`）；`待定`、`拒绝`、`修改` 不算通过。


## 冲突裁决

# 冲突裁决记录：L2-09 / L3-02–L3-08 跨法收敛（2026-12-15）

- 裁决 id：CR-2026-12-15-LAW-CONVERGENCE
- 依据：L1-02 LF1/LF2/LF13；owner 指示「不按现稿接受；先执行跨法收敛 + 补 L3 结构网格，再重新独立复核」。
- 裁决人：owner（wenjie）；执行：AI 起草；未接受任何法。

## 裁决项

1. **L3-02 vs L2-04**：L2-04 为上位基本法/权威；L3-02 原拟完全退役，第二轮复核确认 L2-04 未承接 EV3/EV4/EV6；最终裁决为「L3-02 窄化为判定与证据补充法」：仅保留 EV3（覆盖/抽样）、EV4（负例/对抗）、EV6（记录/公开/失败）；EV1/EV2/EV5/EV7 由 L2-04 权威覆盖。L3-02 status=pending-review，待 owner 接受。
2. **事件**：L3-03 为事件登记/分级/通知的一般权威；L2-09 DT9/DT12、L3-07 SC6 引用。
3. **发布**：L3-04 为环境/发布/回读的一般权威；L3-08 OP5 引用 L3-04 的发布程序，仅保留许可/不可逆/撤回边界。
4. **供应商/模型**：L2-09 DT8 为第三方数据流向/训练授权权威；L3-06 MI1/MI3 引用；L2-10 AI4 为 AI 工具/模型授权边界权威；L3-06 MI2/MI5 引用。
5. **许可/资产**：L3-08 OP1/OP3 为知识成果归属/许可权威；L3-06 MI7 引用；L3-07 SC2 引用 L3-08 OP3。
6. **构建/产物**：L3-01 GEN2/GEN5 为产物身份/不可变权威；L3-04 EN2 与 L3-07 SC5 引用。
7. **安全例外**：L1-02 LF8 为权威；L3-07 SC7 明确 owner 明示批准、AI 不得批准。
8. **质量/运行**：L3-05 QU6 引用 L3-03；QU4 引用 L2-09；发布质量门引用 L3-04。

## 状态

L3-02 pending-review（窄化）；L2-09、L3-03–L3-08 仍 pending-review；未接受任何法。


## 法律解释

# 法律解释：P5 位阶与 L3 一般性法律（INT-2026-12-15-P5-L3）

- 解释编号：INT-2026-12-15-P5-L3
- 解释人：wenjie（所有者）
- 依据：宪法 P5、L1-02 LF1/LF12
- 生效日：与 L1-02 生效日同步；本解释自 owner 作出时可供参考，LF1 位阶表述随 L1-02 生效适用
- 影响范围：L1-02、L2-04、L3-02–L3-08、L1-02 LF21 存量过渡
- owner 决定：F3 选 A

## 争议

宪法 P5 写明位阶主干为「宪法 > 基本法 > 领域规章」；L1-02 LF1 写作
「宪法 > 基本法 > 一般性法律 > 块/领域规章」。需要确认 L3 一般性法律是否构成对上位法的扩展。

## 解释结论

1. P5 的「宪法 > 基本法 > 领域规章」是位阶主干；L3 一般性法律是基本法之下的下位细化，
   L4 块/领域规章仍是更低一层。该细化不改变 P5 的位阶裁定，也不得使下位法越过上位法。
2. LF1 中的「同层内特别法优先」「以新替旧须显式声明」仍按 P5 原意执行；本解释不创设新义务、
   不追溯、不替代修法。
3. 若后续要更改 P5 的文本或增加正式位阶，应走修宪程序；本条仅为 LF12 法律解释记录。


## 手工抽样/撤回台账

```yaml
apiVersion: chatobuild-law/v1
kind: OwnerLedger
version: 1
owner: wenjie
note: owner 人工台账：抽样复核与撤回/否决记录。governanceModel=declaration； 门只校验记录结构，不能证明 owner 本人签署；由
  owner 维护。
sampling:
  mode: manual
  ownerSampleRate: 0.1
  samples: []
revocations:
  mode: manual
  records: []
```

## 复核记录

- [REV-2026-12-15-l102-r4-red-team.md](../governance/reviews/REV-2026-12-15-l102-r4-red-team.md)
- [REV-2026-12-15-l102-r4-verifier.md](../governance/reviews/REV-2026-12-15-l102-r4-verifier.md)
- [REV-2026-12-15-l102-r5-red-team.md](../governance/reviews/REV-2026-12-15-l102-r5-red-team.md)
- [REV-2026-12-15-l102-r5-verifier.md](../governance/reviews/REV-2026-12-15-l102-r5-verifier.md)
- [REV-2026-12-15-l102-r6-red-team.md](../governance/reviews/REV-2026-12-15-l102-r6-red-team.md)
- [REV-2026-12-15-l102-r6-verifier.md](../governance/reviews/REV-2026-12-15-l102-r6-verifier.md)
- [REV-2026-12-15-l102-r7-red-team.md](../governance/reviews/REV-2026-12-15-l102-r7-red-team.md)
- [REV-2026-12-15-l102-r7-verifier.md](../governance/reviews/REV-2026-12-15-l102-r7-verifier.md)
- [REV-2026-12-15-l102-red-team.md](../governance/reviews/REV-2026-12-15-l102-red-team.md)
- [REV-2026-12-15-l102-verifier.md](../governance/reviews/REV-2026-12-15-l102-verifier.md)
- [REV-2026-12-15-red-team-round2.md](../governance/reviews/REV-2026-12-15-red-team-round2.md)
- [REV-2026-12-15-red-team-round3.md](../governance/reviews/REV-2026-12-15-red-team-round3.md)
- [REV-2026-12-15-red-team-round4.md](../governance/reviews/REV-2026-12-15-red-team-round4.md)
- [REV-2026-12-15-red-team.md](../governance/reviews/REV-2026-12-15-red-team.md)
- [REV-2026-12-15-verifier-round2.md](../governance/reviews/REV-2026-12-15-verifier-round2.md)
- [REV-2026-12-15-verifier-round3.md](../governance/reviews/REV-2026-12-15-verifier-round3.md)
- [REV-2026-12-15-verifier-round4.md](../governance/reviews/REV-2026-12-15-verifier-round4.md)
- [REV-2026-12-15-verifier.md](../governance/reviews/REV-2026-12-15-verifier.md)
