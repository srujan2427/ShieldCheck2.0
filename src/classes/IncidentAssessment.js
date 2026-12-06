/**
 * IncidentAssessment Class
 * ========================
 * OBJECT-ORIENTED PROGRAMMING PARADIGM
 *
 * An immutable value object holding ONE generated recovery plan.
 *  - Encapsulation: the plan lives in a private field; callers only get copies.
 *  - Single responsibility: it presents and exports a plan; it does not decide
 *    what the plan contains (that is the pure functions in incidentUtils.js).
 *  - toRecord() produces the privacy-safe metadata that may be saved to history.
 */

import { sanitizeIncidentDetails } from '../utils/privacyUtils.js';

class IncidentAssessment {
  #result;
  #createdAt;

  /**
   * @param {object} result  output of buildIncidentResult()
   * @param {string} createdAt ISO timestamp supplied by the caller (keeps the class deterministic)
   */
  constructor(result, createdAt) {
    if (!result || !result.scenario || !result.risk) {
      throw new TypeError('IncidentAssessment needs a result produced by buildIncidentResult().');
    }
    this.#result = structuredClone(result);
    this.#createdAt = createdAt;
  }

  getCategory() { return { ...this.#result.scenario }; }
  getLevel() { return this.#result.risk.level; }
  getScore() { return this.#result.risk.score; }
  getCreatedAt() { return this.#createdAt; }

  /** Complete copy of the plan, safe for the UI to render. */
  getPlan() { return { ...structuredClone(this.#result), createdAt: this.#createdAt }; }

  getReasons() { return structuredClone(this.#result.risk.reasons); }
  getImmediateActions() { return structuredClone(this.#result.immediateActions); }
  getNextSteps() { return structuredClone(this.#result.nextSteps); }
  getEvidence() { return structuredClone(this.#result.evidence); }

  /** True when the user reported that money was lost (used by the UI to order sections). */
  involvesMoneyLoss() {
    return this.#result.reportedFacts.some(f => f.id === 'moneyLost' && f.answer === 'Yes');
  }

  /** One-line subject for history lists. Uses only the curated provider name, never typed text. */
  getSubject() {
    const { scenario, provider } = this.#result;
    return provider.matchStatus === 'matched' ? `${scenario.label} · ${provider.matchedName}` : scenario.label;
  }

  /**
   * The record saved to history. Contains template-derived text and predefined
   * answer labels only: no OTPs, PINs, passwords, card or account numbers,
   * and no free text beyond a sanitised service name.
   */
  toRecord() {
    const r = this.#result;
    const resources = [
      ...r.resources.national.map(n => ({ label: n.label, url: n.url || '', note: n.note })),
      ...(r.resources.provider ? r.resources.provider.items.map(i => ({ label: i.label, url: i.url, note: i.note })) : [])
    ];
    return {
      type: 'incident',
      score: r.risk.score,
      result: r.risk.level,
      subject: this.getSubject(),
      recommendations: r.immediateActions.map(a => a.title),
      details: sanitizeIncidentDetails({
        categoryId: r.scenario.id,
        categoryLabel: r.scenario.label,
        providerEntered: r.provider.entered,
        providerMatch: r.provider.matchedName,
        websiteHost: r.provider.siteHost,
        moneyLost: r.reportedFacts.find(f => f.id === 'moneyLost')?.answer ?? '',
        reportedFacts: r.reportedFacts.map(f => `${f.question}: ${f.answer}`),
        reasons: r.risk.reasons.map(x => `${x.reason} (+${x.points})`),
        possibleRisks: r.possibleRisks,
        immediateActions: r.immediateActions,
        nextSteps: r.nextSteps,
        resources,
        evidence: r.evidence.map(e => e.text),
        prevention: r.prevention.map(p => p.text)
      })
    };
  }
}

export default IncidentAssessment;
