/**
 * Incident Analysis Utilities
 * ===========================
 * FUNCTIONAL PROGRAMMING PARADIGM
 *
 * Pure functions that turn the user's answers into a recovery plan. Nothing
 * here reads the DOM, LocalStorage, the clock or the network: the same answers
 * and knowledge base always produce the same plan (see tests/incident.test.js).
 *
 * Pipeline (each stage is a separate function, composed by buildIncidentResult):
 *   questions -> visible questions -> validate/normalise answers
 *   -> triggered risk rules -> score -> level
 *   -> matching actions / resources / evidence / prevention
 */

import { evaluateCondition } from './conditionUtils.js';
import { sanitizeText, looksLikeSecret } from './privacyUtils.js';
import { parseURL } from './urlUtils.js';
import { matchProvider, compareWebsiteToProvider, selectNationalResources } from './supportUtils.js';

export const MAX_TEXT_LENGTH = 80;
export const MAX_URL_LENGTH = 2048;

// ── Questions ──────────────────────────────────────────────────────────────

const SECTION_RANK = { about: 0, shared: 1, impact: 2 };
const bySection = (a, b) => SECTION_RANK[a.section] - SECTION_RANK[b.section];

/**
 * The ordered question list for one category: common "about" questions, the
 * category's own about/shared questions, the common impact questions, then the
 * category's own impact questions (which depend on the common ones).
 */
export const getQuestionsForScenario = (scenario, common) => {
  if (!scenario) return [];
  const own = scenario.questions;
  return [
    ...common.filter(q => q.section === 'about'),
    ...own.filter(q => q.section !== 'impact'),
    ...common.filter(q => q.section === 'impact'),
    ...own.filter(q => q.section === 'impact')
  ].sort(bySection); // Array.prototype.sort is stable, so the order above is kept per section
};

/** Questions whose `showIf` condition holds for the current answers. */
export const getVisibleQuestions = (questions, answers) =>
  questions.filter(q => evaluateCondition(q.showIf, answers));

// ── Validation and normalisation ───────────────────────────────────────────

const isAnswered = (q, value) =>
  q.type === 'multi' ? Array.isArray(value) && value.length > 0 : value !== undefined && value !== null && String(value).trim() !== '';

/** Remove "none" when other options are chosen, and drop values that are not options. */
const cleanMulti = (q, value) => {
  const allowed = q.options.map(o => o.value);
  const picked = (Array.isArray(value) ? value : []).filter(v => allowed.includes(v));
  const unique = [...new Set(picked)];
  if (q.exclusive && unique.length > 1) return unique.filter(v => v !== q.exclusive);
  return unique;
};

/**
 * Validate raw form answers and return { valid, errors, answers } where
 * `answers` is the cleaned object (hidden questions removed, text sanitised).
 * Never throws: bad input produces error messages instead.
 */
export const validateAnswers = (scenario, common, rawAnswers) => {
  if (!scenario) return { valid: false, errors: { scenario: 'Choose an incident category.' }, answers: {} };

  const questions = getQuestionsForScenario(scenario, common);
  const raw = rawAnswers && typeof rawAnswers === 'object' ? rawAnswers : {};

  // Iterate in order so showIf conditions see already-cleaned earlier answers
  const { errors, answers } = questions.reduce((acc, q) => {
    if (!evaluateCondition(q.showIf, acc.answers)) return acc;
    const value = raw[q.id];

    if (q.type === 'multi') {
      const cleaned = cleanMulti(q, value);
      if (q.required && cleaned.length === 0) return { ...acc, errors: { ...acc.errors, [q.id]: 'Choose at least one option.' } };
      return cleaned.length ? { ...acc, answers: { ...acc.answers, [q.id]: cleaned } } : acc;
    }

    if (q.type === 'select') {
      if (!isAnswered(q, value)) {
        return q.required ? { ...acc, errors: { ...acc.errors, [q.id]: 'Please choose an answer.' } } : acc;
      }
      if (!q.options.some(o => o.value === value)) {
        return { ...acc, errors: { ...acc.errors, [q.id]: 'That is not one of the available options.' } };
      }
      return { ...acc, answers: { ...acc.answers, [q.id]: value } };
    }

    // text / url
    if (!isAnswered(q, value)) {
      return q.required ? { ...acc, errors: { ...acc.errors, [q.id]: 'This field is required.' } } : acc;
    }
    if (typeof value !== 'string') {
      return { ...acc, errors: { ...acc.errors, [q.id]: 'Enter text only.' } };
    }
    if (q.type === 'url') {
      const trimmed = value.trim();
      if (trimmed.length > MAX_URL_LENGTH || !parseURL(trimmed)) {
        return { ...acc, errors: { ...acc.errors, [q.id]: 'This does not look like a valid web address (for example https://example.com).' } };
      }
      return { ...acc, answers: { ...acc.answers, [q.id]: trimmed } };
    }
    if (looksLikeSecret(value)) {
      return { ...acc, errors: { ...acc.errors, [q.id]: 'This looks like a number or code. Please do not enter OTPs, PINs, card or account numbers here.' } };
    }
    return { ...acc, answers: { ...acc.answers, [q.id]: sanitizeText(value, MAX_TEXT_LENGTH) } };
  }, { errors: {}, answers: {} });

  return { valid: Object.keys(errors).length === 0, errors, answers };
};

// ── Risk rules, score and level ────────────────────────────────────────────

const appliesTo = (item, scenarioId) => item.scenarios.includes('*') || item.scenarios.includes(scenarioId);

/** Risk rules for this category whose condition matches the answers. */
export const evaluateRiskFactors = (rules, scenarioId, context) =>
  rules.filter(rule => appliesTo(rule, scenarioId) && evaluateCondition(rule.when, context));

/** Sum of triggered points, capped to 0-100. */
export const calculateIncidentScore = (factors) =>
  Math.max(0, Math.min(100, factors.reduce((sum, f) => sum + f.points, 0)));

const levelRank = (bands, level) => bands.findIndex(b => b.level === level); // bands are high -> low

/**
 * Level = the band for the raw score, raised to the highest `minLevel` floor
 * among triggered rules. When a floor raises the level the displayed score is
 * lifted to the bottom of that band so score and level never disagree.
 */
export const classifyIncidentLevel = (rawScore, factors, bands) => {
  const scoreBand = bands.find(b => rawScore >= b.min);
  const floors = factors.filter(f => f.minLevel).map(f => f.minLevel);
  const best = floors.reduce(
    (current, floor) => (levelRank(bands, floor) < levelRank(bands, current.level) ? bands[levelRank(bands, floor)] : current),
    scoreBand
  );
  const raised = best.level !== scoreBand.level;
  return {
    level: best.level,
    score: raised ? Math.max(rawScore, best.min) : rawScore,
    raisedByFloor: raised,
    floorRuleIds: raised ? factors.filter(f => f.minLevel === best.level).map(f => f.id) : []
  };
};

// ── Plan selection ─────────────────────────────────────────────────────────

/** Actions that apply, split by phase and ordered by priority (ties keep data order). */
export const selectActions = (actions, scenarioId, context) => {
  const matching = actions.filter(a => appliesTo(a, scenarioId) && evaluateCondition(a.when, context));
  const ordered = (phase) =>
    matching
      .map((a, index) => ({ a, index }))
      .filter(({ a }) => a.phase === phase)
      .sort((x, y) => x.a.priority - y.a.priority || x.index - y.index)
      .map(({ a }) => ({ id: a.id, title: a.title, detail: a.detail }));
  return { immediate: ordered('immediate'), next: ordered('next') };
};

export const selectGuidance = (items, scenarioId, context) =>
  items.filter(i => appliesTo(i, scenarioId) && evaluateCondition(i.when, context)).map(({ id, text }) => ({ id, text }));

// ── Presentation of user-reported facts ────────────────────────────────────

const optionLabel = (q, value) => q.options?.find(o => o.value === value)?.label ?? String(value);

/**
 * "User-reported facts": one entry per visible, answered question. Free-text
 * values (service name, app name) are tagged so the UI can show them as typed.
 */
export const buildReportedFacts = (questions, answers) =>
  getVisibleQuestions(questions, answers)
    .filter(q => q.id in answers && q.id !== 'websiteUrl')
    .map(q => ({
      id: q.id,
      question: q.label.replace(/\s*\(optional\)\s*$/i, ''),
      answer: q.type === 'multi'
        ? answers[q.id].map(v => optionLabel(q, v)).join('; ')
        : q.type === 'select' ? optionLabel(q, answers[q.id]) : answers[q.id],
      userTyped: q.type === 'text'
    }));

export const hostOf = (urlString) => parseURL(urlString)?.hostname ?? '';

// ── The complete pipeline ──────────────────────────────────────────────────

export const CAVEATS = Object.freeze([
  'Everything under "You reported" comes from your own answers and has not been independently verified.',
  'ShieldCheck uses transparent rules, not a live check of any bank, website or account. It has not contacted any bank, service provider, website or law-enforcement agency.',
  'Nothing here establishes that an account is compromised, a website is fraudulent or a transaction is unauthorised. Your bank or the service provider must confirm that.',
  'The steps are general guidance, not legal or financial advice. Always use official channels that you find yourself.'
]);

/**
 * Pure end-to-end analysis of already-validated answers.
 * @param {string} scenarioId
 * @param {object} answers   cleaned answers from validateAnswers
 * @param {object} kb        knowledge base { scenarios, common, rules, bands, actions, evidence, prevention, providers, nationalResources }
 * @param {object|null} urlCheck  optional URL investigator summary for the website the user typed
 */
export const buildIncidentResult = (scenarioId, answers, kb, urlCheck = null) => {
  const scenario = kb.scenarios.find(s => s.id === scenarioId);
  const questions = getQuestionsForScenario(scenario, kb.common);

  const baseContext = { ...answers, scenario: scenarioId };
  const factors = evaluateRiskFactors(kb.rules, scenarioId, baseContext);
  const rawScore = calculateIncidentScore(factors);
  const classification = classifyIncidentLevel(rawScore, factors, kb.bands);
  const context = { ...baseContext, level: classification.level };

  const providerMatch = matchProvider(answers.provider, kb.providers);
  const host = hostOf(answers.websiteUrl);
  const siteComparison = compareWebsiteToProvider(host, providerMatch.provider);
  const actions = selectActions(kb.actions, scenarioId, context);
  const national = selectNationalResources(kb.nationalResources, scenarioId, context);

  // Automated indicators: facts ShieldCheck computed itself (not user statements)
  const automatedIndicators = [
    { label: 'Service name', detail: !answers.provider
        ? 'No service name was entered.'
        : providerMatch.status === 'matched'
          ? `The text you typed matched "${providerMatch.provider.name}" in ShieldCheck's curated list. This is a name match only; it does not verify who contacted you.`
          : providerMatch.status === 'ambiguous'
            ? 'The text you typed could match more than one provider, so no provider-specific resources are shown.'
            : 'The text you typed did not match a provider in ShieldCheck\'s curated list.' },
    ...(host ? [{
      label: 'Website domain',
      detail: siteComparison === 'matches-known-domain'
        ? `${host} matches a domain on ShieldCheck's list for ${providerMatch.provider.name}. This does not prove that the page or message was genuine.`
        : siteComparison === 'not-confirmed'
          ? `${host} is not on ShieldCheck's list of ${providerMatch.provider.name} domains. This is "not confirmed", not proof of fraud.`
          : `${host} was not compared with any provider because no provider was matched.`
    }] : []),
    ...(urlCheck ? [{
      label: 'URL heuristic check',
      detail: `${urlCheck.host}: ${urlCheck.riskLevel} (score ${urlCheck.score}/100)${urlCheck.triggered.length ? `, triggered: ${urlCheck.triggered.join(', ')}` : ''}. Text analysis only; the link was never opened.`
    }] : [])
  ];

  return {
    scenario: { id: scenario.id, label: scenario.label },
    reportedFacts: buildReportedFacts(questions, answers),
    provider: {
      entered: answers.provider || '',
      matchStatus: providerMatch.status,
      matchedName: providerMatch.provider?.name ?? '',
      siteHost: host,
      siteComparison
    },
    risk: {
      level: classification.level,
      score: classification.score,
      rawScore,
      raisedByFloor: classification.raisedByFloor,
      reasons: factors.map(({ id, reason, points, minLevel }) => ({ id, reason, points, minLevel: minLevel || null })),
      bands: kb.bands
    },
    automatedIndicators,
    possibleRisks: factors.map(f => f.possibleRisk),
    immediateActions: actions.immediate,
    nextSteps: actions.next,
    resources: {
      national: national.map(({ id, label, url, phone, note, verification }) => ({ id, label, url: url || null, phone: phone || null, note, verification })),
      provider: providerMatch.status === 'matched'
        ? { name: providerMatch.provider.name, items: providerMatch.provider.resources, kind: providerMatch.provider.kind }
        : null,
      providerGuidance: providerMatch.status === 'matched' ? null : kb.genericGuidance
    },
    evidence: selectGuidance(kb.evidence, scenarioId, context),
    prevention: selectGuidance(kb.prevention, scenarioId, context),
    caveats: [...CAVEATS]
  };
};
