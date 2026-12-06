import test from 'node:test';
import assert from 'node:assert/strict';
import URLInvestigator from '../src/classes/URLInvestigator.js';
import urlRules from '../src/data/urlRules.js';
import { parseURL, splitHostname, calculateURLRiskScore, classifyURLRisk } from '../src/utils/urlUtils.js';

const inv = (u) => new URLInvestigator(urlRules).investigate(u);
const ids = (r) => r.triggeredRules.map(x => x.id);

test('safe-looking URLs score Low Risk', () => {
  for (const u of ['https://www.google.com', 'https://github.com/anthropics', 'https://www.bbc.co.uk/news', 'example.com']) {
    const r = inv(u);
    assert.equal(r.isValid, true, u);
    assert.equal(r.riskLevel, 'Low Risk', `${u}: ${ids(r)}`);
  }
});

test('schemeless URL is NOT flagged as insecure HTTP', () => {
  assert.ok(!ids(inv('example.com')).includes('HTTP_PROTOCOL'));
  assert.ok(ids(inv('http://example.com')).includes('HTTP_PROTOCOL'));
});

test('IP-address URL is detected', () => {
  assert.ok(ids(inv('http://192.168.1.1/login')).includes('IP_ADDRESS_URL'));
});

test('misleading subdomain is detected, legitimate subdomain is not', () => {
  assert.ok(ids(inv('https://paypal.com.secure-check.xyz/login')).includes('MISLEADING_SUBDOMAIN'));
  assert.ok(!ids(inv('https://accounts.google.com')).includes('MISLEADING_SUBDOMAIN'));
  assert.ok(!ids(inv('https://mail.google.co.uk')).includes('MISLEADING_SUBDOMAIN'));
});

test('URL shortener detected', () => assert.ok(ids(inv('https://bit.ly/3abcXYZ')).includes('URL_SHORTENER')));

test('@ trick detected via user-info, not via e-mail in query string', () => {
  assert.ok(ids(inv('https://google.com@evil.example.com/')).includes('AT_SYMBOL'));
  assert.ok(!ids(inv('https://example.com/?mail=a@b.com')).includes('AT_SYMBOL'));
});

test('encoded characters, long URL, punycode, port, double extension', () => {
  assert.ok(ids(inv('https://example.com/%61%62%63%64')).includes('ENCODED_CHARACTERS'));
  assert.ok(ids(inv('https://example.com/' + 'a'.repeat(80))).includes('LONG_URL'));
  assert.ok(ids(inv('https://xn--pypal-4ve.com')).includes('PUNYCODE_DOMAIN'));
  assert.ok(ids(inv('https://example.com:8081/')).includes('PORT_NUMBER'));
  assert.ok(ids(inv('https://example.com/invoice.pdf.exe')).includes('DOUBLE_EXTENSION'));
  assert.ok(!ids(inv('https://example.com/archive.tar.gz')).includes('DOUBLE_EXTENSION'));
});

test('obvious phishing URL is High Risk with multiple explained rules', () => {
  const r = inv('http://paypal.com.secure-login.verify-account.xyz/signin?user=a@b');
  assert.equal(r.riskLevel, 'High Risk');
  assert.ok(r.triggeredRules.length >= 4);
  assert.ok(r.triggeredRules.every(x => x.description.length > 20), 'every rule is explained');
  assert.ok(r.score <= 100);
});

test('dangerous schemes and malformed input are rejected, not crashed on', () => {
  for (const u of ['', '   ', 'not a url', 'hello', 'javascript:alert(1)', 'file:///etc/passwd', 'http://', 'a'.repeat(3000)]) {
    const r = inv(u);
    assert.equal(r.isValid, false, JSON.stringify(u.slice(0, 20)));
    assert.equal(r.score, 0);
  }
  assert.equal(inv(undefined).isValid, false);
  assert.equal(inv(42).isValid, false);
});

test('data: URI is flagged', () => assert.ok(ids(inv('data:text/html;base64,PHNjcmlwdD4=')).includes('DATA_URI')));

test('splitHostname understands two-label suffixes', () => {
  assert.deepEqual(
    (({ domain, tld, subdomainCount }) => ({ domain, tld, subdomainCount }))(splitHostname('www.bbc.co.uk')),
    { domain: 'bbc', tld: '.co.uk', subdomainCount: 1 }
  );
});

test('score is capped at 100 and classification thresholds hold', () => {
  assert.equal(calculateURLRiskScore([{ triggered: true, weight: 90 }, { triggered: true, weight: 90 }]), 100);
  assert.equal(classifyURLRisk(20), 'Low Risk');
  assert.equal(classifyURLRisk(21), 'Medium Risk');
  assert.equal(classifyURLRisk(50), 'Medium Risk');
  assert.equal(classifyURLRisk(51), 'High Risk');
});

test('DECLARATIVE: a new rule added as data is evaluated without engine changes', () => {
  const extra = [...urlRules, {
    id: 'TEST_RULE', name: 'Test', description: 'always on', weight: 7, category: 'structure', check: () => true
  }];
  const r = new URLInvestigator(extra).investigate('https://example.com');
  assert.ok(r.triggeredRules.some(x => x.id === 'TEST_RULE'));
  assert.equal(r.score, 7);
});

test('rule data is well-formed (unique ids, weights 1-20)', () => {
  assert.equal(new Set(urlRules.map(r => r.id)).size, urlRules.length);
  assert.ok(urlRules.every(r => r.weight >= 1 && r.weight <= 20 && typeof r.check === 'function'));
});

test('analysis is purely local: investigating never calls fetch', () => {
  const original = globalThis.fetch;
  let called = false;
  globalThis.fetch = () => { called = true; };
  inv('https://evil.example.xyz/login');
  globalThis.fetch = original;
  assert.equal(called, false);
});

test('parseURL does not mutate / is deterministic', () => {
  assert.deepEqual(parseURL('https://a.example.com/x'), parseURL('https://a.example.com/x'));
});

test('OOP composition: RiskAssessment agrees with the classification functions', async () => {
  const { default: RiskAssessment } = await import('../src/classes/RiskAssessment.js');
  for (const u of ['https://www.google.com', 'http://192.168.1.1/login/verify-account', 'http://paypal.com.secure-login.verify-account.xyz/signin']) {
    const r = inv(u);
    assert.equal(r.assessment.level, r.riskLevel);
  }
  const ra = new RiskAssessment('password', 150, ['x']);
  assert.equal(ra.getScore(), 100);
  assert.equal(ra.getLevel(), 'Very Strong');
  ra.getFactors().push('y');
  assert.equal(ra.getFactors().length, 1);
});
