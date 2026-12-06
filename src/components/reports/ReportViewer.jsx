import React, { useState } from 'react';
import Icon from '../common/Icons.jsx';
import RiskBadge from '../common/RiskBadge.jsx';

/** Shows the generated report text for one scan, with download and copy actions. */
const ReportViewer = ({ report }) => {
  const [copied, setCopied] = useState(false);
  const meta = report.getMetadata();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(report.getContent());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* clipboard unavailable */ }
  };

  return (
    <div className="card card-glow report-viewer">
      <div className="section-row">
        <div>
          <h3 className="section-title">{meta.type === 'password' ? 'Password' : 'URL'} analysis report</h3>
          <p className="small muted">{meta.date} · Score {meta.score}/100 · ID {meta.id}</p>
        </div>
        <RiskBadge level={meta.result} />
      </div>
      <pre className="report-text" tabIndex={0} aria-label="Report text">{report.getContent()}</pre>
      <div className="result-actions">
        <button type="button" className="btn btn-primary" onClick={() => report.download()}>
          <Icon name="download" size={18} /> Download .txt
        </button>
        <button type="button" className="btn btn-ghost" onClick={copy}>
          <Icon name={copied ? 'check' : 'copy'} size={18} /> {copied ? 'Copied' : 'Copy report'}
        </button>
      </div>
    </div>
  );
};

export default ReportViewer;
