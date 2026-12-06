/**
 * Support Resource Utilities
 * ==========================
 * FUNCTIONAL PROGRAMMING PARADIGM (pure functions over the curated data)
 *
 * Matches a user-typed service name to the curated provider list and selects
 * the official resources that apply to the situation.
 *
 * IMPORTANT: a match is a convenience, not a verification. The user typed the
 * name, so ShieldCheck only ever says "matched to our list" and keeps the
 * user-entered text visibly separate from the verified official resources.
 */

import { evaluateCondition } from './conditionUtils.js';
import { sanitizeText } from './privacyUtils.js';

/** Lower-case, strip punctuation, collapse spaces: "HDFC-Bank!" -> "hdfc bank". */
export const normalizeName = (text) =>
  sanitizeText(text, 80).toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();

const containsPhrase = (haystack, phrase) => ` ${haystack} `.includes(` ${phrase} `);

/**
 * Find the provider whose longest alias appears as a whole word/phrase.
 * Returns { status: 'matched' | 'ambiguous' | 'none', provider, candidates }.
 * Two different providers with equally long matching aliases are ambiguous.
 */
export const matchProvider = (input, providers) => {
  const text = normalizeName(input);
  if (!text) return { status: 'none', provider: null, candidates: [] };

  const hits = providers
    .map(provider => ({
      provider,
      length: provider.aliases
        .filter(alias => containsPhrase(text, alias))
        .reduce((longest, alias) => Math.max(longest, alias.length), 0)
    }))
    .filter(hit => hit.length > 0);

  if (hits.length === 0) return { status: 'none', provider: null, candidates: [] };

  const best = Math.max(...hits.map(h => h.length));
  const top = hits.filter(h => h.length === best).map(h => h.provider);
  return top.length === 1
    ? { status: 'matched', provider: top[0], candidates: top }
    : { status: 'ambiguous', provider: null, candidates: top };
};

/**
 * Compare a user-entered website host with a matched provider's known domains.
 * 'matches-known-domain' | 'not-confirmed' | 'not-compared'
 * "not-confirmed" is deliberately NOT "fraudulent": it only means the host is
 * not on our short list of that provider's domains.
 */
export const compareWebsiteToProvider = (hostname, provider) => {
  if (!hostname || !provider) return 'not-compared';
  const host = hostname.toLowerCase().replace(/^www\./, '');
  const known = provider.officialDomains.some(d => host === d || host.endsWith(`.${d}`));
  return known ? 'matches-known-domain' : 'not-confirmed';
};

/** National resources whose scenario list and `when` condition fit this situation. */
export const selectNationalResources = (resources, scenarioId, context) =>
  resources.filter(r =>
    (r.scenarios.includes('*') || r.scenarios.includes(scenarioId)) && evaluateCondition(r.when, context)
  );
