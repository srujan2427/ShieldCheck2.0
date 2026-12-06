
/**
 * History & Statistics Utilities
 * ==============================
 * FUNCTIONAL PROGRAMMING PARADIGM
 *
 * Pure functions for filtering scans, computing statistics
 * and preparing chart data.
 */

export const PASSWORD_LEVELS = [
  'Very Weak', 'Weak', 'Moderate', 'Strong', 'Very Strong'
];

export const URL_LEVELS = [
  'Low Risk', 'Medium Risk', 'High Risk'
];

export const MESSAGE_LEVELS = [
  'Low', 'Medium', 'High',
  'Low Risk', 'Medium Risk', 'High Risk'
];

const countBy = (scans, levels) =>
  levels.reduce(
    (acc, level) => ({
      ...acc,
      [level]: scans.filter(s => s.result === level).length
    }),
    {}
  );

const average = (scans) =>
  scans.length === 0
    ? 0
    : Math.round(
        scans.reduce((sum, s) => sum + s.score, 0) / scans.length
      );

export const filterScans = (
  scans,
  { type = 'all', level = 'all', query = '' } = {}
) => {
  const q = query.trim().toLowerCase();

  return scans
    .filter(s => type === 'all' || s.type === type)
    .filter(s => level === 'all' || s.result === level)
    .filter(s =>
      q === '' ||
      (s.type === 'url' && String(s.subject).toLowerCase().includes(q)) ||
      String(s.result).toLowerCase().includes(q) ||
      s.type.includes(q)
    );
};

/** Statistics computed from saved scans only. */
export const computeStatistics = (scans) => {
  const passwordScans = scans.filter(s => s.type === 'password');
  const urlScans = scans.filter(s => s.type === 'url');
  const messageScans = scans.filter(s => s.type === 'message');

  const riskDistribution = countBy(urlScans, URL_LEVELS);
  const strengthDistribution = countBy(passwordScans, PASSWORD_LEVELS);
  const messageRiskDistribution = countBy(messageScans, MESSAGE_LEVELS);

  const highRiskMessages =
    messageRiskDistribution.High +
    messageRiskDistribution['High Risk'];

  return {
    totalScans: scans.length,

    totalPasswordScans: passwordScans.length,
    totalURLScans: urlScans.length,
    totalMessageScans: messageScans.length,

    highRiskURLs: riskDistribution['High Risk'],
    highRiskMessages,

    weakPasswords:
      strengthDistribution['Very Weak'] +
      strengthDistribution['Weak'],

    avgPasswordScore: average(passwordScans),
    avgURLScore: average(urlScans),
    avgMessageScore: average(messageScans),

    strengthDistribution,
    riskDistribution,
    messageRiskDistribution,

    recentScans: scans.slice(0, 10)
  };
};

/** Oldest -> newest score series for the trend chart. */
export const buildTrendData = (scans, limit = 20) =>
  [...scans]
    .slice(0, limit)
    .reverse()
    .map((s, i) => ({
      scan: i + 1,
      date: s.date,
      passwordScore: s.type === 'password' ? s.score : null,
      urlRisk: s.type === 'url' ? s.score : null,
      messageRisk: s.type === 'message' ? s.score : null
    }));
