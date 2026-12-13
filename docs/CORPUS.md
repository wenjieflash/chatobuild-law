<!-- GENERATED FILE — 改内容请改 corpus/index.yaml，然后运行 node scripts/render-corpus.mjs -->
# 法典骨架

> 由「主体关系 × 阶段」演绎得出，**不由现存块倒推**。
> 骨架可演绎，条文必须由真实使用长出。

## 为什么这样分

分类的两条轴是**主体关系**与**阶段**，不是「有哪些部门（块）」：

| 关系 | 之间 | 要回答什么 |
|---|---|---|
| `R1` | 人 ↔ 块 | 谁有权决定、出错谁负责 |
| `R2` | 块 ↔ 块 | 契约、依赖方向、兼容、替代 |
| `R3` | 块 ↔ 外部使用者 | 承诺什么、支持多久、如何撤回 |
| `R4` | 人 ↔ AI 执行者 | 委托边界，谁不能替谁决定 |
| `R5` | 块 ↔ 时间 | 版本、兼容、退役 |
| `R6` | 块 ↔ 证据 | 什么算证据、能否复现 |

**阶段**：立法 → 生产 → 判定 → 交付 → 维护 → 退役

**归部规则**：关系 × 阶段 = 需要规制的场景；场景归入哪一部法，由关系决定，与现存块无关。

## 三层结构

### L1 · 宪法

> 所有主体与所有块；与具体块无关

| 部 | 名称 | 关系 | 状态 | 现有条款 |
|---|---|---|---|---|
| `L1-P1` | 目的与适用范围 | — | ✅ 已有 | constitution.v1.yaml#purpose |
| `L1-P2` | 不变量 A1–A7 + 检验律 C1 | — | ✅ 已有 | constitution.v1.yaml#articles,metaCheck |
| `L1-P3` | 权力与授权（P1–P7） | — | ✅ 已有 | constitution.v1.yaml#powerAndAuthority |
| `L1-P4` | 修宪程序 | — | ✅ 已有 | constitution.v1.yaml#amendment |

### L2 · 基本法

> 块与块、人与块、块与外部之间的关系；与具体块无关

| 部 | 名称 | 关系 | 状态 | 现有条款 |
|---|---|---|---|---|
| `L2-01` | 主体与授权法 | R1 R4 | ✅ 已有 | corpus/statutes/L2-01-subjects-and-authority.yaml |
| `L2-02` | 契约法 | R2 | ⚠️ 部分 | pluginization.decomposition, release.open-source#OS1/OS9/OS10 |
| `L2-03` | 交付法 | R3 | ✅ 已有 | release.open-source, release.channels, release.bootstrap, release.gates |
| `L2-04` | 证据与程序法 | R6 | ⚠️ 部分 | release.gates#GATE-*, converge.work-item |
| `L2-05` | 版本与退役法 | R5 | ✅ 已有 | corpus/statutes/L2-05-versioning-and-retirement.yaml |
| `L2-06` | 责任与救济法 | R1 | ❌ 空白 | 错判、误发布、回滚、追责均无条款；仅 OS15（卸载）沾边 |

### L3 · 领域规章

> 某个块的内部做法；随块演进

| 部 | 名称 | 关系 | 状态 | 现有条款 |
|---|---|---|---|---|
| `L3-01` | 编排与交付编排 | — | ⚠️ 未挂靠 | converge.governance, converge.work-item, converge.spec-artifact |
| `L3-02` | 空间与文件布局 | — | ⚠️ 未挂靠 | map.rules, map.failure-modes |
| `L3-03` | 需求与文档 | — | ❌ 空白 | intent 块缺位，9 个技能无家 |
| `L3-04` | 生成与产物形态 | — | ❌ 空白 | engine 尚未成块 |

## 缺口汇总

| 层 | 已有 | 部分 | 空白 / 未挂靠 |
|---|---|---|---|
| L1 | 4 | 0 | 0 |
| L2 | 3 | 2 | 1 |
| L3 | 0 | 0 | 4 |

**判定**：宪法四部齐全；六部基本法三部完整（交付/主体授权/版本退役）、两部部分（契约/证据程序）、一部空白（责任与救济）

## 现在该做什么（按立法视角，不按维护视角）

1. **补宪法「权力与授权」章**（提案 `AMEND-001`）——它决定后面所有「谁有权」的问题
2. **立「主体与授权法」与「责任与救济法」**——两部空白，且被其他所有部依赖
3. 再把已有的领域规章挂靠宪法（converge 三套、map 两套）

> 维护视角（先修哪个块）不是错的，只是应当排在立法视角之后。
