import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';

// Minimal in-memory LocalStorage for Node
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k)
};

const { saveScan, getScans, deleteScan, clearAllScans, getStatistics, getScanById } =
  await import('../src/utils/storageUtils.js');
const { filterScans, computeStatistics, buildTrendData } = await import('../src/utils/historyUtils.js');
const { default: SecurityReport } = await import('../src/classes/SecurityReport.js');
const { default: PasswordAnalyzer } = await import('../src/classes/PasswordAnalyzer.js');
const { default: URLInvestigator } = await import('../src/classes/URLInvestigator.js');
const { default: urlRules } = await import('../src/data/urlRules.js');

beforeEach(() => store.clear());

const savePassword = (pw) => {
  const r = new PasswordAnalyzer().analyze(pw);
  return saveScan({ type: 'password', score: r.score, result: r.strength, subject: pw, checks: r.checks,
    recommendations: r.recommendations, entropy: r.entropy, crackTime: r.crackTime.time });
};
const saveUrl = (u) => {
  const r = new URLInvestigator(urlRules).investigate(u);
  return saveScan({ type: 'url', score: r.score, result: r.riskLevel, subject: u,
    recommendations: r.recommendations, triggeredRules: r.triggeredRules, evaluatedRules: r.evaluatedRules });
};

test('PRIVACY: raw password text never reaches LocalStorage', () => {
  const secret = 'jjjTopSecretcvb!9';
  savePassword(secret);
  const raw = [...store.values()].join('|').toLowerCase();
  for (const frag of ['topsecret', 'jjj', 'cvb', secret.toLowerCase()]) {
    assert.ok(!raw.includes(frag), `found "${frag}" in storage`);
  }
});

test('save / list / delete / clear', () => {
  const a = savePassword('Abc!2345xyzQ'); const b = saveUrl('https://example.com');
  assert.equal(getScans().length, 2);
  assert.equal(getScans('url').length, 1);
  assert.equal(getScanById(b.id).type, 'url');
  deleteScan(a.id);
  assert.equal(getScans().length, 1);
  clearAllScans();
  assert.equal(getScans().length, 0);
});

test('history is capped at 100 entries', () => {
  for (let i = 0; i < 105; i++) saveUrl('https://example.com/' + i);
  assert.equal(getScans().length, 100);
});

test('corrupted storage does not crash', () => {
  store.set('shieldcheck_scan_history', '{not json');
  assert.deepEqual(getScans(), []);
  store.set('shieldcheck_scan_history', '{"a":1}');
  assert.deepEqual(getScans(), []);
});

test('statistics come only from real scans', () => {
  assert.equal(getStatistics().totalScans, 0);
  savePassword('password'); savePassword('k9#Vr!2mXq@7Lz$Pw4');
  saveUrl('http://192.168.1.1/login/verify/account'); saveUrl('https://www.google.com');
  const s = getStatistics();
  assert.equal(s.totalScans, 4);
  assert.equal(s.totalPasswordScans, 2);
  assert.equal(s.totalURLScans, 2);
  assert.equal(Object.values(s.strengthDistribution).reduce((a, b) => a + b, 0), 2);
  assert.equal(Object.values(s.riskDistribution).reduce((a, b) => a + b, 0), 2);
});

test('FUNCTIONAL: filterScans / computeStatistics do not mutate input', () => {
  savePassword('password'); saveUrl('https://bit.ly/x');
  const scans = getScans();
  const snapshot = JSON.stringify(scans);
  filterScans(scans, { type: 'url', query: 'bit.ly' });
  computeStatistics(scans); buildTrendData(scans);
  assert.equal(JSON.stringify(scans), snapshot);
  assert.equal(filterScans(scans, { type: 'url' }).length, 1);
  assert.equal(filterScans(scans, { query: 'bit.ly' }).length, 1);
  assert.equal(filterScans(scans, { level: 'Very Weak' }).length, 1);
  assert.equal(filterScans(scans, { query: 'zzz-no-match' }).length, 0);
});

test('REPORTS: password report has score, checks, recommendations, disclaimer', () => {
  const entry = savePassword('password');
  const text = new SecurityReport(entry).generate();
  for (const s of ['Password Analysis Report', '/100', 'Very Weak', 'Detailed Check Results', 'Recommendations', 'Disclaimer', 'Instant']) {
    assert.ok(text.includes(s), `missing: ${s}`);
  }
  assert.ok(!text.includes('[object Object]'));
});

test('REPORTS: URL report lists triggered + clear rules and heuristic disclaimer', () => {
  const entry = saveUrl('http://paypal.com.evil-login.xyz/verify/account');
  const rep = new SecurityReport(entry);
  const text = rep.getContent();
  assert.ok(text.includes('URL Investigation Report'));
  assert.ok(text.includes('TRIGGERED') && text.includes('CLEAR'));
  assert.ok(text.includes('does not guarantee'));
  assert.equal(rep.getMetadata().type, 'url');
});

test('REPORTS: missing / unknown data handled', () => {
  assert.match(new SecurityReport(null).generate(), /Error/);
  assert.match(new SecurityReport({ type: 'weird' }).generate(), /Unknown/);
});
