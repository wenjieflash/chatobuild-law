# 独立复核记录：verifier（2026-12-15 批次）

- reviewer: subagent verifier-reviewer
- role: verifier
- independent: true
- verdict: **conditional（不批准任何法）**

## 可复算的检查

- check-law-files PASS（24 份法文件）
- check-statute-grid PASS（当时 11 部有网格；L3-02–08 未建，被跳过）
- check-law-coverage PASS（145/145；自动 131 / 仅人工 14）
- check-delegation PASS 7/7 负向自测；当时 0 acceptance、15 legacy
- npm run audit PASS；lawIdentity `rules e2ac2067b099 (204) / gates 5d391ec2e4f7 (24)`
- law/judge lawIdentity parity PASS

## 发现（关键）

- 授权链来源在 request.md 中缺失（已补 owner 指示记录）。
- 风险分级 R1 与 LF19 新法 R2 冲突（已统一为 R2）。
- 无 acceptance 的 accepted 可静默绕过（已加 legacy 基线与“新 accepted 必有 acceptance”检查）。
- decisionCard 只查存在（已加路径 + owner 决定内容检查）。
- R3 无额外约束（已要求 ownerExplicit）。
- 同 reviewer 双角色可伪造（已要求 reviewer 去重）。
- AI 签名弱正则（已改为严格等于 `wenjie（所有者）`）。
- mandate 字段未读取（已补 riskPolicy/reserved/sampling/revocation 校验）。
- LF19/LF20 testable 声称超出实现（部分修复；抽样/撤回执行记录仍需 owner 实际操作）。
- L3-02–08 无 derivation/网格；check-statute-grid 对无网格文件 fail-open（仍待修）。
- 治理门未进 CI（待修）。
- 三个 schema 未接线（待修）。
- pending 草案进 lawIdentity（204 含 59 pending；待 owner 决定）。
- evidence 旧快照（待更新）。
- 复核后改法条文本不会让 review 过期（待绑定 revision/指纹）。

## 逐法

- L2-09：conditional（缺 acceptance/decision card/coverage；待补网格已存在；隐私/冲突待修）
- L3-02–L3-08：conditional（缺网格、缺 acceptance、部分与既有法重叠/缺口）
