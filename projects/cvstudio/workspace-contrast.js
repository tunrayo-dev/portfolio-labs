(()=>{'use strict';
const rootSelector='main.wrap';
const excluded='#preview,.cv-mini';
const parseColor=value=>{
  const s=String(value||'').trim();
  let m=s.match(/rgba?\(([^)]+)\)/i);
  if(m){const p=m[1].split(/[,/ ]+/).filter(Boolean).map(x=>parseFloat(x));if(p.length>=3&&p.slice(0,3).every(Number.isFinite))return {r:p[0],g:p[1],b:p[2],a:p.length>3&&Number.isFinite(p[3])?p[3]:1};}
  m=s.match(/^#([\da-f]{3,8})$/i);
  if(m){let h=m[1];if(h.length===3||h.length===4)h=[...h].map(x=>x+x).join('');if(h.length===6||h.length===8)return {r:parseInt(h.slice(0,2),16),g:parseInt(h.slice(2,4),16),b:parseInt(h.slice(4,6),16),a:h.length===8?parseInt(h.slice(6,8),16)/255:1};}
  return null;
};
const blend=(front,back)=>{const a=front.a;return {r:front.r*a+back.r*(1-a),g:front.g*a+back.g*(1-a),b:front.b*a+back.b*(1-a),a:1}};
const lum=c=>{const f=v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b)};
const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const BLACK={r:0,g:0,b:0,a:1},WHITE={r:255,g:255,b:255,a:1};
const bestText=backgrounds=>{
  let darkScore=Infinity,lightScore=Infinity;
  backgrounds.forEach(bg=>{darkScore=Math.min(darkScore,ratio(bg,BLACK));lightScore=Math.min(lightScore,ratio(bg,WHITE));});
  return darkScore>=lightScore?'#000000':'#ffffff';
};
function surfaceSamples(el,root){
  const chain=[];let node=el;
  while(node&&node!==document.documentElement){chain.unshift(node);if(node===root)break;node=node.parentElement;}
  let surfaces=[{r:255,g:255,b:255,a:1}];
  for(const item of chain){
    const style=getComputedStyle(item),solid=parseColor(style.backgroundColor);
    if(solid&&solid.a>0)surfaces=surfaces.map(bg=>blend(solid,bg));
    const image=style.backgroundImage;
    if(image&&image!=='none'){
      const matches=[...image.matchAll(/rgba?\([^)]*\)|#[\da-f]{3,8}/ig)].map(m=>parseColor(m[0])).filter(c=>c&&c.a>0);
      if(matches.length)surfaces=matches.map(c=>blend(c,surfaces[0]));
    }
  }
  return surfaces;
}
function update(){
  const root=document.querySelector(rootSelector);if(!root)return;
  const nodes=[root,...root.querySelectorAll('*')];
  nodes.forEach(el=>{
    if(el.closest(excluded)||!el.textContent?.trim())return;
    const color=bestText(surfaceSamples(el,root));
    if(el.style.getPropertyValue('color')!==color||el.style.getPropertyPriority('color')!=='important')el.style.setProperty('color',color,'important');
    el.dataset.workspaceContrast='managed';
  });
}
let queued=false;
const schedule=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;update()});};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',schedule,{once:true});else schedule();
const observer=new MutationObserver(schedule);
observer.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style','hidden','aria-current']});
window.addEventListener('beforeprint',update);
window.addEventListener('cvstudio:design-change',schedule);
})();