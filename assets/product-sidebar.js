(()=>{'use strict';
const products={"flowstate":["FlowState Routine Suite","#168AA8","#E3F7FB","Space Grotesk","DM Mono","F"],"habittrack":["FlowState Routine Suite","#168AA8","#E3F7FB","Space Grotesk","DM Mono","F"],"readwell":["ReadWell Learn Suite","#635BDB","#EFEDFF","Space Grotesk","IBM Plex Mono","R"],"studykit":["ReadWell Learn Suite","#635BDB","#EFEDFF","Space Grotesk","IBM Plex Mono","R"],"promptlab":["ReadWell Learn Suite","#635BDB","#EFEDFF","Space Grotesk","IBM Plex Mono","R"],"datalens":["DataLens","#0891B2","#E0F7FC","IBM Plex Sans","IBM Plex Mono","D"],"roboroute":["RoboRoute","#16A34A","#E4F8EA","Rajdhani","IBM Plex Mono","R"],"budgetboard":["BudgetBoard","#B45309","#FEF3D8","DM Sans","DM Mono","B"],"cvstudio":["CV Studio","#E11D48","#FFE8EF","Libre Franklin","IBM Plex Mono","C"]};
function init(){const main=document.querySelector('main');

if(!main||document.querySelector('.product-sidebar'))return;
const pathParts=location.pathname.split('/').filter(Boolean);let slug=pathParts[pathParts.length-1]||'product';if(/\.html?$/i.test(slug))slug=pathParts[pathParts.length-2]||'product';const p=products[slug]||['Workspace','#6B8EAE','#EAF1F5','Manrope','DM Mono','P'],name=p[0];
document.body.classList.add('pl-product-'+slug);['accent','soft','font','mono'].forEach((k,i)=>document.body.style.setProperty('--product-'+k,[p[1],p[2],"'"+p[3]+"',sans-serif","'"+p[4]+"',monospace"][i]));
const top=document.querySelector('body > nav.top');if(top)top.remove();
if(slug==='readwell'||slug==='sellsmart'){const app=main.closest('.app'),legacySide=app?.querySelector('.sidebar');if(app&&legacySide){const t=document.createElement('button');t.type='button';t.className='app-menu-toggle ps-mobile-toggle';t.setAttribute('aria-label','Open product navigation');t.setAttribute('aria-expanded','false');t.innerHTML='<span class="ps-hamburger" aria-hidden="true"><i></i><i></i><i></i></span>';document.body.append(t);const shade=document.createElement('button');shade.type='button';shade.className='app-menu-backdrop ps-backdrop';shade.hidden=true;shade.setAttribute('aria-label','Close navigation');document.body.append(shade);let closeButton=legacySide.querySelector('.ps-close');if(!closeButton){closeButton=document.createElement('button');closeButton.type='button';closeButton.className='app-menu-close ps-close';closeButton.setAttribute('aria-label','Close navigation');closeButton.textContent='×';legacySide.prepend(closeButton)}function closeMenu(){legacySide.classList.remove('is-open');shade.hidden=true;t.setAttribute('aria-expanded','false');document.body.classList.remove('app-nav-open','pl-nav-open')}function openMenu(){legacySide.classList.add('is-open');shade.hidden=false;t.setAttribute('aria-expanded','true');document.body.classList.add('app-nav-open');closeButton.focus()}t.addEventListener('click',openMenu);closeButton.addEventListener('click',()=>{closeMenu();t.focus()});shade.addEventListener('click',closeMenu);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&legacySide.classList.contains('is-open')){closeMenu();t.focus()}});return;}}
const side=document.createElement('aside');side.className='product-sidebar';side.id='product-workspace-navigation';side.setAttribute('aria-label',name+' workspace navigation');side.innerHTML='<a class="ps-brand" href="../../index.html"><span class="ps-mark">'+p[5]+'</span><span>PORTFOLIO <b>LABS</b></span></a><div class="ps-product"><small>YOUR WORKSPACE</small><strong>'+name+'</strong><span class="ps-local"><i></i> SAVED ON THIS DEVICE</span></div><nav class="ps-nav" aria-label="'+name+' pages"></nav><div class="ps-bottom"><a href="../../projects/index.html">← All products</a><a href="../../account.html">Account settings</a><a href="../../calendar.html">Calendar & reminders</a><a class="ps-home" href="../../index.html">⌂ Back to homepage</a></div><button class="app-menu-close ps-close" type="button" aria-label="Close navigation">×</button>';
const layout=document.createElement('div');layout.className='product-layout';const content=document.createElement('div');content.className='product-content';main.parentNode.insertBefore(layout,main);layout.append(side,content);content.append(main);const backdrop=document.createElement('button');backdrop.type='button';backdrop.className='app-menu-backdrop ps-backdrop';backdrop.hidden=true;backdrop.setAttribute('aria-label','Close workspace navigation');layout.append(backdrop);const footer=document.querySelector('body > footer');if(footer)content.append(footer);
const nav=side.querySelector('.ps-nav');const toggle=document.createElement('button');toggle.className='app-menu-toggle ps-mobile-toggle';toggle.type='button';toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls',side.id);toggle.setAttribute('aria-label','Open '+name+' navigation');toggle.title='Open '+name+' navigation';toggle.innerHTML='<span class="ps-hamburger" aria-hidden="true"><i></i><i></i><i></i></span>';content.insertBefore(toggle,main);
function closeMenu(){side.classList.remove('is-open');backdrop.hidden=true;toggle.setAttribute('aria-expanded','false');document.body.classList.remove('app-nav-open','pl-nav-open')}function openMenu(){side.classList.add('is-open');backdrop.hidden=false;toggle.setAttribute('aria-expanded','true');document.body.classList.add('app-nav-open');side.querySelector('.app-menu-close').focus()}toggle.addEventListener('click',openMenu);document.addEventListener('click',e=>{const close=e.target.closest('.ps-close');if(close&&(close===side.querySelector('.ps-close'))){e.preventDefault();e.stopImmediatePropagation();closeMenu();toggle.focus()}},true);backdrop.addEventListener('click',closeMenu);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&side.classList.contains('is-open')){closeMenu();toggle.focus()}});
let pages=[],built=false;
function build(){if(built)return;
if(slug==='cvstudio'){
const workspaceNav=main.querySelector('.cv-workspace-nav');
const items=workspaceNav?[...workspaceNav.querySelectorAll('button[data-page]')]:[];
if(items.length===5){
built=true;
workspaceNav.hidden=true;
const sync=()=>{items.forEach(item=>{const b=[...nav.querySelectorAll('button')].find(x=>x.dataset.workspacePage===item.dataset.page);if(b)b.classList.toggle('active',item.getAttribute('aria-current')==='page')})};
items.forEach(item=>{
let b=[...nav.querySelectorAll('button[data-workspace-page]')].find(x=>x.dataset.workspacePage===item.dataset.page);
if(!b){b=document.createElement('button');b.type='button';b.className='ps-link';b.dataset.workspacePage=item.dataset.page;b.textContent=item.textContent.trim();nav.append(b);}
b.addEventListener('click',()=>{item.click();sync();closeMenu()});
});
workspaceNav.addEventListener('click',sync);
sync();
return;
}
return; // CV Studio must never fall back to the generic heading collector.
}
const headings=[...main.querySelectorAll('h2')],seen=new Set();headings.forEach((h,i)=>{const node=h.closest('section,.panel,article')||h.parentElement;if(!node||seen.has(node))return;seen.add(node);pages.push({title:h.textContent.trim().replace(/\s+/g,' ').slice(0,30)||'Workspace',node})});if(!pages.length)return;built=true;
const hero=main.querySelector('.hero');const kpis=main.querySelector('.kpis');const overview=document.createElement('button');overview.type='button';overview.className='ps-link';overview.textContent='Overview';nav.append(overview);
pages.forEach((page,i)=>{const b=document.createElement('button');b.type='button';b.className='ps-link';b.textContent=page.title;b.addEventListener('click',()=>show(i));nav.append(b)});
function show(index){const buttons=[...nav.querySelectorAll('button')];buttons.forEach((b,i)=>b.classList.toggle('active',i===(index<0?0:index+1)));pages.forEach((page,i)=>page.node.classList.toggle('pl-page-hidden',index<0||i!==index));if(hero)hero.hidden=index>=0;if(kpis)kpis.hidden=index>=0;main.classList.toggle('pl-overview-mode',index<0);main.scrollIntoView({behavior:'smooth',block:'start'});closeMenu()}
overview.addEventListener('click',()=>show(-1));show(-1);
}
build();if(!built){const observer=new MutationObserver(()=>{if(main.querySelector('h2')){build();if(built)observer.disconnect()}});observer.observe(main,{childList:true,subtree:true})}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();