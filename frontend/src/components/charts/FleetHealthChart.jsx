import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Cell, ResponsiveContainer,
} from 'recharts';

function getColor(score) {
  if (score >= 75) return '#34d399';
  if (score >= 50) return '#fbbf24';
  return '#f87171';
}

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, padding: '8px 12px', fontSize: 12 }}>
      <p style={{ margin: '0 0 4px', color: '#e2e8f0', fontWeight: 600 }}>{d.name}</p>
      <p style={{ margin: '0 0 2px', color: '#94a3b8' }}>{d.type}</p>
      <p style={{ margin: 0, color: getColor(d.healthScore) }}>Health: <strong>{d.healthScore}%</strong></p>
    </div>
  );
};

export default function FleetHealthChart({ machines }) {
  if (!machines?.length) return null;

  const data = machines.map((m) => ({
    name: m.name.replace(' ', '\n'),
    fullName: m.name,
    type: m.type,
    healthScore: m.healthScore,
  }));

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 4, right: 8, left: -24, bottom: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
        <XAxis dataKey="name" stroke="#475569" tick={{ fontSize: 10, fill: '#64748b' }} interval={0} />
        <YAxis stroke="#475569" tick={{ fontSize: 10 }} domain={[0, 100]} unit="%" />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
        <Bar dataKey="healthScore" radius={[4, 4, 0, 0]} maxBarSize={40}>
          {data.map((entry, i) => (
            <Cell key={i} fill={getColor(entry.healthScore)} fillOpacity={0.85} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
