/**
 * URL Utility Functions
 * =====================
 * FUNCTIONAL PROGRAMMING PARADIGM
 * 
 * All functions in this module are PURE FUNCTIONS (no network access:
 * URLs are only parsed as text, never fetched):
 * - No side effects or external state mutation
 * - Deterministic outputs for given inputs
 * - Functions are composable and independently testable
 */

import { twoPartSuffixes } from '../data/urlConfig.js';

const MAX_URL_LENGTH = 2048;
const ALLOWED_PROTOCOLS = ['http:', 'https:', 'ftp:'];
const IPV4_PATTERN = /^(\d{1,3}\.){3}\d{1,3}$/;

// ═══════════════════════════════════════════════════════════════════════════
// PURE FUNCTION: Is the hostname an IP address literal (IPv4 or [IPv6])?
// ═══════════════════════════════════════════════════════════════════════════
export const isIPAddress = (hostname) =>
  IPV4_PATTERN.test(hostname) || (hostname.startsWith('[') && hostname.endsWith(']'));

// ═══════════════════════════════════════════════════════════════════════════
// PURE FUNCTION: Split a hostname into subdomains / registrable domain / TLD.
// Understands two-label suffixes such as "co.uk" ("bbc.co.uk" -> domain "bbc").
// ═══════════════════════════════════════════════════════════════════════════
export const splitHostname = (hostname) => {
  if (isIPAddress(hostname)) {
    return { domain: hostname, tld: '', subdomains: '', subdomainCount: 0, hostParts: [hostname] };
  }
  const parts = hostname.split('.');
  const lastTwo = parts.slice(-2).join('.');
  const suffixLength = twoPartSuffixes.includes(lastTwo) ? 2 : 1;
  const domainIndex = parts.length - suffixLength - 1;

  if (domainIndex < 0) {
    return { domain: parts[0], tld: '', subdomains: '', subdomainCount: 0, hostParts: parts };
  }
  return {
    domain: parts[domainIndex],
    tld: '.' + parts.slice(-suffixLength).join('.'),
    subdomains: parts.slice(0, domainIndex).join('.'),
    subdomainCount: domainIndex,
    hostParts: parts
  };
};

// ═══════════════════════════════════════════════════════════════════════════
// PURE FUNCTION: Is this hostname structurally valid for a public website?
// (dotted labels of letters/digits/hyphens, alphabetic TLD - or an IP literal)
// ═══════════════════════════════════════════════════════════════════════════
export const isValidHostname = (hostname) => {
  if (!hostname) return false;
  if (isIPAddress(hostname)) return true;
  const labels = hostname.split('.');
  if (labels.length < 2) return false;
  const labelOk = (l) => /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/i.test(l);
  const tld = labels[labels.length - 1];
  return labels.every(labelOk) && (/^[a-z]{2,}$/i.test(tld) || tld.startsWith('xn--'));
};

// ═══════════════════════════════════════════════════════════════════════════
// PURE FUNCTION: Safely parse a URL string into structured components.
// Returns null when the input is not a valid, analyzable web address.
// The URL is only PARSED as text - it is never requested or opened.
// ═══════════════════════════════════════════════════════════════════════════
export const parseURL = (urlString) => {
  if (!urlString || typeof urlString !== 'string') return null;

  const original = urlString.trim();
  if (!original || original.length > MAX_URL_LENGTH || /\s/.test(original)) return null;

  // data: URIs carry their payload inline - flagged by the DATA_URI rule
  if (original.toLowerCase().startsWith('data:')) {
    return {
      protocol: 'data:', hostname: '', pathname: original.substring(5), search: '',
      port: '', hash: '', fullURL: original, subdomainCount: 0, subdomains: '',
      tld: '', domain: '', hostParts: [], isIP: false, hasUserInfo: false,
      hasExplicitProtocol: true, isValid: true
    };
  }

  // Script / local-file schemes are never legitimate "websites" to analyze
  if (/^(javascript|vbscript|file):/i.test(original)) return null;

  const hasExplicitProtocol = /^[a-z][a-z0-9+.-]*:\/\//i.test(original);
  const candidate = hasExplicitProtocol ? original : 'https://' + original;

  try {
    const url = new URL(candidate);
    if (!ALLOWED_PROTOCOLS.includes(url.protocol)) return null;
    if (!isValidHostname(url.hostname)) return null;

    const { domain, tld, subdomains, subdomainCount, hostParts } = splitHostname(url.hostname);

    return {
      protocol: url.protocol,
      hostname: url.hostname,
      pathname: url.pathname,
      search: url.search,
      port: url.port,
      hash: url.hash,
      fullURL: original,
      subdomainCount,
      subdomains,
      tld,
      domain,
      hostParts,
      isIP: isIPAddress(url.hostname),
      hasUserInfo: url.username !== '' || url.password !== '',
      hasExplicitProtocol,
      isValid: true
    };
  } catch {
    return null;
  }
};

// ═══════════════════════════════════════════════════════════════════════════
// PURE FUNCTION: Extract features from a parsed URL for rule evaluation
// Returns a new, frozen object (immutability).
// ═══════════════════════════════════════════════════════════════════════════
export const extractURLFeatures = (parsedURL) => {
  if (!parsedURL) return null;

  return Object.freeze({
    protocol: parsedURL.protocol,
    hostname: parsedURL.hostname,
    pathname: parsedURL.pathname,
    search: parsedURL.search,
    port: parsedURL.port,
    hash: parsedURL.hash,
    fullURL: parsedURL.fullURL,
    subdomainCount: parsedURL.subdomainCount,
    subdomains: parsedURL.subdomains || '',
    tld: parsedURL.tld,
    domain: parsedURL.domain,
    hostParts: parsedURL.hostParts || [],
    isIP: Boolean(parsedURL.isIP),
    hasUserInfo: Boolean(parsedURL.hasUserInfo),
    hasExplicitProtocol: Boolean(parsedURL.hasExplicitProtocol),
    urlLength: parsedURL.fullURL.length,
    hostnameLength: parsedURL.hostname.length,
    pathLength: parsedURL.pathname.length,
    hasQueryString: parsedURL.search.length > 0,
    isValid: parsedURL.isValid
  });
};

// ═══════════════════════════════════════════════════════════════════════════
// PURE FUNCTION: Evaluate all rules against URL features
// Returns array of triggered rules with matched status
// ═══════════════════════════════════════════════════════════════════════════
export const evaluateURLRules = (features, rules) => {
  if (!features || !rules) return [];

  return rules
    .map(rule => {
      try {
        const triggered = rule.check(features);
        return {
          id: rule.id,
          name: rule.name,
          description: rule.description,
          weight: rule.weight,
          category: rule.category,
          triggered
        };
      } catch (e) {
        return {
          id: rule.id,
          name: rule.name,
          description: rule.description,
          weight: rule.weight,
          category: rule.category,
          triggered: false
        };
      }
    });
};

// ═══════════════════════════════════════════════════════════════════════════
// PURE FUNCTION: Calculate risk score from triggered rules
// Weighted scoring: sum of triggered rule weights, capped at 100
// ═══════════════════════════════════════════════════════════════════════════
export const calculateURLRiskScore = (evaluatedRules) => {
  const triggeredRules = evaluatedRules.filter(r => r.triggered);
  
  if (triggeredRules.length === 0) return 0;

  const weightedSum = triggeredRules.reduce((sum, rule) => sum + rule.weight, 0);
  
  // Normalize: max possible weight is sum of all weights, scale to 0-100
  // But cap at 100
  return Math.min(100, weightedSum);
};

// ═══════════════════════════════════════════════════════════════════════════
// PURE FUNCTION: Classify URL risk level based on score
// ═══════════════════════════════════════════════════════════════════════════
export const classifyURLRisk = (score) => {
  if (score <= 20) return 'Low Risk';
  if (score <= 50) return 'Medium Risk';
  return 'High Risk';
};

// ═══════════════════════════════════════════════════════════════════════════
// PURE FUNCTION: Generate recommendations based on triggered rules
// ═══════════════════════════════════════════════════════════════════════════
export const generateURLRecommendations = (evaluatedRules) => {
  const triggered = evaluatedRules.filter(r => r.triggered);
  const recommendations = [];

  if (triggered.length === 0) {
    recommendations.push('No major red flags detected. However, always exercise caution when entering personal information on any website.');
    recommendations.push('Verify the website identity through other means if you are unsure about its legitimacy.');
    return recommendations;
  }

  // Category-specific recommendations
  const categories = new Set(triggered.map(r => r.category));

  if (categories.has('protocol')) {
    recommendations.push('Avoid entering sensitive information on websites that do not use HTTPS encryption.');
  }

  if (categories.has('domain')) {
    recommendations.push('Verify the domain name carefully. Phishing sites often use domains that look similar to legitimate ones.');
    recommendations.push('Type the website address directly into your browser rather than clicking links from emails or messages.');
  }

  if (categories.has('shortener')) {
    recommendations.push('Use a URL expander service to preview the full destination before clicking shortened links.');
  }

  if (categories.has('content')) {
    recommendations.push('Be cautious of URLs containing urgent action words like "verify", "login", or "confirm" – especially from unsolicited messages.');
  }

  if (categories.has('structure')) {
    recommendations.push('The URL structure contains suspicious elements. Navigate to the website directly through a trusted search engine instead.');
  }

  if (categories.has('path')) {
    recommendations.push('The URL path suggests a login or administrative page. Verify you are on the correct website before entering credentials.');
  }

  // General recommendations for triggered rules
  if (triggered.length >= 3) {
    recommendations.push('⚠️ Multiple risk indicators triggered. Exercise extreme caution with this URL.');
    recommendations.push('Do NOT enter any personal information, passwords, or financial details on this website.');
  }

  recommendations.push('When in doubt, contact the organization directly through official channels to verify the legitimacy of the URL.');

  return recommendations;
};

