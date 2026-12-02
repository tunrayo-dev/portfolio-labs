/* RoboRoute resilient map bootstrap: load Leaflet with fallback, then initialize routing. */
(() => {
 'use strict';
 const $ = id => document.getElementById(id);
 const mapNode = $('lagosMap');
 if (!mapNode) return;
 const showError = message => {
  mapNode.innerHTML = '<div role="alert" style="padding:24px;color:#334155;background:#f8fafc;font:14px/1.6 system-ui">' + message + '</div>';
  const status = $('routeStatus'); if (status) status.textContent = message;
 };
 const loadScript = src => new Promise((resolve,reject) => {
  const script=document.createElement('script');script.src=src;script.async=true;
  script.onload=resolve;script.onerror=()=>reject(new Error('Could not load '+src));
  document.head.append(script);
 });
 const ensureLeaflet = async () => {
  if (window.L) return;
  const sources=[
   'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js',
   'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
  ];
  let lastError;
  for(const src of sources){try{await loadScript(src);if(window.L)return;}catch(error){lastError=error;}}
  throw lastError || new Error('Leaflet could not be loaded.');
 };
 const start = () => {
  if (!window.L) throw new Error('The map library is unavailable.');
  const map = window.roboRouteMap = L.map('lagosMap',{scrollWheelZoom:true,zoomControl:true,preferCanvas:true}).setView([6.5244,3.3792],12);
  const note = L.control({position:'bottomleft'});
  note.onAdd=()=>{const el=L.DomUtil.create('div','leaflet-control-attribution');el.id='roboTrafficAttribution';el.style.cssText='background:#fff;padding:5px 8px;border-radius:5px;color:#465564;font-size:11px';el.textContent='Traffic: off';return el;};
  note.addTo(map);
  const standard=L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap contributors',crossOrigin:true});
  const satellite=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Tiles &copy; Esri',crossOrigin:true});
  const terrain=L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',{maxZoom:17,attribution:'Map data &copy; OpenStreetMap contributors | OpenTopoMap'});
  standard.addTo(map);
  let tileErrors=0;
  standard.on('tileerror',()=>{tileErrors++;const n=$('roboTrafficAttribution');if(n)n.textContent=tileErrors>3?'Map tiles are blocked or unavailable. Check internet/data settings.':'Loading map tiles…';});
  standard.on('load',()=>{tileErrors=0;const n=$('roboTrafficAttribution');if(n&&n.textContent.includes('Loading'))n.textContent='Traffic: off';});
  L.control.layers({'Street map':standard,'Satellite':satellite,'Terrain':terrain},null,{collapsed:true,position:'topright'}).addTo(map);
  const resize=()=>map.invalidateSize({pan:false});
  window.addEventListener('resize',resize);
  if(window.ResizeObserver){const observer=new ResizeObserver(resize);observer.observe(mapNode);}
  [0,150,500,1200].forEach(delay=>setTimeout(resize,delay));
  map.whenReady(()=>{resize();});
  window.roboRouteLookup=async query=>{
   const response=await fetch('https://photon.komoot.io/api/?limit=8&q='+encodeURIComponent(query+', Nigeria'),{headers:{Accept:'application/json'}});
   if(!response.ok)throw new Error('Place search is temporarily unavailable.');
   const data=await response.json();
   const matches=(data.features||[]).filter(item=>String(item.properties?.country||'').toLowerCase().includes('nigeria'));
   if(!matches.length)throw new Error('Could not find that place in Nigeria: '+query);
   const feature=matches[0],coordinates=feature.geometry.coordinates,p=feature.properties||{};
   return {lat:Number(coordinates[1]),lon:Number(coordinates[0]),label:[p.name,p.city,p.state,p.country].filter(Boolean).join(', ')||query};
  };
  const routing=document.createElement('script');routing.src='enhanced-routing.js';routing.async=false;
  routing.onerror=()=>{showError('The map loaded, but the route-planning module could not be downloaded. Check your connection and reload the page.');};
  routing.onload=()=>{setTimeout(()=>{if(!window.roboRouteEnhanced){const message='The map loaded, but the route planner did not initialise. Reload the page; if this continues, report this message.';const s=$('routeStatus');if(s)s.textContent=message;}},0);};
  document.body.append(routing);
 };
 (async()=>{try{await ensureLeaflet();start();}catch(error){showError('The interactive map could not start. Check your internet connection, disable content blockers for this page, and reload. ('+(error.message||'Map library unavailable')+')');}})();
})();
