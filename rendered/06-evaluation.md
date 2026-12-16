# 综合评价（2026-12-16）

## 一句话结论

**骨架、门禁与治理机制已经相当成熟，但立法程序尚未收敛：L1-02 rev6 仍为 pending-review，且没有 acceptance；当前 law 适合继续内部收敛，不适合直接对外发布或作为已接受的法律体系依赖。**

## 当前快照

| 项 | 状态 |
|---|---|
| 宪法 | `vibe-coding-constitution` 0.3.0；7 条 + C1 |
| L1-02 立法法 | pending-review，revision 7，21 条（LF1–LF21）；未接受 |
| accepted | 14 部 / 125 条规则，全部是 legacy（无 acceptance） |
| pending-review | 9 部 / 81 条规则（L1-02 + L2-09 + L3-02–L3-08） |
| legacy | 14 部；mandate scope/pilot 已覆盖，期限 2027-06-30 |
| acceptance 记录 | 0 |
| 覆盖 | accepted 125/125；自动 116 / 仅人工 9 |
| lawIdentity | `rules 57011ce2b807` / `gates 2d61ddb4e362` / `governance 5a77ca467f75`；206 rules / 26 executors |
| 发布 | 0.15.2 `[未发布]`；未 bump/tag/发布 |

## 做得好的地方

1. **法源体系清楚**：宪法 → L1 立法法 → L2 基本法 → L3 一般性法律 → L4 块/领域规章，层位分明；L1-02 已有立法主体、程序、修法/废止、生效/过渡、指纹绑定、复审、结构网格等主要条款。
2. **判定与判定器分离**：law 侧与 judge 侧的 `lawIdentity` 已做 parity；CI 会跑 judge 适配器；规则指纹、`gates` 指纹、`governance` 指纹可复算。
3. **门禁实打实**：法文件 schema、覆盖、网格、决策卡、授权、复核、R3 ownerExplicit、legacy 清单、到期检查、major/critical 关闭、review conclusion=fail 拒绝等都有实际执行路径与负向自测。
4. **内容指纹不再自指**：acceptance 不再改变它绑定的 `rules` 指纹；per-law `contentFingerprint` 覆盖生效/过渡/修订/`scope`/`purpose`/`note` 等关键字段。
5. **证据可追溯**：review 记录、owner decisions、mandate、ledger、审计输出、coverage 都在仓内；支持独立复算。
6. **谨慎的边界**：未自签、未发布；高风险 R3 保留 owner 明示；legacy 过渡期与到期检查已经写入门。

## 主要问题与风险

1. **L1-02 本身还没有通过复核**
   - rev6 的独立复核仍是 red-team fail / verifier conditional；
   - F3（LF1 的“一般性法律”位阶与宪法 P5 的关系）和 F4（过渡期/生效日/mandate 到期日的关系）未决，属于所有者政策决定；
   - LF21 的 14 部 legacy 补齐义务尚未执行：11 部缺 `reviewDue`，4 部 `release.*` 缺 `revision`。
2. **acceptance 机制尚未在真实数据上跑通**
   - 当前 0 条 acceptance；
   - 14 部 accepted 全是 legacy，无 acceptance 记录；
   - 还没有 R3 acceptance 决策卡；
   - L1-02 一旦 accepted，必须同时补 21 条 coverage，否则 `check-law-coverage` 立即失败。
3. **治理真实性是声明级**
   - owner 已明确接受“声明级治理”，但 `approvedBy`、`ownerExplicit`、reviewer 独立性仍可由执行者写入文本；无法证明密码学签名或复核者真实独立；
   - `owner-ledger` 的抽样/撤回为空；目前只能验证“记录结构”，没有实际抽样事件。
4. **L1-02 自身仍有结构债**
   - 没有结构网格/逐条上位依据；`check-statute-grid` 只扫描 `corpus/statutes`，不扫 `corpus/meta`；
   - `reviewDue` 自动转 pending-review 仍没有人/自动检查器；LF5 的自动性依赖人工；
   - LF6 与 L2-04 JD2/JD7 存在规则复述，尚未彻底单一来源化；
   - `g1Approval` 等历史批准未标适用 revision。
5. **F3/F4 已按 owner 决定落地**
   - F3：owner 解释记录 INT-2026-12-15-P5-L3 确认 L3 是基本法下位细化；
   - F4：LF21 过渡期改为 max(2027-06-30, 生效日+180天)，mandate/reviewDue 延至 2028-06-30；rev7 复核仍发现过渡日期动态计算与门校验残留，需继续收口。
6. **发布链路未闭环**
   - release manifest 仍是 0.15.2 旧发布快照与当前 governance 的混合；
   - 当前 `[未发布]` 下 V1 放行；发布前必须重生成 `lawIdentity`/`files`/`tarball` 并 bump/tag；
   - 未做外部复核/发布。

## 对目标（Goal）的对照

| 目标项 | 状态 |
|---|---|
| L1-02 正名/补立法主体/程序/解释/修废/指纹/复审/外部接入 | 大体完成到 rev6，但未复核通过、未 acceptance |
| R4 统一 law/judge lawIdentity | 已完成并通过 parity |
| L2-09 数据/租户/保密法 | 已起草（DT1–DT13），pending-review，未接受 |
| L3-02–L3-08 | 已起草并补网格/收敛，pending-review，未接受 |
| 降低人工覆盖 | 当前 accepted 覆盖自动 116 / 仅人工 9；L1-02 接受后还需补 21 条 |
| 结构网格债务 | L2/L3 网格已建并多轮修补；L1-02 自身网格未建 |
| 发布/版本 | 未发布；manifest 待统一 |

**结论：目标方向基本达成“骨架与草案层”，但“接受/发布层”未完成；当前不能宣称整个 Goal 完成。**

## 建议优先级

1. **先做 F3/F4 两个所有者决定**：位阶解释与过渡期/生效日边界是 L1-02 rev7 的前置。
2. 修 L1-02 到 rev7，关闭 LF21 补齐/到期/生效边界问题，然后重新两轮独立复核。
3. 复核通过后，以**原子变更**完成：R3 acceptance 卡 + acceptance 记录 + `ownerExplicit` + LF1–LF21 的 21 条 coverage + 刷新 identity/evidence。
4. 逐步给 14 部 legacy 补 `reviewDue`/`revision`/批准与 acceptance；不要等到 2027-06-30。
5. 最后再统一 release manifest/files/tarball，bump/tag，走外部复核；在此之前保持 `[未发布]`。
