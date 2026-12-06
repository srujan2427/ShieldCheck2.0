import React from 'react';

const Footer = () => (
  <footer className="footer">
    <div className="container footer-inner">
      <p>
        <strong>ShieldCheck</strong> — An Explainable Personal Cybersecurity Analysis Platform.
      </p>
      <p className="muted small">
        All analysis runs locally in your browser. Passwords are never stored or transmitted, and URLs are never visited.
        Heuristic results are guidance, not a guarantee of safety.
      </p>
    </div>
  </footer>
);

export default Footer;
