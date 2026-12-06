import React, { useState } from 'react';
import PasswordAnalyzer from '../classes/PasswordAnalyzer.js';
import PasswordInput from '../components/password/PasswordInput.jsx';
import PasswordResults from '../components/password/PasswordResults.jsx';
import PassphraseGenerator from '../components/password/PassphraseGenerator.jsx';
import useScanHistory from '../hooks/useScanHistory.js';

const PasswordPage = () => {
  // One analyzer instance (OOP) for the lifetime of the page
  const [analyzer] = useState(() => new PasswordAnalyzer());
  const { addScan } = useScanHistory();

  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [analyzedLength, setAnalyzedLength] = useState(0);
  const [savedId, setSavedId] = useState(null);
  const [saveToHistory, setSaveToHistory] = useState(true);

  // PROCEDURAL workflow: validate -> analyze -> (optionally) persist metadata -> render
  const runAnalysis = (value = password) => {
    if (!value) {
      setError('Please enter a password to analyze.');
      setAnalysis(null);
      return;
    }
    setError('');

    const result = analyzer.analyze(value);
    setAnalysis(result);
    setAnalyzedLength(value.length);

    if (saveToHistory) {
      const entry = addScan({
        type: 'password',
        score: result.score,
        result: result.strength,
        subject: value, // storage layer masks this - the password itself is never persisted
        checks: result.checks,
        recommendations: result.recommendations,
        entropy: result.entropy,
        crackTime: result.crackTime.time
      });
      setSavedId(entry.id);
    } else {
      setSavedId(null);
    }
  };

  const clearAll = () => {
    analyzer.reset();
    setPassword('');
    setAnalysis(null);
    setError('');
    setSavedId(null);
  };

  const usePassphrase = (phrase) => {
    setPassword(phrase);
    runAnalysis(phrase);
  };

  return (
    <div className="page animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Password Intelligence Analyzer</h1>
        <p className="page-subtitle">
          Get a 0–100 strength score, entropy and crack-time estimate, and a plain-English explanation of every weakness.
        </p>
      </div>

      <div className="card card-glow">
        <PasswordInput value={password} onChange={setPassword} onSubmit={() => runAnalysis()} error={error} />
        <div className="form-row">
          <label className="checkbox">
            <input type="checkbox" checked={saveToHistory} onChange={e => setSaveToHistory(e.target.checked)} />
            Save score to history (metadata only — never the password)
          </label>
          {(password || analysis) && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={clearAll}>Clear</button>
          )}
        </div>
      </div>

      {analysis && <PasswordResults result={analysis} length={analyzedLength} savedId={savedId} />}

      <PassphraseGenerator onUse={usePassphrase} />
    </div>
  );
};

export default PasswordPage;
