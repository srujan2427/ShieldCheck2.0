import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage = () => (
  <div className="page card empty-state animate-fade-in">
    <p className="empty-state-text">404 — page not found</p>
    <p className="empty-state-subtext">That page doesn't exist in ShieldCheck.</p>
    <div className="cta-row"><Link to="/" className="btn btn-primary">Back to home</Link></div>
  </div>
);

export default NotFoundPage;
