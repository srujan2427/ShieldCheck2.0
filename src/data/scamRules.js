/**
 * Scam Message Detection Rules
 * ============================
 * DECLARATIVE PROGRAMMING PARADIGM
 *
 * Every rule is a self-contained data object. The engine in
 * utils/messageUtils.js interprets them; adding a rule never changes engine code.
 *
 *   id           unique rule id
 *   name         short human-readable name
 *   explanation  why the indicator matters (shown to the user)
 *   weight       points added to the 0-100 score (sum is capped at 100)
 *   severity     'high' | 'medium' | 'low' (display only; weight does the scoring)
 *   category     grouping used in the UI
 *   incidentHint category id of the Incident Response Assistant this points to
 *   detect       the detection condition. It is satisfied when ANY of these hold:
 *     patterns   regular expressions tested against the message text (case-insensitive)
 *     features   [{ feature, gte?, lte?, eq? }] tests against extracted message
 *                features (URL count, shortener present, highest URL risk score, ...)
 *   negatedBy    optional regexes tested against the ~30 characters BEFORE a match,
 *                so "do NOT share your OTP" is not read as a request for an OTP
 *   unlessText   optional regexes tested against the whole message; if one matches
 *                the rule is suppressed (e.g. a genuine OTP delivery message)
 *   matchesUrls  attach the extracted URLs to the finding
 *
 * Wording and style signals (greeting, capitals) are SUPPORTING signals with
 * very small weights. They cannot make a message high risk on their own.
 *
 * Regex notes: quantifiers are bounded and sentence-limited ([^.!?\n]{0,N}) so
 * matching stays fast on the 5,000-character maximum input.
 */

const NEGATION_BEFORE = /(?:do not|don'?t|dont|never|not to|must not|should not|shouldn'?t|cannot|can'?t)\s+(?:\w+\s+){0,2}$/i;

const SECRET_WORDS =
  '(?:otp|one[- ]?time[- ]?(?:password|pin|code)|upi[- ]?pin|m-?pin|atm pin|pin|cvv|cvc|password|passcode|verification code|security code)';

const scamRules = [
  {
    id: 'SECRET_REQUEST', name: 'Asks for an OTP, PIN, CVV or password', weight: 40, severity: 'high',
    category: 'Credentials', incidentHint: 'banking',
    explanation: 'Genuine banks, agencies and support teams never need you to share an OTP, PIN, CVV or password. Anyone asking for one is a strong warning sign, because these codes authorise payments and logins.',
    detect: {
      patterns: [
        new RegExp(`\\b(?:share|send|tell|give|provide|forward|submit|enter|read out|reply with|confirm|need|require|type|text)\\b[^.!?\\n]{0,30}\\b${SECRET_WORDS}\\b`, 'i'),
        new RegExp(`\\b${SECRET_WORDS}\\b[^.!?\\n]{0,15}\\b(?:to us|to claim|to receive|to verify|to proceed|for verification|to unlock)\\b`, 'i')
      ]
    },
    negatedBy: [NEGATION_BEFORE],
    unlessText: [/\b(?:otp|code|pin)\b[^.!?\n]{0,20}\b\d{4,8}\b[\s\S]*\b(?:do not|don'?t|never)\s+share/i]
  },
  {
    id: 'CARD_DETAILS_REQUEST', name: 'Asks for card or account details', weight: 30, severity: 'high',
    category: 'Credentials', incidentHint: 'banking',
    explanation: 'Messages that ask you to send or "update" your full card number, expiry date, CVV or bank account details are a common way to steal payment information.',
    detect: {
      patterns: [
        /\b(?:share|send|enter|update|verify|provide|submit|confirm)\b[^.!?\n]{0,25}\b(?:card (?:number|details)|debit card|credit card|account number|bank details|net ?banking (?:id|password))\b/i
      ]
    },
    negatedBy: [NEGATION_BEFORE]
  },
  {
    id: 'FEE_REQUEST', name: 'Asks for a fee, deposit or charge', weight: 35, severity: 'high',
    category: 'Payment', incidentHint: 'job',
    explanation: 'Registration, verification, delivery, customs, processing or withdrawal fees are a hallmark of job, parcel and prize scams. Legitimate employers and prizes do not make you pay first.',
    detect: {
      patterns: [
        /\b(?:registration|verification|processing|joining|withdrawal|delivery|customs|clearance|release|security|refundable|activation|insurance|handling|training|redelivery|re-delivery|gst|tax)\s+(?:fee|fees|charge|charges|deposit|amount|payment)\b/i,
        /\bpay\b[^.!?\n]{0,25}\b(?:small|nominal|minimal|a)\s+(?:fee|amount|charge|deposit)\b/i,
        /\b(?:pay|deposit|transfer)\b[^.!?\n]{0,20}(?:rs\.?|inr|₹)\s?\d[\d,]*[^.!?\n]{0,30}\b(?:to (?:start|receive|claim|release|activate|unlock|get)|for (?:registration|verification|delivery|release|activation))\b/i
      ]
    }
  },
  {
    id: 'PAYMENT_APPROVAL', name: 'Pushes you to approve a payment request or scan a QR code', weight: 30, severity: 'high',
    category: 'Payment', incidentHint: 'banking',
    explanation: 'You never need to approve a "collect" request, scan a QR code or enter a UPI PIN to RECEIVE money. These steps send money out of your account.',
    detect: {
      patterns: [
        /\b(?:accept|approve|authori[sz]e)\b[^.!?\n]{0,20}\b(?:collect|payment|request)\b/i,
        /\bscan\b[^.!?\n]{0,20}\bqr\b/i,
        /\benter\b[^.!?\n]{0,20}\bupi\b[^.!?\n]{0,10}\bpin\b/i,
        /\bcollect request\b/i
      ]
    },
    negatedBy: [NEGATION_BEFORE]
  },
  {
    id: 'REFUND_LURE', name: 'Refund, cashback or reversal offer', weight: 25, severity: 'medium',
    category: 'Payment', incidentHint: 'banking',
    explanation: 'Fake refund or cashback messages ask you to click a link or approve a request to "receive" money. Real refunds go back to the original payment method without any action beyond what you started.',
    detect: {
      patterns: [
        /\b(?:refund|cashback|cash back|reversal|reimbursement)\b[^.!?\n]{0,60}\b(?:click|tap|link|claim|approve|accept|verify|apply)\b/i,
        /\b(?:click|tap|claim|apply)\b[^.!?\n]{0,40}\b(?:refund|cashback|cash back|reversal)\b/i
      ]
    }
  },
  {
    id: 'ACCOUNT_THREAT', name: 'Threatens to block or suspend your account', weight: 20, severity: 'medium',
    category: 'Pressure', incidentHint: 'phishing',
    explanation: 'Scammers threaten to block, suspend or close an account to make you act before you think. Real providers rarely lock accounts by SMS and then ask you to click a link to fix it.',
    detect: {
      patterns: [
        /\b(?:account|card|sim|number|upi|wallet|service|kyc)\b[^.!?\n]{0,30}\b(?:blocked|suspended|deactivated|closed|frozen|terminated|disabled|locked|expire[sd]?|restricted)\b/i,
        /\bwill be (?:blocked|suspended|deactivated|closed|frozen|terminated|disabled|locked)\b/i
      ]
    }
  },
  {
    id: 'KYC_PRETEXT', name: 'KYC, PAN or Aadhaar "update" pretext', weight: 25, severity: 'medium',
    category: 'Impersonation', incidentHint: 'banking',
    explanation: '"Update your KYC" or "link your PAN or Aadhaar" is one of the most common bank-fraud pretexts. KYC updates are done inside the official app or at a branch, not through links in messages.',
    detect: {
      patterns: [
        /\b(?:kyc|know your customer)\b[^.!?\n]{0,40}\b(?:update|verify|verification|expire[sd]?|pending|incomplete|complete|expiry)\b/i,
        /\b(?:update|verify|complete|link)\b[^.!?\n]{0,25}\b(?:kyc|pan|aadhaar|aadhar)\b/i
      ]
    }
  },
  {
    id: 'PRIZE_REWARD', name: 'Unrealistic prize, reward or lottery', weight: 25, severity: 'medium',
    category: 'Lure', incidentHint: 'phishing',
    explanation: 'Unexpected prizes, lotteries and rewards are used to lure people into sharing details or paying "fees". If you did not enter a contest, you have not won one.',
    detect: {
      patterns: [
        /\b(?:you(?:'ve| have)? (?:won|been selected|been chosen)|lucky (?:draw|winner|customer)|lottery|jackpot|claim your (?:prize|reward|gift|bonus)|free (?:iphone|gift|recharge)|gift card|reward points? (?:expire|will expire))\b/i,
        /\bcongratulations\b[^.!?\n]{0,60}\b(?:won|prize|reward|selected|winner|gift)\b/i
      ]
    }
  },
  {
    id: 'GUARANTEED_EARNINGS', name: 'Guaranteed income or returns', weight: 30, severity: 'high',
    category: 'Lure', incidentHint: 'job',
    explanation: 'No genuine job or investment can guarantee high earnings or returns. Promises such as "earn thousands per day" or "double your money" are classic job, task and investment scams.',
    detect: {
      patterns: [
        /\bearn\b[^.!?\n]{0,15}(?:rs\.?|inr|₹)?\s?\d[\d,]*\s?k?\s*(?:\/|per|a|every)\s*(?:day|hour|week|task)\b/i,
        /\bguaranteed\b[^.!?\n]{0,15}\b(?:income|returns?|profit|salary|earnings?|payout)\b/i,
        /\b(?:double|triple)\b[^.!?\n]{0,15}\b(?:your )?(?:money|investment)\b/i,
        /\b\d{2,3}\s?%\s?(?:daily|weekly)?\s?(?:returns?|profit)\b/i,
        /\b(?:daily|instant)\s+(?:income|salary|payout|payment)\b/i
      ]
    }
  },
  {
    id: 'JOB_LURE', name: 'Work-from-home or easy-task job offer', weight: 15, severity: 'medium',
    category: 'Lure', incidentHint: 'job',
    explanation: 'Unsolicited work-from-home, part-time or "simple task" offers (liking videos, rating products) are widely reported scam hooks, especially when they arrive by WhatsApp or Telegram.',
    detect: {
      patterns: [
        /\bwork from home\b/i,
        /\bpart[- ]?time\b[^.!?\n]{0,20}\b(?:job|work|income|earning)\b/i,
        /\bno (?:experience|qualification|skills?) (?:needed|required|necessary)\b/i,
        /\b(?:like|rate|review|subscribe)\b[^.!?\n]{0,25}\b(?:videos?|products?|youtube|channels?|reels?)\b[^.!?\n]{0,20}\b(?:earn|pay|income|commission)\b/i,
        /\bselected for\b[^.!?\n]{0,30}\b(?:job|position|role|work|task)\b/i
      ]
    }
  },
  {
    id: 'LEGAL_THREAT', name: 'Threat of arrest, legal action or penalty', weight: 25, severity: 'high',
    category: 'Pressure', incidentHint: 'impersonation',
    explanation: 'Messages that threaten arrest, a court case, a warrant or a penalty are designed to frighten you into paying or sharing details. Genuine authorities do not demand payment or secrecy this way, and "digital arrest" does not exist in law.',
    detect: {
      patterns: [
        /\b(?:arrest(?:ed)?|arrest warrant|warrant|legal action|court case|criminal case|fir\b|jail|prosecut\w*|money laundering|narcotics|drugs? (?:found|seized|parcel)|case (?:is |has been )?(?:registered|filed))\b/i
      ]
    }
  },
  {
    id: 'GOV_AUTHORITY', name: 'Claims to be police or a government agency', weight: 15, severity: 'medium',
    category: 'Impersonation', incidentHint: 'impersonation',
    explanation: 'Scammers pose as police, CBI, customs, tax, telecom or other officials because people obey authority. This message claims such an identity; ShieldCheck cannot verify that claim.',
    detect: {
      patterns: [
        /\b(?:cbi|cyber (?:cell|crime branch)|enforcement directorate|narcotics (?:bureau|control)|income tax (?:department|officer)|customs (?:department|officer)|trai|telecom department|supreme court|high court|police (?:station|officer|department)|inspector)\b/i
      ]
    }
  },
  {
    id: 'ORG_IMPERSONATION', name: 'Names a bank, courier or company (unverified)', weight: 10, severity: 'low',
    category: 'Impersonation', incidentHint: 'banking',
    explanation: 'The message claims to come from a bank, payment app, courier or service. ShieldCheck cannot confirm who really sent it, and sender names and numbers can be faked.',
    detect: {
      patterns: [
        /\b(?:sbi|hdfc|icici|axis bank|kotak|pnb|bank of baroda|paytm|phonepe|google pay|gpay|npci|rbi|uidai|epfo|amazon|flipkart|fedex|dhl|blue ?dart|india post|delhivery|customer (?:care|support)|support team|security team|your bank|bank officer)\b/i
      ]
    }
  },
  {
    id: 'PARCEL_PRETEXT', name: 'Parcel or delivery problem pretext', weight: 15, severity: 'medium',
    category: 'Lure', incidentHint: 'shopping',
    explanation: 'A parcel "on hold" or "undelivered" is a frequent hook for fake delivery-fee and phishing messages. Check real deliveries in the courier\'s or shop\'s official app.',
    detect: {
      patterns: [
        /\b(?:parcel|package|shipment|consignment|courier|delivery)\b[^.!?\n]{0,40}\b(?:on hold|held|pending|failed|undelivered|stuck|returned|address (?:incomplete|issue|problem)|customs)\b/i
      ]
    }
  },
  {
    id: 'APP_INSTALL_REQUEST', name: 'Asks you to install an app or share your screen', weight: 30, severity: 'high',
    category: 'Device', incidentHint: 'malicious-app',
    explanation: 'Installing an APK or a remote-access or screen-sharing app lets a stranger watch your screen and read codes. Banks and agencies do not ask customers to do this.',
    detect: {
      patterns: [
        /\.apk\b/i,
        /\b(?:anydesk|teamviewer|quicksupport|quick support|airdroid|rustdesk|ammyy|screen ?mirroring)\b/i,
        /\b(?:install|download)\b[^.!?\n]{0,30}\b(?:app|application|apk)\b/i,
        /\bshare (?:your )?screen\b|\bscreen ?shar(?:e|ing)\b|\bremote access\b/i
      ]
    },
    negatedBy: [NEGATION_BEFORE]
  },
  {
    id: 'MOVE_CHANNEL', name: 'Tries to move the chat to WhatsApp or Telegram', weight: 15, severity: 'medium',
    category: 'Pressure', incidentHint: 'job',
    explanation: 'Scammers often move conversations to private channels where there is no moderation or record. Be wary of a message that insists you continue elsewhere.',
    detect: {
      patterns: [
        /\b(?:contact|message|text|join|chat|ping|dm)\b[^.!?\n]{0,30}\b(?:whatsapp|telegram|signal)\b/i,
        /\b(?:whatsapp|telegram)\b[^.!?\n]{0,15}\b(?:me|us|group|channel|number|link)\b/i,
        /\bwa\.me\/|\bt\.me\//i
      ]
    }
  },
  {
    id: 'ISOLATION_PRESSURE', name: 'Tells you to stay silent or stay on the call', weight: 20, severity: 'medium',
    category: 'Pressure', incidentHint: 'impersonation',
    explanation: 'Being told not to tell anyone, to keep the matter confidential or to stay on the call or video prevents you from checking the claim with family or your bank. This is a pressure tactic.',
    detect: {
      patterns: [
        /\b(?:do not|don'?t|dont) (?:tell|inform|share this with|discuss)\b[^.!?\n]{0,25}\b(?:anyone|anybody|family|bank|police|others)\b/i,
        /\bkeep (?:this )?(?:confidential|secret|private)\b/i,
        /\b(?:stay|remain)\b[^.!?\n]{0,10}\b(?:on (?:the )?(?:call|line|video)|connected)\b/i,
        /\bdo not (?:disconnect|hang up|cut the call)\b/i
      ]
    }
  },
  {
    id: 'ID_DOC_REQUEST', name: 'Asks for identity documents or a selfie', weight: 25, severity: 'medium',
    category: 'Credentials', incidentHint: 'job',
    explanation: 'Requests for Aadhaar, PAN, passport or a selfie can lead to identity theft, loans or SIM cards taken in your name. Share them only with organisations you have verified yourself.',
    detect: {
      patterns: [
        /\b(?:send|share|upload|submit|provide|email)\b[^.!?\n]{0,25}\b(?:aadhaar|aadhar|pan card|passport|driving licen[cs]e|selfie|photo id|id proof|bank statement)\b/i
      ]
    },
    negatedBy: [NEGATION_BEFORE]
  },
  {
    id: 'URGENCY', name: 'Urgency or time pressure', weight: 10, severity: 'low',
    category: 'Pressure', incidentHint: null,
    explanation: 'Words like "immediately", "today" and "last chance" are used to rush you. Urgency alone is not proof of a scam, but it often appears alongside one.',
    detect: {
      patterns: [
        /\b(?:immediately|urgent(?:ly)?|right now|act now|last chance|without delay|asap|within \d+\s?(?:hours?|hrs?|minutes?|mins?)|expires? (?:today|soon|tonight)|today only|final (?:notice|warning|reminder)|before midnight)\b/i
      ]
    }
  },
  {
    id: 'CALL_TO_ACTION_LINK', name: 'Tells you to click or tap a link', weight: 10, severity: 'low',
    category: 'Link', incidentHint: 'phishing',
    explanation: 'Messages that tell you to "click here" or "tap the link" to fix, verify or claim something often lead to look-alike login pages. Use the official app or type the address yourself instead.',
    detect: {
      patterns: [
        /\b(?:click|tap|open|visit|follow|use)\b[^.!?\n]{0,20}\b(?:link|here|below|url|website)\b/i,
        /\b(?:click|tap) here\b/i
      ]
    }
  },
  {
    id: 'URL_SHORTENER', name: 'Contains a shortened link', weight: 15, severity: 'medium',
    category: 'Link', incidentHint: 'phishing', matchesUrls: true,
    explanation: 'Link shorteners hide the real destination. Genuine banks and couriers rarely use anonymous shortened links for sensitive requests. ShieldCheck does not expand or open the link.',
    detect: { features: [{ feature: 'hasShortenedUrl', eq: true }] }
  },
  {
    id: 'URL_HIGH_RISK', name: 'Contains a link the URL Investigator rates High Risk', weight: 30, severity: 'high',
    category: 'Link', incidentHint: 'phishing', matchesUrls: true,
    explanation: 'The existing URL Investigator rules scored at least one link in this message as High Risk (for example a look-alike domain, IP address or suspicious keywords). It is a heuristic reading of the text only; the link was never opened.',
    detect: { features: [{ feature: 'maxUrlScore', gte: 51 }] }
  },
  {
    id: 'URL_MEDIUM_RISK', name: 'Contains a link the URL Investigator rates Medium Risk', weight: 12, severity: 'low',
    category: 'Link', incidentHint: 'phishing', matchesUrls: true,
    explanation: 'The URL Investigator found some suspicious traits in a link in this message. Inspect it before interacting. The link was never opened.',
    detect: { features: [{ feature: 'maxUrlScore', gte: 21, lte: 50 }] }
  },
  {
    id: 'PHONE_CONTACT_INSTRUCTION', name: 'Tells you to call or message a number', weight: 10, severity: 'low',
    category: 'Contact', incidentHint: 'impersonation',
    explanation: 'Being told to call or message a number given in the message sends you to the sender\'s own "support line". Use the number on your card, passbook or the official website instead.',
    detect: {
      patterns: [
        /\b(?:call|contact|whatsapp|dial|message|text)\b[^.!?\n]{0,20}(?:\+?\d[\d\s-]{8,}\d)/i
      ]
    }
  },
  {
    id: 'FOREIGN_NUMBER', name: 'Mentions an international phone number', weight: 8, severity: 'low',
    category: 'Contact', incidentHint: null,
    explanation: 'The message includes a phone number with a non-Indian country code. That is not proof of fraud, but unexpected international numbers deserve extra caution.',
    detect: { features: [{ feature: 'hasForeignPhone', eq: true }] }
  },
  {
    id: 'GENERIC_GREETING', name: 'Generic greeting (supporting signal)', weight: 5, severity: 'low',
    category: 'Wording', incidentHint: null,
    explanation: 'Greetings such as "Dear customer" suggest a bulk message. This is only a weak supporting signal; many genuine messages are generic too.',
    detect: { patterns: [/\bdear (?:customer|user|sir|madam|client|valued|account holder|beneficiary)\b/i] }
  },
  {
    id: 'EXCESSIVE_EMPHASIS', name: 'Heavy capitals or exclamation marks (supporting signal)', weight: 5, severity: 'low',
    category: 'Wording', incidentHint: null,
    explanation: 'Long stretches of capitals or many exclamation marks are sometimes used to create alarm. This is only a weak supporting signal and is not proof of anything.',
    detect: { features: [{ feature: 'exclamationCount', gte: 3 }, { feature: 'capsRatio', gte: 0.6 }] }
  }
];

export const MESSAGE_TYPES = ['SMS', 'WhatsApp', 'Email', 'Job Offer', 'Payment Request', 'Other'];

/** TLDs accepted when a link is written without "http" or a path (e.g. "refund-help.xyz"). */
export const BARE_DOMAIN_TLDS = [
  'com', 'in', 'net', 'org', 'xyz', 'top', 'info', 'co', 'io', 'me', 'ly', 'gl', 'cc', 'link', 'click',
  'site', 'online', 'app', 'shop', 'store', 'biz', 'live', 'vip', 'club', 'tk', 'ml', 'ga', 'cf', 'gq', 'icu', 'buzz'
];

/** Sample messages for the "Try an example" chips. They are fictional test text, not real organisations. */
export const EXAMPLE_MESSAGES = [
  { label: 'Fake KYC warning', type: 'SMS', text: 'Dear customer, your bank account will be blocked today. Verify your KYC immediately using this link: http://secure-kyc-update.xyz/verify' },
  { label: 'Work-from-home fee', type: 'Job Offer', text: 'Congratulations! You have been selected for a work-from-home job. Earn Rs 5000 per day. Pay a registration fee to start earning. Contact us on WhatsApp.' },
  { label: 'Parcel fee', type: 'SMS', text: 'Your parcel is on hold. Pay a small delivery fee using this link: bit.ly/3xParcel' },
  { label: 'Prize + OTP', type: 'WhatsApp', text: 'You have won a prize! Share your OTP to claim your reward.' },
  { label: 'Account suspended', type: 'Email', text: 'Your account has been suspended. Click here to restore access.' },
  { label: 'Looks ordinary', type: 'SMS', text: 'Your OTP for login is 482913. Do not share it with anyone. Valid for 10 minutes.' }
];

export default scamRules;
