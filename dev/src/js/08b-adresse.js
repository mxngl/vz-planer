/* ---------- Adresssuche (Nominatim / OpenStreetMap) ----------
   Nutzungsregeln: https://operations.osmfoundation.org/policies/nominatim/
   Höchstens eine Anfrage je Sekunde, keine Suche während des Tippens, Quellenangabe sichtbar.
   Markup: <form id="geo"> mit Eingabefeld #geo-q und Ergebnisliste #geo-r. */
const GEO_URL='https://nominatim.openstreetmap.org/search';
const geoCache=new Map();
let geoTok=0,geoZuletzt=0,geoMark=null,geoAbbruch=null;
function geoKoord(s){ // „53.5503, 10.0007“, „53,5503 10,0007“ oder UTM „32U 565811 5933977“; sonst null
 const t=s.trim();
 let m=/^(-?\d{1,2}(?:[.,]\d+)?)\s*°?\s*N?\s*[,;\s]\s*(-?\d{1,3}(?:[.,]\d+)?)\s*°?\s*[EO]?$/i.exec(t);
 if(m){const a=+m[1].replace(',','.'),b=+m[2].replace(',','.');if(/[.,]\d/.test(m[1])&&/[.,]\d/.test(m[2])&&a>=47&&a<=56&&b>=5&&b<=16)return [a,b]}
 m=/^(?:(3[23])\s*[A-Z]?\s+)?(?:E\s*)?(\d{6}|3[23]\d{6})(?:[.,]\d+)?\s*[,;\s]\s*(?:N\s*)?(\d{7})(?:[.,]\d+)?$/i.exec(t);
 if(m){const z=m[1]||(m[2].length===8?m[2].slice(0,2):''),c=map.getCenter(),id=z?'utm'+z:crsErkennen(+m[2],+m[3],[c.lat,c.lng]);if(id)return crsLL(id,+m[2],+m[3])}
 return null;
}
function geoText(r,q=''){ // Hauptzeile und Ortszeile aus den Adressteilen; Firmen und Läden an der gesuchten Adresse erscheinen nur als Adresse
 const a=r.address||{},str=a.road||a.pedestrian||a.footway||a.path||a.cycleway||a.square||'',teile=String(r.display_name||'').split(', ');
 const ort=[a.postcode,a.city||a.town||a.village||a.municipality||a.county].filter(Boolean).join(' '),teil=a.suburb||a.city_district||a.quarter||'';
 let h=str?str+(a.house_number?' '+a.house_number:''):r.name||teile[0]||'Treffer';
 const adr=a.house_number&&q.toLowerCase().includes(str.toLowerCase().slice(0,5));
 if(r.name&&str&&r.name!==str&&!adr)h=r.name+', '+h;
 const o=[teil&&teil!==h?teil:'',ort&&ort!==h?ort:''].filter(Boolean).join(', ');
 return [h,o||teile.slice(1,3).join(', ')];
}
async function adresseSuchen(q){
 const c=map.getCenter(),rd=v=>v.toFixed(1),box=[rd(c.lng-.3),rd(c.lat+.2),rd(c.lng+.3),rd(c.lat-.2)].join(',');
 const u=GEO_URL+'?'+new URLSearchParams({q,format:'jsonv2',addressdetails:'1',limit:'6',countrycodes:'de','accept-language':'de',viewbox:box});
 if(geoCache.has(u))return geoCache.get(u);
 const tok=geoTok,warte=geoZuletzt+1100-Date.now();if(warte>0)await new Promise(r=>setTimeout(r,warte));
 if(tok!==geoTok)return null; // inzwischen wurde neu gesucht
 geoZuletzt=Date.now();const ab=geoAbbruch=new AbortController(),t=setTimeout(()=>ab.abort(),12000);
 try{const r=await fetch(u,{signal:ab.signal,credentials:'omit'});if(!r.ok)throw Object.assign(new Error('HTTP '+r.status),{status:r.status});
  const d=(await r.json()).map(x=>({ll:[+x.lat,+x.lon],bb:x.boundingbox&&x.boundingbox.map(Number),t:geoText(x,q),nr:!!(x.address&&x.address.house_number)})).filter(x=>Number.isFinite(x.ll[0]+x.ll[1])).filter((x,i,l)=>l.findIndex(y=>y.t.join()===x.t.join())===i);
  geoCache.set(u,d);return d}
 finally{clearTimeout(t)}
}
function geoZeigen(ll,bb,titel){
 if(bb&&bb.every(Number.isFinite)&&dist([bb[0],bb[2]],[bb[1],bb[3]])>150)map.fitBounds([[bb[0],bb[2]],[bb[1],bb[3]]],{maxZoom:19});else map.setView(ll,19);
 geoWeg();geoMark=L.circleMarker(ll,{radius:11,color:'#0a6fd6',weight:3,fillColor:'#0a6fd6',fillOpacity:.15,interactive:false}).addTo(map);
 if(titel)geoMark.bindTooltip(esc(titel),{permanent:true,direction:'top',offset:[0,-10]});
 const m=geoMark;setTimeout(()=>{if(geoMark===m)geoWeg()},12000);
}
function geoWeg(){if(geoMark){map.removeLayer(geoMark);geoMark=null}}
function geoStart(){
 const f=$('#geo'),q=$('#geo-q'),r=$('#geo-r');if(!f||!q||!r)return;
 const zu=()=>{r.hidden=true;r.innerHTML=''},melde=t=>{r.hidden=false;r.innerHTML=`<p class="small geo-m">${esc(t)}</p>`};
 zu();r.setAttribute('aria-live','polite');q.maxLength=200;
 f.addEventListener('submit',async e=>{
  e.preventDefault();const s=q.value.trim(),tok=++geoTok;if(geoAbbruch)geoAbbruch.abort();if(!s){zu();return}
  const k=geoKoord(s);if(k){zu();geoZeigen(k,null,'Koordinate');return}
  if(s.length<3){melde('Bitte mindestens drei Zeichen eingeben.');return}
  melde('Suche …');let d;
  try{d=await adresseSuchen(s)}catch(err){if(tok!==geoTok)return;melde(err.status===429||err.status===403?'Der Suchdienst nimmt gerade keine Anfragen an. Bitte später erneut versuchen.':navigator.onLine===false?'Keine Internetverbindung.':'Die Adresssuche ist gerade nicht erreichbar.');return}
  if(tok!==geoTok||!d)return;
  if(!d.length){melde('Keine Adresse gefunden. Straße, Hausnummer und Ort prüfen.');return}
  r.innerHTML=(/\d+\s*[a-z]?\b/i.test(s.replace(/\b\d{5}\b/g,''))&&!d.some(x=>x.nr)?'<p class="small geo-m">Hausnummer nicht gefunden, nächster Treffer:</p>':'')+d.map((x,i)=>`<button type="button" data-i="${i}"><b>${esc(x.t[0])}</b> <span class="small">${esc(x.t[1])}</span></button>`).join('')+'<p class="small geo-a">Suche: Nominatim, © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap-Mitwirkende</a></p>';
  r.hidden=false;
  r.querySelectorAll('button').forEach(b=>b.onclick=()=>{const x=d[+b.dataset.i];zu();q.value=x.t.filter(Boolean).join(', ');geoZeigen(x.ll,x.bb,x.t[0])});
 });
 f.addEventListener('keydown',e=>{
  if(e.key==='Escape'){geoTok++;zu();q.focus();e.stopPropagation();return}
  if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;const b=[...r.querySelectorAll('button')];if(!b.length)return;
  e.preventDefault();const i=b.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1);(i<0?q:b[Math.min(i,b.length-1)]).focus();
 });
 document.addEventListener('pointerdown',e=>{if(!r.hidden&&!f.contains(e.target)&&!r.contains(e.target))zu()});
}
geoStart();
