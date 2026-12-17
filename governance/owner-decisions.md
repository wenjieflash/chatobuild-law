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


### 2026-12-16 CR 事件权威（owner 确认）

- 数据事件的数据要素（定义/分类/租户/保密）以 L2-09 为准；
- 事件登记/分级/通知程序按 L3-03；
- L2-09 的“高风险”按 L3-03 CH3 的“重大/严重事件”理解，不复用 LF19 授权风险等级。


### 2026-12-16 W1 全部八部法 acceptance（owner 接受）

- owner 选择全部接受：R2 的 L3-02/L3-03/L3-05/L3-06 与 R3 的 L2-09/L3-04/L3-07/L3-08。
- 依据：law-freeze-final 最终复核 PASS；8 张 acceptance 决策卡与 acceptance 记录。


### 2026-12-16 14 部 legacy 全部接受（owner 明示）

- owner 选择全部接受：release.bootstrap、release.gates、release.open-source、release.channels、L2-01–L2-08、L2-10、L3-01。
- 含 R3 的 release.open-source / release.channels 明示接受。
- 状态：接受决定已记录；acceptance 记录待两轮独立复核补齐后写入。


### 2026-12-16 legacy R1 维持理由

- release.bootstrap / release.gates 维持 R1：它们是治理信任根（不得自开例外、门可信），按 mandate 的常规项 R1 处理；owner 已明示接受。


### 2026-12-16 legacy 内容 minor 清理轮（owner 授权）

- owner 要求“另开一轮改文本→升 revision→独立复核→重写 acceptance”。
- 范围：L2-01/04/05/10、L3-01、release.*；保留 L2-06/07 pending 格。
- 授权按新 revision 重写 acceptance；R3 的 release.open-source/channels 继续明示接受。
