# lawIdentity 口径说明

- 判定绑定：`law`（宪法 revision）+ `rules`（法条内容：statement/testable/consequence、revision、grid）+ `gates`（执行器源码）= 三指纹；LF6/L2-04 的三指纹指这一层。
- 治理审计：`governance`（owner-mandate、decision cards、reviews、CR、owner-ledger）是**发布/审计辅助指纹**；它用于证明治理输入没有被静默改写，不改变三指纹判定语义。
- `lawIdentity()` 返回四字段（law/rules/gates/governance），`versionLine` 只显示三指纹；parity 门比对四字段。
- 发布前应统一 `release.manifest` 的四指纹与 files 快照；`[未发布]` 状态下 V1 允许指纹变化。
