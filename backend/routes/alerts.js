const express = require('express');
const router = express.Router();
const { readDB, writeDB } = require('../data/dbUtils');

// GET all alerts with filters
router.get('/', (req, res, next) => {
  try {
    const db = readDB();
    let alerts = db.alerts || [];
    const { type, machineId, acknowledged } = req.query;

    if (type) alerts = alerts.filter((a) => a.type === type);
    if (machineId) alerts = alerts.filter((a) => a.machineId === machineId);
    if (acknowledged !== undefined)
      alerts = alerts.filter((a) => a.acknowledged === (acknowledged === 'true'));

    alerts = alerts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    res.json({ success: true, data: alerts, total: alerts.length });
  } catch (err) {
    next(err);
  }
});

// GET alert counts summary
router.get('/summary', (req, res, next) => {
  try {
    const db = readDB();
    const alerts = db.alerts || [];
    const unacked = alerts.filter((a) => !a.acknowledged);
    res.json({
      success: true,
      data: {
        total: alerts.length,
        unacknowledged: unacked.length,
        critical: unacked.filter((a) => a.type === 'critical').length,
        warning: unacked.filter((a) => a.type === 'warning').length,
        info: unacked.filter((a) => a.type === 'info').length,
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST create alert
router.post('/', (req, res, next) => {
  try {
    const db = readDB();
    const { machineId, type, sensor, message, recommendation } = req.body;

    if (!machineId || !type || !message) {
      const err = new Error('machineId, type, and message are required');
      err.status = 400;
      return next(err);
    }

    const machine = db.machines.find((m) => m.id === machineId);
    const newAlert = {
      id: 'A' + Date.now(),
      machineId,
      machineName: machine ? machine.name : 'Unknown',
      type,
      sensor: sensor || 'Manual',
      message,
      recommendation: recommendation || '',
      timestamp: new Date().toISOString(),
      acknowledged: false,
    };

    if (!db.alerts) db.alerts = [];
    db.alerts.unshift(newAlert);
    writeDB(db);
    res.status(201).json({ success: true, data: newAlert });
  } catch (err) {
    next(err);
  }
});

// PATCH acknowledge alert
router.patch('/:id/acknowledge', (req, res, next) => {
  try {
    const db = readDB();
    const index = db.alerts.findIndex((a) => a.id === req.params.id);
    if (index === -1) {
      const err = new Error('Alert not found');
      err.status = 404;
      return next(err);
    }
    db.alerts[index].acknowledged = true;
    db.alerts[index].acknowledgedAt = new Date().toISOString();
    writeDB(db);
    res.json({ success: true, data: db.alerts[index] });
  } catch (err) {
    next(err);
  }
});

// DELETE alert
router.delete('/:id', (req, res, next) => {
  try {
    const db = readDB();
    const index = db.alerts.findIndex((a) => a.id === req.params.id);
    if (index === -1) {
      const err = new Error('Alert not found');
      err.status = 404;
      return next(err);
    }
    db.alerts.splice(index, 1);
    writeDB(db);
    res.json({ success: true, message: 'Alert deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
