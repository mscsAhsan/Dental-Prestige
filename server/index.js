// Node server for local dev / Render / Railway / VPS: Express API + WebSocket
// real-time + serves the built frontend (dist/) on one port.
// On Vercel this file is not used — api/*.js serverless functions + polling
// provide the same API (see README). Binds 0.0.0.0:$PORT for hosting platforms.
import express from 'express';
import { WebSocketServer } from 'ws';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { filterState, sessionFor, eventFor } from './core.js';
import { load } from './store.js';
import { handleHealth, handleState, handleChanges, handleLogin, handleBooking, handleMutations, handleReset } from './handlers.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = process.env.PORT || 8787;
const app = express();
app.use(express.json({ limit: '1mb' }));

const clients = new Set();
const presence = () => {
  const seen = new Map();
  clients.forEach(c => { if (c.session) seen.set(c.session.role + ':' + c.session.id,
    { role: c.session.role, id: c.session.id, name: c.session.name }); });
  return [...seen.values()];
};
async function broadcast(event) {
  if (!clients.size) return;
  const { state, version } = await load();
  const pres = presence();
  clients.forEach(c => {
    if (c.ws.readyState !== 1) return;
    const session = sessionFor(state, c.token);
    c.session = session;
    c.ws.send(JSON.stringify({ type: 'state', version, state: filterState(state, session, c.guest), presence: pres }));
    const ev = eventFor(event, session, c.guest);
    if (ev) c.ws.send(JSON.stringify({ type: 'event', ...ev }));
  });
}
const tokenOf = req => req.headers['x-session'] || req.query.token || '';
const send = (res, r) => { res.status(r.status).json(r.json); if (r.event) broadcast(r.event).catch(() => {}); };

app.get('/api/health', async (req, res) => send(res, await handleHealth(clients.size)));
app.get('/api/state', async (req, res) => send(res, await handleState({ token: tokenOf(req), guest: req.query.guest || '' })));
app.get('/api/changes', async (req, res) => send(res, await handleChanges({ token: tokenOf(req), guest: req.query.guest || '', since: req.query.since })));
app.post('/api/login', async (req, res) => send(res, await handleLogin(req.body || {})));
app.post('/api/appointments', async (req, res) => send(res, await handleBooking(req.body || {})));
app.post('/api/mutations', async (req, res) => send(res, await handleMutations({ token: tokenOf(req), guest: req.query.guest || req.body?.guest || '', body: req.body || {} })));
app.post('/api/reset', async (req, res) => send(res, await handleReset({ token: tokenOf(req) })));
app.use('/api', (req, res) => res.status(404).json({ ok: false, error: 'Unknown API route' }));

const dist = path.join(root, 'dist');
if (fs.existsSync(path.join(dist, 'index.html'))) {
  app.use(express.static(dist));
  app.use((req, res) => res.sendFile(path.join(dist, 'index.html'))); // SPA fallback (Express 5 safe)
}

const server = http.createServer(app);
const wss = new WebSocketServer({ noServer: true });
server.on('upgrade', (req, socket, head) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname !== '/ws') { socket.destroy(); return; }
  wss.handleUpgrade(req, socket, head, ws => wss.emit('connection', ws, url));
});
wss.on('connection', async (ws, url) => {
  const client = { ws, token: url.searchParams.get('token') || '', guest: url.searchParams.get('guest') || '', session: null };
  clients.add(client);
  try {
    const { state, version } = await load();
    client.session = sessionFor(state, client.token);
    ws.send(JSON.stringify({ type: 'state', version, state: filterState(state, client.session, client.guest), presence: presence() }));
  } catch { /* client will retry / poll */ }
  broadcast(null).catch(() => {}); // presence update for everyone
  ws.on('close', () => { clients.delete(client); broadcast(null).catch(() => {}); });
  ws.on('error', () => { clients.delete(client); });
});

server.listen(PORT, '0.0.0.0', () =>
  console.log(`Dental Prestige server on http://0.0.0.0:${PORT} (API + WebSocket${fs.existsSync(dist) ? ' + dist/' : ''})`));
