#!/bin/bash
# 在有清单的块（law 形态）上确认同一模式
# 判定器位置：$JUDGE_DIR → 同级 ../chatobuild-judge → 失败关闭
# （不写死本机路径：law 自己的 LOCAL-PATH 门要求脚本在别人机器上也能跑）
JUDGE_DIR="${JUDGE_DIR:-$(cd "$(dirname "$0")/../../.." && pwd)/chatobuild-judge}"
J="$JUDGE_DIR/scripts/check-version.mjs"
[ -f "$J" ] || { echo "FAIL  前置  找不到 chatobuild-judge（设 JUDGE_DIR）"; exit 1; }
T=/tmp/lawconfirm; rm -rf $T; mkdir -p $T/scripts $T/docs; cd $T
git init -q; git config user.name t; git config user.email t@t
printf '{"name":"@chatobuild/dsh-y","version":"2.0.0"}\n' > package.json
printf 'id: chatobuild-y\nversion: 2.0.0\nopenSourceStatus: published\n' > PROJECT.yaml
printf '# CHANGELOG\n' > CHANGELOG.md
printf '## v2.0.0 复核（2026-12-14）\n' > docs/EXTERNAL-REVIEW.md
printf '{"version":"2.0.0"}\n' > release.manifest.json
printf '// gate\n' > scripts/check-foo.mjs
git add -A; git commit -q -m init; git tag v2.0.0

run () {
  printf "  %-52s " "$1"
  out=$(cd $T && node "$J" . 2>&1); code=$(cd $T && node "$J" . >/dev/null 2>&1; echo $?)
  fails=$(echo "$out" | grep -E "^FAIL" | sed 's/FAIL  \([A-Z0-9]*\).*/\1/' | tr '\n' ',' | sed 's/,$//')
  printf "exit=%s FAIL=[%s]\n" "$code" "$fails"
}
echo "═══ 有清单的块（law/release 形态）═══"
run "T0 基线：2.0.0 已 tag + 复核 + 清单"
printf '{"name":"@chatobuild/dsh-y","version":"2.1.0"}\n' > package.json
printf 'id: chatobuild-y\nversion: 2.1.0\nopenSourceStatus: published\n' > PROJECT.yaml
git add -A; git commit -q -m "T1 升版本，清单仍记 2.0.0，不 tag"
run "T1 升 2.1.0、清单记 2.0.0、不 tag、不复核"
git tag v2.1.0
run "T2 再打 tag（仍无复核记录）"
