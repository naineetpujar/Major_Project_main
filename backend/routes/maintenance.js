const express = require('express');
const router = express.Router();
const { readDB, writeDB } = require('../data/dbUtils');

// GET all maintenance logs
router.get('/', (req, res, next) => {
  try {
    const db = readDB();
    let logs = db.maintenanceLogs || [];
    const { machineId, type, search } = req.query;

    if (machineId) logs = logs.filter((l) => l.machineId === machineId);
    if (type) logs = logs.filter((l) => l.type === type);
    if (search) {
      const q = search.toLowerCase();
      logs = logs.filter(
        (l) =>
          l.machineName.toLowerCase().includes(q) ||
          l.description.toLowerCase().includes(q) ||
          l.technician.toLowerCase().includes(q)
      );
    }

    logs = logs.sort((a, b) => new Date(b.date) - new Date(a.date));
    res.json({ success: true, data: logs, total: logs.length });
  } catch (err) {
    next(err);
  }
});

// GET single log
router.get('/:id', (req, res, next) => {
  try {
    const db = readDB();
    const log = db.maintenanceLogs.find((l) => l.id === req.params.id);
    if (!log) {
      const err = new Error('Log not found');
      err.status = 404;
      return next(err);
    }
    res.json({ success: true, data: log });
  } catch (err) {
    next(err);
  }
});

// POST create log
router.post('/', (req, res, next) => {
  try {
    const db = readDB();
    const { machineId, date, type, description, technician, cost, partsReplaced, nextDue } =
      req.body;

    if (!machineId || !date || !description) {
      const err = new Error('machineId, date, and description are required');
      err.status = 400;
      return next(err);
    }

    const machine = db.machines.find((m) => m.id === machineId);
    if (!machine) {
      const err = new Error('Machine not found');
      err.status = 404;
      return next(err);
    }

    const newLog = {
      id: 'ML' + Date.now(),
      machineId,
      machineName: machine.name,
      date,
      type: type || 'Preventive',
      description,
      technician: technician || 'Unknown',
      cost: cost || 0,
      partsReplaced: partsReplaced || [],
      nextDue: nextDue || '',
      createdAt: new Date().toISOString(),
    };

    if (!db.maintenanceLogs) db.maintenanceLogs = [];
    db.maintenanceLogs.push(newLog);

    // Update machine's lastMaintenance and nextMaintenance
    const mIdx = db.machines.findIndex((m) => m.id === machineId);
    if (mIdx !== -1) {
      db.machines[mIdx].lastMaintenance = date;
      if (nextDue) db.machines[mIdx].nextMaintenance = nextDue;
    }

    writeDB(db);
    res.status(201).json({ success: true, data: newLog });
  } catch (err) {
    next(err);
  }
});

// PUT update log
router.put('/:id', (req, res, next) => {
  try {
    const db = readDB();
    const index = db.maintenanceLogs.findIndex((l) => l.id === req.params.id);
    if (index === -1) {
      const err = new Error('Log not found');
      err.status = 404;
      return next(err);
    }
    db.maintenanceLogs[index] = { ...db.maintenanceLogs[index], ...req.body, id: req.params.id };
    writeDB(db);
    res.json({ success: true, data: db.maintenanceLogs[index] });
  } catch (err) {
    next(err);
  }
});

// DELETE log
router.delete('/:id', (req, res, next) => {
  try {
    const db = readDB();
    const index = db.maintenanceLogs.findIndex((l) => l.id === req.params.id);
    if (index === -1) {
      const err = new Error('Log not found');
      err.status = 404;
      return next(err);
    }
    db.maintenanceLogs.splice(index, 1);
    writeDB(db);
    res.json({ success: true, message: 'Log deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
