/* ---------- Darstellung der Objekte ---------- */
const ROADST={fahrbahn:{fill:'#d6d6d3',edge:'#7a7a7a',n:'Fahrbahn'},gehweg:{fill:'#ecebe6',edge:'#8a8a8a',n:'Gehweg'},radweg:{fill:'#efcfc9',edge:'#9a7a72',n:'Radweg'},park:{fill:'#e2e2de',edge:'#8a8a8a',n:'Parkstreifen'},gruen:{fill:'#cfe3c4',edge:'#7e9a72',n:'Grünstreifen'}};
const AREAST={arbeit:{c:'#141414',f:'#f7b500',o:.5,n:'Arbeitsbereich'},be:{c:'#555',f:'#9b9b9b',o:.35,n:'Baustelleneinrichtung / Lagerfläche'},notweg:{c:'#1b7a3c',f:'#56c27b',o:.35,d:'6 4',n:'Notweg'},sperr:{c:RED,f:RED,o:.18,d:'8 5',n:'Gesperrter Bereich'}};
const BAKNAMES={'605-10':'Leitbake – Schraffenbake, Aufstellung rechts','605-20':'Leitbake – Schraffenbake, Aufstellung links','605-40':'Leitbake – Schraffenbake, doppelseitig','605-13':'Leitbake – Warnlichtbake, Aufstellung rechts','605-23':'Leitbake – Warnlichtbake, Aufstellung links','610-41':'Leitkegel – Höhe 500 mm','610-42':'Leitkegel – Höhe 750 mm','610-43':'Leitkegel – Höhe 1000 mm','610-40':'Leitkegel – Höhe 300 mm'};
const isKegel=o=>String(o.kind).startsWith('610');
const SCHR={100:{0.8:'600-30',1.2:'600-31',1.6:'600-32',2:'600-50',2.4:'600-51'},250:{0.8:'600-52',1.2:'600-33',1.6:'600-34',2:'600-35',2.4:'600-36'},500:{1.6:'600-37',2:'600-38',2.4:'600-39'}};
const schrNo=o=>(SCHR[+o.h||250]||{})[+o.elem]||'600';
const MARKN={voll:'Fahrstreifenbegrenzung gelb (Z 295)',leit:'Leitlinie gelb (Z 340)',halt:'Haltlinie (Z 294)'};
const lampOn=(o,i,n)=>o.lamps==='jede'||(o.lamps==='zweite'&&i%2===0)||(o.lamps==='enden'&&(i===0||i===n-1));
function schrInfo(o){const L=plen(o.pts);const el=Math.max(.5,+o.elem||2);const n=Math.max(1,Math.ceil(L/el-1e-6));const auto=Math.max(o.lmin||0,o.sp?Math.ceil(L/o.sp-1e-6)+1:n+1);const nl=o.lamps==='keine'?0:(o.nl&&o.nl!=='auto'?Math.max(0,+o.nl):auto);return {L,n,nl}}
function lampPos(o,nl){if(nl<=0)return [];if(nl===1)return [stations(o.pts,1e9).pos[0]];const s=stations(o.pts,1e9);const {o:or,p}=local(o.pts);const c=cumLen(p);const out=[];for(let i=0;i<nl;i++){out.push(toLL(along(p,c,s.L*i/(nl-1))[0],or))}return out}
function dimStatus(o,v){if(!o.cat||o.cat==='frei')return {s:'none'};const m=(MIN[TEIL()][o.cat])||MIN.B[o.cat];if(!m)return {s:'none'};if(v+1e-6<(m.exc??m.min))return {s:'err',m};if(v+1e-6<m.min)return {s:'warn',m};return {s:'ok',m}}
/* Ebenen: aus der Objektart abgeleitet; ausgeblendete werden weder gezeichnet noch gedruckt, gesperrte nicht ausgewählt */
const EBENEN=[['road','Straßenskizze'],['area','Arbeitsbereiche und Flächen'],['mark','Markierungen'],['sperr','Absperrung'],['sign','Verkehrszeichen neu'],['best','Verkehrszeichen Bestand'],['dim','Maße'],['text','Texte'],['route','Umleitung'],['plan','Lageplan']];
const ebene=o=>o.type==='baken'||o.type==='schranke'?'sperr':o.type==='lsa'?'sign':o.type==='sign'?((o.st||'neu')==='neu'?'sign':'best'):o.type;
const lay=k=>(PR.ui.lay||{})[k]||{};
const sichtbar=o=>!lay(ebene(o)).h,frei=o=>!lay(ebene(o)).l&&sichtbar(o);
const PO=o=>Object.assign({bubblingMouseEvents:false},o);
const groups=new Map();
function drawObj(o){
 const sel=selIds.has(o.id),solo=sel&&selIds.size===1,g=L.featureGroup(),SC='#0a6fd6';
 switch(o.type){
  case 'road':{const rb=ribbon(o.pts,+o.w||3);if(rb.length)L.polygon(rb,PO({color:SC,weight:sel?2.5:0,opacity:sel?1:0,fillColor:SC,fillOpacity:sel?.08:0})).addTo(g);break} // sichtbar ist das gemeinsame Netz, hier nur Klickfläche und Auswahlrahmen
  case 'area':{const st=AREAST[o.kind]||AREAST.arbeit;L.polygon(o.pts,PO({color:sel?SC:st.c,weight:sel?3:1.6,fillColor:st.f,fillOpacity:st.o,dashArray:st.d||null})).addTo(g);break}
  case 'baken':{const s=stations(o.pts,o.max);L.polyline(o.pts,PO({color:sel?SC:RED,weight:sel?3:1.3,dashArray:'3 5',opacity:.85})).addTo(g);s.pos.forEach((q,i)=>{if(isKegel(o))L.circleMarker(q,PO({radius:3.6,color:'#8a0d14',weight:1.5,fillColor:'#ff6a1a',fillOpacity:1})).addTo(g);else{L.circleMarker(q,PO({radius:o.kind==='605-40'?5:4.4,color:RED,weight:2.6,fillColor:'#fff',fillOpacity:1})).addTo(g);if(lampOn(o,i,s.pos.length))L.circleMarker(q,{radius:1.9,stroke:false,fillColor:'#f7b500',fillOpacity:1,interactive:false}).addTo(g)}});break}
  case 'schranke':{const gi=o.kind==='gitter';L.polyline(o.pts,PO({color:sel?SC:RED,weight:gi?5:7,lineCap:'butt'})).addTo(g);L.polyline(o.pts,{color:'#fff',weight:gi?5:7,dashArray:gi?'5 5':'8 8',lineCap:'butt',interactive:false}).addTo(g);if(gi)L.polyline(o.pts,{color:'#111',weight:1,interactive:false}).addTo(g);const inf=schrInfo(o);lampPos(o,inf.nl).forEach(q=>L.circleMarker(q,{radius:3,color:'#111',weight:.8,fillColor:o.lamps==='rot'?'#ff2a2a':'#ffc400',fillOpacity:1,interactive:false}).addTo(g));break}
  case 'mark':{L.polyline(o.pts,PO({color:sel?SC:'#efb000',weight:o.style==='halt'?8:4,dashArray:o.style==='leit'?'12 18':null,lineCap:'butt'})).addTo(g);break}
  case 'dim':{if(o.pts.length<2)break;const v=dist(o.pts[0],o.pts[1]);const st=dimStatus(o,v);const col={ok:'#1b7a3c',warn:'#9a5a00',err:'#c1121c',none:'#222'}[st.s];L.polyline(o.pts,PO({color:sel?SC:col,weight:2})).addTo(g);const {o:or,p}=local(o.pts);const d=unit(sub(p[1],p[0]));const n=[-d[1],d[0]];for(const q of p)L.polyline([toLL(add(q,mul(n,.45)),or),toLL(add(q,mul(n,-.45)),or)],PO({color:sel?SC:col,weight:2})).addTo(g);break}
  case 'sign':case 'lsa':{const m=L.marker(o.ll,{icon:signIcon(o,sel),draggable:solo&&tool.id==='select'&&frei(o),keyboard:false,title:'Z '+signNo(o)+' – '+signName(o),zIndexOffset:sel?1000:0});m.on('dragstart',()=>snap());m.on('drag',e=>{const q=e.target.getLatLng();o.ll=[q.lat,q.lng];placeRotHandle(o)});m.on('dragend',()=>{refresh()});m.addTo(g);break}
  case 'text':{L.marker(o.ll,{keyboard:false,draggable:solo&&tool.id==='select'&&frei(o),icon:L.divIcon({className:'txl'+(sel?' sel':''),iconSize:[0,0],html:`<span style="font-size:${Math.round((+o.size||3)*4.5)}px">${esc(o.text||'Text')}</span>`})}).on('dragstart',()=>snap()).on('dragend',e=>{const q=e.target.getLatLng();o.ll=[q.lat,q.lng];refresh()}).addTo(g);break}
 }
 if(o.type==='route')drawRoute(o,g,sel);
 g.on('click',e=>{if(tool.id!=='select')return;if(e.originalEvent)L.DomEvent.stopPropagation(e.originalEvent);if(zug.eben||!frei(o))return;const ev=e.originalEvent||{};select(o.id,ev.shiftKey||ev.ctrlKey||ev.metaKey,ev.altKey)});
 g.on('mousedown',e=>{if(tool.id==='select'&&selIds.has(o.id)&&frei(o)&&(o.pts||selIds.size>1))zugStart(e)});
 return g;
}
function signIcon(o,sel){const c=composite(o);const w=+PR.ui.sym||34,h=w*c.h/100,ax=w/2,ay=h*c.base/c.h;return L.divIcon({className:'vzi'+(sel?' sel':''),iconSize:[w,h],iconAnchor:[ax,ay],html:`<div class="vzr" style="width:${w}px;height:${h}px;transform-origin:${ax}px ${ay}px;transform:rotate(${(+o.rot||0).toFixed(1)}deg)"><img src="${c.url}" alt="" width="${w}" height="${h}"></div>`})}
const FOLGE=['road','area','route','mark','dim','schranke','baken','lsa','sign','text'];
// Leaflet rundet auf ganze Pixel, dadurch wirken Bögen eckig
const genau={_projectLatlngs(l,erg,bd){if(l[0] instanceof L.LatLng){const o=this._map.getPixelOrigin();erg.push(l.map(q=>{const p=this._map.project(q).subtract(o);bd.extend(p);return p}))}else l.forEach(x=>this._projectLatlngs(x,erg,bd))}};
const NetzFlaeche=L.Polygon.extend(genau),NetzLinie=L.Polyline.extend(genau);
function renderNetz(){
 netzLayer.clearLayers();const l=[];
 for(const n of strassenNetz(PR.objects.filter(sichtbar))){const st=ROADST[n.kind]||ROADST.fahrbahn,p={pane:'netzPane',interactive:false,smoothFactor:0,noClip:true},R=n.ringe.map(r=>[r]);
  new NetzFlaeche(R,{...p,color:st.edge,weight:2.4,fill:false}).addTo(netzLayer);new NetzFlaeche(R,{...p,stroke:false,fillColor:st.fill,fillOpacity:1,fillRule:'nonzero'}).addTo(netzLayer);
  if(n.mitte.length)new NetzLinie(n.mitte,{...p,color:'#fff',weight:2,dashArray:'10 12'}).addTo(netzLayer);l.push(...n.ids)}
 return l}
let netzRaf=0;const netzNeu=()=>{cancelAnimationFrame(netzRaf);netzRaf=requestAnimationFrame(renderNetz)};
function renderObjects(){objLayer.clearLayers();groups.clear();cancelAnimationFrame(netzRaf);const netz=renderNetz(),nr=o=>netz.indexOf(o.id);for(const t of FOLGE)for(const o of t==='road'?PR.objects.filter(o=>o.type==='road').sort((a,b)=>nr(a)-nr(b)):PR.objects)if(o.type===t&&sichtbar(o)){const g=drawObj(o);groups.set(o.id,g);objLayer.addLayer(g)}renderLabels()}
function redrawObj(o){if(o.type==='road')netzNeu();const old=groups.get(o.id);if(old)objLayer.removeLayer(old);if(!sichtbar(o))return;const g=drawObj(o);groups.set(o.id,g);objLayer.addLayer(g)}

/* ---------- Beschriftungen ohne Überdeckung ---------- */
/* Verteilt die Beschriftungen von Zeichen und Maßen so, dass sie weder Zeichen noch einander überdecken.
   Gilt für Karte und Druck; alle Längen in Pixeln der Zielfläche.
   px: Koordinate -> [x,y]; sym: Zeichenbreite; tw(text,größe) -> Breite; fs/fd/fm: Schriftgrößen Nummer/Entfernung/Maß */
function symbolBox(o,px,sym,e=0){const c=composite(o),h=sym*c.h/100,ay=h*c.base/c.h+e,a=(+o.rot||0)*D2R,[x,y]=px(o.ll);const hb=(c.base>c.h-10?c.h-42:c.h)/100*sym;
 const P=[[-sym/2,-ay],[sym/2,-ay],[sym/2,-ay+hb],[-sym/2,-ay+hb]].map(([u,v])=>[x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a)]);
 const X=P.map(q=>q[0]),Y=P.map(q=>q[1]);return [Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)]}
/* Liegen Zeichen im Plan übereinander, bekommt das spätere einen längeren Pfosten: der Fußpunkt bleibt der Aufstellort. Ergebnis: Verlängerung je Zeichen-Id */
function stiele(zeichen,px,symOf){
 const m=new Map(),da=[];
 for(const o of zeichen){const w=symOf(o);let best=null;
  for(let i=0;i<=16;i++){const e=i*w*.25,b=symbolBox(o,px,w,e);let v=0;for(const r of da)v+=Math.max(0,Math.min(b[2],r[2])-Math.max(b[0],r[0]))*Math.max(0,Math.min(b[3],r[3])-Math.max(b[1],r[1]));if(!best||v<best.v-w*w*.01)best={v,e,b};if(v<w*w*.01)break}
  da.push(best.b);if(best.e)m.set(o.id,best.e)}
 return m}
function layoutLabels(objs,px,{sym,fs,fd,fm,tw,nummern=true,rand=null,stiel=new Map()}){
 const hind=[],out=[];const ov=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));
 const box=(x,y,w,h)=>[x-w/2,y-h/2,x+w/2,y+h/2];
 const punkt=(q,g,r=fs*.35)=>{const [x,y]=px(q);hind.push([[x-r,y-r,x+r,y+r],g])};
 for(const o of objs){
  if(o.type==='sign'||o.type==='lsa'){hind.push([symbolBox(o,px,sym,stiel.get(o.id)),6,o.id]);punkt(o.ll,2)}
  else if(o.type==='baken')stations(o.pts,o.max).pos.forEach(q=>punkt(q,1.5));
  else if(o.type==='schranke'){const n=Math.min(60,Math.ceil(plen(o.pts)/2)+1);stations(o.pts,Math.max(.5,plen(o.pts)/n)).pos.forEach(q=>punkt(q,.8))}
  else if(o.type==='text'){const f=o._fs||fs*(+o.size||3)/2.2,[x,y]=px(o.ll);hind.push([box(x,y,tw(o.text||'',f),f*1.1),5])}
 }
 const setze=(it,kand)=>{let best=null;for(const [x,y,str] of kand){const b=box(x,y,it.w,it.h);let k=str;for(const [r,g] of hind){const v=ov(b,r);if(v)k+=g*(.25+v/(it.w*it.h))}if(rand&&(b[0]<rand[0]||b[1]<rand[1]||b[2]>rand[2]||b[3]>rand[3]))k+=12;for(const p of out){const v=ov(b,p.b);if(v)k+=8*(.4+v/(it.w*it.h))}if(!best||k<best.k)best={k,x,y,b};if(k<=str&&str<=.05)break}
  Object.assign(it,best);out.push(it)};
 for(const o of objs)if(o.type==='dim'){
  const a=px(o.pts[0]),b=px(o.pts[1]),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,n=[-dy/l,dx/l];const t=nf(dist(o.pts[0],o.pts[1]))+' m',w=tw(t,fm)+fm*.7,h=fm*1.35;const e=Math.abs(n[0])*w/2+Math.abs(n[1])*h/2+fm*.3;
  const kand=[];if(l>w*Math.abs(dx/l)+h*Math.abs(dy/l)+4)for(const u of [.5,.35,.65,.2,.8])kand.push([a[0]+dx*u,a[1]+dy*u,Math.abs(u-.5)*.3]);
  for(const u of [.5,.2,.8])for(const s of [1,-1])for(const m of [1,2.2])kand.push([a[0]+dx*u+n[0]*s*e*m,a[1]+dy*u+n[1]*s*e*m,.25+.2*m+Math.abs(u-.5)*.3]);
  setze({art:'dim',o,t,w,h,s:dimStatus(o,dist(o.pts[0],o.pts[1])).s,ax:(a[0]+b[0])/2,ay:(a[1]+b[1])/2},kand)}
 if(nummern)for(const o of objs)if(o.type==='sign'||o.type==='lsa'){
  const [x,y]=px(o.ll),r=symbolBox(o,px,sym,stiel.get(o.id)),t=signNo(o),d=o.dl||'';const w=tw(t,fs)+(d?tw(' '+d,fd):0)+fs*.7,h=fs*1.3;const mx=(r[0]+r[2])/2,my=(r[1]+r[3])/2,g=fs*.25;const kand=[];
  for(const m of [0,1,2.2,3.6]){const q=g+m*fs;for(const [u,v,st] of [[r[2]+w/2+q,my,0],[r[0]-w/2-q,my,.02],[mx,r[1]-h/2-q,.03],[mx,r[3]+h/2+q,.03],[r[2]+w/2+q,r[1]-h/2-q,.12],[r[2]+w/2+q,r[3]+h/2+q,.12],[r[0]-w/2-q,r[1]-h/2-q,.14],[r[0]-w/2-q,r[3]+h/2+q,.14]])kand.push([u,v,st+m*.16])}
  setze({art:'vz',o,t,d,w,h,ax:mx,ay:my},kand)}
 for(const it of out){const r=it.art==='vz'?hind.find(q=>q[2]===it.o.id)[0]:null;it.linie=!!r&&Math.max(it.b[0]-r[2],r[0]-it.b[2],it.b[1]-r[3],r[1]-it.b[3])>fs*1.1}
 return out;
}
const messCtx=document.createElement('canvas').getContext('2d');
const tw_=(t,f)=>{messCtx.font=`600 ${f}px "Barlow Semi Condensed",Arial,sans-serif`;return messCtx.measureText(t).width};
function renderLabels(){
 lblLayer.clearLayers();const objs=PR.objects.filter(sichtbar);if(objs.length>1500)return;
 const px=q=>{const p=map.latLngToLayerPoint(q);return [p.x,p.y]};const DC={ok:'#1b7a3c',warn:'#9a5a00',err:'#c1121c',none:'#222'};
 objs.forEach(o=>{if(o.type==='text')Object.defineProperty(o,'_fs',{value:(+o.size||3)*4.5,configurable:true,enumerable:false})});
 for(const l of layoutLabels(objs,px,{sym:+PR.ui.sym||34,fs:12,fd:12,fm:13,tw:tw_,nummern:PR.ui.labels})){
  const ll=map.layerPointToLatLng([l.x,l.y]);
  if(l.linie)L.polyline([map.layerPointToLatLng([l.ax,l.ay]),ll],{pane:'lblPane',color:'#333',weight:1,interactive:false}).addTo(lblLayer);
  L.marker(ll,{pane:'lblPane',interactive:false,keyboard:false,icon:L.divIcon({className:'lb'+(l.art==='dim'?' dim':''),iconSize:[0,0],html:l.art==='dim'?`<span style="--c:${DC[l.s]}">${esc(l.t)}</span>`:`<span>${esc(l.t)}${l.d?' <i>'+esc(l.d)+'</i>':''}</span>`})}).addTo(lblLayer)}
}
