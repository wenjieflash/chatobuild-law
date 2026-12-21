# chatobuild-law

vibe coding 的宪法，做成一个可安装的块：**7 条必要条件 + 1 条检验律 + 修宪程序**。

它治理「人 + AI 协作做软件」这件事本身，因此治理对象包含所有块（converge / judge / map / handoff / engine / release / intent / design）。
**法律不能住在被治对象内部**，所以它是一个独立块。


## 定位（请先读这一节）

**这是自用的治理工具，开源的理由是可审计，不是承诺开箱价值。**

我们用它约束「人 + AI 协作写代码」这件事本身——规则写在 law，判定由另一个块（`chatobuild-judge`）执行。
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
npm run check      # 本地门禁：清单/分解/法文件/覆盖/授权/门锁（以实际输出为准）

# 专用只读契约：输出 law identity（不判定、不批准）
node cli.js law-identity [--root <law-root>]
```

不需要安装任何依赖（零外部依赖，Node ≥ 22）。

## 渲染文档

- [可读 Markdown 文档包](rendered/00-index.md)（宪法、L1-02、L2/L3 法条、治理、覆盖、审计与综合评价）

## 它提供什么

| 契约 | 文件 |
|---|---|
| 宪法本体 | `constitution.v1.yaml`（7 条 + 检验律 + 修宪程序） |
| 法条挂靠表 | `statutes.index.yaml`（现有规范挂靠哪几条宪法） |
| 块/技能归属 | `blocks.index.yaml`（分解律的可机读事实） |
| 结构契约 schema | `schema/`（法条/授权/复核/验收/覆盖/指纹等） |

## 它定义哪些判据（由 judge 执行）

- **一条规则合法吗**：是否挂靠了宪法条款；挂不上即私法
- **一个模块该做成块吗**：块 = 独立变更驱动力；不是就该下沉
- **一个块够不够开源**：7 条宪法在发布场景下的实例化

## 它不做什么

- **不执行、不判定、不批准**：law 只定义规范与授权；门禁与已登记判据由 `chatobuild-judge` 独立执行并产 evidence/verdict，不产批准；批准与否决只由人类 Owner 给出
- **不解释法律**：可以机械检查"挂不挂得上"，不能判"合不合理"
- **不拥有流程与设计语义**：`chatobuild-converge` 拥有 Program / Workstream / Phase / WorkUnit 与 evidence plan / proof 计划，不拥有独立 verdict；`chatobuild-design` 拥有设计语义与能力编排，不拥有 Program / WorkUnit / verdict

## 判定器在哪

本块自带本地法律门与审计入口；外部判定器在 `chatobuild-judge`。
本地门只做自检，不替代 judge 的独立判定；judge 独立执行已登记判据并产 evidence/verdict，不产批准。

「够不够格开源」的判定器（OS / CH / GRID / BOOT）**不在本块**，位于 `chatobuild-judge` 块。
判定器与被告分开，是为了让外部能分辨「规则错了」还是「判定器错了」。

## 如何被规范判定

本块的 `npm run audit` 跑本地门禁（清单/分解、法文件、覆盖、授权、网格、指纹、门锁），
并调用 `chatobuild-judge` 适配器与 parity；外部独立复核另跑判定器：

```bash
# 1) 本地门禁与审计
cd chatobuild-law
npm run audit

# 2) 外部判定器（chatobuild-judge）
git clone https://github.com/wenjieflash/chatobuild-judge.git ../chatobuild-judge
node ../chatobuild-judge/scripts/check-oss.mjs .
node ../chatobuild-judge/scripts/check-release.mjs .
node ../chatobuild-judge/scripts/check-bootstrap.mjs .
```

两步都绿，才算「外部复核通过」。按 BOOT-2，发布批准仍需人类 Owner 明确声明——Owner 是唯一批准/否决主体。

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
