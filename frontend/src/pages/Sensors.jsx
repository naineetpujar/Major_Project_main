import React, { useState, useCallback, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getMachines, getMachineReadings, getTurbidityHistory, createSensorReading } from '../utils/api';
import { useFetch } from '../hooks/useFetch';
import { Spinner, ErrorMsg, Modal, FormField, SectionHeader } from '../components/ui';
import SensorGauges from '../components/charts/SensorGauges';
import OilQualityChart from '../components/charts/OilQualityChart';
import { formatDateTime } from '../utils/helpers';

const initReading = {
  turbidityVoltage: '', hallOutput_mT: '', dielectricConstant: '',
  oilHealthIndex: '', vibrationRMS: '', temperature: '',
  hydraulicPressure: '', oilLevel: '', tirePresure_FL: '',
  tirePresure_FR: '', batteryVoltage: '', currentDraw: '',
};

export default function Sensors() {
  const [searchParams] = useSearchParams();
  const defaultMachine = searchParams.get('machineId') || '';

  const { data: machines } = useFetch(() => getMachines(), []);
  const [selectedId, setSelectedId] = useState(defaultMachine);
  const [showAdd, setShowAdd]       = useState(false);
  const [form, setForm]             = useState(initReading);
  const [saving, setSaving]         = useState(false);
  const [saveErr, setSaveErr]       = useState('');

  useEffect(() => {
    if (!selectedId && machines?.length) setSelectedId(machines[0].id);
  }, [machines, selectedId]);

  const fetchReadings = useCallback(
    () => (selectedId ? getMachineReadings(selectedId) : Promise.resolve({ data: { data: [] } })),
    [selectedId]
  );
  const fetchTurbidity = useCallback(
    () => (selectedId ? getTurbidityHistory(selectedId) : Promise.resolve({ data: { data: [] } })),
    [selectedId]
  );

  const { data: readings,  loading: rLoading,  error: rError,  refetch: refetchR } = useFetch(fetchReadings,  [selectedId]);
  const { data: turbidity, loading: tLoading,  refetch: refetchT }                = useFetch(fetchTurbidity, [selectedId]);

  const latestReading = readings?.[0] || null;

  async function handleAdd(e) {
    e.preventDefault();
    setSaving(true); setSaveErr('');
    try {
      const payload = { machineId: selectedId };
      Object.keys(form).forEach((k) => { payload[k] = Number(form[k]) || 0; });
      await createSensorReading(payload);
      setShowAdd(false);
      setForm(initReading);
      refetchR(); refetchT();
    } catch (err) {
      setSaveErr(err.message);
    } finally {
      setSaving(false);
    }
  }

  const selectedMachine = machines?.find((m) => m.id === selectedId);

  return (
    <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <SectionHeader title="Sensor Data" action={
        <button className="btn-primary" onClick={() => setShowAdd(true)} disabled={!selectedId}>+ Log Reading</button>
      } />

      {/* Machine selector */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 13, color: '#64748b' }}>Machine:</span>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {machines?.map((m) => (
            <button
              key={m.id}
              onClick={() => setSelectedId(m.id)}
              style={{
                padding: '5px 12px', borderRadius: 8, fontSize: 12, cursor: 'pointer', border: 'none',
                background: selectedId === m.id ? '#2563eb' : '#1e293b',
                color: selectedId === m.id ? 'white' : '#64748b',
                transition: 'all 0.15s',
              }}
            >
              {m.name}
            </button>
          ))}
        </div>
      </div>

      {rLoading && <Spinner />}
      {rError   && <ErrorMsg message={rError} onRetry={refetchR} />}

      {!rLoading && selectedMachine && (
        <>
          {/* Machine header */}
          <div className="card" style={{ padding: '0.875rem 1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div>
                <span style={{ fontSize: 15, fontWeight: 600, color: '#e2e8f0' }}>{selectedMachine.name}</span>
                <span style={{ fontSize: 12, color: '#64748b', marginLeft: 10 }}>{selectedMachine.type} · {selectedMachine.location}</span>
              </div>
              {latestReading && (
                <span style={{ fontSize: 11, color: '#475569' }}>
                  Last reading: {formatDateTime(latestReading.timestamp)}
                </span>
              )}
            </div>
          </div>

          {/* Gauges */}
          <div className="card">
            <h2 style={{ margin: '0 0 1rem', fontSize: 14, fontWeight: 600, color: '#e2e8f0' }}>Latest Sensor Readings</h2>
            <SensorGauges reading={latestReading} />
          </div>

          {/* Oil quality chart */}
          <div className="card">
            <h2 style={{ margin: '0 0 0.5rem', fontSize: 14, fontWeight: 600, color: '#e2e8f0' }}>Oil Quality Sensor — Calibration Data</h2>
            {tLoading ? <Spinner /> : <OilQualityChart data={turbidity} />}
          </div>

          {/* Readings history table */}
          <div className="card">
            <h2 style={{ margin: '0 0 1rem', fontSize: 14, fontWeight: 600, color: '#e2e8f0' }}>
              Reading History ({readings?.length || 0})
            </h2>
            {readings?.length === 0 ? (
              <div style={{ color: '#475569', fontSize: 13, textAlign: 'center', padding: '2rem' }}>No readings logged yet.</div>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Timestamp</th>
                      <th>Turbidity (V)</th>
                      <th>Hall (mT)</th>
                      <th>OHI</th>
                      <th>Vibration (g)</th>
                      <th>Temp (°C)</th>
                      <th>Pressure (bar)</th>
                      <th>Oil Level (%)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {readings.map((r) => (
                      <tr key={r.id}>
                        <td style={{ whiteSpace: 'nowrap', fontSize: 11 }}>{formatDateTime(r.timestamp)}</td>
                        <td style={{ color: r.turbidityVoltage < 1 ? '#f87171' : r.turbidityVoltage < 2 ? '#fbbf24' : '#34d399' }}>
                          {r.turbidityVoltage?.toFixed(3)}
                        </td>
                        <td style={{ color: r.hallOutput_mT > 10 ? '#f87171' : r.hallOutput_mT > 7 ? '#fbbf24' : '#34d399' }}>
                          {r.hallOutput_mT?.toFixed(3)}
                        </td>
                        <td style={{ fontWeight: 600, color: r.oilHealthIndex < 40 ? '#f87171' : r.oilHealthIndex < 70 ? '#fbbf24' : '#34d399' }}>
                          {r.oilHealthIndex}
                        </td>
                        <td>{r.vibrationRMS?.toFixed(2)}</td>
                        <td style={{ color: r.temperature > 95 ? '#f87171' : '#94a3b8' }}>{r.temperature}</td>
                        <td>{r.hydraulicPressure}</td>
                        <td style={{ color: r.oilLevel < 30 ? '#f87171' : '#94a3b8' }}>{r.oilLevel}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* Add Reading Modal */}
      <Modal open={showAdd} onClose={() => { setShowAdd(false); setSaveErr(''); setForm(initReading); }} title="Log Sensor Reading">
        <form onSubmit={handleAdd}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 12px' }}>
            {[
              { key: 'turbidityVoltage',  label: 'Turbidity Voltage (V)',    placeholder: '0.0 – 5.0' },
              { key: 'hallOutput_mT',     label: 'Hall Output (mT)',         placeholder: '0.0 – 12.0' },
              { key: 'dielectricConstant',label: 'Dielectric Constant (εr)', placeholder: '2.0 – 10.0' },
              { key: 'oilHealthIndex',    label: 'Oil Health Index (0–100)', placeholder: '0 – 100' },
              { key: 'vibrationRMS',      label: 'Vibration RMS (g)',        placeholder: '0.0 – 6.0' },
              { key: 'temperature',       label: 'Temperature (°C)',         placeholder: '30 – 120' },
              { key: 'hydraulicPressure', label: 'Hydraulic Pressure (bar)', placeholder: '100 – 250' },
              { key: 'oilLevel',          label: 'Oil Level (%)',            placeholder: '0 – 100' },
              { key: 'tirePresure_FL',    label: 'Tyre Pressure FL (psi)',   placeholder: '60 – 120' },
              { key: 'tirePresure_FR',    label: 'Tyre Pressure FR (psi)',   placeholder: '60 – 120' },
              { key: 'batteryVoltage',    label: 'Battery Voltage (V)',      placeholder: '20 – 28' },
              { key: 'currentDraw',       label: 'Current Draw (A)',         placeholder: '0 – 30' },
            ].map(({ key, label, placeholder }) => (
              <FormField key={key} label={label}>
                <input type="number" step="0.001" value={form[key]} placeholder={placeholder}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
              </FormField>
            ))}
          </div>
          {saveErr && <p style={{ color: '#f87171', fontSize: 13, margin: '0 0 1rem' }}>{saveErr}</p>}
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button type="button" className="btn-ghost" onClick={() => setShowAdd(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Log Reading'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
