# 反例库

本目录只记录“造什么违规输入 → 哪道门必须 FAIL”，不创建任何法。

- 机器可复算部分：`scripts/check-statute-grid.mjs --self-test`（8 例）、`scripts/check-delegation.mjs --self-test`（14 例）。
- 其余反例在 `cases.yaml` 中登记，作为正式复核与 gate 回归的输入。
- 反例失败时应停止当前工作流并出决策卡；不得用人工口头同意替代。
