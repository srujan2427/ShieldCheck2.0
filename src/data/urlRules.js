/**
 * URL Threat Detection Rules
 * ==========================
 * DECLARATIVE PROGRAMMING PARADIGM
 * 
 * Rules are defined as structured data rather than procedural code.
 * Each rule is a self-contained configuration object with:
 *   - id: Unique identifier
 *   - name: Human-readable rule name
 *   - description: Explanation of why this is suspicious
 *   - weight: Risk weight (1-20) for scoring
 *   - category: Classification of the threat type
 *   - check: Pure predicate that evaluates the rule against URL features
 *     (reference lists such as brands/shorteners live in urlConfig.js)
 * 
 * This declarative approach makes rules easy to add, remove, modify,
 * and reason about without changing the evaluation engine.
 */

import {
  trustedBrands,
  urlShorteners,
  suspiciousTLDs,
  phishingKeywords,
  suspiciousPathKeywords,
  documentExtensions,
  executableExtensions
} from './urlConfig.js';

const urlRules = [
  {
    id: 'HTTP_PROTOCOL',
    name: 'Insecure HTTP Protocol',
    description: 'The URL uses HTTP instead of HTTPS. Data transmitted over HTTP is not encrypted and can be intercepted by attackers.',
    weight: 12,
    category: 'protocol',
    check: (features) => features.protocol === 'http:' && features.hasExplicitProtocol
  },
  {
    id: 'IP_ADDRESS_URL',
    name: 'IP Address Based URL',
    description: 'The URL uses a raw IP address instead of a domain name. Legitimate websites rarely use IP addresses directly, making this a common phishing indicator.',
    weight: 18,
    category: 'domain',
    check: (features) => features.isIP
  },
  {
    id: 'EXCESSIVE_SUBDOMAINS',
    name: 'Excessive Subdomains',
    description: 'The URL contains an unusually high number of subdomains. Attackers often use deep subdomains to make URLs appear legitimate (e.g., login.paypal.com.evil.com).',
    weight: 14,
    category: 'domain',
    check: (features) => features.subdomainCount > 2
  },
  {
    id: 'MISLEADING_SUBDOMAIN',
    name: 'Misleading Subdomain',
    description: 'The URL contains a well-known brand name as a subdomain of a different domain. This is a common technique to impersonate legitimate websites.',
    weight: 18,
    category: 'domain',
    check: (features) =>
      features.subdomainCount > 0 &&
      trustedBrands.some(brand =>
        features.subdomains.includes(brand) && !features.domain.includes(brand)
      )
  },
  {
    id: 'URL_SHORTENER',
    name: 'URL Shortener Detected',
    description: 'The URL uses a known URL shortening service. While not inherently malicious, shortened URLs hide the true destination and are frequently used in phishing campaigns.',
    weight: 10,
    category: 'shortener',
    check: (features) =>
      urlShorteners.some(s => features.hostname === s || features.hostname.endsWith('.' + s))
  },
  {
    id: 'SUSPICIOUS_TLD',
    name: 'Suspicious Top-Level Domain',
    description: 'The URL uses a TLD commonly associated with free domain registration and abuse. While not all such domains are malicious, they appear disproportionately in phishing campaigns.',
    weight: 8,
    category: 'domain',
    check: (features) => suspiciousTLDs.some(tld => features.hostname.endsWith(tld))
  },
  {
    id: 'AT_SYMBOL',
    name: '@ Symbol in URL',
    description: 'The URL contains an @ symbol, which can be used to redirect users to a different domain than expected. Everything before @ is treated as authentication info and ignored.',
    weight: 16,
    category: 'structure',
    check: (features) => features.hasUserInfo
  },
  {
    id: 'ENCODED_CHARACTERS',
    name: 'Suspicious Encoded Characters',
    description: 'The URL contains percent-encoded characters that could be used to obfuscate malicious content or bypass security filters.',
    weight: 10,
    category: 'content',
    check: (features) => {
      const encoded = (features.fullURL.match(/%[0-9A-Fa-f]{2}/g) || []).length;
      return encoded >= 3;
    }
  },
  {
    id: 'LONG_URL',
    name: 'Unusually Long URL',
    description: 'The URL is significantly longer than typical URLs. Excessively long URLs may be used to hide suspicious elements or redirect chains.',
    weight: 6,
    category: 'structure',
    check: (features) => features.urlLength > 75
  },
  {
    id: 'SUSPICIOUS_KEYWORDS',
    name: 'Suspicious Keywords Detected',
    description: 'The URL contains keywords commonly associated with phishing attempts, such as "login", "verify", "account", "secure", "update", or "confirm".',
    weight: 10,
    category: 'content',
    check: (features) => {
      const urlLower = features.fullURL.toLowerCase();
      return phishingKeywords.filter(kw => urlLower.includes(kw)).length >= 2;
    }
  },
  {
    id: 'PORT_NUMBER',
    name: 'Non-Standard Port Number',
    description: 'The URL specifies a non-standard port number. Legitimate websites typically use standard ports (80 for HTTP, 443 for HTTPS).',
    weight: 8,
    category: 'structure',
    check: (features) => features.port !== '' && features.port !== '80' && features.port !== '443'
  },
  {
    id: 'PUNYCODE_DOMAIN',
    name: 'Punycode/IDN Domain',
    description: 'The domain contains internationalized characters (punycode). This technique is used in homograph attacks where characters from different scripts look similar to Latin characters.',
    weight: 14,
    category: 'domain',
    check: (features) => features.hostname.includes('xn--')
  },
  {
    id: 'DOUBLE_EXTENSION',
    name: 'Double File Extension',
    description: 'The URL path contains what appears to be a double file extension (e.g., .pdf.exe), which is a common technique to disguise malicious files.',
    weight: 12,
    category: 'path',
    check: (features) =>
      new RegExp(`\\.(${documentExtensions.join('|')})\\.(${executableExtensions.join('|')})$`, 'i')
        .test(features.pathname)
  },
  {
    id: 'LONG_HOSTNAME',
    name: 'Unusually Long Hostname',
    description: 'The hostname is unusually long. Attackers sometimes use very long hostnames to push the actual domain out of the visible area in the browser address bar.',
    weight: 8,
    category: 'domain',
    check: (features) => features.hostname.length > 40
  },
  {
    id: 'DASH_HEAVY_DOMAIN',
    name: 'Dash-Heavy Domain Name',
    description: 'The domain contains multiple hyphens. While not always malicious, domains with excessive hyphens (e.g., secure-login-paypal-verify.com) are often used in phishing.',
    weight: 8,
    category: 'domain',
    check: (features) => {
      const dashes = (features.hostname.match(/-/g) || []).length;
      return dashes >= 3;
    }
  },
  {
    id: 'DATA_URI',
    name: 'Data URI Detected',
    description: 'The URL uses a data: URI scheme, which can embed malicious content directly in the URL without requiring external resources.',
    weight: 20,
    category: 'protocol',
    check: (features) => features.protocol === 'data:'
  },
  {
    id: 'NUMERIC_HOSTNAME',
    name: 'Primarily Numeric Hostname',
    description: 'The hostname is primarily composed of numbers. Legitimate websites rarely use purely numeric domain names.',
    weight: 10,
    category: 'domain',
    check: (features) => {
      if (features.isIP) return false; // already covered by IP_ADDRESS_URL
      const domainName = features.hostname.split('.').slice(0, -1).join('');
      const digits = (domainName.match(/\d/g) || []).length;
      return domainName.length > 0 && digits / domainName.length > 0.6;
    }
  },
  {
    id: 'SUSPICIOUS_PATH_KEYWORDS',
    name: 'Suspicious Path Keywords',
    description: 'The URL path contains keywords commonly associated with credential harvesting pages.',
    weight: 8,
    category: 'path',
    check: (features) => {
      const pathLower = features.pathname.toLowerCase();
      return suspiciousPathKeywords.some(kw => pathLower.includes(kw));
    }
  }
];

export default urlRules;

