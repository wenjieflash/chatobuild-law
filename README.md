# chatobuild-law

vibe coding 的宪法，做成一个可安装的块：**7 条必要条件 + 1 条检验律 + 修宪程序**。

它治理「人 + AI 协作做软件」这件事本身，因此治理对象包含所有块（converge / map / handoff / engine）。
**法律不能住在被治对象内部**，所以它是一个独立块。


## 定位（请先读这一节）

**这是自用的治理工具，开源的理由是可审计，不是承诺开箱价值。**

我们用它约束「人 + AI 协作写代码」这件事本身——规则写在 law，判定由另一个块（`chatobuild-release`）执行。
把它公开，是为了**任何人都能检查我们是否遵守了自己立的规矩**（可审计），
而不是因为我们相信它能解决你的问题。

**它不适合**：

- 普通的 Node / 前端项目——对它跑本块的检查不会得到有意义的结论
- 想找一个现成的"代码质量门"的人
- 不接受"块 / 契约 / 授权 / 判定分离"这套本体论的人

**如果你只想拿走一样东西**：读 [`docs/FAILURE-MODES.md`](docs/FAILURE-MODES.md)。
那是我们真实踩过的失败模式目录，不依赖本仓库、不需要安装、不需要接受上面这套东西。

## 快速开始

```bash
git clone <this-repo> && cd chatobuild-law
npm run check      # 块自检：清单一致性 + 分解律 + 门锁（共 16 项）
```

不需要安装任何依赖（零外部依赖，Node ≥ 22）。

## 它提供什么

| 契约 | 文件 |
|---|---|
| 宪法本体 | `constitution.v1.yaml`（7 条 + 检验律 + 修宪程序） |
| 法条挂靠表 | `statutes.index.yaml`（现有规范挂靠哪几条宪法） |
| 块/技能归属 | `blocks.index.yaml`（分解律的可机读事实） |
| 三份 schema | `schema/`（块清单 / 法条 / 归属） |

## 它能判定什么

- **一条规则合法吗**：是否挂靠了宪法条款；挂不上即私法
- **一个模块该做成块吗**：块 = 独立变更驱动力；不是就该下沉
- **一个块够不够开源**：7 条宪法在发布场景下的实例化

## 它不做什么

- 不执行法律（门禁、证据、判定属 converge）
- 不解释法律（可以判"挂不挂得上"，不能判"合不合理"）
- 不产出发布批准（只产证据，批准只能由人给出）

## 判定器在哪

本块只带自检（`check-block` / `check-decomposition` / `check-gates`）。

「够不够格开源」的判定器（OS / CH / GRID / BOOT）**不在本块**，位于 `chatobuild-release` 块。
判定器与被告分开，是为了让外部能分辨「规则错了」还是「判定器错了」。

## 如何被规范判定

本块的 `npm run audit` 只跑**自检**（清单一致、分解律、门锁）。它证明不了「够不够格开源」——
那要用 `chatobuild-release` 块的规范来判。外部复核请跑两步：

```bash
# 1) 本块自检（清单一致性 / 分解律 / 门锁）
cd chatobuild-law
npm run audit

# 2) 用已发布的规范判定本块（判定器在 release 块）
git clone https://github.com/wenjieflash/chatobuild-release.git ../chatobuild-release
node ../chatobuild-release/scripts/check-oss.mjs .
node ../chatobuild-release/scripts/check-release.mjs .
node ../chatobuild-release/scripts/check-bootstrap.mjs .
```

两步都绿，才算「外部复核通过」。按 BOOT-2，发布批准仍需人明确声明。

## 环境与兼容

- 已验证：macOS 26 · Node 25.9.0
- 未验证：Linux / Windows / Node < 22 / 任何非本机 shell 环境
- 版本 0.x：**未承诺兼容**

## 卸载

本块**不安装任何东西**：零第三方依赖、无全局安装、不写自身目录之外。

```bash
rm -rf <克隆目录>
```

发布时会在本地生成 `dist/`（已 gitignore），可单独删除。

## 许可

MIT，见 [LICENSE](LICENSE)。
