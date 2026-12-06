import React, { useState } from 'react';
import Icon from '../common/Icons.jsx';
import wordList from '../../data/wordList.js';
import { generatePassphrase, calculatePassphraseEntropy } from '../../utils/passwordUtils.js';

/** Secure random passphrase generator (Web Crypto, uniform selection, no storage). */
const PassphraseGenerator = ({ onUse }) => {
  const [wordCount, setWordCount] = useState(5);
  const [passphrase, setPassphrase] = useState('');
  const [copied, setCopied] = useState(false);

  const generate = () => {
    setPassphrase(generatePassphrase(wordCount));
    setCopied(false);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(passphrase);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false); // clipboard unavailable - user can select the text manually
    }
  };

  const entropy = calculatePassphraseEntropy(wordCount, wordList.length);

  return (
    <div className="card">
      <h3 className="section-title"><Icon name="refresh" size={18} /> Secure passphrase generator</h3>
      <p className="muted small">
        Random words picked with your browser's cryptographic generator. Long passphrases are both strong and memorable.
      </p>

      <div className="gen-controls">
        <label htmlFor="word-count" className="field-label">Words: <strong>{wordCount}</strong></label>
        <input
          id="word-count" type="range" min="4" max="8" value={wordCount}
          onChange={e => { setWordCount(Number(e.target.value)); setPassphrase(''); }}
        />
        <button type="button" className="btn btn-primary" onClick={generate}>Generate</button>
      </div>

      <p className="small muted">
        Strength: {wordCount} words × log₂({wordList.length}) ≈ <strong>{entropy} bits</strong> of true entropy.
      </p>

      {passphrase && (
        <div className="passphrase-box" role="status">
          <code>{passphrase}</code>
          <div className="gen-actions">
            <button type="button" className="btn btn-ghost btn-sm" onClick={copy}>
              <Icon name={copied ? 'check' : 'copy'} size={16} /> {copied ? 'Copied' : 'Copy'}
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => onUse(passphrase)}>
              Analyze this passphrase
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PassphraseGenerator;
