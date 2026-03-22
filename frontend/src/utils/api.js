import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg = err.response?.data?.error || err.message || 'Network error';
    return Promise.reject(new Error(msg));
  }
);

// Dashboard
export const getDashboardSummary = () => api.get('/dashboard/summary');
export const getRulForecasts = () => api.get('/dashboard/rul');

// Machines
export const getMachines = (params) => api.get('/machines', { params });
export const getMachine = (id) => api.get(`/machines/${id}`);
export const createMachine = (data) => api.post('/machines', data);
export const updateMachine = (id, data) => api.put(`/machines/${id}`, data);
export const deleteMachine = (id) => api.delete(`/machines/${id}`);

// Sensors
export const getLatestReadings = () => api.get('/sensors/latest');
export const getMachineReadings = (machineId) => api.get(`/sensors/machine/${machineId}`);
export const getTurbidityHistory = (machineId) => api.get(`/sensors/turbidity-history/${machineId}`);
export const createSensorReading = (data) => api.post('/sensors', data);

// Alerts
export const getAlerts = (params) => api.get('/alerts', { params });
export const getAlertSummary = () => api.get('/alerts/summary');
export const createAlert = (data) => api.post('/alerts', data);
export const acknowledgeAlert = (id) => api.patch(`/alerts/${id}/acknowledge`);
export const deleteAlert = (id) => api.delete(`/alerts/${id}`);

// Maintenance
export const getMaintenanceLogs = (params) => api.get('/maintenance', { params });
export const getMaintenanceLog = (id) => api.get(`/maintenance/${id}`);
export const createMaintenanceLog = (data) => api.post('/maintenance', data);
export const updateMaintenanceLog = (id, data) => api.put(`/maintenance/${id}`, data);
export const deleteMaintenanceLog = (id) => api.delete(`/maintenance/${id}`);

export default api;
