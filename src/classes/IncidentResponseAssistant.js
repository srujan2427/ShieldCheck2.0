/**
 * IncidentResponseAssistant Class
 * ===============================
 * OBJECT-ORIENTED PROGRAMMING PARADIGM
 *
 * Orchestrates the incident workflow:
 *   collect -> validate -> analyse -> evaluate risk -> generate actions -> render
 *
 *  - Encapsulation: the knowledge base, URL investigator and last assessment
 *    are private fields.
 *  - Constructor injection: the declarative knowledge base and (optionally) the
 *    existing URLInvestigator are passed in, so nothing is hard-coded and tests
 *    can substitute their own.
 *  - Composition: it USES the existing URLInvestigator to check a website the
 *    user typed (text analysis only; the URL is never fetched) and returns an
 *    immutable IncidentAssessment. Decision logic stays in pure functions.
 */

import IncidentAssessment from './IncidentAssessment.js';
import {
  getQuestionsForScenario,
  getVisibleQuestions,
  validateAnswers,
  buildIncidentResult
} from '../utils/incidentUtils.js';

class IncidentResponseAssistant {
  #kb;
  #urlInvestigator;
  #lastAssessment;

  /**
   * @param {object} knowledge  declarative knowledge base (see data/incidentKnowledge.js)
   * @param {object|null} urlInvestigator  an existing URLInvestigator instance, or null
   */
  constructor(knowledge, urlInvestigator = null) {
    if (!knowledge || !Array.isArray(knowledge.scenarios)) {
      throw new TypeError('IncidentResponseAssistant requires a knowledge base with scenarios.');
    }
    this.#kb = knowledge;
    this.#urlInvestigator = urlInvestigator;
    this.#lastAssessment = null;
  }

  /** Category cards for the first step of the form. */
  getScenarios() {
    return this.#kb.scenarios.map(({ id, label, icon, summary, providerLabel }) => ({ id, label, icon, summary, providerLabel }));
  }

  hasScenario(scenarioId) {
    return this.#kb.scenarios.some(s => s.id === scenarioId);
  }

  #scenario(scenarioId) {
    return this.#kb.scenarios.find(s => s.id === scenarioId) || null;
  }

  /** Every question for a category (hidden ones included). */
  getAllQuestions(scenarioId) {
    return getQuestionsForScenario(this.#scenario(scenarioId), this.#kb.common);
  }

  /** Only the questions that should currently be shown for these answers. */
  getVisibleQuestions(scenarioId, answers = {}) {
    return getVisibleQuestions(this.getAllQuestions(scenarioId), answers);
  }

  /** Validate answers without generating a plan. */
  validate(scenarioId, answers) {
    return validateAnswers(this.#scenario(scenarioId), this.#kb.common, answers);
  }

  /**
   * Validate, analyse and build the recovery plan.
   * @returns {{ ok: false, errors: object } | { ok: true, assessment: IncidentAssessment }}
   */
  assess(scenarioId, rawAnswers) {
    const validation = this.validate(scenarioId, rawAnswers);
    if (!validation.valid) return { ok: false, errors: validation.errors };

    const urlCheck = this.#checkWebsite(validation.answers.websiteUrl);
    const result = buildIncidentResult(scenarioId, validation.answers, this.#kb, urlCheck);
    this.#lastAssessment = new IncidentAssessment(result, new Date().toISOString());
    return { ok: true, assessment: this.#lastAssessment };
  }

  /** Heuristic check of the typed website using the EXISTING URL rules (never fetched). */
  #checkWebsite(urlString) {
    if (!urlString || !this.#urlInvestigator) return null;
    const result = this.#urlInvestigator.investigate(urlString);
    if (!result.isValid) return null;
    return {
      host: result.parsedURL.hostname,
      score: result.score,
      riskLevel: result.riskLevel,
      triggered: result.triggeredRules.map(r => r.name)
    };
  }

  getLastAssessment() { return this.#lastAssessment; }
  reset() { this.#lastAssessment = null; }
}

export default IncidentResponseAssistant;
