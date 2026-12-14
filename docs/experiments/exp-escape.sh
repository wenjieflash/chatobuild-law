#!/bin/bash
# 判定器位置：$JUDGE_DIR → 同级 ../chatobuild-judge → 失败关闭
# （不写死本机路径：law 自己的 LOCAL-PATH 门要求脚本在别人机器上也能跑）
JUDGE_DIR="${JUDGE_DIR:-$(cd "$(dirname "$0")/../../.." && pwd)/chatobuild-judge}"
J="$JUDGE_DIR/scripts/check-version.mjs"
[ -f "$J" ] || { echo "FAIL  前置  找不到 chatobuild-judge（设 JUDGE_DIR）"; exit 1; }
T=/tmp/chain3; rm -rf $T; mkdir -p $T/scripts $T/docs; cd $T
git init -q; git config user.name t; git config user.email t@t
printf '{"name":"@chatobuild/dsh-x","version":"1.0.0"}\n' > package.json
printf 'id: chatobuild-x\nversion: 1.0.0\nopenSourceStatus: published\n' > PROJECT.yaml
printf '# CHANGELOG\n' > CHANGELOG.md
printf '## v1.0.0 复核（2026-12-14）\n' > docs/EXTERNAL-REVIEW.md
printf '// gate\n' > scripts/check-foo.mjs
git add -A; git commit -q -m init; git tag v1.0.0

run () {
  printf "  %-50s " "$1"
  out=$(cd $T && node "$J" . 2>&1); code=$(cd $T && node "$J" . >/dev/null 2>&1; echo $?)
  fails=$(echo "$out" | grep -E "^FAIL" | sed 's/FAIL  \([A-Z0-9]*\).*/\1/' | tr '\n' ',' | sed 's/,$//')
  printf "exit=%s FAIL=[%s]\n" "$code" "$fails"
}

echo "═══ S6：能否用「声明块未发布」绕过 V6？═══"
printf '{"name":"@chatobuild/dsh-x","version":"1.1.0"}\n' > package.json
printf 'id: chatobuild-x\nversion: 1.1.0\nopenSourceStatus: ready\n' > PROJECT.yaml
git add -A; git commit -q -m "S6 升版本 + 把 openSourceStatus 改成 ready"
run "S6 openSourceStatus:ready、当前 1.1.0、不 tag"
echo "     ↑ 但这等于对使用者说谎：块实际上是公开的（源码在 GitHub）"

echo
echo "═══ S7：同一份内容，换回 published，看差多少 ═══"
printf 'id: chatobuild-x\nversion: 1.1.0\nopenSourceStatus: published\n' > PROJECT.yaml
git add -A; git commit -q -m "S7 改回 published"
run "S7 openSourceStatus:published、当前 1.1.0、不 tag"
