#!/bin/bash
# 判定器位置：$JUDGE_DIR → 同级 ../chatobuild-judge → 失败关闭
# （不写死本机路径：law 自己的 LOCAL-PATH 门要求脚本在别人机器上也能跑）
JUDGE_DIR="${JUDGE_DIR:-$(cd "$(dirname "$0")/../../.." && pwd)/chatobuild-judge}"
J="$JUDGE_DIR/scripts/check-version.mjs"
[ -f "$J" ] || { echo "FAIL  前置  找不到 chatobuild-judge（设 JUDGE_DIR）"; exit 1; }
T=/tmp/chain2; rm -rf $T; mkdir -p $T/scripts $T/docs; cd $T
git init -q; git config user.name t; git config user.email t@t
printf '{"name":"@chatobuild/dsh-x","version":"1.0.0"}\n' > package.json
printf 'id: chatobuild-x\nversion: 1.0.0\nopenSourceStatus: published\n' > PROJECT.yaml
printf '# CHANGELOG\n\n## [1.0.0]\n\n初始发布\n' > CHANGELOG.md
printf '## v1.0.0 复核（2026-12-14）\n已复核\n' > docs/EXTERNAL-REVIEW.md
printf '// gate\n' > scripts/check-foo.mjs
git add -A; git commit -q -m init; git tag v1.0.0

run () {
  printf "  %-44s " "$1"
  out=$(cd $T && node "$J" . 2>&1)
  code=$(cd $T && node "$J" . >/dev/null 2>&1; echo $?)
  fails=$(echo "$out" | grep -E "^FAIL" | sed 's/FAIL  \([A-Z0-9]*\).*/\1/' | tr '\n' ',' | sed 's/,$//')
  printf "exit=%s  FAIL=[%s]\n" "$code" "$fails"
}

echo "═══ 受控实验 v2（复核记录放对位置）═══"
run "S0 基线：1.0.0 已 tag + 有复核记录"

echo "// E1 改脚本" >> scripts/check-foo.mjs
git add -A; git commit -q -m "S1 改脚本，不升版本"
run "S1 改脚本、不升版本"

printf '{"name":"@chatobuild/dsh-x","version":"1.0.1"}\n' > package.json
printf 'id: chatobuild-x\nversion: 1.0.1\nopenSourceStatus: published\n' > PROJECT.yaml
git add -A; git commit -q -m "S2 升版本，不 tag、不复核"
run "S2 升到 1.0.1，不 tag、不复核"

printf '## v1.0.1 复核（2026-12-14）\n已复核\n' >> docs/EXTERNAL-REVIEW.md
git add -A; git commit -q -m "S3 补复核记录，仍不 tag"
run "S3 补 1.0.1 复核记录，仍不 tag"

git tag v1.0.1
run "S4 打 tag（已有复核记录）"

git tag -d v1.0.1 >/dev/null
printf '{"version":"1.0.0"}\n' > release.manifest.json
git add -A; git commit -q -m "S5 加发布清单（记为已发布的 1.0.0）"
run "S5 有清单(1.0.0)、当前 1.0.1、不 tag"
