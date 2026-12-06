import React, { useState } from 'react';
import URLInvestigator from '../classes/URLInvestigator.js';
import urlRules from '../data/urlRules.js';
import URLResults from '../components/url/URLResults.jsx';
import Icon from '../components/common/Icons.jsx';
import useScanHistory from '../hooks/useScanHistory.js';

// Text samples only - they are analyzed as strings and never requested
const EXAMPLES = [
  { label: 'Looks safe', url: 'https://www.wikipedia.org/wiki/Phishing' },
  { label: 'Raw IP + HTTP', url: 'http://192.168.10.5/login/verify-account.html' },
  { label: 'Fake brand login', url: 'http://paypal.com.secure-login.verify-account.xyz/signin' },
  { label: 'Shortened link', url: 'https://bit.ly/3xAmPl3' }
];

const URLPage = () => {
  // Declarative rules are injected into the investigator's constructor
  const [investigator] = useState(() => new URLInvestigator(urlRules));
  const { addScan } = useScanHistory();

  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [savedId, setSavedId] = useState(null);
  const [saveToHistory, setSaveToHistory] = useState(true);

  // PROCEDURAL workflow: validate -> investigate -> (optionally) persist -> render
  const runInvestigation = (value = input) => {
    const trimmed = value.trim();
    if (!trimmed) {
      setError('Please enter a URL to investigate.');
      setAnalysis(null);
      return;
    }

    const result = investigator.investigate(trimmed);
    if (!result.isValid) {
      setError(result.recommendations[0]);
      setAnalysis(null);
      setSavedId(null);
      return;
    }

    setError('');
    setAnalysis(result);

    if (saveToHistory) {
      const entry = addScan({
        type: 'url',
        score: result.score,
        result: result.riskLevel,
        subject: result.url,
        recommendations: result.recommendations,
        triggeredRules: result.triggeredRules,
        evaluatedRules: result.evaluatedRules
      });
      setSavedId(entry.id);
    } else {
      setSavedId(null);
    }
  };

  const tryExample = (url) => {
    setInput(url);
    runInvestigation(url);
  };

  return (
    <div className="page animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Phishing URL Investigator</h1>
        <p className="page-subtitle">
          Check a link for phishing indicators using {urlRules.length} transparent, weighted rules — without ever visiting it.
        </p>
      </div>

      <div className="card card-glow">
        <label htmlFor="url-input" className="field-label">URL to investigate</label>
        <div className="input-group">
          <input
            id="url-input"
            className={`input ${error ? 'input-error' : ''}`}
            type="text"
            inputMode="url"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') runInvestigation(); }}
            placeholder="https://example.com/path"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            maxLength={2048}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'url-error' : 'url-hint'}
          />
          <button type="button" className="btn btn-primary" onClick={() => runInvestigation()}>
            <Icon name="search" size={18} /> Investigate
          </button>
        </div>
        {error
          ? <p id="url-error" className="field-error" role="alert">{error}</p>
          : <p id="url-hint" className="field-hint"><Icon name="lock" size={14} /> Analyzed as text only. ShieldCheck never opens or requests the URL.</p>}

        <div className="form-row">
          <label className="checkbox">
            <input type="checkbox" checked={saveToHistory} onChange={e => setSaveToHistory(e.target.checked)} />
            Save to history (the URL is stored in this browser only)
          </label>
        </div>

        <div className="chips" role="group" aria-label="Example URLs">
          <span className="small muted">Try an example:</span>
          {EXAMPLES.map(ex => (
            <button key={ex.label} type="button" className="chip" onClick={() => tryExample(ex.url)}>{ex.label}</button>
          ))}
        </div>
      </div>

      {analysis && <URLResults result={analysis} savedId={savedId} />}
    </div>
  );
};

export default URLPage;
