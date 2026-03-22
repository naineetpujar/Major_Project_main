import React, { useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getMachine, updateMachine } from '../utils/api';
import { useFetch } from '../hooks/useFetch';
import { Spinner, ErrorMsg, StatusBadge, HealthBar, Modal, FormField } from '../components/ui';
import SensorGauges from '../components/charts/SensorGauges';
import RulChart from '../components/charts/RulChart';
import { formatDate, formatDateTime, getStatusBadgeClass } from '../utils/helpers';

export default function MachineDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [showEdit, setShowEdit] = useState(false);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveErr, setSaveErr] = useState('');

  const fetchFn = useCallback(() => getMachine(id), [id]);
  const { data: machine, loading, error, refetch } = useFetch(fetchFn, [id]);

  function openEdit() {
    setForm({ ...machine });
    setSaveErr('');
    setShowEdit(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true); setSaveErr('');
    try {
      await updateMachine(id, form);
      setShowEdit(false);
      refetch();
    } catch (err) {
      setSaveErr(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Spinner />;
  if (error)   return <ErrorMsg message={error} onRetry={refetch} />;
  if (!machine) return null;

  return (
    <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Header */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <button className="btn-ghost" onClick={() => navigate('/machines')}>← Back</button>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#e2e8f0' }}>{machine.name}</h1>
                <StatusBadge status={machine.status} />
              </div>
              <div style={{ fontSize: 13, color: '#64748b', marginTop: 2 }}>{machine.type} · {machine.model || 'No model'} · {machine.location}</div>
            </div>
          </div>
          <button className="btn-primary" onClick={openEdit}>✎ Edit</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12, marginTop: '1.25rem' }}>
          {[
            { label: 'Health Score',      value: `${machine.healthScore}%` },
            { label: 'Hours Run',         value: machine.hoursRun?.toLocaleString() + ' h' },
            { label: 'Operator',          value: machine.operator },
            { label: 'Last Maintenance',  value: formatDate(machine.lastMaintenance) },
            { label: 'Next Maintenance',  value: formatDate(machine.nextMaintenance) },
            { label: 'ID',               value: machine.id },
          ].map((f) => (
            <div key={f.label} style={{ background: '#0f172a', borderRadius: 8, padding: '0.625rem 0.875rem', border: '1px solid #1e293b' }}>
              <div style={{ fontSize: 11, color: '#475569', marginBottom: 3, fontWeight: 500 }}>{f.label}</div>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#e2e8f0' }}>{f.value || '—'}</div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: '1rem' }}>
          <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>Overall Health</div>
          <HealthBar score={machine.healthScore} />
        </div>
      </div>

      {/* Active Alerts for this machine */}
      {machine.alerts?.length > 0 && (
        <div className="card">
          <h2 style={{ margin: '0 0 1rem', fontSize: 14, fontWeight: 600, color: '#f87171' }}>⚠ Active Alerts ({machine.alerts.length})</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {machine.alerts.map((a) => (
              <div key={a.id} style={{ padding: '0.75rem', borderRadius: 8, background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)' }}>
                <div style={{ fontSize: 13, color: '#f87171', fontWeight: 500 }}>{a.message}</div>
                <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>💡 {a.recommendation}</div>
                <div style={{ fontSize: 11, color: '#475569', marginTop: 4 }}>{formatDateTime(a.timestamp)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sensor Gauges */}
      <div className="card">
        <h2 style={{ margin: '0 0 1rem', fontSize: 14, fontWeight: 600, color: '#e2e8f0' }}>
          Real-Time Sensor Readings
          {machine.latestReading && (
            <span style={{ fontSize: 11, color: '#475569', fontWeight: 400, marginLeft: 8 }}>
              Last: {formatDateTime(machine.latestReading.timestamp)}
            </span>
          )}
        </h2>
        <SensorGauges reading={machine.latestReading} />
      </div>

      {/* RUL */}
      {machine.rul && (
        <div className="card">
          <h2 style={{ margin: '0 0 1rem', fontSize: 14, fontWeight: 600, color: '#e2e8f0' }}>Remaining Useful Life Forecast</h2>
          <RulChart forecast={machine.rul} />
        </div>
      )}

      {/* Edit Modal */}
      <Modal open={showEdit} onClose={() => setShowEdit(false)} title={`Edit — ${machine.name}`}>
        {form && (
          <form onSubmit={handleSave}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 12px' }}>
              <FormField label="Machine Name">
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </FormField>
              <FormField label="Status">
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="normal">Normal</option>
                  <option value="warning">Warning</option>
                  <option value="critical">Critical</option>
                </select>
              </FormField>
              <FormField label="Location">
                <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
              </FormField>
              <FormField label="Operator">
                <input value={form.operator} onChange={(e) => setForm({ ...form, operator: e.target.value })} />
              </FormField>
              <FormField label="Health Score (0–100)">
                <input type="number" min={0} max={100} value={form.healthScore} onChange={(e) => setForm({ ...form, healthScore: Number(e.target.value) })} />
              </FormField>
              <FormField label="Hours Run">
                <input type="number" min={0} value={form.hoursRun} onChange={(e) => setForm({ ...form, hoursRun: Number(e.target.value) })} />
              </FormField>
              <FormField label="Last Maintenance">
                <input type="date" value={form.lastMaintenance} onChange={(e) => setForm({ ...form, lastMaintenance: e.target.value })} />
              </FormField>
              <FormField label="Next Maintenance">
                <input type="date" value={form.nextMaintenance} onChange={(e) => setForm({ ...form, nextMaintenance: e.target.value })} />
              </FormField>
            </div>
            {saveErr && <p style={{ color: '#f87171', fontSize: 13, margin: '0 0 1rem' }}>{saveErr}</p>}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: '1rem' }}>
              <button type="button" className="btn-ghost" onClick={() => setShowEdit(false)}>Cancel</button>
              <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save Changes'}</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
