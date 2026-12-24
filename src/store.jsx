import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { DOCTORS } from './data';

// V4 store: same { state, update, log, notify } API as before, plus session/mode.
// Modes: 'live' (WebSocket — local/Render/Railway), 'polling' (Vercel serverless,
// /api/changes every ~3s on dashboards/chat, ~10s on public pages), 'offline'
// (no API — localStorage demo fallback, e.g. plain static hosting).
// Server state is role-filtered; update() diffs locally and POSTs /api/mutations.
const KEY = 'dental-prestige-v4';
const SESSION_KEY = 'dp-session';
const GUEST_KEY = 'dp-guest';
const COLLECTIONS = ['appointments', 'enquiries', 'live', 'notifications', 'patientMessages', 'activity'];
const FIELDS = ['hiddenDoctors', 'hiddenServices', 'hiddenReviews', 'announcement', 'availability', 'doctorProfiles', 'profile', 'family'];

const todayPlus = n => { const d = new Date(); d.setDate(d.getDate() + n); while (d.getDay() === 0) d.setDate(d.getDate() + 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
export const seed = () => {
  const availability = {}, doctorProfiles = {};
  DOCTORS.forEach(d => { availability[d.id] = { days: [1, 2, 3, 4, 5, 6], blocked: [] }; doctorProfiles[d.id] = { name: d.name, cred: d.cred, focus: d.focus }; });
  return {
    appointments: [
      { id: 'demo1', ref: 'DP-DEMO01', patient: 'Demo Patient', email: 'demo@example.com', phone: '0300 0000000', service: 'scaling-polishing', doctor: 'shanza-toor', date: todayPlus(0), time: '5:00 PM', mode: 'In-person', status: 'Confirmed', notes: 'Demo appointment', demo: true },
      { id: 'demo2', ref: 'DP-DEMO02', patient: 'Demo Patient', email: 'demo@example.com', phone: '0300 0000000', service: 'teeth-whitening', doctor: 'anns-aftab', date: todayPlus(2), time: '6:30 PM', mode: 'Video', status: 'Requested', notes: 'Demo video consultation', demo: true },
      { id: 'demo3', ref: 'DP-DEMO03', patient: 'Demo Patient', email: 'demo@example.com', phone: '0300 0000000', service: 'implants', doctor: 'zeeshan-tahir', date: todayPlus(-7), time: '4:00 PM', mode: 'In-person', status: 'Completed', notes: 'Demo completed visit', demo: true },
    ],
    enquiries: [{ id: 'enq-demo', name: 'Demo Enquiry', email: 'demo@example.com', phone: '0300 0000000', message: 'Demo: I would like to ask about clear aligners.', at: new Date().toISOString(), read: false, demo: true }],
    live: [{ id: 'lv1', from: 'admin', fromRole: 'admin', fromId: 'admin', thread: 'clinic', patientName: 'Dental Prestige', text: 'Assalam-o-Alaikum, welcome to Dental Prestige. How can we help?', at: new Date().toISOString(), seen: true }],
    hiddenReviews: [], hiddenDoctors: [], hiddenServices: [],
    announcement: { text: '', published: false },
    activity: [{ id: 'a1', text: 'Demo workspace initialised', at: new Date().toISOString() }],
    notifications: [{ id: 'n1', title: 'Welcome to Dental Prestige', body: 'Your demo patient portal is ready. Bookings you make here appear in Appointments.', at: new Date().toISOString(), read: false, audience: 'patient:demo@example.com' }],
    profile: { name: 'Demo Patient', email: 'demo@example.com', phone: '0300 0000000', city: 'Lahore' },
    family: [{ id: 'f1', name: 'Demo Family Member', relation: 'Family', phone: '0300 0000000' }],
    patientMessages: [{ id: 'm1', from: 'Dental Prestige', fromRole: 'admin', thread: 'demo@example.com', audience: 'patient:demo@example.com', text: 'Demo message: please arrive a few minutes before your appointment.', at: new Date().toISOString(), read: false }],
    availability, doctorProfiles,
  };
};
const guestId = () => {
  let g = localStorage.getItem(GUEST_KEY);
  if (!g) { g = 'guest-' + Math.random().toString(36).slice(2, 10); localStorage.setItem(GUEST_KEY, g); }
  return g;
};
const loadSession = () => { try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; } };

const Ctx = createContext(null);
export function StoreProvider({ children }) {
  const [state, setState] = useState(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) return { ...seed(), ...JSON.parse(raw) }; } catch (e) {}
    return seed();
  });
  const [session, setSession] = useState(loadSession);
  const [mode, setMode] = useState('checking'); // checking -> live|polling -> offline; never flash offline first
  const [health, setHealth] = useState(null); // /api/health diagnostics (no secrets)
  const [presence, setPresence] = useState([]);
  const [toast, setToast] = useState(null);
  const stateRef = useRef(state); stateRef.current = state;
  const sessionRef = useRef(session); sessionRef.current = session;
  const modeRef = useRef(mode); modeRef.current = mode;
  const versionRef = useRef(0);
  const queueRef = useRef(null); const timerRef = useRef(null);
  const guest = useRef(guestId()).current;

  const showToast = useCallback(text => {
    setToast({ text, key: Date.now() });
    setTimeout(() => setToast(t => (t && Date.now() - t.key >= 3900 ? null : t)), 4000);
  }, []);

  const applyServerState = useCallback((serverState, version) => {
    if (typeof version === 'number') versionRef.current = version;
    setState(prev => {
      const next = { ...seed(), ...serverState };
      if (sessionRef.current?.role !== 'patient') { next.profile = prev.profile; next.family = prev.family; }
      return next;
    });
  }, []);

  const api = useCallback(async (path, opts = {}) => {
    const res = await fetch(path, { ...opts, headers: { 'content-type': 'application/json',
      ...(sessionRef.current?.token ? { 'x-session': sessionRef.current.token } : {}), ...(opts.headers || {}) } });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(data.error || 'Request failed'), { status: res.status });
    return data;
  }, []);

  const fetchState = useCallback(async () => {
    const data = await api(`/api/state?guest=${encodeURIComponent(guest)}`);
    if (!data || data.ok !== true || !data.state) throw new Error('API unavailable');
    applyServerState(data.state, data.version);
    return data;
  }, [api, applyServerState, guest]);

  useEffect(() => {
    let dead = false, ws = null, pollTimer = null, wsRetry = null;
    const poll = async () => {
      if (dead) return;
      const dash = /^\/(admin|doctor|patient|video)/.test(location.pathname) || window.__dpChatOpen;
      pollTimer = setTimeout(poll, dash ? 3000 : 10000);
      if (document.visibilityState !== 'visible' || modeRef.current === 'live') return;
      try {
        const data = await api(`/api/changes?since=${versionRef.current}&guest=${encodeURIComponent(guest)}`);
        if (dead) return;
        if (modeRef.current === 'offline' || modeRef.current === 'checking') setMode('polling');
        if (data.changed) {
          applyServerState(data.state, data.version);
          if (data.event?.text) showToast(data.event.text);
        } else versionRef.current = data.version;
      } catch { if (!dead && modeRef.current === 'polling') setMode('offline'); }
    };
    const connectWs = () => {
      try {
        const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
        const q = new URLSearchParams({ guest, ...(sessionRef.current?.token ? { token: sessionRef.current.token } : {}) });
        ws = new WebSocket(`${proto}//${location.host}/ws?${q}`);
        ws.onopen = () => { if (!dead) setMode('live'); };
        ws.onmessage = e => {
          if (dead) return;
          try {
            const msg = JSON.parse(e.data);
            if (msg.type === 'state') { applyServerState(msg.state, msg.version); setPresence(msg.presence || []); }
            if (msg.type === 'event' && msg.text) showToast(msg.text);
          } catch {}
        };
        ws.onclose = () => {
          if (dead) return;
          setPresence([]);
          if (modeRef.current === 'live') setMode('polling');
          wsRetry = setTimeout(connectWs, 12000);
        };
        ws.onerror = () => { try { ws.close(); } catch {} };
      } catch { /* polling fallback */ }
    };
    (async () => {
      // Retry with backoff before declaring offline — a cold serverless
      // function or a just-redeployed site must not flash "Server offline".
      for (let attempt = 0; attempt < 3 && !dead; attempt++) {
        try {
          const h = await api('/api/health').catch(() => null);
          if (h && typeof h.ok === 'boolean' && !dead) setHealth(h);
          await fetchState();
          if (dead) return;
          setMode(m => (m === 'live' ? m : 'polling'));
          connectWs();
          poll();
          return;
        } catch {
          if (attempt < 2) await new Promise(r => setTimeout(r, 700 * (attempt + 1) * (attempt + 1)));
        }
      }
      if (!dead) { setMode('offline'); poll(); }
    })();
    return () => { dead = true; clearTimeout(pollTimer); clearTimeout(wsRetry); try { ws?.close(); } catch {} };
  }, [session?.token]);

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }, [state]);

  const flushMutations = useCallback(async () => {
    const batch = queueRef.current; queueRef.current = null;
    if (!batch || modeRef.current === 'offline') return;
    try {
      const data = await api(`/api/mutations?guest=${encodeURIComponent(guest)}`, { method: 'POST', body: JSON.stringify(batch) });
      if (typeof data.version === 'number') versionRef.current = data.version;
    } catch (e) {
      showToast(e.message || 'Could not save — refreshing');
      fetchState().catch(() => setMode('offline'));
    }
  }, [api, fetchState, guest, showToast]);

  const update = useCallback(fn => {
    const prev = stateRef.current;
    const next = structuredClone(prev);
    const r = fn(next);
    const final = r === undefined ? next : r;
    setState(final);
    if (modeRef.current === 'offline' || modeRef.current === 'checking') return;
    const batch = queueRef.current || (queueRef.current = { fields: {} });
    COLLECTIONS.forEach(key => {
      const before = new Map((prev[key] || []).map(x => [x.id, JSON.stringify(x)]));
      (final[key] || []).forEach(item => {
        if (before.get(item.id) !== JSON.stringify(item))
          batch[key] = (batch[key] || []).filter(x => x.id !== item.id).concat(item);
      });
    });
    FIELDS.forEach(key => {
      if (JSON.stringify(prev[key]) !== JSON.stringify(final[key])) batch.fields[key] = final[key];
    });
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(flushMutations, 150);
  }, [flushMutations]);

  const log = useCallback((s, text) => { s.activity.unshift({ id: uid('a'), text, at: new Date().toISOString() }); s.activity = s.activity.slice(0, 80); }, []);
  const notify = useCallback((s, title, body, audience = 'admin') => {
    s.notifications.unshift({ id: uid('n'), title, body, at: new Date().toISOString(), read: false, audience });
  }, []);

  const login = useCallback(async payload => {
    try {
      const data = await api('/api/login', { method: 'POST', body: JSON.stringify(payload) });
      const sess = { token: data.token, ...data.session };
      localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
      setSession(sess);
      return sess;
    } catch (e) {
      if (e.status) throw e;
      if ((payload.role === 'admin' || payload.role === 'doctor') && String(payload.pin) !== '1234')
        throw new Error('Wrong PIN. (Demo PIN is shown on the login page.)');
      const doc = DOCTORS.find(d => d.id === payload.doctorId);
      const sess = { token: 'offline-' + Math.random().toString(36).slice(2), role: payload.role,
        id: payload.role === 'admin' ? 'admin' : payload.role === 'doctor' ? payload.doctorId : (payload.email || payload.phone || '').toLowerCase(),
        name: payload.role === 'admin' ? 'Clinic Admin' : payload.role === 'doctor' ? (doc?.name || 'Doctor') : payload.name,
        email: (payload.email || '').toLowerCase(), phone: payload.phone || '', doctorId: payload.doctorId };
      localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
      setSession(sess);
      return sess;
    }
  }, [api]);

  const logout = useCallback(() => { localStorage.removeItem(SESSION_KEY); setSession(null); setPresence([]); }, []);

  const bookAppointment = useCallback(async appt => {
    if (modeRef.current !== 'offline') {
      try {
        const data = await api('/api/appointments', { method: 'POST', body: JSON.stringify(appt) });
        if (typeof data.version === 'number') versionRef.current = data.version;
        if (!sessionRef.current || sessionRef.current.role === 'patient')
          await login({ role: 'patient', name: appt.patient, email: appt.email, phone: appt.phone }).catch(() => {});
        else fetchState().catch(() => {});
        return data.appointment;
      } catch (e) {
        if (e.status) throw e;
        setMode('offline');
      }
    }
    const local = { ...appt, id: uid('apt'), ref: appt.ref || 'DP-' + Math.random().toString(36).slice(2, 8).toUpperCase(), status: 'Requested' };
    update(s => { s.appointments.unshift(local); log(s, `Booking ${local.ref} requested`);
      notify(s, 'Appointment requested', `${local.date} at ${local.time}. Reference ${local.ref}. Status: Requested.`, 'patient:' + local.email.toLowerCase()); });
    if (!sessionRef.current || sessionRef.current.role === 'patient')
      await login({ role: 'patient', name: appt.patient, email: appt.email, phone: appt.phone }).catch(() => {});
    return local;
  }, [api, fetchState, login, log, notify, update]);

  const resetDemo = useCallback(async () => {
    if (modeRef.current !== 'offline' && sessionRef.current?.role === 'admin') {
      const data = await api('/api/reset', { method: 'POST', body: '{}' });
      versionRef.current = data.version;
      await fetchState();
      showToast('Demo data reset');
    } else {
      localStorage.removeItem(KEY);
      setState(seed());
      showToast('Demo data reset (this browser)');
    }
  }, [api, fetchState, showToast]);

  const thread = session?.role === 'patient' && session.email ? session.email : guest;
  const refreshHealth = useCallback(async () => {
    try { const h = await api('/api/health'); if (typeof h?.ok === 'boolean') { setHealth(h); return h; } return null; } catch { return null; }
  }, [api]);
  return <Ctx.Provider value={{ state, update, log, notify, session, login, logout, mode, health, refreshHealth, presence,
    bookAppointment, resetDemo, showToast, guest, thread }}>
    {children}
    {toast && <div className="globtoast" key={toast.key} role="status">{toast.text}</div>}
  </Ctx.Provider>;
}
export const useStore = () => useContext(Ctx);
export const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const portalHref = (session, role) => session?.role === role ? '/' + role : '/login?next=/' + role;
