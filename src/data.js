export const PHONE='0335 1021026', PHONE_LINK='tel:+923351021026', WA='https://wa.me/923351021026', EMAIL='dentalprestigepk@gmail.com';
export const SERVICES=[
{id:'scaling-polishing',name:'Scaling and Polishing',cat:'Preventive Care',icon:'sparkle',desc:'Professional cleaning to remove plaque and tartar, helping maintain healthy gums and prevent gum disease',detail:'A gentle professional clean that removes plaque and tartar build-up, followed by polishing for a smooth, fresh finish. Your dentist will also check your gums and share simple home-care guidance.'},
{id:'teeth-whitening',name:'Teeth Whitening',cat:'Cosmetic Dentistry',icon:'sun',desc:'Safe and effective treatments to brighten your smile and reduce stains caused by food, drinks, or aging',detail:'A carefully supervised whitening treatment designed to lift everyday stains and brighten your natural smile, with comfort checked at every step.'},
{id:'implants',name:'Implants',cat:'Restorative Dentistry',icon:'anchor',desc:'Permanent solutions for missing teeth that look, feel, and function like natural teeth',detail:'Implants replace missing teeth with a stable, natural-looking result. Your dentist will assess suitability, explain each stage, and plan treatment around your comfort.'},
{id:'clear-aligners',name:'Clear Aligners',cat:'Orthodontics',icon:'smile',desc:'Nearly invisible orthodontic trays designed to straighten teeth comfortably and discreetly',detail:'A series of nearly invisible trays that gradually straighten teeth. Removable for eating and brushing, they fit discreetly into daily life.'},
{id:'fillings',name:'Fillings',cat:'Restorative Dentistry',icon:'plus',desc:'Tooth-colored restorations used to repair cavities and restore the natural function of your teeth',detail:'Tooth-colored filling material repairs cavities and small damage while blending in with the natural shade of your tooth.'},
{id:'pit-fissure-sealants',name:'Pit and Fissure Sealants',cat:'Preventive Care',icon:'shield',desc:'Protective coatings applied to back teeth to prevent cavities, especially helpful for children and teens',detail:'A thin protective coating is applied to the grooves of back teeth to help seal out plaque and reduce the risk of cavities.'},
{id:'simple-extractions',name:'Simple Extractions',cat:'Oral Surgery',icon:'check',desc:'Gentle removal of teeth that are damaged, decayed, or no longer restorable',detail:'Your dentist will numb the area, gently remove the tooth and explain simple aftercare so the site heals comfortably.'},
{id:'surgical-extractions',name:'Surgical Extractions',cat:'Oral Surgery',icon:'shield',desc:'Advanced tooth removal procedures performed with care for impacted or difficult-to-extract teeth',detail:'For impacted or difficult teeth, treatment is carefully planned and performed with comfort, safety and clear aftercare guidance.'},
{id:'root-canal-treatments',name:'Root Canal Treatments',cat:'Restorative Dentistry',icon:'heart',desc:'Treatment to remove infection from inside the tooth, relieving pain while preserving the natural tooth structure',detail:'When the inner pulp of a tooth is infected or damaged, root canal treatment removes the infection, relieves pain and helps save your natural tooth.'},
{id:'crowns-and-bridge',name:'Crowns and Bridge',cat:'Restorative Dentistry',icon:'crown',desc:'Custom restorations designed to strengthen damaged teeth or replace missing ones for a natural appearance',detail:'Crowns protect and strengthen weakened teeth, while a bridge replaces one or more missing teeth with a fixed, natural-looking result.'},
{id:'dentures',name:'Dentures',cat:'Restorative Dentistry',icon:'smile',desc:'Removable replacements for missing teeth that restore chewing ability and facial balance',detail:'Custom-made dentures designed for comfort, appearance and everyday function, with adjustments to help them feel right.'},
{id:'veneers',name:'Veneers',cat:'Cosmetic Dentistry',icon:'sparkle',desc:'Thin, custom-made shells placed on the front of teeth to improve shape, color, and overall appearance',detail:'Veneers are planned around shape, shade and proportion for a natural, polished result.'},
{id:'metal-braces',name:'Metal Braces',cat:'Orthodontics',icon:'award',desc:'Traditional orthodontic treatment used to correct alignment and bite issues effectively',detail:'Orthodontic assessment and treatment planning to straighten teeth, close gaps and improve how your bite fits together.'},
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
