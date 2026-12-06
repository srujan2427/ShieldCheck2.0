/**
 * Incident Risk & Urgency Rules
 * =============================
 * DECLARATIVE PROGRAMMING PARADIGM
 *
 * Urgency is NOT a hidden number. It is the sum of the points of the rules
 * below whose `when` condition matches the user's answers. Each rule carries
 * a plain-language `reason` shown to the user and a hedged `possibleRisk`.
 *
 *   scenarios   which categories the rule applies to (['*'] = all)
 *   points      added to the raw score (score is capped at 100)
 *   minLevel    optional floor: the level can never be lower than this
 *   reason      why the rule fired, phrased as a user-reported fact
 *   possibleRisk  what MAY follow if the report is accurate (never a claim)
 *
 * Level thresholds (applied to the capped score) are in LEVEL_BANDS.
 */

import { is, isOneOf, has, all, any } from '../utils/conditionUtils.js';

export const LEVEL_BANDS = [
  { level: 'Critical Risk', min: 70 },
  { level: 'High Risk', min: 45 },
  { level: 'Medium Risk', min: 20 },
  { level: 'Low Risk', min: 0 }
];

export const INCIDENT_LEVELS = ['Low Risk', 'Medium Risk', 'High Risk', 'Critical Risk'];

const incidentRules = [
  // ── Common to every category ────────────────────────────────────────────
  {
    id: 'MONEY_LOST_RECENT', scenarios: ['*'], points: 40, minLevel: 'High Risk',
    when: all(is('moneyLost', 'yes'), isOneOf('lossTime', ['within1h', 'within24h'])),
    reason: 'You reported money was lost within the last 24 hours.',
    possibleRisk: 'Recent fraudulent transfers are the most time-sensitive; prompt reporting may improve the chance of the payment being flagged or held.'
  },
  {
    id: 'MONEY_LOST', scenarios: ['*'], points: 30, minLevel: 'High Risk',
    when: all(is('moneyLost', 'yes'), isOneOf('lossTime', ['within3d', 'older'])),
    reason: 'You reported that money was lost or paid.',
    possibleRisk: 'Recovery of older payments is harder, but reporting is still worthwhile and creates an official record.'
  },
  {
    id: 'MONEY_UNSURE', scenarios: ['*'], points: 8,
    when: is('moneyLost', 'unsure'),
    reason: 'You are not sure whether money was lost.',
    possibleRisk: 'Unnoticed transactions are possible, so statements should be checked.'
  },
  {
    id: 'ACCESS_LOCKED', scenarios: ['*'], points: 25, minLevel: 'High Risk',
    when: is('accountAccess', 'locked'),
    reason: 'You reported being locked out or that access was changed.',
    possibleRisk: 'Someone else may control the account, or the service may have locked it as a precaution. This has not been verified.'
  },
  {
    id: 'ACCESS_ODD', scenarios: ['*'], points: 8,
    when: is('accountAccess', 'unsure'),
    reason: 'You reported that access works but something looks wrong.',
    possibleRisk: 'Unexpected behaviour can be an early sign of misuse, or may have an ordinary cause.'
  },
  {
    id: 'ONGOING_YES', scenarios: ['*'], points: 20,
    when: is('ongoing', 'yes'),
    reason: 'You reported that suspicious activity or contact is still continuing.',
    possibleRisk: 'Continued contact is often used to pressure you into further payments or disclosures.'
  },
  {
    id: 'ONGOING_UNSURE', scenarios: ['*'], points: 5,
    when: is('ongoing', 'unsure'),
    reason: 'You are not sure whether the activity is continuing.',
    possibleRisk: 'Ongoing activity should be ruled out by checking sessions, messages and statements.'
  },

  // ── Banking & UPI ──────────────────────────────────────────────────────
  {
    id: 'BANK_UPI_PIN', scenarios: ['banking'], points: 35, minLevel: 'High Risk',
    when: has('sharedItems', 'upi_pin'),
    reason: 'You reported sharing your UPI PIN.',
    possibleRisk: 'A UPI PIN can authorise payments from your account, so the PIN should be treated as exposed.'
  },
  {
    id: 'BANK_OTP_SHARED', scenarios: ['banking'], points: 15,
    when: has('sharedItems', 'otp'),
    reason: 'You reported sharing an OTP.',
    possibleRisk: 'What an OTP allows depends on the service and the OTP type.'
  },
  {
    id: 'BANK_OTP_TXN', scenarios: ['banking'], points: 20,
    when: all(has('sharedItems', 'otp'), is('otpPurpose', 'transaction')),
    reason: 'The OTP you shared was for approving a payment or transaction.',
    possibleRisk: 'A transaction OTP may have authorised a payment that is pending or already completed.'
  },
  {
    id: 'BANK_OTP_RESET', scenarios: ['banking'], points: 20,
    when: all(has('sharedItems', 'otp'), is('otpPurpose', 'reset')),
    reason: 'The OTP you shared was for resetting a password or PIN.',
    possibleRisk: 'A reset OTP may have allowed credentials to be changed without you.'
  },
  {
    id: 'BANK_OTP_LOGIN', scenarios: ['banking'], points: 15,
    when: all(has('sharedItems', 'otp'), is('otpPurpose', 'login')),
    reason: 'The OTP you shared was for logging in.',
    possibleRisk: 'A login OTP may have let someone sign in, if they also knew your credentials.'
  },
  {
    id: 'BANK_OTP_UNKNOWN', scenarios: ['banking'], points: 10,
    when: all(has('sharedItems', 'otp'), is('otpPurpose', 'unknown')),
    reason: 'You do not know what the shared OTP was for.',
    possibleRisk: 'Because the purpose is unknown, it should be treated as possibly authorising any of the actions above.'
  },
  {
    id: 'BANK_CARD', scenarios: ['banking'], points: 30, minLevel: 'High Risk',
    when: has('sharedItems', 'card_details'),
    reason: 'You reported sharing card details.',
    possibleRisk: 'Shared card details may be used for online payments until the card is blocked or replaced.'
  },
  {
    id: 'BANK_PASSWORD', scenarios: ['banking'], points: 30, minLevel: 'High Risk',
    when: has('sharedItems', 'netbank_password'),
    reason: 'You reported sharing a net-banking or banking-app password.',
    possibleRisk: 'The password should be treated as exposed until it is changed through the official app.'
  },
  {
    id: 'BANK_COLLECT', scenarios: ['banking'], points: 25, minLevel: 'High Risk',
    when: any(has('actionsTaken', 'collect_approved'), has('actionsTaken', 'qr_scanned')),
    reason: 'You reported approving a collect request or entering your PIN after scanning a QR code.',
    possibleRisk: 'Entering a UPI PIN authorises money to leave your account; a PIN is never needed to receive money.'
  },
  {
    id: 'BANK_FAKE_CARE', scenarios: ['banking'], points: 10,
    when: has('actionsTaken', 'called_fake_care'),
    reason: 'You reported contacting a number from a message or search result.',
    possibleRisk: 'Numbers found this way may not belong to the real organisation. This has not been verified.'
  },
  {
    id: 'BANK_REMOTE', scenarios: ['banking'], points: 30, minLevel: 'High Risk',
    when: has('actionsTaken', 'installed_app'),
    reason: 'You reported installing an app or sharing your screen.',
    possibleRisk: 'Remote-access tools can expose on-screen codes and banking apps. See the device steps in your plan.'
  },
  {
    id: 'BANK_UNAUTHORISED', scenarios: ['banking'], points: 30, minLevel: 'High Risk',
    when: is('incidentType', 'unauthorised_txn'),
    reason: 'You reported a transaction you did not make.',
    possibleRisk: 'Your bank must confirm whether the transaction was unauthorised; ShieldCheck cannot determine that.'
  },

  // ── Shopping ───────────────────────────────────────────────────────────
  {
    id: 'SHOP_CARD', scenarios: ['shopping'], points: 25,
    when: has('sharedItems', 'card_details'),
    reason: 'You reported sharing card details with the site or seller.',
    possibleRisk: 'Card details entered on a fake site may be reused for other payments until the card is replaced.'
  },
  {
    id: 'SHOP_OTP', scenarios: ['shopping'], points: 20,
    when: has('sharedItems', 'otp'),
    reason: 'You reported sharing an OTP.',
    possibleRisk: 'The OTP may have approved a payment beyond the one you intended.'
  },
  {
    id: 'SHOP_CREDS', scenarios: ['shopping'], points: 20,
    when: has('sharedItems', 'account_credentials'),
    reason: 'You reported sharing your shopping-account password.',
    possibleRisk: 'The account, its saved cards and addresses may be at risk, and reused passwords elsewhere too.'
  },
  {
    id: 'SHOP_NOT_DELIVERED', scenarios: ['shopping'], points: 10,
    when: isOneOf('delivered', ['not_delivered', 'wrong_item']),
    reason: 'You reported that the product did not arrive or is not what you ordered.',
    possibleRisk: 'A dispute window may apply, so the date of payment matters.'
  },
  {
    id: 'SHOP_EXTRA', scenarios: ['shopping'], points: 10,
    when: is('extraMoney', 'yes'),
    reason: 'You reported that the seller asked for additional money.',
    possibleRisk: 'Requests for further fees after payment are a commonly reported pattern in scams; paying more is unlikely to resolve the order.'
  },

  // ── Phishing / account takeover ───────────────────────────────────────
  {
    id: 'PHISH_PASSWORD', scenarios: ['phishing'], points: 30, minLevel: 'High Risk',
    when: has('actionsTaken', 'entered_password'),
    reason: 'You reported entering your password on a page you now doubt.',
    possibleRisk: 'If the page was not genuine, the password may be in someone else\'s hands. This has not been verified.'
  },
  {
    id: 'PHISH_OTP', scenarios: ['phishing'], points: 25,
    when: has('actionsTaken', 'shared_otp'),
    reason: 'You reported sharing an OTP or verification code.',
    possibleRisk: 'A code can let someone sign in or take over an account such as WhatsApp.'
  },
  {
    id: 'PHISH_PROMPT', scenarios: ['phishing'], points: 25,
    when: has('actionsTaken', 'approved_prompt'),
    reason: 'You reported approving a login or two-factor prompt.',
    possibleRisk: 'Approving a prompt may have signed another person in.'
  },
  {
    id: 'PHISH_CLICK', scenarios: ['phishing'], points: 8,
    when: has('actionsTaken', 'clicked_link'),
    reason: 'You reported clicking the link.',
    possibleRisk: 'Clicking alone usually does not expose your password, but the page may have asked for details.'
  },
  {
    id: 'PHISH_RECOVERY', scenarios: ['phishing'], points: 25, minLevel: 'High Risk',
    when: is('recoveryChanged', 'yes'),
    reason: 'You reported that recovery details or the password were changed without you.',
    possibleRisk: 'Changed recovery details can mean someone is trying to keep control of the account.'
  },
  {
    id: 'PHISH_UNKNOWN_LOGINS', scenarios: ['phishing'], points: 25, minLevel: 'High Risk',
    when: is('unknownLogins', 'yes'),
    reason: 'You reported unknown logins, devices or sent messages.',
    possibleRisk: 'Unknown sessions may belong to someone else; the service\'s own security page shows the real list.'
  },
  {
    id: 'PHISH_REUSE', scenarios: ['phishing'], points: 15,
    when: is('passwordReused', 'yes'),
    reason: 'You reported reusing that password on other accounts.',
    possibleRisk: 'Reused passwords let one exposure spread to other accounts.'
  },
  {
    id: 'PHISH_EMAIL', scenarios: ['phishing'], points: 10,
    when: is('accountType', 'email'),
    reason: 'The account involved is an email account.',
    possibleRisk: 'Email is used to reset other accounts, so its security protects many others.'
  },

  // ── Job & task scams ──────────────────────────────────────────────────
  {
    id: 'JOB_ID_DOCS', scenarios: ['job'], points: 20,
    when: has('sharedItems', 'id_documents'),
    reason: 'You reported sharing identity documents.',
    possibleRisk: 'Identity documents may be misused for loans, SIM cards or accounts opened in your name.'
  },
  {
    id: 'JOB_BANK', scenarios: ['job'], points: 15,
    when: has('sharedItems', 'bank_details'),
    reason: 'You reported sharing bank or payment details.',
    possibleRisk: 'Your account may be used or targeted; watch it closely.'
  },
  {
    id: 'JOB_OTP', scenarios: ['job'], points: 20,
    when: has('sharedItems', 'otp'),
    reason: 'You reported sharing an OTP.',
    possibleRisk: 'Depending on its purpose, an OTP can authorise payments or logins.'
  },
  {
    id: 'JOB_APP', scenarios: ['job'], points: 20, minLevel: 'High Risk',
    when: is('installedApp', 'installed'),
    reason: 'You reported installing an application the offer asked for.',
    possibleRisk: 'The app may request risky permissions. Follow the device steps in your plan.'
  },
  {
    id: 'JOB_WITHDRAWAL_FEE', scenarios: ['job'], points: 10,
    when: isOneOf('feeReason', ['withdrawal', 'task_deposit']),
    reason: 'The payment was to withdraw earnings or continue tasks.',
    possibleRisk: 'Demands for fees to release earnings are a commonly reported scam pattern; further payments are unlikely to release funds.'
  },

  // ── Impersonation / digital arrest ────────────────────────────────────
  {
    id: 'IMP_THREAT', scenarios: ['impersonation'], points: 15,
    when: has('pressureTactics', 'threat_arrest'),
    reason: 'You reported threats of arrest or legal action.',
    possibleRisk: 'Threat-and-urgency is a pressure tactic; genuine agencies do not demand payment this way.'
  },
  {
    id: 'IMP_STAY', scenarios: ['impersonation'], points: 15,
    when: any(has('pressureTactics', 'stay_on_call'), has('pressureTactics', 'secrecy')),
    reason: 'You were told to stay on the call or keep it secret.',
    possibleRisk: 'Isolation prevents you from checking with family or your bank.'
  },
  {
    id: 'IMP_DOCS', scenarios: ['impersonation'], points: 15,
    when: has('sharedItems', 'id_documents'),
    reason: 'You reported sharing identity documents.',
    possibleRisk: 'The documents may be misused to impersonate you.'
  },
  {
    id: 'IMP_OTP', scenarios: ['impersonation'], points: 25,
    when: has('sharedItems', 'otp'),
    reason: 'You reported sharing an OTP.',
    possibleRisk: 'An OTP may have authorised a payment or login.'
  },
  {
    id: 'IMP_BANK', scenarios: ['impersonation'], points: 25, minLevel: 'High Risk',
    when: has('sharedItems', 'bank_details'),
    reason: 'You reported sharing bank or card details.',
    possibleRisk: 'Shared bank or card details may be used for payments until secured.'
  },
  {
    id: 'IMP_REMOTE', scenarios: ['impersonation'], points: 30, minLevel: 'High Risk',
    when: has('sharedItems', 'remote_access'),
    reason: 'You reported installing an app or sharing your screen.',
    possibleRisk: 'The caller may have seen or captured what was on your screen.'
  },

  // ── Malicious apps & remote access ────────────────────────────────────
  {
    id: 'APP_INSTALLED', scenarios: ['malicious-app'], points: 10,
    when: is('installed', 'yes'),
    reason: 'You reported installing the app.',
    possibleRisk: 'An unverified app can behave differently from how it describes itself.'
  },
  {
    id: 'APP_ACCESSIBILITY', scenarios: ['malicious-app'], points: 30, minLevel: 'High Risk',
    when: has('permissions', 'accessibility'),
    reason: 'You reported granting the Accessibility permission.',
    possibleRisk: 'Accessibility access can let an app read the screen and tap on your behalf.'
  },
  {
    id: 'APP_DEVICE_ADMIN', scenarios: ['malicious-app'], points: 30, minLevel: 'High Risk',
    when: has('permissions', 'device_admin'),
    reason: 'You reported granting Device Administrator permission.',
    possibleRisk: 'Device-admin apps can resist removal and change device settings.'
  },
  {
    id: 'APP_SCREEN', scenarios: ['malicious-app'], points: 25,
    when: has('permissions', 'screen_sharing'),
    reason: 'You reported granting screen sharing or recording.',
    possibleRisk: 'Anything shown on screen, including one-time codes, could have been visible.'
  },
  {
    id: 'APP_SMS', scenarios: ['malicious-app'], points: 20,
    when: has('permissions', 'sms_access'),
    reason: 'You reported granting SMS or call access.',
    possibleRisk: 'SMS access can expose OTPs sent to your phone.'
  },
  {
    id: 'APP_OVERLAY', scenarios: ['malicious-app'], points: 10,
    when: has('permissions', 'overlay'),
    reason: 'You reported granting "display over other apps".',
    possibleRisk: 'Overlays can be used to place fake screens over real apps.'
  },
  {
    id: 'APP_STILL', scenarios: ['malicious-app'], points: 15,
    when: is('stillInstalled', 'yes'),
    reason: 'You reported that the app is still installed.',
    possibleRisk: 'Any access it was given stays active until it is removed.'
  },
  {
    id: 'APP_BANK_CREDS', scenarios: ['malicious-app'], points: 30, minLevel: 'High Risk',
    when: has('sharedItems', 'banking_credentials'),
    reason: 'You reported sharing banking credentials while the app was installed.',
    possibleRisk: 'Credentials should be treated as exposed until changed from a trusted device.'
  },
  {
    id: 'APP_OTP', scenarios: ['malicious-app'], points: 20,
    when: has('sharedItems', 'otp'),
    reason: 'You reported sharing an OTP.',
    possibleRisk: 'The OTP may have authorised a payment or login.'
  },
  {
    id: 'APP_APPROVED', scenarios: ['malicious-app'], points: 25,
    when: has('sharedItems', 'approved_transactions'),
    reason: 'You reported approving payments while the app was installed.',
    possibleRisk: 'Those payments should be reviewed with your bank.'
  }
];

export default incidentRules;
