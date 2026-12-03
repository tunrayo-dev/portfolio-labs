(()=>{'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],store='readwell-v3-profile';
let profile={name:'Learner',level:'primary',bio:'',interests:'',avatar:'L',image:''},subjectList=[],selected='AI Tutor';
try{profile={...profile,...JSON.parse(localStorage.getItem(store)||'{}')}}catch{}
const toast=m=>{const t=$('#toast');if(!t)return;t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2600)};
function view(id){$$('.page-view').forEach(x=>x.classList.remove('active'));(id==='dashboard'?$('#dashboard'):$('#home')).classList.add('active');if(id==='dashboard')tab('overview');window.scrollTo(0,0)}
function tab(id){$$('.tab-panel').forEach(x=>x.classList.remove('visible'));$('#tab-'+id)?.classList.add('visible');$$('[data-tab]').forEach(b=>b.classList.toggle('selected',b.dataset.tab===id));$('#crumb').textContent=id.toUpperCase();$('.sidebar')?.classList.remove('open');if(id==='profile')loadProfile()}
function setLevel(level){profile.level=level;localStorage.setItem(store,JSON.stringify(profile));$('#levelSelect').value=level;$('#profileLevel').value=level;$('#aiLevel').textContent=levelLabel(level);toast('Learning level updated')}
function levelLabel(v){return({primary:'Primary School',secondary:'Secondary School',university:'University'})[v]||'Primary School'}
function loadProfile(){ $('#profileName').value=profile.name==='Learner'?'':profile.name;$('#profileLevel').value=profile.level;$('#profileBio').value=profile.bio||'';$('#profileInterests').value=profile.interests||'';const a=profile.image||profile.avatar||'L';$('#avatarPreview').textContent=a;$('#avatarPreview').style.backgroundImage=profile.image?'url('+profile.image+')':'';$('#avatarPreview').style.backgroundSize='cover';$('#avatarPreview').style.color=profile.image?'transparent':'white';$('#welcomeAvatar').textContent=a;$('#welcomeAvatar').style.backgroundImage=profile.image?'url('+profile.image+')':'';$('#welcomeAvatar').style.backgroundSize='cover';$('#welcomeAvatar').style.color=profile.image?'transparent':'white';$('#avatarMini').textContent=profile.image?'●':a;$('#welcomeName').textContent=profile.name||'Learner';$('#levelSelect').value=profile.level;$('#aiLevel').textContent=levelLabel(profile.level)}
function saveProfile(){profile.name=$('#profileName').value.trim()||'Learner';profile.level=$('#profileLevel').value;profile.bio=$('#profileBio').value;profile.interests=$('#profileInterests').value;localStorage.setItem(store,JSON.stringify(profile));loadProfile();toast('Profile saved on this device')}
function addFiles(files,target){[...files].forEach(f=>{const el=document.createElement('div');el.className='file-entry';el.textContent=f.name;const meta=document.createElement('small');meta.textContent=(f.type||'Unknown file type')+' · '+(f.size/1024).toFixed(1)+' KB · local preview only';el.append(meta);target.append(el)});if(files.length)toast(files.length+' file(s) selected — not uploaded yet')}
$$('[data-view]').forEach(b=>b.addEventListener('click',()=>view(b.dataset.view)));
$$('[data-level]').forEach(b=>b.addEventListener('click',()=>{profile.level=b.dataset.level;view('dashboard');loadProfile();toast(levelLabel(profile.level)+' selected')}));
$$('[data-tab]').forEach(b=>b.addEventListener('click',()=>tab(b.dataset.tab)));
$('#mobileNav')?.addEventListener('click',()=>$('.sidebar').classList.toggle('open'));
$('#levelSelect')?.addEventListener('change',e=>setLevel(e.target.value));
$$('[data-specialist]').forEach(b=>b.addEventListener('click',()=>{$$('.specialist').forEach(x=>x.classList.remove('active'));b.classList.add('active');selected=b.dataset.specialist;$('#selectedSpecialist').textContent=selected}));
$('#resourceFiles')?.addEventListener('change',e=>addFiles(e.target.files,$('#fileList')));
$('#cameraFile')?.addEventListener('change',e=>addFiles(e.target.files,$('#fileList')));
$('#libraryFilesInput')?.addEventListener('change',e=>addFiles(e.target.files,$('#libraryList')));
$('#sendPrompt')?.addEventListener('click',()=>{const p=$('#aiPrompt').value.trim();if(!p){toast('Enter a question first');return}$('#aiNotice').textContent='Your request is prepared for '+selected+'. Live AI is not connected yet: configure and deploy the secure ReadWell AI endpoint before requesting a model response.';toast('AI service not configured yet')});
$('#saveProfile')?.addEventListener('click',saveProfile);
$('#profileImage')?.addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;if(!f.type.startsWith('image/'))return toast('Choose an image file');if(f.size>3*1024*1024)return toast('Choose an image under 3 MB');const reader=new FileReader();reader.onload=()=>{profile.image=reader.result;profile.avatar='';loadProfile()};reader.readAsDataURL(f)});
$$('.avatar-choices button').forEach(b=>b.addEventListener('click',()=>{profile.avatar=b.textContent;profile.image='';loadProfile()}));
function subject(){const name=prompt('Subject or course name?');if(!name?.trim())return;subjectList.push(name.trim());const box=$('#subjectList');box.className='subject-list';box.innerHTML='';subjectList.forEach(s=>{const e=document.createElement('div');e.className='file-entry';e.textContent='▣ '+s;box.append(e)});toast('Subject added to this session')}
$('#addSubject')?.addEventListener('click',subject);
$('#globalSearch')?.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.value.trim()){tab('library');toast('Search resources: '+e.target.value.trim())}});
loadProfile();
if(window.location.hash==='#dashboard')view('dashboard');
})();