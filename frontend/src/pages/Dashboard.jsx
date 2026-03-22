import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDashboardSummary, getMachines, getAlerts } from '../utils/api';
import { KpiCard, StatusBadge, HealthBar, Spinner, ErrorMsg, SectionHeader } from '../components/ui';
import FleetHealthChart from '../components/charts/FleetHealthChart';
import RulChart from '../components/charts/RulChart';
import { formatDateTime, timeAgo } from '../utils/helpers';

export default function Dashboard() {
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [machines, setMachines] = useState([]);
  const [alerts, setAlerts]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const [selectedRul, setSelectedRul] = useState(0);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const [s, m, a] = await Promise.all([
        getDashboardSummary(),
        getMachines(),
        getAlerts({ acknowledged: false }),
      ]);
      setSummary(s.data.data);
      setMachines(m.data.data);
      setAlerts(a.data.data.slice(0, 6));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  if (loading) return <Spinner />;
  if (error)   return <ErrorMsg message={error} onRetry={load} />;

  const rulForecasts = summary?.rulForecasts || [];

  return (
    <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {/* KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
        <KpiCard label="Fleet Health" value={`${summary?.fleetHealthScore ?? 0}%`}
          sub={`${summary?.totalMachines} machines total`}
          accent={summary?.fleetHealthScore >= 75 ? '#34d399' : summary?.fleetHealthScore >= 50 ? '#fbbf24' : '#f87171'}
          icon="🏥" />
        <KpiCard label="Active Alerts (24h)" value={summary?.alerts24h ?? 0}
          sub={`${summary?.criticalAlerts ?? 0} critical`} accent="#f87171" icon="🔔" />
        <KpiCard label="Predicted Downtime" value={`${summary?.predictedDowntimeHours ?? 0}h`}
          sub="Next 30 days" accent="#fbbf24" icon="⏱" />
        <KpiCard label="Cost Reduction" value={`${summary?.maintenanceCostReduction ?? 0}%`}
          sub="vs reactive maintenance" accent="#34d399" icon="📉" />
        <KpiCard label="Critical Machines"
          value={summary?.machinesByStatus?.critical ?? 0}
          sub={`${summary?.machinesByStatus?.warning ?? 0} in warning`}
          accent="#f87171" icon="⚠" />
      </div>

      {/* Machine status + Fleet chart */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Machine Status Table */}
        <div className="card">
          <SectionHeader title="Fleet Status" action={
            <button className="btn-ghost" onClick={() => navigate('/machines')}>View all →</button>
          } />
          <div>
            {machines.map((m) => (
              <div
                key={m.id}
                onClick={() => navigate(`/machines/${m.id}`)}
                style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0.6rem 0', borderBottom: '1px solid #1e293b', cursor: 'pointer' }}
              >
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: m.status === 'critical' ? '#f87171' : m.status === 'warning' ? '#fbbf24' : '#34d399', flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: '#e2e8f0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.name}</div>
                  <div style={{ fontSize: 11, color: '#475569' }}>{m.type} · {m.location}</div>
                </div>
                <div style={{ width: 100, flexShrink: 0 }}>
                  <HealthBar score={m.healthScore} />
                </div>
                <StatusBadge status={m.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Fleet health chart */}
        <div className="card">
          <SectionHeader title="Fleet Health Scores" />
          <FleetHealthChart machines={machines} />
        </div>
      </div>

      {/* RUL Forecasts + Alerts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* RUL */}
        <div className="card">
          <SectionHeader title="Remaining Useful Life (RUL) Forecast" />
          {rulForecasts.length > 0 ? (
            <>
              <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
                {rulForecasts.map((r, i) => (
                  <button
                    key={r.machineId}
                    onClick={() => setSelectedRul(i)}
                    style={{
                      padding: '4px 10px', borderRadius: 6, fontSize: 12, cursor: 'pointer', border: 'none',
                      background: selectedRul === i ? '#2563eb' : '#0f172a',
                      color: selectedRul === i ? 'white' : '#64748b',
                    }}
                  >
                    {r.machineName}
                  </button>
                ))}
              </div>
              <RulChart forecast={rulForecasts[selectedRul]} />
            </>
          ) : (
            <div style={{ color: '#475569', fontSize: 13 }}>No forecasts available</div>
          )}
        </div>

        {/* Alerts feed */}
        <div className="card">
          <SectionHeader title="Active Alerts" action={
            <button className="btn-ghost" onClick={() => navigate('/alerts')}>View all →</button>
          } />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {alerts.length === 0 && <div style={{ color: '#475569', fontSize: 13, textAlign: 'center', padding: '2rem' }}>No active alerts 🎉</div>}
            {alerts.map((a) => (
              <div
                key={a.id}
                style={{
                  display: 'flex', gap: 10, padding: '0.6rem 0.75rem', borderRadius: 8,
                  background: a.type === 'critical' ? 'rgba(248,113,113,0.07)' : a.type === 'warning' ? 'rgba(251,191,36,0.07)' : 'rgba(96,165,250,0.07)',
                  border: `1px solid ${a.type === 'critical' ? 'rgba(248,113,113,0.2)' : a.type === 'warning' ? 'rgba(251,191,36,0.2)' : 'rgba(96,165,250,0.2)'}`,
                }}
              >
                <div style={{ fontSize: 16, flexShrink: 0, marginTop: 1 }}>
                  {a.type === 'critical' ? '🔴' : a.type === 'warning' ? '🟡' : 'ℹ️'}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 500, color: '#e2e8f0', lineHeight: 1.4 }}>{a.message}</div>
                  <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{a.machineName} · {timeAgo(a.timestamp)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* IoT System Status Bar */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: '#94a3b8' }}>IoT System Status</span>
          {[
            { label: 'ESP32 Nodes',    value: `${machines.length}/6 online`, ok: true },
            { label: 'LoRa Signal',    value: 'RSSI –78 dBm',              ok: true },
            { label: 'MQTT Broker',    value: 'Connected',                  ok: true },
            { label: 'InfluxDB',       value: 'Latency 12ms',              ok: true },
            { label: 'Last Inference', value: formatDateTime(new Date().toISOString()), ok: true },
          ].map((item) => (
            <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: item.ok ? '#34d399' : '#f87171' }} />
              <span style={{ fontSize: 12, color: '#64748b' }}>{item.label}:</span>
              <span style={{ fontSize: 12, color: '#94a3b8' }}>{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
