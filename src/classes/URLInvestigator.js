/**
 * URLInvestigator Class
 * =====================
 * OBJECT-ORIENTED PROGRAMMING PARADIGM
 * 
 * Demonstrates OOP through:
 * - Encapsulation: Private fields for investigation results
 * - Constructor: Accepts declarative rule configuration
 * - Methods: Public API for investigation and data retrieval
 * - Composition: Uses functional utilities and declarative rules
 */

import {
  parseURL,
  extractURLFeatures,
  evaluateURLRules,
  calculateURLRiskScore,
  classifyURLRisk,
  generateURLRecommendations
} from '../utils/urlUtils.js';
import RiskAssessment from './RiskAssessment.js';

class URLInvestigator {
  // Private fields (encapsulation)
  #rules;
  #results;
  #isInvestigated;

  /**
   * @param {Array} rules - Declarative array of URL threat detection rules
   */
  constructor(rules) {
    this.#rules = rules || [];
    this.#results = null;
    this.#isInvestigated = false;
  }

  /**
   * Investigate a URL and store results internally
   * @param {string} urlString - The URL to investigate
   * @returns {object} Complete investigation result
   */
  investigate(urlString) {
    this.#isInvestigated = false;

    // Handle empty input
    if (!urlString || typeof urlString !== 'string' || urlString.trim() === '') {
      this.#results = {
        url: '',
        score: 0,
        riskLevel: 'Low Risk',
        parsedURL: null,
        features: null,
        evaluatedRules: [],
        triggeredRules: [],
        recommendations: ['Please enter a URL to investigate.'],
        isValid: false,
        timestamp: new Date().toISOString()
      };
      this.#isInvestigated = true;
      return { ...this.#results };
    }

    // Step 1: Parse the URL
    const parsedURL = parseURL(urlString.trim());
    
    if (!parsedURL) {
      this.#results = {
        url: urlString,
        score: 0,
        riskLevel: 'Low Risk',
        parsedURL: null,
        features: null,
        evaluatedRules: [],
        triggeredRules: [],
        recommendations: ['The input is not a valid web address. Enter a URL such as https://example.com/path (http, https or ftp, with a dotted domain name or IP address).'],
        isValid: false,
        timestamp: new Date().toISOString()
      };
      this.#isInvestigated = true;
      return { ...this.#results };
    }

    // Step 2: Extract features
    const features = extractURLFeatures(parsedURL);

    // Step 3: Evaluate rules against features (declarative rule evaluation)
    const evaluatedRules = evaluateURLRules(features, this.#rules);

    // Step 4: Calculate risk score
    const score = calculateURLRiskScore(evaluatedRules);

    // Step 5: Classify risk level
    const riskLevel = classifyURLRisk(score);

    // Step 6: Generate recommendations
    const recommendations = generateURLRecommendations(evaluatedRules);

    // Step 7: Filter triggered rules
    const triggeredRules = evaluatedRules.filter(r => r.triggered);

    // Composition: delegate level/colour semantics to a RiskAssessment object
    const assessment = new RiskAssessment(
      'url', score, evaluatedRules.filter(r => r.triggered).map(r => r.name)
    ).getSummary();

    // Store results (encapsulation)
    this.#results = {
      assessment,
      url: urlString,
      score,
      riskLevel,
      parsedURL,
      features,
      evaluatedRules,
      triggeredRules,
      recommendations,
      isValid: true,
      timestamp: new Date().toISOString()
    };

    this.#isInvestigated = true;
    return { ...this.#results };
  }

  /** Get the risk level label */
  getRiskLevel() {
    return this.#isInvestigated ? this.#results.riskLevel : null;
  }

  /** Get the numeric risk score (0-100) */
  getScore() {
    return this.#isInvestigated ? this.#results.score : null;
  }

  /** Get triggered rules only */
  getTriggeredRules() {
    return this.#isInvestigated
      ? [...this.#results.triggeredRules]
      : [];
  }

  /** Get recommendations */
  getRecommendations() {
    return this.#isInvestigated
      ? [...this.#results.recommendations]
      : [];
  }

  /** Get complete investigation results */
  getDetailedResults() {
    return this.#isInvestigated ? { ...this.#results } : null;
  }

  /** Get parsed URL components */
  getParsedURL() {
    return this.#isInvestigated ? this.#results.parsedURL : null;
  }

  /** Reset the investigator state */
  reset() {
    this.#results = null;
    this.#isInvestigated = false;
  }
}

export default URLInvestigator;

