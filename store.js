// In-memory data store - replaces a real DB for self-contained demo
const { v4: uuidv4 } = require('uuid');

// ─── SEED USERS ───────────────────────────────────────────────────────────────
const users = [
  { id: 'u001', username: 'alice.chen',   email: 'alice.chen@acme.com',   role: 'finance',     dept: 'Finance',     riskScore: 94, status: 'flagged',  createdAt: '2024-01-10' },
  { id: 'u002', username: 'r.petrov',     email: 'r.petrov@remote.ru',    role: 'it',          dept: 'IT',          riskScore: 87, status: 'flagged',  createdAt: '2024-02-14' },
  { id: 'u003', username: 'frank.lee',    email: 'frank.lee@acme.com',    role: 'sales',       dept: 'Sales',       riskScore: 72, status: 'warning',  createdAt: '2023-11-05' },
  { id: 'u004', username: 'guest_4482',   email: 'guest@tmp.io',          role: 'external',    dept: 'External',    riskScore: 68, status: 'warning',  createdAt: '2025-05-12' },
  { id: 'u005', username: 'carol.wu',     email: 'carol.wu@acme.com',     role: 'engineering', dept: 'Engineering', riskScore: 45, status: 'normal',   createdAt: '2023-08-22' },
  { id: 'u006', username: 'henry.scott',  email: 'h.scott@acme.com',      role: 'hr',          dept: 'HR',          riskScore: 23, status: 'normal',   createdAt: '2023-06-01' },
  { id: 'u007', username: 'maya.ops',     email: 'maya.ops@acme.com',     role: 'ops',         dept: 'Operations',  riskScore: 18, status: 'normal',   createdAt: '2023-07-15' },
  { id: 'u008', username: 'liam.dev',     email: 'liam.dev@acme.com',     role: 'engineering', dept: 'Engineering', riskScore: 11, status: 'normal',   createdAt: '2022-12-01' },
  { id: 'u009', username: 'bot_swarm_229',email: 'bot@unknown.io',        role: 'external',    dept: 'Unknown',     riskScore: 99, status: 'blocked',  createdAt: '2025-05-13' },
  { id: 'u010', username: 'nick.audit',   email: 'nick.audit@acme.com',   role: 'audit',       dept: 'Audit',       riskScore: 15, status: 'normal',   createdAt: '2023-03-18' },
];

// ─── SEED ANOMALIES ───────────────────────────────────────────────────────────
const anomalies = [
  { id: 'a001', userId: 'u009', type: 'auth',   severity: 'critical', score: 0.97, title: 'Credential stuffing – 847 attempts/min',          detail: 'Multiple IPs in 12 countries',            ts: new Date(Date.now()-300000).toISOString(),  status: 'open' },
  { id: 'a002', userId: 'u001', type: 'geo',    severity: 'critical', score: 0.94, title: 'Impossible travel: NYC → Shanghai in 40 min',     detail: 'Distance 11,900 km; Δt = 40 min',         ts: new Date(Date.now()-600000).toISOString(),  status: 'open' },
  { id: 'a003', userId: 'u002', type: 'data',   severity: 'critical', score: 0.91, title: 'Bulk export: 2.3 GB customer PII in 6 min',       detail: 'Normal baseline < 50 MB/session',         ts: new Date(Date.now()-900000).toISOString(),  status: 'open' },
  { id: 'a004', userId: 'u004', type: 'auth',   severity: 'high',     score: 0.78, title: 'Login from Tor exit node',                        detail: 'Node: 185.220.101.58',                    ts: new Date(Date.now()-1800000).toISOString(), status: 'open' },
  { id: 'a005', userId: 'u003', type: 'timing', severity: 'high',     score: 0.74, title: 'Access at 3:47 AM – outside normal window',       detail: 'Usual hours: 08:00–19:00',                ts: new Date(Date.now()-3600000).toISOString(), status: 'investigating' },
  { id: 'a006', userId: 'u005', type: 'data',   severity: 'high',     score: 0.69, title: 'High-frequency DB reads: 12 k queries/min',       detail: 'Normal: < 200 queries/min',               ts: new Date(Date.now()-5400000).toISOString(), status: 'investigating' },
  { id: 'a007', userId: 'u006', type: 'auth',   severity: 'medium',   score: 0.65, title: '5 failed MFA attempts',                           detail: 'Source: mobile app',                      ts: new Date(Date.now()-7200000).toISOString(), status: 'resolved' },
  { id: 'a008', userId: 'u007', type: 'geo',    severity: 'medium',   score: 0.61, title: 'New country login: VPN Romania',                  detail: 'No prior Romania access on record',       ts: new Date(Date.now()-9000000).toISOString(), status: 'resolved' },
  { id: 'a009', userId: 'u008', type: 'timing', severity: 'low',      score: 0.44, title: 'Session duration 14.2 h – above 99th percentile', detail: 'Mean session: 3.1 h',                     ts: new Date(Date.now()-10800000).toISOString(),status: 'resolved' },
  { id: 'a010', userId: 'u010', type: 'auth',   severity: 'low',      score: 0.35, title: 'New device registered',                           detail: 'Chrome / Win11 · Chicago IL',             ts: new Date(Date.now()-12600000).toISOString(),status: 'resolved' },
];

// ─── SEED SESSIONS ────────────────────────────────────────────────────────────
const sessions = users.map(u => ({
  id: uuidv4(),
  userId: u.id,
  ip: `${Math.floor(Math.random()*200+10)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}`,
  userAgent: 'Mozilla/5.0',
  loginTime: new Date(Date.now() - Math.random()*3600000*8).toISOString(),
  lastActivity: new Date(Date.now() - Math.random()*600000).toISOString(),
  location: ['New York US','London UK','Shanghai CN','Moscow RU','Mumbai IN','Chicago US'][Math.floor(Math.random()*6)],
  active: Math.random() > 0.4,
}));

// ─── AUDIT LOG ────────────────────────────────────────────────────────────────
const auditLog = [];

// ─── ADMIN ACCOUNT ────────────────────────────────────────────────────────────
// password: admin123
const admins = [
  { id: 'admin1', username: 'admin', passwordHash: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', role: 'superadmin' },
];

// ─── SYSTEM CONFIG ────────────────────────────────────────────────────────────
const config = {
  thresholds: { critical: 3.0, warning: 2.0, ensemble: 0.75 },
  features: {
    loginFrequency: true, geoAnomaly: true, timeProfiling: true,
    dataVolume: true, deviceFingerprint: true, apiRate: false, peerGroup: false,
  },
  alerts: { email: true, slack: true, pagerduty: false, siem: true, sms: false },
  retention: { days: 90, encryption: true, piiAnonymize: true, gdpr: true },
};

// ─── RUNTIME METRICS ─────────────────────────────────────────────────────────
const metrics = {
  eventsProcessed: 0,
  anomaliesDetected: 0,
  startTime: Date.now(),
  latencyMs: 18,
  modelAccuracy: 94,
  falsePositiveRate: 3,
};

module.exports = { users, anomalies, sessions, auditLog, admins, config, metrics };
