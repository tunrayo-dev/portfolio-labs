/* RoboRoute route planner: separate transport modes, confirmed places and editable journey stops. */
(() => {
 'use strict';
 const $ = id => document.getElementById(id);
 const map = window.roboRouteMap;
 if (!map || !window.L) return;
 window.roboRouteEnhanced = true;

 const labels = {drive:'Driving',walk:'Walking',bus:'Public transport (Bus / Danfo)'};
 const providerMode = {drive:'drive',walk:'walk',bus:'danfo'};
 const fareModes = {bus:['bus','danfo']};
 const fallbackEndpoint = {
  drive:'https://routing.openstreetmap.de/routed-car/route/v1/driving/',
  walk:'https://routing.openstreetmap.de/routed-foot/route/v1/driving/',
  bus:null
 };
 const routeParams = new URLSearchParams(location.search);
 let activeMode = ['drive','walk','bus'].includes(routeParams.get('mode')) ? routeParams.get('mode') : 'drive';
 let activeRoutes = [];
 let activeRouteIndex = 0;
 let activePoints = [];
 let routeLayer = null;
 let trafficLayer = null;
 let trafficBusy = false;
 let markerLayers = [];
 let placeMarkers = [];
 let stopSequence = 0;
 const stops = [];
 const chosen = {};
 const keyStorage = 'roboNwaysBrowserKey';

 const providerKey = () => {
  try { return localStorage.getItem(keyStorage) || ''; } catch (error) { return ''; }
 };
 const fmt = value => Number(value || 0).toLocaleString('en-NG');
 const formatTime = seconds => {
  const minutes = Math.max(1, Math.round(Number(seconds || 0) / 60));
  return minutes >= 60 ? Math.floor(minutes / 60) + ' hr ' + (minutes % 60) + ' min' : minutes + ' min';
 };
 const formatDistance = metres => {
  const km = Number(metres || 0) / 1000;
  return km >= 10 ? km.toFixed(0) + ' km' : km.toFixed(1) + ' km';
 };
 const distanceOf = route => route.distanceM ?? route.distance ?? 0;
 const durationOf = route => route.durationS ?? route.duration ?? 0;
 const stepsOf = route => route.steps || (route.legs || []).flatMap(leg => leg.steps || []);
 const fareOf = route => {
  const accepted = fareModes[activeMode] || [];
  return (route.fares || []).find(item => accepted.includes(String(item.mode || '').toLowerCase())) || null;
 };
 const durationForMode = route => Number(durationOf(route));
 const setStatus = message => { const node=$('routeStatus'); node.textContent=message; node.classList.remove('is-loading'); node.removeAttribute('aria-busy'); };
 const setLoadingStatus = message => { const node=$('routeStatus'); node.classList.add('is-loading'); node.setAttribute('aria-busy','true'); node.replaceChildren(); const spinner=document.createElement('span'); spinner.className='robo-inline-spinner'; spinner.setAttribute('aria-hidden','true'); const label=document.createElement('span'); label.textContent=message; node.append(spinner,label); };
 const addButton = (parent,label,className,handler) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  if (className) button.className = className;
  button.addEventListener('click',handler);
  parent.append(button);
  return button;
 };
 const clearRouteLayers = () => {
  if (routeLayer) map.removeLayer(routeLayer);
  markerLayers.forEach(layer => map.removeLayer(layer));
  markerLayers = [];
  routeLayer = null;
 };
 const clearPlaceMarkers = () => {
  placeMarkers.forEach(layer => map.removeLayer(layer));
  placeMarkers = [];
 };
 const isAreaFeature=feature=>{const p=feature.properties||{};return (p.osm_key==='place'&&['suburb','neighbourhood','quarter','city','town','village','district','borough','locality','hamlet'].includes(String(p.osm_value||'').toLowerCase()))||['locality','district','city','county'].includes(String(p.type||'').toLowerCase());};
 const pointFromFeature = feature => {
  const coordinates = feature.geometry.coordinates;
  const p = feature.properties || {};
  const streetAddress = [p.housenumber,p.street].filter(Boolean).join(' ');
  const label = [p.name,streetAddress,p.locality,p.district,p.suburb,p.city,p.state,p.country].filter(Boolean).filter((value,index,array)=>array.indexOf(value)===index).join(', ');
  return {lat:Number(coordinates[1]),lon:Number(coordinates[0]),label:label || 'Selected place',properties:p};
 };
 const photonCandidates = async query => {
  const cleaned=query.replace(/[.,]\s*$/,'').replace(/,?\s*nigeria\s*$/i,'').trim();
  if(!cleaned)return [];
  const aliases=cleaned.replace(/\bunilag\b/ig,'University of Lagos').replace(/\b2nd\b/ig,'Second');
  const unilagQuery=/\bunilag\b/i.test(cleaned);
   const broadAreaQuery=!/\d/.test(cleaned)&&!/\b(street|road|avenue|close|estate|mall|cinema|hospital|school|university|hotel|church|mosque|gate|junction|bus stop|shop|restaurant)\b/i.test(cleaned);
  const searches=[...new Set(unilagQuery?[cleaned,'University of Lagos, Akoka, Lagos']:broadAreaQuery?[cleaned,aliases]:[cleaned,aliases.replace(/\s+Second Gate$/i,''),aliases+' Akoka, Lagos'])];
  const tokens=value=>String(value||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().split(/\s+/).filter(token=>token.length>1&&!['the','of','and','in','at','to','nigeria','lagos'].includes(token));
  const ranked=new Map();
  const addFeatures=(features,search)=>{
   const wanted=tokens(search);
   for(const feature of features||[]){
    const p=feature.properties||{};
    if(!(String(p.countrycode||'').toLowerCase()==='ng'||String(p.country||'').toLowerCase()==='nigeria'))continue;
    const point=pointFromFeature(feature);
    if(!Number.isFinite(point.lat)||!Number.isFinite(point.lon))continue;
    if(unilagQuery&&!(point.lat>6.3&&point.lat<6.85&&point.lon>2.65&&point.lon<4.05))continue;
    const labelTokens=new Set(tokens([p.name,p.housenumber,p.street,p.locality,p.district,p.suburb,p.city,p.state].filter(Boolean).join(' ')));
    const matched=wanted.filter(token=>labelTokens.has(token)).length;
    const coverage=wanted.length?matched/wanted.length:1;
    if(wanted.length&&coverage<0.5)continue;
    const bias=Math.hypot(point.lat-6.5244,point.lon-3.3792);
    const area=isAreaFeature(feature);
     if(broadAreaQuery&&!area&&p.osm_key==='place')continue;
     const score=coverage*100-Math.min(bias,3)*2+(p.housenumber?8:0)+(area?100:0);
    const id=point.lat.toFixed(5)+','+point.lon.toFixed(5),old=ranked.get(id);
    if(!old||score>old.score)ranked.set(id,{feature,score});
   }
  };
  const requests=searches.map(async search=>{
   const params=new URLSearchParams({q:search,limit:'12',lang:'en',countrycode:'NG',lat:'6.5244',lon:'3.3792',zoom:'12',location_bias_scale:'0.05'});
    if(broadAreaQuery)['locality','district','city','county'].forEach(layer=>params.append('layer',layer));
   if(unilagQuery)params.set('bbox','2.65,6.30,4.05,6.85');
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6500);
   try{
    const response=await fetch('https://photon.komoot.io/api/?'+params.toString(),{headers:{Accept:'application/json'},signal:controller.signal});
    if(!response.ok)throw new Error('Address search returned HTTP '+response.status+'.');
    const data=await response.json();addFeatures(data.features,search);
   }finally{clearTimeout(timer);}
  });
  const results=await Promise.allSettled(requests);
  if(!ranked.size&&results.every(result=>result.status==='rejected'))throw new Error('Nigerian address search is temporarily unavailable. Check your connection and try again.');
  return [...ranked.values()].sort((a,b)=>b.score-a.score).slice(0,8).map(item=>item.feature);
 };
 const showChoices = (fieldId,query,features) => {
  const panel = $('locationResults');
  panel.replaceChildren();
  const heading = document.createElement('p');
  heading.className = 'robo-empty';
  heading.textContent = 'Several places match “' + query + '”. Select the right one before planning your route:';
  panel.append(heading);
  const list = document.createElement('div');
  list.className = 'robo-choice-list';
  features.forEach(feature => {
   const point = pointFromFeature(feature);
   const button = document.createElement('button');
   button.type = 'button';
   button.className = 'robo-choice';
   const info = document.createElement('span');
   const title = document.createElement('strong');
   title.textContent = point.properties.name || point.label;
   const detail = document.createElement('small');
   detail.textContent = point.label;
   info.append(title,detail);
   const action = document.createElement('b');
   action.textContent = 'Use this place';
   button.append(info,action);
   button.addEventListener('click',() => {
    const input = $(fieldId);
    if (input) input.value = point.label;
    const stop = stops.find(item => 'stop-' + item.id === fieldId);
    if (stop) {stop.value = point.label;stop.point = point;}
    else chosen[fieldId] = {value:point.label,point};
    panel.replaceChildren();
    setStatus(point.label + ' selected. Press Plan route to continue.');
   });
   list.append(button);
  });
  panel.append(list);
  setStatus('Choose the correct matching place from the list.');
 };
 const tokensForPlace=value=>String(value||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().split(/\s+/).filter(token=>token.length>1&&!['the','of','and','in','at','to','nigeria','lagos'].includes(token));
 const resolvePlace = async (fieldId,value) => {
  const query = value.trim();
  if (!query) throw new Error('Enter a place for every route field.');
  const stop = stops.find(item => 'stop-' + item.id === fieldId);
  if (stop && stop.point && stop.value === query) return stop.point;
  if (chosen[fieldId] && chosen[fieldId].value === query) return chosen[fieldId].point;
  const features = await photonCandidates(query);
  if (!features.length) throw new Error('No matching place found for “' + query + '”. Add its neighbourhood and city.');
  if(features.length>1&&!isAreaFeature(features[0])){
   const first=pointFromFeature(features[0]),second=pointFromFeature(features[1]);
   const names=new Set(tokensForPlace([first.properties.name,first.properties.street,first.properties.suburb,first.properties.city].filter(Boolean).join(' ')));
   const wanted=tokensForPlace(query),coverage=wanted.length?wanted.filter(token=>names.has(token)).length/wanted.length:0;
   const gap=Math.hypot(first.lat-second.lat,first.lon-second.lon);
   if(coverage<0.75||gap<0.001){showChoices(fieldId,query,features);throw new Error('Choose the correct match for “'+query+'”.');}
  }
  const point=pointFromFeature(features[0]);
  chosen[fieldId] = {value:query,point};
  return point;
 };

 const requestNways = async (points,mode) => {
  const body = {
   origin:{lat:points[0].lat,lng:points[0].lon},
   destination:{lat:points[points.length-1].lat,lng:points[points.length-1].lon},
   intermediates:points.slice(1,-1).map(point => ({lat:point.lat,lng:point.lon})),
   mode:providerMode[mode],
   alternatives:points.length === 2,
   routingPreference:$('trafficAware')?.checked ? 'traffic_aware' : 'traffic_unaware',
   fares:true,
   lang:'en'
  };
  const response = await fetch('https://nways.ng/maps/v1/routes/compute',{
   method:'POST',   headers:{'Content-Type':'application/json','X-NWays-Api-Key':providerKey()},   body:JSON.stringify(body)  });  const data = await response.json().catch(() => ({}));  if (!response.ok) {
   const reason = data.message || data.error?.message || data.code || 'The Nigerian route provider rejected this request.';
   throw new Error(reason + ' Check that the browser key is active and restricted to this website.');
  }
  if (!Array.isArray(data.routes) || !data.routes.length) throw new Error('The Nigerian route provider did not return a route for these places.');
  return data.routes.map(route => ({...route,distance:route.distanceM,duration:route.durationS}));
 };
 const requestMapboxTraffic = async points => {
  const token = document.querySelector('meta[name="mapbox-public-token"]')?.content?.trim();
  if (!token) return null;
  const coordinates = points.map(point => point.lon + ',' + point.lat).join(';');
  const url = 'https://api.mapbox.com/directions/v5/mapbox/driving-traffic/' + coordinates +
   '?alternatives=true&steps=true&geometries=geojson&overview=full&annotations=congestion,duration,distance&language=en&access_token=' + encodeURIComponent(token);
  const response = await fetch(url,{headers:{Accept:'application/json'}});
  const data = await response.json().catch(()=>({}));
  if (!response.ok || data.code !== 'Ok' || !Array.isArray(data.routes) || !data.routes.length) {
   throw new Error(data.message || 'Traffic-aware directions are temporarily unavailable.');
  }
  return data.routes.map(route=>({...route,distanceM:route.distance,durationS:route.duration,speedSource:'traffic-aware'}));
 };
 const requestOpenRoute = async (points,mode) => {
  const endpoint = fallbackEndpoint[mode];
  if (!endpoint) throw new Error(labels[mode] + ' routing needs an approved Nigerian transit provider.');
  const coordinates = points.map(point => point.lon + ',' + point.lat).join(';');
  const suffix = coordinates + '?overview=full&geometries=geojson&steps=true&alternatives=' + (points.length === 2 ? 'true' : 'false');
  // Try the public OSRM road router first for driving; retain the OSM routing
  // service as a secondary source. Walking uses the dedicated foot profile.
  const endpoints = mode === 'drive'
   ? ['https://router.project-osrm.org/route/v1/driving/',endpoint]
   : [endpoint];
  let lastError;
  for (const base of endpoints) {
   try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(),8000);
    let response;
    try { response = await fetch(base + suffix,{headers:{Accept:'application/json'},signal:controller.signal}); }
    finally { clearTimeout(timeout); }
    if (!response.ok) throw new Error('Routing service returned HTTP ' + response.status + '.');
    const data = await response.json();
    if (data.code !== 'Ok' || !Array.isArray(data.routes) || !data.routes.length) throw new Error(data.message || 'No route was returned by this routing service.');
    const usable = data.routes.filter(route => route.geometry && Array.isArray(route.geometry.coordinates) && route.geometry.coordinates.length > 1);
    if (!usable.length) throw new Error('The routing service returned a route without map geometry.');
    return usable;
   } catch (error) {
    lastError = error.name === 'AbortError' ? new Error('The routing service timed out.') : error;
   }
  }
  throw new Error(labels[mode] + ' directions could not be loaded. ' + (lastError?.message || 'Please check your connection and try again.'));
 };
 const decodeRoutePolyline = encoded => {
  let index=0,lat=0,lon=0,coordinates=[];
  while(index<encoded.length){
   let result=0,shift=0,byte;
   do{byte=encoded.charCodeAt(index++)-63;result|=(byte&0x1f)<<shift;shift+=5;}while(byte>=0x20&&index<encoded.length);
   lat+=result&1?~(result>>1):(result>>1);
   result=0;shift=0;
   do{byte=encoded.charCodeAt(index++)-63;result|=(byte&0x1f)<<shift;shift+=5;}while(byte>=0x20&&index<encoded.length);
   lon+=result&1?~(result>>1):(result>>1);
   coordinates.push([lon/1e5,lat/1e5]);
  }
  return coordinates;
 };
 const routeCoordinates = route => {
  const geometry=route.geometry||route.routeGeometry||route.overview_polyline||route.polyline;
  if(Array.isArray(geometry))return geometry;
  if(geometry&&Array.isArray(geometry.coordinates))return geometry.coordinates;
  const encoded=typeof geometry==='string'?geometry:geometry?.points;
  if(typeof encoded==='string'&&encoded.length>2){try{return decodeRoutePolyline(encoded);}catch(error){return [];}}
  return [];
 };
 const drawRoute = route => {
  if(routeLayer)map.removeLayer(routeLayer);
  const coordinates=routeCoordinates(route).filter(point=>Array.isArray(point)&&point.length>=2&&Number.isFinite(Number(point[0]))&&Number.isFinite(Number(point[1]))&&Math.abs(Number(point[0]))<=180&&Math.abs(Number(point[1]))<=90);
  const layers=[];
  let latLngs=coordinates.map(point=>[Number(point[1]),Number(point[0])]);
  if(latLngs.length>=2){
   layers.push(L.polyline(latLngs,{color:'#ffffff',weight:14,opacity:1,lineCap:'round',lineJoin:'round',interactive:false}));
   layers.push(L.polyline(latLngs,{color:'#087fbd',weight:8,opacity:1,lineCap:'round',lineJoin:'round',interactive:false}));
  } else if(activePoints.length>=2){
   // Always show a visible origin-to-destination connector when the router
   // supplies no drawable road geometry. It is explicitly not presented as a road path.
   latLngs=[ [activePoints[0].lat,activePoints[0].lon], [activePoints[activePoints.length-1].lat,activePoints[activePoints.length-1].lon] ];
   layers.push(L.polyline(latLngs,{color:'#ffffff',weight:12,opacity:.98,dashArray:'10 9',lineCap:'round',interactive:false}));
   layers.push(L.polyline(latLngs,{color:'#087fbd',weight:6,opacity:1,dashArray:'10 9',lineCap:'round',interactive:false}));
   route.connectorOnly=true;
  } else {
   throw new Error('The route could not be drawn because the start and destination coordinates are missing.');
  }
  routeLayer=L.featureGroup(layers).addTo(map);
  if(typeof routeLayer.bringToFront==='function')routeLayer.bringToFront();
  const bounds=routeLayer.getBounds();
  if(bounds.isValid())map.fitBounds(bounds,{padding:[48,48],maxZoom:16});
  map.invalidateSize(true);
 };
 const renderSteps = route => {  const wrap = $('routeSteps');
  wrap.replaceChildren();
  const steps = stepsOf(route).filter(step => Number(step.distanceM ?? step.distance ?? 0) > 0 || step.instruction);
  if (!steps.length) {
   wrap.textContent = 'Turn-by-turn instructions were not supplied for this route.';
   return;
  }
  steps.slice(0,60).forEach((step,index) => {
   const row = document.createElement('div');
   row.className = 'tool-item';
   const heading = document.createElement('b');
   let instruction = step.instruction;
   if (!instruction) {
    const maneuver = step.maneuver || {};
    instruction = (maneuver.type || 'Continue') + (maneuver.modifier ? ' ' + maneuver.modifier : '') + (step.name ? ' onto ' + step.name : '');
   }
   heading.textContent = (index + 1) + '. ' + instruction;
   const small = document.createElement('small');
   const distance = step.distanceM ?? step.distance ?? 0;
   const duration = step.durationS ?? step.duration ?? 0;
   const street = (step.streetNames || []).join(', ') || step.name || 'Next section';
   small.textContent = street + ' · ' + formatDistance(distance) + ' · ' + formatTime(duration);
   row.append(heading,small);
   wrap.append(row);
  });
 };
 const saveRecent = (from,to,mode,distance,stopList=[]) => {
  try {
   const list = JSON.parse(localStorage.getItem('roboRecentJourneys') || '[]');
   list.unshift({from,to,mode:labels[mode],modeKey:mode,distance,stops:stopList,when:new Date().toLocaleString()});
   localStorage.setItem('roboRecentJourneys',JSON.stringify(list.slice(0,12)));
  } catch (error) {}
 };
 const renderSummary = route => {
  const box = $('roboJourneyResults');
  box.replaceChildren();
  const heading = document.createElement('h3');
  heading.textContent = 'Your journey';
  box.append(heading);
  const fare = fareOf(route);
  const journeySeconds = durationForMode(route);
  const stats = document.createElement('div');
  stats.className = 'stats';
  const fareCurrency = fare?.currency === 'NGN' || !fare?.currency ? '₦' : fare.currency + ' ';
  const fareGuide = activeMode === 'walk' ? 'No fare' : '';
  const fareValue = fare ? (fare.text || fareCurrency + fmt(fare.low) + ' – ' + fareCurrency + fmt(fare.high)) +
   (Number.isFinite(Number(fare.typical)) ? ' · typical ' + fareCurrency + fmt(fare.typical) : '') :
   (fareGuide || (activeMode === 'drive' ? 'Fuel cost not calculated' : 'Not available'));
  const values = [
   ['DISTANCE',formatDistance(distanceOf(route))],
   [route.fallbackNotice ? 'ROAD TIME REFERENCE' : labels[activeMode].toUpperCase() + ' TIME',formatTime(journeySeconds)],
   [route.fallbackNotice ? 'ROAD ARRIVAL REF.' : 'ARRIVAL (EST.)',new Date(Date.now() + journeySeconds*1000).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})],
   ['FARE',fareValue]
  ];
  values.forEach(([label,value]) => {
   const item = document.createElement('div');
   item.className = 'stat';
   const key = document.createElement('label');
   key.textContent = label;
   const val = document.createElement('b');
   val.textContent = value;
   item.append(key,val);
   stats.append(item);
  });
  box.append(stats);
  const note = document.createElement('p');
  const speedSource = route.speedSource ? ' Route-time source: ' + route.speedSource + '.' : ' Route time is supplied by the selected OpenStreetMap routing service.';
  const fareNote = fare ? ' Fare is a provider estimate, not a booking or fixed operator quote.' :
   activeMode === 'bus' ? ' Public-transport fare is unavailable until a supported Nigerian transit provider is connected.' :
   ' Fare data was not returned. Connect a supported Nigerian fare provider to show a route-specific estimate.';
  const trafficNote = route.speedSource === 'traffic-aware' ? ' Traffic-aware estimates are shown; live observations may not be available on every road.' : route.speedSource === 'live' ? ' Live traffic observations were used.' :
   route.speedSource === 'typical' ? ' Typical traffic patterns were used; this is not live traffic.' :
   ' Live traffic was not available for this route.';
  const modeNote = '';
  note.textContent = speedSource + fareNote + trafficNote + modeNote + (route.fallbackNotice ? ' ' + route.fallbackNotice : '');
  if (activeMode === 'bus' && activePoints.length >= 2) {
   const link = document.createElement('a');
   link.href = 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent(activePoints[0].label) + '&destination=' + encodeURIComponent(activePoints[activePoints.length-1].label) + '&travelmode=transit';
   link.target = '_blank';
   link.rel = 'noopener noreferrer';
   link.textContent = 'Open public-transport directions in Google Maps';
   link.style.cssText = 'display:inline-block;margin:4px 0;font-size:10px;font-weight:700;color:#176c58';
   note.append(document.createElement('br'),link);
  }
  box.append(note);
  const approximatePoints=activePoints.filter(point=>isAreaFeature({properties:point.properties||{}}));
  if(approximatePoints.length){const precision=document.createElement('p');precision.className='robo-empty';precision.textContent='Area-level match: '+approximatePoints.map(point=>point.label).join('; ')+'. For a more precise door-to-door route, enter a street, building number, estate, or named landmark.';box.append(precision);}
  if (Array.isArray(route.legs) && route.legs.length > 1) {
   const legHeading = document.createElement('h4');
   legHeading.textContent = 'Journey by leg';
   box.append(legHeading);
   route.legs.forEach((leg,index) => {
    const row = document.createElement('p');
    const legDistance = leg.distanceM ?? leg.distance ?? 0;
    const legDuration = leg.durationS ?? leg.duration ?? 0;
    row.textContent = 'Leg ' + (index + 1) + ' · ' + (activePoints[index]?.label || 'Stop ' + index) + ' → ' +
     (activePoints[index + 1]?.label || 'Next stop') + ' · ' + formatDistance(legDistance) + ' · ' + formatTime(legDuration);
    box.append(row);
   });
  }
  const actions = document.createElement('div');
  actions.className = 'robo-journey-tools';
  addButton(actions,'Save journey','',() => {
   try {
    const saved = JSON.parse(localStorage.getItem('roboSavedJourneys') || '[]');
    saved.unshift({from:$('routeFrom').value,to:$('routeTo').value,mode:labels[activeMode],modeKey:activeMode,stops:stops.map(stop=>stop.value.trim()).filter(Boolean),savedAt:new Date().toISOString()});
    localStorage.setItem('roboSavedJourneys',JSON.stringify(saved.slice(0,20)));
    setStatus('Journey saved on this device.');
   } catch (error) { setStatus('This browser could not save the journey.'); }
  });
  addButton(actions,'Share','',() => {
   const shareUrl = new URL(window.location.href);
   shareUrl.searchParams.set('from',$('routeFrom').value);
   shareUrl.searchParams.set('to',$('routeTo').value);
   shareUrl.searchParams.set('mode',activeMode);
   stops.map(stop=>stop.value.trim()).filter(Boolean).forEach(stop=>shareUrl.searchParams.append('stop',stop));
   const text = $('routeFrom').value + ' → ' + $('routeTo').value + ' (' + labels[activeMode] + ')';
   if (navigator.share) navigator.share({title:'RoboRoute journey',text,url:shareUrl.toString()}).catch(() => {});
   else if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text + '\\n' + shareUrl.toString()).then(() => setStatus('Journey link copied to clipboard.')).catch(() => setStatus('Could not copy this journey.'));
   else setStatus('Sharing is not supported in this browser.');
  });
  const external = document.createElement('a');
  const mapsMode = activeMode === 'walk' ? 'walking' : activeMode === 'bike' ? 'bicycling' : 'driving';
  const waypoints = stops.map(stop => stop.value.trim()).filter(Boolean);
  external.href = 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent($('routeFrom').value) +
   '&destination=' + encodeURIComponent($('routeTo').value) +
   (waypoints.length ? '&waypoints=' + encodeURIComponent(waypoints.join('|')) : '') +
   '&travelmode=' + mapsMode;
  external.target = '_blank';
  external.rel = 'noopener noreferrer';
  external.textContent = 'Open in Maps ↗';
  external.style.cssText = 'font-size:11px;font-weight:750;color:#176c58;padding:8px;text-decoration:none';
  actions.append(external);
  box.append(actions);
  $('roboSheetTitle').textContent = $('routeFrom').value + ' → ' + $('routeTo').value;
  $('roboSheetEyebrow').textContent = labels[activeMode].toUpperCase() + ' ROUTE';
  $('roboBottomSheet').classList.add('expanded');
 };
 const renderAlternatives = () => {
  const wrap = $('routeAlternatives');  wrap.replaceChildren();
  if (activeRoutes.length < 2) return;  activeRoutes.slice(0,3).forEach((route,index) => {   const button = addButton(wrap,'Option ' + (index+1) + ' · ' + formatTime(durationForMode(route)) + ' · ' + formatDistance(distanceOf(route)),index === activeRouteIndex ? 'active' : '',() => {
    activeRouteIndex = index;
    renderAlternatives();
    showRoute(route,index,false);
   });
   button.setAttribute('aria-pressed',String(index === activeRouteIndex));
  });
 };
 const showRoute = (route,index,save) => {
  clearRouteLayers();
  drawRoute(route);
  markerLayers = activePoints.map((point,i) => {
   const isStart=i===0,isEnd=i===activePoints.length-1;
   const label=isStart?'Start':isEnd?'Destination':'Stop '+i;
   const color=isStart?'#16a36a':isEnd?'#e65353':'#e6a329';
   const icon=L.divIcon({className:'robo-location-pin-wrap',html:'<span style="display:block;width:22px;height:22px;border:3px solid #fff;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:'+color+';box-shadow:0 2px 8px #102b4466"></span>',iconSize:[28,28],iconAnchor:[14,26],popupAnchor:[0,-24]});
   return L.marker([point.lat,point.lon],{icon,zIndexOffset:isStart||isEnd?1000:500}).addTo(map).bindPopup('<b>'+label+'</b><br>'+point.label);
  });
  renderSummary(route);
  renderSteps(route);
  renderAlternatives();
  setStatus(route.connectorOnly ? 'Start and destination connected on the map. This is a direct-location guide, not the road route. ' + formatDistance(distanceOf(route)) + ' · ' + formatTime(durationForMode(route)) + ' estimated.' : route.fallbackNotice ? labels[activeMode] + ' road reference ready · ' + formatDistance(distanceOf(route)) + ' · ' + formatTime(durationForMode(route)) + ' road-network estimate.' : labels[activeMode] + ' route ready · ' + formatDistance(distanceOf(route)) + ' · ' + formatTime(durationForMode(route)) + ' estimated.');
  if (save) saveRecent($('routeFrom').value,$('routeTo').value,activeMode,formatDistance(distanceOf(route)),stops.map(stop=>stop.value.trim()).filter(Boolean));
 };
 const planRoute = async () => {
  const from = $('routeFrom').value.trim();
  const to = $('routeTo').value.trim();
  const stopValues = stops.filter(item => item.value.trim());  if (!from || !to) {setStatus('Enter both a starting point and a destination.');return;}
  if (stopValues.length > 25) {setStatus('A route can include up to 25 stops.');return;}  const button = $('routeSearch');
  const originalButtonLabel=button.textContent;
  button.disabled = true;
  button.classList.add('is-loading');
  button.setAttribute('aria-busy','true');
  button.innerHTML='<span class="robo-button-spinner" aria-hidden="true"></span><span>Finding route…</span>';
  $('routeSteps').replaceChildren();
  $('routeAlternatives').replaceChildren();
  $('roboJourneyResults').replaceChildren();
  $('locationResults').replaceChildren();
  clearRouteLayers();
  activeRoutes = [];
  activePoints = [];
  setLoadingStatus('Finding your start and destination…');
  try {
   const fields = [{id:'routeFrom',value:from},...stopValues.map(item => ({id:'stop-' + item.id,value:item.value})),{id:'routeTo',value:to}];
   const points = [];
   for (const field of fields) points.push(await resolvePlace(field.id,field.value));
   setLoadingStatus('Places found. Loading the best route and directions…');
   let routes;
   if (activeMode === 'bus') {
    if (!providerKey()) throw new Error('Public-transport itineraries are not connected yet. Add an approved N-Ways browser key to enable bus routes, stops, transfers and route-specific fares.');
    try { routes = await requestNways(points,activeMode); }
    catch (providerError) { throw new Error('Public-transport directions could not be loaded: ' + providerError.message); }
   } else if (activeMode === 'drive' && document.querySelector('meta[name="mapbox-public-token"]')?.content?.trim()) {
    try {
     routes = await requestMapboxTraffic(points);
    } catch (trafficError) {
     routes = await requestOpenRoute(points,activeMode);
     routes.forEach(route=>{route.fallbackNotice='Traffic-aware routing was unavailable, so standard road directions are shown instead.';});
    }
   } else {
    routes = await requestOpenRoute(points,activeMode);
   }
   if (!routes || !routes.length) throw new Error('No route was returned.');   activePoints = points;
   activeRoutes = routes;
   activeRouteIndex = 0;
   showRoute(routes[0],0,true);
  } catch (error) {
   if (!String(error.message).startsWith('Choose the correct match')) {
    setStatus((error.message || 'Route planning failed') + ' If a place has multiple matches, select the correct address above and press Plan route again.');
    if (activeMode === 'bus' && activePoints.length >= 0 && from && to) {
     const link = document.createElement('a');
     link.href = 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent(from) + '&destination=' + encodeURIComponent(to) + '&travelmode=transit';
     link.target = '_blank'; link.rel = 'noopener noreferrer';
     link.textContent = ' Open public-transport directions in Google Maps ↗';
     link.style.cssText = 'display:inline-block;margin:4px 0;font-size:11px;font-weight:750;color:#176c58';
     $('routeStatus').append(link);
    }
   }
  } finally {
   button.disabled = false;
   button.classList.remove('is-loading');
   button.removeAttribute('aria-busy');
   button.textContent=originalButtonLabel;
  }
 }; $('routeSearch').addEventListener('click',planRoute);
 $('routeClear').addEventListener('click',() => {
  clearRouteLayers();  $('routeSteps').replaceChildren();
  $('routeAlternatives').replaceChildren();  $('locationResults').replaceChildren();
  $('roboJourneyResults').innerHTML = '<p class="robo-empty">Choose your start and destination, select a travel mode, then plan your trip.</p>';
  setStatus('Journey cleared. The map is still available.');
 });
 const renderStops = () => {  const wrap = $('routeStopsList');
  wrap.replaceChildren();
  stops.forEach((stop,index) => {
   const row = document.createElement('div');
   row.className = 'robo-stop-row';
   const dot = document.createElement('span');
   dot.className = 'robo-dot robo-dot-stop';
   const input = document.createElement('input');
   input.id = 'stop-' + stop.id;
   input.value = stop.value;
   input.placeholder = 'Stop ' + (index+1) + ' · enter a place';
   input.autocomplete = 'off';
   input.addEventListener('input',() => {stop.value = input.value;stop.point = null;});
   const actions = document.createElement('span');
   actions.style.cssText = 'display:flex;gap:4px';
   const up = addButton(actions,'↑','',() => {
    if (index < 1) return;
    [stops[index-1],stops[index]] = [stops[index],stops[index-1]];
    renderStops();
   });
   up.disabled = index === 0;
   up.setAttribute('aria-label','Move stop up');
   const down = addButton(actions,'↓','',() => {
    if (index >= stops.length-1) return;
    [stops[index+1],stops[index]] = [stops[index],stops[index+1]];
    renderStops();
   });
   down.disabled = index >= stops.length-1;
   down.setAttribute('aria-label','Move stop down');
   addButton(actions,'×','',() => {stops.splice(index,1);renderStops();});
   row.append(dot,input,actions);
   wrap.append(row);
  });
 };
 $('addStop').addEventListener('click',() => {
  if (stops.length >= 25) {setStatus('You can add up to 25 stops.');return;}
  stops.push({id:++stopSequence,value:'',point:null});
  renderStops();
  $('stop-' + stopSequence)?.focus();
 });
 $('swapRoute').addEventListener('click',() => {
  const from = $('routeFrom'),to = $('routeTo');
  const value = from.value;
  from.value = to.value;
  to.value = value;
  const previous = chosen.routeFrom;
  chosen.routeFrom = chosen.routeTo;
  chosen.routeTo = previous;
  setStatus('Starting point and destination swapped.');
 });
 ['routeFrom','routeTo'].forEach(id => $(id).addEventListener('input',() => {delete chosen[id];}));
 document.querySelectorAll('.robo-mode').forEach(button => {
  button.classList.toggle('active',button.dataset.mode === activeMode);
  button.setAttribute('aria-pressed',String(button.dataset.mode === activeMode));
  button.addEventListener('click',() => {
   activeMode = button.dataset.mode;
   document.querySelectorAll('.robo-mode').forEach(item => {
    const selected = item === button;
    item.classList.toggle('active',selected);
    item.setAttribute('aria-pressed',String(selected));
   });
   $('roboSheetEyebrow').textContent = labels[activeMode].toUpperCase() + ' SELECTED';
   setStatus(labels[activeMode] + ' selected. Press Plan route to calculate this mode.');
  });
 });
 const searchPlaces = async () => {
  const query = $('placeSearch').value.trim();
  const list = $('placeResults');
  if (!query) {list.textContent = 'Type a place or category to search.';return;}
  list.textContent = 'Searching Nigerian places…';
  clearPlaceMarkers();
  try {
   const features = await photonCandidates(query);
   list.replaceChildren();
   if (!features.length) {list.textContent = 'No matching places found. Try a more specific name.';return;}
   features.forEach(feature => {
    const point = pointFromFeature(feature);
    const row = document.createElement('div');
    row.className = 'robo-choice';
    const info = document.createElement('span');
    const title = document.createElement('strong');
    title.textContent = point.properties.name || point.label;
    const detail = document.createElement('small');
    detail.textContent = point.label;
    info.append(title,detail);
    const actions = document.createElement('span');
    actions.style.cssText = 'display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end';
    addButton(actions,'View','',() => {
     map.setView([point.lat,point.lon],16);
     placeMarkers.push(L.marker([point.lat,point.lon]).addTo(map).bindPopup(point.label).openPopup());
    });
    addButton(actions,'Use as start','',() => {
     $('routeFrom').value = point.label;
     chosen.routeFrom = {value:point.label,point};
     setStatus('Starting point selected.');
    });
    addButton(actions,'Use as destination','',() => {
     $('routeTo').value = point.label;
     chosen.routeTo = {value:point.label,point};
     setStatus('Destination selected.');
    });
    addButton(actions,'Save place','',() => {
     try {
      const saved = JSON.parse(localStorage.getItem('roboSavedPlaces') || '[]');
      const exists = saved.some(item => Number(item.lat).toFixed(5) === point.lat.toFixed(5) && Number(item.lon).toFixed(5) === point.lon.toFixed(5));
      if (!exists) {
       saved.unshift({name:point.properties.name || point.label,label:point.label,lat:point.lat,lon:point.lon});
       localStorage.setItem('roboSavedPlaces',JSON.stringify(saved.slice(0,30)));
      }
      setStatus(exists ? 'This place is already saved on this device.' : 'Place saved on this device.');
     } catch (error) { setStatus('This browser could not save the place.'); }
    });
    row.append(info,actions);
    list.append(row);
   });
  } catch (error) {list.textContent = error.message;}
 };
 $('placeSearchBtn').addEventListener('click',searchPlaces);
 $('placeSearch').addEventListener('keydown',event => {
  if (event.key === 'Enter') {event.preventDefault();searchPlaces();}
 });
 const reverseGeocode = async (lat,lon) => {
  try {
   const response = await fetch('https://photon.komoot.io/reverse?lat=' + encodeURIComponent(lat) + '&lon=' + encodeURIComponent(lon) + '&lang=en');
   if (!response.ok) return null;
   const data = await response.json();
   const feature = data.features?.[0];
   if (!feature) return null;   const point = pointFromFeature(feature);
   return point.label && point.label !== 'Selected place' ? point.label : null;  } catch (error) { return null; }
 }; const locate = (setOrigin) => {
  if (!navigator.geolocation) {setStatus('Location access is not available in this browser.');return;}
  setStatus('Requesting device location permission…');
  navigator.geolocation.getCurrentPosition(async position => {
   const point = {lat:position.coords.latitude,lon:position.coords.longitude,label:'My current location'};
   setStatus('Location found. Looking up the nearest address…');
   const address = await reverseGeocode(point.lat,point.lon);
   if (address) point.label = address + ' (your location)';
   if (setOrigin) {
    $('routeFrom').value = point.label;
    chosen.routeFrom = {value:point.label,point};
    setStatus(address ? 'Your current address is set as the starting point.' : 'Your GPS location is set as the starting point. A street address was not available here.');
   } else {
    setStatus(address ? 'Your current address was found.' : 'Your GPS location was found.');
   }
   map.setView([point.lat,point.lon],17);
   clearPlaceMarkers();
   placeMarkers.push(L.marker([point.lat,point.lon]).addTo(map).bindPopup('You are here' + (address ? ': ' + address : '')).openPopup());
  },error => {
   const messages = {1:'Location permission was not granted. Allow location access in your browser settings, then try again.',2:'Your device could not determine its location. Check that location services are enabled.',3:'Location lookup timed out. Please try again.'};
   setStatus(messages[error.code] || 'Could not get your location. You can enter your starting point instead.');
  },{enableHighAccuracy:true,timeout:20000,maximumAge:15000});
 };
 $('shareMyLocation')?.addEventListener('click',() => {
  if (!navigator.geolocation) {setStatus('Location sharing is not available in this browser.');return;}
  setStatus('Requesting your permission to share your current location…');
  navigator.geolocation.getCurrentPosition(async position => {
   const lat=position.coords.latitude,lon=position.coords.longitude;
   const mapUrl='https://www.google.com/maps?q='+encodeURIComponent(lat+','+lon);
   const message='My current location: '+mapUrl;
   try {
    if (navigator.share) {
     await navigator.share({title:'My location',text:'I am sharing my current location with you.',url:mapUrl});
     setStatus('Location share sheet opened. Choose who receives it.');
    } else if (navigator.clipboard?.writeText) {
     await navigator.clipboard.writeText(message);
     setStatus('A map link to your location was copied. Share it only with someone you trust.');
    } else {
     setStatus('Sharing is not supported on this device. You can use Locate me instead.');
    }
   } catch (error) {
    if (error.name === 'AbortError') setStatus('Location sharing cancelled.');
    else setStatus('Could not share your location. Try again.');
   }
  },error=>{
   const messages={1:'Location permission was not granted.',2:'Your device could not determine its location.',3:'Location lookup timed out.'};
   setStatus(messages[error.code]||'Could not get your location.');
  },{enableHighAccuracy:true,timeout:20000,maximumAge:15000});
 });
 $('useMyLocation').addEventListener('click',() => locate(true));
 $('locateMe').addEventListener('click',() => locate(false));
 $('recenterMap').addEventListener('click',() => {
  if (routeLayer && routeLayer.getBounds().isValid()) map.fitBounds(routeLayer.getBounds(),{padding:[36,36]});
  else map.setView([6.5244,3.3792],11);
 }); $('toggleTraffic').addEventListener('click',async () => {
  const button = $('toggleTraffic');
  if (trafficLayer) {   map.removeLayer(trafficLayer);
   trafficLayer = null;
   button.textContent = 'Show traffic';
   button.setAttribute('aria-pressed','false');
   const trafficNote = $('roboTrafficAttribution');
   if (trafficNote) trafficNote.textContent = 'Traffic: off';
   const legend = document.querySelector('.robo-map-legend');
   if (legend) legend.textContent = 'OpenStreetMap · Traffic overlay off';
   setStatus('Live traffic overlay hidden.');
   return;
  }
  if (trafficBusy) return;
  if (!providerKey()) {
   $('providerStatus').closest('details').open = true;
   $('providerStatus').scrollIntoView({behavior:'smooth',block:'center'});
   setStatus('Live traffic needs an N-Ways browser key. Open the provider panel to connect one.');   return;
  }
  trafficBusy = true;  button.disabled = true;  button.textContent = 'Loading…';
  setStatus('Requesting a live traffic snapshot for the visible map area…');
  try {
   const bounds = map.getBounds();
   const center = map.getCenter();
   const halfSpan = 1.35;
   const west = Math.max(bounds.getWest(),center.lng-halfSpan);   const east = Math.min(bounds.getEast(),center.lng+halfSpan);
   const south = Math.max(bounds.getSouth(),center.lat-halfSpan);
   const north = Math.min(bounds.getNorth(),center.lat+halfSpan);
   const bbox = [west,south,east,north].map(value => Number(value.toFixed(5))).join(',');   const response = await fetch('https://nways.ng/maps/v1/traffic?bbox='+encodeURIComponent(bbox),{
    headers:{'X-NWays-Api-Key':providerKey()}
   });   const data = await response.json().catch(() => ({}));
   if (!response.ok) throw new Error(data.message || data.code || 'Traffic provider returned HTTP '+response.status+'. Check that Traffic is enabled for this browser key.');   const features = Array.isArray(data.features) ? data.features : [];
   if (!features.length) {
    const trafficNote = $('roboTrafficAttribution');
    if (trafficNote) trafficNote.textContent = 'No live readings in this area';
    const legend = document.querySelector('.robo-map-legend');
    if (legend) legend.textContent = 'No live traffic readings returned for this area';
    setStatus('No live road readings were returned for this map area. Try zooming into a busier road or checking again later.');
    return;
   }
   const colors = {free:'#23956d',slow:'#e0ad36',heavy:'#e67835',standstill:'#c94750'};
   trafficLayer = L.geoJSON(data,{
    style:feature=>({color:colors[feature.properties?.levelName] || '#64748b',weight:5,opacity:.9}),
    onEachFeature:(feature,layer)=>{
     const p=feature.properties||{};
     const popup=document.createElement('div');
     const title=document.createElement('strong');
     title.textContent='Traffic: '+(p.levelName||'Unknown');
     const detail=document.createElement('div');
     detail.textContent='Current speed: '+(Number.isFinite(Number(p.speedKmh))?Number(p.speedKmh).toFixed(0)+' km/h':'Unavailable')+
      ' · Usual speed: '+(Number.isFinite(Number(p.normalKmh))?Number(p.normalKmh).toFixed(0)+' km/h':'Unavailable')+
      ' · Confidence: '+(p.confidence||'not stated');
     popup.append(title,detail);
     layer.bindPopup(popup);
    }
   }).addTo(map);
   button.textContent='Hide traffic';
   button.setAttribute('aria-pressed','true');
   const attribution = data.attribution || 'Live traffic data via N-Ways';
   const trafficNote = $('roboTrafficAttribution');
   if (trafficNote) trafficNote.textContent = attribution;
   const legend = document.querySelector('.robo-map-legend');
   if (legend) legend.textContent = 'Live traffic · green free · yellow slow · orange heavy · red standstill';
   setStatus('Live traffic snapshot loaded · '+features.length+' road sections. It is a point-in-time reading, not continuous tracking.');
  } catch(error) {
   setStatus('Could not load live traffic: '+(error.message||'Provider request failed'));
  } finally {
   trafficBusy=false;
   button.disabled=false;
   if (!trafficLayer) {
    button.textContent='Show traffic';
    button.setAttribute('aria-pressed','false');
   }
  }
 });
 $('fullscreenMap').addEventListener('click',() => {
  const target = $('realRoute');
  if (document.fullscreenElement) document.exitFullscreen?.();
  else target.requestFullscreen?.().catch(() => setStatus('Fullscreen is not available in this browser.'));
 });
 $('saveNwaysKey').addEventListener('click',() => {
  const key = $('nwaysKey').value.trim();
  if (!key) {setStatus('Enter a restricted browser key first.');return;}
  try {
   localStorage.setItem(keyStorage,key);
   $('nwaysKey').value = '';
   $('providerStatus').textContent = 'Browser key saved on this device. Local transport routing and provider fares will be requested when you plan a route.';
   setStatus('Provider key saved locally on this device.');
  } catch (error) {setStatus('This browser could not save the key.');}
 });
 $('clearNwaysKey').addEventListener('click',() => {
  try {localStorage.removeItem(keyStorage);} catch (error) {}
  $('nwaysKey').value = '';
  $('providerStatus').textContent = 'Provider key cleared. OpenStreetMap routing remains available for driving, walking and cycling.';
  setStatus('Provider key cleared from this device.');
 });
 if (providerKey()) $('providerStatus').textContent = 'A browser key is saved on this device. Local transport routes and provider fare data will be requested when you plan a route.';
 const params = new URLSearchParams(location.search);
 if (params.get('from')) $('routeFrom').value = params.get('from');
 if (params.get('to')) $('routeTo').value = params.get('to');
 params.getAll('stop').slice(0,25).forEach(value=>{
  stops.push({id:++stopSequence,value:String(value).slice(0,300),point:null});
 });
 if (stops.length) renderStops();
 const requestedMode = params.get('mode');
 if (requestedMode && Object.prototype.hasOwnProperty.call(labels,requestedMode)) {
  activeMode = requestedMode;
  document.querySelectorAll('.robo-mode').forEach(button => {
   const selected = button.dataset.mode === activeMode;
   button.classList.toggle('active',selected);
   button.setAttribute('aria-pressed',String(selected));
  });
  $('roboSheetEyebrow').textContent = labels[activeMode].toUpperCase() + ' SELECTED';
 }
 setTimeout(() => map.invalidateSize(),250);
})();