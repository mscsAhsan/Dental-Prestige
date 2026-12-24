import React,{useEffect,useMemo,useState} from 'react';
import {Link,useParams,useSearchParams,Navigate} from 'react-router-dom';
import {SERVICES,DOCTORS,REVIEWS,PHONE,PHONE_LINK,EMAIL,WA} from '../data';
import {Icon,Head,Stars,Avatar,Tooth} from '../components';
import {useStore,uid} from '../store';

const visS=(st)=>SERVICES.filter(s=>!st.hiddenServices.includes(s.id));
const visD=(st)=>DOCTORS.filter(d=>!st.hiddenDoctors.includes(d.id));
const delay=i=>({animationDelay:((i||0)%8)*45+'ms'});

const SVC_DOCS={
 'scaling-polishing':['shanza-toor','zunera-wajid','anns-aftab'],
 'teeth-whitening':['shanza-toor','zunera-wajid','minam-qureshi'],
 'implants':['zeeshan-tahir','hamza-shahid','anns-aftab','abdullah-wasti'],
 'clear-aligners':['isham-jawaid','anns-aftab'],
 'fillings':['minam-qureshi','zunera-wajid','shanza-toor'],
 'pit-fissure-sealants':['zunera-wajid','shanza-toor','abdullah-wasti'],
 'simple-extractions':['minam-qureshi','abdullah-wasti','zunera-wajid'],
 'surgical-extractions':['minam-qureshi','abdullah-wasti','zeeshan-tahir'],
 'root-canal-treatments':['minam-qureshi','zunera-wajid','shanza-toor'],
 'crowns-and-bridge':['minam-qureshi','anns-aftab','shanza-toor'],
 'dentures':['minam-qureshi','zunera-wajid','abdullah-wasti'],
 'veneers':['shanza-toor','minam-qureshi','anns-aftab'],
 'metal-braces':['isham-jawaid','anns-aftab'],
};
const docsFor=(st,svcId)=>(SVC_DOCS[svcId]||[]).map(id=>DOCTORS.find(d=>d.id===id)).filter(d=>d&&!st.hiddenDoctors.includes(d.id));
const svcsForDoc=(st,docId)=>visS(st).filter(s=>(SVC_DOCS[s.id]||[]).includes(docId));

export function Counter({to,suffix='',decimals=0}){
 const [v,setV]=useState(0);
 useEffect(()=>{
  if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches){setV(to);return}
  let raf;const t0=performance.now();
  const tick=t=>{const p=Math.min(1,(t-t0)/1400);setV(to*(1-Math.pow(1-p,3)));if(p<1)raf=requestAnimationFrame(tick);else setV(to)};
  raf=requestAnimationFrame(tick);return()=>cancelAnimationFrame(raf);
 },[to]);
 return <>{v.toFixed(decimals)}{suffix}</>;
}

const PageHero=({badge,title,gold,sub,children})=><section className="pagehero"><div className="wrap center">
 <span className="pill"><Icon n="heart" s={14}/> {badge}</span>
 <h1>{title} {gold&&<em>{gold}</em>}</h1>
 {sub&&<p className="pagehero-sub">{sub}</p>}
 {children}
</div></section>;

export const ServiceCard=({s,i=0,large=false})=><article className={'card svc reveal'+(large?' svc-lg':'')} style={delay(i)}>
 <Link className="svcimg" to={'/services/'+s.id} aria-label={s.name}>
  <img src={'/assets/services/'+s.id+'-700.webp'} srcSet={'/assets/services/'+s.id+'-700.webp 700w, /assets/services/'+s.id+'.webp 1400w'}
   sizes="(max-width:720px) 92vw, (max-width:1080px) 46vw, 300px" alt={s.name+' illustration'} loading="lazy" width="700" height="525"/>
  <span className="cattag svcimg-tag">{s.cat}</span></Link>
 <div className="svc-body">
 <div className="svc-top"><span className="icobox"><Icon n={s.icon} s={24}/></span></div>
 <h3>{s.name}</h3><p>{s.desc}</p>
 <p className="visitinfo"><span><Icon n="pin" s={15}/> In-clinic</span><span aria-hidden="true">·</span><span><Icon n="video" s={15}/> Video consult available</span></p>
 <div className="cardact"><Link to={'/services/'+s.id}>Details →</Link><Link className="btn gold sm" to={'/book?service='+s.id}>Book</Link></div></div></article>;

export const DoctorCard=({d,i=0})=><article className="card doc reveal" style={delay(i)}>
 <Link className="docimg" to={'/team/'+d.id} aria-label={d.name}>
  <img src={'/assets/doctors/'+d.id+'-500.webp'} srcSet={'/assets/doctors/'+d.id+'-500.webp 500w, /assets/doctors/'+d.id+'.webp 1000w'}
   sizes="(max-width:720px) 82vw, (max-width:1080px) 46vw, 300px" alt={d.name+' portrait illustration'} loading="lazy" width="500" height="625"/>
  <span className="docfocus docimg-tag">{d.focus}</span></Link>
 <h3>{d.name}</h3><p className="cred">{d.cred}</p>
 <div className="focustags">{d.focus.split('&').map(t=><span key={t}>{t.trim()}</span>)}</div>
 <div className="cardact"><Link to={'/team/'+d.id}>View Profile →</Link><Link className="btn gold sm" to={'/book?doctor='+d.id}>Book</Link></div></article>;

export const ReviewCard=({r,i=0})=><article className="card review reveal" style={delay(i)}>
 <span className="quote" aria-hidden="true">“</span><Stars/><p>{r.text}</p>
 <div className="revwho"><Avatar name={r.name} size={42}/><div><b>{r.name}</b><small>Google Review · 5.0</small></div></div></article>;

export const FAQS=[
 ['What are your opening hours?','Monday to Saturday, 2:00 PM – 9:00 PM. Sunday is closed. Evening appointments are available to fit your busy schedule.'],
 ['Where is Dental Prestige located?','We are in Lahore. Call '+PHONE+' and our team will guide you.'],
 ['How do I book an appointment?','Tap Book Now, choose a service and a dentist (or first available), pick a day Monday–Saturday and a time between 2:00 PM and 9:00 PM, and confirm. You will receive a booking reference.'],
 ['Do you offer video consultations?','Yes — choose “Video” when booking. You can join from your patient portal at your appointment time.'],
 ['Do you accept insurance?','At this time, we do not accept insurance coverage. We offer transparent pricing and flexible payment options for all our services.'],
 ['What services do you offer?','13 services: scaling and polishing, teeth whitening, implants, clear aligners, fillings, pit and fissure sealants, simple and surgical extractions, root canal treatments, crowns and bridge, dentures, veneers and metal braces. See the Services page.'],
 ['I have dental pain — what should I do?','Please call us on '+PHONE+' during opening hours (Mon–Sat 2:00 PM–9:00 PM) so a dentist can advise you directly. For a medical emergency, seek urgent care.'],
];
export function FaqList({items=FAQS}){
 const [open,setOpen]=useState(0);
 return <div>{items.map(([q,a],i)=><div className={'faq'+(open===i?' open':'')} key={q}>
  <button aria-expanded={open===i} onClick={()=>setOpen(open===i?-1:i)}>{q}<Icon n="chev" s={18}/></button>
  {open===i&&<p>{a}</p>}</div>)}</div>;
}

const Journey=()=><div className="journey">
 {[['cal','Book Your Visit','Choose a service and dentist online, or call '+PHONE+'. In-person and video options, Mon–Sat 2:00 PM – 9:00 PM.'],
   ['search','Consultation & Assessment','Meet your dentist in our calm, hygienic clinic. We listen first, then examine and explain your options clearly.'],
   ['sparkle','Personalised Treatment','A plan built around your comfort and long-term oral health, with transparent pricing confirmed before treatment.'],
   ['smile','Smile With Confidence','Clear aftercare guidance and follow-up, so your result stays healthy long after your visit.']].map(([ic,t,d],i)=>
  <article className="jstep reveal" key={t} style={delay(i)}><span className="jnum">{i+1}</span>
   <span className="icobox"><Icon n={ic} s={24}/></span><h3>{t}</h3><p>{d}</p></article>)}
</div>;

const InsuranceNote=({className=''})=><div className={'notice '+className}><Icon n="shield" s={24}/>
 <div><h3>Insurance &amp; Payment</h3>
 <p>At this time, we do not accept insurance coverage. We offer transparent pricing and flexible payment options for all our services.</p></div></div>;

const Stats=()=><div className="stats">
 {[['sparkle',13,'+','Services Offered',0],['award',8,'','Expert Dentists',0],['users',100,'+','Happy Patients',0],['star',5,'','Google Rating',1]].map(([ic,v,suf,l,dec])=>
 <div className="stat" key={l}><span className="icobox"><Icon n={ic} s={24}/></span>
  <b><Counter to={v} suffix={suf} decimals={dec}/></b><span>{l}</span></div>)}
</div>;


const GALLERY=[['reception','Reception & Welcome'],['treatment','Treatment Suite'],['consult','Consultation'],
 ['sterile','Sterilisation & Safety'],['waiting','Calm Waiting Lounge'],['smile-studio','Smile Studio']];
export const Gallery=()=><>
 <Head badge="Inside Dental Prestige" title="A Calm, Aesthetic" gold="Clinic Space"
  sub="Hygienic, welcoming and designed around your comfort — take a look inside."/>
 <div className="gallery">{GALLERY.map(([id,label],i)=>
  <figure className="gfig reveal" key={id} style={delay(i)}>
   <img src={'/assets/gallery/'+id+'-800.webp'} srcSet={'/assets/gallery/'+id+'-800.webp 800w, /assets/gallery/'+id+'.webp 1600w'}
    sizes="(max-width:720px) 92vw, (max-width:1080px) 46vw, 400px" alt={label+' at Dental Prestige — illustration'}
    loading="lazy" width="800" height="600"/>
   <figcaption>{label}</figcaption></figure>)}</div>
</>;

export function Home(){
 const {state}=useStore();const svcs=visS(state),docs=visD(state);
 const [showAllSvc,setShowAllSvc]=useState(false);const [showAllRev,setShowAllRev]=useState(false);
 const reviews=REVIEWS.filter((r,i)=>!state.hiddenReviews.includes(i));
 return <main>
 <section className="hero"><div className="wrap hero-grid">
  <div className="hero-copy">
   <span className="pill"><Icon n="heart" s={14}/> Your Calm Dental Home · Lahore</span>
   <h1>Your Calm <em>Dental Home</em></h1>
   <p className="lead">Modern dentistry focused on comfort, precision, and long-term oral health.</p>
   <p className="sub">From routine care to advanced treatments, we're here to make your dental experience stress-free and reassuring.</p>
   <div className="ctas left">
    <Link className="btn gold lg" to="/book">Book Your Appointment Now <Icon n="arrow" s={18}/></Link>
    <Link className="btn outline lg" to="/services">Explore Services</Link>
   </div>
   <ul className="trustbadges">
    <li><Icon n="star" s={16}/> 5.0 Google Rating</li>
    <li><Icon n="shield" s={16}/> Hygienic &amp; Aesthetic Clinic</li>
    <li><Icon n="clock" s={16}/> Mon–Sat · 2:00 PM – 9:00 PM</li>
    <li><Icon n="video" s={16}/> Video Consults Available</li>
   </ul>
  </div>
  <div className="hero-art">
   <img className="hero-img" src="/assets/hero-clinic-1200.webp"
    srcSet="/assets/hero-clinic-1200.webp 1200w, /assets/hero-clinic.webp 2400w"
    sizes="(max-width:1080px) 94vw, 580px" alt="Dental Prestige clinic illustration — calm treatment space with dental chair"
    width="1200" height="800" fetchPriority="high"/>
   <div className="hero-glow" aria-hidden="true"/>
   
   <span className="orbitchip oc1"><Icon n="anchor" s={15}/> Implants</span>
   <span className="orbitchip oc2"><Icon n="smile" s={15}/> Clear Aligners</span>
   <span className="orbitchip oc3"><Icon n="sun" s={15}/> Teeth Whitening</span>
   <span className="orbitchip oc4"><Icon n="award" s={15}/> Metal Braces</span>
   <div className="hero-rating"><b>5.0</b><span><Stars/><small>Google Rating</small></span></div>
   <div className="hero-hours"><Icon n="clock" s={16}/><span><b>Open Mon–Sat</b><small>2:00 PM – 9:00 PM · Sunday Closed</small></span></div>
  </div>
 </div>
 <div className="wrap"><Stats/>
 <p className="scrollcue" aria-hidden="true"><span/>Scroll to explore</p>
 </div></section>

 <div className="marquee" aria-hidden="true"><div className="marquee-track">
  {[...svcs,...svcs].map((s,i)=><span key={i}><Icon n="sparkle" s={14}/> {s.name}</span>)}
 </div></div>

 <section className="section"><div className="wrap">
  <Head badge="Our Services" title="Comprehensive" gold="Dental Care" sub="From routine check-ups to advanced treatments, we offer a full range of dental services tailored to your unique needs."/>
  <div className="grid4">{(showAllSvc?svcs:svcs.slice(0,4)).map((s,i)=><ServiceCard key={s.id} s={s} i={i} large/>)}</div>
  {svcs.length>4&&<div className="center mt"><button className="btn outline lg" aria-expanded={showAllSvc} onClick={()=>setShowAllSvc(v=>!v)}>{showAllSvc?'View Less':`View All (+${svcs.length-4} more)`}</button></div>}
  <InsuranceNote className="mt"/>
 </div></section>

 <section className="section alt"><div className="wrap">
  <div className="split">
   <figure className="artfig"><img src="/assets/about-clinic-1000.webp" srcSet="/assets/about-clinic-1000.webp 1000w, /assets/about-clinic.webp 2000w" sizes="(max-width:820px) 94vw, 580px" alt="Inside Dental Prestige — calm, aesthetic clinic illustration" loading="lazy" width="1000" height="750"/>
    <figcaption><span>Comfort · Precision · Care</span><span className="artchips"><span>13 Services</span><span>8 Dentists</span><span>5.0 Rated</span></span></figcaption></figure>
   <div><span className="pill"><Icon n="heart" s={14}/> About Dental Prestige</span>
    <h2>Where Comfort Meets <em>Excellence</em></h2>
    <p>At Dental Prestige, we believe that exceptional dental care goes beyond technical expertise. We've created a calm, welcoming environment where modern dentistry meets genuine compassion.</p>
    <p>Our team of skilled dental professionals is dedicated to making your experience stress-free and reassuring. From routine care to advanced treatments, we focus on precision, comfort, and long-term oral health.</p>
    <ul className="checklist">{['Professional and caring dental team','Modern, aesthetic clinic environment','Comprehensive range of dental services','Focus on patient comfort and safety'].map(x=><li key={x}><Icon n="check" s={17}/>{x}</li>)}</ul>
    <Link className="btn gold" to="/about">More About Us</Link></div>
  </div>
  <div className="grid4 mt2">
   {[['heart','Patient Comfort','We prioritize your comfort at every step of your dental journey.'],
     ['sparkle','Modern Equipment','State-of-the-art technology for precise and effective treatments.'],
     ['shield','Hygienic Environment','Strict sterilization protocols for your safety and peace of mind.'],
     ['clock','Convenient Hours','Evening appointments available to fit your busy schedule.']].map(([ic,t,d],i)=>
    <article className="card reveal" key={t} style={delay(i)}><span className="icobox"><Icon n={ic} s={26}/></span><h3>{t}</h3><p>{d}</p></article>)}
  </div>
 </div></section>

 <section className="section"><div className="wrap">
  <Head badge="Your Smile Journey" title="Four Calm Steps to a" gold="Healthier Smile" sub="A simple, reassuring path from your first booking to long-term oral health."/>
  <Journey/>
 </div></section>

 <section className="section alt"><div className="wrap">
  <Head badge="Our Experts" title="Meet Our" gold="Dental Team" sub="Experienced professionals dedicated to your oral health and comfort. Swipe or scroll to meet all 8 dentists."/>
  <div className="teamrow">{docs.map((d,i)=><DoctorCard key={d.id} d={d} i={i}/>)}</div>
  <div className="center mt"><Link className="btn outline lg" to="/team">Meet All 8 Dentists</Link></div>
 </div></section>

 <section className="section"><div className="wrap">
  <Head badge="Testimonials" title="What Our" gold="Patients Say" sub="Real reviews from our valued patients."/>
  <div className="ratingband"><b>5.0</b><div><Stars/><p>Google Rating · {reviews.length} patient reviews</p></div>
   <Link className="btn outline" to="/reviews">Read All Reviews</Link></div>
  <div className="grid3">{(showAllRev?reviews:reviews.slice(0,6)).map((r,i)=><ReviewCard key={r.name} r={r} i={i}/>)}</div>
  {reviews.length>6&&<div className="center mt"><button className="btn outline lg" aria-expanded={showAllRev} onClick={()=>setShowAllRev(v=>!v)}>{showAllRev?'View Less':`View More Reviews (+${reviews.length-6})`}</button></div>}
 </div></section>

 <section className="section"><div className="wrap"><Gallery/></div></section>

 <section className="section alt"><div className="wrap narrow">
  <Head badge="FAQ" title="Common" gold="Questions" sub="Hours, booking, video consults and payment — answered."/>
  <FaqList items={FAQS.slice(0,5)}/>
  <div className="center mt"><Link className="btn outline" to="/faq">All Questions</Link></div>
 </div></section>

 <section className="section"><div className="wrap">
  <div className="ctaband"><span className="pill"><Icon n="cal" s={14}/> Mon–Sat · 2:00 PM – 9:00 PM</span>
   <h2>Ready for a calmer <em>dental visit?</em></h2>
   <p>Book in under a minute — choose your service, dentist and a time that suits you. Lahore · Call <a href={PHONE_LINK}>{PHONE}</a></p>
   <div className="ctas"><Link className="btn gold lg" to="/book">Book Your Appointment Now <Icon n="arrow" s={18}/></Link>
    <a className="btn outline lg" href={WA} target="_blank" rel="noreferrer">WhatsApp Us</a></div>
  </div>
  <div className="split mt2 contact-split">
   <div><span className="pill"><Icon n="pin" s={14}/> Contact &amp; Appointments</span>
    <h2>Visit Us in <em>Lahore</em></h2>
    <p>Schedule your consultation today and take the first step toward the beautiful, healthy smile you deserve.</p>
    <div className="ctas left"><Link className="btn gold lg" to="/contact">Send a Message</Link>
     <a className="btn outline lg" href={PHONE_LINK}><Icon n="phone" s={17}/> {PHONE}</a></div></div>
   <div className="stack">
    {[['phone','Call Us',PHONE,PHONE_LINK],['mail','Email Us',EMAIL,'mailto:'+EMAIL],
      ['clock','Opening Hours','Mon–Sat: 2:00 PM – 9:00 PM · Sunday: Closed',null],['pin','Location','Lahore',null]].map(([ic,t,v,href])=>
     <div className="card rowcard" key={t}><span className="icobox"><Icon n={ic} s={24}/></span>
      <div><h3>{t}</h3>{href?<a href={href}>{v}</a>:<p>{v}</p>}</div></div>)}
   </div>
  </div>
 </div></section>
 </main>;
}

export function ServicesPage(){
 const {state}=useStore();const [q,setQ]=useState(''),[cat,setCat]=useState('All');
 const all=visS(state);
 const cats=['All',...new Set(all.map(s=>s.cat))];
 const count=c=>c==='All'?all.length:all.filter(s=>s.cat===c).length;
 const list=all.filter(s=>(cat==='All'||s.cat===cat)&&(s.name+' '+s.desc+' '+s.cat).toLowerCase().includes(q.toLowerCase()));
 return <main>
 <PageHero badge="Our Services" title="Comprehensive" gold="Dental Care"
  sub="Search or filter our 13 services. Pricing is confirmed transparently at the clinic — no surprises.">
  <div className="herometa"><span><Icon n="sparkle" s={15}/> 13 Services</span><span><Icon n="award" s={15}/> 8 Expert Dentists</span><span><Icon n="clock" s={15}/> Mon–Sat 2:00 PM – 9:00 PM</span></div>
 </PageHero>
 <section className="section page-body"><div className="wrap">
  <div className="toolbar">
   <label className="searchfield"><Icon n="search" s={18}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search services…" aria-label="Search services"/></label>
   <div className="chips" role="group" aria-label="Filter by category">{cats.map(c=>
    <button key={c} className={cat===c?'on':''} aria-pressed={cat===c} onClick={()=>setCat(c)}>{c} <span className="chipcount">{count(c)}</span></button>)}</div>
  </div>
  <p className="resultcount" role="status">Showing {list.length} of {all.length} services{cat!=='All'?' in '+cat:''}</p>
  {list.length?<div className="grid3">{list.map((s,i)=><ServiceCard key={s.id} s={s} i={i}/>)}</div>
   :<div className="empty"><p>No services match “{q}”.</p><button className="btn outline" onClick={()=>{setQ('');setCat('All')}}>Clear Search</button></div>}
  <InsuranceNote className="mt"/>
 </div></section></main>;
}

export function ServiceDetail(){
 const {id}=useParams();const {state}=useStore();const s=SERVICES.find(x=>x.id===id);
 if(!s||state.hiddenServices.includes(id))return <Navigate to="/services" replace/>;
 const others=visS(state).filter(x=>x.id!==id&&x.cat===s.cat).concat(visS(state).filter(x=>x.id!==id&&x.cat!==s.cat)).slice(0,3);
 const docs=docsFor(state,id);
 const benefits=[s.desc,'Calm, comfort-first approach at every step','Clear explanation of your options before treatment','Transparent pricing confirmed at the clinic — no surprises','Aftercare guidance so you heal and maintain with confidence'];
 const steps=[['Consultation & Assessment','Your dentist examines, listens to your concerns and confirms whether '+s.name.toLowerCase()+' is right for you.'],
  ['Personalised Plan','Options, timing and transparent pricing are explained clearly before anything begins.'],
  ['Treatment With Comfort Checks','Treatment proceeds gently, with your comfort checked throughout.'],
  ['Aftercare & Follow-up','Simple home-care guidance and follow-up so your result stays healthy.']];
 return <main>
 <PageHero badge={s.cat} title={s.name} sub={s.desc+'.'}>
  <div className="ctas"><Link className="btn gold lg" to={'/book?service='+s.id}>Book This Service <Icon n="arrow" s={18}/></Link>
   <a className="btn outline lg" href={PHONE_LINK}><Icon n="phone" s={17}/> Call {PHONE}</a></div>
  <div className="herometa"><span><Icon n="pin" s={15}/> In-clinic in Lahore</span><span><Icon n="video" s={15}/> Video consult available</span><span><Icon n="clock" s={15}/> Mon–Sat 2:00 PM – 9:00 PM</span></div>
 </PageHero>
 <section className="section page-body"><div className="wrap">
  <Link className="back" to="/services">← All Services</Link>
  <div className="split mt detail-split">
   <div><span className="icobox big"><Icon n={s.icon} s={34}/></span>
    <h2>About <em>{s.name}</em></h2><p className="lead2">{s.detail}</p>
    <h3 className="mt">Why patients choose it</h3>
    <ul className="checklist">{benefits.map(b=><li key={b}><Icon n="check" s={17}/>{b}</li>)}</ul></div>
   <figure className="artfig"><img src={'/assets/services/'+s.id+'.webp'} srcSet={'/assets/services/'+s.id+'-700.webp 700w, /assets/services/'+s.id+'.webp 1400w'} sizes="(max-width:820px) 94vw, 580px" alt={s.name+' illustration'} loading="lazy" width="1400" height="1050"/>
    <figcaption><span>{s.name}</span><span className="artchips"><span>{s.cat}</span><span>In-clinic / Video</span></span></figcaption></figure>
  </div>
  <h2 className="mt2 center">How Treatment <em>Works</em></h2>
  <div className="journey mt">{steps.map(([t,d],i)=>
   <article className="jstep reveal" key={t} style={delay(i)}><span className="jnum">{i+1}</span><h3>{t}</h3><p>{d}</p></article>)}</div>
  {!!docs.length&&<><h2 className="mt2">Dentists You Can <em>Book</em></h2>
   <p className="muted">Book directly with a dentist whose focus matches this treatment, or choose first available when booking.</p>
   <div className="grid4 mt">{docs.map((d,i)=><DoctorCard key={d.id} d={d} i={i}/>)}</div></>}
  <div className="split mt2 detail-split">
   <div><h2>Common <em>Questions</em></h2>
    <FaqList items={[
     ['How do I book '+s.name.toLowerCase()+'?','Tap Book This Service, choose a dentist (or first available), pick a day Monday–Saturday and a time between 2:00 PM and 9:00 PM, and confirm.'],
     ['Can I start with a video consultation?','Yes — choose “Video” when booking and join from your patient portal at your appointment time.'],
     ['Do you accept insurance?','At this time, we do not accept insurance coverage. We offer transparent pricing and flexible payment options for all our services.'],
     ['What are your opening hours?','Monday to Saturday, 2:00 PM – 9:00 PM. Sunday is closed.'],
    ]}/></div>
   <div className="ctaband compact"><h2>Ready to <em>begin?</em></h2>
    <p>{s.name} at Dental Prestige, Lahore. Mon–Sat, 2:00 PM – 9:00 PM.</p>
    <div className="ctas"><Link className="btn gold lg" to={'/book?service='+s.id}>Book This Service</Link>
     <a className="btn outline lg" href={WA} target="_blank" rel="noreferrer">WhatsApp Us</a></div></div>
  </div>
  <h2 className="mt2">You may also <em>need</em></h2>
  <div className="grid3 mt">{others.map((x,i)=><ServiceCard key={x.id} s={x} i={i}/>)}</div>
 </div></section></main>;
}

const SPECIALTIES=[
 ['All Dentists',()=>true],
 ['Implants',d=>/implant/i.test(d.focus+' '+d.cred)],
 ['Orthodontics',d=>/orthodont/i.test(d.focus+' '+d.cred)],
 ['General Dentistry',d=>/general/i.test(d.focus)],
 ['Cosmetic Dentistry',d=>/cosmetic/i.test(d.focus)],
];
export function TeamPage(){
 const {state}=useStore();const [q,setQ]=useState(''),[spec,setSpec]=useState('All Dentists');
 const all=visD(state);
 const specFn=(SPECIALTIES.find(([n])=>n===spec)||SPECIALTIES[0])[1];
 const docs=all.filter(d=>specFn(d)&&(d.name+' '+d.cred+' '+d.focus).toLowerCase().includes(q.toLowerCase()));
 return <main>
 <PageHero badge="Our Experts" title="Meet Our" gold="Dental Team"
  sub="Experienced professionals dedicated to your oral health and comfort. Book directly with the dentist of your choice, or choose first available.">
  <div className="herometa"><span><Icon n="award" s={15}/> 8 Expert Dentists</span><span><Icon n="star" s={15}/> 5.0 Google Rating</span><span><Icon n="clock" s={15}/> Mon–Sat 2:00 PM – 9:00 PM</span></div>
 </PageHero>
 <section className="section page-body"><div className="wrap">
  <div className="toolbar">
   <label className="searchfield"><Icon n="search" s={18}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search dentists…" aria-label="Search dentists"/></label>
   <div className="chips" role="group" aria-label="Filter by specialty">{SPECIALTIES.map(([n,fn])=>
    <button key={n} className={spec===n?'on':''} aria-pressed={spec===n} onClick={()=>setSpec(n)}>{n} <span className="chipcount">{all.filter(fn).length}</span></button>)}</div>
  </div>
  <p className="resultcount" role="status">Showing {docs.length} of {all.length} dentists</p>
  {docs.length?<div className="grid4">{docs.map((d,i)=><DoctorCard key={d.id} d={d} i={i}/>)}</div>
   :<div className="empty"><p>No dentists match “{q}”.</p><button className="btn outline" onClick={()=>{setQ('');setSpec('All Dentists')}}>Clear Search</button></div>}
  <div className="ctaband mt2"><h2>Not sure who to <em>choose?</em></h2>
   <p>Pick “First Available Dentist” when booking and we will match you with the earliest suitable appointment.</p>
   <div className="ctas"><Link className="btn gold lg" to="/book">Book Appointment</Link>
    <a className="btn outline lg" href={PHONE_LINK}>Call {PHONE}</a></div></div>
 </div></section></main>;
}

export function DoctorProfile(){
 const {id}=useParams();const {state}=useStore();const d=DOCTORS.find(x=>x.id===id);
 if(!d||state.hiddenDoctors.includes(id))return <Navigate to="/team" replace/>;
 const svcs=svcsForDoc(state,id);
 const others=visD(state).filter(x=>x.id!==id).slice(0,4);
 return <main>
 <PageHero badge={d.focus} title={d.name} sub={d.cred}>
  <div className="ctas"><Link className="btn gold lg" to={'/book?doctor='+d.id}>Book with {d.name.replace(/^Dr\.?\s+/,'').split(' ').slice(-1)[0]} <Icon n="arrow" s={18}/></Link>
   <Link className="btn outline lg" to="/team">View Full Team</Link></div>
 </PageHero>
 <section className="section page-body"><div className="wrap">
  <Link className="back" to="/team">← All Dentists</Link>
  <div className="split mt detail-split">
   <div className="card profile rich-profile">
    <img className="profile-img" src={'/assets/doctors/'+d.id+'.webp'} srcSet={'/assets/doctors/'+d.id+'-500.webp 500w, /assets/doctors/'+d.id+'.webp 1000w'} sizes="(max-width:820px) 94vw, 520px" alt={d.name+' portrait illustration'} width="1000" height="1250"/>
    <h2>{d.name}</h2><p className="cred">{d.cred}</p>
    <div className="focustags center-tags">{d.focus.split('&').map(t=><span key={t}>{t.trim()}</span>)}</div>
    <div className="summary profile-meta">
     <p><span>Focus</span><b>{d.focus}</b></p>
     <p><span>Clinic</span><b>Dental Prestige, Lahore</b></p>
     <p><span>Hours</span><b>Mon–Sat · 2:00 PM – 9:00 PM</b></p>
     <p><span>Visit types</span><b>In-clinic / Video consult</b></p>
    </div>
    <div className="ctas"><Link className="btn gold lg" to={'/book?doctor='+d.id}>Book Appointment</Link>
     <a className="btn outline lg" href={PHONE_LINK}>Call {PHONE}</a></div></div>
   <div><span className="pill"><Icon n="heart" s={14}/> About Your Dentist</span>
    <h2>Calm, Precise, <em>Patient-First</em></h2>
    <p className="lead2">At Dental Prestige, {d.name} is part of a team dedicated to making your experience stress-free and reassuring — with a focus on precision, comfort, and long-term oral health.</p>
    <p>Credentials: <b className="goldt">{d.cred}</b>. Clinical focus: <b className="goldt">{d.focus}</b>.</p>
    <ul className="checklist">
     <li><Icon n="check" s={17}/>Comfort-first, unhurried appointments</li>
     <li><Icon n="check" s={17}/>Clear explanation of options and transparent pricing</li>
     <li><Icon n="check" s={17}/>Hygienic, aesthetic clinic environment</li>
     <li><Icon n="check" s={17}/>In-clinic and video consultation options</li>
    </ul>
    {!!svcs.length&&<><h3 className="mt">Treatments you can book</h3>
     <div className="chips">{svcs.map(s=><Link key={s.id} className="linkchip" to={'/services/'+s.id}>{s.name}</Link>)}</div></>}
   </div>
  </div>
  <h2 className="mt2">Meet the Rest of the <em>Team</em></h2>
  <div className="grid4 mt">{others.map((x,i)=><DoctorCard key={x.id} d={x} i={i}/>)}</div>
 </div></section></main>;
}

export function AboutPage(){
 const cards=[['heart','Patient Comfort','We prioritize your comfort at every step of your dental journey.'],['sparkle','Modern Equipment','State-of-the-art technology for precise and effective treatments.'],['shield','Hygienic Environment','Strict sterilization protocols for your safety and peace of mind.'],['clock','Convenient Hours','Evening appointments available to fit your busy schedule.']];
 return <main>
 <PageHero badge="About Dental Prestige" title="Where Comfort Meets" gold="Excellence"
  sub="Your Calm Dental Home in Lahore — modern dentistry focused on comfort, precision, and long-term oral health.">
  <div className="herometa"><span><Icon n="sparkle" s={15}/> 13 Services</span><span><Icon n="award" s={15}/> 8 Expert Dentists</span><span><Icon n="star" s={15}/> 5.0 Google Rating</span></div>
 </PageHero>
 <section className="section page-body"><div className="wrap">
  <div className="split">
   <div><p className="lead2">At Dental Prestige, we believe that exceptional dental care goes beyond technical expertise. We've created a calm, welcoming environment where modern dentistry meets genuine compassion.</p>
    <p>Our team of skilled dental professionals is dedicated to making your experience stress-free and reassuring. From routine care to advanced treatments, we focus on precision, comfort, and long-term oral health.</p>
    <ul className="checklist">{['Professional and caring dental team','Modern, aesthetic clinic environment','Comprehensive range of dental services','Focus on patient comfort and safety'].map(x=><li key={x}><Icon n="check" s={17}/>{x}</li>)}</ul>
    <div className="ctas left"><Link className="btn gold lg" to="/book">Book Your Appointment Now</Link>
     <Link className="btn outline lg" to="/team">Meet the Team</Link></div></div>
   <figure className="artfig"><img src="/assets/smile-1000.webp" srcSet="/assets/smile-1000.webp 1000w, /assets/smile.webp 2000w" sizes="(max-width:820px) 94vw, 580px" alt="A bright, healthy smile illustration" loading="lazy" width="1000" height="700"/>
    <figcaption><span>Your Calm Dental Home · Lahore</span><span className="artchips"><span>Comfort</span><span>Precision</span><span>Care</span></span></figcaption></figure>
  </div>
  <div className="mt2"><Stats/></div>
  <div className="grid4 mt2">{cards.map(([ic,t,d],i)=>
   <article className="card reveal" key={t} style={delay(i)}><span className="icobox"><Icon n={ic} s={26}/></span><h3>{t}</h3><p>{d}</p></article>)}</div>
  <div className="mt2"><Head badge="Your Smile Journey" title="Four Calm Steps to a" gold="Healthier Smile"/></div>
  <Journey/>
  <div className="ctaband mt2"><h2>Experience the <em>difference</em></h2>
   <p>Mon–Sat, 2:00 PM – 9:00 PM · Lahore · Call <a href={PHONE_LINK}>{PHONE}</a></p>
   <div className="ctas"><Link className="btn gold lg" to="/book">Book Your Appointment Now</Link>
    <Link className="btn outline lg" to="/services">Explore Services</Link></div></div>
 </div></section></main>;
}

export function ReviewsPage(){
 const {state}=useStore();const [more,setMore]=useState(false);
 const list=REVIEWS.map((r,i)=>({...r,i})).filter(r=>!state.hiddenReviews.includes(r.i));
 const shown=more?list:list.slice(0,6);
 return <main>
 <PageHero badge="Testimonials" title="What Our" gold="Patients Say" sub="Real reviews from our valued patients."/>
 <section className="section page-body"><div className="wrap">
  <div className="ratinghero">
   <div className="ratingbig"><b>5.0</b><Stars/><p>Google Rating</p></div>
   <div className="ratingbars">
    <p><span>5 star</span><span className="bar"><i style={{width:'100%'}}/></span><b>{list.length}</b></p>
    <p className="muted small">Every review shown here is a 5-star Google review from our patients. {list.length} reviews in total.</p>
    <div className="ctas left"><Link className="btn gold" to="/book">Book Your Visit</Link>
     <a className="btn outline" href={WA} target="_blank" rel="noreferrer">WhatsApp Us</a></div>
   </div>
  </div>
  <div className="grid3 mt2">{shown.map((r,i)=><ReviewCard key={r.name} r={r} i={i}/>)}</div>
  {list.length>6&&<div className="center mt"><button className="btn outline lg" aria-expanded={more} onClick={()=>setMore(v=>!v)}>{more?'View Less':`View More Reviews (${list.length-6} more)`}</button></div>}
  <div className="ctaband mt2"><h2>Your smile could be <em>next</em></h2>
   <p>Mon–Sat, 2:00 PM – 9:00 PM · Lahore · Call <a href={PHONE_LINK}>{PHONE}</a></p>
   <div className="ctas"><Link className="btn gold lg" to="/book">Book Your Appointment Now</Link></div></div>
 </div></section></main>;
}

export function ContactPage(){
 const {update,log,notify}=useStore();const [f,setF]=useState({name:'',email:'',phone:'',message:''}),[done,setDone]=useState(false),[err,setErr]=useState('');
 const submit=e=>{e.preventDefault();
  if(!f.name.trim()||!/^\S+@\S+\.\S+$/.test(f.email)||f.phone.replace(/\D/g,'').length<10||!f.message.trim()){setErr('Please complete all fields with a valid email and phone number.');return}
  update(s=>{s.enquiries.unshift({id:uid('enq'),...f,at:new Date().toISOString(),read:false});log(s,'Contact enquiry from '+f.name);notify(s,'Enquiry received','Thank you — the clinic will reply during opening hours (Mon–Sat 2–9 PM).','patient:'+f.email.toLowerCase())});
  setDone(true)};
 return <main>
 <PageHero badge="Contact & Appointments" title="Ready to Transform" gold="Your Smile?"
  sub="Schedule your consultation today and take the first step toward the beautiful, healthy smile you deserve.">
  <div className="herometa"><span><Icon n="phone" s={15}/> {PHONE}</span><span><Icon n="clock" s={15}/> Mon–Sat 2:00 PM – 9:00 PM</span><span><Icon n="pin" s={15}/> Lahore</span></div>
 </PageHero>
 <section className="section page-body"><div className="wrap">
  <div className="split contact-split">
   <div className="stack">
    {[['phone','Call Us',PHONE,PHONE_LINK],['mail','Email Us',EMAIL,'mailto:'+EMAIL],['clock','Opening Hours','Mon–Sat: 2:00 PM – 9:00 PM · Sunday: Closed',null],['pin','Location','Lahore',null]].map(([ic,t,v,href])=>
    <div className="card rowcard" key={t}><span className="icobox"><Icon n={ic} s={24}/></span><div><h3>{t}</h3>{href?<a href={href}>{v}</a>:<p>{v}</p>}</div></div>)}
    <a className="btn wa lg" href={WA} target="_blank" rel="noreferrer">Chat on WhatsApp</a>
    <Link className="btn gold lg" to="/book">Book Appointment Online</Link>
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
   </div></div>
 </div></section></main>;
}

export function FaqPage(){
 return <main>
 <PageHero badge="FAQ" title="Common" gold="Questions" sub="Hours, location, booking, video consults, insurance and urgent care — answered."/>
 <section className="section page-body"><div className="wrap narrow">
  <FaqList/>
  <div className="ctaband mt2"><h2>Still have a <em>question?</em></h2>
   <p>Call <a href={PHONE_LINK}>{PHONE}</a> · Mon–Sat 2:00 PM – 9:00 PM · Lahore</p>
   <div className="ctas"><Link className="btn gold lg" to="/book">Book Your Appointment Now</Link>
    <Link className="btn outline lg" to="/contact">Contact Us</Link></div></div>
 </div></section></main>;
}

export function SearchPage(){
 const [sp]=useSearchParams();const {state}=useStore();const q=(sp.get('q')||'').toLowerCase();
 const svcs=visS(state).filter(s=>(s.name+' '+s.desc+' '+s.cat).toLowerCase().includes(q));
 const docs=visD(state).filter(d=>(d.name+' '+d.cred+' '+d.focus).toLowerCase().includes(q));
 return <main>
 <PageHero badge="Search" title="Results for" gold={`“${sp.get('q')||''}”`}/>
 <section className="section page-body"><div className="wrap">
  {!!svcs.length&&<><h2>Services</h2><div className="grid3 mt">{svcs.map((s,i)=><ServiceCard key={s.id} s={s} i={i}/>)}</div></>}
  {!!docs.length&&<><h2 className="mt2">Dentists</h2><div className="grid4 mt">{docs.map((d,i)=><DoctorCard key={d.id} d={d} i={i}/>)}</div></>}
  {!svcs.length&&!docs.length&&<div className="empty"><p>No services or dentists match your search.</p>
   <div className="ctas"><Link className="btn gold" to="/services">Browse All 13 Services</Link>
   <Link className="btn outline" to="/team">Meet the Team</Link></div></div>}
 </div></section></main>;
}

export function LegalPage({kind}){
 const priv=kind==='privacy';
 return <main className="section page"><div className="wrap narrow prose">
  <h1 className="pageh">{priv?'Privacy Policy':'Terms of Use'}</h1><p className="muted">Dental Prestige, Lahore · Last updated 2026</p>
  {priv?<><p>We collect only the details you share when booking or contacting us — your name, email, phone number and message — and use them to manage your appointment and respond to your enquiry.</p>
  <p>We do not sell your personal information. Clinical records are handled confidentially by the treating team.</p>
  <p>This demo website stores bookings, messages and portal data on the clinic demo server so the patient, doctor and admin portals stay in sync; sample data is labelled demo. Do not enter real medical information in the demo.</p>
  <p>Questions about privacy: <a href={'mailto:'+EMAIL}>{EMAIL}</a> or call <a href={PHONE_LINK}>{PHONE}</a>.</p></>
  :<><p>Appointments are requested through this website and confirmed by the clinic. Opening hours are Monday–Saturday, 2:00 PM – 9:00 PM; Sunday is closed.</p>
  <p>At this time, we do not accept insurance coverage. We offer transparent pricing and flexible payment options for all our services; final pricing is confirmed at the clinic before treatment.</p>
  <p>Online information and the demo AI assistant do not replace professional dental advice or diagnosis. For urgent dental problems, call <a href={PHONE_LINK}>{PHONE}</a>.</p>
  <p>Please let us know as early as possible if you need to reschedule or cancel.</p></>}
  <Link className="btn outline mt" to="/">Back to Home</Link></div></main>;
}
