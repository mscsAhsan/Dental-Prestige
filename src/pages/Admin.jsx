import React,{useMemo,useState} from 'react';
import {Link} from 'react-router-dom';
import {SERVICES,DOCTORS,REVIEWS,svcName,docName,fmtDate} from '../data';
import {Icon,Stars,Avatar,ConnPill} from '../components';
import {useStore,uid} from '../store';
import {Shell,Kpi,Status} from './Dash';

const GROUPS=[{label:'Manage',items:[['overview','Overview','chart'],['appointments','Appointments','cal'],['patients','Patients','users'],['doctors','Doctors','user'],['services','Services','sparkle']]},
{label:'Engage',items:[['chat','Live Chat & Enquiries','chat'],['reviews','Reviews','star'],['billing','Billing','card']]},
{label:'System',items:[['settings','Website Settings','settings'],['activity','Activity Log','doc']]}];
const PAGE=6;


function HealthPanel({mode,health,refreshHealth}){
 const h=health;
 return <section className="panel healthpanel"><div className="panelhead"><h2>Database &amp; Connection</h2>
  <span className="healthact"><ConnPill compact/>
  <button className="btn outline sm" onClick={refreshHealth}>Re-check</button></span></div>
  {!h?<p className="muted">{mode==='checking'?'Checking connection…':'No health data yet — tap Re-check. If this persists, the API is unreachable (static hosting or a failed deploy).'}</p>
  :<><div className="healthgrid">
   <p><span>API</span><b>{h.ok?'Up':'Up — database error ('+(h.error||'unknown')+')'}</b></p>
   <p><span>Store</span><b>{h.store==='turso'?'Turso (libSQL)':h.store==='memory'?'In-memory (temporary)':'Local file'}</b></p>
   <p><span>Turso URL env</span><b>{h.env?.url?'Present ('+h.env.urlVar+')':'Missing'}</b></p>
   <p><span>Turso token env</span><b>{h.env?.token?'Present ('+h.env.tokenVar+')':'Missing'}</b></p>
   <p><span>Mode</span><b>{h.mode}{h.vercel?' · Vercel':''}</b></p>
   <p><span>Data version</span><b>{h.version??'—'}</b></p>
  </div>
  {h.store==='memory'&&<p className="healthwarn">⚠ The API is running but no Turso database is connected, so data is temporary and will not sync reliably across devices.
   Fix: in <b>Vercel → Project → Settings → Environment Variables</b> add <code>TURSO_DATABASE_URL</code> and <code>TURSO_AUTH_TOKEN</code>
   (aliases <code>TURSO_URL</code>/<code>TURSO_TOKEN</code> also work), then <b>redeploy</b> — env changes only apply to new deployments.
   Verify at <code>/api/health</code>: it should show <code>"turso":true</code>.</p>}
  {h.ok&&h.turso&&<p className="healthok">✓ Live database connected — bookings, chat and status changes sync across devices.</p>}
  {!h.ok&&h.hint&&<p className="healthwarn">⚠ {h.hint}</p>}
  </>}
 </section>;
}

export default function Admin(){
 const {state,update,log,notify,presence,mode,health,refreshHealth,resetDemo}=useStore();
 const [tab,setTab]=useState('overview'),[toast,setToast]=useState(''),[q,setQ]=useState(''),[filter,setFilter]=useState('All'),[sort,setSort]=useState('date'),[page,setPage]=useState(1),[detail,setDetail]=useState(null);
 const [reply,setReply]=useState(''),[ann,setAnn]=useState(state.announcement.text),[threadSel,setThreadSel]=useState(null);
 const say=t=>{setToast(t);setTimeout(()=>setToast(''),3500)};
 const setStatus=(a,status)=>{update(s=>{const x=s.appointments.find(y=>y.id===a.id);if(x){x.status=status;log(s,`Appointment ${x.ref} → ${status}`);notify(s,'Appointment '+status.toLowerCase(),`${svcName(x.service)} · ${fmtDate(x.date)} ${x.time} · Ref ${x.ref}`,'patient:'+x.email.toLowerCase())}});say(`${a.ref} → ${status} ✓`);setDetail(d=>d&&d.id===a.id?{...d,status}:d)};
 const assign=(a,doc)=>{update(s=>{const x=s.appointments.find(y=>y.id===a.id);if(x){x.doctor=doc;log(s,`Appointment ${x.ref} assigned to ${docName(doc)}`)}});say('Doctor assigned ✓');setDetail(d=>d&&d.id===a.id?{...d,doctor:doc}:d)};
 const toggle=(key,id,label)=>{update(s=>{const arr=s[key];const i=arr.indexOf(id);if(i>=0)arr.splice(i,1);else arr.push(id);log(s,`${label} ${i>=0?'shown':'hidden'} on website`)});say(label+' visibility updated ✓')};
 let appts=state.appointments.filter(a=>(filter==='All'||a.status===filter)&&(a.patient+' '+a.ref+' '+svcName(a.service)+' '+docName(a.doctor)).toLowerCase().includes(q.toLowerCase()));
 appts=[...appts].sort((a,b)=>sort==='patient'?a.patient.localeCompare(b.patient):sort==='status'?a.status.localeCompare(b.status):(a.date+a.time).localeCompare(b.date+b.time));
 const pages=Math.max(1,Math.ceil(appts.length/PAGE));const pageItems=appts.slice((page-1)*PAGE,page*PAGE);
 const patients=useMemo(()=>{const m={};state.appointments.forEach(a=>{m[a.email]=m[a.email]||{name:a.patient,email:a.email,phone:a.phone,visits:0,last:a.date};m[a.email].visits++;if(a.date>m[a.email].last)m[a.email].last=a.date});return Object.values(m)},[state]);
 const byStatus=['Requested','Confirmed','Completed','Cancelled'].map(s=>[s,state.appointments.filter(a=>a.status===s).length]);
 const maxBar=Math.max(1,...byStatus.map(x=>x[1]));
 const unreadEnq=state.enquiries.filter(e=>!e.read).length;
 const ApptRow=({a})=><div className="rowline wrap-row"><div className="grow"><b>{a.patient}</b> <Status s={a.status}/>{a.demo&&<span className="demotag">DEMO</span>}
   <p className="muted small">{svcName(a.service)} · {docName(a.doctor)} · {a.mode}</p>
   <p className="small">{fmtDate(a.date)} · {a.time} · Ref {a.ref}</p></div>
  <div className="apptact">
   <button className="btn outline sm" onClick={()=>setDetail(a)}>Details</button>
   {a.status==='Requested'&&<button className="btn gold sm" onClick={()=>setStatus(a,'Confirmed')}>Confirm</button>}
   {['Requested','Confirmed'].includes(a.status)&&<><button className="btn outline sm" onClick={()=>setStatus(a,'Completed')}>Complete</button>
   <button className="btn danger sm" onClick={()=>setStatus(a,'Cancelled')}>Cancel</button></>}
   {a.mode==='Video'&&<Link className="btn outline sm" to={'/video/'+a.id}>Join Video</Link>}
  </div></div>;
 return <Shell title="Admin Dashboard" groups={GROUPS} active={tab} setActive={t=>{setTab(t);setPage(1)}} searchPh="Search appointments, patients…"
   onSearch={v=>{setQ(v);setTab('appointments');setPage(1)}} badgeMap={{chat:unreadEnq,appointments:state.appointments.filter(a=>a.status==='Requested').length}}>
  {toast&&<div className="toast" role="status">{toast}</div>}
  <p className="demoline">Demo admin — {mode==='offline'?'offline demo mode — changes stay in this browser.':mode==='checking'?'connecting to the database…':mode==='polling'?'live (polling): bookings, chat and visibility sync across devices within ~3 seconds.':'live: bookings, chat and visibility sync instantly across devices.'} No real patient data.</p>
  {tab==='overview'&&<><div className="kpis">
   <Kpi icon="cal" label="Total Appointments" value={state.appointments.length}/>
   <Kpi icon="bell" label="Awaiting Confirmation" value={state.appointments.filter(a=>a.status==='Requested').length}/>
   <Kpi icon="users" label="Patients (Demo)" value={patients.length}/>
   <Kpi icon="mail" label="Unread Enquiries" value={unreadEnq}/></div>
  <div className="dashgrid"><section className="panel"><h2>Appointments by Status</h2>
   {byStatus.map(([s,n])=><div className="barrow" key={s}><span>{s}</span><div className="bar"><i style={{width:(n/maxBar*100)+'%'}}/></div><b>{n}</b></div>)}
   <h3 className="mt">Services Offered</h3><p className="muted">{SERVICES.length-state.hiddenServices.length} of {SERVICES.length} visible · {DOCTORS.length-state.hiddenDoctors.length} of {DOCTORS.length} dentists visible</p></section>
  <section className="panel"><div className="panelhead"><h2>Latest Appointments</h2><button className="btn outline sm" onClick={()=>setTab('appointments')}>View All</button></div>
   {state.appointments.slice(0,4).map(a=><ApptRow key={a.id} a={a}/>)}</section></div></>}
  {tab==='appointments'&&<section className="panel"><div className="panelhead"><h2>Appointments</h2><Link className="btn gold sm" to="/book">New Booking</Link></div>
   <div className="toolbar"><label className="searchfield"><Icon n="search" s={17}/><input value={q} onChange={e=>{setQ(e.target.value);setPage(1)}} placeholder="Search patient, ref, service, doctor…" aria-label="Search appointments"/></label>
    <label className="inline-label">Status<select value={filter} onChange={e=>{setFilter(e.target.value);setPage(1)}}>{['All','Requested','Confirmed','Completed','Cancelled'].map(s=><option key={s}>{s}</option>)}</select></label>
    <label className="inline-label">Sort<select value={sort} onChange={e=>setSort(e.target.value)}><option value="date">Date</option><option value="patient">Patient</option><option value="status">Status</option></select></label></div>
   {pageItems.map(a=><ApptRow key={a.id} a={a}/>)}
   {!appts.length&&<p className="muted">No appointments match.</p>}
   <div className="pager"><button className="btn outline sm" disabled={page<=1} onClick={()=>setPage(p=>p-1)}>← Prev</button>
    <span>Page {page} of {pages} · {appts.length} appointments</span>
    <button className="btn outline sm" disabled={page>=pages} onClick={()=>setPage(p=>p+1)}>Next →</button></div></section>}
  {tab==='patients'&&<section className="panel"><h2>Patients <span className="demotag">DEMO</span></h2>
   {patients.map(p=><div className="rowline" key={p.email}><Avatar name={p.name} size={44}/><div className="grow"><b>{p.name}</b><p className="muted small">{p.email} · {p.phone}</p></div>
    <span className="small">{p.visits} appointment(s) · last {fmtDate(p.last)}</span></div>)}
   {!patients.length&&<p className="muted">No patients yet.</p>}</section>}
  {tab==='doctors'&&<section className="panel"><h2>Doctors — Website Visibility</h2>
   {DOCTORS.map(d=>{const hidden=state.hiddenDoctors.includes(d.id);return <div className="rowline" key={d.id}><Avatar name={d.name} size={44}/>
    <div className="grow"><b>{d.name}</b><p className="muted small">{d.cred}</p></div><Status s={hidden?'Cancelled':'Confirmed'}/>
    <button className="btn outline sm" onClick={()=>toggle('hiddenDoctors',d.id,d.name)}>{hidden?'Show on Website':'Hide from Website'}</button></div>})}</section>}
  {tab==='services'&&<section className="panel"><h2>Services — Website Visibility</h2>
   {SERVICES.map(s=>{const hidden=state.hiddenServices.includes(s.id);return <div className="rowline" key={s.id}><span className="icobox"><Icon n={s.icon} s={20}/></span>
    <div className="grow"><b>{s.name}</b><p className="muted small">{s.cat}</p></div>
    <button className="btn outline sm" onClick={()=>toggle('hiddenServices',s.id,s.name)}>{hidden?'Show on Website':'Hide from Website'}</button></div>})}</section>}
  {tab==='chat'&&(()=>{const threads={};state.live.filter(m=>m.thread&&m.thread!=='clinic').forEach(m=>{(threads[m.thread]=threads[m.thread]||[]).push(m)});
   const list=Object.entries(threads).map(([thread,msgs])=>({thread,msgs,name:msgs.find(m=>m.patientName&&m.fromRole==='patient')?.patientName||thread}));
   const active=list.find(t=>t.thread===threadSel)||list[0];
   const onlineDocs=DOCTORS.filter(d=>presence.some(p=>p.role==='doctor'&&p.id===d.id));
   return <div className="dashgrid"><section className="panel"><h2>Live Chat Inbox</h2>
    <p className="small muted">Doctors online: {mode!=='live'?'presence shows in live (WebSocket) mode':onlineDocs.length?onlineDocs.map(d=><span key={d.id} className="presencechip"><span className="dot on"/>{d.name}</span>):'none right now'}</p>
    <div className="threadlist">{list.map(t=><button key={t.thread} className={'threadrow'+(active?.thread===t.thread?' on':'')} onClick={()=>setThreadSel(t.thread)}>
      <Avatar name={t.name} size={38}/><span className="grow"><b>{t.name}</b><small className="muted">{t.msgs[t.msgs.length-1]?.text}</small></span></button>)}
     {!list.length&&<p className="muted">No patient threads yet — live chat from the website appears here.</p>}</div>
    {active&&<><div className="chatbody inbox">{active.msgs.map(m=><div key={m.id} className={'msg '+(m.fromRole==='patient'?'bot':'me')}>{m.text}<br/><small>{m.fromRole==='patient'?active.name:m.fromRole==='doctor'?docName(m.fromId):'Clinic'}</small></div>)}</div>
    <form className="chatfoot inpanel" onSubmit={e=>{e.preventDefault();if(!reply.trim())return;
      update(s=>{s.live.push({id:uid('lv'),from:'admin',fromRole:'admin',fromId:'admin',thread:active.thread,patientName:active.name,text:reply,at:new Date().toISOString(),seen:false});
       s.patientMessages.unshift({id:uid('m'),from:'Dental Prestige',fromRole:'admin',thread:active.thread,audience:'patient:'+active.thread,text:reply,at:new Date().toISOString(),read:false});log(s,'Admin replied on live chat')});
      setReply('');say('Reply sent ✓')}}>
     <input value={reply} onChange={e=>setReply(e.target.value)} placeholder={'Reply to '+active.name+'…'} aria-label="Reply to patient"/>
     <button className="btn gold sm">Send Reply</button></form></>}</section>
   <section className="panel"><h2>Contact Enquiries {unreadEnq>0&&<span className="badge">{unreadEnq}</span>}</h2>
    {state.enquiries.map(e=><div className="rowline col" key={e.id}><div><b>{e.name}</b>{!e.read&&<span className="badge">new</span>}{e.demo&&<span className="demotag">DEMO</span>}
     <p className="muted small">{e.email} · {e.phone}</p><p>{e.message}</p></div>
     {!e.read&&<button className="btn outline sm" onClick={()=>update(s=>{const x=s.enquiries.find(y=>y.id===e.id);if(x)x.read=true})}>Mark Read</button>}</div>)}
    {!state.enquiries.length&&<p className="muted">No enquiries yet.</p>}</section></div>})()}
  {tab==='reviews'&&<section className="panel"><h2>Reviews — Show / Hide</h2>
   {REVIEWS.map((r,i)=>{const hidden=state.hiddenReviews.includes(i);return <div className="rowline" key={r.name}><div className="grow"><Stars/><p>“{r.text}”</p><p className="muted small">{r.name}{hidden?' · hidden from website':''}</p></div>
    <button className="btn outline sm" onClick={()=>toggle('hiddenReviews',i,'Review by '+r.name)}>{hidden?'Show Review':'Hide Review'}</button></div>})}</section>}
  {tab==='billing'&&<section className="panel"><h2>Billing <span className="demotag">DEMO</span></h2>
   <p className="muted">No insurance accepted. Transparent pricing confirmed at the clinic; this demo invents no amounts.</p>
   {state.appointments.map(a=><div className="rowline" key={a.id}><div className="grow"><b>{a.patient}</b><p className="muted small">{svcName(a.service)} · {fmtDate(a.date)} · Ref {a.ref}</p></div>
    <Status s={a.status}/><span>To confirm at clinic</span></div>)}</section>}
  {tab==='settings'&&<><HealthPanel mode={mode} health={health} refreshHealth={refreshHealth}/><section className="panel"><h2>Website Settings</h2>
   <label>Announcement banner<textarea rows="3" value={ann} onChange={e=>setAnn(e.target.value)} placeholder="e.g. Now open Mon–Sat 2–9 PM — book your visit today."/></label>
   <div className="ctas left"><button className="btn gold" onClick={()=>{update(s=>{s.announcement={text:ann.trim(),published:!!ann.trim()};log(s,'Announcement published')});say('Announcement published to website ✓')}}>Publish Announcement</button>
    <button className="btn outline" onClick={()=>{setAnn('');update(s=>{s.announcement={text:'',published:false};log(s,'Announcement removed')});say('Announcement removed ✓')}}>Remove Announcement</button>
    <Link className="btn outline" to="/">Preview Website</Link></div>
   <p className="small muted">Current status: {state.announcement.published?`Published — “${state.announcement.text}”`:'No announcement published.'}</p>
   <h3 className="mt">Demo Data</h3><button className="btn danger" onClick={()=>{if(confirm(mode==='offline'?'Reset demo data in this browser?':'Reset ALL demo data on the server for everyone?'))resetDemo()}}>Reset Demo Data</button></section></>}
  {tab==='activity'&&<section className="panel"><h2>Activity Log</h2>
   {state.activity.map(a=><div className="rowline" key={a.id}><span className="grow">{a.text}</span><small className="muted">{new Date(a.at).toLocaleString()}</small></div>)}
   {!state.activity.length&&<p className="muted">No activity yet.</p>}</section>}
  {detail&&<><div className="scrim" onClick={()=>setDetail(null)}/><aside className="drawer-panel" aria-label="Appointment details">
   <div className="panelhead"><h2>{detail.ref}</h2><button className="iconbtn" aria-label="Close details" onClick={()=>setDetail(null)}><Icon n="x"/></button></div>
   <Status s={detail.status}/>
   <div className="summary mt"><p><span>Patient</span><b>{detail.patient}</b></p><p><span>Contact</span><b>{detail.phone} · {detail.email}</b></p>
   <p><span>Service</span><b>{svcName(detail.service)}</b></p><p><span>Type</span><b>{detail.mode}</b></p>
   <p><span>When</span><b>{fmtDate(detail.date)} · {detail.time}</b></p>{detail.notes&&<p><span>Notes</span><b>{detail.notes}</b></p>}</div>
   <label>Assign Dentist<select value={detail.doctor} onChange={e=>assign(detail,e.target.value)}>
    <option value="first-available">First Available Dentist</option>{DOCTORS.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
   <div className="stack mt">
    {detail.status==='Requested'&&<button className="btn gold" onClick={()=>setStatus(detail,'Confirmed')}>Confirm Appointment</button>}
    {['Requested','Confirmed'].includes(detail.status)&&<><button className="btn outline" onClick={()=>setStatus(detail,'Completed')}>Mark Completed</button>
    <button className="btn danger" onClick={()=>setStatus(detail,'Cancelled')}>Cancel Appointment</button></>}
    {detail.mode==='Video'&&<Link className="btn outline" to={'/video/'+detail.id}>Join Video Consultation</Link>}
   </div></aside></>}
 </Shell>
}
