import React from 'react';

function Gauge({ label, value, unit, min, max, warningAt, criticalAt, decimals = 1 }) {
  const pct = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
  let color = '#34d399';
  if (criticalAt !== undefined && value >= criticalAt) color = '#f87171';
  else if (warningAt !== undefined && value >= warningAt) color = '#fbbf24';

  return (
    <div style={{ background: '#0f172a', borderRadius: 10, padding: '0.75rem', border: '1px solid #1e293b' }}>
      <div style={{ fontSize: 11, color: '#64748b', marginBottom: 6, fontWeight: 500 }}>{label}</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
        <span style={{ fontSize: 20, fontWeight: 700, color }}>{value?.toFixed(decimals) ?? '—'}</span>
        <span style={{ fontSize: 11, color: '#475569' }}>{unit}</span>
      </div>
      <div style={{ height: 4, background: '#1e293b', borderRadius: 999 }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 999, transition: 'width 0.5s ease' }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 3 }}>
        <span style={{ fontSize: 9, color: '#334155' }}>{min}</span>
        <span style={{ fontSize: 9, color: '#334155' }}>{max}</span>
      </div>
    </div>
  );
}

export default function SensorGauges({ reading }) {
  if (!reading) {
    return <div style={{ color: '#475569', fontSize: 13, padding: '1rem' }}>No sensor data available</div>;
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 10 }}>
      <Gauge label="Turbidity Voltage"   value={reading.turbidityVoltage}   unit="V"   min={0} max={5}   criticalAt={1.0} warningAt={2.0} />
      <Gauge label="Hall Output"         value={reading.hallOutput_mT}       unit="mT"  min={0} max={12}  criticalAt={10}  warningAt={7}   />
      <Gauge label="Dielectric Constant" value={reading.dielectricConstant}  unit="εr"  min={2} max={10}  criticalAt={6}   warningAt={4}   />
      <Gauge label="Oil Health Index"    value={reading.oilHealthIndex}      unit="OHI" min={0} max={100} criticalAt={40}  warningAt={70}  decimals={0} />
      <Gauge label="Vibration RMS"       value={reading.vibrationRMS}        unit="g"   min={0} max={6}   criticalAt={4}   warningAt={2.5} />
      <Gauge label="Temperature"         value={reading.temperature}         unit="°C"  min={30} max={120} criticalAt={95}  warningAt={80}  decimals={0} />
      <Gauge label="Hydraulic Pressure"  value={reading.hydraulicPressure}   unit="bar" min={100} max={250} criticalAt={230} warningAt={210} decimals={0} />
      <Gauge label="Oil Level"           value={reading.oilLevel}            unit="%"   min={0} max={100} criticalAt={30}  warningAt={50}  decimals={0} />
      <Gauge label="Tyre Pressure FL"    value={reading.tirePresure_FL}      unit="psi" min={60} max={120} criticalAt={70}  warningAt={80}  decimals={0} />
      <Gauge label="Tyre Pressure FR"    value={reading.tirePresure_FR}      unit="psi" min={60} max={120} criticalAt={70}  warningAt={80}  decimals={0} />
      <Gauge label="Battery Voltage"     value={reading.batteryVoltage}      unit="V"   min={20} max={28}  criticalAt={22}  warningAt={23}  />
      <Gauge label="Current Draw"        value={reading.currentDraw}         unit="A"   min={0} max={30}   criticalAt={25}  warningAt={20}  />
    </div>
  );
}
