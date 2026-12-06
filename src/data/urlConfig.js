/**
 * URL Detection Configuration
 * ===========================
 * DECLARATIVE PROGRAMMING PARADIGM - configuration as data.
 *
 * Reference lists consumed by the declarative rules in `urlRules.js`.
 * Extending detection (a new brand, shortener or keyword) means adding an
 * entry here - no evaluation logic has to change.
 */

/** Brands commonly impersonated in phishing campaigns */
export const trustedBrands = [
  'google', 'facebook', 'apple', 'microsoft', 'amazon', 'paypal', 'netflix',
  'twitter', 'instagram', 'linkedin', 'bankofamerica', 'chase', 'wellsfargo',
  'citi', 'yahoo', 'outlook', 'dropbox', 'icloud', 'whatsapp', 'ebay',
  'hdfc', 'icici', 'sbi', 'paytm'
];

/** Well-known URL shortening services */
export const urlShorteners = [
  'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'buff.ly',
  'adf.ly', 'bl.ink', 'lnkd.in', 'db.tt', 'qr.ae', 'rebrand.ly', 'rb.gy',
  'cutt.ly', 'shorturl.at', 'tiny.cc', 'v.gd', 'x.co', 'yourls.org'
];

/** TLDs disproportionately used for free / throw-away phishing domains */
export const suspiciousTLDs = [
  '.tk', '.ml', '.ga', '.cf', '.gq', '.xyz', '.top', '.work', '.click',
  '.link', '.info', '.biz', '.pw', '.cc', '.ws', '.buzz', '.surf',
  '.monster', '.rest', '.icu'
];

/** Words typical of credential-harvesting URLs */
export const phishingKeywords = [
  'login', 'verify', 'account', 'secure', 'update', 'bank', 'paypal',
  'signin', 'confirm', 'password', 'credential', 'suspend', 'restrict',
  'unlock', 'alert', 'urgent', 'expire', 'validate', 'authenticate'
];

/** Path fragments typical of credential-harvesting pages */
export const suspiciousPathKeywords = [
  'wp-admin', 'wp-login', 'signin', 'login', 'token', 'reset', 'recovery', 'verify'
];

/** Two-label public suffixes, so "bbc.co.uk" is read as domain "bbc", TLD ".co.uk" */
export const twoPartSuffixes = [
  'co.uk', 'org.uk', 'ac.uk', 'gov.uk', 'com.au', 'net.au', 'org.au',
  'co.in', 'net.in', 'org.in', 'ac.in', 'gov.in', 'co.jp', 'com.br',
  'co.nz', 'co.za', 'com.cn', 'com.mx', 'com.sg', 'com.tr'
];

/** Dangerous executable extensions hidden behind a document-looking one */
export const documentExtensions = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'jpg', 'jpeg', 'png', 'txt', 'zip'];
export const executableExtensions = ['exe', 'scr', 'bat', 'cmd', 'js', 'vbs', 'msi', 'jar', 'apk', 'com'];
