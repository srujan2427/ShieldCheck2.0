import React from 'react';
import { Link } from 'react-router-dom';
import ScoreGauge from '../common/ScoreGauge.jsx';
import RiskBadge from '../common/RiskBadge.jsx';
import Tooltip from '../common/Tooltip.jsx';
import Icon from '../common/Icons.jsx';

const Stat = ({ label, value, hint }) => (
  <div className="stat-tile">
    <span className="stat-label">{hint ? <Tooltip text={hint}><span className="has-tip">{label}</span></Tooltip> : label}</span>
    <span className="stat-value">{value}</span>
  </div>
);

/** Presents one password analysis: score, entropy, crack time, explained checks, advice. */
const PasswordResults = ({ result, length, savedId }) => {
  const failed = result.checks.filter(c => !c.passed);

  return (
    <section className="results" aria-live="polite" aria-label="Password analysis results">
      <div className="card card-glow result-summary">
        <ScoreGauge score={result.score} label="Strength score" size="lg" type="password" />
        <div className="result-summary-body">
          <RiskBadge level={result.strength} />
          <p className="muted">
            {failed.length === 0
              ? 'No weaknesses detected by the heuristic checks.'
              : `${failed.length} weakness${failed.length > 1 ? 'es' : ''} detected - explained below.`}
          </p>
          <div className="stat-grid">
            <Stat label="Length" value={`${length} chars`} />
            <Stat label="Entropy" value={`${result.entropy} bits`}
              hint="Entropy = length × log₂(character-set size)" />
            <Stat label="Est. crack time" value={result.crackTime.time}
              hint="Offline brute force at 10 billion guesses/second" />
          </div>
          <p className="small muted">
            <Icon name="info" size={14} /> {result.crackTime.description} <em>{result.crackTime.assumptions}</em>
          </p>
        </div>
      </div>

      <div className="grid-2 results-grid">
        <div className="card">
          <h3 className="section-title"><Icon name="search" size={18} /> Why this score — every check explained</h3>
          <ul className="check-list">
            {result.checks.map(c => (
              <li key={c.name} className={c.passed ? 'pass' : 'fail'}>
                <span className="check-icon"><Icon name={c.passed ? 'check' : 'x'} size={16} /></span>
                <div>
                  <strong>{c.name}</strong>
                  <span className="check-score">{c.score > 0 ? `+${c.score}` : c.score} pts</span>
                  <p className="small muted">{c.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="card card-violet">
          <h3 className="section-title"><Icon name="shield" size={18} /> Personalized recommendations</h3>
          <ol className="rec-list">
            {result.recommendations.map((r, i) => <li key={i}>{r}</li>)}
          </ol>
        </div>
      </div>

      <div className="result-actions">
        {savedId
          ? <>
              <span className="badge badge-success"><Icon name="check" size={12} /> Saved to history (no password stored)</span>
              <Link className="btn btn-secondary btn-sm" to={`/reports?scan=${savedId}`}><Icon name="file" size={16} /> View / download report</Link>
            </>
          : <span className="badge badge-info">Not saved to history</span>}
      </div>

      <p className="disclaimer">
        Scores are heuristic estimates. Entropy assumes characters are chosen at random, so it overstates the strength of
        predictable passwords; crack time assumes an offline brute-force attack at 10 billion guesses/second.
        Never reuse passwords and enable two-factor authentication.
      </p>
    </section>
  );
};

export default PasswordResults;
