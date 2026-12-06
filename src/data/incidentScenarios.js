/**
 * Incident Scenario & Question Definitions
 * ========================================
 * DECLARATIVE PROGRAMMING PARADIGM
 *
 * The six incident categories and every question the form can ask are DATA.
 * The form component and the engine only interpret this structure; adding a
 * question or a category means editing this file, not any UI or logic code.
 *
 * Question fields
 *   id        key used in the answers object
 *   section   'about' | 'shared' | 'impact'  (which form step shows it)
 *   type      'select' | 'multi' | 'text' | 'url'
 *   label     the question text
 *   options   [{ value, label }] for select / multi
 *   exclusive value of a multi option that clears the others (e.g. "none")
 *   required  must be answered when the question is visible
 *   showIf    declarative condition (see utils/conditionUtils.js)
 *
 * SECURITY: no question ever asks for an actual OTP, password, PIN, CVV,
 * card number or account number. Free-text fields are validated to refuse them.
 */

import { is, isOneOf, has } from '../utils/conditionUtils.js';

export const FORM_SECTIONS = [
  { id: 'about', title: 'What happened', hint: 'Tell us which service was involved and how it started.' },
  { id: 'shared', title: 'What was shared or done', hint: 'Select everything that applies. Never type the actual codes, PINs or passwords.' },
  { id: 'impact', title: 'Impact and current status', hint: 'This decides how urgent your recovery plan is.' }
];

const YES_NO_UNSURE = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
  { value: 'unsure', label: 'Not sure' }
];

const NONE = { value: 'none', label: 'None of these' };

// ── Questions asked for every category ─────────────────────────────────────
export const commonQuestions = [
  {
    id: 'provider', section: 'about', type: 'text', required: false,
    label: 'Which bank, app, website or service was involved? (optional)',
    placeholder: 'e.g. a bank, payment app, shopping site or social platform',
    help: 'Used only to look up official support resources. It is not verified as the real organisation.'
  },
  {
    id: 'websiteUrl', section: 'about', type: 'url', required: false,
    label: 'Website or link involved (optional)',
    placeholder: 'https://… (analysed as text only, never opened)',
    help: 'Never opened or fetched. Only the domain is saved if you save the result.'
  },
  {
    id: 'moneyLost', section: 'impact', type: 'select', required: true,
    label: 'Has any money been lost or paid?', options: YES_NO_UNSURE
  },
  {
    id: 'lossTime', section: 'impact', type: 'select', required: true, showIf: is('moneyLost', 'yes'),
    label: 'Approximately when did the payment happen?',
    options: [
      { value: 'within1h', label: 'Within the last hour' },
      { value: 'within24h', label: 'Within the last 24 hours' },
      { value: 'within3d', label: '1–3 days ago' },
      { value: 'older', label: 'More than 3 days ago' }
    ]
  },
  {
    id: 'paymentMethod', section: 'impact', type: 'select', required: true, showIf: is('moneyLost', 'yes'),
    label: 'How was the money paid or taken?',
    options: [
      { value: 'upi', label: 'UPI' },
      { value: 'debit_card', label: 'Debit card' },
      { value: 'credit_card', label: 'Credit card' },
      { value: 'netbanking', label: 'Net banking' },
      { value: 'bank_transfer', label: 'Bank transfer (NEFT / IMPS / RTGS)' },
      { value: 'wallet', label: 'Wallet' },
      { value: 'crypto', label: 'Cryptocurrency' },
      { value: 'other', label: 'Other / not sure' }
    ]
  },
  {
    id: 'accountAccess', section: 'impact', type: 'select', required: true,
    label: 'Can you still sign in to the affected account or use the affected device?',
    options: [
      { value: 'full', label: 'Yes, normal access' },
      { value: 'unsure', label: 'Access works but something looks wrong' },
      { value: 'locked', label: 'No, I am locked out or access was changed' },
      { value: 'na', label: 'Not applicable' }
    ]
  },
  {
    id: 'ongoing', section: 'impact', type: 'select', required: true,
    label: 'Is suspicious activity or contact still continuing?',
    options: [
      { value: 'yes', label: 'Yes, still being contacted or activity continues' },
      { value: 'no', label: 'No, it has stopped' },
      { value: 'unsure', label: 'Not sure' }
    ]
  }
];

// ── The six scenarios ──────────────────────────────────────────────────────
const incidentScenarios = [
  {
    id: 'banking',
    label: 'Banking & UPI fraud',
    icon: 'lock',
    summary: 'Shared an OTP or UPI PIN, approved a payment request, or saw a transaction you did not make.',
    providerLabel: 'Bank or payment app',
    questions: [
      {
        id: 'incidentType', section: 'about', type: 'select', required: true,
        label: 'What best describes what happened?',
        options: [
          { value: 'otp_request', label: 'Someone asked for an OTP and I shared it' },
          { value: 'fake_link', label: 'I clicked a fake bank or refund link' },
          { value: 'fake_care', label: 'A fake customer-care representative contacted me' },
          { value: 'qr_collect', label: 'I scanned a QR code or approved a payment request' },
          { value: 'unauthorised_txn', label: 'I noticed a transaction I did not make' },
          { value: 'other', label: 'Something else' }
        ]
      },
      {
        id: 'sharedItems', section: 'shared', type: 'multi', required: true, exclusive: 'none',
        label: 'What did you share?',
        options: [
          { value: 'otp', label: 'An OTP' },
          { value: 'upi_pin', label: 'My UPI PIN' },
          { value: 'card_details', label: 'Card details (number, expiry or CVV)' },
          { value: 'netbank_password', label: 'Net-banking or app password' },
          NONE
        ]
      },
      {
        id: 'otpPurpose', section: 'shared', type: 'select', required: true, showIf: has('sharedItems', 'otp'),
        label: 'What was the OTP for?',
        help: 'The risk depends on what the OTP authorises, so the purpose matters.',
        options: [
          { value: 'transaction', label: 'Approving a payment or transaction' },
          { value: 'login', label: 'Logging in to an account or app' },
          { value: 'reset', label: 'Resetting a password or PIN' },
          { value: 'unknown', label: 'I do not know what it was for' }
        ]
      },
      {
        id: 'actionsTaken', section: 'shared', type: 'multi', required: true, exclusive: 'none',
        label: 'Did you do any of the following?',
        options: [
          { value: 'collect_approved', label: 'Approved a collect / payment request in my UPI app' },
          { value: 'qr_scanned', label: 'Scanned a QR code and entered my PIN' },
          { value: 'called_fake_care', label: 'Called a number from a message or search result' },
          { value: 'installed_app', label: 'Installed an app or shared my screen' },
          NONE
        ]
      }
    ]
  },
  {
    id: 'shopping',
    label: 'Online shopping & marketplace scam',
    icon: 'link',
    summary: 'Paid a fake website or seller, never received the product, or got a fake refund or delivery message.',
    providerLabel: 'Shopping site or marketplace',
    questions: [
      {
        id: 'incidentType', section: 'about', type: 'select', required: true,
        label: 'What best describes what happened?',
        options: [
          { value: 'fake_site', label: 'I bought from a fake or unfamiliar shopping website' },
          { value: 'seller_nodelivery', label: 'A seller took payment and did not deliver' },
          { value: 'fake_refund', label: 'I received a fake refund link or message' },
          { value: 'fake_delivery', label: 'I received a fake delivery or customs-fee notification' },
          { value: 'outside_platform', label: 'I was asked to pay outside the marketplace' },
          { value: 'other', label: 'Something else' }
        ]
      },
      {
        id: 'sharedItems', section: 'shared', type: 'multi', required: true, exclusive: 'none',
        label: 'What did you share?',
        options: [
          { value: 'card_details', label: 'Card details (number, expiry or CVV)' },
          { value: 'otp', label: 'An OTP' },
          { value: 'account_credentials', label: 'My shopping-account password' },
          NONE
        ]
      },
      {
        id: 'delivered', section: 'impact', type: 'select', required: true, showIf: is('moneyLost', 'yes'),
        label: 'Was the product delivered?',
        options: [
          { value: 'not_delivered', label: 'No, nothing arrived' },
          { value: 'wrong_item', label: 'Something arrived but it is not what I ordered' },
          { value: 'pending', label: 'Delivery is still pending' },
          { value: 'delivered', label: 'Yes, it was delivered' }
        ]
      },
      {
        id: 'extraMoney', section: 'impact', type: 'select', required: true, showIf: is('moneyLost', 'yes'),
        label: 'Has the seller asked for additional money (fees, tax, release charges)?',
        options: YES_NO_UNSURE
      }
    ]
  },
  {
    id: 'phishing',
    label: 'Phishing & account takeover',
    icon: 'key',
    summary: 'Entered a password on a suspicious page, shared an OTP with a stranger, or someone else used your account.',
    providerLabel: 'Account or service',
    questions: [
      {
        id: 'accountType', section: 'about', type: 'select', required: true,
        label: 'Which kind of account is involved?',
        options: [
          { value: 'email', label: 'Email account' },
          { value: 'instagram', label: 'Instagram' },
          { value: 'facebook', label: 'Facebook' },
          { value: 'whatsapp', label: 'WhatsApp' },
          { value: 'shopping', label: 'Shopping account' },
          { value: 'other', label: 'Another service' }
        ]
      },
      {
        id: 'incidentType', section: 'about', type: 'select', required: true,
        label: 'What best describes what happened?',
        options: [
          { value: 'fake_login', label: 'I used a fake login page' },
          { value: 'suspicious_message', label: 'I received a suspicious email or SMS' },
          { value: 'fake_verification', label: 'I responded to a fake social-media verification' },
          { value: 'otp_stranger', label: 'I shared an OTP with someone I do not know' },
          { value: 'accessed_by_other', label: 'Someone else seems to have used my account' },
          { value: 'other', label: 'Something else' }
        ]
      },
      {
        id: 'actionsTaken', section: 'shared', type: 'multi', required: true, exclusive: 'none',
        label: 'Did you do any of the following?',
        options: [
          { value: 'clicked_link', label: 'Clicked the link' },
          { value: 'entered_password', label: 'Entered my password on the page' },
          { value: 'shared_otp', label: 'Shared an OTP or verification code' },
          { value: 'approved_prompt', label: 'Approved a login or two-factor prompt' },
          NONE
        ]
      },
      {
        id: 'passwordReused', section: 'shared', type: 'select', required: true, showIf: has('actionsTaken', 'entered_password'),
        label: 'Do you use the same or a similar password on other accounts?', options: YES_NO_UNSURE
      },
      {
        id: 'recoveryChanged', section: 'impact', type: 'select', required: true,
        showIf: isOneOf('accountAccess', ['locked', 'unsure']),
        label: 'Were your recovery email, phone number or password changed without you?', options: YES_NO_UNSURE
      },
      {
        id: 'unknownLogins', section: 'impact', type: 'select', required: true,
        label: 'Do you see unknown logins, devices or sent messages?', options: YES_NO_UNSURE
      }
    ]
  },
  {
    id: 'job',
    label: 'Job & task scams',
    icon: 'file',
    summary: 'Work-from-home or Telegram task offers, registration fees, or payments demanded to unlock earnings.',
    providerLabel: 'Company, agency or platform named',
    questions: [
      {
        id: 'channel', section: 'about', type: 'select', required: true,
        label: 'Where did the offer reach you?',
        options: [
          { value: 'whatsapp', label: 'WhatsApp' },
          { value: 'telegram', label: 'Telegram' },
          { value: 'website', label: 'A website or job portal' },
          { value: 'email', label: 'Email' },
          { value: 'social', label: 'Social media' },
          { value: 'sms_call', label: 'SMS or phone call' }
        ]
      },
      {
        id: 'incidentType', section: 'about', type: 'select', required: true,
        label: 'What best describes the offer?',
        options: [
          { value: 'task_scam', label: 'Paid tasks (liking, rating, reviewing)' },
          { value: 'registration_fee', label: 'A job that asked for a registration or training fee' },
          { value: 'fake_agency', label: 'A fake recruitment agency' },
          { value: 'investment', label: 'Investment or commission opportunity' },
          { value: 'other', label: 'Something else' }
        ]
      },
      {
        id: 'feeReason', section: 'impact', type: 'select', required: true, showIf: is('moneyLost', 'yes'),
        label: 'What was the payment for?',
        options: [
          { value: 'registration', label: 'Registration or joining fee' },
          { value: 'verification', label: 'Verification or security deposit' },
          { value: 'withdrawal', label: 'Fee to withdraw or unlock earnings' },
          { value: 'task_deposit', label: 'Deposit to continue or upgrade tasks' },
          { value: 'other', label: 'Other' }
        ]
      },
      {
        id: 'sharedItems', section: 'shared', type: 'multi', required: true, exclusive: 'none',
        label: 'What did you share?',
        options: [
          { value: 'id_documents', label: 'Identity documents (Aadhaar, PAN, passport, selfie)' },
          { value: 'bank_details', label: 'Bank or payment details' },
          { value: 'otp', label: 'An OTP' },
          NONE
        ]
      },
      {
        id: 'installedApp', section: 'shared', type: 'select', required: true,
        label: 'Were you asked to install an application, and did you?',
        options: [
          { value: 'no', label: 'No app was involved' },
          { value: 'installed', label: 'Yes, I installed it' },
          { value: 'declined', label: 'I was asked but did not install it' }
        ]
      }
    ]
  },
  {
    id: 'impersonation',
    label: 'Impersonation & digital-arrest scams',
    icon: 'alert',
    summary: 'Someone posing as police, officials, a bank or a courier threatened you or demanded money or documents.',
    providerLabel: 'Organisation the caller claimed to represent',
    questions: [
      {
        id: 'claimedIdentity', section: 'about', type: 'select', required: true,
        label: 'Who did the person claim to be?',
        options: [
          { value: 'police', label: 'Police, CBI or another investigating agency' },
          { value: 'government', label: 'Government department (customs, tax, telecom, narcotics)' },
          { value: 'bank', label: 'Bank or payment-app support' },
          { value: 'courier', label: 'Courier or delivery company' },
          { value: 'other', label: 'Someone else' }
        ]
      },
      {
        id: 'channel', section: 'about', type: 'select', required: true,
        label: 'How did they contact you?',
        options: [
          { value: 'call', label: 'Phone call' },
          { value: 'video_call', label: 'Video call' },
          { value: 'sms', label: 'SMS' },
          { value: 'messaging_app', label: 'Messaging app' }
        ]
      },
      {
        id: 'incidentType', section: 'about', type: 'select', required: true,
        label: 'What did they say or demand?',
        options: [
          { value: 'criminal_case', label: 'Said I am involved in a criminal case or parcel/drug case' },
          { value: 'account_misuse', label: 'Said my account or number is being misused' },
          { value: 'pay_to_clear', label: 'Demanded money to clear a problem' },
          { value: 'documents', label: 'Demanded documents or personal details' },
          { value: 'other', label: 'Something else' }
        ]
      },
      {
        id: 'pressureTactics', section: 'shared', type: 'multi', required: true, exclusive: 'none',
        label: 'Which pressure tactics were used?',
        options: [
          { value: 'threat_arrest', label: 'Threats of arrest or legal action' },
          { value: 'stay_on_call', label: 'Told to stay on the call or video' },
          { value: 'secrecy', label: 'Told not to tell family, bank or police' },
          { value: 'urgent_payment', label: 'Urgent demand to transfer money' },
          NONE
        ]
      },
      {
        id: 'sharedItems', section: 'shared', type: 'multi', required: true, exclusive: 'none',
        label: 'What did you share or do?',
        options: [
          { value: 'id_documents', label: 'Identity documents or photos' },
          { value: 'otp', label: 'An OTP' },
          { value: 'bank_details', label: 'Bank or card details' },
          { value: 'remote_access', label: 'Installed an app or shared my screen' },
          NONE
        ]
      }
    ]
  },
  {
    id: 'malicious-app',
    label: 'Malicious apps & remote-access scams',
    icon: 'eye',
    summary: 'Installed a suspicious APK, a fake support app or a remote-access tool, or granted risky permissions.',
    providerLabel: 'Who asked you to install it',
    questions: [
      {
        id: 'incidentType', section: 'about', type: 'select', required: true,
        label: 'What best describes what happened?',
        options: [
          { value: 'apk_message', label: 'I installed an APK received on WhatsApp or SMS' },
          { value: 'fake_support_app', label: 'I installed a fake customer-support app' },
          { value: 'remote_access_app', label: 'I installed a remote-access or screen-sharing app' },
          { value: 'screen_share', label: 'I was asked to share my screen' },
          { value: 'unknown_permissions', label: 'An unknown app is asking for many permissions' },
          { value: 'other', label: 'Something else' }
        ]
      },
      {
        id: 'appName', section: 'about', type: 'text', required: false,
        label: 'Name of the app (optional)', placeholder: 'e.g. the name shown on the app icon',
        help: 'Helps you describe it in a report. Not looked up or verified.'
      },
      {
        id: 'source', section: 'about', type: 'select', required: true,
        label: 'Where did the app come from?',
        options: [
          { value: 'apk_message', label: 'An APK file or link sent in a message' },
          { value: 'apk_website', label: 'An APK downloaded from a website' },
          { value: 'support_agent', label: 'A caller or agent told me to install it' },
          { value: 'official_store', label: 'An official app store' },
          { value: 'unknown', label: 'Not sure' }
        ]
      },
      {
        id: 'installed', section: 'shared', type: 'select', required: true,
        label: 'Did you install it?', options: YES_NO_UNSURE
      },
      {
        id: 'permissions', section: 'shared', type: 'multi', required: true, exclusive: 'none',
        showIf: isOneOf('installed', ['yes', 'unsure']),
        label: 'Which permissions did you grant?',
        options: [
          { value: 'accessibility', label: 'Accessibility service' },
          { value: 'screen_sharing', label: 'Screen sharing or recording' },
          { value: 'device_admin', label: 'Device administrator' },
          { value: 'sms_access', label: 'SMS or call access' },
          { value: 'overlay', label: 'Display over other apps' },
          { value: 'unsure', label: 'Not sure' },
          NONE
        ]
      },
      {
        id: 'stillInstalled', section: 'shared', type: 'select', required: true, showIf: is('installed', 'yes'),
        label: 'Is the app still installed?', options: YES_NO_UNSURE
      },
      {
        id: 'sharedItems', section: 'shared', type: 'multi', required: true, exclusive: 'none',
        label: 'Did you share credentials or approve anything while it was installed?',
        options: [
          { value: 'banking_credentials', label: 'Banking or UPI credentials' },
          { value: 'otp', label: 'An OTP' },
          { value: 'approved_transactions', label: 'Approved payments or transactions' },
          NONE
        ]
      }
    ]
  }
];

export const SECTION_ORDER = FORM_SECTIONS.map(s => s.id);

export default incidentScenarios;
