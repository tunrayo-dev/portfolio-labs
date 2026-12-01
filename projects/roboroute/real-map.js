/* Real-world RoboRoute map bootstrap. Journey logic lives in enhanced-routing.js. */
const $ = id => document.getElementById(id);
// Nationwide route explorer. Base layers are user-selectable; traffic is not represented without a live data provider.
if(window.L&&$('lagosMap')){
 const nigeriaBounds=L.latLngBounds([[4.2,2.6],[13.9,14.7]]);
 const nigeriaMap=window.roboRouteMap=L.map('lagosMap',{scrollWheelZoom:true}).fitBounds(nigeriaBounds);
 const standard=L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap contributors'});
 const satellite=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Tiles &copy; Esri — Source: Esri, Maxar, Earthstar Geographics'});
 const terrain=L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',{maxZoom:17,attribution:'Map data &copy; OpenStreetMap contributors, SRTM | Map style &copy; OpenTopoMap'});
 standard.addTo(nigeriaMap);
 L.control.layers({'Standard':standard,'Satellite':satellite,'Terrain':terrain},null,{collapsed:false,position:'topright'}).addTo(nigeriaMap);
 const trafficNote=L.control({position:'bottomleft'});
 trafficNote.onAdd=()=>{const el=L.DomUtil.create('div','leaflet-control-attribution');el.id='roboTrafficStatus';el.style.cssText='background:#fff;padding:5px 8px;border-radius:5px;color:#465564;font-size:11px';el.textContent='Live traffic: not connected';return el};
 trafficNote.addTo(nigeriaMap);
 let routeLayer=null,markers=[];
 const lookup=window.roboRouteLookup=async place=>{
  const response=await fetch('https://photon.komoot.io/api/?limit=3&q='+encodeURIComponent(place+', Nigeria'),{headers:{Accept:'application/json'}});
  if(!response.ok)throw Error('Place search is temporarily unavailable.');
  const data=await response.json();
  const feature=(data.features||[]).find(f=>String(f.properties?.country||'').toLowerCase().includes('nigeria'));
  if(!feature)throw Error('Could not find that place in Nigeria: '+place);
  const [lon,lat]=feature.geometry.coordinates,p=feature.properties||{};
  return{lat:Number(lat),lon:Number(lon),label:[p.name,p.city,p.state,p.country].filter(Boolean).join(', ')||place};
 };

 setTimeout(()=>nigeriaMap.invalidateSize(),250);
}
