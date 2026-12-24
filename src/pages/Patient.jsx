import React,{useState} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {svcName,docName,fmtDate,PHONE,PHONE_LINK} from '../data';
import {Icon} from '../components';
import {useStore,uid} from '../store';
import {Shell,Kpi,Status} from './Dash';
import {Slots,nextDays} from './Booking';

const GROUPS=[{label:'Care',items:[['overview','Overview','home'],['appointments','Appointments','cal'],['video','Video Consultations','video'],['records','Treatment Records','doc'],['prescriptions','Prescriptions','doc']]},
{label:'Account',items:[['billing','Billing','card'],['messages','Messages','chat'],['notifications','Notifications','bell'],['profile','Profile & Settings','user'],['help','Help','heart']]}];

export default function Patient(){
 const {state,update,log,notify,session,mode,thread}=useStore();const nav=useNavigate();
 const [tab,setTab]=useState('overview'),[toast,setToast]=useState(''),[resched,setResched]=useState(null),[rd,setRd]=useState(''),[rt,setRt]=useState('');
 const [fam,setFam]=useState({name:'',relation:'',phone:''}),[msg,setMsg]=useState('');
 const mine=state.appointments;const upcoming=mine.filter(a=>['Requested','Confirmed'].includes(a.status));
 const say=t=>{setToast(t);setTimeout(()=>setToast(''),3500)};
 const act=(id,fn,label)=>{update(s=>{const a=s.appointments.find(x=>x.id===id);if(a){fn(a);log(s,label+' '+a.ref);notify(s,label,`${svcName(a.service)} · ${fmtDate(a.date)} ${a.time}`,'patient:'+a.email.toLowerCase())}});say(label+' ✓')};
 const Appt=({a})=><article className="card appt"><div className="apptmain">
   <div><b>{svcName(a.service)}</b> <Status s={a.status}/>{a.demo&&<span className="demotag">DEMO</span>}
   <p className="muted small">{docName(a.doctor)} · {a.mode} · Ref {a.ref}</p>
   <p><Icon n="cal" s={15}/> {fmtDate(a.date)} · {a.time}</p>{a.notes&&<p className="muted small">{a.notes}</p>}</div>
   <div className="apptact">
    {a.mode==='Video'&&['Requested','Confirmed'].includes(a.status)&&<Link className="btn gold sm" to={'/video/'+a.id}>Join Video</Link>}
    {['Requested','Confirmed'].includes(a.status)&&<><button className="btn outline sm" onClick={()=>{setResched(a.id);setRd('');setRt('')}}>Reschedule</button>
    <button className="btn danger sm" onClick={()=>act(a.id,x=>x.status='Cancelled','Appointment cancelled')}>Cancel</button></>}
    <Link className="btn outline sm" to={`/book?service=${a.service}&doctor=${a.doctor==='first-available'?'':a.doctor}`}>Book Again</Link>
   </div></div>
   {resched===a.id&&<div className="resched"><h4>Pick a new day &amp; time (Mon–Sat, Sunday closed)</h4>
    <div className="days">{nextDays(14).map(d=>{const sun=d.getDay()===0,v=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
     return <button key={v} disabled={sun} className={rd===v?'on':''} onClick={()=>setRd(v)}><small>{d.toLocaleDateString('en-GB',{weekday:'short'})}</small><b>{d.getDate()}</b><small>{sun?'Closed':d.toLocaleDateString('en-GB',{month:'short'})}</small></button>})}</div>
    {rd&&<Slots value={rt} onPick={setRt} taken={[...state.appointments.filter(x=>x.date===rd&&x.status!=='Cancelled'&&x.doctor===a.doctor&&x.id!==a.id).map(x=>x.time),...((state.availability?.[a.doctor]?.blocked||[]).filter(b=>b.startsWith(rd+'|')).map(b=>b.split('|')[1]))]}/>}
    <div className="ctas left"><button className="btn gold sm" disabled={!rd||!rt} onClick={()=>{act(a.id,x=>{x.date=rd;x.time=rt;x.status='Requested'},'Appointment rescheduled');setResched(null)}}>Confirm Reschedule</button>
    <button className="btn outline sm" onClick={()=>setResched(null)}>Close</button></div></div>}
  </article>;
 return <Shell title="Patient Portal" groups={GROUPS} active={tab} setActive={setTab} searchPh="Search appointments…"
   onSearch={q=>{setTab('appointments');say(q?`Showing appointments — use filters for “${q}”`:'Appointments')}} badgeMap={{notifications:state.notifications.filter(n=>!n.read).length,messages:state.patientMessages.filter(m=>!m.read).length}}>
  {toast&&<div className="toast" role="status">{toast}</div>}
  <p className="demoline">Demo patient portal{session?` — ${session.name}`:''} · {mode==='offline'?'offline demo mode — data stays in this browser.':mode==='checking'?'connecting to the clinic…':'bookings, messages and status updates sync with the clinic in real time.'}</p>
  {tab==='overview'&&<><div className="kpis">
    <Kpi icon="cal" label="Upcoming Appointments" value={upcoming.length}/>
    <Kpi icon="video" label="Video Consultations" value={mine.filter(a=>a.mode==='Video'&&a.status!=='Cancelled').length}/>
    <Kpi icon="check" label="Completed Visits" value={mine.filter(a=>a.status==='Completed').length}/>
    <Kpi icon="bell" label="Unread Notifications" value={state.notifications.filter(n=>!n.read).length}/></div>
   <div className="dashgrid"><section className="panel"><div className="panelhead"><h2>Next Appointments</h2><Link to="/book" className="btn gold sm">Book New</Link></div>
    {upcoming.slice(0,3).map(a=><Appt key={a.id} a={a}/>)}
    {!upcoming.length&&<p className="muted">No upcoming appointments. <Link to="/book">Book your visit →</Link></p>}</section>
   <section className="panel"><h2>Quick Actions</h2><div className="quick">
    <Link to="/book">Book Appointment</Link><button onClick={()=>setTab('video')}>Join Video Consultation</button>
    <button onClick={()=>setTab('records')}>Treatment Records</button><button onClick={()=>setTab('messages')}>Message Clinic</button>
    <a href={PHONE_LINK}>Call {PHONE}</a></div>
    <h3 className="mt">Clinic Hours</h3><p>Mon–Sat: 2:00 PM – 9:00 PM<br/>Sunday: Closed · Lahore</p></section></div></>}
  {tab==='appointments'&&<section className="panel"><div className="panelhead"><h2>My Appointments</h2><Link to="/book" className="btn gold sm">Book New Appointment</Link></div>
   {mine.map(a=><Appt key={a.id} a={a}/>)}
   {!mine.length&&<p className="muted">No appointments yet.</p>}</section>}
  {tab==='video'&&<section className="panel"><h2>Video Consultations</h2>
   {mine.filter(a=>a.mode==='Video').map(a=><Appt key={a.id} a={a}/>)}
   {!mine.some(a=>a.mode==='Video')&&<p className="muted">No video consultations yet. <Link to="/book">Book a video consultation →</Link></p>}
   <p className="small muted">Demo video room: your camera preview stays on your device; no call is transmitted.</p></section>}
  {tab==='records'&&<section className="panel"><h2>Treatment Records <span className="demotag">DEMO</span></h2>
   {mine.filter(a=>a.status==='Completed').map(a=><div className="rowline" key={a.id}><div><b>{svcName(a.service)}</b><p className="muted small">{docName(a.doctor)} · {fmtDate(a.date)}</p></div><Status s={a.status}/></div>)}
   <div className="rowline"><div><b>Demo record</b><p className="muted small">Sample treatment note shown for demonstration. Real records are confirmed by the clinic.</p></div><span className="demotag">DEMO</span></div></section>}
  {tab==='prescriptions'&&<section className="panel"><h2>Prescriptions <span className="demotag">DEMO</span></h2>
   <div className="empty"><p>No prescriptions in this demo. Prescriptions issued by your dentist at the clinic will appear here in the live system.</p>
   <Link className="btn outline" to="/book">Book a Visit</Link></div></section>}
  {tab==='billing'&&<section className="panel"><h2>Billing <span className="demotag">DEMO</span></h2>
   <p className="muted">At this time, we do not accept insurance coverage. We offer transparent pricing and flexible payment options for all our services. Amounts are confirmed at the clinic — no charges are shown in this demo.</p>
   {mine.map(a=><div className="rowline" key={a.id}><div><b>{svcName(a.service)}</b><p className="muted small">{fmtDate(a.date)} · Ref {a.ref}</p></div><span>To confirm at clinic</span></div>)}</section>}
  {tab==='messages'&&<section className="panel"><h2>Messages</h2>
   {state.patientMessages.map(m=><div className="msg bot block" key={m.id}><b>{m.from}</b><br/>{m.text}</div>)}
   <form className="chatfoot inpanel" onSubmit={e=>{e.preventDefault();if(!msg.trim())return;
     update(s=>{s.live.push({id:uid('lv'),from:'patient',fromRole:'patient',fromId:thread,thread,patientName:session?.name||'Patient',text:msg,at:new Date().toISOString(),seen:true});s.patientMessages.unshift({id:uid('m'),from:'You',fromRole:'patient',fromId:thread,thread,text:msg,at:new Date().toISOString(),read:true});log(s,'Patient message sent')});
     setMsg('');say('Message sent to clinic inbox ✓')}}>
    <input value={msg} onChange={e=>setMsg(e.target.value)} placeholder="Message the clinic…" aria-label="Message the clinic"/>
    <button className="btn gold sm">Send</button></form></section>}
  {tab==='notifications'&&<section className="panel"><div className="panelhead"><h2>Notifications</h2>
   <button className="btn outline sm" onClick={()=>update(s=>s.notifications.forEach(n=>n.read=true))}>Mark All Read</button></div>
   {state.notifications.map(n=><div className="rowline" key={n.id}><div><b>{n.title}</b>{!n.read&&<span className="badge">new</span>}<p className="muted small">{n.body}</p></div>
    <small className="muted">{new Date(n.at).toLocaleString()}</small></div>)}
   {!state.notifications.length&&<p className="muted">No notifications.</p>}</section>}
  {tab==='profile'&&<div className="dashgrid"><section className="panel"><h2>Profile &amp; Settings</h2>
   <form onSubmit={e=>{e.preventDefault();say('Profile saved ✓')}}>
    {['name','email','phone','city'].map(k=><label key={k}>{k[0].toUpperCase()+k.slice(1)}
     <input value={state.profile[k]} onChange={e=>update(s=>s.profile[k]=e.target.value)}/></label>)}
    <button className="btn gold">Save Profile</button></form>
   <button className="btn danger mt" onClick={()=>{if(confirm('Clear cached demo data in this browser?')){localStorage.removeItem('dental-prestige-v4');location.reload()}}}>Clear Browser Cache</button></section>
   <section className="panel"><h2>Family Members</h2>
    {state.family.map(f=><div className="rowline" key={f.id}><div><b>{f.name}</b><p className="muted small">{f.relation} · {f.phone}</p></div>
     <button className="btn danger sm" onClick={()=>update(s=>s.family=s.family.filter(x=>x.id!==f.id))}>Remove</button></div>)}
    <form onSubmit={e=>{e.preventDefault();if(!fam.name.trim())return;update(s=>s.family.push({id:uid('f'),...fam}));setFam({name:'',relation:'',phone:''});say('Family member added ✓')}}>
     <label>Name<input value={fam.name} onChange={e=>setFam({...fam,name:e.target.value})} placeholder="Family member name"/></label>
     <label>Relation<input value={fam.relation} onChange={e=>setFam({...fam,relation:e.target.value})} placeholder="e.g. Father"/></label>
     <label>Phone<input value={fam.phone} onChange={e=>setFam({...fam,phone:e.target.value})} placeholder="03xx xxxxxxx"/></label>
     <button className="btn gold">Add Family Member</button></form></section></div>}
  {tab==='help'&&<section className="panel prose"><h2>Help &amp; Support</h2>
   <p><b>Opening hours:</b> Mon–Sat 2:00 PM – 9:00 PM · Sunday closed · Lahore</p>
   <p><b>Call:</b> <a href={PHONE_LINK}>{PHONE}</a></p>
   <p>Reschedule or cancel from Appointments. For urgent dental pain, please call the clinic so a dentist can advise you directly.</p>
   <div className="ctas left"><Link className="btn gold" to="/faq">Read FAQ</Link><Link className="btn outline" to="/contact">Contact Us</Link></div></section>}
 </Shell>
}
