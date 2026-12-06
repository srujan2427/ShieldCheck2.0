import React, { Suspense, lazy, useMemo } from 'react';
import { Link } from 'react-router-dom';
import InfoCard from '../components/common/InfoCard.jsx';
import LoadingSpinner from '../components/common/LoadingSpinner.jsx';
import Icon from '../components/common/Icons.jsx';
import RecentActivity from '../components/dashboard/RecentActivity.jsx';
import useScanHistory from '../hooks/useScanHistory.js';
import { computeStatistics } from '../utils/historyUtils.js';

// Recharts is the largest dependency, so it is loaded only when the dashboard opens
const DashboardCharts = lazy(() => import('../components/dashboard/DashboardCharts.jsx'));

const percent = (part, whole) => (whole === 0 ? 0 : Math.round((part / whole) * 100));

const DashboardPage = () => {
  const { scans } = useScanHistory();
  const stats = useMemo(() => computeStatistics(scans), [scans]);

  const insights = [];
  if (stats.totalPasswordScans > 0) {
    const weak = percent(stats.weakPasswords, stats.totalPasswordScans);
    insights.push(weak > 0
      ? `${weak}% of analyzed passwords were Weak or Very Weak — consider a passphrase or password manager.`
      : 'None of your analyzed passwords were Weak or Very Weak. Keep using unique passwords per account.');
  }
  if (stats.totalURLScans > 0) {
    const high = percent(stats.highRiskURLs, stats.totalURLScans);
    insights.push(high > 0
      ? `${high}% of investigated URLs were High Risk — avoid entering credentials on them.`
      : 'No High Risk URLs among those you investigated. Heuristics are not a guarantee — stay cautious.');
  }
  if (stats.totalMessageScans > 0) {
  const high = percent(stats.highRiskMessages, stats.totalMessageScans);
  insights.push(high > 0
    ? `${high}% of analysed messages were High Risk — avoid clicking links or sharing sensitive information in response.`
    : 'No High Risk messages were detected in your analysed messages. This does not guarantee that every message is safe.');
}

  return (
    <div className="page animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Security Dashboard</h1>
        <p className="page-subtitle">Live statistics computed from your own saved scans — nothing here is sample data.</p>
      </div>

      {stats.totalScans === 0 && (
        <div className="card card-glow empty-state">
          <div className="empty-state-icon"><Icon name="chart" size={48} /></div>
          <p className="empty-state-text">No scans yet</p>
          <p className="empty-state-subtext">Run a password, URL or scam message analysis and the dashboard will populate automatically.</p>
          <div className="cta-row">
            <Link to="/password" className="btn btn-primary">Analyze a password</Link>
            <Link to="/url" className="btn btn-secondary">Investigate a URL</Link>
            <Link to="/scam-detector" className="btn btn-secondary">
  Detect a scam message
</Link>
          </div>
        </div>
      )}

      <div className="grid-4">
  <InfoCard
    title="Total scans"
    value={stats.totalScans}
    icon={<Icon name="shield" size={28} />}
    subtitle="All time (last 100 kept)"
  />

  <InfoCard
    title="Password scans"
    value={stats.totalPasswordScans}
    icon={<Icon name="key" size={28} />}
    subtitle={stats.totalPasswordScans ? `Avg score ${stats.avgPasswordScore}/100` : 'No data yet'}
  />

  <InfoCard
    title="URL scans"
    value={stats.totalURLScans}
    icon={<Icon name="link" size={28} />}
    subtitle={stats.totalURLScans ? `Avg risk ${stats.avgURLScore}/100` : 'No data yet'}
  />

  <InfoCard
    title="Message scans"
    value={stats.totalMessageScans}
    icon={<Icon name="message-square" size={28} />}
    subtitle={stats.totalMessageScans ? `Avg risk ${stats.avgMessageScore}/100` : 'No data yet'}
  />

  <InfoCard
    title="High-risk URLs"
    value={stats.highRiskURLs}
    icon={<Icon name="alert" size={28} />}
    subtitle={stats.totalURLScans ? `${percent(stats.highRiskURLs, stats.totalURLScans)}% of URL scans` : 'No data yet'}
  />

  <InfoCard
    title="High-risk messages"
    value={stats.highRiskMessages}
    icon={<Icon name="alert-triangle" size={28} />}
    subtitle={stats.totalMessageScans ? `${percent(stats.highRiskMessages, stats.totalMessageScans)}% of message scans` : 'No data yet'}
  />
</div>
      {insights.length > 0 && (
        <div className="card card-violet">
          <h3 className="section-title"><Icon name="shield" size={18} /> Security overview</h3>
          <ul className="rec-list bullets">{insights.map((t, i) => <li key={i}>{t}</li>)}</ul>
        </div>
      )}

      <Suspense fallback={<LoadingSpinner text="Loading charts…" />}>
        <DashboardCharts stats={stats} scans={scans} />
      </Suspense>

      <RecentActivity scans={stats.recentScans} />
    </div>
  );
};

export default DashboardPage;
