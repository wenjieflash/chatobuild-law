# L1-02 rev10 acceptance 准备清单

- 法：L1-02 · 立法法
- revision：10
- status：pending-review
- lawIdentity.rules 当前：d472871f4700（复核时快照；acceptance 以 contentFingerprint 为准）
- contentFingerprint 当前：`sha256:062a1930bbdafa26a8f0be6861cfa4395d4b9e790b730017fc71368ba5d87e1e`

## 接受前必须补齐

- [x] rev10 两轮独立复核（red-team + verifier，`reviewedRevision=10`；PASS）
- [x] critical/major 全部关闭（final review PASS；minor accepted-risk）
- [ ] acceptance 决策卡（必须由 owner 签；当前只是草稿）
- [ ] acceptance 记录、`ownerExplicit: true`
- [ ] LF1–LF21 共 21 条 coverage（草稿已在 `governance/coverage/pending-coverage-draft.yaml`）
- [ ] 结构网格与逐条上位依据（W6）
- [ ] 复核后最终 contentFingerprint 与本清单一致
- [ ] 证据路径全部在 law 仓内可解析
- [x] owner 明示接受（R3 决策卡 DEC-2026-12-16-L1-02-R3）

## 当前不可做

- 不把 L1-02 改 accepted
- 不把草稿卡当 acceptance 卡
- 不写入 law-coverage 的 L1-02 条目（会造成 pending 规则覆盖失败）


## 同批操作（acceptance 时，缺一即红门）

1. 两轮 rev10 独立复核：`reviewedRevision=10`、reviewer 不同于 author、findings 全部 closed、evidence 路径可解析。
2. owner 签 acceptance 决策卡（`governance/decision-cards/`，含精确行）。
3. 写 acceptance：basis、approvedBy、acceptedAt、risk R3、ownerExplicit true、contentFingerprint、lawRevision 10、reviews、unresolvedCritical 0。
4. 把 LF1–LF21 从 `governance/coverage/pending-coverage-draft.yaml` 迁入 `law-coverage.yaml`（21 条），并从草稿移除 L1-02 的 21 条（81→60）。
5. 更新 `corpus/index.yaml`、`docs/CORPUS.md`、`rendered/`，加 round-ledger 行。
6. 复核后重算 contentFingerprint 与 lawIdentity，`npm run audit` 全绿并留证。
