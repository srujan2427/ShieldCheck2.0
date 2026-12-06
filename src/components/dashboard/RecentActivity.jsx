import React from 'react';
import { Link } from 'react-router-dom';
import RiskBadge from '../common/RiskBadge.jsx';
import Icon from '../common/Icons.jsx';
import { formatDate } from '../../utils/reportUtils.js';

const RecentActivity = ({ scans }) => (
  <div className="card">
    <div className="section-row">
      <h3 className="section-title"><Icon name="clock" size={18} /> Recent scan activity</h3>
      {scans.length > 0 && <Link to="/history" className="small">View all →</Link>}
    </div>
    {scans.length === 0
      ? <p className="muted">No scans yet. Analyze a password or URL to see activity here.</p>
      : (
        <ul className="activity-list">
          {scans.map(s => (
            <li key={s.id}>
              <span className={`type-dot ${s.type}`}><Icon name={s.type === 'password' ? 'key' : 'link'} size={16} /></span>
              <div className="activity-main">
                <strong>{s.type === 'password' ? 'Password analysis' : 'URL investigation'}</strong>
                <span className="small muted break">{s.type === 'url' ? s.subject : 'Password masked — never stored'}</span>
              </div>
              <span className="activity-score">{s.score}</span>
              <RiskBadge level={s.result} />
              <span className="small muted activity-date">{formatDate(s.date)}</span>
            </li>
          ))}
        </ul>
      )}
  </div>
);

export default RecentActivity;
