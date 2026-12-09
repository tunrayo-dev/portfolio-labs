(()=>{'use strict';
const preview=document.querySelector('#preview');if(!preview)return;
const sideNames=/^(skills|skills & strengths|leadership & activities|awards & honours|certifications|certifications & awards|nysc|referees|contact)$/i;
const legacy={
'sample-editorial':'editorial','sample-green-sidebar':'left','sample-creative-grid':'cards','sample-executive':'executive','sample-minimalist':'minimal','sample-colour-story':'horizontal','sample-portrait':'portrait','sample-timeline':'timeline','sample-swiss-grid':'grid','sample-modern-classic':'serif',classic:'single',modern:'split',corporate:'corporate',graduate:'centered',heritage:'serif',creative:'cards',editorial:'editorial',asymmetric:'asymmetric','colour-block':'block','soft-minimal':'minimal',executive:'executive',timeline:'timeline','skills-focus':'skills',compact:'compact',balanced:'balanced',profile:'portrait',portrait:'portrait',signature:'signature',snapshot:'profilecard',spotlight:'spotlight',student:'student',tech:'tech',academic:'academic',portfolio:'portfolio',international:'international',
'sidebar-slate':'left','sidebar-emerald':'left','photo-banner':'photo-banner','portrait-card':'photo-card','profile-stack':'left','editorial-columns':'editorial','minimal-serif':'serif','modern-serif':'serif',publication:'publication',monogram:'monogram','vertical-ribbon':'ribbon','dark-header':'dark','geometric':'asymmetric','rounded-panels':'cards','top-band':'block','left-rail':'left','right-rail':'right','skill-bars':'skills','vertical-timeline':'timeline','modular-grid':'modules','portfolio-showcase':'portfolio','tech-console':'tech','academic-columns':'academic','executive-banner':'executive','compact-ledger':'compact',
consultant:'right',legal:'corporate',healthcare:'left',researcher:'academic','public-service':'corporate',operations:'executive','product-manager':'split',developer:'tech',designer:'portfolio',nonprofit:'editorial',internship:'compact','first-job':'student','photo-sidebar':'photo-left','photo-masthead':'photo-banner','photo-editorial':'photo-editorial','photo-corporate':'photo-corporate','photo-minimal':'photo-minimal','photo-executive':'photo-executive','photo-profile':'photo-profile','photo-modern':'photo-split'
};
const leftTypes=new Set(['left','executive','photo-left','photo-executive','skills','corporate','student','tech','grid','sidebar-left','vertical-rail','skills-matrix','healthcare','consultant','info-panel','blueprint','modules','photo-column']);
const rightTypes=new Set(['right','sidebar-right','reverse-rail']);
const splitTypes=new Set(['academic','editorial','publication','research']);
function render(target=preview){
 if(!target)return;
 if(target.querySelector(':scope > .cv-layout-header')){const current=[...target.classList].find(x=>x.startsWith('cv-sample-'));if(current)target.classList.add('cv-'+current.slice(3));return;}
 const id=[...target.classList].find(x=>x.startsWith('cv-')&&!['cv-preview-modal-sheet','cv-professional-layout'].includes(x))?.slice(3)||'classic';
 const type=target.dataset.templateLayout||legacy[id]||'single';
 const nodes=[...target.children],photo=nodes.find(n=>n.tagName==='IMG'),name=nodes.find(n=>n.tagName==='H2');if(!name)return;
 const ps=nodes.filter(n=>n.tagName==='P'),sections=[];
 nodes.filter(n=>n.tagName==='H3').forEach(h=>{
  const section=document.createElement('section');section.className='cv-layout-section';
  const heading=document.createElement('h3');heading.textContent=h.textContent;section.append(heading);
  let node=h.nextElementSibling;while(node&&node.tagName!=='H3'){const next=node.nextElementSibling;section.append(node);node=next}
  sections.push(section);
 });
 const header=document.createElement('header');header.className='cv-layout-header';
 const identity=document.createElement('div');identity.className='cv-layout-identity';identity.append(name);ps.slice(0,2).forEach(p=>identity.append(p));
 if(photo){photo.className='cv-layout-photo';photo.removeAttribute('style');header.append(photo)}else if(target.dataset.photoCapable==='true'){const placeholder=document.createElement('div');placeholder.className='cv-layout-photo-placeholder';placeholder.setAttribute('aria-label','Optional profile photo');header.append(placeholder)}
 if(type==='monogram'){const mark=document.createElement('div');mark.className='cv-layout-monogram';mark.textContent=(name.textContent||'CV').trim().split(/\s+/).slice(0,2).map(part=>part[0]||'').join('').toUpperCase();header.append(mark)}
 header.append(identity);
 const body=document.createElement('div');body.className='cv-layout-body';
 const main=document.createElement('div'),side=document.createElement('aside');main.className='cv-layout-main';side.className='cv-layout-side';
 const isAtelierTen=id.startsWith('sample-');
 let sideItems=(isAtelierTen||leftTypes.has(type)||rightTypes.has(type))?sections.filter(section=>sideNames.test(section.querySelector('h3')?.textContent.trim()||'')||(isAtelierTen&&/^(education|skills)$/i.test(section.querySelector('h3')?.textContent.trim()||''))):[];
 let mainItems=sections.filter(section=>!sideItems.includes(section));
 if(isAtelierTen)mainItems=sections.filter(section=>!sideItems.includes(section));
 if(type==='horizontal'&&!sideItems.length&&mainItems.length>2){sideItems=mainItems.splice(Math.max(1,mainItems.length-2),2)}
 if((leftTypes.has(type)||rightTypes.has(type))&&!sideItems.length&&mainItems.length>2){
  const chosen=type==='skills'||type==='skills-matrix'?0:mainItems.length-1;
  sideItems=[mainItems.splice(chosen,1)[0]];
 }
 if(type==='skills'||type==='skills-matrix'){
  sideItems=sections.filter(section=>/skills|certifications/i.test(section.querySelector('h3')?.textContent||''));
  mainItems=sections.filter(section=>!sideItems.includes(section));
 }
 if(splitTypes.has(type)&&!isAtelierTen){
  const mid=Math.ceil(sections.length/2);mainItems=sections.slice(0,mid);sideItems=sections.slice(mid);
 }
 if(type==='portfolio'){
  const projects=sections.filter(section=>/projects|selected work|portfolio/i.test(section.querySelector('h3')?.textContent||''));
  sideItems=sections.filter(section=>/skills|certifications|tools/i.test(section.querySelector('h3')?.textContent||''));
  mainItems=[...projects,...sections.filter(section=>!projects.includes(section)&&!sideItems.includes(section))];
 }
 mainItems.forEach(section=>main.append(section));sideItems.forEach(section=>side.append(section));
 if(type==='timeline')main.classList.add('cv-layout-timeline-list');
 if(['cards','modules','skills','portfolio','modular-grid'].includes(type))main.classList.add('cv-layout-card-grid');
 if(['compact','ledger'].includes(type))main.classList.add('cv-layout-compact-list');
 if(type==='double-column')main.classList.add('cv-layout-double-column');
 body.append(main);if(side.children.length)body.append(side);
 target.replaceChildren(header,body);
 target.classList.add('cv-professional-layout','cv-family-'+type);
 if(id.startsWith('sample-'))target.classList.add('cv-'+id);
 target.dataset.layoutFamily=type;
}
window.cvStudioRenderLayout=render;
new MutationObserver(()=>{if(!preview.querySelector(':scope > .cv-layout-header'))render(preview)}).observe(preview,{childList:true});
render(preview);
})();