export const PHONE='0335 1021026', PHONE_LINK='tel:+923351021026', WA='https://wa.me/923351021026', EMAIL='dentalprestigepk@gmail.com';
export const SERVICES=[
{id:'scaling-polishing',name:'Scaling and Polishing',cat:'Preventive Care',icon:'sparkle',desc:'Professional cleaning to remove plaque and tartar, helping maintain healthy gums and prevent gum disease',detail:'A gentle professional clean that removes plaque and tartar build-up, followed by polishing for a smooth, fresh finish. Your dentist will also check your gums and share simple home-care guidance.'},
{id:'teeth-whitening',name:'Teeth Whitening',cat:'Cosmetic Dentistry',icon:'sun',desc:'Safe and effective treatments to brighten your smile and reduce stains caused by food, drinks, or aging',detail:'A carefully supervised whitening treatment designed to lift everyday stains and brighten your natural smile, with comfort checked at every step.'},
{id:'implants',name:'Implants',cat:'Restorative Dentistry',icon:'anchor',desc:'Permanent solutions for missing teeth that look, feel, and function like natural teeth',detail:'Implants replace missing teeth with a stable, natural-looking result. Your dentist will assess suitability, explain each stage, and plan treatment around your comfort.'},
{id:'clear-aligners',name:'Clear Aligners',cat:'Orthodontics',icon:'smile',desc:'Nearly invisible orthodontic trays designed to straighten teeth comfortably and discreetly',detail:'A series of nearly invisible trays that gradually straighten teeth. Removable for eating and brushing, they fit discreetly into daily life.'},
{id:'root-canal',name:'Root Canal Treatment',cat:'Restorative Dentistry',icon:'shield',desc:'Gentle treatment to relieve tooth pain and save a damaged or infected tooth',detail:'When the inner pulp of a tooth is infected or damaged, root canal treatment removes the infection, relieves pain and helps save your natural tooth.'},
{id:'crowns-bridges',name:'Crowns & Bridges',cat:'Restorative Dentistry',icon:'crown',desc:'Strong, natural-looking restorations to protect damaged teeth or replace missing ones',detail:'Crowns protect and strengthen weakened teeth, while bridges replace one or more missing teeth with a fixed, natural-looking result.'},
{id:'braces',name:'Braces / Orthodontics',cat:'Orthodontics',icon:'smile',desc:'Orthodontic treatment to straighten teeth and correct bite alignment at any age',detail:'Orthodontic assessment and treatment planning to straighten teeth, close gaps and improve how your bite fits together.'},
{id:'kids-dentistry',name:'Kids Dentistry',cat:'Family Dentistry',icon:'heart',desc:'Friendly, gentle dental care that helps children feel relaxed and confident',detail:'Calm, friendly appointments for younger patients, focused on prevention, healthy habits and a positive first experience of the dentist.'},
{id:'gum-treatment',name:'Gum Treatment',cat:'Preventive Care',icon:'leaf',desc:'Care for bleeding, swollen or sensitive gums to restore gum health',detail:'Assessment and treatment for gum problems such as bleeding or swelling, with a clear plan to restore and maintain healthy gums.'},
{id:'dentures',name:'Dentures',cat:'Restorative Dentistry',icon:'smile',desc:'Comfortable, natural-looking dentures to restore your smile and chewing',detail:'Custom-made dentures designed for comfort, appearance and everyday function, with adjustments to help them feel right.'},
{id:'veneers',name:'Veneers & Smile Design',cat:'Cosmetic Dentistry',icon:'sparkle',desc:'Refined cosmetic treatment to reshape and brighten your smile',detail:'A smile-design approach that considers shape, shade and proportion, using veneers where suitable for a natural, polished result.'},
{id:'wisdom-tooth',name:'Wisdom Tooth Extraction',cat:'Oral Surgery',icon:'shield',desc:'Careful assessment and removal of troublesome wisdom teeth',detail:'If a wisdom tooth is causing pain or crowding, your dentist will assess it carefully, explain your options and plan removal with aftercare guidance.'},
{id:'fillings',name:'Tooth-Coloured Fillings',cat:'Restorative Dentistry',icon:'plus',desc:'Natural-looking fillings that repair cavities while blending with your tooth',detail:'Tooth-coloured filling material repairs cavities and small damage while blending in with the natural shade of your tooth.'},
];
export const DOCTORS=[
{id:'minam-qureshi',name:'Dr. Muhammad Minam Qureshi',cred:'Assistant Professor, RLMC, Lahore',focus:'General & restorative dentistry'},
{id:'zeeshan-tahir',name:'Dr. Zeeshan Tahir',cred:'BDS, MCPS, C-IMP, Certified Implantologist',focus:'Dental implants'},
{id:'hamza-shahid',name:'Dr Hamza Shahid',cred:'Managing Director, C-Implant, BDS, RDS',focus:'Implants & clinic leadership'},
{id:'anns-aftab',name:'Dr. Muhammad Anns Aftab',cred:'BDS, RDS, C-Implants, C-Orthodontics, PDAGD',focus:'Implants & orthodontics'},
{id:'isham-jawaid',name:'Dr. Isham Jawaid',cred:'BDS, MOrth RCSEd, Orthodontist',focus:'Orthodontics'},
{id:'abdullah-wasti',name:'Dr Abdullah Wasti',cred:'BDS, RDS, C-Implant',focus:'Implants & general dentistry'},
{id:'zunera-wajid',name:'Dr Zunera Wajid',cred:'BDS, RDS',focus:'General dentistry'},
{id:'shanza-toor',name:'Dr Shanza Mustansar Toor',cred:'BDS, RDS',focus:'General & cosmetic dentistry'},
];
export const REVIEWS=[
{name:'Qasim Raza',text:'Best dental clinic in Lahore. Highly recommended.'},
{name:'Warda Khan',text:'My dad got 2 implants from here. Great work and no post-op pain. Very comfortable and aesthetic environment.'},
{name:'Yunus Khan',text:'Best place to visit, highly recommended!!'},
{name:'Zarnab Shahadat',text:'Very hygienic & aesthetic space. Got my scaling, polishing, and teeth whitening done by Dr. Shanza and Dr. Anns. Definitely visiting again! ✨'},
{name:'Doctor Qirat',text:'Best dental clinic. Very comfortable and hygienic.'},
{name:'Anns Aftab',text:'Best dental clinic to ever visit. Best aesthetics.'},
{name:'Qurat Manzoor',text:'Had a great experience with my implant procedure.'},
{name:'Ali Tarar',text:'Best scaling and polishing.'},
{name:'Zeerak Ali',text:'Amazing work.'},
];
export const initials=n=>n.replace(/^Dr\.?\s+/,'').split(' ').filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase();
export const svcName=id=>SERVICES.find(s=>s.id===id)?.name||id;
export const docName=id=>id==='first-available'?'First Available Dentist':(DOCTORS.find(d=>d.id===id)?.name||id);
export const fmtDate=d=>{if(!d)return'—';const x=new Date(d+'T12:00:00');return x.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'})};
