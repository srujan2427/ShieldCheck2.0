import React from 'react';
import { Link } from 'react-router-dom';
import ScoreGauge from '../common/ScoreGauge.jsx';
import RiskBadge from '../common/RiskBadge.jsx';
import Icon from '../common/Icons.jsx';

const CATEGORY_LABEL = {
  protocol: 'Protocol', domain: 'Domain', shortener: 'Shortener',
  structure: 'Structure', content: 'Content', path: 'Path'
};

const Row = ({ label, value }) => (
  <tr><th scope="row">{label}</th><td className="mono break">{value || '—'}</td></tr>
);

/** Presents one URL investigation: score, parsed parts, every triggered rule explained. */
const URLResults = ({ result, savedId }) => {
  const { parsedURL: p, triggeredRules: triggered, evaluatedRules } = result;
  const clear = evaluatedRules.filter(r => !r.triggered);
  const totalWeight = triggered.reduce((s, r) => s + r.weight, 0);

  return (
    <section className="results" aria-live="polite" aria-label="URL investigation results">
      <div className="card card-glow result-summary">
        <ScoreGauge score={result.score} label="Risk score" size="lg" type="url" />
        <div className="result-summary-body">
          <RiskBadge level={result.riskLevel} />
          <p className="muted">
            {triggered.length === 0
              ? 'No suspicious indicators were triggered.'
              : `${triggered.length} of ${evaluatedRules.length} rules triggered (total weight ${totalWeight}${totalWeight > 100 ? ', capped at 100' : ''}).`}
          </p>
          <p className="mono break small">{result.url}</p>
          <p className="small muted"><Icon name="lock" size={14} /> This URL was only analyzed as text — it was never visited or opened.</p>
        </div>
      </div>

      <div className="grid-2 results-grid">
        <div className="card">
          <h3 className="section-title"><Icon name="alert" size={18} /> Triggered security rules</h3>
          {triggered.length === 0
            ? <p className="muted">Nothing suspicious found by the heuristic rules.</p>
            : (
              <ul className="rule-list">
                {triggered.map(r => (
                  <li key={r.id}>
                    <div className="rule-head">
                      <strong>{r.name}</strong>
                      <span className="badge badge-warning">+{r.weight}</span>
                      <span className="badge badge-violet">{CATEGORY_LABEL[r.category] || r.category}</span>
                    </div>
                    <p className="small muted">{r.description}</p>
                  </li>
                ))}
              </ul>
            )}
        </div>

        <div className="card card-violet">
          <h3 className="section-title"><Icon name="shield" size={18} /> Safety recommendations</h3>
          <ol className="rec-list">
            {result.recommendations.map((r, i) => <li key={i}>{r}</li>)}
          </ol>
        </div>
      </div>

      <div className="grid-2 results-grid">
        <div className="card">
          <h3 className="section-title"><Icon name="link" size={18} /> How the URL was parsed</h3>
          <table className="kv-table">
            <tbody>
              <Row label="Protocol" value={p.hasExplicitProtocol ? p.protocol : `${p.protocol} (assumed — none given)`} />
              <Row label="Hostname" value={p.hostname} />
              <Row label="Registrable domain" value={p.domain} />
              <Row label="Subdomains" value={p.subdomains ? `${p.subdomains} (${p.subdomainCount})` : 'none'} />
              <Row label="TLD" value={p.tld} />
              <Row label="Port" value={p.port || 'default'} />
              <Row label="Path" value={p.pathname} />
              <Row label="Length" value={`${result.features.urlLength} characters`} />
            </tbody>
          </table>
        </div>

        <div className="card">
          <h3 className="section-title"><Icon name="check" size={18} /> Rules that passed ({clear.length})</h3>
          <ul className="clear-list">
            {clear.map(r => <li key={r.id}><Icon name="check" size={14} /> {r.name}</li>)}
          </ul>
        </div>
      </div>

      <div className="result-actions">
        {savedId
          ? <>
              <span className="badge badge-success"><Icon name="check" size={12} /> Saved to history</span>
              <Link className="btn btn-secondary btn-sm" to={`/reports?scan=${savedId}`}><Icon name="file" size={16} /> View / download report</Link>
            </>
          : <span className="badge badge-info">Not saved to history</span>}
      </div>

      <p className="disclaimer">
        <strong>Heuristic analysis cannot guarantee phishing detection.</strong> ShieldCheck inspects the URL's structure only.
        A "Low Risk" result does not prove a site is safe, and a high score does not prove it is malicious.
        When in doubt, do not enter credentials — go to the organization's official site directly.
      </p>
    </section>
  );
};

export default URLResults;
