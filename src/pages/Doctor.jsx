import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { svcName, fmtDate, PHONE } from '../data';
import { Icon, Avatar } from '../components';
import { useStore, uid } from '../store';
import { Shell, Kpi, Status } from './Dash';
import { Slots, nextDays } from './Booking';

const GROUPS = [
  { label: 'Clinic', items: [['overview', 'Overview', 'home'], ['appointments', 'My Appointments', 'cal'], ['patients', 'My Patients', 'users']] },
  { label: 'Practice', items: [['schedule', 'My Schedule', 'clock'], ['messages', 'Messages', 'chat'], ['notifications', 'Notifications', 'bell'], ['profile', 'Profile', 'user']] },
];
const DAYNAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const ALL_SLOTS = ['2:00 PM','2:30 PM','3:00 PM','3:30 PM','4:00 PM','4:30 PM','5:00 PM','5:30 PM','6:00 PM','6:30 PM','7:00 PM','7:30 PM','8:00 PM','8:30 PM'];

export default function Doctor() {
  const { state, update, log, notify, session, presence, mode } = useStore();
  const me = session?.doctorId;
  const prof = state.doctorProfiles?.[me] || { name: session?.name || 'Doctor', cred: '', focus: '' };
  const avail = state.availability?.[me] || { days: [1, 2, 3, 4, 5, 6], blocked: [] };
  const [tab, setTab] = useState('overview'), [toast, setToast] = useState('');
  const [filter, setFilter] = useState('All'), [detail, setDetail] = useState(null);
  const [resched, setResched] = useState(null), [rd, setRd] = useState(''), [rt, setRt] = useState('');
  const [schedDate, setSchedDate] = useState(iso(new Date()));
  const [threadSel, setThreadSel] = useState(null), [reply, setReply] = useState('');
  const [pf, setPf] = useState(null);
  const say = t => { setToast(t); setTimeout(() => setToast(''), 3500); };

  const mine = state.appointments; // server already filters to this doctor (offline: all demo)
  const today = iso(new Date());
  const todayList = mine.filter(a => a.date === today && a.status !== 'Cancelled');
  const upcoming = mine.filter(a => a.date >= today && ['Requested', 'Confirmed'].includes(a.status))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const adminOnline = presence.some(p => p.role === 'admin');
  const patients = useMemo(() => {
    const m = {};
    mine.forEach(a => { m[a.email] = m[a.email] || { name: a.patient, email: a.email, phone: a.phone, visits: 0, last: a.date };
      m[a.email].visits++; if (a.date > m[a.email].last) m[a.email].last = a.date; });
    return Object.values(m);
  }, [mine]);
  const threads = useMemo(() => {
    const m = {};
    state.live.filter(x => x.thread !== 'clinic').forEach(x => { (m[x.thread] = m[x.thread] || []).push(x); });
    return Object.entries(m).map(([thread, msgs]) => ({ thread, msgs,
      name: msgs.find(x => x.patientName && x.fromRole === 'patient')?.patientName || thread }));
  }, [state.live]);
  const activeThread = threads.find(t => t.thread === threadSel) || threads[0];

  const setStatus = (a, status) => {
    update(s => { const x = s.appointments.find(y => y.id === a.id);
      if (x) { x.status = status; log(s, `Appointment ${x.ref} → ${status} (${prof.name})`);
        notify(s, 'Appointment ' + status.toLowerCase(), `${svcName(x.service)} · ${fmtDate(x.date)} ${x.time} · Ref ${x.ref}`, 'patient:' + x.email.toLowerCase()); } });
    say(`${a.ref} → ${status} ✓`); setDetail(d => d && d.id === a.id ? { ...d, status } : d);
  };
  const takenFor = date => [...mine.filter(a => a.date === date && a.status !== 'Cancelled' && a.id !== resched).map(a => a.time),
    ...(avail.blocked || []).filter(b => b.startsWith(date + '|')).map(b => b.split('|')[1])];
  const toggleDay = dow => update(s => {
    const av = s.availability[me]; const i = av.days.indexOf(dow);
    if (i >= 0) av.days.splice(i, 1); else av.days.push(dow);
    av.days.sort(); log(s, `${prof.name} ${i >= 0 ? 'off' : 'working'} on ${DAYNAMES[dow]}s`);
  });
  const toggleBlock = time => update(s => {
    const av = s.availability[me]; const key = schedDate + '|' + time; const i = av.blocked.indexOf(key);
    if (i >= 0) av.blocked.splice(i, 1); else av.blocked.push(key);
  });

  const ApptRow = ({ a }) => <div className="rowline wrap-row"><div className="grow">
      <b>{a.patient}</b> <Status s={a.status} />{a.demo && <span className="demotag">DEMO</span>}
      <p className="muted small">{svcName(a.service)} · {a.mode} · Ref {a.ref}</p>
      <p className="small">{fmtDate(a.date)} · {a.time}</p></div>
    <div className="apptact">
      <button className="btn outline sm" onClick={() => setDetail(a)}>Patient</button>
      {a.status === 'Requested' && <button className="btn gold sm" onClick={() => setStatus(a, 'Confirmed')}>Confirm</button>}
      {['Requested', 'Confirmed'].includes(a.status) && <>
        <button className="btn outline sm" onClick={() => setStatus(a, 'Completed')}>Complete</button>
        <button className="btn outline sm" onClick={() => { setResched(a.id); setRd(''); setRt(''); }}>Reschedule</button>
        <button className="btn danger sm" onClick={() => setStatus(a, 'Cancelled')}>Cancel</button></>}
      {a.mode === 'Video' && ['Requested', 'Confirmed'].includes(a.status) &&
        <Link className="btn outline sm" to={'/video/' + a.id}>Join Video</Link>}
    </div>
    {resched === a.id && <div className="resched fullrow"><h4>Reschedule {a.ref} (Mon–Sat, Sunday closed)</h4>
      <div className="days">{nextDays(14).map(d => { const sun = d.getDay() === 0, off = !avail.days.includes(d.getDay()), v = iso(d);
        return <button key={v} disabled={sun || off} className={rd === v ? 'on' : ''} onClick={() => { setRd(v); setRt(''); }}>
          <small>{d.toLocaleDateString('en-GB', { weekday: 'short' })}</small><b>{d.getDate()}</b>
          <small>{sun ? 'Closed' : off ? 'Day off' : d.toLocaleDateString('en-GB', { month: 'short' })}</small></button>; })}</div>
      {rd && <Slots value={rt} onPick={setRt} taken={takenFor(rd)} />}
      <div className="ctas left"><button className="btn gold sm" disabled={!rd || !rt} onClick={() => {
        update(s => { const x = s.appointments.find(y => y.id === a.id);
          if (x) { x.date = rd; x.time = rt; x.status = 'Requested'; log(s, `Appointment ${x.ref} rescheduled by ${prof.name}`);
            notify(s, 'Appointment rescheduled', `${svcName(x.service)} · ${fmtDate(rd)} ${rt} · Ref ${x.ref}`, 'patient:' + x.email.toLowerCase()); } });
        setResched(null); say('Rescheduled ✓ patient notified'); }}>Confirm Reschedule</button>
      <button className="btn outline sm" onClick={() => setResched(null)}>Close</button></div></div>}
  </div>;

  return <Shell title="Doctor Portal" groups={GROUPS} active={tab} setActive={setTab} searchPh="Search my appointments…"
    onSearch={() => setTab('appointments')}
    badgeMap={{ notifications: state.notifications.filter(n => !n.read).length,
      appointments: mine.filter(a => a.status === 'Requested').length }}>
    {toast && <div className="toast" role="status">{toast}</div>}
    <p className="demoline">{prof.name} · {mode === 'offline' ? 'Offline demo — this browser only.'
      : mode === 'polling' ? 'Live (polling) — new bookings appear within ~3 seconds.'
      : mode === 'checking' ? 'Connecting…'
      : 'Live — bookings and messages appear instantly.'} Demo data only.</p>

    {tab === 'overview' && <>
      <div className="kpis">
        <Kpi icon="cal" label="Today's Appointments" value={todayList.length} />
        <Kpi icon="bell" label="Awaiting Confirmation" value={mine.filter(a => a.status === 'Requested').length} />
        <Kpi icon="users" label="My Patients" value={patients.length} />
        <Kpi icon="check" label="Completed" value={mine.filter(a => a.status === 'Completed').length} />
      </div>
      <div className="dashgrid">
        <section className="panel"><div className="panelhead"><h2>Today — {fmtDate(today)}</h2>
          <button className="btn outline sm" onClick={() => setTab('appointments')}>All Appointments</button></div>
          {todayList.map(a => <ApptRow key={a.id} a={a} />)}
          {!todayList.length && <p className="muted">No appointments today. Clinic hours Mon–Sat 2:00 PM – 9:00 PM.</p>}
          <h3 className="mt">Coming Up</h3>
          {upcoming.filter(a => a.date > today).slice(0, 4).map(a => <ApptRow key={a.id} a={a} />)}
          {!upcoming.some(a => a.date > today) && <p className="muted">Nothing else booked yet.</p>}
        </section>
        <section className="panel"><h2>Clinic Presence</h2>
          <p><span className={'dot' + (adminOnline ? ' on' : '')} /> Admin {mode === 'live' ? (adminOnline ? 'online now' : 'not online') : '— presence shows in live mode'}</p>
          <p className="muted small">Working days: {avail.days.map(d => DAYNAMES[d]).join(', ') || 'none set'} · {(avail.blocked || []).length} blocked slot(s)</p>
          <div className="quick">
            <button onClick={() => setTab('schedule')}>Edit My Schedule</button>
            <button onClick={() => setTab('messages')}>Patient Messages</button>
            <Link to={'/team/' + me}>My Public Profile</Link>
            <a href={'tel:+92' + PHONE.replace(/\D/g, '').slice(1)}>Call Clinic {PHONE}</a>
          </div>
        </section>
      </div></>}

    {tab === 'appointments' && <section className="panel"><div className="panelhead"><h2>My Appointments</h2>
      <label className="inline-label">Status<select value={filter} onChange={e => setFilter(e.target.value)}>
        {['All', 'Requested', 'Confirmed', 'Completed', 'Cancelled'].map(s => <option key={s}>{s}</option>)}</select></label></div>
      {mine.filter(a => filter === 'All' || a.status === filter)
        .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).map(a => <ApptRow key={a.id} a={a} />)}
      {!mine.length && <p className="muted">No appointments assigned to you yet — new bookings for you appear here automatically.</p>}
    </section>}

    {tab === 'patients' && <section className="panel"><h2>My Patients</h2>
      {patients.map(p => <div className="rowline" key={p.email}><Avatar name={p.name} size={44} />
        <div className="grow"><b>{p.name}</b><p className="muted small">{p.email} · {p.phone}</p></div>
        <span className="small">{p.visits} appointment(s) · last {fmtDate(p.last)}</span></div>)}
      {!patients.length && <p className="muted">No patients yet.</p>}
    </section>}

    {tab === 'schedule' && <div className="dashgrid">
      <section className="panel"><h2>Working Days</h2>
        <p className="muted small">Days you don't work are disabled in online booking for you. Sunday is always closed.</p>
        <div className="daytoggles">{[1, 2, 3, 4, 5, 6].map(d =>
          <button key={d} className={avail.days.includes(d) ? 'on' : ''} onClick={() => toggleDay(d)} aria-pressed={avail.days.includes(d)}>
            {DAYNAMES[d]}<small>{avail.days.includes(d) ? 'Working' : 'Off'}</small></button>)}</div>
      </section>
      <section className="panel"><h2>Block Slots</h2>
        <label>Date<input type="date" value={schedDate} min={today} onChange={e => setSchedDate(e.target.value)} /></label>
        <p className="muted small">Tap a slot to block/unblock it for {fmtDate(schedDate)}. Blocked and booked slots can't be booked online.</p>
        <div className="slots">{ALL_SLOTS.map(t => {
          const booked = mine.some(a => a.date === schedDate && a.time === t && a.status !== 'Cancelled');
          const blocked = (avail.blocked || []).includes(schedDate + '|' + t);
          return <button key={t} disabled={booked} className={blocked ? 'blocked' : ''} onClick={() => toggleBlock(t)}>
            {t}{booked ? ' · booked' : blocked ? ' · blocked' : ''}</button>; })}</div>
      </section>
    </div>}

    {tab === 'messages' && <div className="dashgrid">
      <section className="panel"><h2>Patient Threads</h2>
        {threads.map(t => <button key={t.thread} className={'threadrow' + (activeThread?.thread === t.thread ? ' on' : '')}
          onClick={() => setThreadSel(t.thread)}><Avatar name={t.name} size={38} />
          <span className="grow"><b>{t.name}</b><small className="muted">{t.msgs[t.msgs.length - 1]?.text}</small></span></button>)}
        {!threads.length && <p className="muted">No patient messages yet. Live chat from your patients appears here.</p>}
      </section>
      <section className="panel"><h2>{activeThread ? activeThread.name : 'Messages'}</h2>
        {activeThread && <>
          <div className="chatbody inbox">{activeThread.msgs.map(m =>
            <div key={m.id} className={'msg ' + (m.fromId === me || m.fromRole === 'doctor' ? 'me' : 'bot')}>
              {m.text}<br /><small>{m.fromRole === 'doctor' ? prof.name : m.fromRole === 'admin' ? 'Clinic' : activeThread.name}</small></div>)}</div>
          <form className="chatfoot inpanel" onSubmit={e => { e.preventDefault(); if (!reply.trim()) return;
            update(s => { s.live.push({ id: uid('lv'), from: 'doctor', fromRole: 'doctor', fromId: me, thread: activeThread.thread,
              patientName: activeThread.name, text: reply, at: new Date().toISOString(), seen: false });
              log(s, `${prof.name} replied to ${activeThread.name}`); });
            setReply(''); say('Reply sent ✓'); }}>
            <input value={reply} onChange={e => setReply(e.target.value)} placeholder="Reply to patient…" aria-label="Reply to patient" />
            <button className="btn gold sm">Send</button></form>
        </>}
      </section>
    </div>}

    {tab === 'notifications' && <section className="panel"><div className="panelhead"><h2>Notifications</h2>
      <button className="btn outline sm" onClick={() => update(s => s.notifications.forEach(n => n.read = true))}>Mark All Read</button></div>
      {state.notifications.map(n => <div className="rowline" key={n.id}><div className="grow"><b>{n.title}</b>
        {!n.read && <span className="badge">new</span>}<p className="muted small">{n.body}</p></div>
        <small className="muted">{new Date(n.at).toLocaleString()}</small></div>)}
      {!state.notifications.length && <p className="muted">No notifications. New bookings for you will appear here.</p>}
    </section>}

    {tab === 'profile' && <section className="panel"><h2>My Profile</h2>
      <div className="docpickrow"><Avatar name={prof.name} size={56} /><div><b>{prof.name}</b>
        <p className="muted small">{prof.cred}</p>
        <p className="small">Website visibility: <b>{state.hiddenDoctors.includes(me) ? 'Hidden by admin' : 'Visible on website'}</b></p></div></div>
      <form onSubmit={e => { e.preventDefault(); const v = pf || prof;
        update(s => { s.doctorProfiles[me] = { name: v.name, cred: v.cred, focus: v.focus }; log(s, `${v.name} updated profile`); });
        say('Profile saved ✓'); }}>
        {['name', 'cred', 'focus'].map(k => <label key={k}>{k === 'cred' ? 'Credentials' : k[0].toUpperCase() + k.slice(1)}
          <input value={(pf || prof)[k] || ''} onChange={e => setPf({ ...(pf || prof), [k]: e.target.value })} /></label>)}
        <button className="btn gold">Save Profile</button>
      </form>
      <p className="small muted">Profile edits show in this portal; ask admin to update the public team page copy.</p>
    </section>}

    {detail && <><div className="scrim" onClick={() => setDetail(null)} />
      <aside className="drawer-panel" aria-label="Patient details">
        <div className="panelhead"><h2>{detail.patient}</h2>
          <button className="iconbtn" aria-label="Close details" onClick={() => setDetail(null)}><Icon n="x" /></button></div>
        <Status s={detail.status} />
        <div className="summary mt">
          <p><span>Contact</span><b>{detail.phone} · {detail.email}</b></p>
          <p><span>Service</span><b>{svcName(detail.service)}</b></p>
          <p><span>Type</span><b>{detail.mode}</b></p>
          <p><span>When</span><b>{fmtDate(detail.date)} · {detail.time}</b></p>
          <p><span>Reference</span><b>{detail.ref}</b></p>
          {detail.notes && <p><span>Notes</span><b>{detail.notes}</b></p>}
        </div>
        <div className="stack mt">
          {detail.status === 'Requested' && <button className="btn gold" onClick={() => setStatus(detail, 'Confirmed')}>Confirm Appointment</button>}
          {['Requested', 'Confirmed'].includes(detail.status) && <>
            <button className="btn outline" onClick={() => setStatus(detail, 'Completed')}>Mark Completed</button>
            <button className="btn danger" onClick={() => setStatus(detail, 'Cancelled')}>Cancel Appointment</button></>}
          {detail.mode === 'Video' && <Link className="btn outline" to={'/video/' + detail.id}>Join Video Consultation</Link>}
          <button className="btn outline" onClick={() => { setThreadSel(detail.email.toLowerCase()); setTab('messages'); setDetail(null); }}>Message Patient</button>
        </div>
      </aside></>}
  </Shell>;
}
