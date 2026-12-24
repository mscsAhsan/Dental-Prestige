import React,{useMemo,useState} from 'react';
import {Link,useParams,useSearchParams,Navigate} from 'react-router-dom';
import {SERVICES,DOCTORS,REVIEWS,PHONE,PHONE_LINK,EMAIL,WA} from '../data';
import {Icon,Head,Stars,Avatar,Tooth} from '../components';
import {useStore,uid} from '../store';

const visS=(st)=>SERVICES.filter(s=>!st.hiddenServices.includes(s.id));
const visD=(st)=>DOCTORS.filter(d=>!st.hiddenDoctors.includes(d.id));
export const ServiceCard=({s})=><article className="card svc reveal"><span className="icobox"><Icon n={s.icon} s={26}/></span><small className="cat">{s.cat}</small><h3>{s.name}</h3><p>{s.desc}</p>
 <div className="cardact"><Link to={'/services/'+s.id}>Details →</Link><Link className="btn outline sm" to={'/book?service='+s.id}>Book</Link></div></article>;
export const DoctorCard=({d})=><article className="card doc reveal"><Avatar name={d.name} size={72}/><h3>{d.name}</h3><p className="cred">{d.cred}</p><p className="muted small">{d.focus}</p>
 <div className="cardact"><Link to={'/team/'+d.id}>Profile →</Link><Link className="btn outline sm" to={'/book?doctor='+d.id}>Book with Doctor</Link></div></article>;

export function Home(){
 const {state}=useStore();const svcs=visS(state),docs=visD(state);const [showAllSvc,setShowAllSvc]=useState(false);const [showAllRev,setShowAllRev]=useState(false);
 const reviews=REVIEWS.filter((r,i)=>!state.hiddenReviews.includes(i));
 return <main>
 <section className="hero"><div className="wrap center">
  <span className="pill"><Icon n="heart" s={14}/> Your Calm Dental Home</span>
  <h1>Your Calm <em>Dental Home</em></h1>
  <p className="lead">Modern dentistry focused on comfort, precision, and long-term oral health.</p>
  <p className="sub">From routine care to advanced treatments, we're here to make your dental experience stress-free and reassuring.</p>
  <div className="ctas"><Link className="btn gold lg" to="/book">Book Your Appointment Now <Icon n="arrow" s={18}/></Link>
   <Link className="btn outline lg" to="/services">Explore Services</Link></div>
  <div className="stats">
   {[['sparkle','13+','Services Offered'],['award','8','Expert Dentists'],['users','100+','Happy Patients'],['star','5.0','Google Rating']].map(([i,v,l])=>
   <div className="stat" key={l}><span className="icobox"><Icon n={i} s={24}/></span><b>{v}</b><span>{l}</span></div>)}
  </div></div></section>

 <section className="section"><div className="wrap">
  <Head badge="Our Services" title="Comprehensive" gold="Dental Care" sub="From routine check-ups to advanced treatments, we offer a full range of dental services tailored to your unique needs."/>
  <div className="grid4">{(showAllSvc?svcs:svcs.slice(0,4)).map(s=><ServiceCard key={s.id} s={s}/>)}</div>
  {svcs.length>4&&<div className="center mt"><button className="btn outline lg" aria-expanded={showAllSvc} onClick={()=>setShowAllSvc(v=>!v)}>{showAllSvc?'View Less':`View All (+${svcs.length-4} more)`}</button></div>}
  <div className="notice mt"><Icon n="shield" s={22}/><div><h3>Insurance Coverage</h3><p>At this time, we do not accept insurance coverage. We offer transparent pricing and flexible payment options for all our services.</p></div></div>
 </div></section>

 <section className="section alt"><div className="wrap split">
  <div className="artbox" aria-hidden="true"><Tooth s={150}/><div className="artline"/><p>Comfort · Precision · Care</p></div>
  <div><span className="pill"><Icon n="heart" s={14}/> About Dental Prestige</span>
   <h2>Where Comfort Meets <em>Excellence</em></h2>
   <p>At Dental Prestige, we believe that exceptional dental care goes beyond technical expertise. We've created a calm, welcoming environment where modern dentistry meets genuine compassion.</p>
   <p>Our team of skilled dental professionals is dedicated to making your experience stress-free and reassuring. From routine care to advanced treatments, we focus on precision, comfort, and long-term oral health.</p>
   <ul className="checklist">{['Professional and caring dental team','Modern, aesthetic clinic environment','Comprehensive range of dental services','Focus on patient comfort and safety'].map(x=><li key={x}><Icon n="check" s={17}/>{x}</li>)}</ul>
   <Link className="btn gold" to="/about">More About Us</Link></div>
 </div></section>

 <section className="section"><div className="wrap">
  <Head badge="Our Experts" title="Meet Our" gold="Dental Team" sub="Experienced professionals dedicated to your oral health and comfort."/>
  <div className="grid4">{docs.slice(0,4).map(d=><DoctorCard key={d.id} d={d}/>)}</div>
  <div className="center mt"><Link className="btn outline lg" to="/team">Meet All 8 Dentists</Link></div>
 </div></section>

 <section className="section alt"><div className="wrap">
  <Head badge="Testimonials" title="What Our" gold="Patients Say" sub="Real reviews from our valued patients."/>
  <div className="grid3">{(showAllRev?reviews:reviews.slice(0,3)).map(r=><ReviewCard key={r.name} r={r}/>)}</div>
  {reviews.length>3&&<div className="center mt"><button className="btn outline lg" aria-expanded={showAllRev} onClick={()=>setShowAllRev(v=>!v)}>{showAllRev?'View Less':'View more reviews'}</button></div>}
 </div></section>

 <section className="section"><div className="wrap ctaband">
  <h2>Ready for a calmer dental visit?</h2><p>Mon–Sat, 2:00 PM – 9:00 PM · Lahore · Call <a href={PHONE_LINK}>{PHONE}</a></p>
  <div className="ctas"><Link className="btn gold lg" to="/book">Book Your Appointment Now</Link><a className="btn outline lg" href={WA} target="_blank" rel="noreferrer">WhatsApp Us</a></div>
 </div></section>
 </main>
}
export const ReviewCard=({r})=><article className="card review reveal"><Stars/><p>“{r.text}”</p><div className="revwho"><Avatar name={r.name} size={42}/><div><b>{r.name}</b><small>Google Review</small></div></div></article>;

export function ServicesPage(){
 const {state}=useStore();const [q,setQ]=useState(''),[cat,setCat]=useState('All');
 const all=visS(state);const cats=['All',...new Set(all.map(s=>s.cat))];
 const list=all.filter(s=>(cat==='All'||s.cat===cat)&&(s.name+' '+s.desc).toLowerCase().includes(q.toLowerCase()));
 return <main className="section page"><div className="wrap">
 <Head badge="Our Services" title="Comprehensive" gold="Dental Care" sub="Search or filter our 13 services. Pricing is confirmed transparently at the clinic — no surprises."/>
 <div className="toolbar"><label className="searchfield"><Icon n="search" s={18}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search services…" aria-label="Search services"/></label>
  <div className="chips">{cats.map(c=><button key={c} className={cat===c?'on':''} onClick={()=>setCat(c)}>{c}</button>)}</div></div>
 {list.length?<div className="grid3">{list.map(s=><ServiceCard key={s.id} s={s}/>)}</div>
  :<div className="empty"><p>No services match “{q}”.</p><button className="btn outline" onClick={()=>{setQ('');setCat('All')}}>Clear Search</button></div>}
 <div className="notice mt"><Icon n="shield" s={22}/><div><h3>Insurance &amp; Payment</h3><p>At this time, we do not accept insurance coverage. We offer transparent pricing and flexible payment options for all our services.</p></div></div>
 </div></main>
}
export function ServiceDetail(){
 const {id}=useParams();const {state}=useStore();const s=SERVICES.find(x=>x.id===id);
 if(!s||state.hiddenServices.includes(id))return <Navigate to="/services" replace/>;
 const others=visS(state).filter(x=>x.id!==id).slice(0,3);
 return <main className="section page"><div className="wrap">
 <Link className="back" to="/services">← All Services</Link>
 <div className="split mt"><div><span className="icobox big"><Icon n={s.icon} s={34}/></span><small className="cat">{s.cat}</small>
  <h1 className="pageh">{s.name}</h1><p className="lead2">{s.desc}.</p><p>{s.detail}</p>
  <ul className="checklist"><li><Icon n="check" s={17}/>Calm, comfort-first approach</li><li><Icon n="check" s={17}/>Transparent pricing confirmed at the clinic</li><li><Icon n="check" s={17}/>Mon–Sat, 2:00 PM – 9:00 PM</li></ul>
  <div className="ctas left"><Link className="btn gold lg" to={'/book?service='+s.id}>Book This Service</Link><a className="btn outline lg" href={PHONE_LINK}>Call {PHONE}</a></div></div>
  <div className="artbox" aria-hidden="true"><Tooth s={130}/><p>{s.name}</p></div></div>
 <h2 className="mt2">You may also <em>need</em></h2><div className="grid3">{others.map(x=><ServiceCard key={x.id} s={x}/>)}</div>
 </div></main>
}
export function TeamPage(){
 const {state}=useStore();const [q,setQ]=useState('');
 const docs=visD(state).filter(d=>(d.name+' '+d.cred+' '+d.focus).toLowerCase().includes(q.toLowerCase()));
 return <main className="section page"><div className="wrap">
 <Head badge="Our Experts" title="Meet Our" gold="Dental Team" sub="Experienced professionals dedicated to your oral health and comfort. Book directly with the dentist of your choice, or choose first available."/>
 <div className="toolbar center-t"><label className="searchfield"><Icon n="search" s={18}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search dentists…" aria-label="Search dentists"/></label></div>
 {docs.length?<div className="grid4">{docs.map(d=><DoctorCard key={d.id} d={d}/>)}</div>
 :<div className="empty"><p>No dentists match “{q}”.</p><button className="btn outline" onClick={()=>setQ('')}>Clear Search</button></div>}
 </div></main>
}
export function DoctorProfile(){
 const {id}=useParams();const {state}=useStore();const d=DOCTORS.find(x=>x.id===id);
 if(!d||state.hiddenDoctors.includes(id))return <Navigate to="/team" replace/>;
 return <main className="section page"><div className="wrap narrow">
 <Link className="back" to="/team">← All Dentists</Link>
 <div className="card profile mt"><Avatar name={d.name} size={110}/><h1 className="pageh">{d.name}</h1><p className="cred">{d.cred}</p><p className="muted">{d.focus}</p>
 <p>At Dental Prestige, {d.name} is part of a team dedicated to making your experience stress-free and reassuring — with a focus on precision, comfort, and long-term oral health.</p>
 <div className="ctas"><Link className="btn gold lg" to={'/book?doctor='+d.id}>Book with {d.name.split(' ').slice(-1)[0]}</Link><Link className="btn outline lg" to="/team">View Full Team</Link></div></div>
 </div></main>
}
export function AboutPage(){
 const cards=[['heart','Patient Comfort','We prioritize your comfort at every step of your dental journey.'],['sparkle','Modern Equipment','State-of-the-art technology for precise and effective treatments.'],['shield','Hygienic Environment','Strict sterilization protocols for your safety and peace of mind.'],['clock','Convenient Hours','Evening appointments available to fit your busy schedule.']];
 return <main className="section page"><div className="wrap">
 <Head badge="About Dental Prestige" title="Where Comfort Meets" gold="Excellence"/>
 <div className="split"><div>
  <p className="lead2">At Dental Prestige, we believe that exceptional dental care goes beyond technical expertise. We've created a calm, welcoming environment where modern dentistry meets genuine compassion.</p>
  <p>Our team of skilled dental professionals is dedicated to making your experience stress-free and reassuring. From routine care to advanced treatments, we focus on precision, comfort, and long-term oral health.</p>
  <ul className="checklist">{['Professional and caring dental team','Modern, aesthetic clinic environment','Comprehensive range of dental services','Focus on patient comfort and safety'].map(x=><li key={x}><Icon n="check" s={17}/>{x}</li>)}</ul>
  <div className="ctas left"><Link className="btn gold lg" to="/book">Book Your Appointment Now</Link><Link className="btn outline lg" to="/team">Meet the Team</Link></div></div>
  <div className="artbox" aria-hidden="true"><Tooth s={150}/><p>Your Calm Dental Home · Lahore</p></div></div>
 <div className="grid4 mt2">{cards.map(([i,t,d])=><article className="card reveal" key={t}><span className="icobox"><Icon n={i} s={26}/></span><h3>{t}</h3><p>{d}</p></article>)}</div>
 </div></main>
}
export function ReviewsPage(){
 const {state}=useStore();const [more,setMore]=useState(false);
 const list=REVIEWS.map((r,i)=>({...r,i})).filter(r=>!state.hiddenReviews.includes(r.i));
 const shown=more?list:list.slice(0,6);
 return <main className="section page"><div className="wrap">
 <Head badge="Testimonials" title="What Our" gold="Patients Say" sub="Real reviews from our valued patients."/>
 <div className="grid3">{shown.map(r=><ReviewCard key={r.name} r={r}/>)}</div>
 {list.length>6&&<div className="center mt"><button className="btn outline lg" onClick={()=>setMore(v=>!v)}>{more?'View Less':`View More Reviews (${list.length-6} more)`}</button></div>}
 </div></main>
}
export function ContactPage(){
 const {update,log,notify}=useStore();const [f,setF]=useState({name:'',email:'',phone:'',message:''}),[done,setDone]=useState(false),[err,setErr]=useState('');
 const submit=e=>{e.preventDefault();
  if(!f.name.trim()||!/^\S+@\S+\.\S+$/.test(f.email)||f.phone.replace(/\D/g,'').length<10||!f.message.trim()){setErr('Please complete all fields with a valid email and phone number.');return}
  update(s=>{s.enquiries.unshift({id:uid('enq'),...f,at:new Date().toISOString(),read:false});log(s,'Contact enquiry from '+f.name);notify(s,'Enquiry received','Thank you — the clinic will reply during opening hours (Mon–Sat 2–9 PM).')});
  setDone(true)};
 return <main className="section page"><div className="wrap">
 <Head badge="Contact & Appointments" title="Ready to Transform" gold="Your Smile?" sub="Schedule your consultation today and take the first step toward the beautiful, healthy smile you deserve."/>
 <div className="split">
  <div className="stack">
   {[['phone','Call Us',PHONE,PHONE_LINK],['mail','Email Us',EMAIL,'mailto:'+EMAIL],['clock','Opening Hours','Mon–Sat: 2:00 PM – 9:00 PM · Sunday: Closed',null],['pin','Location','Lahore',null]].map(([i,t,v,href])=>
   <div className="card rowcard" key={t}><span className="icobox"><Icon n={i} s={24}/></span><div><h3>{t}</h3>{href?<a href={href}>{v}</a>:<p>{v}</p>}</div></div>)}
   <a className="btn wa lg" href={WA} target="_blank" rel="noreferrer">Chat on WhatsApp</a>
  </div>
  <div className="card formcard"><h2>Send a <em>Message</em></h2>
   {done?<div className="success"><Icon n="check" s={34}/><h3>Message sent</h3><p>Thank you, {f.name.split(' ')[0]}. Your enquiry is in the clinic inbox (demo) — we reply during opening hours, Mon–Sat 2:00 PM – 9:00 PM.</p>
    <button className="btn outline" onClick={()=>{setDone(false);setF({name:'',email:'',phone:'',message:''})}}>Send Another Message</button></div>
   :<form onSubmit={submit} noValidate>
    <label>Full Name<input value={f.name} onChange={e=>setF({...f,name:e.target.value})} placeholder="Your full name" autoComplete="name"/></label>
    <label>Email<input type="email" value={f.email} onChange={e=>setF({...f,email:e.target.value})} placeholder="you@example.com" autoComplete="email"/></label>
    <label>Phone<input value={f.phone} onChange={e=>setF({...f,phone:e.target.value})} placeholder="03xx xxxxxxx" autoComplete="tel"/></label>
    <label>Message<textarea rows="4" value={f.message} onChange={e=>setF({...f,message:e.target.value})} placeholder="How can we help?"/></label>
    {err&&<p className="error" role="alert">{err}</p>}
    <button className="btn gold lg full">Send Message</button>
    <p className="small muted">Privacy: your details are used only to respond to your enquiry. In this demo they are stored only in your browser and shown in the Admin inbox.</p>
   </form>}
  </div></div></div></main>
}
export function FaqPage(){
 const faqs=[['What are your opening hours?','Monday to Saturday, 2:00 PM – 9:00 PM. Sunday is closed. Evening appointments are available to fit your busy schedule.'],
 ['Where is Dental Prestige located?','We are in Lahore. Call '+PHONE+' and our team will guide you.'],
 ['How do I book an appointment?','Tap Book Now, choose a service and a dentist (or first available), pick a day Monday–Saturday and a time between 2:00 PM and 9:00 PM, and confirm. You will receive a booking reference.'],
 ['Do you offer video consultations?','Yes — choose “Video” when booking. You can join from your patient portal at your appointment time.'],
 ['Do you accept insurance?','At this time, we do not accept insurance coverage. We offer transparent pricing and flexible payment options for all our services.'],
 ['What services do you offer?','13 services: scaling and polishing, teeth whitening, implants, clear aligners, fillings, pit and fissure sealants, simple and surgical extractions, root canal treatments, crowns and bridge, dentures, veneers and metal braces. See the Services page.'],
 ['I have dental pain — what should I do?','Please call us on '+PHONE+' during opening hours (Mon–Sat 2:00 PM–9:00 PM) so a dentist can advise you directly. For a medical emergency, seek urgent care.']];
 const [open,setOpen]=useState(0);
 return <main className="section page"><div className="wrap narrow">
 <Head badge="FAQ" title="Common" gold="Questions"/>
 {faqs.map(([q,a],i)=><div className="faq" key={q}><button aria-expanded={open===i} onClick={()=>setOpen(open===i?-1:i)}>{q}<Icon n="chev" s={18}/></button>{open===i&&<p>{a}</p>}</div>)}
 <div className="center mt"><Link className="btn gold lg" to="/book">Book Your Appointment Now</Link></div>
 </div></main>
}
export function SearchPage(){
 const [sp]=useSearchParams();const {state}=useStore();const q=(sp.get('q')||'').toLowerCase();
 const svcs=visS(state).filter(s=>(s.name+' '+s.desc).toLowerCase().includes(q));
 const docs=visD(state).filter(d=>(d.name+' '+d.cred).toLowerCase().includes(q));
 return <main className="section page"><div className="wrap">
 <Head badge="Search" title="Results for" gold={`“${sp.get('q')||''}”`}/>
 {!!svcs.length&&<><h2>Services</h2><div className="grid3">{svcs.map(s=><ServiceCard key={s.id} s={s}/>)}</div></>}
 {!!docs.length&&<><h2 className="mt2">Dentists</h2><div className="grid4">{docs.map(d=><DoctorCard key={d.id} d={d}/>)}</div></>}
 {!svcs.length&&!docs.length&&<div className="empty"><p>No services or dentists match your search.</p><Link className="btn outline" to="/services">Browse All Services</Link></div>}
 </div></main>
}
export function LegalPage({kind}){
 const priv=kind==='privacy';
 return <main className="section page"><div className="wrap narrow prose">
 <h1 className="pageh">{priv?'Privacy Policy':'Terms of Use'}</h1><p className="muted">Dental Prestige, Lahore · Last updated 2026</p>
 {priv?<><p>We collect only the details you share when booking or contacting us — your name, email, phone number and message — and use them to manage your appointment and respond to your enquiry.</p>
 <p>We do not sell your personal information. Clinical records are handled confidentially by the treating team.</p>
 <p>This demo website stores bookings, messages and portal data only in your own browser (localStorage); nothing is sent to a server. Clearing your browser storage removes it.</p>
 <p>Questions about privacy: <a href={'mailto:'+EMAIL}>{EMAIL}</a> or call <a href={PHONE_LINK}>{PHONE}</a>.</p></>
 :<><p>Appointments are requested through this website and confirmed by the clinic. Opening hours are Monday–Saturday, 2:00 PM – 9:00 PM; Sunday is closed.</p>
 <p>At this time, we do not accept insurance coverage. We offer transparent pricing and flexible payment options for all our services; final pricing is confirmed at the clinic before treatment.</p>
 <p>Online information and the demo AI assistant do not replace professional dental advice or diagnosis. For urgent dental problems, call <a href={PHONE_LINK}>{PHONE}</a>.</p>
 <p>Please let us know as early as possible if you need to reschedule or cancel.</p></>}
 <Link className="btn outline mt" to="/">Back to Home</Link></div></main>
}
