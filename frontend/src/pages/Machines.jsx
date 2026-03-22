import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMachines, createMachine, deleteMachine } from '../utils/api';
import { useFetch } from '../hooks/useFetch';
import { Spinner, ErrorMsg, StatusBadge, HealthBar, Modal, FormField, SectionHeader, EmptyState } from '../components/ui';
import { formatDate } from '../utils/helpers';

const MACHINE_TYPES = ['Hydraulic Excavator', 'Haul Truck', 'Bulldozer', 'Wheel Loader', 'Motor Grader', 'Drill Rig'];

const initForm = { name: '', type: 'Hydraulic Excavator', model: '', location: '', operator: '', status: 'normal', healthScore: 100 };

export default function Machines() {
  const navigate = useNavigate();
  const [search, setSearch]   = useState('');
  const [statusF, setStatusF] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm]       = useState(initForm);
  const [saving, setSaving]   = useState(false);
  const [formErr, setFormErr] = useState({});

  const fetchFn = useCallback(
    () => getMachines({ search, status: statusF }),
    [search, statusF]
  );
  const { data: machines, loading, error, refetch } = useFetch(fetchFn, [search, statusF]);

  function validate() {
    const e = {};
    if (!form.name.trim())     e.name     = 'Machine name is required';
    if (!form.location.trim()) e.location = 'Location is required';
    return e;
  }

  async function handleAdd(e) {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) { setFormErr(e2); return; }
    setSaving(true);
    try {
      await createMachine(form);
      setShowAdd(false);
      setForm(initForm);
      setFormErr({});
      refetch();
    } catch (err) {
      setFormErr({ api: err.message });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id, name) {
    if (!window.confirm(`Delete ${name}? This cannot be undone.`)) return;
    try {
      await deleteMachine(id);
      refetch();
    } catch (err) {
      alert('Delete failed: ' + err.message);
    }
  }

  return (
    <div style={{ padding: '1.5rem' }}>
      <SectionHeader title={`Fleet Machines ${machines ? `(${machines.length})` : ''}`}
        action={<button className="btn-primary" onClick={() => setShowAdd(true)}>+ Add Machine</button>}
      />

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        <input placeholder="Search by name, type, location, operator…" value={search}
          onChange={(e) => setSearch(e.target.value)} style={{ maxWidth: 320 }} />
        <select value={statusF} onChange={(e) => setStatusF(e.target.value)} style={{ width: 140 }}>
          <option value="">All statuses</option>
          <option value="normal">Normal</option>
          <option value="warning">Warning</option>
          <option value="critical">Critical</option>
        </select>
        {(search || statusF) && (
          <button className="btn-ghost" onClick={() => { setSearch(''); setStatusF(''); }}>✕ Clear</button>
        )}
      </div>

      {loading && <Spinner />}
      {error   && <ErrorMsg message={error} onRetry={refetch} />}
      {!loading && !error && (
        machines?.length === 0
          ? <EmptyState icon="🚜" message="No machines found. Try a different search or add a new machine." action={<button className="btn-primary" onClick={() => setShowAdd(true)}>+ Add Machine</button>} />
          : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 14 }}>
              {machines.map((m) => (
                <div key={m.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 600, color: '#e2e8f0' }}>{m.name}</div>
                      <div style={{ fontSize: 12, color: '#64748b' }}>{m.type}</div>
                    </div>
                    <StatusBadge status={m.status} />
                  </div>

                  <HealthBar score={m.healthScore} />

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, fontSize: 12 }}>
                    <div><span style={{ color: '#475569' }}>Model: </span><span style={{ color: '#94a3b8' }}>{m.model || '—'}</span></div>
                    <div><span style={{ color: '#475569' }}>Hours: </span><span style={{ color: '#94a3b8' }}>{m.hoursRun.toLocaleString()}</span></div>
                    <div><span style={{ color: '#475569' }}>Location: </span><span style={{ color: '#94a3b8' }}>{m.location}</span></div>
                    <div><span style={{ color: '#475569' }}>Operator: </span><span style={{ color: '#94a3b8' }}>{m.operator}</span></div>
                    <div><span style={{ color: '#475569' }}>Last svc: </span><span style={{ color: '#94a3b8' }}>{formatDate(m.lastMaintenance)}</span></div>
                    <div><span style={{ color: '#475569' }}>Next svc: </span><span style={{ color: '#94a3b8' }}>{formatDate(m.nextMaintenance)}</span></div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                    <button className="btn-primary" style={{ flex: 1, padding: '0.4rem' }} onClick={() => navigate(`/machines/${m.id}`)}>View Details</button>
                    <button className="btn-ghost"   style={{ flex: 1, padding: '0.4rem' }} onClick={() => navigate(`/sensors?machineId=${m.id}`)}>Sensors</button>
                    <button className="btn-danger"  onClick={() => handleDelete(m.id, m.name)}>✕</button>
                  </div>
                </div>
              ))}
            </div>
          )
      )}

      {/* Add Machine Modal */}
      <Modal open={showAdd} onClose={() => { setShowAdd(false); setFormErr({}); setForm(initForm); }} title="Add New Machine">
        <form onSubmit={handleAdd}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 12px' }}>
            <FormField label="Machine Name" required error={formErr.name}>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Excavator 7" />
            </FormField>
            <FormField label="Type" required>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {MACHINE_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </FormField>
            <FormField label="Model">
              <input value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} placeholder="e.g. Komatsu HD785" />
            </FormField>
            <FormField label="Location" required error={formErr.location}>
              <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="e.g. Pit A - Block 2" />
            </FormField>
            <FormField label="Operator">
              <input value={form.operator} onChange={(e) => setForm({ ...form, operator: e.target.value })} placeholder="Operator name" />
            </FormField>
            <FormField label="Initial Status">
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="normal">Normal</option>
                <option value="warning">Warning</option>
                <option value="critical">Critical</option>
              </select>
            </FormField>
          </div>
          <FormField label="Initial Health Score (%)">
            <input type="number" min={0} max={100} value={form.healthScore} onChange={(e) => setForm({ ...form, healthScore: Number(e.target.value) })} />
          </FormField>
          {formErr.api && <p style={{ color: '#f87171', fontSize: 13, margin: '0 0 1rem' }}>{formErr.api}</p>}
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button type="button" className="btn-ghost" onClick={() => setShowAdd(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Add Machine'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
