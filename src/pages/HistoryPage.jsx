import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import HistoryFilters from '../components/history/HistoryFilters.jsx';
import HistoryTable from '../components/history/HistoryTable.jsx';
import Icon from '../components/common/Icons.jsx';
import useScanHistory from '../hooks/useScanHistory.js';
import { filterScans } from '../utils/historyUtils.js';

const HistoryPage = () => {
  const { scans, removeScan, clearScans } = useScanHistory();
  const [filters, setFilters] = useState({ type: 'all', level: 'all', query: '' });

  const visible = useMemo(() => filterScans(scans, filters), [scans, filters]);

  const handleDelete = (id) => {
    if (window.confirm('Delete this scan from your history?')) removeScan(id);
  };
  const handleClearAll = () => {
    if (window.confirm(`Delete all ${scans.length} saved scans? This cannot be undone.`)) clearScans();
  };

  return (
    <div className="page animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Scan History</h1>
        <p className="page-subtitle">
          Scan metadata stored in this browser's LocalStorage: type, time, score and result.
          Passwords are never saved.
        </p>
      </div>

      <HistoryFilters filters={filters} onChange={setFilters} onClearAll={handleClearAll} total={scans.length} shown={visible.length} />

      {scans.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state-icon"><Icon name="clock" size={48} /></div>
          <p className="empty-state-text">Your history is empty</p>
          <p className="empty-state-subtext">Completed scans will appear here.</p>
          <div className="cta-row">
            <Link to="/password" className="btn btn-primary">Analyze a password</Link>
            <Link to="/url" className="btn btn-secondary">Investigate a URL</Link>
          </div>
        </div>
      ) : visible.length === 0 ? (
        <div className="card empty-state">
          <p className="empty-state-text">No scans match these filters</p>
          <button className="btn btn-ghost" onClick={() => setFilters({ type: 'all', level: 'all', query: '' })}>Reset filters</button>
        </div>
      ) : (
        <HistoryTable scans={visible} onDelete={handleDelete} />
      )}
    </div>
  );
};

export default HistoryPage;
