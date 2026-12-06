import React from 'react';
import Icon from '../common/Icons.jsx';
import { formatDate } from '../../utils/reportUtils.js';

const ReportList = ({ scans, selectedId, onSelect }) => (
  <div className="card report-list">
    <h3 className="section-title">Choose a scan</h3>
    <ul>
      {scans.map(s => (
        <li key={s.id}>
          <button
            type="button"
            className={`report-item ${s.id === selectedId ? 'selected' : ''}`}
            onClick={() => onSelect(s.id)}
            aria-current={s.id === selectedId}
          >
            <span className={`type-dot ${s.type}`}><Icon name={s.type === 'password' ? 'key' : 'link'} size={16} /></span>
            <span className="report-item-main">
              <strong>{s.type === 'password' ? 'Password analysis' : 'URL investigation'}</strong>
              <span className="small muted break">{s.type === 'url' ? s.subject : 'Password masked'}</span>
              <span className="small muted">{formatDate(s.date)} · {s.result} · {s.score}/100</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  </div>
);

export default ReportList;
