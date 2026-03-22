const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { readDB, writeDB } = require('../data/dbUtils');

// GET all machines with optional search/filter
router.get('/', (req, res, next) => {
  try {
    const db = readDB();
    let machines = db.machines || [];
    const { search, status, type } = req.query;

    if (search) {
      const q = search.toLowerCase();
      machines = machines.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.type.toLowerCase().includes(q) ||
          m.location.toLowerCase().includes(q) ||
          m.operator.toLowerCase().includes(q)
      );
    }
    if (status) machines = machines.filter((m) => m.status === status);
    if (type) machines = machines.filter((m) => m.type === type);

    res.json({ success: true, data: machines, total: machines.length });
  } catch (err) {
    next(err);
  }
});

// GET single machine
router.get('/:id', (req, res, next) => {
  try {
    const db = readDB();
    const machine = db.machines.find((m) => m.id === req.params.id);
    if (!machine) {
      const err = new Error('Machine not found');
      err.status = 404;
      return next(err);
    }

    // Attach latest sensor reading
    const latestReading = (db.sensorReadings || [])
      .filter((r) => r.machineId === req.params.id)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))[0] || null;

    // Attach RUL forecast
    const rul = (db.rulForecasts || []).find((r) => r.machineId === req.params.id) || null;

    // Attach active alerts
    const alerts = (db.alerts || []).filter(
      (a) => a.machineId === req.params.id && !a.acknowledged
    );

    res.json({ success: true, data: { ...machine, latestReading, rul, alerts } });
  } catch (err) {
    next(err);
  }
});

// POST create machine
router.post('/', (req, res, next) => {
  try {
    const db = readDB();
    const { name, type, model, location, operator, status, healthScore } = req.body;

    if (!name || !type || !location) {
      const err = new Error('name, type, and location are required');
      err.status = 400;
      return next(err);
    }

    const newMachine = {
      id: 'M' + String(Date.now()).slice(-6),
      name,
      type,
      model: model || '',
      location,
      status: status || 'normal',
      healthScore: healthScore || 100,
      hoursRun: 0,
      lastMaintenance: new Date().toISOString().split('T')[0],
      nextMaintenance: '',
      operator: operator || 'Unassigned',
      createdAt: new Date().toISOString(),
    };

    db.machines.push(newMachine);
    writeDB(db);
    res.status(201).json({ success: true, data: newMachine });
  } catch (err) {
    next(err);
  }
});

// PUT update machine
router.put('/:id', (req, res, next) => {
  try {
    const db = readDB();
    const index = db.machines.findIndex((m) => m.id === req.params.id);
    if (index === -1) {
      const err = new Error('Machine not found');
      err.status = 404;
      return next(err);
    }

    const updated = {
      ...db.machines[index],
      ...req.body,
      id: req.params.id, // prevent id change
    };
    db.machines[index] = updated;
    writeDB(db);
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

// DELETE machine
router.delete('/:id', (req, res, next) => {
  try {
    const db = readDB();
    const index = db.machines.findIndex((m) => m.id === req.params.id);
    if (index === -1) {
      const err = new Error('Machine not found');
      err.status = 404;
      return next(err);
    }

    db.machines.splice(index, 1);
    writeDB(db);
    res.json({ success: true, message: 'Machine deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
