/**
 * Privacy Utilities
 * =================
 * FUNCTIONAL PROGRAMMING PARADIGM (pure functions, no I/O)
 *
 * ShieldCheck must never ask for or persist secrets (OTPs, PINs, CVVs,
 * passwords, card or account numbers). These helpers
 *   1. sanitise free text typed into the incident form,
 *   2. detect text that LOOKS like a secret so the form can refuse it, and
 *   3. reduce incident / message records to an allow-list of safe fields
 *      before they reach LocalStorage.
 */

// eslint-disable-next-line no-control-regex
const CONTROL_CHARS = /[\u0000-\u001F\u007F-\u009F]/g;

/** Remove control characters, collapse whitespace and cap the length. */
export const sanitizeText = (value, maxLength = 80) =>
  String(value ?? '')
    .replace(CONTROL_CHARS, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);

/**
 * Does the text look like a secret? True for any run of 6+ digits (OTP, PIN,
 * card, account, Aadhaar numbers), even when written with spaces or dashes,
 * and for "otp/pin/cvv/password is ..." style disclosures.
 */
export const looksLikeSecret = (value) => {
  const text = String(value ?? '');
  const digitsOnly = text.replace(/[\s-]/g, '');
  if (/\d{6,}/.test(digitsOnly)) return true;
  return /\b(otp|pin|cvv|cvc|password|passcode)\b\s*(is|:|=)\s*\S+/i.test(text);
};

/** Keep only allow-listed keys, in a fresh object (never mutates the input). */
export const pick = (source, keys) =>
  keys.reduce((acc, key) => (source && key in source ? { ...acc, [key]: source[key] } : acc), {});

const stringList = (list, maxItems, maxLength) =>
  (Array.isArray(list) ? list : []).slice(0, maxItems).map(item => sanitizeText(item, maxLength));

/**
 * Allow-list for the `details` object of an incident record.
 * Only template-derived text and predefined answer labels are kept.
 * The one user-typed value (service name) is sanitised and flagged unverified.
 */
export const sanitizeIncidentDetails = (details = {}) => ({
  categoryId: sanitizeText(details.categoryId, 40),
  categoryLabel: sanitizeText(details.categoryLabel, 80),
  providerEntered: looksLikeSecret(details.providerEntered) ? '' : sanitizeText(details.providerEntered, 60),
  providerMatch: sanitizeText(details.providerMatch, 80),
  websiteHost: looksLikeSecret(details.websiteHost) ? '' : sanitizeText(details.websiteHost, 120),
  moneyLost: sanitizeText(details.moneyLost, 10),
  reportedFacts: stringList(details.reportedFacts, 20, 160),
  reasons: stringList(details.reasons, 20, 200),
  possibleRisks: stringList(details.possibleRisks, 12, 220),
  immediateActions: (Array.isArray(details.immediateActions) ? details.immediateActions : []).slice(0, 25)
    .map(a => ({ title: sanitizeText(a.title, 160), detail: sanitizeText(a.detail, 500) })),
  nextSteps: (Array.isArray(details.nextSteps) ? details.nextSteps : []).slice(0, 25)
    .map(a => ({ title: sanitizeText(a.title, 160), detail: sanitizeText(a.detail, 500) })),
  resources: (Array.isArray(details.resources) ? details.resources : []).slice(0, 15)
    .map(r => ({ label: sanitizeText(r.label, 120), url: sanitizeText(r.url, 200), note: sanitizeText(r.note, 200) })),
  evidence: stringList(details.evidence, 20, 200),
  prevention: stringList(details.prevention, 12, 220)
});

/**
 * Allow-list for the `details` object of a scam-message record.
 * The pasted message and the matched phrases are deliberately NOT kept.
 */
export const sanitizeMessageDetails = (details = {}) => ({
  messageType: sanitizeText(details.messageType, 30),
  messageLength: Number.isFinite(details.messageLength) ? Math.max(0, Math.floor(details.messageLength)) : 0,
  indicators: (Array.isArray(details.indicators) ? details.indicators : []).slice(0, 30)
    .map(i => ({
      id: sanitizeText(i.id, 40),
      name: sanitizeText(i.name, 80),
      weight: Number.isFinite(i.weight) ? i.weight : 0,
      explanation: sanitizeText(i.explanation, 400)
    })),
  urls: (Array.isArray(details.urls) ? details.urls : []).slice(0, 10)
    .map(u => ({
      host: sanitizeText(u.host, 120),
      score: Number.isFinite(u.score) ? u.score : 0,
      riskLevel: sanitizeText(u.riskLevel, 20)
    })),
  suggestedScenario: sanitizeText(details.suggestedScenario, 40),
  recommendations: stringList(details.recommendations, 15, 300)
});
