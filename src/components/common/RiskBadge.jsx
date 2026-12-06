import React from 'react';

const RiskBadge = ({ level, type = 'password' }) => {
  const getStyle = () => {
    const styles = {
      'Very Weak': { bg: 'rgba(239,68,68,0.15)', color: '#ef4444', border: 'rgba(239,68,68,0.3)' },
      'Weak': { bg: 'rgba(249,115,22,0.15)', color: '#f97316', border: 'rgba(249,115,22,0.3)' },
      'Moderate': { bg: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: 'rgba(245,158,11,0.3)' },
      'Strong': { bg: 'rgba(16,185,129,0.15)', color: '#10b981', border: 'rgba(16,185,129,0.3)' },
      'Very Strong': { bg: 'rgba(6,182,212,0.15)', color: '#06b6d4', border: 'rgba(6,182,212,0.3)' },
      'Low Risk': { bg: 'rgba(16,185,129,0.15)', color: '#10b981', border: 'rgba(16,185,129,0.3)' },
      'Medium Risk': { bg: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: 'rgba(245,158,11,0.3)' },
      'High Risk': { bg: 'rgba(239,68,68,0.15)', color: '#ef4444', border: 'rgba(239,68,68,0.3)' },
    };
    return styles[level] || styles['Moderate'];
  };

  const s = getStyle();

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      padding: '6px 16px',
      borderRadius: '9999px',
      fontSize: '0.8rem',
      fontWeight: 700,
      textTransform: 'uppercase',
      letterSpacing: '0.05em',
      background: s.bg,
      color: s.color,
      border: `1px solid ${s.border}`,
      boxShadow: `0 0 10px ${s.border}`
    }}>
      {level}
    </span>
  );
};

export default RiskBadge;

