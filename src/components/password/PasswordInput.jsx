import React, { useState } from 'react';
import Icon from '../common/Icons.jsx';

/** Password field with show/hide toggle. The value lives only in component state. */
const PasswordInput = ({ value, onChange, onSubmit, error }) => {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label htmlFor="pw-input" className="field-label">Password to analyze</label>
      <div className="input-group">
        <div className="input-with-action">
          <input
            id="pw-input"
            className={`input ${error ? 'input-error' : ''}`}
            type={visible ? 'text' : 'password'}
            value={value}
            onChange={e => onChange(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') onSubmit(); }}
            placeholder="Type or paste a password…"
            autoComplete="new-password"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            maxLength={256}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'pw-error' : 'pw-hint'}
          />
          <button
            type="button"
            className="icon-btn"
            onClick={() => setVisible(v => !v)}
            aria-pressed={visible}
            aria-label={visible ? 'Hide password' : 'Show password'}
          >
            <Icon name={visible ? 'eyeOff' : 'eye'} />
          </button>
        </div>
        <button type="button" className="btn btn-primary" onClick={onSubmit}>
          <Icon name="shield" size={18} /> Analyze
        </button>
      </div>
      {error
        ? <p id="pw-error" className="field-error" role="alert">{error}</p>
        : <p id="pw-hint" className="field-hint"><Icon name="lock" size={14} /> Analyzed locally in your browser. Your password is never stored or sent anywhere.</p>}
    </div>
  );
};

export default PasswordInput;
