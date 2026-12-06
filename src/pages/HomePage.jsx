import React from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/common/Icons.jsx';
import securityTips from '../data/securityTips.js';
import useScanHistory from '../hooks/useScanHistory.js';

const features = [
  { icon: 'key', title: 'Password Intelligence', to: '/password',
    text: 'Strength score, entropy, crack-time estimate, pattern and breach-list detection — with every weakness explained.' },
  { icon: 'link', title: 'Phishing URL Investigator', to: '/url',
    text: 'Weighted heuristic rules flag IP hosts, fake subdomains, shorteners, odd symbols and more. URLs are never visited.' },
  { icon: 'chart', title: 'Security Dashboard', to: '/dashboard',
    text: 'Charts and statistics built from your real scan history — no placeholder numbers.' },
  { icon: 'file', title: 'Reports & History', to: '/reports',
    text: 'Filter and delete past scans, and download readable reports with findings and recommendations.' }
];

const paradigms = [
  { name: 'Object-Oriented', where: 'PasswordAnalyzer, URLInvestigator, RiskAssessment, SecurityReport' },
  { name: 'Functional', where: 'Pure scoring, validation & statistics functions in utils/' },
  { name: 'Procedural', where: 'Step-by-step report generation and scan workflows' },
  { name: 'Declarative', where: 'URL rules & detection lists defined as data in data/' }
];

const HomePage = () => {
  const { scans } = useScanHistory();

  return (
    <div className="page animate-fade-in">
      <section className="hero">
        <span className="badge badge-violet">Explainable · Private · Local-first</span>
        <h1 className="hero-title">Understand <em>why</em> a password or link is risky.</h1>
        <p className="hero-sub">
          ShieldCheck analyzes password strength and phishing indicators in your browser, scores the risk,
          explains every finding and tells you exactly what to do next.
        </p>
        <div className="cta-row">
          <Link to="/password" className="btn btn-primary btn-lg"><Icon name="key" size={20} /> Analyze a password</Link>
          <Link to="/url" className="btn btn-secondary btn-lg"><Icon name="link" size={20} /> Investigate a URL</Link>
        </div>
        <p className="small muted hero-note">
          {scans.length > 0
            ? `You have ${scans.length} saved scan${scans.length === 1 ? '' : 's'} in this browser.`
            : 'No account, no server, no tracking. Nothing leaves your device.'}
        </p>
      </section>

      <section aria-labelledby="features-h">
        <h2 id="features-h" className="section-heading">What you can do</h2>
        <div className="grid-4 feature-grid">
          {features.map(f => (
            <Link key={f.to} to={f.to} className="card feature-card">
              <span className="feature-icon"><Icon name={f.icon} size={24} /></span>
              <h3>{f.title}</h3>
              <p className="small muted">{f.text}</p>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="tips-h">
        <h2 id="tips-h" className="section-heading">Essential security habits</h2>
        <div className="grid-3">
          {securityTips.slice(0, 6).map(t => (
            <div key={t.id} className="card tip-card">
              <h3>{t.title}</h3>
              <p className="small muted">{t.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="paradigm-h">
        <h2 id="paradigm-h" className="section-heading">Four paradigms, one application</h2>
        <div className="grid-4">
          {paradigms.map(p => (
            <div key={p.name} className="card card-violet">
              <h3>{p.name}</h3>
              <p className="small muted">{p.where}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
