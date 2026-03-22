import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer, ReferenceLine,
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, padding: '10px 14px', fontSize: 12 }}>
      <p style={{ margin: '0 0 6px', color: '#94a3b8' }}>Iron Impurity: <strong style={{ color: '#e2e8f0' }}>{label} g/L</strong></p>
      {payload.map((p) => (
        <p key={p.dataKey} style={{ margin: '2px 0', color: p.color }}>
          {p.name}: <strong>{typeof p.value === 'number' ? p.value.toFixed(3) : p.value}</strong>
        </p>
      ))}
    </div>
  );
};

export default function OilQualityChart({ data }) {
  if (!data || data.length === 0) {
    return <div style={{ color: '#475569', textAlign: 'center', padding: '2rem', fontSize: 13 }}>No calibration data</div>;
  }

  return (
    <div>
      <div style={{ fontSize: 11, color: '#64748b', marginBottom: 8 }}>
        Calibration data: Optical turbidity voltage & Hall effect sensor response vs iron impurity concentration (from lab experiment)
      </div>
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={data} margin={{ top: 4, right: 16, left: -10, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis dataKey="ironImpurity" stroke="#475569" tick={{ fontSize: 11 }} label={{ value: 'Iron Impurity (g/L)', position: 'insideBottomRight', offset: -4, fontSize: 11, fill: '#64748b' }} />
          <YAxis yAxisId="left"  stroke="#475569" tick={{ fontSize: 11 }} domain={[0, 5.5]} />
          <YAxis yAxisId="right" orientation="right" stroke="#475569" tick={{ fontSize: 11 }} domain={[0, 14]} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: 12, color: '#94a3b8' }} />
          <ReferenceLine yAxisId="left" y={1.0} stroke="#f87171" strokeDasharray="4 3" label={{ value: 'Critical threshold', fontSize: 10, fill: '#f87171', position: 'right' }} />
          <Line yAxisId="left"  type="monotone" dataKey="turbidityVoltage" name="Turbidity Voltage (V)" stroke="#60a5fa" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
          <Line yAxisId="right" type="monotone" dataKey="hallOutput"       name="Hall Output (mT)"     stroke="#fbbf24" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
