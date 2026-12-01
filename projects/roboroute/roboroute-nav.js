/* RoboRoute's three persistent workspace destinations. */
(() => {
 'use strict';
 const links = [
  {label:'Overview',href:'index.html',key:'index.html'},
  {label:'AI Route Finder',href:'ai-route-finder.html',key:'ai-route-finder.html'},
  {label:'Real-world Map',href:'real-world-map.html',key:'real-world-map.html'}
 ];
 function install(){
  const nav=document.querySelector('.product-sidebar .ps-nav');
  if(!nav)return false;
  nav.replaceChildren();
  // The shared sidebar auto-hides heading sections. RoboRoute pages are standalone
  // workspaces, so restore their main content after the shared sidebar initializes.
  const main=document.querySelector('main');
  if(main){
   main.querySelectorAll('.pl-page-hidden').forEach(node=>node.classList.remove('pl-page-hidden'));
   main.querySelectorAll('[hidden]').forEach(node=>node.removeAttribute('hidden'));
   main.classList.remove('pl-overview-mode');
  }
  const current=location.pathname.split('/').pop()||'index.html';
  links.forEach(item=>{
   const a=document.createElement('a');
   a.className='ps-link';
   a.href=item.href;
   a.textContent=item.label;
   if(current===item.key){a.classList.add('active');a.setAttribute('aria-current','page');}
   nav.append(a);
  });
  return true;
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{if(!install()){const observer=new MutationObserver(()=>{if(install())observer.disconnect()});observer.observe(document.body,{childList:true,subtree:true});}});
 else if(!install()){const observer=new MutationObserver(()=>{if(install())observer.disconnect()});observer.observe(document.body,{childList:true,subtree:true});}
})();