# L1-02 rev10 acceptance 准备清单

- 法：L1-02 · 立法法
- revision：10
- status：pending-review
- lawIdentity.rules 当前：5243d63ef5cf（待最终复核后重算）
- contentFingerprint 当前：`sha256:d9e2c790526fed9f2f47f2ed17192b87e6a7f64ea71d4f9f15add17f08f38922`

## 接受前必须补齐

- [ ] rev7 两轮独立复核（red-team + verifier，`reviewedRevision=7`）
- [ ] critical/major 全部关闭（当前 r7 复核仍 fail/conditional）
- [ ] acceptance 决策卡（必须由 owner 签；当前只是草稿）
- [ ] acceptance 记录、`ownerExplicit: true`
- [ ] LF1–LF21 共 21 条 coverage（草稿已在 `governance/coverage/pending-coverage-draft.yaml`）
- [ ] 结构网格与逐条上位依据（W6）
- [ ] 复核后最终 contentFingerprint 与本清单一致
- [ ] 证据路径全部在 law 仓内可解析
- [ ] owner 明示接受

## 当前不可做

- 不把 L1-02 改 accepted
- 不把草稿卡当 acceptance 卡
- 不写入 law-coverage 的 L1-02 条目（会造成 pending 规则覆盖失败）
