(()=>{'use strict';
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const main=$('main.wrap'),hero=main?.querySelector('.hero'),grid=main?.querySelector('.grid.two'),gallery=$('.cv-design-gallery');
if(!main||!hero||!grid||!gallery)return;
const details=grid.querySelector('.panel:first-child'),previewPanel=grid.querySelector('.panel:nth-child(2)');
if(!details||!previewPanel)return;
const css=document.createElement('style');css.textContent=`
.cv-workspace-nav{display:none!important;gap:7px;flex-wrap:wrap;margin:20px 0 18px;padding:7px;border:1px solid #e5e7eb;border-radius:13px;background:#fff8f7;position:sticky;top:8px;z-index:5;box-shadow:0 4px 18px #7b33400a}
.cv-workspace-nav button{border:0;background:transparent;border-radius:9px;padding:10px 13px;font:600 13px inherit;color:#5d6472;cursor:pointer}
.cv-workspace-nav button[aria-current=page]{background:#236b4b;color:#fff}
.cv-workspace-page{display:none;min-height:360px}.cv-workspace-page.active{display:block}
.cv-overview-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:18px 0}
.cv-overview-stat{padding:16px;border:1px solid #f0d8d8;border-radius:12px;background:#fff}
.cv-overview-stat strong{display:block;font-size:24px;margin:6px 0}.cv-overview-stat span{font-size:12px;color:#687184}
.cv-overview-actions{display:flex;gap:9px;flex-wrap:wrap;margin:16px 0}
.cv-overview-actions button,.cv-mycv-actions button{border:1px solid #ead2d3;border-radius:9px;padding:10px 13px;background:#fffaf9;cursor:pointer;font-weight:650}
.cv-overview-actions button.primary,.cv-mycv-actions button.primary{background:#236b4b;color:#fff;border-color:#236b4b}
.cv-mycv-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:16px}
.cv-mycv-card{border:1px solid #e5e7eb;border-radius:12px;padding:16px;background:#fff;min-width:0}
.cv-mycv-card h3{margin:0 0 7px;font-size:15px}.cv-mycv-card p{font-size:12px;color:#687184;line-height:1.5;overflow-wrap:anywhere}
.cv-mycv-actions{display:flex;gap:7px;flex-wrap:wrap;margin-top:12px}.cv-mycv-actions button{font-size:12px}
.cv-tools{display:none!important}.cv-extra #xSaveMaster,.cv-extra #xLoadMaster{display:none!important}.cv-extra #xSaveMaster{display:none!important}.cv-page-heading{margin-bottom:15px}.cv-extra #xSaveMaster,.cv-extra #xLoadMaster{display:none!important}.cv-page-heading p{color:#687184;font-size:13px}
.cv-empty-state{padding:24px;border:1px dashed #dcbfc2;border-radius:12px;text-align:center;color:#687184;background:#fffaf9}
#cv-live-preview-page .panel{margin:0}#cv-live-preview-page #preview{margin:0 auto;max-width:850px;min-height:760px;background:#fff}
@media(max-width:700px){.cv-overview-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.cv-mycv-list{grid-template-columns:1fr}.cv-workspace-nav{position:static}.cv-workspace-nav button{flex:1 1 28%;padding:9px 6px;font-size:12px}}
`;document.head.append(css);
const nav=document.createElement('nav');nav.className='cv-workspace-nav no-print';nav.setAttribute('aria-label','CV Studio workspace');
const pages=[
['overview','Overview'],['details','Your Details'],['design','Choose Your CV Design'],['preview','Live Resume'],['mycvs','My CVs']
];
nav.innerHTML=pages.map(([id,label],i)=>'<button type="button" data-page="'+id+'" '+(i===0?'aria-current="page"':'')+'>'+label+'</button>').join('');
const pageWrap=document.createElement('div');pageWrap.id='cv-workspace-pages';
const makePage=(id,heading,desc)=>{let section=document.createElement('section');section.id='cv-'+id+'-page';section.className='cv-workspace-page'+(id==='overview'?' active':'');section.innerHTML='<header class="cv-page-heading"><h2>'+heading+'</h2><p>'+desc+'</p></header>';pageWrap.append(section);return section};
const overview=makePage('overview','Your CV workspace','Your starting point for building, designing and managing your CVs.');
const detailPage=makePage('details','Your Details','Add your information once. Your designs and live preview update from this profile.');
const designPage=makePage('design','Choose Your CV Design','Filter the template gallery, preview your CV and choose the format and colour you want.');
const livePage=makePage('live-preview','Live Resume','This preview is generated from the information saved in Your Details. It updates as you edit.');
const myPage=makePage('my-cvs','My CVs','Manage your master profile and saved versions. Your CV information stays on this device.');
detailPage.append(details);designPage.append(gallery);livePage.append(previewPanel);
const exportPanel=details.querySelector('#xExportSelected')?.closest('section.cv-extra');
if(exportPanel)designPage.append(exportPanel);
const jobSearchTools=details.querySelector(':scope > .cv-extra');
if(jobSearchTools)jobSearchTools.hidden=true;
const baseTools=details.querySelector('.tool-row');
if(baseTools)baseTools.hidden=true;
const archiveKey='pl.cvstudio.downloads.v1';
window.cvStudioRecordDownload=(filename,format)=>{let items=[];try{items=JSON.parse(localStorage.getItem(archiveKey)||'[]')}catch{}items.unshift({filename,format,createdAt:new Date().toISOString(),design:localStorage.getItem('pl.cvstudio.designGallery.v1')?JSON.parse(localStorage.getItem('pl.cvstudio.designGallery.v1')).design:'classic'});localStorage.setItem(archiveKey,JSON.stringify(items.slice(0,100)));if($('#cv-my-cvs-page')?.classList.contains('active'))renderMyCvs();refreshOverview();};
hero.after(nav,pageWrap);
/* The global product sidebar initializes before this page script. Populate its
   navigation here as well, so CV Studio links are never lost to script timing. */
const productNav=document.querySelector('.product-sidebar .ps-nav');
if(productNav){
 productNav.replaceChildren();
 pages.forEach(([id,label])=>{
  const link=document.createElement('button');
  link.type='button';link.className='ps-link';link.dataset.workspacePage=id;link.textContent=label;
  link.addEventListener('click',()=>{go(id);productNav.querySelectorAll('.ps-link').forEach(x=>x.classList.toggle('active',x===link));});
  productNav.append(link);
 });
 productNav.querySelector('[data-workspace-page="overview"]')?.classList.add('active');
}
function go(id){let target=({preview:'live-preview',mycvs:'my-cvs'})[id]||id;pages.forEach(([key])=>{let b=nav.querySelector('[data-page="'+key+'"]');if(b){if(key===id)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}});pageWrap.querySelectorAll('.cv-workspace-page').forEach(p=>p.classList.toggle('active',p.id==='cv-'+target+'-page'));if(id==='overview')refreshOverview();if(id==='mycvs')renderMyCvs();if(id==='preview'){let p=$('#preview');if(p)p.dispatchEvent(new CustomEvent('cvstudio:refresh'));}window.scrollTo({top:0,behavior:'smooth'});}
nav.addEventListener('click',e=>{let b=e.target.closest('[data-page]');if(b)go(b.dataset.page)});
const data=()=>{try{return JSON.parse(localStorage.getItem('pl.cv.v1')||'{}')}catch{return {}}};
const versions=()=>{try{return JSON.parse(localStorage.getItem('pl.cv.versions')||'{}')}catch{return {}}};
const master=()=>{try{return JSON.parse(localStorage.getItem('pl.cvstudio.master-profile.v1')||'null')}catch{return null}};
function refreshOverview(){let d=data(),filled=['name','email','contact','location','summary','education','experience','skills'].filter(k=>String(d[k]||'').trim()).length,pct=Math.round(filled/8*100),v=versions(),downloads=[];try{downloads=JSON.parse(localStorage.getItem('pl.cvstudio.downloads.v1')||'[]')}catch{}
overview.innerHTML='<header class="cv-page-heading"><h2>Welcome to your CV workspace'+(d.name?' , '+esc(d.name):'')+'</h2><p>Build your profile, explore designs, preview your CV and keep tailored versions organised in one place.</p></header><div class="cv-overview-grid"><div class="cv-overview-stat"><span>PROFILE COMPLETION</span><strong>'+pct+'%</strong><span>Based on your core CV fields</span></div><div class="cv-overview-stat"><span>DESIGNS AVAILABLE</span><strong>25</strong><span>Across five collections</span></div><div class="cv-overview-stat"><span>GENERATED DOCUMENTS</span><strong>'+downloads.length+'</strong><span>CV files prepared from your profile</span></div><div class="cv-overview-stat"><span>SAVED CV VERSIONS</span><strong>'+Object.keys(v).length+'</strong><span>Tailored versions on this device</span></div></div><section class="panel"><h3>'+(d.name?'Your current CV profile':'Let’s build your first CV')+'</h3><p>'+(d.name?'Your profile is saved on this device. Continue editing or see how it looks in the preview.':'Start by adding your name, contact information, education, experience and skills. Your CV will populate automatically in the design and preview pages.')+'</p><div class="cv-overview-actions"><button type="button" class="primary" data-goto="details"> '+(d.name?'Continue editing':'Add your details')+'</button><button type="button" data-goto="design">Explore 25 designs</button><button type="button" data-goto="preview">View live preview</button><button type="button" data-goto="mycvs">Manage my CVs</button></div></section><section class="panel" style="margin-top:14px"><h3>How CV Studio works</h3><ol><li>Enter your information in Your Details.</li><li>Choose a design, photo preference, document format and colour.</li><li>Check the automatically generated Live Preview.</li><li>Save tailored versions and download the CV you need.</li></ol></section>';
}
overview.addEventListener('click',e=>{let b=e.target.closest('[data-goto]');if(b)go(b.dataset.goto)});
function renderMyCvs(){let d=data(),v=versions(),m=master(),downloads=(()=>{try{return JSON.parse(localStorage.getItem('pl.cvstudio.downloads.v1')||'[]')}catch{return []}})(),hasMaster=!!(m&&m.base&&Object.values(m.base).some(x=>String(x||'').trim())),names=Object.keys(v);myPage.innerHTML='<header class="cv-page-heading"><h2>My CVs</h2><p>All saved profile versions are stored locally in this browser. Export a backup from Your Details if you need to move them to another device.</p></header><section class="panel"><h3>Master profile</h3><p>'+(hasMaster?'Your master profile is saved.':'No master profile has been saved yet.')+'</p><p><strong>'+(hasMaster?(m.base.name||'Unnamed CV profile'):(d.name||'No profile saved yet'))+'</strong></p><div class="cv-mycv-actions"><button type="button" class="primary" data-save-version>Save named version</button><button type="button" class="primary" data-master="save">Save current details as master</button><button type="button" data-master="load" '+(hasMaster?'':'disabled')+'>Restore master profile</button><button type="button" data-goto="details">Edit details</button></div></section><h3 style="margin-top:22px">Generated CV documents ('+downloads.length+')</h3>'+(downloads.length?'<div class="cv-mycv-list">'+downloads.map(x=>'<article class="cv-mycv-card"><h3>'+esc(x.filename)+'</h3><p>'+esc(String(x.format||'').toUpperCase())+' document · '+esc(new Date(x.createdAt).toLocaleString())+'</p></article>').join('')+'</div>':'<div class="cv-empty-state">Your generated CV documents will appear here after you export them.</div>')+'<h3 style="margin-top:22px">Saved tailored CVs ('+names.length+')</h3>'+(names.length?'<div class="cv-mycv-list">'+names.map((n,i)=>'<article class="cv-mycv-card"><h3>'+esc(n)+'</h3><p>Saved CV version · '+esc(v[n]?.name||'Profile details')+'</p><div class="cv-mycv-actions"><button type="button" class="primary" data-load-version="'+i+'">Open version</button><button type="button" data-delete-version="'+i+'">Delete</button></div></article>').join('')+'</div>':'<div class="cv-empty-state">You haven’t saved any tailored CV versions yet. Add your details, then use “Save named version” to create your first one.</div>')+'<div class="cv-overview-actions"><button type="button" data-goto="details">Create or edit CV</button><button type="button" data-goto="design">Choose a design</button></div>';
myPage.onclick=e=>{let saveVersion=e.target.closest('[data-save-version]');if(saveVersion){$('#saveVersion')?.click();setTimeout(()=>{renderMyCvs();refreshOverview()},120);return}let g=e.target.closest('[data-goto]');if(g){go(g.dataset.goto);return}let mbtn=e.target.closest('[data-master]');if(mbtn){$(mbtn.dataset.master==='save'?'#xSaveMaster':'#xLoadMaster')?.click();setTimeout(renderMyCvs,80);return}let load=e.target.closest('[data-load-version]');if(load){let name=names[+load.dataset.loadVersion],sel=$('#cvVersions');if(sel){sel.value=name;sel.dispatchEvent(new Event('change',{bubbles:true}));}go('details');return}let del=e.target.closest('[data-delete-version]');if(del){let name=names[+del.dataset.deleteVersion];if(!confirm('Delete the saved version “'+name+'”? Your master profile and other versions will remain.'))return;delete v[name];localStorage.setItem('pl.cv.versions',JSON.stringify(v));let extras={};try{extras=JSON.parse(localStorage.getItem('pl.cvstudio.named-extras.v1')||'{}')}catch{}delete extras[name];localStorage.setItem('pl.cvstudio.named-extras.v1',JSON.stringify(extras));let sel=$('#cvVersions');if(sel){sel.querySelectorAll('option').forEach(o=>{if(o.value===name)o.remove()})}renderMyCvs();refreshOverview();}};
}
go('overview');
window.addEventListener('storage',()=>{refreshOverview();if($('#cv-my-cvs-page')?.classList.contains('active'))renderMyCvs()});
})();