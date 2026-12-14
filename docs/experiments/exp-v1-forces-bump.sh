#!/bin/bash
# 判定器位置：$JUDGE_DIR → 同级 ../chatobuild-judge → 失败关闭
# （不写死本机路径：law 自己的 LOCAL-PATH 门要求脚本在别人机器上也能跑）
JUDGE_DIR="${JUDGE_DIR:-$(cd "$(dirname "$0")/../../.." && pwd)/chatobuild-judge}"
J="$JUDGE_DIR/scripts/check-version.mjs"
[ -f "$J" ] || { echo "FAIL  前置  找不到 chatobuild-judge（设 JUDGE_DIR）"; exit 1; }
T=/tmp/f3; rm -rf $T; mkdir -p $T/scripts $T/docs; cd $T
git init -q; git config user.name t; git config user.email t@t
printf '{"name":"@chatobuild/dsh-y","version":"2.0.0"}\n' > package.json
printf 'id: chatobuild-y\nversion: 2.0.0\nopenSourceStatus: published\n' > PROJECT.yaml
printf '# CHANGELOG\n' > CHANGELOG.md
printf '## v2.0.0 复核（2026-12-14）\n' > docs/EXTERNAL-REVIEW.md
printf '// gate\n' > scripts/check-foo.mjs
# 关键：清单里要记录三指纹，V1 才会真的比对
JUDGE_DIR_LIB="$JUDGE_DIR/scripts/lib/law-version.mjs" node -e "
import(process.env.JUDGE_DIR_LIB).then(m => {
  const id = m.lawIdentity('$T');
  require('node:fs').writeFileSync('$T/release.manifest.json',
    JSON.stringify({version:'2.0.0', lawIdentity: id}, null, 2));
})"
git add -A; git commit -q -m init; git tag v2.0.0
run () {
  printf "  %-46s " "$1"
  out=$(cd $T && node "$J" . 2>&1); code=$(cd $T && node "$J" . >/dev/null 2>&1; echo $?)
  fails=$(echo "$out" | grep -E "^FAIL" | sed 's/FAIL  \([A-Z0-9]*\).*/\1/' | tr '\n' ',' | sed 's/,$//')
  pr=$(echo "$out" | grep -E "^PASS  V1" | cut -c1-60)
  printf "exit=%s FAIL=[%s]\n" "$code" "$fails"
  [ -n "$pr" ] && echo "       $pr"
}
echo "═══ 否证条件 3：有清单 + 改脚本 + 不升版本 ═══"
run "U0 基线（清单含三指纹）"
echo "// 改一行" >> scripts/check-foo.mjs
git add -A; git commit -q -m "U1 改脚本，不升版本"
run "U1 改脚本、不升版本（三指纹会变）"

# 本脚本演示的是"U1 会红"，所以最后一条命令本身返回非零。
# 但作为证据包的一部分，脚本自身应以 0 退出——否则重跑四个脚本时
# 看起来像证据包失败（外部复核指出）。
echo ""
echo "说明：U1 预期为 FAIL（改判据不升版本会被 V1 拦下）；本脚本以 0 退出。"
exit 0
