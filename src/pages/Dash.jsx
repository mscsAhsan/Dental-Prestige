import React,{useEffect,useState} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {Icon,Logo,Avatar} from '../components';
import {useStore} from '../store';

export function Shell({title,groups,active,setActive,children,searchPh,onSearch,badgeMap={}}){
 const {state}=useStore();const [drawer,setDrawer]=useState(false),[bell,setBell]=useState(false),[prof,setProf]=useState(false),[q,setQ]=useState('');
 const unread=state.notifications.filter(n=>!n.read).length;
 useEffect(()=>{const h=e=>{if(e.key==='Escape'){setDrawer(false);setBell(false);setProf(false)}};document.addEventListener('keydown',h);return()=>document.removeEventListener('keydown',h)},[]);
 const side=<>
  <div className="side-logo"><Logo/><span className="demotag">DEMO</span></div>
  {groups.map(g=><div className="sidegroup" key={g.label}><p>{g.label}</p>
   {g.items.map(([id,label,icon])=><button key={id} className={active===id?'on':''} onClick={()=>{setActive(id);setDrawer(false)}}>
    <Icon n={icon} s={18}/><span>{label}</span>{badgeMap[id]>0&&<span className="badge">{badgeMap[id]}</span>}</button>)}</div>)}
  <div className="sidefoot"><Link to="/">← Back to Website</Link><Link to="/book">Book Appointment</Link></div></>;
 return <div className="dash">
  <aside className="sidebar">{side}</aside>
  {drawer&&<><div className="scrim" onClick={()=>setDrawer(false)}/><aside className="sidebar drawer">{side}</aside></>}
  <div className="dashmain">
   <header className="topbar">
    <button className="iconbtn only-mobile" aria-label="Open dashboard menu" onClick={()=>setDrawer(true)}><Icon n="menu"/></button>
    <h1>{title}</h1>
    <form className="topsearch" onSubmit={e=>{e.preventDefault();onSearch&&onSearch(q)}}>
     <Icon n="search" s={17}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder={searchPh||'Search…'} aria-label="Dashboard search"/></form>
    <div className="popwrap"><button className="iconbtn" aria-label="Notifications" onClick={()=>{setBell(v=>!v);setProf(false)}}><Icon n="bell"/>{unread>0&&<span className="badge fabbadge">{unread}</span>}</button>
     {bell&&<div className="pop"><b>Notifications</b>{state.notifications.slice(0,6).map(n=><p key={n.id}><b>{n.title}</b><br/><small>{n.body}</small></p>)}
      {!state.notifications.length&&<p className="muted">No notifications.</p>}</div>}</div>
    <div className="popwrap"><button className="profbtn" aria-label="Profile menu" onClick={()=>{setProf(v=>!v);setBell(false)}}><Avatar name={state.profile.name} size={38}/><span>{state.profile.name}</span><Icon n="chev" s={14}/></button>
     {prof&&<div className="pop right"><Link to="/patient">Patient Portal</Link><Link to="/admin">Admin Demo</Link><Link to="/book">Book Appointment</Link><Link to="/">Website Home</Link></div>}</div>
   </header>
   <div className="dashcontent">{children}</div>
  </div></div>
}
export const Kpi=({icon,label,value,sub})=><div className="kpi"><span className="icobox"><Icon n={icon} s={22}/></span><div><b>{value}</b><span>{label}</span>{sub&&<small>{sub}</small>}</div></div>;
export const Status=({s})=><span className={'status st-'+s.toLowerCase().replace(/\s/g,'-')}>{s}</span>;
