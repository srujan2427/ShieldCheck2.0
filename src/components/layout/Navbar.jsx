import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import Icon from '../common/Icons.jsx';

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/password', label: 'Password' },
  { to: '/url', label: 'URL Check' },
  { to: '/incident-response', label: 'Incident Response' },
  { to: '/scam-detector', label: 'Scam Detector' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/history', label: 'History' },
  { to: '/reports', label: 'Reports' }
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={close} aria-label="ShieldCheck home">
          <span className="brand-mark"><Icon name="shield" size={22} /></span>
          <span className="brand-name">Shield<span>Check</span></span>
        </Link>

        <button
          className="nav-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={open}
          aria-controls="main-nav"
          onClick={() => setOpen(o => !o)}
        >
          <Icon name={open ? 'x' : 'menu'} size={22} />
        </button>

        <nav id="main-nav" className={`nav-links ${open ? 'open' : ''}`} aria-label="Main">
          {links.map(l => (
            <NavLink
              key={l.to} to={l.to} end={l.end} onClick={close}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
