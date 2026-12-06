import React from 'react';

const InfoCard = ({ title, value, icon, subtitle, trend }) => {
  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border-color)',
      borderRadius: 'var(--radius-md)',
      padding: 'var(--space-lg)',
      transition: 'all 0.25s ease',
      cursor: 'default'
    }}
    onMouseEnter={e => {
      e.currentTarget.style.borderColor = 'rgba(0,212,255,0.2)';
      e.currentTarget.style.boxShadow = '0 0 20px rgba(0,212,255,0.1)';
    }}
    onMouseLeave={e => {
      e.currentTarget.style.borderColor = 'var(--border-color)';
      e.currentTarget.style.boxShadow = 'none';
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>{title}</p>
          <p style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>{value}</p>
          {subtitle && <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '4px' }}>{subtitle}</p>}
        </div>
        <span style={{ fontSize: '2rem', opacity: 0.6 }}>{icon}</span>
      </div>
      {trend && (
        <p style={{ marginTop: '8px', fontSize: '0.8rem', color: trend > 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>
          {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}% from previous
        </p>
      )}
    </div>
  );
};

export default InfoCard;

