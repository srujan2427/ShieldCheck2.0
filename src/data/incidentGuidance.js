/**
 * Evidence Checklists & Prevention Guidance
 * =========================================
 * DECLARATIVE PROGRAMMING PARADIGM
 *
 * Both lists are conditional data: an item appears only when its `when`
 * condition matches the user's answers (see utils/conditionUtils.js).
 */

import { is, has, hasAny, any } from '../utils/conditionUtils.js';

export const evidenceItems = [
  // Every category
  { id: 'E_MESSAGES', scenarios: ['*'], when: null,
    text: 'Screenshots of the messages, chats, emails or call log, showing the sender\'s number, ID or address and the date and time.' },
  { id: 'E_PAYMENT', scenarios: ['*'], when: is('moneyLost', 'yes'),
    text: 'Payment proof: transaction ID or UTR, date and time, amount, receiver name, UPI ID or account, and your bank statement entry.' },
  { id: 'E_LINK', scenarios: ['*'], when: { q: 'websiteUrl', answered: true },
    text: 'The link or website address you were given. Copy it as text; do not open it again.' },
  { id: 'E_NOTES', scenarios: ['*'], when: null,
    text: 'A short written timeline: what happened, when, and what you shared or did, written while you remember clearly.' },

  // Banking
  { id: 'E_BANK_ALERTS', scenarios: ['banking'], when: any(is('moneyLost', 'yes'), has('sharedItems', 'otp')),
    text: 'Bank SMS and email alerts, including OTP messages (keep the message but never share the code) and any "password changed" notices.' },
  { id: 'E_BANK_COMPLAINT', scenarios: ['banking'], when: is('moneyLost', 'yes'),
    text: 'The complaint or reference number given by your bank, and the name or ID of the person you spoke to.' },

  // Shopping
  { id: 'E_ORDER', scenarios: ['shopping'], when: null,
    text: 'Order confirmation, invoice, product listing screenshots and the seller\'s name, profile or store link.' },
  { id: 'E_SELLER_CHAT', scenarios: ['shopping'], when: null,
    text: 'The full conversation with the seller, including any request to pay outside the platform.' },

  // Phishing
  { id: 'E_LOGIN_ALERTS', scenarios: ['phishing'], when: null,
    text: 'Security alert emails or notifications, login activity screens and any "new device" or "password changed" notices.' },
  { id: 'E_PHISH_MESSAGE', scenarios: ['phishing'], when: null,
    text: 'The original phishing email or SMS, with sender address and full headers if it was an email.' },

  // Job
  { id: 'E_JOB_AD', scenarios: ['job'], when: null,
    text: 'The job advertisement, the recruiter\'s profile or number, and any "offer letter" or task screenshots.' },
  { id: 'E_JOB_PAYMENTS', scenarios: ['job'], when: is('moneyLost', 'yes'),
    text: 'Every payment receipt and the fee names they used (registration, verification, withdrawal).' },
  { id: 'E_JOB_DOCS', scenarios: ['job'], when: has('sharedItems', 'id_documents'),
    text: 'A list of which identity documents you sent, to whom, and when.' },

  // Impersonation
  { id: 'E_CALL_DETAILS', scenarios: ['impersonation'], when: null,
    text: 'Call log entries, the numbers or IDs used, the names and ranks claimed, and screenshots of any video-call screen or documents shown.' },
  { id: 'E_IMP_DOCS', scenarios: ['impersonation'], when: hasAny('sharedItems', ['id_documents', 'bank_details']),
    text: 'A list of which documents or details you shared with them.' },

  // Malicious apps
  { id: 'E_APP_INFO', scenarios: ['malicious-app'], when: null,
    text: 'Screenshots of the app\'s name, icon, app-info page and permissions, taken before removing it.' },
  { id: 'E_APP_SOURCE', scenarios: ['malicious-app'], when: null,
    text: 'The message, link or website that delivered the app, and the name of the APK file if you still have it.' },
  { id: 'E_APP_ACTIVITY', scenarios: ['malicious-app'], when: any(has('sharedItems', 'approved_transactions'), is('moneyLost', 'yes')),
    text: 'Notes and screenshots of any unusual device behaviour or transactions that happened while the app was installed.' }
];

export const preventionItems = [
  { id: 'P_OTP', scenarios: ['banking', 'phishing', 'shopping', 'job', 'impersonation', 'malicious-app'], when: null,
    text: 'OTPs, PINs, CVVs and passwords are never needed by a genuine bank, agency or support team. Never read them out or type them for someone who contacted you.' },
  { id: 'P_BANK_CHANNEL', scenarios: ['banking'], when: null,
    text: 'Save your bank\'s official contact details from its app or card now, so you never need to search for them during a panic.' },
  { id: 'P_UPI', scenarios: ['banking'], when: null,
    text: 'You enter a UPI PIN only to send money. If a screen asks for it to "receive" money or a refund, stop.' },
  { id: 'P_LIMITS', scenarios: ['banking'], when: null,
    text: 'Keep transaction alerts on and set sensible daily limits for UPI and cards.' },
  { id: 'P_SHOP_PLATFORM', scenarios: ['shopping'], when: null,
    text: 'Pay inside the marketplace and avoid sellers who ask to move the deal to chat or a direct transfer.' },
  { id: 'P_SHOP_SITE', scenarios: ['shopping'], when: null,
    text: 'Be wary of very low prices on unfamiliar sites. Check the site\'s address and use a card or method that offers dispute options.' },
  { id: 'P_PHISH_TYPE', scenarios: ['phishing'], when: null,
    text: 'Open accounts from the official app or by typing the address yourself, not from links in messages.' },
  { id: 'P_PHISH_2FA', scenarios: ['phishing'], when: null,
    text: 'Use two-factor authentication on email first, then on social media and shopping accounts, and use a unique password for each.' },
  { id: 'P_JOB_FEE', scenarios: ['job'], when: null,
    text: 'Treat any job that asks you to pay a fee, a deposit or to "unlock" earnings as a warning sign.' },
  { id: 'P_JOB_CHECK', scenarios: ['job'], when: null,
    text: 'Check a company through its own official website and contact details before sharing documents or bank details.' },
  { id: 'P_IMP_AUTH', scenarios: ['impersonation'], when: null,
    text: 'Genuine authorities do not threaten arrest by video call or ask you to move money to a "safe" account. End the call and verify independently.' },
  { id: 'P_IMP_TALK', scenarios: ['impersonation'], when: null,
    text: 'Pressure to keep a call secret is a warning sign. Talk to someone you trust before acting.' },
  { id: 'P_APP_STORE', scenarios: ['malicious-app'], when: null,
    text: 'Install apps only from the official store, and never install an APK sent through a message.' },
  { id: 'P_APP_REMOTE', scenarios: ['malicious-app', 'banking', 'impersonation'], when: null,
    text: 'Never install a screen-sharing or remote-access app because a caller asked you to, and never grant Accessibility access to an app you do not fully trust.' },
  { id: 'P_CHECK_MESSAGES', scenarios: ['*'], when: null,
    text: 'Paste suspicious messages into ShieldCheck\'s Message Detector and links into the URL Investigator before you interact with them.' }
];
