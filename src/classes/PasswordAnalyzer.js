/**
 * PasswordAnalyzer Class
 * ======================
 * OBJECT-ORIENTED PROGRAMMING PARADIGM
 * 
 * Demonstrates OOP through:
 * - Encapsulation: Internal state (#results) hidden from outside
 * - Methods: Public interface for analysis and data retrieval
 * - Constructor: Initialization with dependencies
 * - Composition: Uses functional utilities internally
 */

import {
  calculateEntropy,
  checkLength,
  checkUppercase,
  checkLowercase,
  checkNumbers,
  checkSpecialChars,
  checkRepeatedChars,
  checkSequentialChars,
  checkCommonPassword,
  calculatePasswordScore,
  classifyPasswordStrength,
  estimateCrackTime,
  generateRecommendations
} from '../utils/passwordUtils.js';
import RiskAssessment from './RiskAssessment.js';
import commonPasswords from '../data/commonPasswords.js';

class PasswordAnalyzer {
  // Private fields (encapsulation)
  #results;
  #password;
  #isAnalyzed;

  constructor() {
    this.#results = null;
    this.#password = '';
    this.#isAnalyzed = false;
  }

  /**
   * Analyze a password and store results internally
   * This method orchestrates the analysis workflow (procedural within OOP)
   * @param {string} password - The password to analyze
   * @returns {object} Complete analysis result
   */
  analyze(password) {
    // Store reference temporarily for analysis (never persisted)
    this.#password = password || '';
    this.#isAnalyzed = false;

    // Handle empty input
    if (!this.#password) {
      this.#results = {
        score: 0,
        strength: 'Very Weak',
        entropy: 0,
        crackTime: estimateCrackTime(0),
        checks: [],
        recommendations: ['Please enter a password to analyze.'],
        timestamp: new Date().toISOString()
      };
      this.#isAnalyzed = true;
      this.#password = ''; // Clear immediately
      return { ...this.#results };
    }

    // Run all checks (using functional utility functions)
    const checks = [
      checkLength(this.#password),
      checkUppercase(this.#password),
      checkLowercase(this.#password),
      checkNumbers(this.#password),
      checkSpecialChars(this.#password),
      checkRepeatedChars(this.#password),
      checkSequentialChars(this.#password),
      checkCommonPassword(this.#password, commonPasswords)
    ];

    // Calculate score and classification
    const score = calculatePasswordScore(checks);
    const strength = classifyPasswordStrength(score);
    const entropy = calculateEntropy(this.#password);
    const isCommon = checks.some(c => c.name === 'Common Password Check' && !c.passed);
    // Dictionary attacks ignore brute-force keyspace: a known password falls instantly
    const crackTime = isCommon
      ? {
          time: 'Instant',
          description: 'Found in common-password lists - cracked immediately by a dictionary attack.',
          assumptions: 'Dictionary attack: common passwords are tried first, before any brute force.'
        }
      : estimateCrackTime(entropy);
    const recommendations = generateRecommendations(checks, score);

    // Composition: delegate level/colour semantics to a RiskAssessment object
    const assessment = new RiskAssessment(
      'password', score, checks.filter(c => !c.passed).map(c => c.name)
    ).getSummary();

    // Store results (encapsulation)
    this.#results = {
      assessment,
      score,
      strength,
      entropy,
      crackTime,
      checks,
      recommendations,
      timestamp: new Date().toISOString()
    };

    this.#isAnalyzed = true;
    // SECURITY: Clear password from memory after analysis
    this.#password = '';

    // Return a copy (immutability principle)
    return { ...this.#results };
  }

  /** Get the strength label */
  getStrengthLabel() {
    return this.#isAnalyzed ? this.#results.strength : null;
  }

  /** Get the numeric score (0-100) */
  getScore() {
    return this.#isAnalyzed ? this.#results.score : null;
  }

  /** Get recommendations array */
  getRecommendations() {
    return this.#isAnalyzed ? [...this.#results.recommendations] : [];
  }

  /** Get detailed check results */
  getDetailedResults() {
    return this.#isAnalyzed ? { ...this.#results } : null;
  }

  /** Get entropy value */
  getEntropy() {
    return this.#isAnalyzed ? this.#results.entropy : null;
  }

  /** Get crack time estimate */
  getCrackTime() {
    return this.#isAnalyzed ? { ...this.#results.crackTime } : null;
  }

  /** Reset the analyzer state */
  reset() {
    this.#results = null;
    this.#password = '';
    this.#isAnalyzed = false;
  }
}

export default PasswordAnalyzer;

