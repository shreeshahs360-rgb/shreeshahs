/**
 * Anomaly Detection Engine
 * Implements 4 algorithms:
 *   1. Z-Score (statistical baseline deviation)
 *   2. Isolation Forest (simplified, rule-based approximation)
 *   3. LSTM pattern (sequence deviation via rolling window)
 *   4. One-Class SVM boundary (simplified radius check)
 * Final score = weighted ensemble
 */

const { v4: uuidv4 } = require('uuid');
const store = require('../store');

// Rolling window baselines per user (simulated)
const userBaselines = {};

function getBaseline(userId) {
  if (!userBaselines[userId]) {
    userBaselines[userId] = {
      loginFreq: { mean: 3, std: 1 },
      apiRate:   { mean: 200, std: 80 },
      dataVol:   { mean: 50, std: 20 },
      sessionDur:{ mean: 3.1, std: 1.2 },
      geoSpread: { mean: 1, std: 0.5 },
    };
  }
  return userBaselines[userId];
}

// ── 1. Z-Score detector ──────────────────────────────────────────────────────
function zScoreAnomaly(value, mean, std) {
  if (std === 0) return 0;
  return Math.abs((value - mean) / std);
}

// ── 2. Isolation Forest (rule-based approximation) ───────────────────────────
function isolationForestScore(features) {
  // Normalized [0,1]: counts how many features are outliers
  let outliers = 0;
  const thresholds = { loginFreq: 3, apiRate: 2, dataVol: 3, sessionDur: 2.5, geoSpread: 3 };
  for (const [k, v] of Object.entries(features)) {
    if (v > (thresholds[k] || 2.5)) outliers++;
  }
  return Math.min(outliers / Object.keys(features).length, 1);
}

// ── 3. LSTM sequence anomaly (rolling window deviation) ───────────────────────
function lstmScore(eventHistory) {
  if (!eventHistory || eventHistory.length < 3) return 0;
  const diffs = eventHistory.slice(1).map((v, i) => Math.abs(v - eventHistory[i]));
  const mean = diffs.reduce((a, b) => a + b, 0) / diffs.length;
  const last = diffs[diffs.length - 1];
  return Math.min(last / (mean * 4 + 0.001), 1);
}

// ── 4. One-Class SVM (simplified radius-based boundary) ───────────────────────
function ocsvmScore(features, baseline) {
  let dist = 0;
  for (const [k, val] of Object.entries(features)) {
    const b = baseline[k];
    if (b) dist += Math.pow((val - b.mean) / (b.std + 0.001), 2);
  }
  const radius = Math.sqrt(dist / Object.keys(features).length);
  // Boundary radius = 2.5; outside = anomaly
  return Math.min(Math.max((radius - 2.5) / 2.5, 0), 1);
}

// ── Ensemble ──────────────────────────────────────────────────────────────────
function ensembleScore(scores) {
  const weights = { zscore: 0.10, isolation: 0.35, lstm: 0.30, ocsvm: 0.25 };
  return (
    scores.zscore * weights.zscore +
    scores.isolation * weights.isolation +
    scores.lstm * weights.lstm +
    scores.ocsvm * weights.ocsvm
  );
}

// ── Main detect function ──────────────────────────────────────────────────────
function detectAnomaly(event) {
  const baseline = getBaseline(event.userId);
  const threshold = store.config.thresholds;

  const zScore = zScoreAnomaly(event.value || 0, baseline[event.metric]?.mean || 0, baseline[event.metric]?.std || 1);

  const features = {
    loginFreq:  Math.random() * 5,
    apiRate:    Math.random() * 4,
    dataVol:    Math.random() * 3,
    sessionDur: Math.random() * 3,
    geoSpread:  event.type === 'geo' ? 3.5 : Math.random() * 2,
  };

  const history = Array.from({ length: 10 }, () => Math.random() * 100);
  history.push(event.type === 'data' ? 450 : Math.random() * 100);

  const scores = {
    zscore:    Math.min(zScore / 5, 1),
    isolation: isolationForestScore(features),
    lstm:      lstmScore(history),
    ocsvm:     ocsvmScore(features, baseline),
  };

  const finalScore = ensembleScore(scores);
  const normalizedZ = zScore;

  // Update baselines (exponential moving average)
  if (baseline[event.metric]) {
    const alpha = 0.05;
    baseline[event.metric].mean = (1 - alpha) * baseline[event.metric].mean + alpha * (event.value || 0);
  }

  store.metrics.eventsProcessed++;

  if (finalScore >= threshold.ensemble || normalizedZ >= threshold.critical) {
    store.metrics.anomaliesDetected++;

    const severity =
      finalScore >= 0.9  ? 'critical' :
      finalScore >= 0.75 ? 'high' :
      finalScore >= 0.5  ? 'medium' : 'low';

    const anomaly = {
      id: 'a' + uuidv4().slice(0, 8),
      userId: event.userId,
      type: event.type || 'behavioral',
      severity,
      score: parseFloat(finalScore.toFixed(3)),
      zScore: parseFloat(normalizedZ.toFixed(2)),
      individualScores: scores,
      title: event.title || `Anomaly detected: ${event.type}`,
      detail: event.detail || `Score: ${finalScore.toFixed(3)}, Z: ${normalizedZ.toFixed(2)}`,
      ts: new Date().toISOString(),
      status: 'open',
    };

    store.anomalies.unshift(anomaly);
    if (store.anomalies.length > 500) store.anomalies.pop();

    // Update user risk score
    const user = store.users.find(u => u.id === event.userId);
    if (user) {
      user.riskScore = Math.min(Math.round(user.riskScore * 0.9 + finalScore * 100 * 0.1), 99);
      if (user.riskScore > 80) user.status = 'flagged';
      else if (user.riskScore > 50) user.status = 'warning';
    }

    return anomaly;
  }
  return null;
}

// ── Simulate continuous events ────────────────────────────────────────────────
function startSimulation(io) {
  const eventTypes = [
    { type: 'auth',   weight: 0.3 },
    { type: 'data',   weight: 0.25 },
    { type: 'geo',    weight: 0.2 },
    { type: 'timing', weight: 0.15 },
    { type: 'api',    weight: 0.1 },
  ];
  const titles = {
    auth:   ['Login attempt', 'MFA failure', 'Credential check', 'Session creation', 'Token refresh'],
    data:   ['File download', 'DB query burst', 'Export request', 'Report generation', 'API data fetch'],
    geo:    ['New location login', 'VPN detected', 'Impossible travel', 'New country access', 'Proxy detected'],
    timing: ['Off-hours access', 'Weekend login', 'Late-night session', 'Early morning access', 'Holiday access'],
    api:    ['High rate API call', 'Bulk operation', 'Admin endpoint hit', 'Undocumented endpoint', 'Rate limit approach'],
  };

  setInterval(() => {
    const user = store.users[Math.floor(Math.random() * store.users.length)];
    const evType = eventTypes[Math.floor(Math.random() * eventTypes.length)].type;
    const title  = titles[evType][Math.floor(Math.random() * titles[evType].length)];
    const isAnomaly = Math.random() < 0.18;

    const event = {
      userId: user.id,
      type:   evType,
      metric: 'apiRate',
      value:  isAnomaly ? Math.random() * 900 + 300 : Math.random() * 180,
      title,
      detail: `User: ${user.username} | IP: ${Math.floor(Math.random()*200+10)}.x.x.x`,
    };

    const anomaly = detectAnomaly(event);
    if (anomaly && io) {
      io.emit('anomaly', anomaly);
      io.emit('alert', {
        id: anomaly.id,
        severity: anomaly.severity,
        title: anomaly.title,
        user: user.username,
        score: anomaly.score,
        ts: anomaly.ts,
      });
    }

    // Emit live metrics every tick
    if (io) {
      io.emit('metrics', {
        eventsPerSec: Math.floor(Math.random() * 150 + 280),
        anomaliesDetected: store.metrics.anomaliesDetected,
        eventsProcessed: store.metrics.eventsProcessed,
        latencyMs: Math.floor(Math.random() * 10 + 14),
        cpuPct: Math.floor(Math.random() * 30 + 25),
        memPct: Math.floor(Math.random() * 15 + 55),
        activeSessions: Math.floor(Math.random() * 80 + 1200),
      });
    }
  }, 2500);
}

module.exports = { detectAnomaly, startSimulation };
