/**
 * Recovery Action Templates
 * =========================
 * DECLARATIVE PROGRAMMING PARADIGM
 *
 * Every recommended step is a data record:
 *   id         unique id
 *   scenarios  categories the action may appear in (['*'] = all)
 *   phase      'immediate' (do first) | 'next' (follow-up recovery)
 *   priority   lower numbers are shown first within a phase
 *   title      short imperative headline
 *   detail     specific instruction
 *   when       declarative condition over the user's answers plus two derived
 *              keys: `scenario` (category id) and `level` (risk level label)
 *
 * The engine (utils/incidentUtils.js) filters these by `when`, sorts them and
 * hands them to the UI. Because the answers decide which records match, two
 * users in the same category receive different plans.
 *
 * Wording rules: steps are recommendations. They never claim that an account
 * is compromised, a site is fraudulent or a transaction is unauthorised.
 * Contact details are never invented: users are always sent to channels they
 * can verify themselves (number on the card/passbook, the official app).
 */

import {
  is, isOneOf, has, hasAny, all, any, not
} from '../utils/conditionUtils.js';

const OFFICIAL_CHANNEL =
  'Use a number printed on your card or passbook, or the contact option inside the official app or website. Do not use a number from a message, a search advertisement or a caller.';

// Conditions reused by several banking actions
const bankUrgent = any(
  is('moneyLost', 'yes'),
  hasAny('sharedItems', ['upi_pin', 'card_details', 'netbank_password']),
  hasAny('actionsTaken', ['collect_approved', 'qr_scanned', 'installed_app']),
  is('incidentType', 'unauthorised_txn'),
  all(has('sharedItems', 'otp'), isOneOf('otpPurpose', ['transaction', 'reset', 'unknown']))
);

const recoveryActions = [
  // ═══════════════ Common to every category ════════════════════════════
  {
    id: 'C_REPORT_FAST', scenarios: ['*'], phase: 'immediate', priority: 1,
    when: all(is('moneyLost', 'yes'), isOneOf('lossTime', ['within1h', 'within24h'])),
    title: 'Report the payment on 1930 and cybercrime.gov.in right away',
    detail: 'In India, the financial cyber-fraud helpline 1930 and the National Cyber Crime Reporting Portal (cybercrime.gov.in) take reports of online financial fraud. Reporting within hours gives the best chance that the receiving account can be flagged. Keep the transaction ID, date and time, amount, receiver ID or account, and the payment app or bank name ready. Reporting cannot guarantee recovery.'
  },
  {
    id: 'C_REPORT', scenarios: ['*'], phase: 'immediate', priority: 3,
    when: all(is('moneyLost', 'yes'), isOneOf('lossTime', ['within3d', 'older'])),
    title: 'Report the payment on 1930 and cybercrime.gov.in',
    detail: 'Older payments are harder to trace, but a report creates an official record and may help your bank\'s investigation. Keep transaction IDs, dates, amounts and receiver details ready.'
  },
  {
    id: 'C_BANK_CONTACT', scenarios: ['shopping', 'phishing', 'job', 'impersonation', 'malicious-app'], phase: 'immediate', priority: 2,
    when: is('moneyLost', 'yes'),
    title: 'Contact the bank or provider that processed the payment',
    detail: `Tell them you believe you were defrauded, give the transaction details and ask them to investigate and to secure the card, account or wallet used. ${OFFICIAL_CHANNEL}`
  },
  {
    id: 'C_STOP_ENGAGING', scenarios: ['*'], phase: 'immediate', priority: 4,
    when: isOneOf('ongoing', ['yes', 'unsure']),
    title: 'Stop responding and do not pay or share anything more',
    detail: 'Do not reply, call back, open further links or install anything they send. Save screenshots first, then block the contact. Pressure to act quickly is a common feature of scams.'
  },
  {
    id: 'C_ACCESS_LOCKED', scenarios: ['banking', 'shopping', 'job', 'impersonation', 'malicious-app'], phase: 'immediate', priority: 3,
    when: is('accountAccess', 'locked'),
    title: 'Start account recovery through the service\'s official recovery option',
    detail: 'Open the official app or type the official website address yourself and use "forgot password" or the help centre. If it is a bank account, contact the bank through its official channel or visit a branch. Do not use recovery links or numbers sent by anyone who contacted you.'
  },
  {
    id: 'C_MONITOR', scenarios: ['*'], phase: 'next', priority: 8,
    when: not(is('moneyLost', 'yes')),
    title: 'Monitor statements, alerts and logins for the next few weeks',
    detail: 'Check your bank, card and account activity regularly and turn on transaction and login alerts. Report anything you do not recognise to the provider promptly.'
  },
  {
    id: 'C_LOW_NOTE', scenarios: ['*'], phase: 'immediate', priority: 9,
    when: is('level', 'Low Risk'),
    title: 'No urgent steps are indicated by your answers',
    detail: 'You did not report sharing sensitive information, losing money or losing access. Do not interact with the message or sender again. If you are unsure about a message, check it through the organisation\'s official app or website.'
  },

  // ═══════════════ Banking & UPI ════════════════════════════════════════
  {
    id: 'BANK_CALL_URGENT', scenarios: ['banking'], phase: 'immediate', priority: 2,
    when: bankUrgent,
    title: 'Contact your bank through its verified official channel',
    detail: `Explain what you shared or approved and ask them to investigate and secure the affected payment channel (UPI, card or net banking). ${OFFICIAL_CHANNEL}`
  },
  {
    id: 'BANK_CALL_ADVISORY', scenarios: ['banking'], phase: 'next', priority: 2,
    when: all(has('sharedItems', 'otp'), not(bankUrgent)),
    title: 'Let your bank know through its official channel',
    detail: `Tell them an OTP was shared and ask them to review the account. ${OFFICIAL_CHANNEL}`
  },
  {
    id: 'BANK_REMOTE_FIRST', scenarios: ['banking'], phase: 'immediate', priority: 1,
    when: has('actionsTaken', 'installed_app'),
    title: 'Cut off the remote connection before anything else',
    detail: 'Turn on airplane mode or switch off Wi-Fi and mobile data on this phone so nobody can keep watching the screen. Make the call to your bank from a different, trusted phone. Do not factory-reset yet: you may need the app details as evidence.'
  },
  {
    id: 'BANK_UPI_PIN', scenarios: ['banking'], phase: 'immediate', priority: 2,
    when: has('sharedItems', 'upi_pin'),
    title: 'Change your UPI PIN in your official UPI app',
    detail: 'Use the app\'s "Forgot / Change UPI PIN" option from the official app, on a device you trust. Ask your bank whether UPI can be paused temporarily while it checks your account. Never share a UPI PIN: it is only needed to send money, never to receive it.'
  },
  {
    id: 'BANK_CARD_BLOCK', scenarios: ['banking'], phase: 'immediate', priority: 2,
    when: has('sharedItems', 'card_details'),
    title: 'Block the exposed card and request a replacement',
    detail: 'Use your bank\'s official app or verified helpline to block the card. Ask which online or international transactions are enabled and whether any are pending.'
  },
  {
    id: 'BANK_OTP_TXN', scenarios: ['banking'], phase: 'immediate', priority: 3,
    when: all(has('sharedItems', 'otp'), is('otpPurpose', 'transaction')),
    title: 'Check recent and pending transactions now',
    detail: 'You said the OTP was for approving a payment. Open the official app and review transaction history, pending UPI requests and card transactions. Note anything you do not recognise (amount, time, reference) and tell the bank so it can say whether a pending payment can be stopped.'
  },
  {
    id: 'BANK_OTP_RESET', scenarios: ['banking'], phase: 'immediate', priority: 3,
    when: all(has('sharedItems', 'otp'), is('otpPurpose', 'reset')),
    title: 'Check whether your password or PIN was reset',
    detail: 'You said the OTP was for a password or PIN reset. Look for "password changed" or "PIN reset" alerts. If you find any, or cannot sign in, tell your bank immediately and secure your credentials from the official app.'
  },
  {
    id: 'BANK_OTP_UNKNOWN', scenarios: ['banking'], phase: 'immediate', priority: 4,
    when: all(has('sharedItems', 'otp'), is('otpPurpose', 'unknown')),
    title: 'Treat the OTP as possibly approving a payment, login or reset',
    detail: 'Because you do not know what the OTP was for, check all three: recent transactions, active logins and any password or PIN change alerts. The exact action an OTP authorises depends on the service and the OTP type.'
  },
  {
    id: 'BANK_OTP_LOGIN', scenarios: ['banking'], phase: 'immediate', priority: 4,
    when: all(has('sharedItems', 'otp'), is('otpPurpose', 'login')),
    title: 'Review active logins and change your banking password',
    detail: 'In the official app or website, look for logged-in devices or recent login activity, sign out any you do not recognise and set a new, unique password.'
  },
  {
    id: 'BANK_PASSWORD', scenarios: ['banking'], phase: 'immediate', priority: 3,
    when: has('sharedItems', 'netbank_password'),
    title: 'Change your banking password from the official app or website',
    detail: 'Type the official address yourself or open the official app. Sign out of other sessions, and change the same password anywhere else you used it.'
  },
  {
    id: 'BANK_COLLECT', scenarios: ['banking'], phase: 'immediate', priority: 3,
    when: any(has('actionsTaken', 'collect_approved'), has('actionsTaken', 'qr_scanned')),
    title: 'Review UPI history and decline pending collect requests',
    detail: 'Open the official UPI app, check recent payments and pending requests, and decline anything you do not recognise. Entering a PIN sends money out. You never need a PIN or a QR scan to receive money.'
  },
  {
    id: 'BANK_FAKE_CARE', scenarios: ['banking'], phase: 'immediate', priority: 4,
    when: any(has('actionsTaken', 'called_fake_care'), is('incidentType', 'fake_care')),
    title: 'Do not call back numbers from messages, ads or search results',
    detail: 'Numbers found this way may not belong to your bank. This has not been verified either way. Use only the official channel from your card or the official app. If they asked you to install an app or share your screen, follow the device steps in this plan.'
  },
  {
    id: 'BANK_FAKE_LINK', scenarios: ['banking'], phase: 'next', priority: 4,
    when: is('incidentType', 'fake_link'),
    title: 'Do not open the link again, and check it in URL Investigator',
    detail: 'If you typed any banking details on the page, treat them as shared and follow the matching steps above. URL Investigator reads the link as text only; it never opens it.'
  },
  {
    id: 'BANK_LIMITS', scenarios: ['banking'], phase: 'next', priority: 6,
    when: bankUrgent,
    title: 'Turn on alerts and consider lowering transaction limits',
    detail: 'In the official app, enable SMS and app alerts for every transaction and consider lowering daily UPI and card limits until your bank has finished reviewing the account.'
  },

  // ═══════════════ Online shopping & marketplace ════════════════════════
  {
    id: 'SHOP_DISPUTE_CARD', scenarios: ['shopping'], phase: 'immediate', priority: 2,
    when: all(is('moneyLost', 'yes'), isOneOf('paymentMethod', ['debit_card', 'credit_card'])),
    title: 'Ask your card issuer to dispute the charge',
    detail: `Tell the issuer you paid a seller or website that did not deliver or that you suspect is fraudulent, and ask how to raise a dispute or chargeback. Card disputes usually have time limits, so act soon. ${OFFICIAL_CHANNEL}`
  },
  {
    id: 'SHOP_DISPUTE_UPI', scenarios: ['shopping'], phase: 'immediate', priority: 2,
    when: all(is('moneyLost', 'yes'), is('paymentMethod', 'upi')),
    title: 'Raise a complaint in your UPI app and with your bank',
    detail: 'Use the "Raise a dispute / Report a problem" option for the transaction in your UPI app, then contact your bank. UPI payments are instant and can be difficult to reverse, so report quickly and include the transaction ID.'
  },
  {
    id: 'SHOP_DISPUTE_OTHER', scenarios: ['shopping'], phase: 'immediate', priority: 2,
    when: all(is('moneyLost', 'yes'), not(isOneOf('paymentMethod', ['debit_card', 'credit_card', 'upi']))),
    title: 'Contact the provider that processed the payment',
    detail: `Contact your bank, wallet or payment provider, explain what happened and ask what dispute options exist for this payment method. ${OFFICIAL_CHANNEL}`
  },
  {
    id: 'SHOP_CARD_BLOCK', scenarios: ['shopping'], phase: 'immediate', priority: 2,
    when: has('sharedItems', 'card_details'),
    title: 'Block or replace the card whose details you entered',
    detail: 'Use the issuer\'s official app or helpline to block the card and request a replacement, then check recent transactions for charges you do not recognise.'
  },
  {
    id: 'SHOP_OTP', scenarios: ['shopping'], phase: 'immediate', priority: 3,
    when: has('sharedItems', 'otp'),
    title: 'Check for payments beyond the one you intended',
    detail: 'Review your card and bank statements and tell your bank about any extra charges. The effect of an OTP depends on what it was issued for.'
  },
  {
    id: 'SHOP_ACCOUNT', scenarios: ['shopping'], phase: 'immediate', priority: 3,
    when: has('sharedItems', 'account_credentials'),
    title: 'Change your shopping-account password and review saved details',
    detail: 'Open the official app or site, set a new unique password, sign out of other devices and check saved cards, addresses and recent orders. Change the same password anywhere else you used it.'
  },
  {
    id: 'SHOP_STOP_PAYING', scenarios: ['shopping'], phase: 'immediate', priority: 4,
    when: any(is('extraMoney', 'yes'), is('ongoing', 'yes')),
    title: 'Do not pay any additional fees, tax or "release" charges',
    detail: 'Requests for more money after a payment are a commonly reported pattern in shopping scams. Paying more is unlikely to fix the order.'
  },
  {
    id: 'SHOP_REFUND_LINK', scenarios: ['shopping'], phase: 'immediate', priority: 3,
    when: isOneOf('incidentType', ['fake_refund', 'fake_delivery']),
    title: 'Do not click, pay or enter details through the refund or delivery message',
    detail: 'Check your orders and refunds only in the official shopping app or by typing the official address yourself. A genuine refund goes back to the original payment method and does not need your PIN or OTP.'
  },
  {
    id: 'SHOP_REPORT_PLATFORM', scenarios: ['shopping'], phase: 'next', priority: 2,
    when: isOneOf('incidentType', ['seller_nodelivery', 'outside_platform', 'other']),
    title: 'Report the seller or listing through the platform\'s official complaint process',
    detail: 'Open the order or seller page in the official app and use "Report" or "Help". Payments made outside the marketplace are usually not covered by its protections, which is worth stating in your complaint.'
  },
  {
    id: 'SHOP_FAKE_SITE', scenarios: ['shopping'], phase: 'next', priority: 4,
    when: is('incidentType', 'fake_site'),
    title: 'Stop using the website and check its link in URL Investigator',
    detail: 'Do not save cards or create an account there. URL Investigator gives heuristic indicators only; it cannot confirm that a site is fraudulent.'
  },
  {
    id: 'SHOP_CONSUMER', scenarios: ['shopping'], phase: 'next', priority: 5,
    when: all(is('moneyLost', 'yes'), isOneOf('delivered', ['not_delivered', 'wrong_item', 'pending'])),
    title: 'Consider a consumer complaint',
    detail: 'For non-delivery or an item that does not match the order, you can also use the National Consumer Helpline. Keep order details and your payment proof.'
  },

  // ═══════════════ Phishing & account takeover ══════════════════════════
  {
    id: 'PH_RECOVER_WHATSAPP', scenarios: ['phishing'], phase: 'immediate', priority: 1,
    when: all(is('accountType', 'whatsapp'), is('accountAccess', 'locked')),
    title: 'Re-register WhatsApp with your number on your own phone',
    detail: 'Install or open the official app and enter your number. A code will arrive by SMS or call: type it only into the app and never tell it to anyone. Then turn on two-step verification in Settings, and see the official help centre if you are still locked out.'
  },
  {
    id: 'PH_RECOVER', scenarios: ['phishing'], phase: 'immediate', priority: 1,
    when: all(is('accountAccess', 'locked'), not(is('accountType', 'whatsapp'))),
    title: 'Start account recovery through the official recovery page',
    detail: 'Type the service\'s official address yourself, choose "forgot password" or "hacked account" in the help centre and follow it from a device and network you normally use. Do not use recovery links sent by anyone else.'
  },
  {
    id: 'PH_RESET', scenarios: ['phishing'], phase: 'immediate', priority: 2,
    when: all(
      not(is('accountAccess', 'locked')),
      any(has('actionsTaken', 'entered_password'), has('actionsTaken', 'approved_prompt'), is('unknownLogins', 'yes'), is('recoveryChanged', 'yes'))
    ),
    title: 'Change the account password from the official app or website',
    detail: 'Open the official app or type the address yourself, not the link you received. Choose a long, unique password or passphrase that you have not used anywhere else.'
  },
  {
    id: 'PH_CODE_SHARED', scenarios: ['phishing'], phase: 'immediate', priority: 3,
    when: any(has('actionsTaken', 'shared_otp'), has('actionsTaken', 'approved_prompt'), is('incidentType', 'otp_stranger')),
    title: 'Assume the code or prompt may have let someone sign in',
    detail: 'Check the account\'s login activity and sign out unknown devices. Codes and login prompts should only ever be entered or approved by you, in the service you opened yourself.'
  },
  {
    id: 'PH_SESSIONS', scenarios: ['phishing'], phase: 'immediate', priority: 3,
    when: all(not(is('accountAccess', 'locked')), any(has('actionsTaken', 'entered_password'), has('actionsTaken', 'shared_otp'), has('actionsTaken', 'approved_prompt'), is('unknownLogins', 'yes'), is('accountAccess', 'unsure'))),
    title: 'Review active sessions and sign out everywhere',
    detail: 'In the account\'s security settings, look for "devices", "login activity" or "active sessions". Sign out any you do not recognise, or use "log out of all devices" and then sign in again yourself.'
  },
  {
    id: 'PH_RECOVERY_DETAILS', scenarios: ['phishing'], phase: 'immediate', priority: 4,
    when: all(not(is('accountAccess', 'locked')), any(isOneOf('recoveryChanged', ['yes', 'unsure']), is('accountType', 'email'), is('unknownLogins', 'yes'))),
    title: 'Check recovery email, phone number and linked accounts',
    detail: 'Make sure the recovery email and phone number are yours. For an email account, also look for forwarding addresses and filters you did not create, because they can silently copy or hide messages.'
  },
  {
    id: 'PH_REUSE', scenarios: ['phishing'], phase: 'immediate', priority: 5,
    when: is('passwordReused', 'yes'),
    title: 'Change the same or similar password on every other account',
    detail: 'Start with email and banking, then social and shopping. Use a different password for each account, ideally from a password manager.'
  },
  {
    id: 'PH_2FA', scenarios: ['phishing'], phase: 'next', priority: 3,
    when: any(has('actionsTaken', 'entered_password'), has('actionsTaken', 'shared_otp'), is('unknownLogins', 'yes'), is('accountAccess', 'locked')),
    title: 'Turn on two-factor authentication',
    detail: 'Prefer an authenticator app or a passkey where the service offers it. SMS codes are better than nothing but can be intercepted or phished.'
  },
  {
    id: 'PH_WARN_CONTACTS', scenarios: ['phishing'], phase: 'next', priority: 4,
    when: all(isOneOf('accountType', ['whatsapp', 'instagram', 'facebook', 'email']), any(is('unknownLogins', 'yes'), is('accountAccess', 'locked'))),
    title: 'Warn your contacts',
    detail: 'Tell friends and family not to respond to money requests or links from your account until you have recovered it.'
  },
  {
    id: 'PH_CLICK_ONLY', scenarios: ['phishing'], phase: 'next', priority: 5,
    when: all(has('actionsTaken', 'clicked_link'), not(hasAny('actionsTaken', ['entered_password', 'shared_otp', 'approved_prompt']))),
    title: 'You reported clicking but not entering anything',
    detail: 'Close the page. If it downloaded a file or asked you to install something, follow the device steps for malicious apps. Otherwise keep an eye on the account\'s login activity.'
  },
  {
    id: 'PH_SHOP_PAYMENT', scenarios: ['phishing'], phase: 'next', priority: 4,
    when: is('accountType', 'shopping'),
    title: 'Review saved cards, addresses and recent orders',
    detail: 'Remove saved payment methods you no longer need and check for orders you did not place.'
  },
  {
    id: 'PH_REPORT_PLATFORM', scenarios: ['phishing'], phase: 'next', priority: 6,
    when: isOneOf('accountType', ['instagram', 'facebook', 'whatsapp']),
    title: 'Report the fake page, message or impersonation to the platform',
    detail: 'Use the platform\'s own report option or help centre, after saving screenshots as evidence.'
  },

  // ═══════════════ Job & task scams ═════════════════════════════════════
  {
    id: 'JOB_STOP_PAY', scenarios: ['job'], phase: 'immediate', priority: 1,
    when: null,
    title: 'Do not pay any registration, verification or withdrawal fee',
    detail: 'Genuine employers do not ask candidates to pay to be hired, to unlock earnings or to "upgrade" a task account. Stop all further payments.'
  },
  {
    id: 'JOB_WITHDRAWAL', scenarios: ['job'], phase: 'immediate', priority: 2,
    when: isOneOf('feeReason', ['withdrawal', 'task_deposit']),
    title: 'Paying more will not release the supposed earnings',
    detail: 'Demanding fees to withdraw earnings or continue tasks is a commonly reported pattern. The balance shown in an app or chat may not be real. Do not send more money, even in small amounts.'
  },
  {
    id: 'JOB_PRESERVE', scenarios: ['job'], phase: 'immediate', priority: 3,
    when: any(is('moneyLost', 'yes'), is('ongoing', 'yes')),
    title: 'Save the chats, numbers, payments and advertisement before blocking',
    detail: 'Screenshot the conversation, the sender\'s number or username, the job post, payment receipts and any website or app details. Then block, and leave scam groups only after saving evidence.'
  },
  {
    id: 'JOB_APP', scenarios: ['job'], phase: 'immediate', priority: 2,
    when: is('installedApp', 'installed'),
    title: 'Review and remove the app they asked you to install',
    detail: 'Do not open banking apps on this phone until the app is reviewed. Revoke its permissions and remove it as described in the malicious-app guidance, saving a screenshot of its details first.'
  },
  {
    id: 'JOB_ID_DOCS', scenarios: ['job'], phase: 'next', priority: 2,
    when: has('sharedItems', 'id_documents'),
    title: 'Protect your identity documents',
    detail: 'Watch for loans, SIM cards or accounts you did not open. Consider locking Aadhaar biometrics through the official UIDAI website or mAadhaar app, and keep a record of exactly which documents were shared.'
  },
  {
    id: 'JOB_BANK_DETAILS', scenarios: ['job'], phase: 'next', priority: 3,
    when: has('sharedItems', 'bank_details'),
    title: 'Watch your bank account and do not let others use it',
    detail: 'Turn on alerts. Do not receive and forward money for anyone you met through the offer: accounts used this way can be linked to fraud, with legal consequences for the account holder.'
  },
  {
    id: 'JOB_OTP', scenarios: ['job'], phase: 'immediate', priority: 3,
    when: has('sharedItems', 'otp'),
    title: 'Tell your bank about the OTP you shared',
    detail: `Ask them to review recent activity. ${OFFICIAL_CHANNEL}`
  },
  {
    id: 'JOB_REPORT_CHANNEL', scenarios: ['job'], phase: 'next', priority: 4,
    when: isOneOf('channel', ['whatsapp', 'telegram', 'sms_call', 'social']),
    title: 'Report the number, group or profile',
    detail: 'Use the platform\'s report option, and report the phone number through the Chakshu facility on the Sanchar Saathi portal.'
  },

  // ═══════════════ Impersonation & digital arrest ═══════════════════════
  {
    id: 'IMP_END', scenarios: ['impersonation'], phase: 'immediate', priority: 1,
    when: null,
    title: 'End the contact now: you can safely hang up',
    detail: 'Genuine authorities do not establish guilt, arrest people or demand money through threatening calls or video calls, and there is no "safe account" to transfer money to. Hang up, close the video call and do not answer further calls from that number.'
  },
  {
    id: 'IMP_NO_PAY', scenarios: ['impersonation'], phase: 'immediate', priority: 2,
    when: null,
    title: 'Do not transfer money or share more documents, codes or details',
    detail: 'This includes payments described as a refund, a verification deposit or a fine, and any OTP they ask you to read out.'
  },
  {
    id: 'IMP_ISOLATION', scenarios: ['impersonation'], phase: 'immediate', priority: 3,
    when: hasAny('pressureTactics', ['secrecy', 'stay_on_call']),
    title: 'Tell someone you trust right now',
    detail: 'You were told to stay on the call or keep it secret. That is a pressure tactic. Talk to a family member or friend before doing anything else.'
  },
  {
    id: 'IMP_BANK', scenarios: ['impersonation'], phase: 'immediate', priority: 2,
    when: hasAny('sharedItems', ['bank_details', 'otp']),
    title: 'Contact your bank through its verified official channel',
    detail: `Tell them which details or codes were shared and ask them to review and secure the accounts and cards involved. ${OFFICIAL_CHANNEL}`
  },
  {
    id: 'IMP_REMOTE', scenarios: ['impersonation'], phase: 'immediate', priority: 1,
    when: has('sharedItems', 'remote_access'),
    title: 'Disconnect the device, then follow the device steps below',
    detail: 'Turn on airplane mode or switch off Wi-Fi and mobile data. Call your bank from a different trusted phone. Do not factory-reset yet: the app details are evidence.'
  },
  {
    id: 'IMP_VERIFY', scenarios: ['impersonation'], phase: 'next', priority: 2,
    when: null,
    title: 'If you want to check the claim, contact the organisation yourself',
    detail: 'Find the number on its official website, not the number the caller gave. You will not need to stay on the original call to do this.'
  },
  {
    id: 'IMP_ID_DOCS', scenarios: ['impersonation'], phase: 'next', priority: 3,
    when: has('sharedItems', 'id_documents'),
    title: 'Protect your identity documents',
    detail: 'Watch for loans, SIM cards or accounts you did not open. Consider locking Aadhaar biometrics through the official UIDAI website or mAadhaar app.'
  },
  {
    id: 'IMP_REPORT_NUMBER', scenarios: ['impersonation'], phase: 'next', priority: 4,
    when: isOneOf('channel', ['call', 'sms', 'messaging_app', 'video_call']),
    title: 'Report the number or account',
    detail: 'Use the Chakshu facility on the Sanchar Saathi portal for suspected fraud calls and messages, and the report option of the messaging app.'
  },
  {
    id: 'IMP_PRESERVE', scenarios: ['impersonation'], phase: 'immediate', priority: 5,
    when: null,
    title: 'Save call details, numbers, messages and payment evidence',
    detail: 'Before blocking, screenshot call logs, chats, the caller\'s number or ID, any documents they sent and payment receipts.'
  },

  // ═══════════════ Malicious apps & remote access ═══════════════════════
  {
    id: 'APP_CUT_REMOTE', scenarios: ['malicious-app'], phase: 'immediate', priority: 1,
    when: any(isOneOf('installed', ['yes', 'unsure']), isOneOf('incidentType', ['remote_access_app', 'screen_share'])),
    title: 'Stop any ongoing remote access first',
    detail: 'Turn on airplane mode, or switch off Wi-Fi and mobile data, so nobody can continue to view or control the phone. Stop the call with whoever asked you to install the app. Do not open banking apps on this phone.'
  },
  {
    id: 'APP_BANK_FROM_OTHER', scenarios: ['malicious-app'], phase: 'immediate', priority: 2,
    when: any(hasAny('sharedItems', ['banking_credentials', 'approved_transactions', 'otp']), is('moneyLost', 'yes')),
    title: 'From a different, trusted device, contact your bank',
    detail: `Ask them to review recent transactions and secure UPI, cards and net banking. ${OFFICIAL_CHANNEL}`
  },
  {
    id: 'APP_EVIDENCE', scenarios: ['malicious-app'], phase: 'immediate', priority: 3,
    when: isOneOf('installed', ['yes', 'unsure']),
    title: 'Capture evidence before you remove anything',
    detail: 'Screenshot the app name, the app info page, its permissions, the message or link that delivered it, and the APK file name. Do not factory-reset yet: that would destroy this evidence and may cause data loss.'
  },
  {
    id: 'APP_REVOKE', scenarios: ['malicious-app'], phase: 'immediate', priority: 4,
    when: all(isOneOf('installed', ['yes', 'unsure']), hasAny('permissions', ['accessibility', 'screen_sharing', 'device_admin', 'sms_access', 'overlay', 'unsure'])),
    title: 'Review and revoke suspicious permissions',
    detail: 'In Settings, check Accessibility (turn off services you do not recognise), Device admin apps (deactivate unknown ones), "Display over other apps", screen recording or casting, and SMS or notification access. Menu names vary by phone model.'
  },
  {
    id: 'APP_UNINSTALL', scenarios: ['malicious-app'], phase: 'immediate', priority: 5,
    when: all(isOneOf('installed', ['yes', 'unsure']), isOneOf('stillInstalled', ['yes', 'unsure'])),
    title: 'Uninstall the suspicious app once evidence is saved',
    detail: 'If the app resists removal, first deactivate its device-administrator permission, or restart in Safe Mode and remove it from there. Back up personal photos and files, not apps, before any larger step.'
  },
  {
    id: 'APP_SECURE_ACCOUNTS', scenarios: ['malicious-app'], phase: 'next', priority: 1,
    when: isOneOf('installed', ['yes', 'unsure']),
    title: 'Change passwords from a trusted device',
    detail: 'Start with email, then banking and UPI apps and social accounts. Sign out of all sessions, and turn on two-factor authentication where available.'
  },
  {
    id: 'APP_SCAN', scenarios: ['malicious-app'], phase: 'next', priority: 3,
    when: isOneOf('installed', ['yes', 'unsure']),
    title: 'Scan the phone and consider a clean-up if the problem persists',
    detail: 'Run Google Play Protect or a reputable security app. If strange behaviour continues, a factory reset is an option, but only after evidence is saved and your important data is backed up.'
  },
  {
    id: 'APP_NOT_INSTALLED', scenarios: ['malicious-app'], phase: 'immediate', priority: 4,
    when: is('installed', 'no'),
    title: 'Do not install it or open the file',
    detail: 'Delete the message or file without opening it. If it came from a person you know, ask them through another channel whether they really sent it.'
  },
  {
    id: 'APP_OFFICIAL_STORE', scenarios: ['malicious-app'], phase: 'next', priority: 4,
    when: is('source', 'official_store'),
    title: 'Check the app\'s developer, reviews and permissions',
    detail: 'App stores screen apps but are not perfect. If an app asks for permissions it does not need, remove it and report it in the store.'
  },
  {
    id: 'APP_STOP_SIDELOAD', scenarios: ['malicious-app'], phase: 'next', priority: 6,
    when: isOneOf('source', ['apk_message', 'apk_website', 'support_agent']),
    title: 'Turn off installation from unknown sources',
    detail: 'In Settings, check which apps are allowed to "install unknown apps" and disable them. Install only from the official app store.'
  }
];

export default recoveryActions;
