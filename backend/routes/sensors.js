const express = require('express');
const router = express.Router();
const { readDB, writeDB } = require('../data/dbUtils');

// GET all sensor readings for a machine
router.get('/machine/:machineId', (req, res, next) => {
  try {
    const db = readDB();
    const readings = (db.sensorReadings || [])
      .filter((r) => r.machineId === req.params.machineId)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    res.json({ success: true, data: readings });
  } catch (err) {
    next(err);
  }
});

// GET latest reading per machine (fleet overview)
router.get('/latest', (req, res, next) => {
  try {
    const db = readDB();
    const readings = db.sensorReadings || [];
    const machines = db.machines || [];

    const latest = machines.map((m) => {
      const reading = readings
        .filter((r) => r.machineId === m.id)
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))[0];
      return { machineId: m.id, machineName: m.name, ...reading };
    });

    res.json({ success: true, data: latest });
  } catch (err) {
    next(err);
  }
});

// GET turbidity calibration data (from your actual experiment)
router.get('/turbidity-history/:machineId', (req, res, next) => {
  try {
    const db = readDB();
    const data = (db.turbidityHistory || {})[req.params.machineId] || [];
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// POST add new sensor reading
router.post('/', (req, res, next) => {
  try {
    const db = readDB();
    const { machineId } = req.body;

    if (!machineId) {
      const err = new Error('machineId is required');
      err.status = 400;
      return next(err);
    }

    const machine = db.machines.find((m) => m.id === machineId);
    if (!machine) {
      const err = new Error('Machine not found');
      err.status = 404;
      return next(err);
    }

    const newReading = {
      id: 'SR' + Date.now(),
      machineId,
      timestamp: new Date().toISOString(),
      turbidityVoltage: req.body.turbidityVoltage || 0,
      hallOutput_mT: req.body.hallOutput_mT || 0,
      dielectricConstant: req.body.dielectricConstant || 0,
      oilHealthIndex: req.body.oilHealthIndex || 0,
      vibrationRMS: req.body.vibrationRMS || 0,
      temperature: req.body.temperature || 0,
      hydraulicPressure: req.body.hydraulicPressure || 0,
      oilLevel: req.body.oilLevel || 0,
      tirePresure_FL: req.body.tirePresure_FL || 0,
      tirePresure_FR: req.body.tirePresure_FR || 0,
      batteryVoltage: req.body.batteryVoltage || 0,
      currentDraw: req.body.currentDraw || 0,
    };

    if (!db.sensorReadings) db.sensorReadings = [];
    db.sensorReadings.push(newReading);

    // Auto-update machine health score from OHI
    const machineIndex = db.machines.findIndex((m) => m.id === machineId);
    if (machineIndex !== -1) {
      db.machines[machineIndex].healthScore = newReading.oilHealthIndex;
      if (newReading.oilHealthIndex < 40) db.machines[machineIndex].status = 'critical';
      else if (newReading.oilHealthIndex < 70) db.machines[machineIndex].status = 'warning';
      else db.machines[machineIndex].status = 'normal';
    }

    writeDB(db);
    res.status(201).json({ success: true, data: newReading });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
