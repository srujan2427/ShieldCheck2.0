import React from 'react';
import Icon from '../common/Icons.jsx';
import { PASSWORD_LEVELS, URL_LEVELS } from '../../utils/historyUtils.js';

const HistoryFilters = ({ filters, onChange, onClearAll, total, shown }) => (
  <div className="card filters">
    <div className="filter-field">
      <label htmlFor="f-type" className="field-label">Type</label>
      <select id="f-type" className="input" value={filters.type} onChange={e => onChange({ ...filters, type: e.target.value, level: 'all' })}>
        <option value="all">All scans</option>
        <option value="password">Password</option>
        <option value="url">URL</option>
      </select>
    </div>
    <div className="filter-field">
      <label htmlFor="f-level" className="field-label">Result</label>
      <select id="f-level" className="input" value={filters.level} onChange={e => onChange({ ...filters, level: e.target.value })}>
        <option value="all">Any result</option>
        {(filters.type !== 'url') && PASSWORD_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
        {(filters.type !== 'password') && URL_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
      </select>
    </div>
    <div className="filter-field grow">
      <label htmlFor="f-query" className="field-label">Search URLs</label>
      <input id="f-query" className="input" type="search" placeholder="e.g. bit.ly" value={filters.query}
        onChange={e => onChange({ ...filters, query: e.target.value })} />
    </div>
    <div className="filter-actions">
      <span className="small muted">{shown} of {total}</span>
      <button type="button" className="btn btn-danger btn-sm" onClick={onClearAll} disabled={total === 0}>
        <Icon name="trash" size={16} /> Clear all
      </button>
    </div>
  </div>
);

export default HistoryFilters;
