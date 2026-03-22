const express = require('express');
const router = express.Router();
const { readDB } = require('../data/dbUtils');

// GET dashboard summary - fleet KPIs
router.get('/summary', (req, res, next) => {
  try {
    const db = readDB();
    const machines = db.machines || [];
    const alerts = db.alerts || [];
    const logs = db.maintenanceLogs || [];

    const unackedAlerts = alerts.filter((a) => !a.acknowledged);
    const avgHealth =
      machines.length > 0
        ? Math.round(machines.reduce((sum, m) => sum + m.healthScore, 0) / machines.length)
        : 0;

    const totalCost = logs.reduce((sum, l) => sum + (l.cost || 0), 0);
    const reactiveCost = logs
      .filter((l) => l.type === 'Reactive')
      .reduce((sum, l) => sum + (l.cost || 0), 0);

    // Predictive downtime hours from RUL
    const rulForecasts = db.rulForecasts || [];
    const predictedDowntimeHours = rulForecasts
      .filter((r) => r.daysRemaining < 30)
      .reduce((sum, r) => sum + Math.max(0, (30 - r.daysRemaining) * 0.5), 0);

    const maintenanceCostReduction =
      totalCost > 0 ? Math.round((1 - reactiveCost / totalCost) * 100) : 28;

    res.json({
      success: true,
      data: {
        totalMachines: machines.length,
        machinesByStatus: {
          normal: machines.filter((m) => m.status === 'normal').length,
          warning: machines.filter((m) => m.status === 'warning').length,
          critical: machines.filter((m) => m.status === 'critical').length,
        },
        fleetHealthScore: avgHealth,
        alerts24h: unackedAlerts.length,
        criticalAlerts: unackedAlerts.filter((a) => a.type === 'critical').length,
        predictedDowntimeHours: Math.round(predictedDowntimeHours),
        maintenanceCostReduction,
        rulForecasts: db.rulForecasts || [],
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET RUL forecasts
router.get('/rul', (req, res, next) => {
  try {
    const db = readDB();
    res.json({ success: true, data: db.rulForecasts || [] });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
