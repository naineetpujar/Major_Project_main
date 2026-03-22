# HEMM Predictive Maintenance Dashboard
**IoT-Based Predictive Maintenance System for Heavy Earth Moving Machinery**  
NITK Surathkal — Mining Engineering Final Year Project

---

## Project Structure

```
hemm-dashboard/
├── backend/
│   ├── data/
│   │   ├── db.json          ← JSON database (all data lives here)
│   │   └── dbUtils.js       ← read/write helpers
│   ├── middleware/
│   │   └── errorHandler.js
│   ├── routes/
│   │   ├── machines.js      ← CRUD for fleet machines
│   │   ├── sensors.js       ← sensor readings + turbidity history
│   │   ├── alerts.js        ← alerts CRUD + acknowledge
│   │   ├── maintenance.js   ← maintenance logs CRUD
│   │   └── dashboard.js     ← KPI summary + RUL forecasts
│   ├── server.js            ← Express entry point
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── Sidebar.jsx
│   │   │   │   └── Topbar.jsx
│   │   │   ├── charts/
│   │   │   │   ├── OilQualityChart.jsx  ← Your actual lab data plotted here
│   │   │   │   ├── RulChart.jsx         ← RUL forecast curve
│   │   │   │   ├── FleetHealthChart.jsx
│   │   │   │   └── SensorGauges.jsx     ← 12 sensor gauges
│   │   │   └── ui/
│   │   │       └── index.jsx            ← KpiCard, Modal, Badge, etc.
│   │   ├── hooks/
│   │   │   └── useFetch.js
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx      ← Fleet overview, KPIs, RUL, alerts
│   │   │   ├── Machines.jsx       ← Fleet list, search, filter, add/delete
│   │   │   ├── MachineDetail.jsx  ← Single machine, gauges, edit
│   │   │   ├── Sensors.jsx        ← Oil chart, gauge panel, log reading
│   │   │   ├── Alerts.jsx         ← Full alert management
│   │   │   └── Maintenance.jsx    ← Maintenance log CRUD
│   │   ├── utils/
│   │   │   ├── api.js             ← All API calls (axios)
│   │   │   └── helpers.js         ← formatDate, formatCurrency, etc.
│   │   ├── App.jsx                ← Router + layout
│   │   ├── index.js
│   │   └── index.css              ← Global dark theme styles
│   ├── package.json
│   ├── tailwind.config.js
│   └── postcss.config.js
│
└── README.md
```

---

## Prerequisites

- **Node.js** v18 or higher — https://nodejs.org
- **npm** v9 or higher (comes with Node)

Check: `node --version` and `npm --version`

---

## Step-by-Step Run Instructions

### Step 1 — Clone / download and enter the project

```bash
cd hemm-dashboard
```

### Step 2 — Install backend dependencies

```bash
cd backend
npm install
```

### Step 3 — Start the backend server

```bash
# Still inside /backend
npm run dev        # uses nodemon (auto-restarts on save)
# OR
npm start          # plain node
```

You should see:
```
🚀 HEMM Dashboard API running at http://localhost:5000
   Health check: http://localhost:5000/api/health
```

Test it: open http://localhost:5000/api/health in your browser.

### Step 4 — Install frontend dependencies (new terminal)

```bash
cd frontend
npm install
```

> This installs React, Recharts, Axios, React Router, Tailwind, etc.
> First install takes ~2–3 minutes.

### Step 5 — Start the frontend

```bash
# Inside /frontend
npm start
```

Browser opens automatically at **http://localhost:3000**

The `"proxy": "http://localhost:5000"` in frontend/package.json routes all `/api/*`
calls to the backend automatically — no CORS issues.

---

## What's Included

| Page | Features |
|------|---------|
| **Dashboard** | KPI cards, fleet health bar chart, RUL forecast curve, live alerts feed, IoT system status |
| **Fleet Machines** | Card grid, search, status filter, add machine (modal), delete, health bars |
| **Machine Detail** | All info, 12 sensor gauges, active alerts, RUL chart, edit modal |
| **Sensor Data** | Machine selector, sensor gauges, oil quality chart (your lab calibration data), readings table, log new reading |
| **Alerts** | Filter by type/status, acknowledge, delete, create manual alert |
| **Maintenance** | Cost summary, table with edit/delete, full add/edit modal |

---

## API Endpoints

```
GET    /api/health
GET    /api/dashboard/summary
GET    /api/dashboard/rul

GET    /api/machines                  ?search=&status=&type=
GET    /api/machines/:id
POST   /api/machines
PUT    /api/machines/:id
DELETE /api/machines/:id

GET    /api/sensors/latest
GET    /api/sensors/machine/:machineId
GET    /api/sensors/turbidity-history/:machineId
POST   /api/sensors

GET    /api/alerts                    ?type=&acknowledged=&machineId=
GET    /api/alerts/summary
POST   /api/alerts
PATCH  /api/alerts/:id/acknowledge
DELETE /api/alerts/:id

GET    /api/maintenance               ?search=&type=&machineId=
GET    /api/maintenance/:id
POST   /api/maintenance
PUT    /api/maintenance/:id
DELETE /api/maintenance/:id
```

---

## Adding Your Real Sensor Data

All data lives in `backend/data/db.json`.

To add real ESP32 readings, POST to:
```
POST /api/sensors
Content-Type: application/json

{
  "machineId": "M001",
  "turbidityVoltage": 1.24,
  "hallOutput_mT": 9.8,
  "dielectricConstant": 3.1,
  "oilHealthIndex": 45,
  "vibrationRMS": 3.2,
  "temperature": 88,
  "hydraulicPressure": 160,
  "oilLevel": 68,
  "tirePresure_FL": 85,
  "tirePresure_FR": 82,
  "batteryVoltage": 24.1,
  "currentDraw": 17.4
}
```

The machine's health score and status update automatically.

---

## Tech Stack

- **Frontend**: React 18, React Router v6, Recharts, Axios, Tailwind CSS
- **Backend**: Node.js, Express 4
- **Database**: JSON file (zero setup, easy to swap to MongoDB later)
- **Charts**: Recharts (oil quality, RUL forecast, fleet health bar)
