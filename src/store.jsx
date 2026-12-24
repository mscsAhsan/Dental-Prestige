import React,{createContext,useContext,useEffect,useState} from 'react';
const KEY='dental-prestige-v2';
const OLD_KEY='dental-prestige-v1';
const SVC_MAP={'root-canal':'root-canal-treatments','crowns-bridges':'crowns-and-bridge','braces':'metal-braces','kids-dentistry':'pit-fissure-sealants','gum-treatment':'scaling-polishing','wisdom-tooth':'surgical-extractions'};
const VALID=new Set(['scaling-polishing','teeth-whitening','implants','clear-aligners','fillings','pit-fissure-sealants','simple-extractions','surgical-extractions','root-canal-treatments','crowns-and-bridge','dentures','veneers','metal-braces']);
const migrate=s=>{if(!s||typeof s!=='object')return s;const map=id=>VALID.has(id)?id:(SVC_MAP[id]||'scaling-polishing');if(Array.isArray(s.appointments))s.appointments.forEach(a=>{if(a)a.service=map(a.service)});if(Array.isArray(s.hiddenServices))s.hiddenServices=[...new Set(s.hiddenServices.map(map))];return s};
const todayPlus=n=>{const d=new Date();d.setDate(d.getDate()+n);while(d.getDay()===0)d.setDate(d.getDate()+1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const seed=()=>({
 appointments:[
  {id:'demo1',ref:'DP-DEMO01',patient:'Demo Patient',email:'demo@example.com',phone:'0300 0000000',service:'scaling-polishing',doctor:'shanza-toor',date:todayPlus(2),time:'5:00 PM',mode:'In-person',status:'Confirmed',notes:'Demo appointment',demo:true},
  {id:'demo2',ref:'DP-DEMO02',patient:'Demo Patient',email:'demo@example.com',phone:'0300 0000000',service:'teeth-whitening',doctor:'anns-aftab',date:todayPlus(5),time:'6:30 PM',mode:'Video',status:'Requested',notes:'Demo video consultation',demo:true},
  {id:'demo3',ref:'DP-DEMO03',patient:'Demo Patient',email:'demo@example.com',phone:'0300 0000000',service:'implants',doctor:'zeeshan-tahir',date:todayPlus(-7),time:'4:00 PM',mode:'In-person',status:'Completed',notes:'Demo completed visit',demo:true},
 ],
 enquiries:[{id:'enq-demo',name:'Demo Enquiry',email:'demo@example.com',phone:'0300 0000000',message:'Demo: I would like to ask about clear aligners.',at:new Date().toISOString(),read:false,demo:true}],
 live:[{id:'lv1',from:'admin',text:'Assalam-o-Alaikum, welcome to Dental Prestige. How can we help?',at:new Date().toISOString(),seen:true}],
 hiddenReviews:[],hiddenDoctors:[],hiddenServices:[],
 announcement:{text:'',published:false},
 activity:[{id:'a1',text:'Demo workspace initialised',at:new Date().toISOString()}],
 notifications:[{id:'n1',title:'Welcome to Dental Prestige',body:'Your demo patient portal is ready. Bookings you make here appear in Appointments.',at:new Date().toISOString(),read:false}],
 profile:{name:'Demo Patient',email:'demo@example.com',phone:'0300 0000000',city:'Lahore'},
 family:[{id:'f1',name:'Demo Family Member',relation:'Family',phone:'0300 0000000'}],
 patientMessages:[{id:'m1',from:'Dental Prestige',text:'Demo message: please arrive a few minutes before your appointment.',at:new Date().toISOString(),read:false}],
});
const Ctx=createContext(null);
export function StoreProvider({children}){
 const [state,setState]=useState(()=>{try{const raw=localStorage.getItem(KEY)||localStorage.getItem(OLD_KEY);if(raw){const p=migrate(JSON.parse(raw));return {...seed(),...p}}}catch(e){} return seed()});
 useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}},[state]);
 const update=fn=>setState(s=>{if(typeof fn!=='function')return fn;const n=structuredClone(s);const r=fn(n);return r===undefined?n:r});
 const log=(s,text)=>{s.activity.unshift({id:'a'+Date.now()+Math.random(),text,at:new Date().toISOString()});s.activity=s.activity.slice(0,80)};
 const notify=(s,title,body)=>{s.notifications.unshift({id:'n'+Date.now()+Math.random(),title,body,at:new Date().toISOString(),read:false})};
 return <Ctx.Provider value={{state,update,log,notify}}>{children}</Ctx.Provider>
}
export const useStore=()=>useContext(Ctx);
export const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
