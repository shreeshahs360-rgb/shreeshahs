const express = require('express');
const { users, anomalies, sessions, metrics, auditLog, config } = require('../store');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

// GET dashboard summary
router.get('/summary', (req, res) => {
  const uptime = Math.floor((Date.now() - metrics.startTime) / 1000);
  res.json({
    users: {
      total: users.length,
      active: sessions.filter(s => s.active).length,
      flagged: users.filter(u => u.status === 'flagged').length,
      blocked: users.filter(u => u.status === 'blocked').length,
    },
    anomalies: {
      total: anomalies.length,
      critical: anomalies.filter(a => a.severity === 'critical').length,
      open: anomalies.filter(a => a.status === 'open').length,
      last24h: anomalies.filter(a => new Date(a.ts) > new Date(Date.now() - 86400000)).length,
    },
    system: {
      eventsProcessed: metrics.eventsProcessed,
      anomaliesDetected: metrics.anomaliesDetected,
      uptimeSeconds: uptime,
      latencyMs: metrics.latencyMs,
      modelAccuracy: metrics.modelAccuracy,
      falsePositiveRate: metrics.falsePositiveRate,
    },
    topRiskUsers: [...users].sort((a, b) => b.riskScore - a.riskScore).slice(0, 5),
    recentAlerts: anomalies.slice(0, 8).map(a => {
      const u = users.find(x => x.id === a.userId);
      return { ...a, username: u?.username };
    }),
  });
});

// GET system config
router.get('/config', (req, res) => res.json(config));

// PUT update config
router.put('/config', (req, res) => {
  const { thresholds, features, alerts, retention } = req.body;
  if (thresholds) Object.assign(config.thresholds, thresholds);
  if (features)   Object.assign(config.features, features);
  if (alerts)     Object.assign(config.alerts, alerts);
  if (retention)  Object.assign(config.retention, retention);
  auditLog.unshift({ action: 'config_updated', admin: req.admin.username, ts: new Date().toISOString() });
  res.json(config);
});

// GET audit log
router.get('/audit', (req, res) => {
  const { page = 1, limit = 50 } = req.query;
  const start = (parseInt(page) - 1) * parseInt(limit);
  res.json({
    logs: auditLog.slice(start, start + parseInt(limit)),
    total: auditLog.length,
  });
});

// GET model performance stats
router.get('/models', (req, res) => {
  res.json({
    models: [
      { name: 'Isolation Forest', accuracy: 97.2, f1: 0.96, precision: 0.98, recall: 0.94, latencyMs: 22, weight: 0.35 },
      { name: 'LSTM Autoencoder', accuracy: 95.8, f1: 0.94, precision: 0.96, recall: 0.92, latencyMs: 45, weight: 0.30 },
      { name: 'One-Class SVM',    accuracy: 93.6, f1: 0.92, precision: 0.95, recall: 0.89, latencyMs: 18, weight: 0.25 },
      { name: 'Z-Score',          accuracy: 91.4, f1: 0.89, precision: 0.93, recall: 0.86, latencyMs:  2, weight: 0.10 },
    ],
    featureImportance: [
      { name: 'Login frequency',  importance: 0.89 },
      { name: 'Data volume',      importance: 0.84 },
      { name: 'Geo deviation',    importance: 0.85 },
      { name: 'API call rate',    importance: 0.78 },
      { name: 'Session duration', importance: 0.72 },
      { name: 'IP reputation',    importance: 0.77 },
      { name: 'Time-of-day',      importance: 0.68 },
      { name: 'Device change',    importance: 0.61 },
    ],
    ensemble: { threshold: config.thresholds.ensemble, weights: { isolation: 0.35, lstm: 0.30, ocsvm: 0.25, zscore: 0.10 } },
  });
});

module.exports = router;
