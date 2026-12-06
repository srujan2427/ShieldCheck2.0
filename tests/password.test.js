import test from 'node:test';
import assert from 'node:assert/strict';
import PasswordAnalyzer from '../src/classes/PasswordAnalyzer.js';
import {
  calculateEntropy, checkRepeatedChars, checkSequentialChars, estimateCrackTime,
  generatePassphrase, calculatePassphraseEntropy, secureRandomInt, sanitizeChecksForStorage
} from '../src/utils/passwordUtils.js';
import wordList from '../src/data/wordList.js';

const analyze = (pw) => new PasswordAnalyzer().analyze(pw);

test('empty password -> score 0, Very Weak, no crash', () => {
  const r = analyze('');
  assert.equal(r.score, 0);
  assert.equal(r.strength, 'Very Weak');
});

test('undefined / null input is handled', () => {
  assert.equal(analyze(undefined).score, 0);
  assert.equal(analyze(null).score, 0);
});

test('common password "password" is Very Weak and cracks instantly', () => {
  const r = analyze('password');
  assert.equal(r.strength, 'Very Weak');
  assert.equal(r.crackTime.time, 'Instant');
  assert.equal(r.checks.find(c => c.name === 'Common Password Check').passed, false);
});

test('"Password1!" (common word with substitutions) is flagged common', () => {
  const r = analyze('Password1!');
  assert.equal(r.checks.find(c => c.name === 'Common Password Check').passed, false);
  assert.ok(['Very Weak', 'Weak'].includes(r.strength));
});

test('"123456" is Very Weak', () => assert.equal(analyze('123456').strength, 'Very Weak'));

test('"qwerty123" flags sequential patterns', () => {
  const r = analyze('qwerty123');
  assert.equal(r.checks.find(c => c.name === 'Sequential Patterns').passed, false);
});

test('"aaaaaa" flags repeated characters', () => {
  const r = analyze('aaaaaa');
  assert.equal(r.checks.find(c => c.name === 'Repeated Characters').passed, false);
});

test('strong random password is Strong or Very Strong', () => {
  const r = analyze('k9#Vr!2mXq@7Lz$Pw4');
  assert.ok(['Strong', 'Very Strong'].includes(r.strength), r.strength);
  assert.ok(r.score >= 56);
  assert.ok(r.entropy > 100);
});

test('score is always within 0..100', () => {
  for (const pw of ['a', 'aaaaaaaaaaaaaaaaaaaa', 'Zx9!Zx9!Zx9!Zx9!Zx9!', '!!!!!!!!', 'abcabcabc']) {
    const { score } = analyze(pw);
    assert.ok(score >= 0 && score <= 100, `${pw} -> ${score}`);
  }
});

test('entropy = length x log2(charset)', () => {
  assert.equal(calculateEntropy('abcd'), 18.8); // 4 x log2(26)
  assert.equal(calculateEntropy(''), 0);
});

test('crack time grows with entropy and states assumptions', () => {
  assert.equal(estimateCrackTime(0).time, 'Instant');
  assert.equal(estimateCrackTime(300).time, 'Millions of years+');
  assert.match(estimateCrackTime(60).assumptions, /10 billion/);
});

test('ENCAPSULATION: analyzer exposes no password and private fields are hidden', () => {
  const a = new PasswordAnalyzer();
  const out = a.analyze('S3cret!Value#99');
  assert.equal(a.password, undefined);
  assert.equal(a['#password'], undefined);
  assert.ok(!JSON.stringify(out).includes('S3cret'), 'result must not contain the password');
  assert.equal(a.getScore(), out.score);
  a.reset();
  assert.equal(a.getScore(), null);
});

test('IMMUTABILITY: mutating a returned copy does not alter analyzer state', () => {
  const a = new PasswordAnalyzer();
  a.analyze('Hello-World-2024!');
  const recs = a.getRecommendations();
  recs.push('tampered');
  assert.ok(!a.getRecommendations().includes('tampered'));
});

test('PRIVACY: storage-safe checks never contain password fragments', () => {
  const pw = 'zzzXqwertyQ';
  const r = analyze(pw);
  const safe = JSON.stringify(sanitizeChecksForStorage(r.checks)).toLowerCase();
  assert.ok(!safe.includes('zzz'));
  assert.ok(!safe.includes('qwe'));
  // ...whereas the on-screen detail does explain the exact weakness
  assert.match(checkRepeatedChars(pw).detail, /zzz/);
  assert.match(checkSequentialChars(pw).detail, /qwe/);
});

test('passphrase generator: count, separator, word-list membership', () => {
  const p = generatePassphrase(6);
  const parts = p.split('-');
  assert.equal(parts.length, 6);
  assert.ok(parts.every(w => wordList.includes(w)));
});

test('passphrase generator is deterministic with an injected random source (pure core)', () => {
  assert.equal(generatePassphrase(3, ['a', 'b', 'c'], () => 1), 'b-b-b');
});

test('word list has no duplicates; entropy math is correct', () => {
  assert.equal(new Set(wordList).size, wordList.length);
  assert.equal(calculatePassphraseEntropy(4, 256), 32);
});

test('secureRandomInt stays in range and rejects bad input', () => {
  for (let i = 0; i < 500; i++) { const n = secureRandomInt(7); assert.ok(n >= 0 && n < 7); }
  assert.throws(() => secureRandomInt(0));
});

test('OOP composition: password result carries a RiskAssessment that matches the strength', () => {
  for (const pw of ['password', 'Summer2024!', 'k9#Vr!2mXq@7Lz$Pw4']) {
    const r = analyze(pw);
    assert.equal(r.assessment.level, r.strength);
  }
});
