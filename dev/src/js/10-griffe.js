/* ---------- Griffe (Auswahl bearbeiten) ---------- */
let rotHandle=null,rotLine=null;
const hdlIcon=cls=>L.divIcon({className:'hdl '+cls,iconSize:[14,14]});
function renderHandles(){
 hdlLayer.clearLayers();rotHandle=null;rotLine=null;
 if(PR.bg&&PR.bg.edit&&bgRot){const m=L.marker(PR.bg.c,{draggable:true,icon:hdlIcon('mv'),title:'Hintergrund verschieben',zIndexOffset:2000}).addTo(hdlLayer);m.on('dragstart',()=>snap());m.on('drag',e=>{const q=e.target.getLatLng();PR.bg.c=[q.lat,q.lng];bgLayer&&bgLayer.setBounds(bgBounds())});m.on('dragend',()=>autosave())}
 const o=byId(selId);if(!o||tool.id!=='select'||selIds.size>1||!frei(o))return;
 if(o.type==='sign'||o.type==='lsa'){placeRotHandle(o);return}
 if(!o.pts)return;
 const closed=o.type==='area';
 o.pts.forEach((q,i)=>{const m=L.marker(q,{draggable:true,icon:hdlIcon(''),zIndexOffset:1500,title:'Punkt verschieben (Rechtsklick: löschen)'}).addTo(hdlLayer);m.on('dragstart',()=>snap());m.on('drag',e=>{const p=e.target.getLatLng();o.pts[i]=[p.lat,p.lng];redrawObj(o)});m.on('dragend',()=>refresh());m.on('contextmenu',e=>{L.DomEvent.preventDefault(e.originalEvent);const mn=o.type==='area'?3:2;if(o.pts.length>mn&&o.type!=='dim'){snap();o.pts.splice(i,1);refresh()}})});
 if(o.type==='dim')return;
 const segs=closed?o.pts.length:o.pts.length-1;
 for(let i=0;i<segs;i++){const a=o.pts[i],b=o.pts[(i+1)%o.pts.length];const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];const m=L.marker(mid,{draggable:true,icon:hdlIcon('mid'),zIndexOffset:1400,title:'Ziehen: Punkt einfügen'}).addTo(hdlLayer);let ins=false;m.on('dragstart',()=>{snap();o.pts.splice(i+1,0,mid);ins=true});m.on('drag',e=>{if(!ins)return;const p=e.target.getLatLng();o.pts[i+1]=[p.lat,p.lng];redrawObj(o)});m.on('dragend',()=>refresh())}
}
function placeRotHandle(o){
 const base=map.latLngToLayerPoint(o.ll);const a=(+o.rot||0)*D2R;const hp=L.point(base.x+Math.sin(a)*64,base.y-Math.cos(a)*64);const hl=map.layerPointToLatLng(hp);
 if(!rotHandle){rotHandle=L.marker(hl,{draggable:true,icon:hdlIcon('rot'),zIndexOffset:2000,title:'Ziehen zum Drehen'}).addTo(hdlLayer);rotLine=L.polyline([o.ll,hl],{color:'#141414',weight:1,dashArray:'3 3',interactive:false}).addTo(hdlLayer);
  rotHandle.on('dragstart',()=>snap());rotHandle.on('drag',e=>{const p=e.target.getLatLng();const oo=byId(selId);if(!oo)return;oo.rot=Math.round(bearing(oo.ll,[p.lat,p.lng]));rotLine.setLatLngs([oo.ll,[p.lat,p.lng]]);const g=groups.get(oo.id);g&&g.eachLayer(l=>l.setIcon&&l.setIcon(signIcon(oo,true)));const r=$('#pp-rot');if(r){r.value=oo.rot;$('#pp-rotn').value=oo.rot}});rotHandle.on('dragend',()=>refresh())}
 else{rotHandle.setLatLng(hl);rotLine.setLatLngs([o.ll,hl])}
}
map.on('zoomend',()=>{renderHandles();renderFrame();renderLabels()});

/* Auswahl mit der Maus verschieben */
const zug={an:false,eben:false};
function zugStart(e){
 if(e.originalEvent.button!==0||e.originalEvent.shiftKey)return;L.DomEvent.stop(e.originalEvent);
 map.dragging.disable();const von=[e.latlng.lat,e.latlng.lng],alt=new Map(auswahl().map(o=>[o.id,clone(o)]));let los=false;
 const p0=e.containerPoint;
 const mv=ev=>{if(!los&&ev.containerPoint.distanceTo(p0)<4)return;if(!los){los=true;snap()}const d=xy([ev.latlng.lat,ev.latlng.lng],von);for(const [id,a] of alt){const o=byId(id);if(!o)continue;const f=q=>toLL(d,q);if(a.ll)o.ll=f(a.ll);if(a.pts)o.pts=a.pts.map(f);if(a.bp&&alt.size>1)o.bp=f(a.bp);redrawObj(o)}hdlLayer.clearLayers();lblLayer.clearLayers()};
 const up=()=>{map.off('mousemove',mv);document.removeEventListener('mouseup',up);map.dragging.enable();if(los){zug.eben=true;setTimeout(()=>zug.eben=false,50);refresh()}};
 map.on('mousemove',mv);document.addEventListener('mouseup',up);
}
/* Auswahlrahmen: Umschalt + Ziehen auf der Karte */
map.on('mousedown',e=>{
 const oe=e.originalEvent;if(tool.id!=='select'||!oe.shiftKey||oe.button!==0)return;
 map.dragging.disable();oe.preventDefault();const p0=e.containerPoint,d=document.createElement('div');d.className='sq';map.getContainer().appendChild(d);let p1=p0;
 const mv=ev=>{p1=ev.containerPoint;Object.assign(d.style,{left:Math.min(p0.x,p1.x)+'px',top:Math.min(p0.y,p1.y)+'px',width:Math.abs(p1.x-p0.x)+'px',height:Math.abs(p1.y-p0.y)+'px'})};
 const up=()=>{map.off('mousemove',mv);document.removeEventListener('mouseup',up);d.remove();map.dragging.enable();if(p0.distanceTo(p1)<5)return;zug.eben=true;setTimeout(()=>zug.eben=false,50);
  const b=L.bounds(p0,p1);const drin=PR.objects.filter(o=>frei(o)&&(o.pts||[o.ll]).every(q=>b.contains(map.latLngToContainerPoint(q)))).map(o=>o.id);selectMany([...selIds,...drin])};
 map.on('mousemove',mv);document.addEventListener('mouseup',up);
});
