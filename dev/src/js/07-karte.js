/* ---------- Karte ---------- */
const YR=new Date().getFullYear();
const BM_R=v=>`https://sgx.geodatenzentrum.de/wmts_basemapde/tile/1.0.0/de_basemapde_web_raster_${v}/default/GLOBAL_WEBMERCATOR/{z}/{y}/{x}.png`;
const BM_V=v=>`https://sgx.geodatenzentrum.de/gdz_basemapde_vektor/styles/${v}.json`;
const LGV_A='© Freie und Hansestadt Hamburg, LGV · <a href="https://www.govdata.de/dl-de/by-2-0" target="_blank" rel="noopener">dl-de/by-2-0</a>';
const LGV_T='Freie und Hansestadt Hamburg, Landesbetrieb Geoinformation und Vermessung (LGV), Datenlizenz Deutschland - Namensnennung - Version 2.0';
/* basemap.de wird als Vektorkarte gezeichnet (scharf in jedem Maßstab); die Rasterkacheln (bis Zoom 19) dienen als Sofortanzeige und Rückfallebene.
   Das Hamburger Luftbild des LGV ist ein WMS: Der Server liefert jedes Bild in der angefragten Auflösung. */
const BASE={
 bm_farbe:{u:BM_R('farbe'),nz:19,vec:BM_V('bm_web_col'),a:'© basemap.de / BKG '+YR},
 bm_grau:{u:BM_R('grau'),nz:19,vec:BM_V('bm_web_gry'),a:'© basemap.de / BKG '+YR},
 hh_luftbild:{wms:'https://geodienste.hamburg.de/wms_dop_zeitreihe_unbelaubt',layer:'dop_zeitreihe_unbelaubt',fmt:'image/jpeg',a:LGV_A,pa:LGV_T,hh:1,minZ:17,under:'bm_grau'},
 osm:{u:'https://tile.openstreetmap.org/{z}/{x}/{y}.png',a:'© OpenStreetMap-Mitwirkende',nz:19}
};
const HHB=[[53.38,9.72],[53.75,10.34]];
if(!window.L){$('#fatal').hidden=false;throw new Error('Leaflet fehlt')}
const map=L.map('map',{zoomSnap:.25,zoomDelta:.5,maxZoom:23,minZoom:5,doubleClickZoom:false,boxZoom:false,attributionControl:true,zoomControl:false,preferCanvas:false});
L.control.zoom({position:'bottomright',zoomInTitle:'Vergrößern',zoomOutTitle:'Verkleinern'}).addTo(map);
map.attributionControl.setPrefix('Leaflet');
L.control.scale({imperial:false,maxWidth:160}).addTo(map);
map.createPane('bgPane').style.zIndex=250;
map.createPane('cadPane').style.zIndex=260;
map.createPane('netzPane').style.zIndex=390;map.getPane('netzPane').style.pointerEvents='none';
map.createPane('lblPane').style.zIndex=640;map.getPane('lblPane').style.pointerEvents='none';
const netzLayer=L.layerGroup().addTo(map),objLayer=L.layerGroup().addTo(map),hdlLayer=L.layerGroup().addTo(map),draftLayer=L.layerGroup().addTo(map),frameLayer=L.layerGroup().addTo(map),lblLayer=L.layerGroup().addTo(map);
let baseLayer=null,curBase=null,pendingGl=null,baseTok=0,tileOK=0,tileErr=0,bannerShown=false,vecP=null,vecFail=false;
function hasGL(){try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){return false}}
function loadVec(){
 if(vecP)return vecP;
 vecP=(async()=>{
  if(!hasGL())throw new Error('WebGL nicht verfügbar');
  if(!window.maplibregl){const l=document.createElement('link');l.rel='stylesheet';l.href=LIB.mlcss;document.head.appendChild(l);await loadJs(LIB.ml)}
  if(LIB.mlworker&&maplibregl.setWorkerUrl)maplibregl.setWorkerUrl(LIB.mlworker);
  if(!L.maplibreGL)await loadJs(LIB.mlbridge);
 })();
 vecP.catch(()=>{vecFail=true});
 return vecP;
}
function dropLayer(l){if(!l)return;if(l.getMaplibreMap){try{map.attributionControl.removeAttribution(l.getAttribution())}catch(_){}}try{map.removeLayer(l)}catch(_){}}
function watchTiles(lay){lay.on('tileload',()=>{tileOK++;if(bannerShown){$('#banner').hidden=true}});lay.on('tileerror',()=>{tileErr++;if(!tileOK&&tileErr>=3&&!bannerShown){bannerShown=true;$('#banner').hidden=false}});return lay}
const rasterOf=(b,o={})=>watchTiles(L.tileLayer(b.u,Object.assign({maxNativeZoom:b.nz,maxZoom:23,attribution:b.a},o)));
const wmsOf=(url,layer,fmt,attr,o={})=>watchTiles(L.tileLayer.wms(url,Object.assign({layers:layer,format:fmt,transparent:false,version:'1.3.0',maxZoom:23,detectRetina:true,attribution:attr||''},o)));
function setBase(key){
 const tok=++baseTok;
 if(pendingGl){dropLayer(pendingGl);pendingGl=null}
 if(baseLayer){dropLayer(baseLayer);baseLayer=null}
 tileOK=0;tileErr=0;
 PR.base=key;curBase=key;$('#s-base').value=key;
 const b=BASE[key];let lay=null;
 if(b&&b.wms){
  const w=wmsOf(b.wms,b.layer,b.fmt,b.a,b.minZ?{minZoom:b.minZ}:{});
  lay=b.under?L.layerGroup([rasterOf(BASE[b.under],{maxZoom:b.minZ-1}),w]):w;
  if(b.hh&&!L.latLngBounds(HHB).contains(map.getCenter()))toast('Dieser Kartendienst deckt nur Hamburg ab.');
 }
 else if(b&&b.u){lay=rasterOf(b);if(b.vec&&!vecFail)upgradeVec(key,b,tok)}
 else if(key==='custom'&&PR.custom.url){const c=PR.custom;lay=c.wms?wmsOf(c.url,c.layer,'image/png',c.attr):rasterOf({u:c.url,nz:c.nz||19,a:c.attr||''})}
 if(lay)baseLayer=lay.addTo(map);
 autosave();
}
async function upgradeVec(key,b,tok){
 try{await loadVec()}catch(e){return}
 if(tok!==baseTok)return;
 let gl;
 try{gl=L.maplibreGL({style:b.vec,maxZoom:24,fadeDuration:0});gl.addTo(map)}catch(e){vecFail=true;dropLayer(gl);return}
 pendingGl=gl;
 const m=gl.getMaplibreMap();let done=false;
 const t=setTimeout(()=>{if(done)return;done=true;if(pendingGl===gl)pendingGl=null;dropLayer(gl)},20000);
 m.on('error',ev=>{if(done)return;const msg=String(ev&&ev.error&&ev.error.message||'');if(!msg.includes(b.vec))return;done=true;clearTimeout(t);if(pendingGl===gl)pendingGl=null;dropLayer(gl)});
 m.once('load',()=>{if(done)return;done=true;clearTimeout(t);if(tok!==baseTok||pendingGl!==gl){dropLayer(gl);return}pendingGl=null;dropLayer(baseLayer);baseLayer=gl;tileOK++;if(bannerShown)$('#banner').hidden=true});
}
async function customBase(){
 const c=PR.custom;
 const v=await modal(`<h2>Eigener Kartendienst</h2><p class="small">XYZ-Kachel-URL mit {z}/{x}/{y} oder die Basis-URL eines WMS (z. B. Luftbild-Dienst eines Landesamts). Nur Dienste nutzen, deren Lizenz das erlaubt.</p><div class="frm"><label>URL<input type="text" id="cu-url" value="${esc(c.url)}" placeholder="https://…/{z}/{x}/{y}.png"></label><label class="ck"><input type="checkbox" id="cu-wms" ${c.wms?'checked':''}> Es ist ein WMS-Dienst</label><label>WMS-Layername<input type="text" id="cu-layer" value="${esc(c.layer)}"></label><label>Quellenvermerk (Attribution)<input type="text" id="cu-attr" value="${esc(c.attr)}"></label></div>`,[['Übernehmen','ok','y'],['Abbrechen',null,'']]);
 if(v!=='ok'){$('#s-base').value=PR.base;return}
 c.url=$('#cu-url').value.trim();c.wms=$('#cu-wms').checked;c.layer=$('#cu-layer').value.trim();c.attr=$('#cu-attr').value.trim();
 setBase('custom');
}
