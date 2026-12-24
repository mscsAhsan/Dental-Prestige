import React,{useMemo,useState} from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import {SERVICES,DOCTORS,PHONE,PHONE_LINK,svcName,docName,fmtDate} from '../data';
import {Icon,Avatar} from '../components';
import {useStore,uid} from '../store';

const AFTER=['2:00 PM','2:30 PM','3:00 PM','3:30 PM','4:00 PM','4:30 PM'];
const EVE=['5:00 PM','5:30 PM','6:00 PM','6:30 PM','7:00 PM','7:30 PM','8:00 PM','8:30 PM'];
export const Slots=({value,onPick,taken=[]})=><>
 <h4 className="slothead">Afternoon</h4><div className="slots">{AFTER.map(t=><button type="button" key={t} disabled={taken.includes(t)} className={value===t?'on':''} onClick={()=>onPick(t)}>{t}</button>)}</div>
 <h4 className="slothead">Evening</h4><div className="slots">{EVE.map(t=><button type="button" key={t} disabled={taken.includes(t)} className={value===t?'on':''} onClick={()=>onPick(t)}>{t}</button>)}</div></>;
export const nextDays=(n=14)=>{const out=[];const d=new Date();for(let i=0;i<n;i++){const x=new Date(d);x.setDate(d.getDate()+i);out.push(x)}return out};
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');

export default function Booking(){
 const [sp]=useSearchParams();const {state,bookAppointment,session,mode}=useStore();
 const svcs=SERVICES.filter(s=>!state.hiddenServices.includes(s.id));
 const docs=DOCTORS.filter(d=>!state.hiddenDoctors.includes(d.id));
 const [step,setStep]=useState(1),[done,setDone]=useState(null),[err,setErr]=useState(''),[busy,setBusy]=useState(false);
 const [f,setF]=useState({service:sp.get('service')||'',doctor:sp.get('doctor')||'',mode:'In-person',date:'',time:'',name:session?.role==='patient'?session.name:'',email:session?.role==='patient'?session.email||'':'',phone:session?.role==='patient'?session.phone||'':'',notes:''});
 const set=(k,v)=>{setF(x=>({...x,[k]:v}));setErr('')};
 const taken=useMemo(()=>{const booked=state.appointments.filter(a=>a.date===f.date&&a.status!=='Cancelled'&&(f.doctor==='first-available'?false:a.doctor===f.doctor)).map(a=>a.time);
  const blocked=f.doctor&&f.doctor!=='first-available'?(state.availability?.[f.doctor]?.blocked||[]).filter(b=>b.startsWith(f.date+'|')).map(b=>b.split('|')[1]):[];
  return [...booked,...blocked]},[state,f.date,f.doctor]);
 const dayOff=d=>{if(d.getDay()===0)return 'Closed';
  if(f.doctor&&f.doctor!=='first-available')return (state.availability?.[f.doctor]?.days||[1,2,3,4,5,6]).includes(d.getDay())?null:'Day off';
  const anyWorking=docs.some(doc=>(state.availability?.[doc.id]?.days||[1,2,3,4,5,6]).includes(d.getDay()));
  return anyWorking?null:'Closed'};
 const days=nextDays(14);
 const next=()=>{
  if(step===1&&!f.service)return setErr('Please choose a service to continue.');
  if(step===2&&!f.doctor)return setErr('Please choose a dentist, or First Available.');
  if(step===3){if(!f.date)return setErr('Please choose a day (Monday–Saturday).');
   if(new Date(f.date+'T12:00:00').getDay()===0)return setErr('Sunday is closed — please choose Monday to Saturday.');
   if(!f.time)return setErr('Please choose a time slot between 2:00 PM and 9:00 PM.');}
  if(step===4){if(!f.name.trim()||!/^\S+@\S+\.\S+$/.test(f.email)||f.phone.replace(/\D/g,'').length<10)return setErr('Please add your full name, a valid email and phone number.');}
  setErr('');setStep(s=>Math.min(5,s+1));window.scrollTo({top:0,behavior:'smooth'})};
 const confirm=async()=>{
  setBusy(true);setErr('');
  try{
   const appt=await bookAppointment({patient:f.name,email:f.email,phone:f.phone,service:f.service,doctor:f.doctor,date:f.date,time:f.time,mode:f.mode,notes:f.notes});
   setDone(appt);window.scrollTo({top:0});
  }catch(e){setErr(e.message||'Booking failed — please try another slot.')} // 409 stays on review step
  setBusy(false)};
 if(done)return <main className="section page"><div className="wrap narrow"><div className="card success big">
  <Icon n="check" s={44}/><h1 className="pageh">Appointment Requested</h1>
  <p>Thank you, {done.patient.split(' ')[0]}. Your booking reference is <b className="goldt">{done.ref}</b> and its status is <b>Requested</b>. The clinic will confirm shortly during opening hours (Mon–Sat 2:00 PM – 9:00 PM).</p>
  <div className="summary"><p><span>Service</span><b>{svcName(done.service)}</b></p><p><span>Dentist</span><b>{docName(done.doctor)}</b></p>
  <p><span>When</span><b>{fmtDate(done.date)} · {done.time}</b></p><p><span>Type</span><b>{done.mode}</b></p><p><span>Status</span><b>Requested</b></p></div>
  <div className="ctas"><Link className="btn gold lg" to="/patient">View in Patient Portal</Link>
  <button className="btn outline lg" onClick={()=>{setDone(null);setStep(1);setF({service:'',doctor:'',mode:'In-person',date:'',time:'',name:'',email:'',phone:'',notes:''})}}>Book Another</button></div>
  <p className="small muted">{mode==='offline'?'Demo booking — stored only in this browser (server offline).':'The clinic and your dentist have been notified — track it in your Patient Portal.'}</p></div></div></main>;
 const steps=['Service','Dentist','Date & Time','Your Details','Review'];
 return <main className="section page"><div className="wrap">
 <div className="shead"><span className="pill"><Icon n="cal" s={14}/> Book Appointment</span>
 <h2>Book Your <em>Visit</em></h2><p>Mon–Sat, 2:00 PM – 9:00 PM · Sunday closed · Lahore · {PHONE}</p></div>
 <ol className="stepper">{steps.map((s,i)=><li key={s} className={step===i+1?'on':step>i+1?'done':''}><button onClick={()=>{if(i+1<step)setStep(i+1)}}>{step>i+1?'✓':i+1}<span>{s}</span></button></li>)}</ol>
 <div className="card bookcard">
 {step===1&&<><h3>1. Choose a service</h3>
  <div className="modepick" role="radiogroup" aria-label="Appointment type">
   {[['In-person','home','Visit us in Lahore'],['Video','video','Online consultation']].map(([m,i,d])=>
   <button key={m} className={f.mode===m?'on':''} onClick={()=>set('mode',m)} aria-pressed={f.mode===m}><Icon n={i} s={22}/><b>{m}</b><small>{d}</small></button>)}</div>
  <div className="pickgrid">{svcs.map(s=><button key={s.id} className={'pick'+(f.service===s.id?' on':'')} onClick={()=>set('service',s.id)} aria-pressed={f.service===s.id}>
   <span className="icobox"><Icon n={s.icon} s={22}/></span><b>{s.name}</b><small>{s.cat}</small></button>)}</div></>}
 {step===2&&<><h3>2. Choose your dentist</h3><div className="pickgrid">
  <button className={'pick'+(f.doctor==='first-available'?' on':'')} onClick={()=>set('doctor','first-available')}><span className="avatar" style={{width:56,height:56}}>★</span><b>First Available Dentist</b><small>Fastest appointment</small></button>
  {docs.map(d=><button key={d.id} className={'pick'+(f.doctor===d.id?' on':'')} onClick={()=>set('doctor',d.id)} aria-pressed={f.doctor===d.id}>
   <Avatar name={d.name} size={56}/><b>{d.name}</b><small>{d.cred}</small></button>)}</div></>}
 {step===3&&<><h3>3. Choose date &amp; time</h3><p className="muted">Open Monday–Saturday, 2:00 PM – 9:00 PM. <b className="goldt">Sunday is closed.</b></p>
  <div className="days">{days.map(d=>{const off=dayOff(d);const v=iso(d);
   return <button key={v} disabled={!!off} className={f.date===v?'on':''} onClick={()=>{set('date',v);set('time','')}} aria-label={d.toDateString()+(off?' '+off:'')}>
    <small>{d.toLocaleDateString('en-GB',{weekday:'short'})}</small><b>{d.getDate()}</b><small>{off||d.toLocaleDateString('en-GB',{month:'short'})}</small></button>})}</div>
  {f.doctor&&f.doctor!=='first-available'&&<p className="small muted">{docName(f.doctor)} works {(state.availability?.[f.doctor]?.days||[1,2,3,4,5,6]).map(d=>['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d]).join(', ')}. Booked and blocked slots are crossed out.</p>}
  <label className="datelabel">Or pick a date<input type="date" value={f.date} min={iso(new Date())} onChange={e=>{const v=e.target.value;
    if(v&&new Date(v+'T12:00:00').getDay()===0){setF(x=>({...x,date:'',time:''}));setErr('Sunday is closed — please choose Monday to Saturday.')}else{set('date',v);set('time','')}}}/></label>
  {f.date&&<><p className="mt"><b>{fmtDate(f.date)}</b> — choose a slot:</p><Slots value={f.time} onPick={t=>set('time',t)} taken={taken}/></>}</>}
 {step===4&&<><h3>4. Your details</h3><div className="formgrid">
  <label>Full Name<input value={f.name} onChange={e=>set('name',e.target.value)} placeholder="Your full name" autoComplete="name"/></label>
  <label>Email<input type="email" value={f.email} onChange={e=>set('email',e.target.value)} placeholder="you@example.com" autoComplete="email"/></label>
  <label>Phone<input value={f.phone} onChange={e=>set('phone',e.target.value)} placeholder="03xx xxxxxxx" autoComplete="tel"/></label>
  <label>Notes (optional)<input value={f.notes} onChange={e=>set('notes',e.target.value)} placeholder="Anything we should know?"/></label></div>
  <p className="small muted">Your details are used only for this appointment. Demo data stays in this browser.</p></>}
 {step===5&&<><h3>5. Review &amp; confirm</h3><div className="summary">
  <p><span>Service</span><b>{svcName(f.service)}</b></p><p><span>Dentist</span><b>{docName(f.doctor)}</b></p>
  <p><span>Type</span><b>{f.mode}</b></p><p><span>When</span><b>{fmtDate(f.date)} · {f.time}</b></p>
  <p><span>Patient</span><b>{f.name}</b></p><p><span>Contact</span><b>{f.phone} · {f.email}</b></p>
  {f.notes&&<p><span>Notes</span><b>{f.notes}</b></p>}</div>
  <p className="muted">Status after booking: <b className="goldt">Requested</b> — the clinic confirms during opening hours. Pricing is confirmed transparently at the clinic.</p></>}
 {err&&<p className="error" role="alert">{err}</p>}
 <div className="booknav">
  {step>1?<button className="btn outline" onClick={()=>setStep(s=>s-1)}>← Back</button>:<Link className="btn outline" to="/services">← Services</Link>}
  {step<5?<button className="btn gold lg" onClick={next}>Continue →</button>
        :<button className="btn gold lg" disabled={busy} onClick={confirm}>{busy?'Booking…':'Confirm Booking'}</button>}
 </div>
 <p className="small muted center">Prefer to talk? Call <a href={PHONE_LINK}>{PHONE}</a></p>
 </div></div></main>
}
