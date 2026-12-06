
/**
 * Scam message analysis engine.
 * Analyses message text locally. No links are opened or fetched.
 */

import scamRules, { BARE_DOMAIN_TLDS } from '../data/scamRules.js';
import urlRules from '../data/urlRules.js';
import URLInvestigator from '../classes/URLInvestigator.js';

const MAX_MESSAGE_LENGTH = 5000;

const SHORTENERS = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly',
  'is.gd', 'buff.ly', 'cutt.ly', 'rb.gy', 'tiny.cc'
]);

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const bareDomainPattern = new RegExp(
  `\\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)+(?:${BARE_DOMAIN_TLDS.map(escapeRegex).join('|')})(?:\\/[^\\s]*)?`,
  'gi'
);

const urlPattern =
  /\b(?:https?:\/\/|ftp:\/\/|www\.)[^\s<>{}\[\]"']+|\b(?:\d{1,3}\.){3}\d{1,3}(?::\d+)?(?:\/[^\s<>{}\[\]"']*)?/gi;

export const extractMessageUrls = (message) => {
  const text = String(message ?? '');
  const found = [
    ...text.matchAll(urlPattern),
    ...text.matchAll(bareDomainPattern)
  ];

  const unique = new Set();

  return found
    .map(match => match[0].replace(/[),.!?;:]+$/g, ''))
    .filter(raw => {
      const normalised = raw.toLowerCase();

      if (!normalised || unique.has(normalised)) return false;

      unique.add(normalised);
      return true;
    })
    .slice(0, 10);
};

const getHost = (raw) => {
  try {
    const candidate = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw)
      ? raw
      : `https://${raw}`;

    return new URL(candidate).hostname.toLowerCase();
  } catch {
    return '';
  }
};

const evaluateUrl = (raw) => {
  const investigator = new URLInvestigator(urlRules);
  const result = investigator.investigate(raw);

  return {
    host: result.parsedURL?.hostname || getHost(raw),
    score: result.score,
    riskLevel: result.riskLevel,
    isValid: result.isValid
  };
};

const extractFeatures = (message, urls, urlResults) => {
  const letters = message.match(/[A-Z]/g) || [];
  const alphabetic = message.match(/[A-Za-z]/g) || [];
  const phoneMatches = message.match(/\+\d{1,3}[\s-]?\d{7,}/g) || [];

  return {
    urlCount: urls.length,
    hasShortenedUrl: urls.some(raw =>
      SHORTENERS.has(getHost(raw))
    ),
    maxUrlScore: urlResults.reduce(
      (max, item) => Math.max(max, item.score),
      0
    ),
    hasForeignPhone: phoneMatches.some(number =>
      !number.replace(/[\s-]/g, '').startsWith('+91')
    ),
    exclamationCount: (message.match(/!/g) || []).length,
    capsRatio: alphabetic.length
      ? letters.length / alphabetic.length
      : 0
  };
};

const featureMatches = (conditions, features) =>
  conditions.some(condition => {
    const value = features[condition.feature];

    if (Object.hasOwn(condition, 'eq')) {
      return value === condition.eq;
    }

    if (Object.hasOwn(condition, 'gte') && value < condition.gte) {
      return false;
    }

    if (Object.hasOwn(condition, 'lte') && value > condition.lte) {
      return false;
    }

    return true;
  });

const findPatternMatch = (patterns, message) => {
  for (const pattern of patterns || []) {
    pattern.lastIndex = 0;

    const match = pattern.exec(message);

    if (match) return { match, pattern };
  }

  return null;
};

const ruleTriggered = (rule, message, features) => {
  const matchInfo = findPatternMatch(
    rule.detect?.patterns,
    message
  );

  const patternHit = Boolean(matchInfo);

  const featureHit = rule.detect?.features
    ? featureMatches(rule.detect.features, features)
    : false;

  if (!patternHit && !featureHit) return false;

  if (rule.unlessText?.some(regex => regex.test(message))) {
    return false;
  }

  if (
    patternHit &&
    rule.negatedBy?.some(regex =>
      regex.test(
        message.slice(
          Math.max(0, matchInfo.match.index - 30),
          matchInfo.match.index
        )
      )
    )
  ) {
    return false;
  }

  return true;
};

const buildRecommendations = (score, triggeredRules, urls) => {
  const recommendations = [];

  if (score >= 60) {
    recommendations.push(
      'Do not reply, click links, call numbers in the message, pay, or share information. Stop interacting with the sender.'
    );
  } else if (score >= 30) {
    recommendations.push(
      'Pause before acting. Verify the request independently using the organisation’s official app or website.'
    );
  } else {
    recommendations.push(
      'No strong scam pattern was detected, but this is not proof that the message is safe. Verify unexpected requests independently.'
    );
  }

  if (
    triggeredRules.some(rule =>
      ['SECRET_REQUEST', 'CARD_DETAILS_REQUEST', 'ID_DOC_REQUEST'].includes(rule.id)
    )
  ) {
    recommendations.push(
      'Never share an OTP, UPI PIN, CVV, password, full card details or identity documents in response to an unsolicited message.'
    );
  }

  if (
    triggeredRules.some(rule =>
      ['FEE_REQUEST', 'PAYMENT_APPROVAL', 'REFUND_LURE'].includes(rule.id)
    )
  ) {
    recommendations.push(
      'Do not pay a fee or approve a collect request to receive a refund, prize, parcel or job payment.'
    );
  }

  if (urls.length) {
    recommendations.push(
      'Do not open the extracted links. Check the organisation by typing its known official address yourself; links were analysed as text only.'
    );
  }

  if (triggeredRules.some(rule => rule.incidentHint === 'job')) {
    recommendations.push(
      'Check job openings on the employer’s official careers page. Genuine employers should not require a fee to release work or earnings.'
    );
  }

  return [...new Set(recommendations)];
};

/**
 * Analyse a pasted message locally.
 * The original message is returned only in memory.
 */
export const analyzeMessage = (input, messageType = 'Other') => {
  const message = String(input ?? '').slice(0, MAX_MESSAGE_LENGTH);

  if (!message.trim()) {
    return {
      isValid: false,
      error: 'Paste a message to analyse.'
    };
  }

  const extractedUrls = extractMessageUrls(message);
  const urlResults = extractedUrls.map(evaluateUrl);

  const features = extractFeatures(
    message,
    extractedUrls,
    urlResults
  );

  const evaluatedRules = scamRules.map(rule => ({
    id: rule.id,
    name: rule.name,
    weight: rule.weight,
    severity: rule.severity,
    category: rule.category,
    explanation: rule.explanation,
    incidentHint: rule.incidentHint || null,
    matchesUrls: Boolean(rule.matchesUrls),
    triggered: ruleTriggered(rule, message, features)
  }));

  const triggeredRules = evaluatedRules.filter(
    rule => rule.triggered
  );

  const score = Math.min(
    100,
    triggeredRules.reduce(
      (total, rule) => total + rule.weight,
      0
    )
  );

  const riskLevel =
    score >= 60
      ? 'High Risk'
      : score >= 30
        ? 'Medium Risk'
        : 'Low Risk';

  const hintCounts = triggeredRules.reduce((counts, rule) => {
    if (rule.incidentHint) {
      counts[rule.incidentHint] =
        (counts[rule.incidentHint] || 0) + rule.weight;
    }

    return counts;
  }, {});

  const suggestedScenario =
    Object.entries(hintCounts)
      .sort((a, b) => b[1] - a[1])[0]?.[0] || null;

  return {
    isValid: true,
    messageType,
    messageLength: message.length,
    score,
    riskLevel,
    triggeredRules,
    evaluatedRules,
    urls: urlResults,
    extractedUrls,
    suggestedScenario,
    recommendations: buildRecommendations(
      score,
      triggeredRules,
      extractedUrls
    ),
    disclaimer:
      'This is a local, rule-based text analysis. It does not prove whether a sender is genuine, and no links were opened or fetched.'
  };
};

export default analyzeMessage;
