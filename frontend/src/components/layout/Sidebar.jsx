import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';

const NAV = [
  { to: '/',            label: 'Dashboard',    icon: '⬛' },
  { to: '/machines',    label: 'Fleet Machines', icon: '🚜' },
  { to: '/sensors',     label: 'Sensor Data',  icon: '📡' },
  { to: '/alerts',      label: 'Alerts',       icon: '🔔' },
  { to: '/maintenance', label: 'Maintenance',  icon: '🔧' },
];

export default function Sidebar({ alertCount }) {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  return (
    <aside
      style={{
        width: collapsed ? 64 : 220,
        minHeight: '100vh',
        background: '#0f172a',
        borderRight: '1px solid #1e293b',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.25s ease',
        flexShrink: 0,
      }}
    >
      {/* Logo */}
      <div style={{ padding: collapsed ? '1.25rem 0' : '1.25rem 1rem', borderBottom: '1px solid #1e293b', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 32, height: 32, background: '#2563eb', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0, marginLeft: collapsed ? 16 : 0 }}>
          ⛏
        </div>
        {!collapsed && (
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0', lineHeight: 1.2 }}>HEMM PdM</div>
            <div style={{ fontSize: 10, color: '#64748b' }}>NITK Surathkal</div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav style={{ padding: '0.75rem 0', flex: 1 }}>
        {NAV.map((item) => {
          const active = location.pathname === item.to || (item.to !== '/' && location.pathname.startsWith(item.to));
          const isAlerts = item.to === '/alerts';
          return (
            <NavLink
              key={item.to}
              to={item.to}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: collapsed ? '0.75rem 0' : '0.65rem 1rem',
                margin: '2px 8px',
                borderRadius: 8,
                textDecoration: 'none',
                color: active ? '#e2e8f0' : '#64748b',
                background: active ? '#1e293b' : 'transparent',
                fontSize: 14,
                fontWeight: active ? 600 : 400,
                transition: 'all 0.15s',
                justifyContent: collapsed ? 'center' : 'flex-start',
                position: 'relative',
              }}
            >
              <span style={{ fontSize: 16, flexShrink: 0 }}>{item.icon}</span>
              {!collapsed && <span>{item.label}</span>}
              {!collapsed && isAlerts && alertCount > 0 && (
                <span style={{ marginLeft: 'auto', background: '#ef4444', color: 'white', borderRadius: 999, fontSize: 11, padding: '1px 6px', fontWeight: 700 }}>
                  {alertCount}
                </span>
              )}
              {collapsed && isAlerts && alertCount > 0 && (
                <span style={{ position: 'absolute', top: 6, right: 6, width: 8, height: 8, background: '#ef4444', borderRadius: '50%' }} />
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        style={{ margin: '0.75rem', padding: '0.5rem', background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#64748b', cursor: 'pointer', fontSize: 14, transition: 'all 0.15s' }}
      >
        {collapsed ? '→' : '← Collapse'}
      </button>
    </aside>
  );
}
