
import React from 'react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip as RTooltip, PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts';

import {
  buildTrendData,
  PASSWORD_LEVELS,
  URL_LEVELS,
  MESSAGE_LEVELS
} from '../../utils/historyUtils.js';

const STRENGTH_COLORS = {
  'Very Weak': '#ef4444',
  'Weak': '#f97316',
  'Moderate': '#f59e0b',
  'Strong': '#10b981',
  'Very Strong': '#06b6d4'
};

const RISK_COLORS = {
  'Low Risk': '#10b981',
  'Medium Risk': '#f59e0b',
  'High Risk': '#ef4444',
  'Low': '#10b981',
  'Medium': '#f59e0b',
  'High': '#ef4444'
};

const tooltipStyle = {
  contentStyle: {
    background: '#141929',
    border: '1px solid #1e293b',
    borderRadius: 8,
    color: '#e2e8f0'
  },
  labelStyle: { color: '#94a3b8' },
  itemStyle: { color: '#e2e8f0' }
};

const axisTick = { fill: '#94a3b8', fontSize: 12 };

const ChartCard = ({ title, subtitle, children, empty, emptyText }) => (
  <div className="card chart-card">
    <h3 className="section-title">{title}</h3>
    {subtitle && <p className="small muted">{subtitle}</p>}
    {empty
      ? <div className="chart-empty">{emptyText}</div>
      : <div className="chart-box">{children}</div>}
  </div>
);

const DashboardCharts = ({ stats, scans }) => {
  const strengthData = PASSWORD_LEVELS.map(level => ({
    level,
    count: stats.strengthDistribution[level]
  }));

  const riskData = URL_LEVELS
    .map(level => ({
      level,
      count: stats.riskDistribution[level]
    }))
    .filter(d => d.count > 0);

  const messageRiskData = MESSAGE_LEVELS
    .map(level => ({
      level,
      count: stats.messageRiskDistribution[level]
    }))
    .filter(d => d.count > 0);

  const trend = buildTrendData(scans, 20);

  return (
    <div className="charts-grid">

      {/* Password Strength */}
      <ChartCard
        title="Password strength distribution"
        empty={stats.totalPasswordScans === 0}
        emptyText="No password scans yet."
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={strengthData}
            margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
          >
            <CartesianGrid stroke="#1e293b" vertical={false} />
            <XAxis
              dataKey="level"
              tick={axisTick}
              interval={0}
              tickLine={false}
              axisLine={{ stroke: '#1e293b' }}
            />
            <YAxis
              allowDecimals={false}
              tick={axisTick}
              tickLine={false}
              axisLine={false}
            />
            <RTooltip {...tooltipStyle} />
            <Bar
              dataKey="count"
              name="Scans"
              radius={[6, 6, 0, 0]}
              isAnimationActive={false}
            >
              {strengthData.map(d => (
                <Cell key={d.level} fill={STRENGTH_COLORS[d.level]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* URL Risk */}
      <ChartCard
        title="URL risk breakdown"
        empty={stats.totalURLScans === 0}
        emptyText="No URL scans yet."
      >
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={riskData}
              dataKey="count"
              nameKey="level"
              innerRadius="55%"
              outerRadius="80%"
              paddingAngle={3}
              stroke="none"
              isAnimationActive={false}
            >
              {riskData.map(d => (
                <Cell key={d.level} fill={RISK_COLORS[d.level]} />
              ))}
            </Pie>
            <RTooltip {...tooltipStyle} />
            <Legend wrapperStyle={{ color: '#94a3b8', fontSize: 12 }} />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Message Risk */}
      <ChartCard
        title="Scam message risk breakdown"
        empty={stats.totalMessageScans === 0}
        emptyText="No scam message analyses yet."
      >
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={messageRiskData}
              dataKey="count"
              nameKey="level"
              innerRadius="55%"
              outerRadius="80%"
              paddingAngle={3}
              stroke="none"
              isAnimationActive={false}
            >
              {messageRiskData.map(d => (
                <Cell key={d.level} fill={RISK_COLORS[d.level]} />
              ))}
            </Pie>
            <RTooltip {...tooltipStyle} />
            <Legend wrapperStyle={{ color: '#94a3b8', fontSize: 12 }} />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Score Trend */}
      <ChartCard
        title="Recent score trend"
        subtitle="Last 20 scans, oldest → newest. Password score: higher is better. URL and message risk: lower is better."
        empty={trend.length < 2}
        emptyText="Run at least two scans to see a trend."
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={trend}
            margin={{ top: 8, right: 12, left: -20, bottom: 0 }}
          >
            <CartesianGrid stroke="#1e293b" vertical={false} />
            <XAxis
              dataKey="scan"
              tick={axisTick}
              tickLine={false}
              axisLine={{ stroke: '#1e293b' }}
            />
            <YAxis
              domain={[0, 100]}
              tick={axisTick}
              tickLine={false}
              axisLine={false}
            />
            <RTooltip {...tooltipStyle} />
            <Legend wrapperStyle={{ color: '#94a3b8', fontSize: 12 }} />

            <Line
              type="monotone"
              dataKey="passwordScore"
              name="Password score"
              stroke="#00d4ff"
              strokeWidth={2}
              dot={{ r: 3 }}
              connectNulls
              isAnimationActive={false}
            />

            <Line
              type="monotone"
              dataKey="urlRisk"
              name="URL risk"
              stroke="#8b5cf6"
              strokeWidth={2}
              dot={{ r: 3 }}
              connectNulls
              isAnimationActive={false}
            />

            <Line
              type="monotone"
              dataKey="messageRisk"
              name="Message risk"
              stroke="#f97316"
              strokeWidth={2}
              dot={{ r: 3 }}
              connectNulls
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

    </div>
  );
};

export default DashboardCharts;
