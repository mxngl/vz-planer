/* ---------- Griffe (Auswahl bearbeiten) ---------- */
let rotHandle=null,rotLine=null;
const hdlIcon=cls=>L.divIcon({className:'hdl '+cls,iconSize:[14,14]});
function renderHandles(){
 hdlLayer.clearLayers();rotHandle=null;rotLine=null;
 if(PR.bg&&PR.bg.edit&&bgRot){const m=L.marker(PR.bg.c,{draggable:true,icon:hdlIcon('mv'),title:'Hintergrund verschieben',zIndexOffset:2000}).addTo(hdlLayer);m.on('dragstart',()=>snap());m.on('drag',e=>{const q=e.target.getLatLng();PR.bg.c=[q.lat,q.lng];bgLayer&&bgLayer.setBounds(bgBounds())});m.on('dragend',()=>autosave())}
 const o=byId(selId);if(!o||tool.id!=='select')return;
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
map.on('zoomend',()=>{renderHandles();renderFrame()});
