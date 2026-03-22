import React from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ReferenceLine, ResponsiveContainer,
} from 'recharts';

function buildRulCurve(daysRemaining) {
  const points = [];
  const total = daysRemaining + 20;
  for (let d = 0; d <= total; d += 2) {
    const rul = Math.max(0, daysRemaining - d);
    const decay = rul > 0 ? (rul / daysRemaining) * 100 : 0;
    points.push({ day: d, rul: Math.round(decay) });
  }
  return points;
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, padding: '8px 12px', fontSize: 12 }}>
      <p style={{ margin: '0 0 4px', color: '#94a3b8' }}>Day +{label}</p>
      <p style={{ margin: 0, color: '#60a5fa' }}>Health: <strong>{payload[0]?.value}%</strong></p>
    </div>
  );
};

export default function RulChart({ forecast }) {
  if (!forecast) {
    return <div style={{ color: '#475569', textAlign: 'center', padding: '2rem', fontSize: 13 }}>No RUL data available</div>;
  }

  const data = buildRulCurve(forecast.daysRemaining);
  const failureDay = forecast.daysRemaining;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
        <div>
          <div style={{ fontSize: 13, color: '#94a3b8' }}>{forecast.machineName}</div>
          <div style={{ fontSize: 11, color: '#64748b' }}>Component: {forecast.component}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 11, color: '#f87171', fontWeight: 600 }}>
            ⚠ Failure predicted: {forecast.predictedFailureDate}
          </div>
          <div style={{ fontSize: 11, color: '#64748b' }}>
            {forecast.daysRemaining} days remaining · {forecast.confidence}% confidence
          </div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={data} margin={{ top: 4, right: 16, left: -20, bottom: 4 }}>
          <defs>
            <linearGradient id="rulGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis dataKey="day" stroke="#475569" tick={{ fontSize: 10 }} label={{ value: 'Days from now', position: 'insideBottomRight', offset: -4, fontSize: 10, fill: '#64748b' }} />
          <YAxis stroke="#475569" tick={{ fontSize: 10 }} domain={[0, 105]} unit="%" />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine x={failureDay} stroke="#f87171" strokeDasharray="4 3" label={{ value: 'Predicted failure', fontSize: 10, fill: '#f87171', position: 'insideTopRight' }} />
          <ReferenceLine y={30} stroke="#fbbf24" strokeDasharray="4 3" />
          <Area type="monotone" dataKey="rul" stroke="#3b82f6" strokeWidth={2} fill="url(#rulGrad)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
