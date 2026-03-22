import React, { useState, useCallback } from 'react';
import { getAlerts, acknowledgeAlert, deleteAlert, createAlert, getMachines } from '../utils/api';
import { useFetch } from '../hooks/useFetch';
import { Spinner, ErrorMsg, Modal, FormField, SectionHeader, EmptyState } from '../components/ui';
import { formatDateTime } from '../utils/helpers';

const TYPE_COLORS = {
  critical: { bg: 'rgba(248,113,113,0.08)', border: 'rgba(248,113,113,0.25)', text: '#f87171', icon: '🔴' },
  warning:  { bg: 'rgba(251,191,36,0.08)',  border: 'rgba(251,191,36,0.25)',  text: '#fbbf24', icon: '🟡' },
  info:     { bg: 'rgba(96,165,250,0.08)',   border: 'rgba(96,165,250,0.25)',  text: '#60a5fa', icon: 'ℹ️' },
};

const initForm = { machineId: '', type: 'warning', sensor: '', message: '', recommendation: '' };

export default function Alerts() {
  const [typeF,  setTypeF]  = useState('');
  const [ackedF, setAckedF] = useState('false');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm]       = useState(initForm);
  const [saving, setSaving]   = useState(false);
  const [saveErr, setSaveErr] = useState('');

  const { data: machines } = useFetch(() => getMachines(), []);

  const fetchFn = useCallback(
    () => getAlerts({ type: typeF || undefined, acknowledged: ackedF }),
    [typeF, ackedF]
  );
  const { data: alerts, loading, error, refetch } = useFetch(fetchFn, [typeF, ackedF]);

  async function handleAck(id) {
    try { await acknowledgeAlert(id); refetch(); }
    catch (err) { alert('Failed: ' + err.message); }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this alert?')) return;
    try { await deleteAlert(id); refetch(); }
    catch (err) { alert('Failed: ' + err.message); }
  }

  async function handleCreate(e) {
    e.preventDefault();
    if (!form.machineId || !form.message) { setSaveErr('Machine and message are required'); return; }
    setSaving(true); setSaveErr('');
    try {
      await createAlert(form);
      setShowAdd(false); setForm(initForm); refetch();
    } catch (err) {
      setSaveErr(err.message);
    } finally {
      setSaving(false);
    }
  }

  const counts = {
    critical: alerts?.filter((a) => a.type === 'critical').length || 0,
    warning:  alerts?.filter((a) => a.type === 'warning').length  || 0,
    info:     alerts?.filter((a) => a.type === 'info').length     || 0,
  };

  return (
    <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <SectionHeader title={`Alerts ${alerts ? `(${alerts.length})` : ''}`}
        action={<button className="btn-primary" onClick={() => setShowAdd(true)}>+ Create Alert</button>}
      />

      {/* Summary pills */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        {[
          { key: 'critical', label: `${counts.critical} Critical`, color: '#f87171', bg: 'rgba(248,113,113,0.12)' },
          { key: 'warning',  label: `${counts.warning} Warning`,   color: '#fbbf24', bg: 'rgba(251,191,36,0.12)'  },
          { key: 'info',     label: `${counts.info} Info`,         color: '#60a5fa', bg: 'rgba(96,165,250,0.12)'  },
        ].map((s) => (
          <div key={s.key} style={{ padding: '6px 14px', borderRadius: 999, background: s.bg, color: s.color, fontSize: 12, fontWeight: 600 }}>
            {s.label}
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <select value={typeF} onChange={(e) => setTypeF(e.target.value)} style={{ width: 140 }}>
          <option value="">All types</option>
          <option value="critical">Critical</option>
          <option value="warning">Warning</option>
          <option value="info">Info</option>
        </select>
        <select value={ackedF} onChange={(e) => setAckedF(e.target.value)} style={{ width: 160 }}>
          <option value="false">Unacknowledged</option>
          <option value="true">Acknowledged</option>
          <option value="">All</option>
        </select>
        {(typeF || ackedF !== 'false') && (
          <button className="btn-ghost" onClick={() => { setTypeF(''); setAckedF('false'); }}>✕ Reset</button>
        )}
      </div>

      {loading && <Spinner />}
      {error   && <ErrorMsg message={error} onRetry={refetch} />}

      {!loading && !error && (
        alerts?.length === 0
          ? <EmptyState icon="✅" message="No alerts found for the selected filters." />
          : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {alerts.map((a) => {
                const style = TYPE_COLORS[a.type] || TYPE_COLORS.info;
                return (
                  <div
                    key={a.id}
                    style={{
                      background: style.bg, border: `1px solid ${style.border}`,
                      borderRadius: 12, padding: '1rem 1.25rem',
                      opacity: a.acknowledged ? 0.55 : 1, transition: 'opacity 0.2s',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', flex: 1 }}>
                        <span style={{ fontSize: 18, flexShrink: 0 }}>{style.icon}</span>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                            <span style={{ fontSize: 11, fontWeight: 700, color: style.text, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                              {a.type}
                            </span>
                            <span style={{ fontSize: 11, color: '#64748b' }}>•</span>
                            <span style={{ fontSize: 12, color: '#94a3b8', fontWeight: 500 }}>{a.machineName}</span>
                            <span style={{ fontSize: 11, color: '#64748b' }}>•</span>
                            <span style={{ fontSize: 11, color: '#475569' }}>{a.sensor}</span>
                          </div>
                          <div style={{ fontSize: 14, color: '#e2e8f0', fontWeight: 500, marginBottom: 4, lineHeight: 1.5 }}>{a.message}</div>
                          {a.recommendation && (
                            <div style={{ fontSize: 12, color: '#64748b', lineHeight: 1.5 }}>
                              💡 <em>{a.recommendation}</em>
                            </div>
                          )}
                          <div style={{ fontSize: 11, color: '#334155', marginTop: 6 }}>{formatDateTime(a.timestamp)}</div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flexShrink: 0 }}>
                        {!a.acknowledged && (
                          <button className="btn-ghost" style={{ fontSize: 11 }} onClick={() => handleAck(a.id)}>
                            ✓ Acknowledge
                          </button>
                        )}
                        {a.acknowledged && (
                          <span style={{ fontSize: 11, color: '#34d399', padding: '4px 8px' }}>✓ Acknowledged</span>
                        )}
                        <button className="btn-danger" style={{ fontSize: 11 }} onClick={() => handleDelete(a.id)}>
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )
      )}

      {/* Create Alert Modal */}
      <Modal open={showAdd} onClose={() => { setShowAdd(false); setSaveErr(''); setForm(initForm); }} title="Create Manual Alert">
        <form onSubmit={handleCreate}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 12px' }}>
            <FormField label="Machine" required>
              <select value={form.machineId} onChange={(e) => setForm({ ...form, machineId: e.target.value })}>
                <option value="">Select machine…</option>
                {machines?.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </FormField>
            <FormField label="Alert Type">
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="critical">Critical</option>
                <option value="warning">Warning</option>
                <option value="info">Info</option>
              </select>
            </FormField>
          </div>
          <FormField label="Sensor / Source">
            <input value={form.sensor} onChange={(e) => setForm({ ...form, sensor: e.target.value })} placeholder="e.g. Oil Quality, Vibration, Manual" />
          </FormField>
          <FormField label="Alert Message" required>
            <textarea rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Describe the issue…" />
          </FormField>
          <FormField label="Recommendation">
            <textarea rows={2} value={form.recommendation} onChange={(e) => setForm({ ...form, recommendation: e.target.value })} placeholder="Suggested action…" />
          </FormField>
          {saveErr && <p style={{ color: '#f87171', fontSize: 13, margin: '0 0 1rem' }}>{saveErr}</p>}
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button type="button" className="btn-ghost" onClick={() => setShowAdd(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Creating…' : 'Create Alert'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
