import React,{useEffect,useRef,useState} from 'react';
import {Link,useParams} from 'react-router-dom';
import {svcName,docName,fmtDate} from '../data';
import {Icon,Avatar,Logo} from '../components';
import {useStore} from '../store';

export default function Video(){
 const {id}=useParams();const {state}=useStore();
 const appt=state.appointments.find(a=>a.id===id);
 const vidRef=useRef(),streamRef=useRef();
 const [cam,setCam]=useState(false),[mic,setMic]=useState(true),[camOn,setCamOn]=useState(true),[secs,setSecs]=useState(0),[ended,setEnded]=useState(false);
 const [chat,setChat]=useState([{from:'bot',text:'Assalam-o-Alaikum, welcome to your Dental Prestige video consultation (demo).'}]),[input,setInput]=useState('');
 useEffect(()=>{let live=true;
  if(navigator.mediaDevices?.getUserMedia){navigator.mediaDevices.getUserMedia({video:true,audio:true})
   .then(s=>{if(!live){s.getTracks().forEach(t=>t.stop());return}streamRef.current=s;setCam(true);if(vidRef.current)vidRef.current.srcObject=s})
   .catch(()=>setCam(false))}
  return()=>{live=false;streamRef.current?.getTracks().forEach(t=>t.stop())}},[]);
 useEffect(()=>{if(ended)return;const t=setInterval(()=>setSecs(s=>s+1),1000);return()=>clearInterval(t)},[ended]);
 const toggle=(kind)=>{const s=streamRef.current;
  if(kind==='mic'){setMic(v=>{s?.getAudioTracks().forEach(t=>t.enabled=!v);return !v})}
  else setCamOn(v=>{s?.getVideoTracks().forEach(t=>t.enabled=!v);return !v})};
 const mm=String(Math.floor(secs/60)).padStart(2,'0'),ss=String(secs%60).padStart(2,'0');
 const title=appt?`${svcName(appt.service)} · ${docName(appt.doctor)}`:'Video Consultation';
 if(ended)return <main className="section page"><div className="wrap narrow"><div className="card success big">
  <Icon n="check" s={42}/><h1 className="pageh">Consultation Ended</h1>
  <p>Duration: <b className="goldt">{mm}:{ss}</b>{appt&&<> · {title} · {fmtDate(appt.date)} {appt.time}</>}</p>
  <p className="muted">Demo summary — no real call took place and nothing was recorded or transmitted. Your dentist will confirm any next steps at the clinic.</p>
  <div className="ctas"><Link className="btn gold lg" to="/patient">Back to Patient Portal</Link><Link className="btn outline lg" to="/book">Book Follow-up</Link></div>
 </div></div></main>;
 return <main className="videopage"><div className="wrap">
  <div className="videohead"><Logo/><div><h1>{title}</h1><p className="muted small">Demo video room · {mm}:{ss} · {appt?fmtDate(appt.date)+' '+appt.time:''}</p></div>
   <span className="demotag">DEMO</span></div>
  <div className="videogrid"><div className="stage">
    {cam&&camOn?<video ref={vidRef} autoPlay muted playsInline aria-label="Your camera preview"/>
     :<div className="stagefallback"><Avatar name={state.profile.name} size={96}/><p>{cam?'Camera is off':'Camera unavailable or permission denied — you can still use chat and controls.'}</p></div>}
    <span className="stagename">You ({state.profile.name}){mic?'':' · muted'}</span>
    <div className="pip"><Avatar name={appt?docName(appt.doctor):'Dental Prestige'} size={54}/><small>{appt?docName(appt.doctor):'Dentist'} (demo)</small></div>
   </div>
   <aside className="videochat"><h2>In-call Chat</h2>
    <div className="chatbody">{chat.map((m,i)=><div key={i} className={'msg '+m.from}>{m.text}</div>)}</div>
    <form className="chatfoot" onSubmit={e=>{e.preventDefault();if(!input.trim())return;
      setChat(c=>[...c,{from:'me',text:input},{from:'bot',text:'Thank you — noted for your consultation (demo reply).'}]);setInput('')}}>
     <input value={input} onChange={e=>setInput(e.target.value)} placeholder="Type a message…" aria-label="In-call chat message"/>
     <button className="btn gold sm" aria-label="Send chat message"><Icon n="send" s={15}/></button></form>
   </aside></div>
  <div className="videocontrols">
   <button className={'vbtn'+(mic?'':' off')} onClick={()=>toggle('mic')} aria-pressed={!mic}><Icon n="mic" s={20}/>{mic?'Mute':'Unmute'}</button>
   <button className={'vbtn'+(camOn?'':' off')} onClick={()=>toggle('cam')} aria-pressed={!camOn}><Icon n="video" s={20}/>{camOn?'Camera Off':'Camera On'}</button>
   <button className="vbtn end" onClick={()=>{streamRef.current?.getTracks().forEach(t=>t.stop());setEnded(true)}}><Icon n="phone" s={20}/>End Call</button>
  </div>
  <p className="small muted center">Your camera preview stays on your device. This is a simulated demo room — no video is transmitted or recorded.</p>
 </div></main>
}
