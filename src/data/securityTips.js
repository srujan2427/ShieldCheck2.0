/**
 * Security Tips & Recommendations
 * ================================
 * DECLARATIVE PROGRAMMING PARADIGM - Configuration as data
 */

const securityTips = [
  {
    id: 1,
    title: 'Use Unique Passwords',
    description: 'Never reuse passwords across multiple accounts. If one service is breached, all accounts sharing that password become vulnerable.',
    category: 'passwords'
  },
  {
    id: 2,
    title: 'Enable Two-Factor Authentication',
    description: 'Add an extra layer of security by enabling 2FA wherever possible. Even if your password is compromised, 2FA can prevent unauthorized access.',
    category: 'authentication'
  },
  {
    id: 3,
    title: 'Use a Password Manager',
    description: 'Password managers generate and store complex unique passwords for each account, so you only need to remember one master password.',
    category: 'passwords'
  },
  {
    id: 4,
    title: 'Verify URLs Before Clicking',
    description: 'Always check the full URL before entering credentials. Look for HTTPS, verify the domain name, and be wary of misspellings or unusual characters.',
    category: 'browsing'
  },
  {
    id: 5,
    title: 'Keep Software Updated',
    description: 'Regularly update your operating system, browser, and applications. Security patches fix known vulnerabilities that attackers exploit.',
    category: 'general'
  },
  {
    id: 6,
    title: 'Be Cautious with Email Links',
    description: 'Phishing emails often contain links to fake websites. Hover over links to preview the URL before clicking, and navigate directly to sites when in doubt.',
    category: 'browsing'
  },
  {
    id: 7,
    title: 'Use Passphrases Instead of Passwords',
    description: 'A passphrase like "correct horse battery staple" is both easier to remember and harder to crack than a short complex password like "P@s5w0rd".',
    category: 'passwords'
  },
  {
    id: 8,
    title: 'Check for HTTPS',
    description: 'Always verify that websites use HTTPS (look for the padlock icon) before entering any personal information or credentials.',
    category: 'browsing'
  },
  {
    id: 9,
    title: 'Avoid Public Wi-Fi for Sensitive Tasks',
    description: 'Public Wi-Fi networks can be easily monitored. Avoid accessing banking, email, or other sensitive accounts on public networks without a VPN.',
    category: 'network'
  },
  {
    id: 10,
    title: 'Review Account Activity Regularly',
    description: 'Periodically check your account activity and login history for any unauthorized access. Enable login notifications where available.',
    category: 'general'
  },
  {
    id: 11,
    title: 'Be Wary of URL Shorteners',
    description: 'Shortened URLs hide the true destination. Use URL expander tools to preview where shortened links lead before clicking them.',
    category: 'browsing'
  },
  {
    id: 12,
    title: 'Minimum 12 Characters',
    description: 'Modern security guidelines recommend passwords of at least 12-16 characters. Length is one of the strongest defenses against brute-force attacks.',
    category: 'passwords'
  },
  {
    id: 13,
    title: 'Avoid Personal Information in Passwords',
    description: 'Never use birthdays, names, pet names, or other personal information in your passwords. This information is often publicly available or easily guessed.',
    category: 'passwords'
  },
  {
    id: 14,
    title: 'Use Different Email Addresses',
    description: 'Consider using separate email addresses for critical accounts (banking, work) versus casual services (newsletters, social media) to limit breach exposure.',
    category: 'general'
  },
  {
    id: 15,
    title: 'Recognize Social Engineering',
    description: 'Be suspicious of urgent requests for personal information, unexpected attachments, or messages creating a sense of panic. Legitimate organizations rarely request sensitive data via email.',
    category: 'general'
  },
  {
    id: 16,
    title: 'Secure Your Recovery Options',
    description: 'Ensure your account recovery email and phone number are up to date and secure. These are often targeted by attackers to take over accounts.',
    category: 'authentication'
  }
];

export default securityTips;

