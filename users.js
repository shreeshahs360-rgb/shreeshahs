const express = require('express');
const { users, anomalies, sessions, auditLog } = require('../store');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

// GET all users with filters
router.get('/', (req, res) => {
  const { risk, search, status, page = 1, limit = 50 } = req.query;
  let result = [...users];

  if (search) {
    const q = search.toLowerCase();
    result = result.filter(u => u.username.includes(q) || u.email.includes(q) || u.dept.toLowerCase().includes(q));
  }
  if (status) result = result.filter(u => u.status === status);
  if (risk === 'critical') result = result.filter(u => u.riskScore >= 80);
  else if (risk === 'high')  result = result.filter(u => u.riskScore >= 60 && u.riskScore < 80);
  else if (risk === 'medium')result = result.filter(u => u.riskScore >= 30 && u.riskScore < 60);
  else if (risk === 'low')   result = result.filter(u => u.riskScore < 30);

  result.sort((a, b) => b.riskScore - a.riskScore);

  const total = result.length;
  const start = (parseInt(page) - 1) * parseInt(limit);
  const paginated = result.slice(start, start + parseInt(limit));

  res.json({ users: paginated, total, page: parseInt(page), limit: parseInt(limit) });
});

// GET single user with full profile
router.get('/:id', (req, res) => {
  const user = users.find(u => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const userAnomalies = anomalies.filter(a => a.userId === user.id);
  const userSessions  = sessions.filter(s => s.userId === user.id);

  res.json({
    ...user,
    anomalies: userAnomalies,
    sessions: userSessions,
    anomalyCount: userAnomalies.length,
    baseline: {
      loginFreq:   { mean: 3.2, std: 1.1, current: 3.2 + (user.riskScore / 20) },
      apiRate:     { mean: 180, std: 70,   current: 180 + user.riskScore * 4 },
      dataVol:     { mean: 45,  std: 18,   current: 45 + user.riskScore * 2 },
      sessionDur:  { mean: 3.0, std: 1.0,  current: 3.0 + (user.riskScore / 50) },
      geoSpread:   { mean: 1.2, std: 0.4,  current: user.riskScore > 70 ? 4.5 : 1.4 },
    },
  });
});

// PATCH update user status
router.patch('/:id/status', (req, res) => {
  const user = users.find(u => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const { status } = req.body;
  if (!['normal','warning','flagged','blocked'].includes(status))
    return res.status(400).json({ error: 'Invalid status' });

  user.status = status;
  auditLog.unshift({ action: `user_status_changed`, userId: user.id, username: user.username, newStatus: status, admin: req.admin.username, ts: new Date().toISOString() });
  res.json(user);
});

// DELETE / block user
router.post('/:id/block', (req, res) => {
  const user = users.find(u => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  user.status = 'blocked';
  auditLog.unshift({ action: 'user_blocked', userId: user.id, username: user.username, admin: req.admin.username, ts: new Date().toISOString() });
  res.json({ message: `User ${user.username} blocked`, user });
});

module.exports = router;
