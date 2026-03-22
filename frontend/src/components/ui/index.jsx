import React from 'react';
import { getStatusBadgeClass } from '../../utils/helpers';

export function Spinner({ size = 32 }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '3rem' }}>
      <div style={{
        width: size, height: size,
        border: '3px solid #334155',
        borderTopColor: '#3b82f6',
        borderRadius: '50%',
        animation: 'spin 0.7s linear infinite',
      }} />
    </div>
  );
}

export function ErrorMsg({ message, onRetry }) {
  return (
    <div style={{ textAlign: 'center', padding: '3rem', color: '#f87171' }}>
      <div style={{ fontSize: 32, marginBottom: 8 }}>⚠</div>
      <p style={{ margin: '0 0 1rem', fontSize: 14 }}>{message}</p>
      {onRetry && <button className="btn-primary" onClick={onRetry}>Retry</button>}
    </div>
  );
}

export function KpiCard({ label, value, sub, accent, icon }) {
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <span style={{ fontSize: 12, color: '#64748b', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</span>
        {icon && <span style={{ fontSize: 20 }}>{icon}</span>}
      </div>
      <div style={{ fontSize: 28, fontWeight: 700, color: accent || '#e2e8f0', lineHeight: 1.2 }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: '#64748b' }}>{sub}</div>}
    </div>
  );
}

export function StatusBadge({ status, label }) {
  const text = label || status;
  return (
    <span className={getStatusBadgeClass(status)} style={{ padding: '3px 10px', borderRadius: 999, fontSize: 11, fontWeight: 600, textTransform: 'capitalize', display: 'inline-block' }}>
      {text}
    </span>
  );
}

export function HealthBar({ score }) {
  const color = score >= 75 ? '#34d399' : score >= 50 ? '#fbbf24' : '#f87171';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div className="health-bar-bg" style={{ flex: 1 }}>
        <div className="health-bar-fill" style={{ width: `${score}%`, background: color }} />
      </div>
      <span style={{ fontSize: 12, fontWeight: 600, color, minWidth: 28 }}>{score}%</span>
    </div>
  );
}

export function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: '#e2e8f0' }}>{title}</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 20, lineHeight: 1 }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function FormField({ label, required, children, error }) {
  return (
    <div style={{ marginBottom: '1rem' }}>
      <label style={{ display: 'block', fontSize: 13, color: '#94a3b8', marginBottom: 4, fontWeight: 500 }}>
        {label}{required && <span style={{ color: '#f87171' }}> *</span>}
      </label>
      {children}
      {error && <p style={{ margin: '4px 0 0', fontSize: 12, color: '#f87171' }}>{error}</p>}
    </div>
  );
}

export function EmptyState({ icon, message, action }) {
  return (
    <div style={{ textAlign: 'center', padding: '4rem 2rem', color: '#475569' }}>
      <div style={{ fontSize: 48, marginBottom: 12, opacity: 0.5 }}>{icon || '📭'}</div>
      <p style={{ margin: '0 0 1rem', fontSize: 14 }}>{message}</p>
      {action}
    </div>
  );
}

export function SectionHeader({ title, action }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
      <h2 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: '#e2e8f0' }}>{title}</h2>
      {action}
    </div>
  );
}
