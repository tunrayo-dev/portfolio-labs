(()=>{'use strict';
const preview=document.querySelector('#preview');if(!preview)return;
const sideNames=/^(skills|skills & strengths|leadership & activities|awards & honours|certifications|certifications & awards|nysc|referees)$/i;
const family={
classic:'single',modern:'split',corporate:'corporate',graduate:'centered',heritage:'serif',creative:'cards',editorial:'editorial',asymmetric:'asymmetric','colour-block':'block','soft-minimal':'minimal',executive:'executive',timeline:'timeline','skills-focus':'skills',compact:'compact',balanced:'balanced',profile:'portrait',portrait:'portrait',signature:'signature',snapshot:'profilecard',spotlight:'spotlight',student:'student',tech:'tech',academic:'academic',portfolio:'portfolio',international:'international',
'sidebar-slate':'left','sidebar-emerald':'left','photo-banner':'photo-banner','portrait-card':'photo-card','profile-stack':'left','editorial-columns':'editorial','minimal-serif':'serif','modern-serif':'serif',publication:'publication',monogram:'monogram','vertical-ribbon':'ribbon','dark-header':'dark','geometric':'asymmetric','rounded-panels':'cards','top-band':'block','left-rail':'left','right-rail':'right','skill-bars':'skills','vertical-timeline':'timeline','modular-grid':'modules','portfolio-showcase':'portfolio','tech-console':'tech','academic-columns':'academic','executive-banner':'executive','compact-ledger':'compact',
consultant:'right',legal:'corporate',healthcare:'left',researcher:'academic','public-service':'corporate',operations:'executive','product-manager':'split',developer:'tech',designer:'portfolio',nonprofit:'editorial',internship:'compact','first-job':'student','photo-sidebar':'photo-left','photo-masthead':'photo-banner','photo-editorial':'photo-editorial','photo-corporate':'photo-corporate','photo-minimal':'photo-minimal','photo-executive':'photo-executive','photo-profile':'photo-profile','photo-modern':'photo-split'
};
function render(){
 if(preview.querySelector(':scope > .cv-layout-header'))return;
 const id=[...preview.classList].find(x=>x.startsWith('cv-')&&!['cv-preview-modal-sheet','cv-professional-layout'].includes(x))?.slice(3)||'classic';
 const type=family[id]||'single',nodes=[...preview.children],photo=nodes.find(n=>n.tagName==='IMG'),name=nodes.find(n=>n.tagName==='H2');if(!name)return;
 const ps=nodes.filter(n=>n.tagName==='P'),sections=[];nodes.filter(n=>n.tagName==='H3').forEach(h=>{const s=document.createElement('section');s.className='cv-layout-section';const heading=document.createElement('h3');heading.textContent=h.textContent;s.append(heading);let n=h.nextElementSibling;while(n&&n.tagName!=='H3'){const next=n.nextElementSibling;s.append(n);n=next}sections.push(s)});
 const header=document.createElement('header');header.className='cv-layout-header';const identity=document.createElement('div');identity.className='cv-layout-identity';identity.append(name);ps.slice(0,2).forEach(p=>identity.append(p));if(photo){photo.className='cv-layout-photo';photo.removeAttribute('style');header.append(photo)}header.append(identity);
 const body=document.createElement('div');body.className='cv-layout-body';const main=document.createElement('div'),side=document.createElement('aside');main.className='cv-layout-main';side.className='cv-layout-side';
 let sideItems=sections.filter(s=>sideNames.test(s.querySelector('h3')?.textContent.trim()||''));let mainItems=sections.filter(s=>!sideItems.includes(s));
 if(['left','right','executive','photo-left','photo-executive','skills','corporate','student','tech'].includes(type)&&!sideItems.length&&mainItems.length>2){sideItems=[mainItems.splice(type==='skills'?0:mainItems.length-1,1)[0]]}
 if(type==='skills'){sideItems=[...sections.filter(s=>/skills|certifications/i.test(s.querySelector('h3')?.textContent||''))];mainItems=sections.filter(s=>!sideItems.includes(s))}
 if(type==='academic'||type==='editorial'||type==='publication'){const mid=Math.ceil(sections.length/2);mainItems=sections.slice(0,mid);sideItems=sections.slice(mid)}
 if(type==='portfolio'){const projects=sections.filter(s=>/projects/i.test(s.querySelector('h3')?.textContent||''));mainItems=[...projects,...sections.filter(s=>!projects.includes(s))];sideItems=sections.filter(s=>/skills|certifications/i.test(s.querySelector('h3')?.textContent||''));mainItems=mainItems.filter(s=>!sideItems.includes(s))}
 mainItems.forEach(s=>main.append(s));sideItems.forEach(s=>side.append(s));
 if(['timeline'].includes(type))main.classList.add('cv-layout-timeline-list');
 if(type==='cards'||type==='modules'||type==='skills'||type==='portfolio')main.classList.add('cv-layout-card-grid');
 if(type==='compact')main.classList.add('cv-layout-compact-list');
 body.append(main);if(side.children.length)body.append(side);
 preview.replaceChildren(header,body);preview.classList.add('cv-professional-layout','cv-family-'+type);preview.dataset.layoutFamily=type;
}
new MutationObserver(()=>{if(!preview.querySelector(':scope > .cv-layout-header'))render()}).observe(preview,{childList:true});
render();
})();