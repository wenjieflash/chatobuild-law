# 跨块判定记录（2026-12-14）

> 这是 law **第一次判外部块**。
> 在此之前 law 只判自己（`gates.lock` 锁自己的门脚本），M2「真实战场」因此为空。
> 本记录同时是 M2 的证据与一次立法问题的提出。

## 一、判定范围与方法

对 6 个块运行 `scripts/check-block.mjs <块目录>`，**按退出码判定**：

| 块 | 退出码 | 结论 |
|---|---|---|
| chatobuild-release | 0 | ✅ 是块 |
| chatobuild-law | 0 | ✅ 是块（自判） |
| chatobuild-judge | 1 | ❌ 缺 `skill/skill.yaml` / `cordis.patch.yml` |
| chatobuild-map | 1 | ❌ 缺 `skill/skill.yaml` / `cordis.patch.yml` |
| chatobuild-converge | 1 | ❌ 同上（另有 2 项） |
| chatobuild-handoff | 1 | ❌ 同上（另有 1 项） |
| chatobuild-engine | 1 | ❌ 缺 `package.json` / `skill/skill.yaml` / `cordis.patch.yml` |

**6 个块里只有 2 个符合块的宪法定义。**

## 二、抓到 law 自己的一个缺陷（已修）

首次判 engine 时，`check-block.mjs` **ENOENT 崩栈**（engine 没有 `package.json`）。

**判据崩溃比判定失败更坏**——它看起来像"没跑过"，而不是"不合格"。
已修：四件套缺任一，报 `FAIL 前置 … 不是块：缺 X / Y`，退出码 1。

## 三、立法问题（需所有者裁决，不在本块自行决定）

`BLOCK.md §2` 明确：**块清单是 DSH 插件清单的超集** ——
即块的「身份」由 `PROJECT.yaml` + `package.json` + `skill/skill.yaml` 三处表达，
并由 `cordis.patch.yml` 声明安装补丁。四者缺一，则"它是目录而不是块"。

**现实是 5 个块不满足。** 两种解释，后果完全不同：

| 解释 | 含义 | 后果 |
|---|---|---|
| **(甲) 定义正确，块不完整** | 这 5 个还没成为块，需要补 `skill.yaml` + `cordis.patch.yml` | 按"块成熟一个开源一个"，它们**都未成熟**；已开源的 judge 也需要补 |
| **(乙) 定义过严** | 库类块（judge/map）不需要 DSH 分发清单 | 需修宪，为块引入 `kind`（library / skill），按 kind 分档要求 |

**我的判断（供裁决参考，非法条）**：
倾向 (甲) 的一个变体——`judge` 与 `map` 是**被代码调用**的块（judge 被 release 与 engine 的 `run-gates` 调用），
它们本身不需要"被 DSH 分发"，但需要**可安装性**。所以真正的要求应该是
「块必须可被独立安装并证明其入口可用」，`skill.yaml`/`cordis.patch.yml` 只是**一种**证明形态。

这属于 `constitution.v1.yaml#amendment` 的管辖：**需要反例场景 + 论证 7 条无一条覆盖 + 迁移计划 + 留痕**。
本文只提交反例与论证材料，**不自行修宪**。

## 四、反例场景（修宪程序要求的第一项）

> release 与 engine 都在**执行** judge（`release/scripts/judge.mjs` 转发给 judge；
> `engine/compiler/audit_all.py` 委托 judge 的 `run-gates.mjs`）。
> 也就是说 judge 已被两个块当作**可执行依赖**使用，且是唯一被这样使用的块。
>
> 但按现行块的宪法定义，judge **不是块**——因为它没有 DSH 分发清单。
>
> 一个"被真实执行、且抓过真实缺陷"的东西，在法条上不算块；而一个"有分发清单"的东西
> （如没有真实消费者的形态）在法条上算块。**这就是需要裁决的落差。**

## 五、本次判定对 law 自己的意义

- M2 真实战场：✅ 从"只锁自己"变为"判 6 个外部块"
- 抓到 1 个自身缺陷（崩溃）
- 提出 1 个立法问题（块定义的适用范围）
- **新登记的边界（M4）**：`check-block` 只判**块的交付形态**，不判块的内容质量与契约正确性
