import React,{Suspense,lazy,useEffect} from 'react';
import {Routes,Route,useLocation,Link,Navigate} from 'react-router-dom';
import {useStore} from './store';
import {Header,Footer,Floats} from './components';
const Home=lazy(()=>import('./pages/Public').then(m=>({default:m.Home})));
const ServicesPage=lazy(()=>import('./pages/Public').then(m=>({default:m.ServicesPage})));
const ServiceDetail=lazy(()=>import('./pages/Public').then(m=>({default:m.ServiceDetail})));
const TeamPage=lazy(()=>import('./pages/Public').then(m=>({default:m.TeamPage})));
const DoctorProfile=lazy(()=>import('./pages/Public').then(m=>({default:m.DoctorProfile})));
const AboutPage=lazy(()=>import('./pages/Public').then(m=>({default:m.AboutPage})));
const ReviewsPage=lazy(()=>import('./pages/Public').then(m=>({default:m.ReviewsPage})));
const ContactPage=lazy(()=>import('./pages/Public').then(m=>({default:m.ContactPage})));
const FaqPage=lazy(()=>import('./pages/Public').then(m=>({default:m.FaqPage})));
const SearchPage=lazy(()=>import('./pages/Public').then(m=>({default:m.SearchPage})));
const LegalPage=lazy(()=>import('./pages/Public').then(m=>({default:m.LegalPage})));
const Booking=lazy(()=>import('./pages/Booking'));
const Patient=lazy(()=>import('./pages/Patient'));
const Admin=lazy(()=>import('./pages/Admin'));
const Video=lazy(()=>import('./pages/Video'));
const Doctor=lazy(()=>import('./pages/Doctor'));
const Login=lazy(()=>import('./pages/Login'));
function RequireRole({role,children}){const {session}=useStore();
 if(session?.role===role)return children;
 return <Navigate to={'/login?next=/'+role} replace/>}
const prefetch=()=>{import('./pages/Public');import('./pages/Booking');import('./pages/Patient');import('./pages/Admin');import('./pages/Video');import('./pages/Doctor');import('./pages/Login')};
function ScrollTop(){const {pathname}=useLocation();useEffect(()=>{window.scrollTo(0,0)},[pathname]);return null}
/* V3: content is visible by default. No IntersectionObserver gating —
   .reveal is a subtle visible-start animation in styles.css only. */
export default function App(){
 const {pathname}=useLocation();
 const dash=pathname.startsWith('/patient')||pathname.startsWith('/admin')||pathname.startsWith('/doctor')||pathname.startsWith('/video')||pathname.startsWith('/login');
 useEffect(()=>{const t=setTimeout(prefetch,600);return()=>clearTimeout(t)},[]);
 return <><ScrollTop/>
  {!dash&&<Header/>}
  <Suspense fallback={<div className="invisible-fallback" aria-hidden="true"/>}>
  <Routes>
   <Route path="/" element={<Home/>}/>
   <Route path="/services" element={<ServicesPage/>}/>
   <Route path="/services/:id" element={<ServiceDetail/>}/>
   <Route path="/team" element={<TeamPage/>}/>
   <Route path="/team/:id" element={<DoctorProfile/>}/>
   <Route path="/about" element={<AboutPage/>}/>
   <Route path="/reviews" element={<ReviewsPage/>}/>
   <Route path="/contact" element={<ContactPage/>}/>
   <Route path="/faq" element={<FaqPage/>}/>
   <Route path="/search" element={<SearchPage/>}/>
   <Route path="/privacy" element={<LegalPage kind="privacy"/>}/>
   <Route path="/terms" element={<LegalPage kind="terms"/>}/>
   <Route path="/book" element={<Booking/>}/>
   <Route path="/login" element={<Login/>}/>
   <Route path="/patient" element={<RequireRole role="patient"><Patient/></RequireRole>}/>
   <Route path="/doctor" element={<RequireRole role="doctor"><Doctor/></RequireRole>}/>
   <Route path="/admin" element={<RequireRole role="admin"><Admin/></RequireRole>}/>
   <Route path="/video/:id" element={<Video/>}/>
   <Route path="*" element={<main className="section page"><div className="wrap narrow center"><h1 className="pageh">Page Not Found</h1><p className="muted">That page doesn't exist.</p><Link className="btn gold lg" to="/">Back to Home</Link></div></main>}/>
  </Routes></Suspense>
  {!dash&&<Footer/>}
  <Floats/>
 </>}
