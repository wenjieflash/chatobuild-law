# 发布预演（未发布）

- 当前 package：0.15.2
- 当前 tag：v0.15.2
- 当前 HEAD：`872ee5d`
- git describe：`v0.15.2-62-g872ee5d-dirty`
- 当前 lawIdentity：`{"law":"0.3.0","rules":"5b40462adde6","gates":"b7987946e516","governance":"5c564f0899b4","ruleCount":206,"executorCount":27}`
- release manifest 记录 identity：`{"law":"0.3.0","rules":"5556654b3891","gates":"d1629bdacf07","ruleCount":102,"executorCount":14,"governance":"5c564f0899b4"}`
- 清单文件：64 个；相对 0.15.2 记录哈希变化：27 个

## 结论

- 这是 **候选演练**，不是发布。
- 未修改 release.manifest.json；未 bump；未打 tag；未发布。
- 正式发布前必须重算 identity、files、tarball，并统一 release manifest；当前 manifest 是旧 0.15.2 快照 + 当前 governance 的混合基线。

## 变化文件（前 100）

- .github/workflows/audit.yml
- blocks.index.yaml
- CHANGELOG.md
- corpus/index.yaml
- corpus/statutes/L2-01-subjects-and-authority.yaml
- corpus/statutes/L2-02-contract.yaml
- corpus/statutes/L2-03-delivery.yaml
- corpus/statutes/L2-04-evidence-and-procedure.yaml
- corpus/statutes/L2-05-versioning-and-retirement.yaml
- corpus/statutes/L2-06-liability-and-remedy.yaml
- corpus/statutes/L2-07-records.yaml
- docs/CORPUS.md
- gates.lock.yaml
- package.json
- README.md
- release.manifest.json
- schema/statute.schema.json
- scripts/check-decomposition.mjs
- scripts/check-statute-grid.mjs
- scripts/lib/law-version.mjs
- scripts/render-corpus.mjs
- statutes.index.yaml
- statutes/bootstrap.statute.yaml
- statutes/decomposition.statute.yaml
- statutes/gates.statute.yaml
- statutes/open-source.statute.yaml
- statutes/release-channels.statute.yaml
