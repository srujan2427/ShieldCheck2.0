/**
 * Password Utility Functions
 * ==========================
 * FUNCTIONAL PROGRAMMING PARADIGM
 * 
 * Every function in this module is a PURE FUNCTION, with one documented
 * exception: `secureRandomInt` (cryptographic randomness is inherently impure
 * and is isolated and injected into `generatePassphrase` as a parameter).
 * - No side effects
 * - Same input always produces same output
 * - No mutation of external state
 * - Functions can be composed and tested independently
 * 
 * This demonstrates the functional programming paradigm through:
 * - Pure function composition
 * - Immutability (no data mutation)
 * - Higher-order functions
 * - Declarative data transformations
 */

import defaultWordList from '../data/wordList.js';

// ═══════════════════════════════════════════════════════════════════════════
// PURE FUNCTION: Calculate the character set size based on character types
// ═══════════════════════════════════════════════════════════════════════════
export const calculateCharsetSize = (password) => {
  let size = 0;
  if (/[a-z]/.test(password)) size += 26;
  if (/[A-Z]/.test(password)) size += 26;
  if (/[0-9]/.test(password)) size += 10;
  if (/[^a-zA-Z0-9]/.test(password)) size += 33;
  return size;
};

// ═══════════════════════════════════════════════════════════════════════════
// PURE FUNCTION: Calculate password entropy in bits
// Formula: E = L × log2(R) where L = length, R = charset size
// ═══════════════════════════════════════════════════════════════════════════
export const calculateEntropy = (password) => {
  if (!password || password.length === 0) return 0;
  const charsetSize = calculateCharsetSize(password);
  if (charsetSize === 0) return 0;
  return Math.round(password.length * Math.log2(charsetSize) * 100) / 100;
};

// ═══════════════════════════════════════════════════════════════════════════
// PURE FUNCTION: Check password length
// ═══════════════════════════════════════════════════════════════════════════
export const checkLength = (password) => {
  const len = password.length;
  let score = 0;
  let detail = '';

  if (len === 0) {
    score = 0; detail = 'No password entered';
  } else if (len < 6) {
    score = 5; detail = `Very short (${len} chars). Minimum 12 characters recommended.`;
  } else if (len < 8) {
    score = 10; detail = `Short (${len} chars). Minimum 12 characters recommended.`;
  } else if (len < 12) {
    score = 15; detail = `Moderate length (${len} chars). Consider 12+ characters.`;
  } else if (len < 16) {
    score = 20; detail = `Good length (${len} chars).`;
  } else {
    score = 25; detail = `Excellent length (${len} chars).`;
  }

  return { name: 'Length', passed: len >= 8, score, detail, value: len };
};

// ═══════════════════════════════════════════════════════════════════════════
// PURE FUNCTIONS: Character type checks
// ═══════════════════════════════════════════════════════════════════════════
export const checkUppercase = (password) => {
  const has = /[A-Z]/.test(password);
  const count = (password.match(/[A-Z]/g) || []).length;
  return {
    name: 'Uppercase Letters',
    passed: has,
    score: has ? (count >= 2 ? 10 : 5) : 0,
    detail: has ? `Contains ${count} uppercase letter(s).` : 'No uppercase letters found. Add A-Z for complexity.'
  };
};

export const checkLowercase = (password) => {
  const has = /[a-z]/.test(password);
  const count = (password.match(/[a-z]/g) || []).length;
  return {
    name: 'Lowercase Letters',
    passed: has,
    score: has ? 5 : 0,
    detail: has ? `Contains ${count} lowercase letter(s).` : 'No lowercase letters found.'
  };
};

export const checkNumbers = (password) => {
  const has = /[0-9]/.test(password);
  const count = (password.match(/[0-9]/g) || []).length;
  return {
    name: 'Numeric Digits',
    passed: has,
    score: has ? (count >= 2 ? 10 : 5) : 0,
    detail: has ? `Contains ${count} digit(s).` : 'No numbers found. Add digits for complexity.'
  };
};

export const checkSpecialChars = (password) => {
  const has = /[^a-zA-Z0-9]/.test(password);
  const count = (password.match(/[^a-zA-Z0-9]/g) || []).length;
  return {
    name: 'Special Characters',
    passed: has,
    score: has ? (count >= 2 ? 15 : 10) : 0,
    detail: has ? `Contains ${count} special character(s).` : 'No special characters. Add !@#$%^&* for more security.'
  };
};

// ═══════════════════════════════════════════════════════════════════════════
// PURE FUNCTION: Detect repeated characters (3+ in a row)
// ═══════════════════════════════════════════════════════════════════════════
export const checkRepeatedChars = (password) => {
  const repeats = password.match(/(.)\1{2,}/g) || [];
  const hasRepeats = repeats.length > 0;
  return {
    name: 'Repeated Characters',
    passed: !hasRepeats,
    score: hasRepeats ? -15 : 5,
    detail: hasRepeats
      ? `Found repeated sequences: "${repeats.join('", "')}". Avoid repeating characters.`
      : 'No excessive character repetition detected.',
    // Storage-safe text: never contains fragments of the password itself
    safeDetail: hasRepeats
      ? `${repeats.length} run(s) of 3+ identical characters detected. Avoid repeating characters.`
      : 'No excessive character repetition detected.'
  };
};

// ═══════════════════════════════════════════════════════════════════════════
// PURE FUNCTION: Detect sequential/predictable patterns
// ═══════════════════════════════════════════════════════════════════════════
export const checkSequentialChars = (password) => {
  const sequences = [
    'abcdefghijklmnopqrstuvwxyz',
    'zyxwvutsrqponmlkjihgfedcba',
    '01234567890',
    '09876543210',
    'qwertyuiop',
    'asdfghjkl',
    'zxcvbnm',
    'poiuytrewq',
    'lkjhgfdsa',
    'mnbvcxz'
  ];
  
  const lower = password.toLowerCase();
  const foundSequences = [];
  
  for (const seq of sequences) {
    for (let i = 0; i <= seq.length - 3; i++) {
      const pattern = seq.substring(i, i + 3);
      if (lower.includes(pattern)) {
        foundSequences.push(pattern);
      }
    }
  }

  const uniqueSequences = [...new Set(foundSequences)];
  const hasSequences = uniqueSequences.length > 0;

  return {
    name: 'Sequential Patterns',
    passed: !hasSequences,
    score: hasSequences ? -(uniqueSequences.length * 5) : 5,
    detail: hasSequences
      ? `Found predictable sequences: "${uniqueSequences.slice(0, 3).join('", "')}". Avoid keyboard/alphabet patterns.`
      : 'No predictable sequential patterns detected.',
    // Storage-safe text: never contains fragments of the password itself
    safeDetail: hasSequences
      ? `${uniqueSequences.length} predictable keyboard/alphabet/number sequence(s) detected. Avoid such patterns.`
      : 'No predictable sequential patterns detected.'
  };
};

// ═══════════════════════════════════════════════════════════════════════════
// PURE FUNCTION: Check against common passwords dictionary
// ═══════════════════════════════════════════════════════════════════════════
export const checkCommonPassword = (password, commonList) => {
  const lower = password.toLowerCase().trim();
  const isCommon = commonList.some(common => 
    lower === common.toLowerCase() || 
    lower.replace(/[!@#$%^&*0-9]/g, '') === common.toLowerCase()
  );

  return {
    name: 'Common Password Check',
    passed: !isCommon,
    score: isCommon ? -30 : 10,
    detail: isCommon
      ? 'This password appears in common password databases. It could be cracked almost instantly.'
      : 'Password does not match known common passwords.'
  };
};

// ═══════════════════════════════════════════════════════════════════════════
// PURE FUNCTION: Calculate overall password score from individual checks
// Uses functional composition - combines results without mutating them
// ═══════════════════════════════════════════════════════════════════════════
export const calculatePasswordScore = (checks) => {
  const rawScore = checks.reduce((total, check) => total + check.score, 0);
  return Math.max(0, Math.min(100, rawScore));
};

// ═══════════════════════════════════════════════════════════════════════════
// PURE FUNCTION: Classify password strength based on score
// ═══════════════════════════════════════════════════════════════════════════
export const classifyPasswordStrength = (score) => {
  if (score <= 15) return 'Very Weak';
  if (score <= 35) return 'Weak';
  if (score <= 55) return 'Moderate';
  if (score <= 75) return 'Strong';
  return 'Very Strong';
};

// ═══════════════════════════════════════════════════════════════════════════
// PURE FUNCTION: Estimate crack time based on entropy
// Assumptions documented:
// - Assumes offline attack at 10 billion guesses/second (modern GPU cluster)
// - Assumes brute-force attack on the full keyspace
// - Does not account for dictionary attacks or pattern-based attacks
// - Real-world cracking may be faster for patterned passwords
// ═══════════════════════════════════════════════════════════════════════════
export const estimateCrackTime = (entropy) => {
  if (entropy <= 0) return { time: 'Instant', description: 'No entropy – crackable immediately.', assumptions: 'N/A' };

  // 10 billion guesses per second (high-end GPU cluster)
  const guessesPerSecond = 1e10;
  const totalCombinations = Math.pow(2, entropy);
  // Average case: attacker finds it in half the keyspace
  const seconds = totalCombinations / (2 * guessesPerSecond);

  const assumptions = 'Assuming offline brute-force attack at 10 billion guesses/second (modern GPU cluster). Actual time depends on attack method, hardware, and password patterns.';

  if (seconds < 0.001) return { time: 'Instant', description: 'Could be cracked in under a millisecond.', assumptions };
  if (seconds < 1) return { time: 'Less than 1 second', description: 'Could be cracked in under a second.', assumptions };
  if (seconds < 60) return { time: `${Math.round(seconds)} seconds`, description: 'Could be cracked in seconds.', assumptions };
  if (seconds < 3600) return { time: `${Math.round(seconds / 60)} minutes`, description: 'Could be cracked in minutes.', assumptions };
  if (seconds < 86400) return { time: `${Math.round(seconds / 3600)} hours`, description: 'Could be cracked in hours.', assumptions };
  if (seconds < 86400 * 30) return { time: `${Math.round(seconds / 86400)} days`, description: 'Would take days to crack.', assumptions };
  if (seconds < 86400 * 365) return { time: `${Math.round(seconds / (86400 * 30))} months`, description: 'Would take months to crack.', assumptions };
  if (seconds < 86400 * 365 * 100) return { time: `${Math.round(seconds / (86400 * 365))} years`, description: 'Would take years to crack.', assumptions };
  if (seconds < 86400 * 365 * 1e6) return { time: `${Math.round(seconds / (86400 * 365 * 100))} centuries`, description: 'Would take centuries to crack.', assumptions };
  return { time: 'Millions of years+', description: 'Practically uncrackable by brute force.', assumptions };
};

// ═══════════════════════════════════════════════════════════════════════════
// PURE FUNCTION: Generate recommendations based on check results
// Uses functional filtering and mapping
// ═══════════════════════════════════════════════════════════════════════════
export const generateRecommendations = (checks, score) => {
  const recommendations = [];

  const lengthCheck = checks.find(c => c.name === 'Length');
  if (lengthCheck && lengthCheck.value < 12) {
    recommendations.push('Increase password length to at least 12 characters. Length is the single most effective way to strengthen a password.');
  }

  if (!checks.find(c => c.name === 'Uppercase Letters')?.passed) {
    recommendations.push('Add uppercase letters (A-Z) to increase the character set and complexity.');
  }

  if (!checks.find(c => c.name === 'Numeric Digits')?.passed) {
    recommendations.push('Include numbers (0-9) to broaden the character set.');
  }

  if (!checks.find(c => c.name === 'Special Characters')?.passed) {
    recommendations.push('Add special characters (!@#$%^&*) for significantly more entropy.');
  }

  if (!checks.find(c => c.name === 'Repeated Characters')?.passed) {
    recommendations.push('Avoid repeating the same character multiple times in a row.');
  }

  if (!checks.find(c => c.name === 'Sequential Patterns')?.passed) {
    recommendations.push('Avoid keyboard patterns (qwerty), alphabetical sequences (abc), and numeric sequences (123).');
  }

  if (!checks.find(c => c.name === 'Common Password Check')?.passed) {
    recommendations.push('This password is in known breach databases. Choose a completely different password immediately.');
  }

  if (score < 50) {
    recommendations.push('Consider using a passphrase: combine 4-5 random unrelated words for a password that is both strong and memorable.');
  }

  if (recommendations.length === 0) {
    recommendations.push('Great password! Consider using a password manager to store it securely.');
    recommendations.push('Enable two-factor authentication (2FA) for an additional layer of security.');
  }

  return recommendations;
};

// ═══════════════════════════════════════════════════════════════════════════
// PURE FUNCTION: Produce a storage-safe copy of the check results.
// Uses `safeDetail` when present so that no fragment of the password
// (repeated runs, keyboard sequences) can ever reach LocalStorage.
// Returns NEW objects (immutability) - the input array is not modified.
// ═══════════════════════════════════════════════════════════════════════════
export const sanitizeChecksForStorage = (checks) =>
  checks.map(({ name, passed, score, detail, safeDetail }) => ({
    name,
    passed,
    score,
    detail: safeDetail ?? detail
  }));

// ═══════════════════════════════════════════════════════════════════════════
// PURE FUNCTION: Entropy (bits) of a passphrase of `wordCount` words chosen
// uniformly at random from a list of `listSize` words:  H = n x log2(N)
// ═══════════════════════════════════════════════════════════════════════════
export const calculatePassphraseEntropy = (wordCount, listSize) =>
  listSize > 1 && wordCount > 0
    ? Math.round(wordCount * Math.log2(listSize) * 100) / 100
    : 0;

// ═══════════════════════════════════════════════════════════════════════════
// SECURE RANDOMNESS (the one deliberately impure helper in this module)
// Uniform integer in [0, max) from the Web Crypto API using rejection
// sampling, which avoids the modulo bias of `random % max`.
// ═══════════════════════════════════════════════════════════════════════════
export const secureRandomInt = (max) => {
  if (!Number.isInteger(max) || max <= 0) throw new RangeError('max must be a positive integer');
  const limit = Math.floor(0x100000000 / max) * max; // largest unbiased multiple of max
  const buffer = new Uint32Array(1);
  do {
    crypto.getRandomValues(buffer);
  } while (buffer[0] >= limit);
  return buffer[0] % max;
};

// ═══════════════════════════════════════════════════════════════════════════
// Generate a random passphrase.
// The word list and the random source are injected as parameters, so the
// function is easy to test (pass a deterministic `randomInt`).
// ═══════════════════════════════════════════════════════════════════════════
export const generatePassphrase = (
  wordCount = 5,
  wordList = defaultWordList,
  randomInt = secureRandomInt
) => {
  const count = Math.max(3, Math.min(10, Math.floor(wordCount) || 5));
  return Array.from({ length: count }, () => wordList[randomInt(wordList.length)]).join('-');
};
