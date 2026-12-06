import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import SecurityReport from '../classes/SecurityReport.js';
import ReportList from '../components/reports/ReportList.jsx';
import ReportViewer from '../components/reports/ReportViewer.jsx';
import Icon from '../components/common/Icons.jsx';
import useScanHistory from '../hooks/useScanHistory.js';

const ReportsPage = () => {
  const { scans } = useScanHistory();
  const [params, setParams] = useSearchParams();

  const requestedId = params.get('scan');
  const selected = scans.find(s => s.id === requestedId) || scans[0] || null;

  // OOP: one SecurityReport object wraps the chosen scan
  const report = useMemo(() => (selected ? new SecurityReport(selected) : null), [selected]);

  return (
    <div className="page animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Security Reports</h1>
        <p className="page-subtitle">
          Readable reports with scores, explained findings, risk classification and recommendations — downloadable as text.
        </p>
      </div>

      {!selected ? (
        <div className="card empty-state">
          <div className="empty-state-icon"><Icon name="file" size={48} /></div>
          <p className="empty-state-text">No reports available</p>
          <p className="empty-state-subtext">Run a scan with "Save to history" enabled to generate a report.</p>
          <div className="cta-row">
            <Link to="/password" className="btn btn-primary">Analyze a password</Link>
            <Link to="/url" className="btn btn-secondary">Investigate a URL</Link>
          </div>
        </div>
      ) : (
        <>
          {requestedId && !scans.some(s => s.id === requestedId) && (
            <p className="disclaimer">That scan no longer exists, so the most recent scan is shown instead.</p>
          )}
          <div className="reports-layout">
            <ReportList scans={scans} selectedId={selected.id} onSelect={(id) => setParams({ scan: id })} />
            <ReportViewer report={report} />
          </div>
        </>
      )}
    </div>
  );
};

export default ReportsPage;
