#!/usr/bin/env node
/**
 * 授权与独立复核门（L1-02 LF17–LF20）。
 *
 * 检查：授权书有效、owner 记录、风险等级与授权书一致、两轮以上独立复核、
 * 作者不自审、复核者不重复、证据文件存在、critical finding 关闭、
 * R2/R3 决策卡路径/内容合规、R3 owner 明示、legacy 基线之外的 accepted 必须有 acceptance。
 * 负向自测覆盖缺复核、单轮、自审、同人双角色、AI 签名、关键未闭合、过期授权、缺决策卡等。
 * 判定在 judge，批准权在 owner；本门只验证授权与复核是否真实存在。
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "./lib/yaml-lite.mjs";
import { createValidator } from "./lib/json-schema-lite.mjs";

const HERE = join(dirname(fileURLToPath(import.meta.url)), "..");
const ARGS = process.argv.slice(2);
const RAW = ARGS.find((a) => !a.startsWith("--"));
const ROOT = RAW ? (isAbsolute(RAW) ? RAW : resolve(process.cwd(), RAW)) : HERE;
const MANIFEST = "governance/owner-mandate.yaml";
const LEGACY_IDS = new Set(["release.bootstrap","release.gates","release.open-source","release.channels","L2-01","L2-02","L2-03","L2-04","L2-05","L2-06","L2-07","L2-08","L2-10","L3-01"]);
const fails = [];
const oks = [];
const fail = (m) => fails.push(m);
const ok = (m) => oks.push(m);
const today = new Date().toISOString().slice(0, 10);
const schemas = createValidator(join(ROOT, "schema"));

function readYaml(rel) { return parseYaml(readFileSync(join(ROOT, rel), "utf8")); }

function validateMandate(m, task = "mandate") {
  const e = [];
  const m0 = (...xs) => e.push(`${task}: ${xs.join(" ")}`);
  if (!m || typeof m !== "object") { m0("缺失"); return e; }
  if (m.apiVersion !== "chatobuild-law/v1" || m.kind !== "OwnerMandate") m0("类型非法");
  if (!m.id) m0("缺 id");
  if (!m.owner) m0("缺 owner");
  if (!m.expiresAt) m0("缺 expiresAt");
  if (m.status !== "active") m0(`状态不是 active：${m.status}`);
  if (!m.issuedAt) m0("缺 issuedAt");
  if (!m.scope?.laws?.length) m0("scope.laws 为空");
  if (!m.review || Number(m.review.minIndependentReviews ?? 0) < 2) m0("独立复核要求不足 2 轮");
  if (m.review?.authorMayReview !== false) m0("authorMayReview 必须为 false");
  if (m.acceptance?.aiMayApprove !== false) m0("aiMayApprove 必须为 false");
  if (!Array.isArray(m.reserved) || m.reserved.length === 0) m0("reserved 为空");
  if (!m.sampling || typeof m.sampling.ownerSampleRate !== "number" || m.sampling.ownerSampleRate < 0 || m.sampling.ownerSampleRate > 1) m0("sampling.ownerSampleRate 非法");
  if (m.revocation?.revocable !== true) m0("revocation.revocable 必须为 true");
  const want = { R0: "auto", R1: "delegated-accept", R2: "owner-decision-card", R3: "owner-explicit" };
  for (const [k, v] of Object.entries(want)) {
    if (m.riskPolicy?.[k]?.mode !== v) m0(`riskPolicy.${k}.mode 应为 ${v}`);
    if ((k === "R2" || k === "R3") && m.riskPolicy?.[k]?.ownerDecisionCard !== true) m0(`riskPolicy.${k} 必须要求决策卡`);
  }
  return e;
}

function stable(v) {
  if (Array.isArray(v)) return v.map(stable);
  if (v && typeof v === "object") {
    const o = {};
    for (const k of Object.keys(v).sort()) o[k] = stable(v[k]);
    return o;
  }
  return v;
}

function lawContentFingerprint(law) {
  const rules = Array.isArray(law?.rules) ? law.rules : Array.isArray(law?.clauses) ? law.clauses : [];
  const content = {
    id: law?.id ?? null,
    title: law?.title ?? null,
    layer: law?.layer ?? null,
    scope: law?.scope ?? null,
    purpose: law?.purpose ?? null,
    note: law?.note ?? null,
    g1Approval: law?.g1Approval ?? null,
    ownerApproval: law?.ownerApproval ?? null,
    owner: law?.owner ?? null,
    covers: law?.covers ?? null,
    derivesFrom: law?.derivesFrom ?? null,
    revision: law?.revision ?? null,
    grid: law?.grid ?? null,
    effectiveAt: law?.effectiveAt ?? null,
    effectiveCondition: law?.effectiveCondition ?? null,
    transition: law?.transition ?? null,
    reviewDue: law?.reviewDue ?? null,
    amendment: law?.amendment ?? null,
    amendments: law?.amendments ?? null,
    rules: rules.map((r) => ({ id: r.id, statement: r.statement, testable: r.testable ?? null, consequence: r.consequence ?? null, covers: r.covers ?? null })),
  };
  return "sha256:" + createHash("sha256").update(JSON.stringify(stable(content))).digest("hex");
}

export function validateAcceptance({ mandate, law, acceptance, task = "acceptance", decisionCardValid = () => true, evidenceExists = () => true, now = today }) {
  const errors = [];
  const m = (...xs) => errors.push(`${task}: ${xs.join(" ")}`);
  if (!mandate) { m("缺少 owner mandate"); return errors; }
  if (mandate.status !== "active") m(`mandate 状态不是 active：${mandate.status}`);
  if (mandate.expiresAt && String(now) > String(mandate.expiresAt)) m(`mandate 已过期：${mandate.expiresAt}`);
  if (!acceptance || typeof acceptance !== "object") { m("acceptance 缺失"); return errors; }
  if (String(acceptance.basis ?? "") !== String(mandate.id)) m(`basis 不匹配 mandate：${acceptance.basis || "(空)"}`);
  const expectedApprover = `${mandate.owner}（所有者）`;
  const approvedBy = String(acceptance.approvedBy ?? "");
  if (approvedBy !== expectedApprover) m(`approvedBy 必须严格等于 ${expectedApprover}`);
  const lawId = String(law.id ?? "");
  if (!(mandate.scope?.laws ?? []).map(String).includes(lawId)) m(`法案不在授权范围：${lawId}`);
  const pilot = (mandate.pilot ?? []).find((x) => String(x.law) === lawId);
  if (!pilot) m(`法案不在试点风险表：${lawId}`);
  else if (String(pilot.risk) !== String(acceptance.risk)) m(`风险等级不匹配：acceptance=${acceptance.risk}，mandate=${pilot.risk}`);
  if (String(acceptance.acceptedAt ?? "") < String(mandate.issuedAt ?? "")) m("acceptedAt 早于 mandate 签发日");
  if (String(acceptance.acceptedAt ?? "") > String(mandate.expiresAt ?? "")) m("acceptedAt 晚于 mandate 到期日");
  if (String(acceptance.acceptedAt ?? "") > String(now)) m("acceptedAt 不能是未来日期");
  if (!law.effectiveAt && !LEGACY_IDS.has(lawId)) m("acceptance 法缺 effectiveAt（非 legacy）");
  if (!law.reviewDue) m("acceptance 法缺 reviewDue");
  else if (String(law.reviewDue) <= String(acceptance.acceptedAt ?? "")) m("reviewDue 不晚于 acceptedAt");
  if (Number(acceptance.lawRevision) !== Number(law.revision)) m(`lawRevision 不匹配：acceptance=${acceptance.lawRevision}，law=${law.revision}`);
  if (String(acceptance.contentFingerprint ?? "") !== lawContentFingerprint(law)) m("contentFingerprint 不匹配当前法条内容");
  if (Number(acceptance.unresolvedCritical ?? 0) !== 0) m("unresolvedCritical 必须为 0");
  const reviews = Array.isArray(acceptance.reviews) ? acceptance.reviews : [];
  const minReviews = Number(mandate.review?.minIndependentReviews ?? 2);
  if (reviews.length < minReviews) m(`独立复核不足 ${minReviews} 轮：${reviews.length}`);
  const roles = new Set(reviews.map((r) => String(r.role ?? "")));
  if (!roles.has("red-team")) m("缺少 red-team 复核");
  if (!roles.has("verifier")) m("缺少 verifier 复核");
  const reviewerIds = new Set(reviews.map((r) => String(r.reviewer ?? "")));
  if (reviewerIds.size < 2) m("复核者必须至少 2 个不同 reviewer（不能同一人换角色）");
  const author = String(acceptance.author ?? "");
  for (const [i, r] of reviews.entries()) {
    if (r.independent !== true) m(`review[${i}] 未声明独立`);
    if (!r.reviewer) m(`review[${i}] 缺 reviewer`);
    if (String(r.author ?? author) !== author) m(`review[${i}] author 不一致`);
    if (Number(r.reviewedRevision) !== Number(law.revision)) m(`review[${i}] reviewedRevision 不匹配：${r.reviewedRevision} vs ${law.revision}`);
    if (String(r.reviewer) === author) m(`review[${i}] 作者自审`);
    if (String(r.conclusion) === "fail") m(`review[${i}] conclusion 为 fail`);
    const ev = Array.isArray(r.evidence) ? r.evidence : [];
    if (!ev.length) m(`review[${i}] 缺 evidence`);
    for (const p of ev) if (!evidenceExists(String(p))) m(`review[${i}] evidence 文件不存在：${p}`);
    const findings = Array.isArray(r.findings) ? r.findings : [];
    for (const f of findings) {
      if (["critical", "major"].includes(String(f.severity)) && f.disposition !== "closed") m(`review[${i}] ${f.severity} finding 未关闭：${f.id ?? "?"}`);
      if (f.severity === "minor" && !["closed", "accepted-risk"].includes(String(f.disposition))) m(`review[${i}] finding 未处置：${f.id ?? "?"}`);
    }
    // conclusion=fail 不能进入 acceptance 记录；通过与否仍由“critical/major 全部关闭 + unresolvedCritical=0”判定。
  }
  const accEv = Array.isArray(acceptance.evidence) ? acceptance.evidence : [];
  if (!accEv.length) m("acceptance 缺 evidence");
  for (const p of accEv) if (!evidenceExists(String(p))) m(`acceptance evidence 文件不存在：${p}`);
  if (["R2", "R3"].includes(String(acceptance.risk))) {
    if (!acceptance.decisionCard) m("R2/R3 缺 decisionCard");
    else if (!/^governance\/decision-cards\//.test(String(acceptance.decisionCard))) m(`decisionCard 必须位于 governance/decision-cards/：${acceptance.decisionCard}`);
    else if (!decisionCardValid(String(acceptance.decisionCard), lawId, law.revision)) m(`decisionCard 不存在或缺 owner 决定：${acceptance.decisionCard}`);
  }
  if (acceptance.risk === "R3" && acceptance.ownerExplicit !== true) m("R3 需要 ownerExplicit: true（owner 明示批准）");
  return errors;
}

function loadMandate() {
  if (!existsSync(join(ROOT, MANIFEST))) { fail(`缺授权书 ${MANIFEST}`); return null; }
  try {
    const m = readYaml(MANIFEST);
    for (const e of schemas.validate("owner-mandate.schema.json", m)) fail(`schema ${e}`);
    for (const e of validateMandate(m)) fail(e);
    return m;
  } catch (e) { fail(`授权书解析失败：${e.message}`); return null; }
}

function loadLegacy() {
  // legacy 清单固定在受 gates.lock/lawIdentity 保护的门脚本内，禁止通过改 YAML 扩充豁免。
  return LEGACY_IDS;
}

function decisionCardValid(rel, lawId, lawRevision) {
  const p = join(ROOT, rel);
  if (!existsSync(p)) return false;
  const text = readFileSync(p, "utf8");
  const typeOk = /^-\s*卡片类型[：:]\s*acceptance\s*$/mu.test(text);
  const lawLine = (text.match(/^\s*-\s*适用法案[：:]\s*(.+)$/mu) || [])[1]?.trim() ?? "";
  const lawOk = lawLine === String(lawId);
  const revLine = (text.match(/^\s*-\s*适用 revision[：:]\s*(.+)$/mu) || [])[1]?.trim() ?? "";
  const revOk = revLine === String(lawRevision);
  const ownerOk = /^\s*-\s*owner 决定[：:]\s*(?:接受推荐|接受本卡|接受|批准)\s*$/mu.test(text);
  return typeOk && lawOk && revOk && ownerOk;
}

function expectedLegacyTransitionUntil(mandate) {
  const l102 = scanLaws().find((l) => String(l.id) === "L1-02");
  // 生效日 = owner 批准并公布日与 2027-01-01 较晚者；接受记录未产生前按 2027-01-01 预期。
  const acceptedAt = String(l102?.acceptance?.acceptedAt ?? "2027-01-01");
  const eff = acceptedAt > "2027-01-01" ? acceptedAt : "2027-01-01";
  const base = "2027-06-30";
  const cap = String(mandate?.expiresAt ?? "2028-06-30");
  const d = new Date(`${eff}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 180);
  const add = d.toISOString().slice(0, 10);
  const until = add > base ? add : base;
  return until > cap ? cap : until;
}

function ledgerBlocks(ledger, law) {
  const rev = (ledger?.revocations?.records ?? []).some((r) => String(r.law) === String(law.id) && Number(r.revision) === Number(law.revision));
  const issue = (ledger?.sampling?.samples ?? []).some((s) =>
    String(s.law) === String(law.id) && Number(s.revision) === Number(law.revision) && ["fail", "issue"].includes(String(s.result)));
  return { rev, issue };
}

function scanLaws() {
  const out = [];
  for (const dir of ["statutes", "corpus/statutes", "corpus/meta"]) {
    const full = join(ROOT, dir);
    if (!existsSync(full)) continue;
    for (const f of readdirSync(full).filter((x) => x.endsWith(".yaml")).sort()) {
      const d = parseYaml(readFileSync(join(full, f), "utf8"));
      out.push({ ...d, _file: `${dir}/${f}` });
    }
  }
  return out;
}

function main() {
  const mandate = loadMandate();
  const legacy = loadLegacy();
  let ledger = null;
  let legacyDoc = null;
  let legacyExpired = false;
  let legacyUntil = null;
  if (!existsSync(join(ROOT, "governance/legacy-accepted.yaml"))) fail("缺 governance/legacy-accepted.yaml");
  else {
    legacyDoc = readYaml("governance/legacy-accepted.yaml");
    const yamlLegacy = new Set(Array.isArray(legacyDoc.acceptedLegacy) ? legacyDoc.acceptedLegacy : []);
    if (yamlLegacy.size !== legacy.size || [...legacy].some((id) => !yamlLegacy.has(id))) fail("legacy-accepted.yaml 与 check-delegation LEGACY_IDS 不一致");
    const expectedUntil = expectedLegacyTransitionUntil(mandate);
    if (legacyDoc.transitionUntil !== expectedUntil) fail(`legacy transitionUntil 必须为 ${expectedUntil}（按 LF21 公式）`);
    legacyUntil = Date.parse(`${legacyDoc.transitionUntil ?? ""}T23:59:59Z`);
    legacyExpired = Number.isFinite(legacyUntil) && Date.now() > legacyUntil;
    if (String(legacyDoc.transitionUntil) > String(mandate.expiresAt)) fail("legacy transitionUntil 晚于 mandate 到期日");
    const l102 = scanLaws().find((l) => String(l.id) === "L1-02");
    const lf21 = (l102?.rules ?? []).find((r) => String(r.id) === "LF21");
    if (!lf21) fail("L1-02 缺 LF21 存量过渡条款");
    else for (const id of legacy) if (!String(lf21.statement ?? "").includes(String(id))) fail(`LF21 清单缺 ${id}`);
    ok("legacy 清单/硬编码/LF21/到期日一致；到期后逐部要求补齐");
  }
  if (!mandate) { print(); return; }
  if (!existsSync(join(ROOT, "governance/decision-cards"))) fail("缺 governance/decision-cards 目录");
  if (!existsSync(join(ROOT, "governance/owner-ledger.yaml"))) fail("缺 governance/owner-ledger.yaml（owner 手工台账）");
  else {
    ledger = readYaml("governance/owner-ledger.yaml");
    for (const e of schemas.validate("owner-ledger.schema.json", ledger)) fail(`ledger schema: ${e}`);
    if (ledger.owner !== mandate.owner) fail("owner-ledger.owner 与 mandate.owner 不一致");
    if (ledger.sampling?.mode !== "manual" || ledger.revocations?.mode !== "manual") fail("owner-ledger 必须声明 manual 抽样/撤回");
    if (Number(ledger.sampling?.ownerSampleRate) !== Number(mandate.sampling?.ownerSampleRate)) fail("sampling.ownerSampleRate 与 mandate 不一致");
    ok("owner 手工台账：declaration 治理；抽样/撤回由 owner 记录（门只验证结构）");
  }
  let checked = 0, legacySkipped = 0;
  for (const law of scanLaws()) {
    const blocks = ledgerBlocks(ledger, law);
    if (law.status === "accepted" && blocks.rev) fail(`${law.id}: 被 owner 台账撤回/否决（revision ${law.revision}）`);
    if (law.acceptance && blocks.issue) fail(`${law.id}: owner 抽样结果为 fail/issue，须重审`);
    if (!law.acceptance) {
      if (law.status === "accepted") {
        if (legacy.has(String(law.id)) && !legacyExpired) legacySkipped++;
        else if (legacy.has(String(law.id)) && legacyExpired) {
          fail(`${law.id}: legacy 过渡期已届满且无 acceptance`);
          if (!law.reviewDue) fail(`${law.id}: legacy 过渡期届满但缺 reviewDue`);
          if (!law.revision) fail(`${law.id}: legacy 过渡期届满但缺 revision`);
        } else fail(`${law.id}: accepted 但不在 legacy 基线且无 acceptance`);
      }
      continue;
    }
    for (const e of schemas.validate("acceptance-record.schema.json", law.acceptance)) fail(`schema ${e}`);
    for (const [i, r] of (law.acceptance.reviews ?? []).entries()) {
      for (const e of schemas.validate("review-record.schema.json", r)) fail(`schema ${law.id}.reviews[${i}] ${e}`);
    }
    const errors = validateAcceptance({
      mandate, law, acceptance: law.acceptance, task: law.id,
      decisionCardValid: (p, lid, rev) => decisionCardValid(p, lid, rev),
      evidenceExists: (p) => existsSync(join(ROOT, String(p))),
    });
    for (const e of errors) fail(e);
    checked++;
  }
  if (!fails.length) {
    ok(`授权书 ${mandate.id} 有效（owner=${mandate.owner}，到期=${mandate.expiresAt}）`);
    ok(`校验 ${checked} 份 acceptance；legacy 基线 ${legacySkipped} 份 grandfather；新 accepted 必须带 acceptance`);
    ok("独立复核/风险/决策卡/证据约束满足");
  }
  print();
}

function print() {
  for (const x of oks) console.log(`PASS  DELEGATION  ${x}`);
  for (const x of fails) console.log(`FAIL  DELEGATION  ${x}`);
  if (!fails.length) console.log("PASS  DELEGATION  检查通过");
  else console.log(`FAIL  DELEGATION  共 ${fails.length} 项失败`);
  process.exit(fails.length ? 1 : 0);
}

function selftest() {
  const mandate = {
    apiVersion: "chatobuild-law/v1", kind: "OwnerMandate", id: "OM-TEST",
    owner: "wenjie", issuedAt: "2026-12-15", expiresAt: "2099-12-31", status: "active",
    scope: { programs: ["test"], laws: ["LT-1"], activities: ["acceptance"] }, pilot: [{ law: "LT-1", risk: "R1" }],
    review: { minIndependentReviews: 2, roles: ["red-team", "verifier"], authorMayReview: false, requireEvidence: true, requireNoOpenCritical: true },
    acceptance: { requireOwnerOnRecord: true, aiMayApprove: false, requireBasis: true, requireReview: true, requireEvidence: true },
    reserved: ["x"], sampling: { ownerSampleRate: 0.1 }, revocation: { revocable: true },
    riskPolicy: { R0: { mode: "auto", ownerDecisionCard: false }, R1: { mode: "delegated-accept", ownerDecisionCard: false }, R2: { mode: "owner-decision-card", ownerDecisionCard: true }, R3: { mode: "owner-explicit", ownerDecisionCard: true } },
  };
  const review = (role, reviewer, extra = {}) => ({
    id: `RV-${role}-${reviewer}`, role, reviewer, author: "author-ai", independent: true,
    reviewedRevision: 1, findings: [], conclusion: "conditional", evidence: ["test/evidence.txt"], ...extra,
  });
  const lawObj = { id: "LT-1", revision: 1, reviewDue: "2027-01-01", effectiveAt: "2027-01-01" };
  const base = {
    basis: "OM-TEST", approvedBy: "wenjie（所有者）", acceptedAt: "2026-12-15", contentFingerprint: lawContentFingerprint(lawObj),
    risk: "R1", author: "author-ai", reviews: [review("red-team", "rev-red"), review("verifier", "rev-ver")],
    evidence: ["test/evidence.txt"], unresolvedCritical: 0, lawRevision: 1,
  };
  const cases = [
    ["valid", base, mandate, 0],
    ["missing-review", { ...base, reviews: [base.reviews[0]] }, mandate, 1],
    ["author-self-review", { ...base, reviews: [review("red-team", "author-ai"), base.reviews[1]] }, mandate, 1],
    ["same-reviewer", { ...base, reviews: [review("red-team", "rev-same"), review("verifier", "rev-same")] }, mandate, 1],
    ["ai-approver", { ...base, approvedBy: "AI assistant" }, mandate, 1],
    ["ai-suffix", { ...base, approvedBy: "wenjieAI" }, mandate, 1],
    ["open-critical", { ...base, reviews: [review("red-team", "rev-red", { findings: [{ id: "F1", severity: "critical", text: "x", disposition: "open" }] }), base.reviews[1]] }, mandate, 1],
    ["expired-mandate", base, { ...mandate, expiresAt: "2020-01-01" }, 1],
    ["r2-no-card", { ...base, risk: "R2" }, { ...mandate, pilot: [{ law: "LT-1", risk: "R2" }] }, 1],
    ["r3-no-explicit", { ...base, risk: "R3" }, { ...mandate, pilot: [{ law: "LT-1", risk: "R3" }] }, 1],
    ["r2-bad-card", { ...base, risk: "R2", decisionCard: "governance/decision-cards/README.md" }, { ...mandate, pilot: [{ law: "LT-1", risk: "R2" }] }, 1, { decisionCardValid: () => false }],
    ["review-conclusion-fail", { ...base, reviews: [{ ...base.reviews[0], conclusion: "fail" }, base.reviews[1]] }, mandate, 1],
    ["major-accepted-risk", { ...base, reviews: [review("red-team", "rev-red", { findings: [{ id: "F1", severity: "major", text: "x", disposition: "accepted-risk" }] }), base.reviews[1]] }, mandate, 1],
    ["evidence-missing", base, mandate, 1, { evidenceExists: () => false }],
  ];
  let bad = 0;
  for (const [name, acceptance, mnd, expectFail, opts = {}] of cases) {
    const errs = validateAcceptance({ mandate: mnd, law: lawObj, acceptance, task: name, now: "2026-12-15", ...opts });
    const failed = errs.length > 0;
    if (failed !== Boolean(expectFail)) { bad++; console.log(`FAIL  DELEGATION-SELFTEST  ${name}：期望${expectFail ? "FAIL" : "PASS"}，实际${failed ? "FAIL" : "PASS"}（${errs.join("；")}）`); }
    else console.log(`PASS  DELEGATION-SELFTEST  ${name}`);
  }
  console.log(`授权门负向自测：${cases.length - bad}/${cases.length} 符合预期`);
  process.exit(bad ? 1 : 0);
}

if (ARGS.includes("--self-test")) selftest();
else main();
