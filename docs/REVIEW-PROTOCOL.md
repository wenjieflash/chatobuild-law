# 独立复核协议（Chatobuild law）

依据：L1-02 立法法 LF17–LF21；授权书 `governance/owner-mandate.yaml`。

## 角色

1. **作者（author）**：起草/修改法条、契约、门禁，自检；不得作为唯一复核者，不得批准。
2. **反方/红队（red-team）**：独立上下文，专找冲突、越权、自豁免、重复、不可判定、回溯/不可逆、指标造假、边界遗漏。每条 finding 必须带反例/证据，尽量给 severity。
3. **验证者（verifier）**：不靠“我认为”，跑结构/覆盖/负例/golden/跨块一致性/真实数据复算；产出可复算证据。
4. **裁决者（resolver）**：对未闭合的争议做第三方裁决；仍不收敛就升级 owner。

## 规则

- 至少 2 轮独立复核；必须包含 red-team 与 verifier。
- author 不得同时充当唯一 reviewer；reviewer 与 author 不同。
- 复核必须有 evidence；critical finding 必须关闭或转 owner（R2/R3）。
- 不同 prompt/上下文优先；条件允许时使用不同模型，以降低同错同对。
- 复核记录进入 `governance/reviews/` 或法条 `acceptance.reviews`，与接受记录绑定。
- 结论不一致且无法收敛 → 升级 owner；不得静默通过。
