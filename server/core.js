// Shared business logic for Dental Prestige V4.
// Used by BOTH the Node/Express+WebSocket server (server/index.js, Render/Railway/local)
// and the Vercel serverless functions (api/*.js, primary target with Turso).
// Pure functions over a plain `state` object — persistence lives in server/store.js,
// so swapping the JSON file for Turso (or a future DB) touches only that module.
import crypto from 'node:crypto';

export const DOCTORS = [
  { id: 'minam-qureshi', name: 'Dr. Muhammad Minam Qureshi', cred: 'Assistant Professor, RLMC, Lahore', focus: 'General & restorative dentistry' },
  { id: 'zeeshan-tahir', name: 'Dr. Zeeshan Tahir', cred: 'BDS, MCPS, C-IMP, Certified Implantologist', focus: 'Dental implants' },
  { id: 'hamza-shahid', name: 'Dr Hamza Shahid', cred: 'Managing Director, C-Implant, BDS, RDS', focus: 'Implants & clinic leadership' },
  { id: 'anns-aftab', name: 'Dr. Muhammad Anns Aftab', cred: 'BDS, RDS, C-Implants, C-Orthodontics, PDAGD', focus: 'Implants & orthodontics' },
  { id: 'isham-jawaid', name: 'Dr. Isham Jawaid', cred: 'BDS, MOrth RCSEd, Orthodontist', focus: 'Orthodontics' },
  { id: 'abdullah-wasti', name: 'Dr Abdullah Wasti', cred: 'BDS, RDS, C-Implant', focus: 'Implants & general dentistry' },
  { id: 'zunera-wajid', name: 'Dr Zunera Wajid', cred: 'BDS, RDS', focus: 'General dentistry' },
  { id: 'shanza-toor', name: 'Dr Shanza Mustansar Toor', cred: 'BDS, RDS', focus: 'General & cosmetic dentistry' },
];
export const SERVICES = ['scaling-polishing','teeth-whitening','implants','clear-aligners','fillings','pit-fissure-sealants','simple-extractions','surgical-extractions','root-canal-treatments','crowns-and-bridge','dentures','veneers','metal-braces'];
export const SLOTS = ['2:00 PM','2:30 PM','3:00 PM','3:30 PM','4:00 PM','4:30 PM','5:00 PM','5:30 PM','6:00 PM','6:30 PM','7:00 PM','7:30 PM','8:00 PM','8:30 PM'];
export const DEMO_PIN = '1234'; // demo light-gate only — see README limitations
const ACTIVE = ['Requested', 'Confirmed'];
export const uid = p => p + Date.now().toString(36) + crypto.randomBytes(3).toString('hex');
const now = () => new Date().toISOString();
const lc = s => String(s || '').trim().toLowerCase();
const digits = s => String(s || '').replace(/\D/g, '');
export const docName = id => id === 'first-available' ? 'First Available Dentist' : (DOCTORS.find(d => d.id === id)?.name || id);
const isoDay = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const todayPlus = n => { const d = new Date(); d.setDate(d.getDate() + n); while (d.getDay() === 0) d.setDate(d.getDate() + 1); return isoDay(d); };
export const err = (status, message) => Object.assign(new Error(message), { status });

export function seed() {
  const availability = {}; const doctorProfiles = {};
  DOCTORS.forEach(d => { availability[d.id] = { days: [1, 2, 3, 4, 5, 6], blocked: [] }; doctorProfiles[d.id] = { name: d.name, cred: d.cred, focus: d.focus }; });
  return {
    appointments: [
      { id: 'demo1', ref: 'DP-DEMO01', patient: 'Demo Patient', email: 'demo@example.com', phone: '0300 0000000', service: 'scaling-polishing', doctor: 'shanza-toor', date: todayPlus(0), time: '5:00 PM', mode: 'In-person', status: 'Confirmed', notes: 'Demo appointment', demo: true },
      { id: 'demo2', ref: 'DP-DEMO02', patient: 'Demo Patient', email: 'demo@example.com', phone: '0300 0000000', service: 'teeth-whitening', doctor: 'anns-aftab', date: todayPlus(2), time: '6:30 PM', mode: 'Video', status: 'Requested', notes: 'Demo video consultation', demo: true },
      { id: 'demo3', ref: 'DP-DEMO03', patient: 'Demo Patient', email: 'demo@example.com', phone: '0300 0000000', service: 'implants', doctor: 'zeeshan-tahir', date: todayPlus(-7), time: '4:00 PM', mode: 'In-person', status: 'Completed', notes: 'Demo completed visit', demo: true },
      { id: 'demo4', ref: 'DP-DEMO04', patient: 'Demo Patient Two', email: 'demo2@example.com', phone: '0300 0000001', service: 'clear-aligners', doctor: 'isham-jawaid', date: todayPlus(0), time: '3:30 PM', mode: 'In-person', status: 'Requested', notes: 'Demo appointment', demo: true },
      { id: 'demo5', ref: 'DP-DEMO05', patient: 'Demo Patient Three', email: 'demo3@example.com', phone: '0300 0000002', service: 'root-canal-treatments', doctor: 'minam-qureshi', date: todayPlus(1), time: '7:00 PM', mode: 'In-person', status: 'Confirmed', notes: 'Demo appointment', demo: true },
    ],
    enquiries: [{ id: 'enq-demo', name: 'Demo Enquiry', email: 'demo@example.com', phone: '0300 0000000', message: 'Demo: I would like to ask about clear aligners.', at: now(), read: false, demo: true }],
    live: [{ id: 'lv1', from: 'admin', fromRole: 'admin', fromId: 'admin', thread: 'clinic', patientName: 'Dental Prestige', text: 'Assalam-o-Alaikum, welcome to Dental Prestige. How can we help?', at: now(), seen: true }],
    hiddenReviews: [], hiddenDoctors: [], hiddenServices: [],
    announcement: { text: '', published: false },
    activity: [{ id: 'a1', text: 'Demo workspace initialised (sample data, labelled demo)', at: now() }],
    notifications: [{ id: 'n1', title: 'Welcome to Dental Prestige', body: 'Your demo patient portal is ready. Bookings you make here appear in Appointments.', at: now(), read: false, audience: 'patient:demo@example.com' }],
    profile: { name: 'Demo Patient', email: 'demo@example.com', phone: '0300 0000000', city: 'Lahore' },
    family: [{ id: 'f1', name: 'Demo Family Member', relation: 'Family', phone: '0300 0000000' }],
    profiles: {}, families: {},
    patientMessages: [{ id: 'm1', from: 'Dental Prestige', fromRole: 'admin', thread: 'demo@example.com', audience: 'patient:demo@example.com', text: 'Demo message: please arrive a few minutes before your appointment.', at: now(), read: false }],
    availability, doctorProfiles,
    sessions: {}, _event: null,
  };
}

// Fill in any missing keys (older saved state / partial seed) so handlers never crash.
export function normalize(state) {
  const s = { ...seed(), ...(state || {}) };
  DOCTORS.forEach(d => {
    s.availability[d.id] = s.availability[d.id] || { days: [1, 2, 3, 4, 5, 6], blocked: [] };
    s.doctorProfiles[d.id] = s.doctorProfiles[d.id] || { name: d.name, cred: d.cred, focus: d.focus };
  });
  return s;
}

export function sessionFor(state, token) {
  if (!token) return null;
  return state.sessions[token] || null;
}

export function login(state, body = {}) {
  const { role, doctorId, pin, name, email, phone } = body;
  let session;
  if (role === 'admin') {
    if (String(pin) !== DEMO_PIN) throw err(401, 'Wrong admin PIN. (Demo PIN is shown on the login page.)');
    session = { role, id: 'admin', name: 'Clinic Admin' };
  } else if (role === 'doctor') {
    const doc = DOCTORS.find(d => d.id === doctorId);
    if (!doc) throw err(400, 'Please choose your dentist profile.');
    if (String(pin) !== DEMO_PIN) throw err(401, 'Wrong doctor PIN. (Demo PIN is shown on the login page.)');
    session = { role, id: doc.id, doctorId: doc.id, name: state.doctorProfiles[doc.id]?.name || doc.name };
  } else if (role === 'patient') {
    if (!String(name || '').trim() || !(lc(email) || digits(phone).length >= 10))
      throw err(400, 'Please add your name and an email or phone number.');
    session = { role, id: lc(email) || digits(phone), name: String(name).trim(), email: lc(email), phone: String(phone || '').trim() };
  } else throw err(400, 'Unknown role.');
  session.createdAt = now();
  const token = crypto.randomBytes(24).toString('hex');
  state.sessions[token] = session;
  return { token, session };
}

const patientMatch = (a, session) =>
  (session.email && lc(a.email) === session.email) ||
  (session.phone && digits(a.phone) && digits(a.phone) === digits(session.phone));

// Which live-chat threads a doctor may see: addressed to them, sent by them, or the
// patient has an appointment with them (clinic-general chat from their own patients).
function doctorThreads(state, doctorId) {
  const set = new Set();
  state.appointments.forEach(a => { if (a.doctor === doctorId && a.email) set.add(lc(a.email)); });
  return set;
}

// Role-filtered view of state. Never includes sessions or other patients' personal data.
export function filterState(state, session, guest = '') {
  const base = {
    hiddenReviews: state.hiddenReviews, hiddenDoctors: state.hiddenDoctors, hiddenServices: state.hiddenServices,
    announcement: state.announcement, availability: state.availability, doctorProfiles: state.doctorProfiles,
  };
  if (!session) { // public / guest: slot-blocking info only, no personal data
    return { ...base,
      appointments: state.appointments.map(a => ({ id: a.id, doctor: a.doctor, date: a.date, time: a.time, status: a.status, mode: a.mode })),
      enquiries: [], notifications: [], activity: [], patientMessages: [],
      live: state.live.filter(m => m.thread === 'clinic' || (guest && m.thread === guest)),
      profile: state.profile, family: state.family };
  }
  if (session.role === 'admin') {
    const { sessions, _event, ...rest } = state;
    return rest;
  }
  if (session.role === 'doctor') {
    const threads = doctorThreads(state, session.doctorId);
    const prof = state.doctorProfiles[session.doctorId] || {};
    return { ...base,
      appointments: state.appointments.filter(a => a.doctor === session.doctorId),
      enquiries: [],
      live: state.live.filter(m => m.toId === session.doctorId || m.fromId === session.doctorId || threads.has(lc(m.thread))),
      notifications: state.notifications.filter(n => n.audience === 'doctor:' + session.doctorId || n.audience === 'all-doctors'),
      activity: state.activity.filter(a => a.text.includes(prof.name || session.name)),
      patientMessages: state.patientMessages.filter(m => m.fromId === session.doctorId || threads.has(lc(m.thread))),
      profile: { name: prof.name || session.name, email: '', phone: '', city: 'Lahore' }, family: [] };
  }
  // patient
  const email = session.email;
  return { ...base,
    appointments: state.appointments.filter(a => patientMatch(a, session)),
    enquiries: state.enquiries.filter(e => email && lc(e.email) === email),
    live: state.live.filter(m => m.thread === 'clinic' || (email && lc(m.thread) === email) || (guest && m.thread === guest)),
    notifications: state.notifications.filter(n => email && n.audience === 'patient:' + email),
    activity: [],
    patientMessages: state.patientMessages.filter(m => (email && (lc(m.thread) === email || m.audience === 'patient:' + email)) || m.fromId === email),
    profile: state.profiles[email] || { name: session.name, email: session.email || '', phone: session.phone || '', city: 'Lahore' },
    family: state.families[email] || (email === 'demo@example.com' ? state.family : []) };
}

const notify = (state, title, body, audience) =>
  state.notifications.unshift({ id: uid('n'), title, body, at: now(), read: false, audience });
const log = (state, text) => { state.activity.unshift({ id: uid('a'), text, at: now() }); state.activity = state.activity.slice(0, 120); };

function slotClash(state, doctorId, date, time, excludeId) {
  return state.appointments.some(a => a.id !== excludeId && a.doctor === doctorId && a.date === date && a.time === time && ACTIVE.includes(a.status));
}
function doctorFree(state, doctorId, date, time, excludeId) {
  const av = state.availability[doctorId] || { days: [1, 2, 3, 4, 5, 6], blocked: [] };
  const dow = new Date(date + 'T12:00:00').getDay();
  if (!av.days.includes(dow)) return false;
  if ((av.blocked || []).includes(date + '|' + time)) return false;
  return !slotClash(state, doctorId, date, time, excludeId);
}
export function validateSlot(state, doctorId, date, time, excludeId) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '') || isNaN(new Date(date + 'T12:00:00'))) throw err(400, 'Please choose a valid date.');
  if (new Date(date + 'T12:00:00').getDay() === 0) throw err(400, 'Sunday is closed — please choose Monday to Saturday.');
  if (!SLOTS.includes(time)) throw err(400, 'Please choose a time slot between 2:00 PM and 8:30 PM.');
  if (doctorId && doctorId !== 'first-available') {
    const av = state.availability[doctorId];
    if (av && !av.days.includes(new Date(date + 'T12:00:00').getDay()))
      throw err(409, `${docName(doctorId)} is not working that day. Please pick another day or dentist.`);
    if (av && (av.blocked || []).includes(date + '|' + time))
      throw err(409, `That slot is blocked for ${docName(doctorId)}. Please pick another time.`);
    if (slotClash(state, doctorId, date, time, excludeId))
      throw err(409, `That slot is already booked for ${docName(doctorId)}. Please pick another time.`);
  }
}

export function createBooking(state, body = {}) {
  const { patient, email, phone, service, mode, date, time, notes } = body;
  let { doctor } = body;
  if (!String(patient || '').trim() || !/^\S+@\S+\.\S+$/.test(email || '') || digits(phone).length < 10)
    throw err(400, 'Please add your full name, a valid email and phone number.');
  if (!SERVICES.includes(service)) throw err(400, 'Please choose a service.');
  if (date < isoDay(new Date())) throw err(400, 'That date has passed — please choose an upcoming day.');
  validateSlot(state, doctor, date, time);
  if (!doctor || doctor === 'first-available') {
    // Assign the least-loaded available dentist for that slot (visible in their portal).
    const candidates = DOCTORS.filter(d => !state.hiddenDoctors.includes(d.id) && doctorFree(state, d.id, date, time));
    if (!candidates.length) throw err(409, 'No dentist is available at that time. Please pick another slot.');
    candidates.sort((x, y) =>
      state.appointments.filter(a => a.doctor === x.id && a.date === date && ACTIVE.includes(a.status)).length -
      state.appointments.filter(a => a.doctor === y.id && a.date === date && ACTIVE.includes(a.status)).length);
    doctor = candidates[0].id;
  } else if (!DOCTORS.some(d => d.id === doctor)) throw err(400, 'Please choose a dentist.');
  const appt = { id: uid('apt'), ref: 'DP-' + crypto.randomBytes(3).toString('hex').toUpperCase(),
    patient: String(patient).trim(), email: lc(email), phone: String(phone).trim(), service, doctor,
    date, time, mode: mode === 'Video' ? 'Video' : 'In-person', status: 'Requested', notes: String(notes || '').slice(0, 500) };
  state.appointments.unshift(appt);
  log(state, `Booking ${appt.ref} requested (${appt.patient} · ${docName(doctor)})`);
  notify(state, 'New booking request', `${appt.patient} · ${date} ${time} · Ref ${appt.ref}`, 'admin');
  notify(state, 'New booking request', `${appt.patient} · ${date} ${time} · Ref ${appt.ref}`, 'doctor:' + doctor);
  notify(state, 'Appointment requested', `${date} at ${time} with ${docName(doctor)}. Reference ${appt.ref}. Status: Requested.`, 'patient:' + appt.email);
  const event = { kind: 'booking', text: `New booking ${appt.ref} — ${appt.patient}, ${date} ${time}`, apptRef: appt.ref, targets: ['admin', 'doctor:' + doctor], actor: 'patient:' + appt.email };
  return { appt, event };
}

const COLLECTIONS = ['appointments', 'enquiries', 'live', 'notifications', 'patientMessages', 'activity'];

// Apply a diff-upsert mutation batch with basic role checks. Returns an event (or null).
export function applyMutations(state, session, body = {}, guest = '') {
  const role = session?.role || 'guest';
  let event = null;
  const setEvent = e => { if (!event || e.kind !== 'update') event = e; };
  const actor = session ? (role === 'doctor' ? 'doctor:' + session.doctorId : role === 'patient' ? 'patient:' + session.email : 'admin') : 'guest:' + guest;

  for (const key of COLLECTIONS) {
    const ups = Array.isArray(body[key]) ? body[key] : [];
    for (const item of ups) {
      if (!item || !item.id) continue;
      const idx = state[key].findIndex(x => x.id === item.id);
      const existing = idx >= 0 ? state[key][idx] : null;
      if (key === 'appointments') {
        if (!existing) throw err(400, 'New bookings must use the booking endpoint.');
        if (role === 'doctor' && existing.doctor !== session.doctorId) throw err(403, 'You can only change your own appointments.');
        if (role === 'patient' && !patientMatch(existing, session)) throw err(403, 'You can only change your own appointments.');
        if (role === 'guest') throw err(403, 'Please log in to change appointments.');
        const merged = { ...existing, ...item, id: existing.id, ref: existing.ref, email: existing.email, phone: existing.phone, patient: existing.patient };
        if (role === 'patient' && !['Cancelled', 'Requested'].includes(merged.status)) throw err(403, 'Patients can cancel or reschedule only.');
        if (role === 'doctor') merged.doctor = existing.doctor;
        if (merged.date !== existing.date || merged.time !== existing.time || merged.doctor !== existing.doctor)
          validateSlot(state, merged.doctor, merged.date, merged.time, existing.id);
        const statusChanged = merged.status !== existing.status;
        state[key][idx] = merged;
        if (statusChanged) {
          log(state, `Appointment ${merged.ref} → ${merged.status}`);
          const already = (body.notifications || []).some(n => n.audience === 'patient:' + lc(merged.email));
          if (!already && role !== 'patient')
            notify(state, 'Appointment ' + merged.status.toLowerCase(), `${merged.date} ${merged.time} · Ref ${merged.ref}`, 'patient:' + lc(merged.email));
          if (role === 'patient') {
            notify(state, 'Appointment ' + merged.status.toLowerCase(), `${merged.patient} · ${merged.date} ${merged.time} · Ref ${merged.ref}`, 'admin');
            notify(state, 'Appointment ' + merged.status.toLowerCase(), `${merged.patient} · ${merged.date} ${merged.time} · Ref ${merged.ref}`, 'doctor:' + merged.doctor);
          }
          setEvent({ kind: 'status', text: `Appointment ${merged.ref} is now ${merged.status}`, apptRef: merged.ref,
            targets: role === 'patient' ? ['admin', 'doctor:' + merged.doctor] : ['patient:' + lc(merged.email)], actor });
        } else if (merged.date !== existing.date || merged.time !== existing.time) {
          setEvent({ kind: 'status', text: `Appointment ${merged.ref} moved to ${merged.date} ${merged.time}`, apptRef: merged.ref,
            targets: role === 'patient' ? ['admin', 'doctor:' + merged.doctor] : ['patient:' + lc(merged.email)], actor });
        }
      } else if (key === 'enquiries') {
        if (existing && role !== 'admin') throw err(403, 'Only admin can update enquiries.');
        if (!existing) { notify(state, 'New contact enquiry', `${item.name || 'Visitor'} sent a message.`, 'admin');
          setEvent({ kind: 'chat', text: 'New contact enquiry received', targets: ['admin'], actor }); }
        if (existing) state[key][idx] = { ...existing, read: !!item.read }; else state[key].unshift(item);
      } else if (key === 'live' || key === 'patientMessages') {
        if (!existing) {
          const msg = { ...item, fromRole: role === 'guest' ? 'patient' : role,
            fromId: role === 'doctor' ? session.doctorId : role === 'patient' ? session.email : role === 'admin' ? 'admin' : guest,
            thread: item.thread || (role === 'patient' ? session.email : guest || 'clinic') };
          state[key].push(msg);
          if (key === 'live') {
            const targets = role === 'admin' || role === 'doctor' ? ['patient:' + lc(msg.thread)] : ['admin'];
            if (role !== 'admin' && role !== 'doctor') {
              const appt = state.appointments.find(a => lc(a.email) === lc(msg.thread) && ACTIVE.includes(a.status));
              if (appt) targets.push('doctor:' + appt.doctor);
            }
            setEvent({ kind: 'chat', text: role === 'admin' || role === 'doctor' ? 'New message from the clinic' : 'New live chat message', targets, actor });
          }
        } else { // seen/read flags only
          state[key][idx] = { ...existing, seen: item.seen ?? existing.seen, read: item.read ?? existing.read };
        }
      } else if (key === 'notifications') {
        if (existing) state[key][idx] = { ...existing, read: !!item.read };
        else {
          if (role === 'guest') continue;
          state[key].unshift(item);
        }
      } else { // activity: append-only
        if (!existing) state[key].unshift(item);
      }
    }
    if (key === 'activity') state.activity = state.activity.slice(0, 120);
    if (key === 'notifications') state.notifications = state.notifications.slice(0, 200);
  }

  const f = body.fields || {};
  for (const key of ['hiddenDoctors', 'hiddenServices', 'hiddenReviews', 'announcement']) {
    if (f[key] === undefined) continue;
    if (role !== 'admin') throw err(403, 'Only admin can change website visibility or announcements.');
    state[key] = f[key];
    setEvent(key === 'announcement'
      ? { kind: 'announcement', text: f.announcement.published ? 'New clinic announcement published' : 'Announcement removed', targets: ['all'], actor }
      : { kind: 'visibility', text: 'Website content visibility updated', targets: ['all'], actor });
  }
  if (f.availability !== undefined) {
    if (role === 'doctor') {
      const own = f.availability[session.doctorId];
      if (own) state.availability[session.doctorId] = own;
    } else if (role === 'admin') state.availability = { ...state.availability, ...f.availability };
    else throw err(403, 'Only the dentist or admin can change availability.');
    setEvent({ kind: 'update', text: 'Dentist availability updated', targets: ['all'], actor });
  }
  if (f.doctorProfiles !== undefined) {
    if (role === 'doctor') { const own = f.doctorProfiles[session.doctorId]; if (own) state.doctorProfiles[session.doctorId] = own; }
    else if (role === 'admin') state.doctorProfiles = { ...state.doctorProfiles, ...f.doctorProfiles };
    else throw err(403, 'Only the dentist or admin can edit a doctor profile.');
  }
  if (f.profile !== undefined) {
    if (role === 'patient') state.profiles[session.email] = f.profile;
    else if (role === 'admin') state.profile = f.profile;
  }
  if (f.family !== undefined) {
    if (role === 'patient') state.families[session.email] = f.family;
    else if (role === 'admin') state.family = f.family;
  }
  return event;
}

// Should this session receive a toast event?
export function eventFor(event, session, guest = '') {
  if (!event) return null;
  const me = !session ? 'guest:' + guest
    : session.role === 'doctor' ? 'doctor:' + session.doctorId
    : session.role === 'patient' ? 'patient:' + session.email : 'admin';
  if (event.actor === me) return null;
  const hit = (event.targets || []).some(t => t === 'all' || t === me ||
    (t === 'patient:' + guest && guest));
  return hit ? { kind: event.kind, text: event.text, apptRef: event.apptRef || null } : null;
}
