import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/layout/Sidebar';
import Topbar  from './components/layout/Topbar';
import Dashboard    from './pages/Dashboard';
import Machines     from './pages/Machines';
import MachineDetail from './pages/MachineDetail';
import Sensors      from './pages/Sensors';
import Alerts       from './pages/Alerts';
import Maintenance  from './pages/Maintenance';
import { getAlertSummary } from './utils/api';

export default function App() {
  const [alertCount, setAlertCount]   = useState(0);
  const [lastUpdated, setLastUpdated] = useState('');
  const [refreshKey, setRefreshKey]   = useState(0);

  async function loadAlertCount() {
    try {
      const res = await getAlertSummary();
      setAlertCount(res.data.data.critical || 0);
      setLastUpdated(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }));
    } catch {}
  }

  useEffect(() => {
    loadAlertCount();
    const timer = setInterval(loadAlertCount, 30000); // refresh every 30s
    return () => clearInterval(timer);
  }, [refreshKey]);

  function handleRefresh() {
    setRefreshKey((k) => k + 1);
    loadAlertCount();
  }

  return (
    <BrowserRouter>
      <div style={{ display: 'flex', minHeight: '100vh', background: '#0f172a' }}>
        <Sidebar alertCount={alertCount} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <Topbar onRefresh={handleRefresh} lastUpdated={lastUpdated} />
          <main style={{ flex: 1, overflowY: 'auto' }}>
            <Routes>
              <Route path="/"               element={<Dashboard />} />
              <Route path="/machines"       element={<Machines />} />
              <Route path="/machines/:id"   element={<MachineDetail />} />
              <Route path="/sensors"        element={<Sensors />} />
              <Route path="/alerts"         element={<Alerts />} />
              <Route path="/maintenance"    element={<Maintenance />} />
              <Route path="*"              element={
                <div style={{ padding: '3rem', textAlign: 'center', color: '#475569' }}>
                  <div style={{ fontSize: 48 }}>404</div>
                  <p>Page not found</p>
                  <a href="/" style={{ color: '#60a5fa' }}>← Back to Dashboard</a>
                </div>
              } />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}
