import React from 'react';

const ScoreGauge = ({ score = 0, label = 'Score', size = 'md', type = 'password' }) => {
  const sizes = { sm: 100, md: 160, lg: 200 };
  const dim = sizes[size] || 160;
  const strokeWidth = size === 'sm' ? 6 : 8;
  const radius = (dim - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.max(0, Math.min(100, score));
  const offset = circumference - (progress / 100) * circumference;

  const getColor = () => {
    if (type === 'password') {
      if (score <= 15) return '#ef4444';
      if (score <= 35) return '#f97316';
      if (score <= 55) return '#f59e0b';
      if (score <= 75) return '#10b981';
      return '#06b6d4';
    } else {
      if (score <= 20) return '#10b981';
      if (score <= 50) return '#f59e0b';
      return '#ef4444';
    }
  };

  const color = getColor();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
      <svg width={dim} height={dim} style={{ transform: 'rotate(-90deg)' }}>
        <circle
          cx={dim / 2} cy={dim / 2} r={radius}
          fill="none" stroke="var(--bg-tertiary)" strokeWidth={strokeWidth}
        />
        <circle
          cx={dim / 2} cy={dim / 2} r={radius}
          fill="none" stroke={color} strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.8s ease, stroke 0.4s ease' }}
        />
        <text
          x={dim / 2} y={dim / 2}
          textAnchor="middle" dominantBaseline="central"
          fill={color}
          fontSize={dim * 0.22}
          fontWeight="700"
          fontFamily="var(--font-sans)"
          style={{ transform: 'rotate(90deg)', transformOrigin: 'center' }}
        >
          {score}
        </text>
      </svg>
      <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>{label}</span>
    </div>
  );
};

export default ScoreGauge;

