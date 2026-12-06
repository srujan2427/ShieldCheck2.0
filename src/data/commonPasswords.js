/**
 * Common Weak Passwords Dictionary
 * ================================
 * DECLARATIVE PROGRAMMING PARADIGM - Data-driven configuration
 * 
 * A curated list of commonly used weak passwords for detection purposes.
 * Used by the PasswordAnalyzer to flag passwords that appear in known
 * breach dictionaries and common password lists.
 */

const commonPasswords = [
  // Top commonly used passwords
  'password', '123456', '12345678', 'qwerty', 'abc123',
  'monkey', '1234567', 'letmein', 'trustno1', 'dragon',
  'baseball', 'iloveyou', 'master', 'sunshine', 'ashley',
  'michael', 'shadow', '123123', '654321', 'superman',
  'qazwsx', 'michael', 'football', 'password1', 'password123',
  'batman', 'login', 'starwars', 'hello', 'charlie',
  'donald', 'admin', 'passw0rd', 'master', 'welcome',
  'flower', '666666', '111111', 'access', 'god',
  'hunter', 'buster', 'soccer', 'hockey', 'killer',
  'george', 'andrew', 'joshua', 'thomas', 'jessica',
  'robert', 'daniel', 'jordan', 'jennifer', 'hunter2',
  
  // Numeric patterns
  '000000', '1234', '12345', '123456789', '1234567890',
  '0987654321', '987654321', '11111111', '00000000',
  '12341234', '11223344', '99999999', '88888888',
  '77777777', '55555555', '33333333', '22222222',
  '1111', '1212', '7777', '1004',
  
  // Keyboard patterns
  'qwerty123', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm',
  'asdf', 'zxcvbn', 'qweasd', 'q1w2e3r4', 'q1w2e3',
  '1qaz2wsx', '1q2w3e4r', 'zaq12wsx', 'qazwsxedc',
  
  // Common words
  'love', 'princess', 'angel', 'secret', 'summer',
  'winter', 'spring', 'lovely', 'freedom', 'money',
  'pepper', 'cheese', 'cookie', 'coffee', 'chicken',
  'diamond', 'orange', 'banana', 'purple', 'silver',
  'golden', 'matrix', 'tiger', 'falcon', 'phoenix',
  'shadow', 'thunder', 'hammer', 'ginger', 'dallas',
  'austin', 'london', 'paris', 'berlin', 'tokyo',
  
  // Common substitutions
  'p@ssword', 'p@ss', 'p@ssw0rd', 'adm1n', '@dmin',
  'l3tme1n', 'w3lcome', 's3cure', 'h4cker', 'r00t',
  
  // Tech-related
  'root', 'toor', 'admin123', 'administrator', 'guest',
  'default', 'server', 'test', 'test123', 'testing',
  'user', 'user123', 'temp', 'pass', 'pass123',
  'changeme', 'mysql', 'oracle', 'linux', 'windows',
  
  // Simple combinations
  'abc', 'abcdef', 'abcdefg', 'abcd1234', 'aa123456',
  'aaa111', 'aaa', 'aaaa', 'aaaaa', 'aaaaaa',
  'password1!', 'qwerty1', 'letmein1', 'welcome1',
  
  // Phrases
  'iloveu', 'ihateyou', 'fuckyou', 'trustme', 'openme',
  'letmein', 'keepout', 'getout', 'goaway', 'comehere',
  
  // Years and dates
  '2020', '2021', '2022', '2023', '2024', '2025', '2026',
  'jan2024', 'password2024', 'summer2024', 'winter2024',
  
  // Brand names often used
  'google', 'facebook', 'twitter', 'instagram', 'youtube',
  'netflix', 'amazon', 'apple', 'microsoft', 'samsung'
];

export default commonPasswords;

