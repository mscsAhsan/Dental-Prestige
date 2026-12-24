import React,{useEffect,useId,useRef,useState} from 'react';
import {Link,NavLink,useNavigate,useLocation} from 'react-router-dom';
import {SERVICES,DOCTORS,PHONE,PHONE_LINK,WA,EMAIL,initials} from './data';
import {useStore,uid,portalHref} from './store';

const P={heart:'M12 21s-7.5-4.6-10-9C.4 8.9 2.3 5 5.7 5c2 0 3.4 1.1 4.3 2.4h4C15 6.1 16.4 5 18.4 5c3.4 0 5.2 3.9 3.6 7-2.5 4.4-10 9-10 9z',phone:'M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',search:'M11 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12zm4.5 10.5L21 21',menu:'M4 7h16M4 12h16M4 17h16',x:'M6 6l12 12M18 6L6 18',chev:'M6 9l6 6 6-6',arrow:'M5 12h14M13 6l6 6-6 6',check:'M5 12l4 4L19 6',star:'M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8z',sparkle:'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z',sun:'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 2v2M12 20v2M2 12h2M20 12h2M4.5 4.5l1.5 1.5M18 18l1.5 1.5M19.5 4.5L18 6M6 18l-1.5 1.5',anchor:'M12 3v13M8 7h8M5 13a7 7 0 0 0 14 0M5 13H3m2 0 1-3m13 3h2m-2 0-1-3M12 3a1.5 1.5 0 1 0 .01 0',smile:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8.5 14a4.5 4.5 0 0 0 7 0M9 9h.01M15 9h.01',shield:'M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6zM9 12l2 2 4-4',crown:'M4 18h16M4 18L3 8l6 4 3-7 3 7 6-4-1 10z',leaf:'M5 19C5 10 12 4 20 4c0 9-5 15-13 15M5 19c3-6 7-9 11-11',plus:'M12 5v14M5 12h14',clock:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',pin:'M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',mail:'M4 6h16v12H4zM4 7l8 6 8-6',cal:'M5 6h14v14H5zM5 10h14M8 3v4M16 3v4',video:'M3 7h13v10H3zM16 10l5-3v10l-5-3',chat:'M4 5h16v11H9l-5 4z',send:'M4 12L20 4l-4 16-4-6zM12 14l8-10',mic:'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3',bell:'M6 16v-5a6 6 0 0 1 12 0v5l1.5 3h-15zM10 21a2 2 0 0 0 4 0',user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',users:'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2 20a7 7 0 0 1 14 0M16 5a3.5 3.5 0 0 1 0 6.5M17 13.5A7 7 0 0 1 22 20',doc:'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5',card:'M3 6h18v12H3zM3 10h18',home:'M4 11l8-7 8 7v9h-6v-6H10v6H4z',chart:'M4 20V10M10 20V4M16 20v-8M22 20H2',settings:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 2v3M12 19v3M2 12h3M19 12h3M4.5 4.5l2 2M17.5 17.5l2 2M19.5 4.5l-2 2M6.5 17.5l-2 2',eye:'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',award:'M12 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM9 13l-2 8 5-3 5 3-2-8'};
export const Icon=({n,s=20})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[n]||P.sparkle}/></svg>;
export const Tooth=({s=34})=>{const gid='tg'+useId().replace(/[^a-zA-Z0-9]/g,'');return <svg width={s} height={s} viewBox="0 0 100 100" fill="none" aria-hidden="true"><defs><linearGradient id={gid} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFE27A"/><stop offset=".55" stopColor="#F5C518"/><stop offset="1" stopColor="#C98F00"/></linearGradient></defs><path d="M50 14c-8-6-25-8-33 4C9 30 15 43 19 58c3 12 5 28 11 28 8 0 6-19 20-19s12 19 20 19c6 0 8-16 11-28 4-15 10-28 2-40-8-12-25-10-33-4z" stroke={`url(#${gid})`} strokeWidth="5" strokeLinejoin="round"/><path d="M34 30c5-4 12-4 16 1" stroke={`url(#${gid})`} strokeWidth="4" strokeLinecap="round"/></svg>};
export const Logo=()=><Link to="/" className="logo" aria-label="Dental Prestige home"><Tooth/><span>Dental<b>Prestige</b></span></Link>;
export const Stars=()=><span className="stars" aria-label="5 star rating">{[1,2,3,4,5].map(i=><Icon key={i} n="star" s={16}/>)}</span>;
export const Head=({badge,title,gold,sub})=><div className="shead reveal">{badge&&<span className="pill"><Icon n="heart" s={14}/> {badge}</span>}<h2>{title} {gold&&<em>{gold}</em>}</h2>{sub&&<p>{sub}</p>}</div>;

export function Header(){
 const {state,session}=useStore();const nav=useNavigate();const loc=useLocation();
 const [open,setOpen]=useState(false),[sub,setSub]=useState(false),[searchOpen,setSearchOpen]=useState(false),[q,setQ]=useState(''),[scrolled,setScrolled]=useState(false),[mobSvc,setMobSvc]=useState(false);
 const closeTimer=useRef();
 const openSub=()=>{clearTimeout(closeTimer.current);setSub(true)};
 const scheduleClose=()=>{clearTimeout(closeTimer.current);closeTimer.current=setTimeout(()=>setSub(false),180)};
 useEffect(()=>{const onScroll=()=>setScrolled(window.scrollY>24);onScroll();window.addEventListener('scroll',onScroll,{passive:true});return()=>window.removeEventListener('scroll',onScroll)},[]);
 const subRef=useRef(),searchRef=useRef();
 useEffect(()=>{setOpen(false);setSub(false);setSearchOpen(false);setMobSvc(false)},[loc.pathname]);
 useEffect(()=>{const h=e=>{if(e.key==='Escape'){setSub(false);setSearchOpen(false);setOpen(false)}
   if(subRef.current&&!subRef.current.contains(e.target))setSub(false);
   if(searchRef.current&&!searchRef.current.contains(e.target))setSearchOpen(false)};
  document.addEventListener('mousedown',h);document.addEventListener('keydown',h);return()=>{document.removeEventListener('mousedown',h);document.removeEventListener('keydown',h)}},[]);
 const results=q.trim()?[...SERVICES.filter(s=>!state.hiddenServices.includes(s.id)&&s.name.toLowerCase().includes(q.toLowerCase())).map(s=>({t:s.name,s:'Service',to:'/services/'+s.id})),
   ...DOCTORS.filter(d=>!state.hiddenDoctors.includes(d.id)&&d.name.toLowerCase().includes(q.toLowerCase())).map(d=>({t:d.name,s:'Dentist',to:'/team/'+d.id}))].slice(0,8):[];
 const goSearch=e=>{e.preventDefault();if(results[0])nav(results[0].to);else nav('/search?q='+encodeURIComponent(q));setSearchOpen(false)};
 const links=[['Home','/'],['About','/about'],['Team','/team'],['Reviews','/reviews'],['Contact','/contact']];
 return <>
 {state.announcement.published&&state.announcement.text&&<div className="announce" role="status">{state.announcement.text}</div>}
 <header className={"header"+(scrolled?" scrolled":"")}><div className="wrap hrow"><Logo/>
  <nav className="mainnav" aria-label="Main">
   <NavLink to="/" end>Home</NavLink>
   <div className="has-sub" ref={subRef} onMouseLeave={scheduleClose} onMouseEnter={openSub}>
    <button className={loc.pathname.startsWith('/services')?'active':''} onClick={()=>setSub(true)} aria-expanded={sub} aria-haspopup="true">Services <Icon n="chev" s={14}/></button>
    {sub&&<div className="submenu mega"><div className="mega-grid">{SERVICES.filter(s=>!state.hiddenServices.includes(s.id)).map(s=><Link key={s.id} to={'/services/'+s.id}><Icon n={s.icon} s={16}/><span>{s.name}</span></Link>)}</div><Link className="sub-all" to="/services">View All 13 Services →</Link></div>}
   </div>
   {links.slice(1).map(([t,to])=><NavLink key={to} to={to}>{t}</NavLink>)}
  </nav>
  <div className="hact">
   <div className="searchbox" ref={searchRef}>
    <button className="iconbtn" aria-label="Search services and doctors" onClick={()=>setSearchOpen(v=>!v)}><Icon n="search"/></button>
    {searchOpen&&<form className="searchpop" onSubmit={goSearch}><input autoFocus value={q} onChange={e=>setQ(e.target.value)} placeholder="Search services or doctors…" aria-label="Search services or doctors"/>
     {results.map(r=><Link key={r.to} to={r.to}><span>{r.t}</span><small>{r.s}</small></Link>)}
     {q&&!results.length&&<p className="muted small">No match — press Enter to search.</p>}</form>}
   </div>
   <a className="hphone" href={PHONE_LINK}><Icon n="phone" s={16}/> {PHONE}</a>
   <Link className="btn gold sm" to="/book">Book Now</Link>
   <button className="iconbtn burger" aria-label="Open menu" aria-expanded={open} onClick={()=>setOpen(v=>!v)}><Icon n={open?'x':'menu'}/></button>
  </div></div>
  {open&&<nav className="mobilenav" aria-label="Mobile">
   <Link to="/">Home</Link>
   <button className="mob-acc" aria-expanded={mobSvc} onClick={()=>setMobSvc(v=>!v)}>Services <Icon n="chev" s={16}/></button>
   {mobSvc&&<div className="mob-sub"><Link to="/services">All 13 Services</Link>{SERVICES.filter(s=>!state.hiddenServices.includes(s.id)).map(s=><Link key={s.id} to={'/services/'+s.id}>{s.name}</Link>)}</div>}
   <Link to="/about">About</Link><Link to="/team">Team</Link><Link to="/reviews">Reviews</Link><Link to="/contact">Contact</Link>
   <Link to="/faq">FAQ</Link><Link to={portalHref(session,'patient')}>Patient Portal</Link><Link to={portalHref(session,'doctor')}>Doctor Portal</Link><Link to={portalHref(session,'admin')}>Admin</Link>
   <a href={PHONE_LINK}>Call {PHONE}</a><Link className="btn gold" to="/book">Book Now</Link></nav>}
 </header></>
}

export function Footer(){
 const {state,session}=useStore();
 return <footer className="footer"><div className="wrap">
  <div className="fgrid">
  <div className="fbrand"><Logo/>
   <p className="ftag">Your Calm Dental Home. Modern dentistry focused on comfort, precision, and long-term oral health.</p>
   <div className="fmeta"><ConnPill compact/></div>
   <p className="small fmuted">13 services · 8 dentists · 5.0 Google rating</p></div>
  <nav className="fcol" aria-label="Services"><h4>Services</h4>
   {SERVICES.filter(s=>!state.hiddenServices.includes(s.id)).slice(0,6).map(s=><Link key={s.id} to={'/services/'+s.id}>{s.name}</Link>)}
   <Link className="fall" to="/services">All 13 Services →</Link></nav>
  <nav className="fcol" aria-label="Quick links"><h4>Quick Links</h4>
   <Link to="/about">About</Link><Link to="/team">Our Team</Link><Link to="/reviews">Reviews</Link>
   <Link to="/faq">FAQ</Link><Link to="/book">Book Appointment</Link>
   <Link to={portalHref(session,'patient')}>Patient Portal</Link>
   <Link to={portalHref(session,'doctor')}>Doctor Portal</Link>
   <Link to={portalHref(session,'admin')}>Admin</Link><Link to="/login">Login</Link></nav>
  <div className="fcol fcontact"><h4>Contact</h4>
   <a href={PHONE_LINK}><Icon n="phone" s={15}/><span>{PHONE}</span></a>
   <a href={'mailto:'+EMAIL}><Icon n="mail" s={15}/><span>{EMAIL}</span></a>
   <p className="frow"><Icon n="clock" s={15}/><span>Mon–Sat: 2:00 PM – 9:00 PM<br/><span className="fmuted">Sunday: Closed</span></span></p>
   <p className="frow"><Icon n="pin" s={15}/><span>Lahore</span></p>
   <div className="fctas"><Link className="btn gold sm" to="/book">Book Now</Link>
    <a className="btn fwa sm" href={WA} target="_blank" rel="noreferrer">WhatsApp</a></div></div>
  </div>
  <div className="fbot">
   <span>© 2026 Dental Prestige. All rights reserved.</span>
   <span className="flegal"><Link to="/privacy">Privacy Policy</Link><span aria-hidden="true">·</span><Link to="/terms">Terms</Link></span>
   <span className="fmuted">Mon–Sat 2:00 PM – 9:00 PM · Lahore · {PHONE}</span>
  </div>
 </div></footer>
}

function aiReply(q){
 const t=q.toLowerCase();
 if(/pain|swell|bleed|emergency|urgent|broken|knocked/.test(t))return `I'm sorry you're uncomfortable. I can't diagnose, and urgent dental problems need a dentist directly — please call us on ${PHONE} (Mon–Sat 2:00 PM–9:00 PM) or message on WhatsApp. If it's a medical emergency, seek urgent care.`;
 if(/hour|open|close|sunday|time|timing/.test(t))return 'We are open Monday to Saturday, 2:00 PM – 9:00 PM. Sunday is closed.';
 if(/where|location|address|lahore/.test(t))return `We are in Lahore. For directions, please call ${PHONE} and our team will guide you.`;
 if(/insurance|price|cost|charge|fee/.test(t))return 'At this time, we do not accept insurance coverage. We offer transparent pricing and flexible payment options for all our services. Please call '+PHONE+' for pricing for your treatment.';
 if(/book|appointment|slot/.test(t))return 'You can book in under a minute: tap Book Now, choose a service and dentist, then pick a day (Mon–Sat) and a time between 2:00 PM and 9:00 PM. In-person and video options are available.';
 if(/doctor|dentist|team|who/.test(t))return 'Our team of 8 includes '+DOCTORS.slice(0,4).map(d=>d.name).join(', ')+' and more — see the Team page for everyone and to book with a specific dentist.';
 const svc=SERVICES.find(s=>t.includes(s.name.toLowerCase().split(' ')[0])||s.name.toLowerCase().split(/[\s&/]+/).some(w=>w.length>4&&t.includes(w)));
 if(svc)return `${svc.name}: ${svc.desc}. You can book it from the Services page or tap Book Now.`;
 if(/hello|hi|salam|assalam/.test(t))return 'Assalam-o-Alaikum and welcome to Dental Prestige — your calm dental home. Ask me about services, our dentists, hours, or booking.';
 return `I can help with services, dentists, opening hours and booking. For anything clinical, our dentists will advise you in person — call ${PHONE} or use the Live tab to message the clinic.`;
}

export function Floats(){
 const {state,update,log,session,thread}=useStore();const nav=useNavigate();const loc=useLocation();
 const [open,setOpen]=useState(false),[tab,setTab]=useState('ai'),[input,setInput]=useState('');
 const [ai,setAi]=useState([{from:'bot',text:'Assalam-o-Alaikum! I can help with services, dentists, hours and booking. (Demo assistant — no medical diagnosis.)'}]);
 const myMsgs=state.live.filter(m=>m.thread==='clinic'||m.thread===thread||!m.thread);
 const unread=myMsgs.filter(m=>(m.fromRole==='admin'||m.fromRole==='doctor'||m.from==='admin')&&m.thread===thread&&!m.seen).length;
 useEffect(()=>{window.__dpChatOpen=open;if(open&&tab==='live'&&unread)update(s=>{s.live.forEach(m=>{if(m.thread===thread)m.seen=true})})},[open,tab]);
 const dash=/^\/(patient|admin|doctor|video)/.test(loc.pathname);
 if(dash)return null; // portals have their own message inboxes
 const send=e=>{e.preventDefault();const text=input.trim();if(!text)return;setInput('');
  if(tab==='ai'){setAi(a=>[...a,{from:'me',text},{from:'bot',text:aiReply(text)}])}
  else update(s=>{s.live.push({id:uid('lv'),from:'patient',fromRole:'patient',fromId:thread,thread,patientName:session?.name||'Guest',text,at:new Date().toISOString(),seen:true});log(s,'Live chat message received')})};
 return <>
  {open&&<div className={'chatpanel'+(loc.pathname==='/book'?' raised':'')} role="dialog" aria-label="Dental Prestige chat">
   <div className="chathead"><div><b>Dental Prestige</b><small>{tab==='ai'?'AI Assistant (Demo)':'Live Chat with Clinic'}</small></div>
    <button className="iconbtn" aria-label="Close chat" onClick={()=>setOpen(false)}><Icon n="x"/></button></div>
   <div className="chattabs"><button className={tab==='ai'?'on':''} onClick={()=>setTab('ai')}>AI Assistant</button>
    <button className={tab==='live'?'on':''} onClick={()=>setTab('live')}>Live Chat{unread>0&&<span className="badge">{unread}</span>}</button></div>
   <div className="chatbody">
    {tab==='ai'?ai.map((m,i)=><div key={i} className={'msg '+m.from}>{m.text}</div>)
     :myMsgs.map(m=><div key={m.id} className={'msg '+((m.fromRole==='patient'||m.from==='patient')&&m.thread===thread?'me':'bot')}>{m.text}</div>)}
    {tab==='ai'&&<div className="chips">{['Opening hours','Book appointment','Implants','Our dentists'].map(c=><button key={c} onClick={()=>setAi(a=>[...a,{from:'me',text:c},{from:'bot',text:aiReply(c)}])}>{c}</button>)}</div>}
   </div>
   <form className="chatfoot" onSubmit={send}><input value={input} onChange={e=>setInput(e.target.value)} placeholder={tab==='ai'?'Ask about services, hours, booking…':'Message the clinic…'} aria-label="Chat message"/>
    <button className="btn gold sm" aria-label="Send message"><Icon n="send" s={16}/></button></form>
   <button className="chatbook" onClick={()=>{setOpen(false);nav('/book')}}>Book an Appointment →</button>
  </div>}
  <div className={'floatstack'+(loc.pathname==='/book'?' raised':'')}>
   <button className="chatfab floatbtn" aria-label={open?'Close chat':'Open chat — AI Assistant and Live Chat'} onClick={()=>setOpen(v=>!v)}><Icon n={open?'x':'chat'} s={24}/><span className="floattip">{open?'Close chat':'Chat with us'}</span>{!open&&unread>0&&<span className="badge fabbadge">{unread}</span>}</button>
   <a className="wafab floatbtn" href={WA} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp">
    <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.2z"/></svg><span className="floattip">WhatsApp</span></a>
  </div>
  {!['/book','/login'].includes(loc.pathname)&&<div className="mobilebar"><a href={PHONE_LINK}><Icon n="phone" s={17}/> Call Now</a><Link to="/book">Book Appointment</Link></div>}
 </>
}
export function ConnPill({compact=false}){
 const {mode,health}=useStore();
 const online=mode==='live'||mode==='polling';
 const label=mode==='checking'?'Connecting…'
  :online?(health?.turso?'Live database connected':mode==='live'?'Live — connected':'Live database connected')
  :'Offline demo mode';
 const cls=mode==='checking'?'checking':online?'online':'offline';
 return <span className={'connpill '+cls} role="status"><span className="conndot"/>{label}{!compact&&online&&<small>{mode==='live'?'instant sync':'syncs in seconds'}</small>}</span>;
}
export const Avatar=({name,size=64})=><span className="avatar" style={{width:size,height:size,fontSize:size*.34}} aria-hidden="true">{initials(name)}</span>;
