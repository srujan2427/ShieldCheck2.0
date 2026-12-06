/**
 * Verified Support Resources — curated local knowledge base
 * =========================================================
 * DECLARATIVE PROGRAMMING PARADIGM
 *
 * RULES FOR THIS FILE
 *  - Only official company or government domains.
 *  - No support phone numbers, e-mail addresses or deep complaint links are
 *    invented. Where a deep link was not confirmed, the official DOMAIN ROOT
 *    is listed and `note` tells the user which section to open.
 *  - The only number listed is the national financial cyber-fraud helpline
 *    1930, which the user asked ShieldCheck to surface.
 *
 * `verification`
 *   'search-checked'   the page was confirmed via a web search on 2026-11-22
 *   'official-domain'  well-known official domain root, not individually re-checked
 * Both should still be re-checked by maintainers before release; official
 * pages move.
 *
 * Matching a typed name to a provider is an ASSISTIVE guess made by
 * utils/supportUtils.js. A user-entered name or website is never treated as
 * proof of identity.
 */

import { is, isOneOf, hasAny, any, all } from '../utils/conditionUtils.js';

const FRAUD_SCENARIOS = ['banking', 'shopping', 'phishing', 'job', 'impersonation', 'malicious-app'];

/** Government / national resources, shown only in the situations in `when`. */
export const nationalResources = [
  {
    id: 'N_CYBERCRIME_PORTAL', label: 'National Cyber Crime Reporting Portal',
    url: 'https://cybercrime.gov.in/', verification: 'search-checked',
    note: 'Official portal to report cyber crime, including online financial fraud.',
    scenarios: FRAUD_SCENARIOS,
    when: any(is('moneyLost', 'yes'), is('accountAccess', 'locked'), is('ongoing', 'yes'), isOneOf('level', ['High Risk', 'Critical Risk']))
  },
  {
    id: 'N_HELPLINE_1930', label: 'Financial cyber-fraud helpline: 1930',
    url: null, phone: '1930', verification: 'search-checked',
    note: 'National helpline for reporting financial cyber fraud in India. Call as soon as possible after an unauthorised payment.',
    scenarios: FRAUD_SCENARIOS,
    when: is('moneyLost', 'yes')
  },
  {
    id: 'N_CHAKSHU', label: 'Sanchar Saathi: report suspected fraud communication (Chakshu)',
    url: 'https://sancharsaathi.gov.in/sfc/', verification: 'search-checked',
    note: 'Department of Telecommunications facility to report suspicious calls, SMS and messages.',
    scenarios: ['banking', 'job', 'impersonation', 'phishing'],
    when: any(isOneOf('channel', ['call', 'sms', 'sms_call', 'messaging_app', 'video_call', 'whatsapp', 'telegram']), is('incidentType', 'fake_care'), is('incidentType', 'fake_link'), is('incidentType', 'suspicious_message'))
  },
  {
    id: 'N_NPCI_DISPUTE', label: 'NPCI: UPI dispute redressal mechanism',
    url: 'https://npci.org.in/what-we-do/upi/dispute-redressal-mechanism', verification: 'search-checked',
    note: 'Explains how to escalate a UPI complaint after raising it with your app and bank.',
    scenarios: ['banking', 'shopping', 'job', 'impersonation', 'malicious-app', 'phishing'],
    when: all(is('moneyLost', 'yes'), is('paymentMethod', 'upi'))
  },
  {
    id: 'N_RBI', label: 'Reserve Bank of India: consumer education and complaints',
    url: 'https://www.rbi.org.in/', verification: 'official-domain',
    note: 'Open the section for consumer complaints or the Ombudsman. Approach your bank first.',
    scenarios: ['banking', 'shopping'],
    when: is('moneyLost', 'yes')
  },
  {
    id: 'N_CONSUMER', label: 'National Consumer Helpline',
    url: 'https://consumerhelpline.gov.in/', verification: 'official-domain',
    note: 'For non-delivery, wrong items and unfair practices by sellers.',
    scenarios: ['shopping'],
    when: all(is('moneyLost', 'yes'), isOneOf('delivered', ['not_delivered', 'wrong_item', 'pending']))
  },
  {
    id: 'N_UIDAI', label: 'UIDAI (Aadhaar): official website',
    url: 'https://uidai.gov.in/', verification: 'official-domain',
    note: 'Look for the option to lock biometrics if you shared Aadhaar documents.',
    scenarios: ['job', 'impersonation'],
    when: hasAny('sharedItems', ['id_documents'])
  }
];

/**
 * Providers. A provider matches when the normalised user text contains one of
 * its `aliases` as a whole word or phrase. `officialDomains` is used only to
 * COMPARE a user-entered website with the known domain; a mismatch is
 * "not confirmed", never "fraudulent".
 */
export const providers = [
  // Banks
  { id: 'sbi', name: 'State Bank of India', kind: 'bank', aliases: ['sbi', 'state bank of india', 'yono'], officialDomains: ['sbi.co.in', 'onlinesbi.sbi'], resources: [{ label: 'State Bank of India: official website', url: 'https://sbi.co.in/', note: 'Open Contact Us or Customer Care from the official site or YONO app.' }] },
  { id: 'hdfc', name: 'HDFC Bank', kind: 'bank', aliases: ['hdfc', 'hdfc bank'], officialDomains: ['hdfcbank.com', 'hdfc.bank.in'], resources: [{ label: 'HDFC Bank: official website', url: 'https://www.hdfcbank.com/', note: 'Open Contact Us or the Report Fraud section from the official site or app.' }] },
  { id: 'icici', name: 'ICICI Bank', kind: 'bank', aliases: ['icici', 'icici bank'], officialDomains: ['icicibank.com'], resources: [{ label: 'ICICI Bank: official website', url: 'https://www.icicibank.com/', note: 'Open Customer Care or the fraud-reporting section from the official site or app.' }] },
  { id: 'axis', name: 'Axis Bank', kind: 'bank', aliases: ['axis', 'axis bank'], officialDomains: ['axisbank.com', 'axis.bank.in'], resources: [{ label: 'Axis Bank: official website', url: 'https://www.axisbank.com/', note: 'Open Customer Care from the official site or app.' }] },
  { id: 'kotak', name: 'Kotak Mahindra Bank', kind: 'bank', aliases: ['kotak', 'kotak mahindra', 'kotak bank'], officialDomains: ['kotak.com'], resources: [{ label: 'Kotak Mahindra Bank: official website', url: 'https://www.kotak.com/', note: 'Open Contact Us from the official site or app.' }] },
  { id: 'pnb', name: 'Punjab National Bank', kind: 'bank', aliases: ['pnb', 'punjab national bank'], officialDomains: ['pnbindia.in'], resources: [{ label: 'Punjab National Bank: official website', url: 'https://www.pnbindia.in/', note: 'Open the Contact Us section.' }] },
  { id: 'bob', name: 'Bank of Baroda', kind: 'bank', aliases: ['bank of baroda', 'baroda'], officialDomains: ['bankofbaroda.in', 'bankofbaroda.com'], resources: [{ label: 'Bank of Baroda: official website', url: 'https://www.bankofbaroda.in/', note: 'Open the Contact Us section.' }] },
  { id: 'canara', name: 'Canara Bank', kind: 'bank', aliases: ['canara', 'canara bank'], officialDomains: ['canarabank.com'], resources: [{ label: 'Canara Bank: official website', url: 'https://canarabank.com/', note: 'Open the Contact Us section.' }] },
  { id: 'union', name: 'Union Bank of India', kind: 'bank', aliases: ['union bank', 'union bank of india'], officialDomains: ['unionbankofindia.co.in'], resources: [{ label: 'Union Bank of India: official website', url: 'https://www.unionbankofindia.co.in/', note: 'Open the Contact Us section.' }] },

  // Payment apps
  { id: 'gpay', name: 'Google Pay', kind: 'payment', aliases: ['google pay', 'gpay', 'g pay', 'tez'], officialDomains: ['pay.google.com', 'support.google.com'], resources: [{ label: 'Google Pay Help', url: 'https://support.google.com/pay', note: 'Use the in-app Help for payment disputes.' }] },
  { id: 'phonepe', name: 'PhonePe', kind: 'payment', aliases: ['phonepe', 'phone pe'], officialDomains: ['phonepe.com'], resources: [{ label: 'PhonePe: official website', url: 'https://www.phonepe.com/', note: 'Use the Help or Report an Issue option inside the app.' }] },
  { id: 'paytm', name: 'Paytm', kind: 'payment', aliases: ['paytm'], officialDomains: ['paytm.com'], resources: [{ label: 'Paytm: official website', url: 'https://paytm.com/', note: 'Use the 24x7 Help option inside the app.' }] },
  { id: 'bhim', name: 'BHIM (NPCI)', kind: 'payment', aliases: ['bhim', 'bhim upi'], officialDomains: ['bhimupi.org.in', 'npci.org.in'], resources: [{ label: 'BHIM: official website', url: 'https://www.bhimupi.org.in/', note: 'Use the Help section in the BHIM app.' }] },

  // Marketplaces
  { id: 'amazon', name: 'Amazon India', kind: 'marketplace', aliases: ['amazon', 'amazon india', 'amazon pay'], officialDomains: ['amazon.in', 'amazon.com'], resources: [{ label: 'Amazon India: official website', url: 'https://www.amazon.in/', note: 'Open Customer Service or Help from your account.' }] },
  { id: 'flipkart', name: 'Flipkart', kind: 'marketplace', aliases: ['flipkart'], officialDomains: ['flipkart.com'], resources: [{ label: 'Flipkart: official website', url: 'https://www.flipkart.com/', note: 'Open Help Centre from your account.' }] },
  { id: 'meesho', name: 'Meesho', kind: 'marketplace', aliases: ['meesho'], officialDomains: ['meesho.com'], resources: [{ label: 'Meesho: official website', url: 'https://www.meesho.com/', note: 'Use Help and Support in the official app.' }] },
  { id: 'olx', name: 'OLX', kind: 'marketplace', aliases: ['olx'], officialDomains: ['olx.in'], resources: [{ label: 'OLX India: official website', url: 'https://www.olx.in/', note: 'Open Help or Safety tips in the official app.' }] },

  // Social & messaging
  { id: 'instagram', name: 'Instagram', kind: 'social', aliases: ['instagram', 'insta'], officialDomains: ['instagram.com'], resources: [{ label: 'Instagram Help Centre', url: 'https://help.instagram.com/', note: 'Search for "hacked account" in the help centre.' }] },
  { id: 'facebook', name: 'Facebook', kind: 'social', aliases: ['facebook'], officialDomains: ['facebook.com'], resources: [{ label: 'Facebook Help Centre', url: 'https://www.facebook.com/help/', note: 'Search for "hacked account" in the help centre.' }] },
  { id: 'whatsapp', name: 'WhatsApp', kind: 'social', aliases: ['whatsapp', 'whats app'], officialDomains: ['whatsapp.com'], resources: [{ label: 'WhatsApp Help Centre', url: 'https://faq.whatsapp.com/', note: 'Search for "stolen account" or "hacked account".' }] },
  { id: 'telegram', name: 'Telegram', kind: 'social', aliases: ['telegram'], officialDomains: ['telegram.org', 't.me'], resources: [{ label: 'Telegram: official website', url: 'https://telegram.org/', note: 'Use the report option in the app and open the FAQ for account help.' }] },

  // Email & platform accounts
  { id: 'google', name: 'Google account / Gmail', kind: 'email', aliases: ['google', 'gmail', 'google account'], officialDomains: ['google.com', 'accounts.google.com'], resources: [{ label: 'Google Account Help', url: 'https://support.google.com/accounts', note: 'Use the account-recovery help for a hacked or locked account.' }] },
  { id: 'microsoft', name: 'Microsoft account / Outlook', kind: 'email', aliases: ['microsoft', 'outlook', 'hotmail', 'microsoft account'], officialDomains: ['microsoft.com', 'live.com', 'outlook.com'], resources: [{ label: 'Microsoft Support', url: 'https://support.microsoft.com/', note: 'Search for "recover a hacked account".' }] },
  { id: 'apple', name: 'Apple ID', kind: 'email', aliases: ['apple', 'apple id', 'icloud'], officialDomains: ['apple.com', 'icloud.com'], resources: [{ label: 'Apple Support', url: 'https://support.apple.com/', note: 'Search for Apple ID account security help.' }] }
];

export const GENERIC_PROVIDER_GUIDANCE =
  'ShieldCheck could not confidently match this name to a provider in its curated list. ' +
  'Open the provider\'s official app, or type its official website address yourself, and use the Help, Support or Report Fraud option there. ' +
  'Do not use a link or phone number from a message or an advertisement.';
