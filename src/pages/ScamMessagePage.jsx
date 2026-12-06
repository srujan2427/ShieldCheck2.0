
import React, { useState } from 'react';
import analyzeMessage from '../utils/messageUtil.js';
import Icon from '../components/common/Icons.jsx';
import useScanHistory from '../hooks/useScanHistory.js';
const MESSAGE_TYPES = [
  'SMS',
  'WhatsApp',
  'Email',
  'Job Offer',
  'Payment Request',
  'Other'
];

const EXAMPLES = [
  {
    label: 'Fake bank alert',
    type: 'SMS',
    message: 'URGENT! Your bank account will be blocked today. Verify your account immediately using this link http://secure-bank-verify.example.com and share your OTP.'
  },
  {
    label: 'Fake job offer',
    type: 'Job Offer',
    message: 'Congratulations! You have been selected for a work from home job. Pay a registration fee of Rs. 999 to activate your account and start earning Rs. 5000 daily.'
  },
  {
    label: 'Suspicious prize',
    type: 'WhatsApp',
    message: 'Congratulations! You have won a free prize worth Rs. 50,000. Claim your reward immediately. Click this link and enter your personal details.'
  }
];

const ScamMessagePage = () => {
  const { addScan } = useScanHistory();
  const [saveToHistory, setSaveToHistory] = useState(true);
  const [savedId, setSavedId] = useState(null);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('SMS');
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState('');

  
const runAnalysis = (text = message, type = messageType) => {
  if (!text.trim()) {
    setError('Please paste a message to analyse.');
    setAnalysis(null);
    setSavedId(null);
    return;
  }

  const result = analyzeMessage(text, type);

  if (!result || !result.isValid) {
    setError(
      result?.error ||
      'Unable to analyse this message. Please check your input.'
    );
    setAnalysis(null);
    setSavedId(null);
    return;
  }

  setError('');
  setAnalysis(result);

  if (saveToHistory) {
    const entry = addScan({
      type: 'message',
      score: result.score,
      result: result.riskLevel,
      subject: `Message analysis (${type})`,
      recommendations: result.recommendations,
      triggeredRules: result.triggeredRules,
      evaluatedRules: result.evaluatedRules
    });

    setSavedId(entry.id);
  } else {
    setSavedId(null);
  }
};

  const tryExample = (example) => {
    setMessage(example.message);
    setMessageType(example.type);
    runAnalysis(example.message, example.type);
  };

  const riskClass = analysis?.riskLevel?.toLowerCase() || 'low';

  return (
    <div className="page animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Scam Message Detector</h1>
        <p className="page-subtitle">
          Analyse suspicious SMS messages, WhatsApp texts, emails and job offers
          using transparent, rule-based cybersecurity checks.
        </p>
      </div>

      <div className="card card-glow">
        <label className="field-label" htmlFor="message-type">
          Message category
        </label>

        <select
          id="message-type"
          className="input"
          value={messageType}
          onChange={e => setMessageType(e.target.value)}
        >
          {MESSAGE_TYPES.map(type => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>

        <label className="field-label" htmlFor="scam-message-input">
          Suspicious message
        </label>

        <textarea
          id="scam-message-input"
          className={`input ${error ? 'input-error' : ''}`}
          value={message}
          onChange={e => setMessage(e.target.value)}
          placeholder="Paste the suspicious message here..."
          rows={7}
          maxLength={5000}
          spellCheck={false}
        />

        <div className="form-row">
          <span className="field-hint">
            {message.length}/5000 characters
          </span>
        </div>

        {error && (
          <p className="field-error" role="alert">{error}</p>
        )}

        <p className="field-hint">
          <Icon name="lock" size={14} />
          Your message is analysed locally. Do not enter OTPs, PINs,
          passwords, CVVs or other confidential information.
        </p>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => runAnalysis()}
        >
          <Icon name="search" size={18} /> Analyse Message
        </button>

        <div className="chips" role="group" aria-label="Example messages">
          <span className="small muted">Try an example:</span>
          {EXAMPLES.map(example => (
            <button
              key={example.label}
              type="button"
              className="chip"
              onClick={() => tryExample(example)}
            >
              {example.label}
            </button>
          ))}
        </div>
      </div>

      {analysis && (
        <div className="card card-glow animate-fade-in">
          <div className="page-header">
            <h2 className="section-title">Analysis Results</h2>
            <p className="page-subtitle">
              Message category: {analysis.messageType || messageType}
            </p>
          </div>

          <div className={`risk-card risk-${riskClass}`}>
            <span className="small muted">Risk assessment</span>
            <h2>{analysis.riskLevel} Risk</h2>
            <h3>{analysis.score}/100</h3>
          </div>

          <h3 className="section-title">Detected indicators</h3>

          {analysis.triggeredRules?.length > 0 ? (
            <ul className="results-list">
              {analysis.triggeredRules.map((rule, index) => (
                <li key={rule.id || index}>
                  <strong>{rule.name || rule.title || rule.id || 'Suspicious indicator'}</strong>
                  <p>{rule.description || rule.explanation || rule.reason || 'This pattern matched a scam detection rule.'}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="field-hint">
              No known scam indicators were detected by the current rules.
              This does not guarantee that the message is safe.
            </p>
          )}

          <h3 className="section-title">Recommendations</h3>

          <ul className="results-list">
            {(analysis.recommendations || []).map((item, index) => (
              <li key={index}>{typeof item === 'string' ? item : item.message || item.text}</li>
            ))}
          </ul>

          {analysis.extractedUrls?.length > 0 && (
            <>
              <h3 className="section-title">URLs found in the message</h3>
              <ul className="results-list">
                {analysis.extractedUrls.map((url, index) => (
                  <li key={index}>{url}</li>
                ))}
              </ul>
              <p className="field-hint">
                These URLs were extracted as text only. ShieldCheck does not open them.
              </p>
            </>
          )}

          <p className="field-hint">
            {analysis.disclaimer || 'This is a heuristic assessment, not a guarantee. Verify suspicious requests through official channels.'}
          </p>
          <div className="form-row">
  <label className="checkbox">
    <input
      type="checkbox"
      checked={saveToHistory}
      onChange={e => setSaveToHistory(e.target.checked)}
    />
    Save analysis to history (only findings are stored)
  </label>
</div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setMessage('');
              setAnalysis(null);
              setError('');
            }}
          >
            Clear Analysis
          </button>
        </div>
      )}
    </div>
  );
};

export default ScamMessagePage;
