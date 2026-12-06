(()=>{'use strict';
const roots=()=>[document.querySelector('#preview'),...document.querySelectorAll('.cv-mini')].filter(Boolean);
const parseColor=value=>{const m=String(value||'').match(/rgba?\(([^)]+)\)/i);if(!m)return null;const p=m[1].split(',').map(x=>parseFloat(x.trim()));if(p.length<3||p.slice(0,3).some(Number.isNaN))return null;return {r:p[0],g:p[1],b:p[2],a:p.length>3&&!Number.isNaN(p[3])?p[3]:1}};
const blend=(front,back)=>{const a=front.a;return {r:front.r*a+back.r*(1-a),g:front.g*a+back.g*(1-a),b:front.b*a+back.b*(1-a),a:1}};
const luminance=c=>{const channel=v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*channel(c.r)+.7152*channel(c.g)+.0722*channel(c.b)};
const contrast=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const foregroundFor=bg=>contrast(bg,{r:0,g:0,b:0,a:1})>=contrast(bg,{r:255,g:255,b:255,a:1})?'#111827':'#ffffff';
function surfaceFor(el,root){let chain=[],node=el;while(node&&node!==document.documentElement){chain.unshift(node);if(node===root)break;node=node.parentElement}let bg={r:255,g:255,b:255,a:1};for(const item of chain){const c=parseColor(getComputedStyle(item).backgroundColor);if(c&&c.a>0)bg=blend(c,bg)}return bg}
function update(){roots().forEach(root=>{root.style.setProperty('--cv-contrast-text',foregroundFor(surfaceFor(root,root)));const nodes=[root,...root.querySelectorAll('*')];nodes.forEach(el=>{if(!el.textContent?.trim())return;const color=foregroundFor(surfaceFor(el,root));if(el.style.getPropertyValue('color')!==color||el.style.getPropertyPriority('color')!=='important')el.style.setProperty('color',color,'important');el.dataset.contrastManaged='true'})})}
let queued=false;const schedule=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;update()})};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',schedule,{once:true});else schedule();
const observer=new MutationObserver(schedule);observer.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style','data-photo-placement','data-photo-shape','data-cv-layout','data-heading-style','data-divider-style']});
window.addEventListener('beforeprint',update);
window.addEventListener('cvstudio:design-change',schedule);
})();