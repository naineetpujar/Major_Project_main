import React, { useState, useCallback } from 'react';
import { getMaintenanceLogs, createMaintenanceLog, updateMaintenanceLog, deleteMaintenanceLog, getMachines } from '../utils/api';
import { useFetch } from '../hooks/useFetch';
import { Spinner, ErrorMsg, Modal, FormField, SectionHeader, EmptyState, StatusBadge } from '../components/ui';
import { formatDate, formatCurrency } from '../utils/helpers';

const initForm = {
  machineId: '', date: new Date().toISOString().split('T')[0],
  type: 'Preventive', description: '', technician: '',
  cost: '', partsReplaced: '', nextDue: '',
};

const TYPE_BADGE = {
  Preventive: { bg: 'rgba(52,211,153,0.1)',  color: '#34d399', border: 'rgba(52,211,153,0.3)' },
  Reactive:   { bg: 'rgba(248,113,113,0.1)', color: '#f87171', border: 'rgba(248,113,113,0.3)' },
  Predictive: { bg: 'rgba(96,165,250,0.1)',  color: '#60a5fa', border: 'rgba(96,165,250,0.3)' },
};

export default function Maintenance() {
  const [search, setSearch]   = useState('');
  const [typeF, setTypeF]     = useState('');
  const [machineF, setMachineF] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editLog, setEditLog]   = useState(null);
  const [form, setForm]         = useState(initForm);
  const [saving, setSaving]     = useState(false);
  const [saveErr, setSaveErr]   = useState('');

  const { data: machines } = useFetch(() => getMachines(), []);

  const fetchFn = useCallback(
    () => getMaintenanceLogs({ search, type: typeF || undefined, machineId: machineF || undefined }),
    [search, typeF, machineF]
  );
  const { data: logs, loading, error, refetch } = useFetch(fetchFn, [search, typeF, machineF]);

  function openAdd() {
    setEditLog(null);
    setForm({ ...initForm, machineId: machines?.[0]?.id || '' });
    setSaveErr('');
    setShowForm(true);
  }

  function openEdit(log) {
    setEditLog(log);
    setForm({
      machineId: log.machineId,
      date: log.date,
      type: log.type,
      description: log.description,
      technician: log.technician,
      cost: log.cost,
      partsReplaced: Array.isArray(log.partsReplaced) ? log.partsReplaced.join(', ') : log.partsReplaced,
      nextDue: log.nextDue || '',
    });
    setSaveErr('');
    setShowForm(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.machineId || !form.description) { setSaveErr('Machine and description are required'); return; }
    setSaving(true); setSaveErr('');
    try {
      const payload = {
        ...form,
        cost: Number(form.cost) || 0,
        partsReplaced: form.partsReplaced.split(',').map((s) => s.trim()).filter(Boolean),
      };
      if (editLog) await updateMaintenanceLog(editLog.id, payload);
      else         await createMaintenanceLog(payload);
      setShowForm(false);
      refetch();
    } catch (err) {
      setSaveErr(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this log?')) return;
    try { await deleteMaintenanceLog(id); refetch(); }
    catch (err) { alert('Failed: ' + err.message); }
  }

  const totalCost = logs?.reduce((s, l) => s + (l.cost || 0), 0) || 0;
  const reactiveCost = logs?.filter((l) => l.type === 'Reactive').reduce((s, l) => s + (l.cost || 0), 0) || 0;

  return (
    <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <SectionHeader title={`Maintenance Logs ${logs ? `(${logs.length})` : ''}`}
        action={<button className="btn-primary" onClick={openAdd}>+ Add Log</button>}
      />

      {/* Cost summary */}
      {logs?.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
          {[
            { label: 'Total Maintenance Cost', value: formatCurrency(totalCost),    accent: '#e2e8f0' },
            { label: 'Reactive (Emergency)',    value: formatCurrency(reactiveCost), accent: '#f87171' },
            { label: 'Preventive / Planned',    value: formatCurrency(totalCost - reactiveCost), accent: '#34d399' },
            { label: 'Total Log Entries',       value: logs.length,                 accent: '#60a5fa' },
          ].map((s) => (
            <div key={s.label} className="card" style={{ padding: '0.75rem 1rem' }}>
              <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4, fontWeight: 500 }}>{s.label}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: s.accent }}>{s.value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <input placeholder="Search description, technician…" value={search}
          onChange={(e) => setSearch(e.target.value)} style={{ maxWidth: 280 }} />
        <select value={typeF} onChange={(e) => setTypeF(e.target.value)} style={{ width: 140 }}>
          <option value="">All types</option>
          <option value="Preventive">Preventive</option>
          <option value="Reactive">Reactive</option>
          <option value="Predictive">Predictive</option>
        </select>
        <select value={machineF} onChange={(e) => setMachineF(e.target.value)} style={{ width: 160 }}>
          <option value="">All machines</option>
          {machines?.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
        {(search || typeF || machineF) && (
          <button className="btn-ghost" onClick={() => { setSearch(''); setTypeF(''); setMachineF(''); }}>✕ Clear</button>
        )}
      </div>

      {loading && <Spinner />}
      {error   && <ErrorMsg message={error} onRetry={refetch} />}

      {!loading && !error && (
        logs?.length === 0
          ? <EmptyState icon="🔧" message="No maintenance logs found." action={<button className="btn-primary" onClick={openAdd}>+ Add Log</button>} />
          : (
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Machine</th>
                      <th>Type</th>
                      <th>Description</th>
                      <th>Technician</th>
                      <th>Parts Replaced</th>
                      <th>Cost</th>
                      <th>Next Due</th>
                      <th style={{ width: 100 }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log) => {
                      const ts = TYPE_BADGE[log.type] || TYPE_BADGE.Preventive;
                      return (
                        <tr key={log.id}>
                          <td style={{ whiteSpace: 'nowrap' }}>{formatDate(log.date)}</td>
                          <td style={{ fontWeight: 500, color: '#e2e8f0' }}>{log.machineName}</td>
                          <td>
                            <span style={{ fontSize: 11, padding: '3px 8px', borderRadius: 999, background: ts.bg, color: ts.color, border: `1px solid ${ts.border}`, fontWeight: 600 }}>
                              {log.type}
                            </span>
                          </td>
                          <td style={{ maxWidth: 200 }}>
                            <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 12 }}>{log.description}</div>
                          </td>
                          <td>{log.technician}</td>
                          <td style={{ maxWidth: 180 }}>
                            <div style={{ fontSize: 11, color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {Array.isArray(log.partsReplaced) ? log.partsReplaced.join(', ') : log.partsReplaced || '—'}
                            </div>
                          </td>
                          <td style={{ color: log.type === 'Reactive' ? '#f87171' : '#34d399', fontWeight: 500 }}>
                            {formatCurrency(log.cost || 0)}
                          </td>
                          <td style={{ whiteSpace: 'nowrap', fontSize: 12 }}>{formatDate(log.nextDue)}</td>
                          <td>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button className="btn-ghost" style={{ fontSize: 11, padding: '3px 8px' }} onClick={() => openEdit(log)}>Edit</button>
                              <button className="btn-danger" style={{ fontSize: 11, padding: '3px 8px' }} onClick={() => handleDelete(log.id)}>✕</button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )
      )}

      {/* Add/Edit Modal */}
      <Modal open={showForm} onClose={() => { setShowForm(false); setSaveErr(''); }} title={editLog ? 'Edit Maintenance Log' : 'Add Maintenance Log'}>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 12px' }}>
            <FormField label="Machine" required>
              <select value={form.machineId} onChange={(e) => setForm({ ...form, machineId: e.target.value })}>
                <option value="">Select…</option>
                {machines?.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </FormField>
            <FormField label="Date" required>
              <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </FormField>
            <FormField label="Type">
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option>Preventive</option>
                <option>Reactive</option>
                <option>Predictive</option>
              </select>
            </FormField>
            <FormField label="Technician">
              <input value={form.technician} onChange={(e) => setForm({ ...form, technician: e.target.value })} placeholder="Name" />
            </FormField>
          </div>
          <FormField label="Description" required>
            <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What was done…" />
          </FormField>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 12px' }}>
            <FormField label="Cost (₹)">
              <input type="number" min={0} value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} placeholder="0" />
            </FormField>
            <FormField label="Next Due">
              <input type="date" value={form.nextDue} onChange={(e) => setForm({ ...form, nextDue: e.target.value })} />
            </FormField>
          </div>
          <FormField label="Parts Replaced (comma-separated)">
            <input value={form.partsReplaced} onChange={(e) => setForm({ ...form, partsReplaced: e.target.value })} placeholder="Oil filter, Hydraulic hose, …" />
          </FormField>
          {saveErr && <p style={{ color: '#f87171', fontSize: 13, margin: '0 0 1rem' }}>{saveErr}</p>}
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button type="button" className="btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : editLog ? 'Update' : 'Add Log'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
