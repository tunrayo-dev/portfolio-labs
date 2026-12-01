/* Real-world RoboRoute map bootstrap. */
(() => {
 'use strict';
 const $ = id => document.getElementById(id);
 if (!$('lagosMap')) return;
 if (!window.L) {
  $('lagosMap').innerHTML='<div style="padding:24px;color:#334155;font:14px system-ui">The map library could not load. Check your internet connection and reload this page.</div>';
  return;
 }
 let map;
 try {
  map = window.roboRouteMap = L.map('lagosMap',{scrollWheelZoom:true,zoomControl:true}).setView([6.5244,3.3792],11);
 } catch(error) {
  $('lagosMap').innerHTML='<div style="padding:24px;color:#334155;font:14px system-ui">Map initialization failed. Reload the page or try another browser.</div>';
  return;
 }
 const standard = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{
  maxZoom:19,attribution:'&copy; OpenStreetMap contributors'
 });
 const satellite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{
  maxZoom:19,attribution:'Tiles &copy; Esri — Source: Esri, Maxar, Earthstar Geographics'
 });
 const terrain = L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',{
  maxZoom:17,attribution:'Map data &copy; OpenStreetMap contributors, SRTM | Map style &copy; OpenTopoMap'
 });
 standard.addTo(map);
 standard.on('tileerror',() => {
  const note=document.getElementById('roboTrafficAttribution');
  if(note) note.textContent='Map tiles are failing to load — check your connection or reload.';
 });
 standard.on('load',() => {
  const note=document.getElementById('roboTrafficAttribution');
  if(note && note.textContent.includes('failing')) note.textContent='Traffic: off';
 });
 L.control.layers({'Standard':standard,'Satellite':satellite,'Terrain':terrain},null,{collapsed:false,position:'topright'}).addTo(map);
 const lookup = async query => {
  const response = await fetch('https://photon.komoot.io/api/?limit=6&q=' + encodeURIComponent(query + ', Nigeria'),{headers:{Accept:'application/json'}});
  if (!response.ok) throw new Error('Place search is temporarily unavailable.');
  const data = await response.json();
  const feature = (data.features || []).find(item => String(item.properties?.country || '').toLowerCase().includes('nigeria'));
  if (!feature) throw new Error('Could not find that place in Nigeria: ' + query);
  const coordinates = feature.geometry.coordinates;
  const properties = feature.properties || {};
  return {lat:Number(coordinates[1]),lon:Number(coordinates[0]),label:[properties.name,properties.city,properties.state,properties.country].filter(Boolean).join(', ') || query};
 };
 window.roboRouteLookup = lookup;
 const trafficNote = L.control({position:'bottomleft'});
 trafficNote.onAdd = () => {
  const node = L.DomUtil.create('div','leaflet-control-attribution');
  node.style.cssText = 'background:#fff;padding:5px 8px;border-radius:5px;color:#465564;font-size:11px';
  node.id = 'roboTrafficAttribution';
  node.textContent = 'Traffic: off';
  return node;
 };
 trafficNote.addTo(map);
 const resizeMap=()=>map.invalidateSize({pan:false});
 window.addEventListener('resize',resizeMap);
 setTimeout(resizeMap,250);
 setTimeout(resizeMap,900);
})();