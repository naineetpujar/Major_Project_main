import React from 'react';
import { useLocation } from 'react-router-dom';

const PAGE_TITLES = {
  '/':            { title: 'Dashboard Overview',     sub: 'Fleet health & predictive analytics' },
  '/machines':    { title: 'Fleet Machines',          sub: 'Manage all HEMM units' },
  '/sensors':     { title: 'Sensor Data',             sub: 'Real-time IoT sensor feed' },
  '/alerts':      { title: 'Alerts & Notifications',  sub: 'Active anomalies & warnings' },
  '/maintenance': { title: 'Maintenance Logs',        sub: 'Service history & scheduling' },
};

export default function Topbar({ onRefresh, lastUpdated }) {
  const location = useLocation();
  const key = Object.keys(PAGE_TITLES).find(
    (k) => k !== '/' && location.pathname.startsWith(k)
  ) || '/';
  const { title, sub } = PAGE_TITLES[key] || PAGE_TITLES['/'];

  return (
    <header style={{
      height: 64,
      background: '#0f172a',
      borderBottom: '1px solid #1e293b',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 1.5rem',
      flexShrink: 0,
    }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: '#e2e8f0' }}>{title}</h1>
        <p style={{ margin: 0, fontSize: 12, color: '#64748b' }}>{sub}</p>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {lastUpdated && (
          <span style={{ fontSize: 11, color: '#475569' }}>
            Updated {lastUpdated}
          </span>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#34d399' }}>
          <span className="live-dot" />
          Live
        </div>
        <button
          onClick={onRefresh}
          className="btn-ghost"
          style={{ padding: '0.4rem 0.75rem', fontSize: 13 }}
        >
          ↻ Refresh
        </button>
        <div style={{
          width: 34, height: 34, borderRadius: '50%',
          background: '#1e3a5f', border: '2px solid #2563eb',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 13, fontWeight: 700, color: '#60a5fa',
        }}>
          N
        </div>
      </div>
    </header>
  );
}
