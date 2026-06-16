const express    = require('express');
const http       = require('http');
const { Server } = require('socket.io');
const cors       = require('cors');
const helmet     = require('helmet');
const rateLimit  = require('express-rate-limit');
const path       = require('path');

const authRoutes      = require('./routes/auth');
const userRoutes      = require('./routes/users');
const anomalyRoutes   = require('./routes/anomalies');
const dashboardRoutes = require('./routes/dashboard');
const { startSimulation } = require('./services/detector');

const app    = express();
const server = http.createServer(app);
const io     = new Server(server, { cors: { origin: '*' } });

// ── Security middleware ──────────────────────────────────────────────────────
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '1mb' }));

app.use('/api/', rateLimit({ windowMs: 60000, max: 300, message: { error: 'Too many requests' } }));

// ── API routes ───────────────────────────────────────────────────────────────
app.use('/api/auth',      authRoutes);
app.use('/api/users',     userRoutes);
app.use('/api/anomalies', anomalyRoutes);
app.use('/api/dashboard', dashboardRoutes);

// ── Health check ─────────────────────────────────────────────────────────────
app.get('/api/health', (_, res) => res.json({ status: 'ok', ts: new Date().toISOString() }));

// ── Serve React build (production) ──────────────────────────────────────────
const buildPath = path.join(__dirname, '../../frontend/build');
app.use(express.static(buildPath));
app.get('*', (_, res) => res.sendFile(path.join(buildPath, 'index.html')));

// ── WebSocket ────────────────────────────────────────────────────────────────
io.on('connection', socket => {
  console.log('Client connected:', socket.id);
  socket.on('disconnect', () => console.log('Client disconnected:', socket.id));
});

// ── Start anomaly simulation ─────────────────────────────────────────────────
startSimulation(io);

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log(`UBADS backend running on http://localhost:${PORT}`));

module.exports = { app, io };
