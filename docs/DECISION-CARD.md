# 决策卡模板（Owner）

每张卡控制在 1 页；默认先给**推荐方案**，owner 只需批准/否决/指定例外。

- 决策卡 id：
- 卡片类型：process / acceptance
- 适用法案：（acceptance 卡必填；process 卡写 —）
- 适用 revision：（acceptance 卡必填）
- 事项 / 法条：
- 风险等级（R0–R3）：
- 推荐：接受 / 拒绝 / 修改
- 变更摘要（1–3 行）：
- 依据（法/契约/授权书）：
- 证据（复核记录/测试/负例/差异）：
- 主要风险与未决问题：
- 回滚/撤回方式：
- 需要 owner 决定的具体问题：
- owner 决定：待定 / 接受推荐 / 拒绝 / 修改

> 校验要求：R2/R3 的 decisionCard 必须位于 `governance/decision-cards/`，卡片类型必须是 `acceptance`、适用法案必须精确为单一被接受法 ID、`owner 决定` 行接受本卡；`process` 流程卡（如先收敛再复核）不得复用为接受卡。
