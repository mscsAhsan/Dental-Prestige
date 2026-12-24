import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { DOCTORS, PHONE } from '../data';
import { Icon, Logo, Avatar, ConnPill } from '../components';
import { useStore } from '../store';

const ROLES = [
  { id: 'patient', label: 'Patient', icon: 'user', desc: 'Your appointments, messages & video visits' },
  { id: 'doctor', label: 'Doctor', icon: 'heart', desc: 'Your schedule, patients & messages' },
  { id: 'admin', label: 'Admin', icon: 'settings', desc: 'Clinic dashboard & website settings' },
];
const HOME = { patient: '/patient', doctor: '/doctor', admin: '/admin' };

export default function Login() {
  const { session, login } = useStore();
  const nav = useNavigate(); const [sp] = useSearchParams();
  const next = sp.get('next');
  const wanted = ['/patient', '/doctor', '/admin'].includes(next) ? next : null;
  const [role, setRole] = useState(wanted ? wanted.slice(1) : 'patient');
  const [doctorId, setDoctorId] = useState(DOCTORS[0].id);
  const [pin, setPin] = useState('1234');
  const [f, setF] = useState({ name: '', email: '', phone: '' });
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);

  useEffect(() => { if (session && wanted && HOME[session.role] === wanted) nav(wanted, { replace: true }); }, [session, wanted]);

  const go = async payload => {
    setBusy(true); setErr('');
    try {
      const sess = await login(payload);
      nav(wanted && HOME[sess.role] === wanted ? wanted : HOME[sess.role]);
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  const submit = e => {
    e.preventDefault();
    if (role === 'admin') go({ role, pin });
    else if (role === 'doctor') go({ role, doctorId, pin });
    else {
      if (!f.name.trim() || !(/^\S+@\S+\.\S+$/.test(f.email) || f.phone.replace(/\D/g, '').length >= 10))
        return setErr('Please add your name and a valid email or phone number.');
      go({ role, ...f });
    }
  };

  return <main className="loginpage"><div className="wrap loginwrap">
   <div className="loginsplit">
    <figure className="loginfig" aria-hidden="true">
      <img src="/assets/login-clinic.webp" alt="" width="1600" height="2000" fetchPriority="high"/>
      <figcaption><b>Your Calm Dental Home</b><span>Mon–Sat · 2:00 PM – 9:00 PM · Lahore</span></figcaption>
    </figure>
    <div className="logincol">
    <div className="loginhead"><Logo />
      <h1 className="pageh">Portal <em>Login</em></h1>
      <p className="muted">Appointments, messages and your care team — in one calm place.</p>
      <div className="loginpill"><ConnPill/></div>
    </div>
    <div className="rolecards" role="radiogroup" aria-label="Choose your role">
      {ROLES.map(r => <button key={r.id} className={'rolecard' + (role === r.id ? ' on' : '')}
        onClick={() => { setRole(r.id); setErr(''); }} aria-pressed={role === r.id}>
        <span className="icobox"><Icon n={r.icon} s={22} /></span><b>{r.label}</b><small>{r.desc}</small>
      </button>)}
    </div>
    <form className="card logincard" onSubmit={submit}>
      {role === 'doctor' && <>
        <label>Your dentist profile
          <select value={doctorId} onChange={e => setDoctorId(e.target.value)}>
            {DOCTORS.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select></label>
        <div className="docpickrow"><Avatar name={DOCTORS.find(d => d.id === doctorId).name} size={44} />
          <div><b>{DOCTORS.find(d => d.id === doctorId).name}</b>
          <p className="muted small">{DOCTORS.find(d => d.id === doctorId).cred}</p></div></div>
      </>}
      {role === 'patient' && <div className="formgrid">
        <label>Full Name<input value={f.name} onChange={e => setF({ ...f, name: e.target.value })} placeholder="Your full name" autoComplete="name" /></label>
        <label>Email<input type="email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} placeholder="you@example.com" autoComplete="email" /></label>
        <label>Phone<input value={f.phone} onChange={e => setF({ ...f, phone: e.target.value })} placeholder="03xx xxxxxxx" autoComplete="tel" /></label>
      </div>}
      {role !== 'patient' && <label>{role === 'admin' ? 'Admin' : 'Doctor'} PIN (demo PIN: 1234)
        <input type="password" inputMode="numeric" value={pin} onChange={e => setPin(e.target.value)} aria-label="Demo PIN" /></label>}
      {err && <p className="error" role="alert">{err}</p>}
      <button className="btn gold lg full" disabled={busy}>{busy ? 'Logging in…' : `Open ${ROLES.find(r => r.id === role).label} Portal`}</button>
      <div className="demologins">
        <p className="small muted">One-click demo:</p>
        <div className="ctas left">
          <button type="button" className="btn outline sm" disabled={busy}
            onClick={() => go({ role: 'patient', name: 'Demo Patient', email: 'demo@example.com', phone: '0300 0000000' })}>Demo Patient</button>
          <button type="button" className="btn outline sm" disabled={busy}
            onClick={() => go({ role: 'doctor', doctorId, pin: '1234' })}>Demo Doctor</button>
          <button type="button" className="btn outline sm" disabled={busy}
            onClick={() => go({ role: 'admin', pin: '1234' })}>Demo Admin</button>
        </div>
      </div>
    </form>
    <p className="small muted center loginfoot">Mon–Sat 2:00 PM – 9:00 PM · Sunday closed · Lahore · {PHONE}<br/>
      <Link to="/">Back to website</Link> · <Link to="/book">Book appointment</Link></p>
    </div>
   </div>
  </div></main>;
}
