import React, { useMemo, useState } from 'react';
import IncidentResponseAssistant from '../classes/IncidentResponseAssistant.js';
import incidentKnowledge from '../data/incidentKnowledge.js';
import urlRules from '../data/urlRules.js';
import URLInvestigator from '../classes/URLInvestigator.js';
import { FORM_SECTIONS } from '../data/incidentScenarios.js';
import useScanHistory from '../hooks/useScanHistory.js';
import RiskBadge from '../components/common/RiskBadge.jsx';
import Icon from '../components/common/Icons.jsx';

const SectionList = ({ title, items, ordered = false }) => {
  if (!items?.length) return null;
  const Tag = ordered ? 'ol' : 'ul';
  return (
    <section className="card">
      <h2 className="section-title">{title}</h2>
      <Tag className="rec-list">
        {items.map((item, index) => (
          <li key={item.id || `${title}-${index}`}>
            {typeof item === 'string' ? item : <><strong>{item.title || item.label}</strong>{item.detail && <p className="small muted">{item.detail}</p>}{item.text && <p className="small muted">{item.text}</p>}{item.note && <p className="small muted">{item.note}</p>}</>}
          </li>
        ))}
      </Tag>
    </section>
  );
};

const IncidentPlan = ({ assessment, onStartOver, savedId }) => {
  const plan = assessment.getPlan();
  const resources = [
    ...(plan.resources.national || []),
    ...(plan.resources.provider?.items || [])
  ];

  return (
    <div className="results" aria-live="polite">
      <div className="card card-glow">
        <div className="section-row">
          <div>
            <span className="badge badge-violet">Incident response plan</span>
            <h2 className="section-heading">{plan.scenario.label}</h2>
            <p className="muted">A recovery plan based on the answers you provided.</p>
          </div>
          <RiskBadge level={plan.risk.level} type="risk" />
        </div>
        <div className="stat-grid" style={{ marginTop: 16 }}>
          <div className="stat-tile"><span className="stat-label">Risk score</span><span className="stat-value">{plan.risk.score}/100</span></div>
          <div className="stat-tile"><span className="stat-label">Incident category</span><span className="stat-value">{plan.scenario.label}</span></div>
          <div className="stat-tile"><span className="stat-label">Assessment time</span><span className="stat-value">{new Date(assessment.getCreatedAt()).toLocaleString()}</span></div>
        </div>
      </div>

      {plan.risk.reasons?.length > 0 && <section className="card">
        <h2 className="section-title">Why this risk level?</h2>
        <ul className="rule-list">{plan.risk.reasons.map(reason => <li key={reason.id}><strong>{reason.reason}</strong><span className="check-score">+{reason.points} points</span></li>)}</ul>
      </section>}

      {plan.possibleRisks?.length > 0 && <SectionList title="Risks to be aware of" items={plan.possibleRisks} />}
      <SectionList title="Immediate actions — do these first" items={plan.immediateActions} ordered />
      <SectionList title="Next recovery steps" items={plan.nextSteps} ordered />

      {resources.length > 0 && <section className="card">
        <h2 className="section-title">Relevant support resources</h2>
        {plan.resources.provider && <p className="small muted">Provider name matched to ShieldCheck's curated list: <strong>{plan.resources.provider.name}</strong>. This is a name match, not verification of the person who contacted you.</p>}
        {resources.map((resource, index) => <div className="resource-item" key={resource.id || `${resource.label}-${index}`}>
          <strong>{resource.label}</strong>
          {resource.note && <p className="small muted">{resource.note}</p>}
          {resource.phone && <p className="small">Phone: <strong>{resource.phone}</strong></p>}
          {resource.url && <p><a href={resource.url} target="_blank" rel="noreferrer">Open resource</a></p>}
          {resource.verification && <p className="small muted">{resource.verification}</p>}
        </div>)}
        {plan.resources.providerGuidance && <p className="small muted">{plan.resources.providerGuidance}</p>}
      </section>}

      <SectionList title="Evidence to preserve" items={plan.evidence} />
      <SectionList title="Prevention advice" items={plan.prevention} />

      {plan.automatedIndicators?.length > 0 && <section className="card">
        <h2 className="section-title">Automated indicators</h2>
        {plan.automatedIndicators.map((item, index) => <div className="resource-item" key={`${item.label}-${index}`}><strong>{item.label}</strong><p className="small muted">{item.detail}</p></div>)}
      </section>}

      <section className="card">
        <h2 className="section-title">Important limitations</h2>
        <ul className="rec-list">{plan.caveats.map((caveat, index) => <li key={index}>{caveat}</li>)}</ul>
      </section>

      <div className="result-actions">
        {savedId ? <span className="badge badge-success"><Icon name="check" size={13} /> Saved to history</span> : <span className="badge badge-info">Not saved to history</span>}
        <button className="btn btn-secondary" type="button" onClick={onStartOver}>Start another assessment</button>
      </div>
    </div>
  );
};

const IncidentResponsePage = () => {
  const [assistant] = useState(() => new IncidentResponseAssistant(incidentKnowledge, new URLInvestigator(urlRules)));
  const { addScan } = useScanHistory();
  const scenarios = useMemo(() => assistant.getScenarios(), [assistant]);
  const [scenarioId, setScenarioId] = useState('');
  const [answers, setAnswers] = useState({});
  const [errors, setErrors] = useState({});
  const [assessment, setAssessment] = useState(null);
  const [savedId, setSavedId] = useState(null);
  const [saveToHistory, setSaveToHistory] = useState(true);

  const visibleQuestions = scenarioId ? assistant.getVisibleQuestions(scenarioId, answers) : [];
  const chooseScenario = (id) => {
    setScenarioId(id);
    setAnswers({});
    setErrors({});
    setAssessment(null);
    setSavedId(null);
    assistant.reset();
  };
  const updateAnswer = (id, value) => {
    setAnswers(current => ({ ...current, [id]: value }));
    setErrors(current => ({ ...current, [id]: '' }));
  };
  const toggleMulti = (question, value, checked) => {
    const current = Array.isArray(answers[question.id]) ? answers[question.id] : [];
    let next;
    if (checked) next = question.exclusive === value ? [value] : [...current.filter(v => v !== question.exclusive), value];
    else next = current.filter(v => v !== value);
    updateAnswer(question.id, next);
  };

  const generatePlan = (event) => {
    event.preventDefault();
    const result = assistant.assess(scenarioId, answers);
    if (!result.ok) {
      setErrors(result.errors);
      const firstError = Object.keys(result.errors)[0];
      document.getElementById(`incident-${firstError}`)?.focus();
      return;
    }
    setErrors({});
    setAssessment(result.assessment);
    if (saveToHistory) {
      const entry = addScan(result.assessment.toRecord());
      setSavedId(entry.id);
    } else setSavedId(null);
  };

  const startOver = () => {
    setScenarioId(''); setAnswers({}); setErrors({}); setAssessment(null); setSavedId(null); assistant.reset();
  };

  const renderQuestion = (question) => {
    const value = answers[question.id];
    const error = errors[question.id];
    return <div className="incident-question" key={question.id}>
      <label className="field-label" htmlFor={`incident-${question.id}`}>{question.label}{question.required ? ' *' : ''}</label>
      {question.type === 'select' && <select id={`incident-${question.id}`} className={`input ${error ? 'input-error' : ''}`} value={value || ''} onChange={e => updateAnswer(question.id, e.target.value)}>
        <option value="">Select an answer</option>{question.options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>}
      {question.type === 'multi' && <div className="incident-options" id={`incident-${question.id}`}>
        {question.options.map(option => <label className="checkbox incident-option" key={option.value}>
          <input type="checkbox" checked={(value || []).includes(option.value)} onChange={e => toggleMulti(question, option.value, e.target.checked)} />{option.label}
        </label>)}
      </div>}
      {(question.type === 'text' || question.type === 'url') && <input id={`incident-${question.id}`} className={`input ${error ? 'input-error' : ''}`} type="text" value={value || ''} onChange={e => updateAnswer(question.id, e.target.value)} placeholder={question.placeholder || ''} maxLength={question.type === 'url' ? 2048 : 80} autoComplete="off" />}
      {question.help && <p className="field-hint">{question.help}</p>}
      {error && <p className="field-error" role="alert">{error}</p>}
    </div>;
  };

  return <div className="page animate-fade-in">
    <div className="page-header">
      <h1 className="page-title">Cyber Incident Response Assistant</h1>
      <p className="page-subtitle">Tell us what happened. ShieldCheck will build a scenario-specific recovery plan with prioritised actions, evidence guidance and relevant support resources.</p>
    </div>

    {!assessment && <>
      <section className="card">
        <h2 className="section-title">1. What kind of incident happened?</h2>
        <p className="muted small">Choose the closest match. You can provide more details in the next step.</p>
        <div className="grid-2 incident-scenario-grid">
          {scenarios.map(scenario => <button key={scenario.id} type="button" className={`incident-scenario-card ${scenarioId === scenario.id ? 'selected' : ''}`} onClick={() => chooseScenario(scenario.id)} aria-pressed={scenarioId === scenario.id}>
            <span className="incident-scenario-icon"><Icon name={scenario.icon || 'shield'} size={20} /></span>
            <strong>{scenario.label}</strong>
            <span className="small muted">{scenario.summary}</span>
          </button>)}
        </div>
      </section>

      {scenarioId && <form className="card" onSubmit={generatePlan}>
        <h2 className="section-title">2. Tell us what happened</h2>
        <p className="small muted">Fields marked * are required. Never enter an actual OTP, PIN, password, CVV, card number or account number.</p>
        {FORM_SECTIONS.map(section => {
          const questions = visibleQuestions.filter(q => q.section === section.id);
          if (!questions.length) return null;
          return <div className="incident-form-section" key={section.id}>
            <h3>{section.title}</h3><p className="small muted">{section.hint}</p>
            {questions.map(renderQuestion)}
          </div>;
        })}
        <div className="form-row">
          <label className="checkbox"><input type="checkbox" checked={saveToHistory} onChange={e => setSaveToHistory(e.target.checked)} /> Save privacy-safe assessment details to this browser's history</label>
        </div>
        <div className="cta-row"><button type="submit" className="btn btn-primary"><Icon name="shield" size={17} /> Generate my recovery plan</button></div>
      </form>}
    </>}

    {assessment && <IncidentPlan assessment={assessment} savedId={savedId} onStartOver={startOver} />}
  </div>;
};

export default IncidentResponsePage;
