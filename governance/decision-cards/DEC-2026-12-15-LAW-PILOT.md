# 决策卡：Law 治理试点（2026-12-15）

- 决策卡 id：DEC-2026-12-15-LAW-PILOT
- 事项 / 法条：L2-09、L3-02–L3-08（全部 pending-review，未 accepted）
- 风险等级：R2（全部为新增/跨块法；L2-09 涉数据/租户/保密）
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
  6. lawIdentity 是否只计 accepted 规则（当前 204 含 59 pending）？
- 回滚/撤回方式：所有草案均 pending-review；可撤回任何草案，不影响已 accepted 的 145 条规则。
- 需要 owner 决定的具体问题：是否同意先做上述收敛与补网格；还是指定其他处理方案。
- owner 决定：待定

> 校验要求：R2/R3 的 decisionCard 必须位于 `governance/decision-cards/`，并在文本中写出 `owner 决定：接受推荐`（或 `接受`/`批准`）；`待定`、`拒绝`、`修改` 不算通过。
