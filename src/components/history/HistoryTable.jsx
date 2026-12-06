import React from 'react';
import { Link } from 'react-router-dom';
import RiskBadge from '../common/RiskBadge.jsx';
import Icon from '../common/Icons.jsx';
import { formatDate } from '../../utils/reportUtils.js';

const HistoryTable = ({ scans, onDelete }) => (
  <div className="table-wrapper">
    <table className="history-table">
      <thead>
        <tr>
          <th>Type</th><th>Subject</th><th>Score</th><th>Result</th><th>Date</th><th><span className="sr-only">Actions</span></th>
        </tr>
      </thead>
      <tbody>
        {scans.map(s => (
          <tr key={s.id}>
            <td>
              <span className={`type-pill ${s.type}`}>
                <Icon name={s.type === 'password' ? 'key' : 'link'} size={14} /> {s.type === 'password' ? 'Password' : 'URL'}
              </span>
            </td>
            <td className="break subject-cell">{s.type === 'url' ? s.subject : <span className="muted">•••••••• (never stored)</span>}</td>
            <td><strong>{s.score}</strong>/100</td>
            <td><RiskBadge level={s.result} /></td>
            <td className="nowrap small">{formatDate(s.date)}</td>
            <td className="nowrap actions-cell">
              <Link className="btn btn-ghost btn-sm" to={`/reports?scan=${s.id}`}>
                <Icon name="file" size={14} /> Report
              </Link>
              <button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete(s.id)} aria-label={`Delete ${s.type} scan from ${formatDate(s.date)}`}>
                <Icon name="trash" size={14} /> Delete
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default HistoryTable;
