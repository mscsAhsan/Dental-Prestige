// Transport-agnostic API handlers shared by the Vercel functions (api/*.js)
// and the Express server (server/index.js). Each returns { status, json, event }
// where `event` (when present) is broadcast over WebSocket by the Node server;
// on Vercel it is stored as state._event and delivered via /api/changes polling.
import { filterState, sessionFor, login, createBooking, applyMutations, eventFor, seed, err } from './core.js';
import { load, save, usingTurso } from './store.js';

const fail = e => ({ status: e.status || 500, json: { ok: false, error: e.message || 'Server error' } });

export async function handleHealth(clients = null) {
  try {
    const { version } = await load();
    return { status: 200, json: { ok: true, turso: usingTurso(), version, ...(clients === null ? { mode: 'serverless' } : { mode: 'websocket', clients }) } };
  } catch (e) { return fail(e); }
}

export async function handleState({ token, guest }) {
  try {
    const { state, version } = await load();
    return { status: 200, json: { ok: true, version, state: filterState(state, sessionFor(state, token), guest) } };
  } catch (e) { return fail(e); }
}

export async function handleChanges({ token, guest, since }) {
  try {
    const { state, version } = await load();
    if (Number(since) >= version) return { status: 200, json: { ok: true, version, changed: false } };
    const session = sessionFor(state, token);
    return { status: 200, json: { ok: true, version, changed: true,
      state: filterState(state, session, guest), event: eventFor(state._event, session, guest) } };
  } catch (e) { return fail(e); }
}

export async function handleLogin(body) {
  try {
    const { state, version } = await load();
    const { token, session } = login(state, body);
    await save(state, version);
    return { status: 200, json: { ok: true, token, session } };
  } catch (e) { return fail(e); }
}

export async function handleBooking(body) {
  try {
    const { state, version } = await load();
    const { appt, event } = createBooking(state, body);
    state._event = event;
    const v = await save(state, version);
    return { status: 201, json: { ok: true, appointment: appt, version: v }, event, version: v };
  } catch (e) { return fail(e); }
}

export async function handleMutations({ token, guest, body }) {
  try {
    const { state, version } = await load();
    const event = applyMutations(state, sessionFor(state, token), body, guest);
    if (event) state._event = event;
    const v = await save(state, version);
    return { status: 200, json: { ok: true, version: v }, event, version: v };
  } catch (e) { return fail(e); }
}

export async function handleReset({ token }) {
  try {
    const { state, version } = await load();
    const session = sessionFor(state, token);
    if (!session || session.role !== 'admin') throw err(403, 'Only admin can reset demo data.');
    const fresh = seed();
    fresh.sessions = state.sessions; // keep everyone logged in across a reseed
    fresh._event = { kind: 'update', text: 'Demo data was reset by admin', targets: ['all'], actor: 'admin' };
    const v = await save(fresh, version);
    return { status: 200, json: { ok: true, version: v }, event: fresh._event, version: v };
  } catch (e) { return fail(e); }
}
