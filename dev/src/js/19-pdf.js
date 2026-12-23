/* ---------- Druckrahmen & PDF ---------- */
const PAPER={a3:{W:420,H:297,leg:100},a4:{W:297,H:210,leg:82}};
function planBox(){const p=PAPER[PR.print.paper]||PAPER.a3;return {x:10,y:10,w:p.W-20-p.leg-6,h:p.H-20}}
const MASSST=[100,200,250,500,1000,2000,2500,5000,10000,25000,50000];
/* Umleitungen liegen oft weit außerhalb und kommen auf ein eigenes Blatt */
const isUml=o=>o.type==='route'||!!o.rid;
const ptsOf=l=>l.flatMap(o=>o.pts||[o.ll]);
const kern=()=>{const v=PR.objects.filter(sichtbar);const c=v.filter(o=>o.type!=='road'&&o.type!=='text'&&!isUml(o));return c.length?c:v.filter(o=>!isUml(o))};
const mitteP=pts=>{const c=L.latLngBounds(pts).getCenter();return [c.lat,c.lng]};
function frameOf(sh){const b=planBox(),hw=b.w*sh.scale/2000,hh=b.h*sh.scale/2000;return {c:sh.c,hw,hh,nw:toLL([-hw,hh],sh.c),se:toLL([hw,-hh],sh.c)}}
const inFrame=(q,f,rand=0)=>{const [x,y]=xy(q,f.c);return Math.abs(x)<=f.hw-rand+1e-6&&Math.abs(y)<=f.hh-rand+1e-6};
const passt=(pts,sh,mm=5)=>{const f=frameOf(sh);return pts.every(q=>inFrame(q,f,mm*sh.scale/1000))};
function fitScale(pts,min=100){const c=mitteP(pts);return {c,scale:MASSST.find(s=>s>=min&&passt(pts,{c,scale:s},9))||MASSST.at(-1)}}
function detailSheet(){
 const k=kern();const areas=k.filter(o=>o.type==='area'&&o.kind!=='be');const ap=ptsOf(areas.length?areas:k);let scale=+PR.print.scale||250;
 if(PR.print.c)return {art:'detail',c:PR.print.c,scale};
 if(!ap.length){const c=map.getCenter();return {art:'detail',c:[c.lat,c.lng],scale}}
 // Ampeln, Haltlinien und Absperrgeräte mit aufs Blatt nehmen, solange der gewünschte Maßstab reicht
 if(areas.length){const nah=ptsOf(k.filter(o=>o.type==='lsa'||o.type==='schranke'||o.type==='baken'||o.type==='mark'||areas.includes(o)));const c=mitteP(nah);if(passt(nah,{c,scale},9))return {art:'detail',c,scale}}
 const c=mitteP(ap);if(PR.print.mode==='auto')scale=MASSST.find(s=>s>=scale&&passt(ap,{c,scale:s}))||MASSST.at(-1);
 return {art:'detail',c,scale}}
/* Alle Planblätter der aktuellen Bauphase. Im Modus „auto“ kommt eine Übersicht dazu, sobald etwas nicht auf den Detailplan passt. */
function planSheets(){
 const m=PR.print.mode,pts=ptsOf(kern()),d=detailSheet();let out;
 if(!pts.length||m==='einzel')out=[d];
 else if(m==='alles')out=[Object.assign({art:'gesamt'},fitScale(pts))];
 else if(passt(pts,d,3))out=[d];
 else{const u=Object.assign({art:'uebersicht'},fitScale(pts));out=u.scale<=d.scale?[Object.assign(u,{art:'gesamt'})]:[u,d]}
 const uml=PR.objects.filter(o=>sichtbar(o)&&isUml(o));
 if(uml.some(o=>o.type==='route')&&$('#x-uml').checked)out.push(Object.assign({art:'umleitung'},fitScale(ptsOf(uml),500)));
 return out}
const SHN={detail:'Detailplan',gesamt:'Verkehrszeichenplan',uebersicht:'Übersichtsplan',umleitung:'Umleitungsplan'};
/* Objekte, die auf keinem Planblatt vollständig zu sehen sind */
function nichtGedruckt(){const fr=planSheets().map(frameOf);return PR.objects.filter(o=>o.type!=='road'&&o.type!=='text'&&sichtbar(o)&&!fr.some(f=>(o.pts||[o.ll]).every(q=>inFrame(q,f))))}
function renderFrame(){
 frameLayer.clearLayers();if(!PR.print.frame||!$('#p-export').classList.contains('on'))return;
 for(const sh of planSheets()){const f=frameOf(sh),dt=sh.art==='detail';
  const r=L.rectangle([f.nw,f.se],{color:dt?'#0a6fd6':'#17181a',weight:2,dashArray:'8 6',fill:false,interactive:false}).addTo(frameLayer);
  L.marker(f.nw,{interactive:false,keyboard:false,icon:L.divIcon({className:'lb',iconSize:[0,0],html:`<span style="transform:translate(4px,4px)">${SHN[sh.art]} 1:${sh.scale}</span>`})}).addTo(frameLayer);
  if(dt){const m=L.marker(f.c,{draggable:true,icon:hdlIcon('mv'),title:'Druckrahmen verschieben',zIndexOffset:2500}).addTo(frameLayer);m.on('dragstart',()=>snap());m.on('drag',e=>{const q=e.target.getLatLng();PR.print.c=[q.lat,q.lng];const g=frameOf({c:PR.print.c,scale:sh.scale});r.setBounds([g.nw,g.se])});m.on('dragend',()=>{renderFrame();updateExportInfo();renderChecks();autosave()})}}
}
function updateExportInfo(){
 $('#x-scale-l').style.visibility=PR.print.mode==='alles'?'hidden':'';
 $('#x-sheets').innerHTML=planSheets().map((sh,i)=>{const f=frameOf(sh);return `<div class="sheet"><span>Blatt ${i+1}: ${SHN[sh.art]}</span><span>1:${sh.scale} · ${nf(f.hw*2,0)} × ${nf(f.hh*2,0)} m</span></div>`}).join('')}
// Pfeile und Vergleichszeichen fehlen in der eingebetteten Schrift
const pdfs=s=>String(s??'').replace(/≥/g,'>=').replace(/≤/g,'<=').replace(/→/g,'->').replace(/[\u2009\u202f]/g,'\u00a0').replace(/\u00ad/g,'').replace(/[^\u0020-\u024f\u2010-\u2027\u2030-\u203a\u20ac\u2122\u2212\n]/g,'?');
const imgCache=new Map();
async function imgOf(url){if(!imgCache.has(url))imgCache.set(url,loadImg(url));return imgCache.get(url)}
async function rasterSign(o,px=120){const c=composite(o,false);const img=await imgOf(c.url);const cv=document.createElement('canvas');cv.width=px;cv.height=Math.round(px*c.h/100);cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);return {url:cv.toDataURL('image/png'),ar:c.h/100}}
function tileTemplate(){const b=BASE[PR.base];if(b&&b.u)return {u:b.u,nz:b.nz,a:b.a};if(PR.base==='custom'&&PR.custom.url&&!PR.custom.wms)return {u:PR.custom.url,nz:19,a:PR.custom.attr};return null}
function wmsSpec(){const b=BASE[PR.base];if(b&&b.wms)return {url:b.wms,layer:b.layer,fmt:b.fmt};if(PR.base==='custom'&&PR.custom.wms&&PR.custom.url)return {url:PR.custom.url,layer:PR.custom.layer,fmt:'image/png'};return null}
function baseAttrText(){const b=BASE[PR.base];if(b)return b.pa||String(b.a||'').replace(/<[^>]+>/g,'');return PR.base==='custom'?(PR.custom.attr||''):''}
async function drawWms(ctx,Wp,Hp,f,w){
 const P1=L.CRS.EPSG3857.project(L.latLng(f.se[0],f.nw[1])),P2=L.CRS.EPSG3857.project(L.latLng(f.nw[0],f.se[1]));
 const nx=Math.ceil(Wp/2000),ny=Math.ceil(Hp/2000),jobs=[];
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
  const x0=Math.round(i*Wp/nx),x1=Math.round((i+1)*Wp/nx),y0=Math.round(j*Hp/ny),y1=Math.round((j+1)*Hp/ny);
  const bx0=P1.x+(P2.x-P1.x)*x0/Wp,bx1=P1.x+(P2.x-P1.x)*x1/Wp,byT=P2.y-(P2.y-P1.y)*y0/Hp,byB=P2.y-(P2.y-P1.y)*y1/Hp;
  const u=w.url+(w.url.includes('?')?'&':'?')+`SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=${encodeURIComponent(w.layer)}&STYLES=&CRS=EPSG:3857&BBOX=${bx0},${byB},${bx1},${byT}&WIDTH=${x1-x0}&HEIGHT=${y1-y0}&FORMAT=${encodeURIComponent(w.fmt)}`;
  jobs.push(loadCors(u,40000).then(img=>{if(!img)return false;ctx.drawImage(img,x0,y0,x1-x0,y1-y0);return true}));
 }
 return (await Promise.all(jobs)).filter(Boolean).length;
}
/* Vektorkarte für den Druck: eine eigene, unsichtbare Karte in Druckauflösung zeichnen. Schrift und Linien erscheinen auf dem Papier so groß wie auf einem Bildschirm mit 96 dpi. */
async function drawVec(ctx,Wp,Hp,f,b,k){
 await loadVec();
 const pr=Math.max(1,k/3.78),cw=Math.round(Wp/pr),ch=Math.round(Hp/pr);
 const P1=L.CRS.EPSG3857.project(L.latLng(f.nw[0],f.nw[1])),P2=L.CRS.EPSG3857.project(L.latLng(f.se[0],f.se[1]));
 const c=L.CRS.EPSG3857.unproject(L.point((P1.x+P2.x)/2,(P1.y+P2.y)/2));
 const zoom=Math.log2(cw*2*Math.PI*6378137/(512*(P2.x-P1.x)));
 const div=document.createElement('div');div.style.cssText=`position:fixed;left:${-cw-200}px;top:0;width:${cw}px;height:${ch}px;pointer-events:none`;document.body.appendChild(div);
 let m=null;
 try{
  m=new maplibregl.Map({container:div,style:b.vec,center:[c.lng,c.lat],zoom,interactive:false,attributionControl:false,pixelRatio:pr,fadeDuration:0,maxZoom:24,preserveDrawingBuffer:true,canvasContextAttributes:{preserveDrawingBuffer:true}});
  // Ohne Kartenstil oder Quellenbeschreibung meldet MapLibre trotzdem „fertig“ und zeichnet nichts, deshalb hier abbrechen
  await new Promise((res,rej)=>{const t=setTimeout(()=>rej(new Error('Zeitüberschreitung Vektorkarte')),25000),aus=e=>{clearTimeout(t);rej(e)};
   m.on('error',ev=>{const u=String(ev&&ev.error&&(ev.error.url||ev.error.message)||'');if(!m.style||!m.isStyleLoaded()&&u.includes(b.vec)||/\.json(\?|$|\s)/.test(u))aus(new Error('Vektorkarte nicht geladen: '+u))});
   m.once('idle',()=>{clearTimeout(t);res()})});
  const cv=m.getCanvas(),r=cv.width/cw;const a=m.project([f.nw[1],f.nw[0]]),e=m.project([f.se[1],f.se[0]]);
  ctx.drawImage(cv,a.x*r,a.y*r,(e.x-a.x)*r,(e.y-a.y)*r,0,0,Wp,Hp);
  if(kartenLeer(ctx,Wp,Hp))throw new Error('Vektorkarte ist leer');
 }finally{try{m&&m.remove()}catch(_){}div.remove()}
}
/* Basemap füllt jede Fläche farbig; fast nur Weiß heißt, dass die Karte nicht gezeichnet wurde */
function kartenLeer(ctx,W,H){
 const n=64,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(ctx.canvas,0,0,W,H,0,0,n,n);
 const d=g.getImageData(0,0,n,n).data;let voll=0;for(let i=0;i<d.length;i+=4)if(d[i]<253||d[i+1]<253||d[i+2]<253)voll++;return voll<n*n*.02}
async function drawBackground(ctx,Wp,Hp,f,k){
 let note='';
 const pr=(q,z)=>map.project(L.latLng(q[0],q[1]),z);
 try{
  const b=BASE[PR.base],w=wmsSpec();let done=false;
  // Vektorkarte, bei einem Aussetzer ein zweiter Versuch, danach die Rasterkacheln
  if(b&&b.vec&&!vecFail)for(let i=0;i<2&&!done;i++){try{await drawVec(ctx,Wp,Hp,f,b,k);done=true}catch(e){console.warn(e);ctx.fillStyle='#fff';ctx.fillRect(0,0,Wp,Hp);if(/Zeitüberschreitung/.test(e.message))break}}
  if(!done&&w){done=true;const n=await drawWms(ctx,Wp,Hp,f,w);if(!n)note='Kartenhintergrund nicht übernommen (Der Kartendienst lässt den Zugriff nicht zu oder ist nicht erreichbar).'}
  if(!done){const tt=tileTemplate();if(tt){const mpp=(f.hw*2)/Wp;const lat=f.c[0];let z=Math.ceil(Math.log2(2*Math.PI*R*Math.cos(lat*D2R)/(256*mpp)));z=Math.max(1,Math.min(tt.nz,z));const a=pr(f.nw,z),b=pr(f.se,z);const sx=Wp/(b.x-a.x),sy=Hp/(b.y-a.y);const tx0=Math.floor(a.x/256),tx1=Math.floor(b.x/256),ty0=Math.floor(a.y/256),ty1=Math.floor(b.y/256);const jobs=[];if((tx1-tx0+1)*(ty1-ty0+1)<=160){for(let x=tx0;x<=tx1;x++)for(let y=ty0;y<=ty1;y++){const u=tt.u.replace('{z}',z).replace('{x}',x).replace('{y}',y).replace('{s}','a');jobs.push(loadCors(u).then(i=>i||loadCors(u)).then(img=>{if(!img)return false;ctx.drawImage(img,(x*256-a.x)*sx,(y*256-a.y)*sy,256*sx+.6,256*sy+.6);return true}))}}const got=await Promise.all(jobs);const da=got.filter(Boolean).length;if(!da)note='Kartenhintergrund nicht übernommen (Kacheln gesperrt oder offline).';else if(da<got.length)note=`Kartenhintergrund unvollständig (${got.length-da} von ${got.length} Kacheln fehlen).`}}
  ctx.getImageData(0,0,1,1);
 }catch(e){ctx.clearRect(0,0,Wp,Hp);ctx.fillStyle='#fff';ctx.fillRect(0,0,Wp,Hp);note='Kartenhintergrund nicht übernommen (Zugriff gesperrt).'}
 return note;
}
function loadCors(u,ms=9000){return new Promise(res=>{const i=new Image();i.crossOrigin='anonymous';const t=setTimeout(()=>res(null),ms);i.onload=()=>{clearTimeout(t);res(i)};i.onerror=()=>{clearTimeout(t);res(null)};i.src=u})}
const FNT='"Barlow Semi Condensed",Arial,sans-serif';
async function renderPlanCanvas(k,sh,detail){
 const b=planBox(),Wp=Math.round(b.w*k),Hp=Math.round(b.h*k);const cv=document.createElement('canvas');cv.width=Wp;cv.height=Hp;const ctx=cv.getContext('2d');
 ctx.fillStyle='#fff';ctx.fillRect(0,0,Wp,Hp);
 const f=frameOf(sh);const Z=22;const a=map.project(L.latLng(f.nw[0],f.nw[1]),Z),bb=map.project(L.latLng(f.se[0],f.se[1]),Z);const sx=Wp/(bb.x-a.x),sy=Hp/(bb.y-a.y);
 const toPx=q=>{const p=map.project(L.latLng(q[0],q[1]),Z);return [(p.x-a.x)*sx,(p.y-a.y)*sy]};
 const pxm=Wp/(f.hw*2);
 const note=await drawBackground(ctx,Wp,Hp,f,k);
 if(!lay('plan').h){
  if(PR.bg&&bgRot){const im=await imgOf(bgRot.url);const bd=bgBounds();const p1=toPx([bd.getNorth(),bd.getWest()]),p2=toPx([bd.getSouth(),bd.getEast()]);ctx.globalAlpha=PR.bg.op??.85;ctx.drawImage(im,p1[0],p1[1],p2[0]-p1[0],p2[1]-p1[1]);ctx.globalAlpha=1}
  if(PR.cad&&typeof printCad==='function')printCad(ctx,toPx,k)}
 const fd=detail&&frameOf(detail);
 await drawObjectsCanvas(ctx,toPx,pxm,k,{rand:[0,0,Wp,Hp],inDetail:fd?o=>(o.pts||[o.ll]).every(q=>inFrame(q,fd)):null,uml:sh.art==='umleitung'});
 if(fd){const [x,y]=toPx(fd.nw),[u,v]=toPx(fd.se);ctx.strokeStyle='#0a6fd6';ctx.lineWidth=.35*k;ctx.setLineDash([2*k,1.2*k]);ctx.strokeRect(x,y,u-x,v-y);ctx.setLineDash([]);const t='siehe '+SHN.detail+' 1:'+detail.scale;ctx.font=`600 ${2.6*k}px ${FNT}`;const w=ctx.measureText(t).width;ctx.fillStyle='#fff';ctx.fillRect(x+.6*k,y+.6*k,w+1.6*k,3.6*k);ctx.fillStyle='#0a4f9c';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(t,x+1.4*k,y+2.5*k)}
 return {cv,note,f};
}
async function drawObjectsCanvas(ctx,toPx,pxm,k,{rand=null,inDetail=null,uml=false,ohneText=false,sym=null}={}){
 const mm=v=>v*k;const sz=(m,minmm)=>Math.max(m*pxm,mm(minmm));
 const path=(pts,close)=>{ctx.beginPath();pts.forEach((q,i)=>{const [x,y]=toPx(q);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});if(close)ctx.closePath()};
 const hatch=(col,bg)=>{const c=document.createElement('canvas');const s=Math.max(8,Math.round(mm(1.6)));c.width=c.height=s;const x=c.getContext('2d');if(bg){x.fillStyle=bg;x.fillRect(0,0,s,s)}x.strokeStyle=col;x.lineWidth=Math.max(1,mm(.18));x.beginPath();x.moveTo(-1,s+1);x.lineTo(s+1,-1);x.stroke();return ctx.createPattern(c,'repeat')};
 const objs=PR.objects.filter(sichtbar);const by=t=>objs.filter(o=>o.type===t);
 for(const o of by('road')){const st=ROADST[o.kind]||ROADST.fahrbahn;const rb=ribbon(o.pts,+o.w||3);if(!rb.length)continue;path(rb,true);ctx.fillStyle=st.fill;ctx.fill();ctx.strokeStyle=st.edge;ctx.lineWidth=mm(.25);ctx.stroke();if(o.kind==='fahrbahn'&&o.mid){path(o.pts);ctx.strokeStyle='#fff';ctx.lineWidth=sz(.12,.35);ctx.setLineDash([sz(3,2),sz(6,3)]);ctx.stroke();ctx.setLineDash([])}}
 for(const o of by('area')){path(o.pts,true);const kd=o.kind;if(kd==='arbeit'){ctx.fillStyle='rgba(247,181,0,.45)';ctx.fill();ctx.fillStyle=hatch('#141414');ctx.fill();ctx.strokeStyle='#141414'}else if(kd==='notweg'){ctx.fillStyle='rgba(86,194,123,.35)';ctx.fill();ctx.strokeStyle='#1b7a3c';ctx.setLineDash([mm(1.5),mm(1)])}else if(kd==='sperr'){ctx.fillStyle=hatch(RED,'rgba(193,18,28,.08)');ctx.fill();ctx.strokeStyle=RED;ctx.setLineDash([mm(2),mm(1.2)])}else{ctx.fillStyle='rgba(155,155,155,.35)';ctx.fill();ctx.fillStyle=hatch('#555');ctx.fill();ctx.strokeStyle='#555'}ctx.lineWidth=mm(.3);ctx.stroke();ctx.setLineDash([])}
 for(const o of by('route'))printRoute(ctx,o,toPx,k);
 for(const o of by('mark')){path(o.pts);ctx.strokeStyle='#efb000';ctx.lineCap='butt';ctx.lineWidth=o.style==='halt'?sz(.5,1.2):sz(.15,.6);if(o.style==='leit')ctx.setLineDash([sz(3,2.5),sz(6,3.5)]);ctx.stroke();ctx.setLineDash([])}
 for(const o of by('schranke')){const gi=o.kind==='gitter';const w=gi?sz(.12,.9):sz(.2,1.3);path(o.pts);ctx.lineCap='butt';ctx.strokeStyle=RED;ctx.lineWidth=w;ctx.stroke();ctx.strokeStyle='#fff';ctx.setLineDash([sz(.5,1.4),sz(.5,1.4)]);ctx.stroke();ctx.setLineDash([]);if(gi){ctx.strokeStyle='#111';ctx.lineWidth=mm(.15);ctx.stroke()}const inf=schrInfo(o);for(const q of lampPos(o,inf.nl)){const [x,y]=toPx(q);ctx.beginPath();ctx.arc(x,y,mm(.55),0,7);ctx.fillStyle=o.lamps==='rot'?'#ff2a2a':'#ffc400';ctx.fill();ctx.lineWidth=mm(.12);ctx.strokeStyle='#111';ctx.stroke()}}
 for(const o of by('baken')){const s=stations(o.pts,o.max);s.pos.forEach((q,i)=>{const [x,y]=toPx(q);const a=s.dirs[i]*D2R;ctx.save();ctx.translate(x,y);ctx.rotate(a);if(isKegel(o)){const r=sz(.2,.8);ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(r*.9,r*.8);ctx.lineTo(-r*.9,r*.8);ctx.closePath();ctx.fillStyle='#ff6a1a';ctx.fill();ctx.strokeStyle='#8a0d14';ctx.lineWidth=mm(.12);ctx.stroke()}else{const l=sz(.6,1.9),w=sz(.2,.75);ctx.fillStyle='#fff';ctx.fillRect(-w/2,-l/2,w,l);ctx.fillStyle=RED;ctx.fillRect(-w/2,-l/2,w,l/3);ctx.fillRect(-w/2,l/6,w,l/3);if(o.kind==='605-40'){ctx.fillRect(-w/2,-l/6,w*.35,l/3)}ctx.strokeStyle='#111';ctx.lineWidth=mm(.12);ctx.strokeRect(-w/2,-l/2,w,l);if(lampOn(o,i,s.pos.length)){ctx.beginPath();ctx.arc(0,-l/2-mm(.35),mm(.4),0,7);ctx.fillStyle='#ffc400';ctx.fill();ctx.stroke()}}ctx.restore()})}
 for(const o of by('dim')){if(inDetail&&inDetail(o))continue;const v=dist(o.pts[0],o.pts[1]);const st=dimStatus(o,v);const col={ok:'#1b7a3c',warn:'#9a5a00',err:RED,none:'#111'}[st.s];const [x1,y1]=toPx(o.pts[0]),[x2,y2]=toPx(o.pts[1]);ctx.strokeStyle=col;ctx.lineWidth=mm(.25);ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();const dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy)||1,nx=-dy/l*mm(1.2),ny=dx/l*mm(1.2);for(const [x,y] of [[x1,y1],[x2,y2]]){ctx.beginPath();ctx.moveTo(x-nx,y-ny);ctx.lineTo(x+nx,y+ny);ctx.stroke()}}
 const symW=sym||mm(+PR.print.sym||8);
 const symOf=o=>symW*(inDetail&&inDetail(o)?.6:1),zeichen=[...by('lsa'),...by('sign')],stiel=stiele(zeichen,toPx,symOf);
 for(const o of zeichen){const e=stiel.get(o.id)||0,c=composite(o,!e),img=await imgOf(c.url),w=symOf(o),h=w*c.h/100,fuss=e?composite(o).base/100*w+e:h*c.base/c.h;const [x,y]=toPx(o.ll);ctx.save();ctx.translate(x,y);ctx.rotate((+o.rot||0)*D2R);
  if(e){ctx.strokeStyle=ctx.fillStyle='#222';ctx.lineWidth=w*.04;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,h-fuss-w*.04);ctx.stroke();ctx.beginPath();ctx.arc(0,0,w*.07,0,7);ctx.fill()}
  ctx.drawImage(img,-w/2,-fuss,w,h);ctx.restore()}
 if(ohneText)return;
 const halo=(t,x,y,px,col,align)=>{ctx.font=`600 ${px}px ${FNT}`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=mm(.6);ctx.strokeStyle='rgba(255,255,255,.95)';ctx.strokeText(t,x,y);ctx.fillStyle=col;ctx.fillText(t,x,y)};
 const besch=objs.filter(o=>!(inDetail&&inDetail(o))&&(!rand||(o.pts||[o.ll]).some(q=>{const [x,y]=toPx(q);return x>=0&&y>=0&&x<=rand[2]&&y<=rand[3]})));
 for(const o of besch)if(o.type==='text'){Object.defineProperty(o,'_fs',{value:mm(+o.size||3),configurable:true,enumerable:false});const [x,y]=toPx(o.ll);halo(o.text||'',x,y,mm(+o.size||3),'#111','center')}
 const twp=(t,f)=>{ctx.font=`600 ${f}px ${FNT}`;return ctx.measureText(t).width};
 const fs=mm(2.6),fd=mm(2.5),fm=mm(2.9),DC={ok:'#1b7a3c',warn:'#9a5a00',err:RED,none:'#111'};
 for(const l of layoutLabels(besch,toPx,{sym:symW,fs,fd,fm,tw:twp,rand,stiel})){
  if(l.linie){ctx.strokeStyle='#333';ctx.lineWidth=mm(.15);ctx.beginPath();ctx.moveTo(l.ax,l.ay);ctx.lineTo(l.x,l.y);ctx.stroke()}
  ctx.fillStyle='rgba(255,255,255,.9)';ctx.fillRect(l.x-l.w/2,l.y-l.h/2,l.w,l.h);
  ctx.textAlign='left';ctx.textBaseline='middle';
  if(l.art==='dim'){ctx.font=`600 ${fm}px ${FNT}`;ctx.fillStyle=DC[l.s];ctx.textAlign='center';ctx.fillText(l.t,l.x,l.y+fm*.05)}
  else{const x=l.x-l.w/2+fs*.35;ctx.font=`600 ${fs}px ${FNT}`;ctx.fillStyle='#111';ctx.fillText(l.t,x,l.y+fs*.05);if(l.d){const w=twp(l.t+' ',fs);ctx.font=`500 ${fd}px ${FNT}`;ctx.fillStyle='#333';ctx.fillText(l.d,x+w,l.y+fs*.05)}}}
}
/* Vorschaubild für die Projektübersicht */
async function thumb(){
 const pts=ptsOf(kern());if(!pts.length)return null;const W=400,H=225,cv=document.createElement('canvas');cv.width=W;cv.height=H;const ctx=cv.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);
 const c=mitteP(pts),q=pts.map(p=>xy(p,c));const m=Math.min(W*.42/Math.max(6,...q.map(p=>Math.abs(p[0]))),H*.4/Math.max(4,...q.map(p=>Math.abs(p[1]))));
 await drawObjectsCanvas(ctx,p=>{const [x,y]=xy(p,c);return [W/2+x*m,H/2-y*m]},m,2.4,{ohneText:true,sym:24});return cv.toDataURL('image/jpeg',.8);
}
const F='VZ';
let fontP=null;
const b64=async u=>{const r=await fetch(u);if(!r.ok)throw new Error('Schrift nicht geladen');const a=new Uint8Array(await r.arrayBuffer());let t='';for(let i=0;i<a.length;i+=8192)t+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(t)};
async function pdfDoc(){
 const {jsPDF}=window.jspdf;fontP=fontP||Promise.all([b64(LIB.font400),b64(LIB.font700)]);let f;try{f=await fontP}catch(e){fontP=null;throw e}
 const doc=new jsPDF({orientation:'landscape',unit:'mm',format:PR.print.paper,putOnlyUsedFonts:true,compress:true});
 doc.addFileToVFS('n.ttf',f[0]);doc.addFont('n.ttf',F,'normal');doc.addFileToVFS('b.ttf',f[1]);doc.addFont('b.ttf',F,'bold');doc.setFont(F,'normal');
 doc.setProperties({title:PR.name,subject:'Verkehrszeichenplan nach RSA 21',author:PR.antrag.verf||PR.antrag.firma||'',creator:'Verkehrszeichenplaner RSA 21'});
 return doc}
const abschluss=e=>{exportiert=false;$('#busy').hidden=true;$('#x-pdf').disabled=$('#b-pdf').disabled=false;if(e){console.error(e);toast('PDF fehlgeschlagen: '+(e.message||e))}};
async function exportPDF(){
 if(exportiert)return;
 if(!window.jspdf){toast('PDF-Bibliothek nicht geladen – Internetverbindung prüfen');return}
 const an=x=>$(x).checked,alle=PR.ph.length>1&&$('#x-ph').value==='alle';
 const start=PR.pi,phasen=alle?PR.ph.map((_,i)=>i):[start];
 // Vor dem Export auf fehlende Inhalte hinweisen
 const verb=Object.keys(PR.ui.lay||{}).filter(k=>PR.ui.lay[k].h&&PR.objects.some(o=>ebene(o)===k)),fehlt=nichtGedruckt();
 if(verb.length||fehlt.length){const t=[];if(fehlt.length)t.push(`<li>${fehlt.length} ${fehlt.length===1?'Objekt liegt':'Objekte liegen'} außerhalb des Druckrahmens: ${esc([...new Set(fehlt.map(o=>o.type==='sign'?'Z '+vzNo(o):o.type==='lsa'?'LZA':OBJN[o.type]||o.type))].slice(0,8).join(', '))}</li>`);if(verb.length)t.push(`<li>Ausgeblendete Ebenen: ${esc(verb.map(k=>EBENEN.find(e=>e[0]===k)[1]).join(', '))}</li>`);
  const v=await modal(`<h2>Im PDF fehlt etwas</h2><ul>${t.join('')}</ul>`,[...(fehlt.length?[['Übersicht ergänzen','auto','y']]:[]),['Trotzdem ausgeben','ok',fehlt.length?'':'y'],['Abbrechen',null,'']]);if(!v)return;if(v==='auto'){PR.print.mode='auto';$('#x-mode').value='auto';refresh()}}
 await saveNow();exportiert=true;$('#busy').hidden=false;$('#x-pdf').disabled=$('#b-pdf').disabled=true;await new Promise(r=>setTimeout(r,30));
 try{
  await Promise.all([document.fonts.load('600 20px "Barlow Semi Condensed"'),document.fonts.load('500 20px "Barlow Semi Condensed"')]);
  const doc=await pdfDoc();const T=(s,x,y,o)=>doc.text(Array.isArray(s)?s.map(pdfs):pdfs(s),x,y,o);const wrap=(s,w)=>doc.splitTextToSize(pdfs(s),w);
  const blaetter=[];for(const i of phasen){gotoPhase(i);planSheets().forEach((sh,n,l)=>blaetter.push({i,sh,det:sh.art==='uebersicht'?l.find(x=>x.art==='detail'):null}))}
  const hinweise=new Set();let n=0;
  for(const b of blaetter){gotoPhase(b.i);n++;$('#busy-t').textContent=`Blatt ${n} von ${blaetter.length} wird gezeichnet …`;if(n>1)doc.addPage(PR.print.paper,'l');const h=await planBlatt(doc,T,wrap,b,n,blaetter.length);if(h)hinweise.add(h)}
  $('#busy-t').textContent='Anlagen werden erstellt …';
  if(an('#x-antrag')){gotoPhase(start);doc.addPage('a4','p');pdfAntrag(doc,T,wrap,blaetter.length)}
  if(an('#x-bom'))for(const i of phasen){gotoPhase(i);doc.addPage('a4','p');pdfBom(doc,T,wrap)}
  if(an('#x-hv'))for(const i of phasen){gotoPhase(i);if(PR.antrag.hv||hvZeichen().length){doc.addPage('a4','p');pdfHaltverbot(doc,T,wrap)}}
  gotoPhase(start);const blob=doc.output('blob');abschluss();
  if(hinweise.size){const v=await modal(`<h2>Karte fehlt im PDF</h2><p>${esc([...hinweise].join(' '))}</p><p class="small">Der Kartendienst hat beim Export nicht geantwortet. Meist hilft ein zweiter Versuch.</p>`,[['Erneut versuchen','neu','y'],['Trotzdem speichern','ok',''],['Abbrechen',null,'']]);if(v==='neu')return exportPDF();if(!v)return}
await saveFile(blob,fileBase()+' - Verkehrszeichenplan.pdf');
 }catch(e){gotoPhase(start);abschluss(e)}
 refresh();
}
const OBJN={area:'Fläche',baken:'Leitbaken/Leitkegel',schranke:'Absperrschranke',mark:'Markierung',dim:'Maß',route:'Umleitung'};
/* Ein Planblatt: Zeichnung links, Zeichenerklärung und Plankopf rechts */
async function planBlatt(doc,T,wrap,{sh,det},nr,ges){
 if(sh.art==='umleitung')return pdfUmleitung(doc,T,wrap,sh,`Blatt ${nr}/${ges}`);
 const pap=PAPER[PR.print.paper]||PAPER.a3,A3=PR.print.paper==='a3',b=planBox(),sc=sh.scale,an=PR.antrag,ph=curPh();
 const {cv,note,f}=await renderPlanCanvas(9,sh,det);
 const usePng=(PR.base==='none'||!!note)&&!(PR.bg&&bgRot);
 doc.addImage(usePng?cv.toDataURL('image/png'):cv.toDataURL('image/jpeg',.9),usePng?'PNG':'JPEG',b.x,b.y,b.w,b.h,undefined,'FAST');
 doc.setDrawColor(20);doc.setLineWidth(.4);doc.rect(b.x,b.y,b.w,b.h);
 // Nordpfeil und Maßstabsleiste
 const nx=b.x+b.w-12,ny=b.y+8;doc.setFillColor(255,255,255);doc.rect(nx-6,ny-5,12,18,'F');doc.setFillColor(20,20,20);doc.triangle(nx,ny-3,nx+3.5,ny+7,nx,ny+5,'F');doc.triangle(nx,ny-3,nx-3.5,ny+7,nx,ny+5,'S');doc.setFontSize(10);doc.setFont(F,'bold');T('N',nx,ny+11.500,{align:'center'});
 const nice=[2,5,10,20,25,50,100,200,250,500,1000].find(m=>m*1000/sc>=30)||1000,bl=nice*1000/sc,sx=b.x+6,sy=b.y+b.h-7;doc.setFillColor(255,255,255);doc.rect(sx-4,sy-6,bl+34,11,'F');for(let i=0;i<4;i++){doc.setFillColor(i%2?255:20);doc.setLineWidth(.2);doc.rect(sx+i*bl/4,sy,bl/4,1.8,'FD')}doc.setFontSize(8.500);doc.setFont(F,'normal');T('0',sx,sy-1.2,{align:'center'});T(nice+' m',sx+bl,sy-1.2,{align:'center'});doc.setFont(F,'bold');T('M 1:'+sc,sx+bl+6,sy+1.8);
 // Plankopf vorbereiten, damit seine Höhe feststeht
 const cx=b.x+b.w+6,cw=pap.leg,fz=A3?9:8,zh=A3?3.900:3.400;doc.setFontSize(fz);doc.setFont(F,'normal');
 const rp_=an.rp?String(an.rp):'',rpT=rp_&&RP[rp_.split(' / ')[0]]?'RSA 21 Regelplan '+rp_:(rp_?rp_:'RSA 21');
 const zeit=(v,b_)=>v||b_?deDate(v)+' bis '+deDate(b_):'';
 const phT=PR.ph.length>1?ph.name+(ph.von||ph.bis?' ('+zeit(ph.von,ph.bis)+')':''):(an.phase||'');
 const rows=[['Maßnahme',an.art||PR.name],['Ort',[[an.str,an.hnr].filter(Boolean).join(' '),an.ortsteil,an.ort].filter(Boolean).join(', ')],['Antragsteller',[an.firma,an.f_tel].filter(Boolean).join(', ')],['Verantwortlich',[an.v_name,an.v_tel].filter(Boolean).join(', ')+(an.v_mvas?' (MVAS '+deDate(an.v_mvas)+')':'')],['Zeitraum',zeit(an.von,an.bis)+(an.zeiten?', '+an.zeiten:'')],['Grundlage',rpT+(an.rp_mod?', angepasst an die Örtlichkeit':'')],...(phT?[['Bauphase',phT]]:[]),['Maßstab','1:'+sc+' (Druck '+PR.print.paper.toUpperCase()+' quer, ohne Skalierung)'],['Verfasser',an.verf||''],['Datum',deDate(an.datum||todayISO())]].map(([kk,v])=>{let ls=wrap(v||'–',cw-31);if(ls.length>3){ls=ls.slice(0,3);ls[2]=ls[2].replace(/\s*\S*$/,' …')}return [kk,ls]});
 const att=/nicht übernommen/.test(note)?'':baseAttrText();doc.setFontSize(6.8);const foot=wrap(`Darstellung nach Umklappregel (RSA 21 Teil A 1.5 Abs. 3): Unterkante = Aufstellort, sichtbar für den Verkehr aus Richtung der Unterkante. Entfernungsangaben ab Bezugspunkt 0 m. Verkehrszeichen: amtliche Abbildungen der BASt, Nummern nach VzKat.${att?' Kartengrundlage: '+att+'.':''}`,cw-6);
 const logo=firma.logo?doc.getImageProperties(firma.logo):null,logoH=logo?(A3?16:12):0,vermH=A3?26:19,kopfH=11+logoH+2+rows.reduce((h,r)=>h+r[1].length*zh+(A3?2.200:1.600),0)+(A3?16:12)+vermH+3+foot.length*2.700+2,ty=b.y+b.h-kopfH;
 // Zeichenerklärung: nur, was auf diesem Blatt zu sehen ist
 let y=b.y;const objs=PR.objects.filter(o=>sichtbar(o)&&(o.pts||[o.ll]).some(q=>inFrame(q,f)));
 doc.setFont(F,'bold');doc.setFontSize(12);T('Zeichenerklärung',cx,y+4.500);doc.setLineWidth(.6);doc.setDrawColor(247,181,0);doc.line(cx,y+6.500,cx+cw,y+6.500);doc.setDrawColor(20);y+=10.500;
 const used=[],seen=new Set();
 for(const o of objs.filter(o=>o.type==='sign'||o.type==='lsa')){const n=Object.assign({},o,{st:'neu',zz:[]});const key=o.type+'|'+vzNo(o)+'|'+(o.text||'');if(!seen.has(key)){seen.add(key);used.push(n)}for(const z of (o.zz||[])){const zz=Object.assign({type:'sign'},z);const kk='zz|'+vzNo(zz)+(z.text||'');if(!seen.has(kk)){seen.add(kk);used.push(zz)}}}
 // Erst alle Einträge sammeln, dann so weit verkleinern, dass sie passen; der Rest kommt auf eine Fortsetzungsseite
 const legBottom=ty-4,ein=[];let lx=cx,q=1;
 for(const o of used){const r=await rasterSign(o,160),t=(o.type==='lsa'?'LZA ':o.code==='ZZ'?'':'Z '+signNo(o)+' ')+signName(o);
  ein.push({mass:()=>{const n=wrap(t,cw-11).length;return Math.max(Math.min(7.500,7*r.ar)*q,n*zh*q)+1.8*q},zeichne:y=>{const iw=7*q,ih=Math.min(7.500,7*r.ar)*q,ls=wrap(t,cw-11),h=Math.max(ih,ls.length*zh*q);doc.addImage(r.url,'PNG',lx+(7-iw)/2,y,iw,ih,undefined,'FAST');T(ls,lx+10,y+(h-ls.length*zh*q)/2+3*q)}})}
 const dev=[];const has=(t,f)=>objs.some(o=>o.type===t&&(!f||f(o)));
 [...new Set(objs.filter(o=>o.type==='baken').map(o=>o.kind))].forEach(kd=>dev.push([kd.startsWith('610')?'kegel':kd==='605-40'?'bake2':'bake','Z '+kd+' '+(BAKNAMES[kd]||'')]));[...new Set(objs.filter(o=>o.type==='schranke').map(o=>schrNo(o)+'|'+o.kind+'|'+(o.h||250)+'|'+o.elem))].forEach(k=>{const [no,kd,h,el]=k.split('|');dev.push([kd==='gitter'?'gitt':'schr','Z '+no+' Absperrschranke '+h+' × '+Math.round(el*1000)+' mm'+(kd==='gitter'?' (Gitter mit Tastleiste)':'')])});if(objs.some(o=>o.type==='sign'&&o.st==='bestand'))dev.push(['best','Bestandszeichen, bleibt (grau)']);if(objs.some(o=>o.type==='sign'&&o.st==='abdecken'))dev.push(['abd','Bestandszeichen, wird abgedeckt']);if(has('area',o=>o.kind==='arbeit'))dev.push(['arb','Arbeitsbereich']);if(has('area',o=>o.kind==='notweg'))dev.push(['not','Notweg']);if(has('area',o=>o.kind==='sperr'))dev.push(['sperr','Gesperrter Bereich']);if(has('area',o=>o.kind==='be'))dev.push(['be','Baustelleneinrichtung']);if(has('mark',o=>o.style==='voll'))dev.push(['mv','Fahrstreifenbegrenzung gelb Z 295']);if(has('mark',o=>o.style==='leit'))dev.push(['ml','Leitlinie gelb Z 340']);if(has('mark',o=>o.style==='halt'))dev.push(['mh','Haltlinie Z 294']);if(has('dim'))dev.push(['dim','Maßangabe in m (Restbreite, Länge)']);if(has('baken',o=>o.lamps&&o.lamps!=='keine'&&!isKegel(o))||has('schranke',o=>o.lamps==='gelb'))dev.push(['wlg','Warnleuchte gelb (Dauerlicht)']);if(has('schranke',o=>o.lamps==='rot'))dev.push(['wlr','Warnleuchte rot (Dauerlicht)']);if(has('text',o=>/^0 m$/.test(o.text||'')))dev.push(['ref','Bezugspunkt der Entfernungsangaben (Beginn der Einengung)']);
 for(const [kd,l] of dev)ein.push({mass:()=>(kd.startsWith('bake')?6.8:5.6)*(q<1?.92:1),zeichne:y=>{if(kd.startsWith('bake'))y+=1.4;const ix=lx+.5,iy=y;doc.setLineDashPattern([],0);
  if(kd==='bake'||kd==='bake2'){doc.setFillColor(255,255,255);doc.setDrawColor(20);doc.rect(ix+2,iy-.5,1.6,4.5,'FD');doc.setFillColor(193,18,28);doc.rect(ix+2,iy-.5,1.6,1.5,'F');doc.rect(ix+2,iy+2,1.6,1.5,'F');doc.setFillColor(255,196,0);doc.circle(ix+2.8,iy-1.3,.6,'F')}
  else if(kd==='kegel'){doc.setFillColor(255,106,26);doc.triangle(ix+3,iy-.5,ix+4.5,iy+3.5,ix+1.5,iy+3.5,'F')}
  else if(kd==='schr'||kd==='gitt'){doc.setFillColor(193,18,28);doc.rect(ix,iy+.8,6,kd==='schr'?1.6:1.1,'F');doc.setFillColor(255,255,255);doc.rect(ix+1.2,iy+.8,1.2,kd==='schr'?1.6:1.1,'F');doc.rect(ix+3.6,iy+.8,1.2,kd==='schr'?1.6:1.1,'F')}
  else if(kd==='arb'){doc.setFillColor(250,214,128);doc.setDrawColor(20);doc.rect(ix,iy,6,3.5,'FD')}else if(kd==='not'){doc.setFillColor(178,226,192);doc.setDrawColor(27,122,60);doc.rect(ix,iy,6,3.5,'FD')}else if(kd==='sperr'){doc.setFillColor(244,212,214);doc.setDrawColor(193,18,28);doc.rect(ix,iy,6,3.5,'FD')}else if(kd==='be'){doc.setFillColor(215,215,215);doc.setDrawColor(85);doc.rect(ix,iy,6,3.5,'FD')}
  else if(kd[0]==='m'){doc.setDrawColor(239,176,0);doc.setLineWidth(kd==='mh'?1.4:.7);if(kd==='ml')doc.setLineDashPattern([1.5,1.5],0);doc.line(ix,iy+1.8,ix+6,iy+1.8);doc.setLineDashPattern([],0);doc.setLineWidth(.2)}
  else if(kd==='best'){doc.setFillColor(200,200,200);doc.circle(ix+3,iy+1.8,1.8,'F')}else if(kd==='abd'){doc.setDrawColor(193,18,28);doc.setLineWidth(.6);doc.line(ix+1,iy,ix+5,iy+3.6);doc.line(ix+5,iy,ix+1,iy+3.6);doc.setLineWidth(.2)}
  else if(kd==='wlg'||kd==='wlr'){if(kd==='wlg')doc.setFillColor(255,196,0);else doc.setFillColor(255,42,42);doc.setDrawColor(20);doc.circle(ix+3,iy+1.8,1.1,'FD')}
  else if(kd==='ref'){doc.setFont(F,'bold');doc.setFontSize(7);T('0 m',ix+3,iy+2.8,{align:'center'});doc.setFont(F,'normal');doc.setFontSize(fz*q)}
  else if(kd==='dim'){doc.setDrawColor(20);doc.setLineWidth(.25);doc.line(ix,iy+1.8,ix+6,iy+1.8);doc.line(ix,iy+.8,ix,iy+2.8);doc.line(ix+6,iy+.8,ix+6,iy+2.8)}
  doc.setDrawColor(20);doc.setLineWidth(.2);T(l,lx+10,y+3)}});
 const platz=legBottom-y,summe=()=>{doc.setFontSize(fz*q);doc.setFont(F,'normal');return ein.reduce((h,e)=>h+e.mass(),0)};
 for(q of [1,.92,.85,.78])if(summe()<=platz)break;
 let rest=ein;if(summe()>platz){q=.85;doc.setFontSize(fz*q);let h=0;const n=ein.findIndex(e=>(h+=e.mass())>platz-4);rest=ein.slice(n);ein.length=n}else rest=[];
 for(const e of ein){e.zeichne(y);y+=e.mass()}
 if(rest.length){doc.setFont(F,'bold');T('Fortsetzung auf der nächsten Seite',cx,y+3);doc.setFont(F,'normal')}
 // Plankopf
 doc.setDrawColor(20);doc.setLineWidth(.4);doc.rect(cx,ty,cw,kopfH);doc.setFillColor(23,24,26);doc.rect(cx,ty,cw,11,'F');doc.setTextColor(255);doc.setFont(F,'bold');doc.setFontSize(13);T(SHN[sh.art],cx+3,ty+7.300);doc.setFontSize(9);T((an.planno?'Plan-Nr. '+an.planno+'  ·  ':'')+`Blatt ${nr}/${ges}`,cx+cw-3,ty+7,{align:'right'});doc.setTextColor(20);
 let yy=ty+11;if(logo){const k=Math.min((cw-6)/logo.width,(logoH-4)/logo.height);doc.addImage(firma.logo,'PNG',cx+3,yy+2,logo.width*k,logo.height*k,undefined,'FAST');yy+=logoH;doc.setLineWidth(.2);doc.setDrawColor(200);doc.line(cx,yy,cx+cw,yy)}
 yy+=2;doc.setFontSize(fz);for(const [kk,ls] of rows){doc.setFont(F,'bold');T(kk,cx+3,yy+3);doc.setFont(F,'normal');T(ls,cx+27,yy+3);yy+=ls.length*zh+(A3?2.200:1.600);doc.setDrawColor(210);doc.setLineWidth(.15);doc.line(cx+3,yy-.6,cx+cw-3,yy-.6)}
 yy+=A3?10:7;doc.setDrawColor(20);doc.setLineWidth(.25);doc.line(cx+3,yy,cx+cw/2-3,yy);doc.line(cx+cw/2+3,yy,cx+cw-3,yy);doc.setFontSize(7.500);T('Ort, Datum',cx+3,yy+3);T('Unterschrift Planverfasser',cx+cw/2+3,yy+3);
 yy+=A3?6:5;doc.setLineWidth(.3);doc.rect(cx+3,yy,cw-6,vermH);doc.setFont(F,'bold');doc.setFontSize(8);T('Vermerk der Straßenverkehrsbehörde',cx+5,yy+4);doc.setFont(F,'normal');doc.setFontSize(7.500);T('verkehrsrechtlich angeordnet gemäß § 45 StVO am / Az.:',cx+5,yy+8);T('Dienstsiegel / Unterschrift',cx+cw-5,yy+vermH-2,{align:'right'});
 yy+=vermH+4;doc.setFontSize(6.8);doc.setTextColor(70);T(foot,cx+3,yy);doc.setTextColor(20);
 if(rest.length){
  lx=18;q=1;y=999;for(const e of rest){doc.setFontSize(fz);if(y+e.mass()>280){doc.addPage('a4','p');doc.setFont(F,'bold');doc.setFontSize(15);T(`Zeichenerklärung zu Blatt ${nr} (Fortsetzung)`,18,20);doc.setFillColor(247,181,0);doc.rect(18,24,174,1.2,'F');y=31;doc.setFont(F,'normal');doc.setFontSize(fz)}e.zeichne(y);y+=e.mass()}}
 return note;
}
const pdfLogo=doc=>{if(!firma.logo)return;const p=doc.getImageProperties(firma.logo),k=Math.min(48/p.width,14/p.height);doc.addImage(firma.logo,'PNG',192-p.width*k,12,p.width*k,p.height*k,undefined,'FAST')};
const pdfPhase=()=>PR.ph.length>1?' – '+curPh().name:'';
function pdfAntrag(doc,T,wrap,blatt=1){pdfLogo(doc);
 const an=PR.antrag;let y=20;const X=18,W=174;
 const page=need=>{if(y+need>282){doc.addPage('a4','p');y=20}};
 doc.setFont(F,'bold');doc.setFontSize(15);T('Antrag auf verkehrsrechtliche Anordnung',X,y);y+=6;doc.setFontSize(10);doc.setFont(F,'normal');T('zur Sicherung einer Arbeitsstelle an Straßen gemäß § 45 Abs. 6 StVO',X,y);y+=5;
 doc.setFillColor(247,181,0);doc.rect(X,y,W,1.2,'F');y+=7;
 if(an.beh){doc.setFontSize(9);T('An: '+an.beh,X,y);y+=7}
 const sec=t=>{y+=2;page(14);doc.setFont(F,'bold');doc.setFontSize(10.5);T(t,X,y);y+=1.5;doc.setDrawColor(20);doc.setLineWidth(.3);doc.line(X,y,X+W,y);y+=4.6;doc.setFontSize(9.2)};
 const kv=(k,v)=>{const ls=wrap(v||'–',W-55);page(ls.length*4.1+1);doc.setFont(F,'bold');T(k,X,y);doc.setFont(F,'normal');T(ls,X+55,y);y+=ls.length*4.1+1};
 const ck=(k,v)=>{page(5);doc.setDrawColor(20);doc.setLineWidth(.25);doc.rect(X,y-3,3.4,3.4);if(v){doc.setLineWidth(.5);doc.line(X+.6,y-1.4,X+1.5,y-.3);doc.line(X+1.5,y-.3,X+2.9,y-2.5)}doc.setFont(F,'normal');T(k,X+6,y);y+=4.7};
 sec('Antragsteller (ausführendes Unternehmen)');kv('Firma',an.firma);kv('Anschrift',an.f_adr);kv('Ansprechpartner/in',[an.f_ap,an.f_tel,an.f_mail].filter(Boolean).join(' · '));
 sec('Auftraggeber / Bauherr');kv('Name',an.bh);kv('Anschrift',an.bh_adr);
 sec('Verantwortlich für die Verkehrssicherung');kv('Name',an.v_name);kv('Telefon (jederzeit)',an.v_tel);kv('MVAS-Nachweis vom',deDate(an.v_mvas));kv('Vertreter/in',[an.vv_name,an.vv_tel].filter(Boolean).join(' · '));
 sec('Lage und Zeitraum');kv('Straße / Abschnitt',[an.str,an.hnr].filter(Boolean).join(' '));kv('Ortsteil / Gemeinde',[an.ortsteil,an.ort].filter(Boolean).join(', '));kv('Ortslage',an.ortslage);kv('Zeitraum',(an.von?deDate(an.von):'–')+' bis '+(an.bis?deDate(an.bis):'–'));kv('Arbeitszeiten',an.zeiten);ck('Arbeiten auch bei Dunkelheit / nachts',an.nacht);
 sec('Maßnahme');kv('Art der Arbeiten',an.art);kv('Anlass',an.grund==='a2'?'Straßenbauarbeiten (§ 45 Abs. 2 Satz 1 StVO)':'Arbeiten im Straßenraum (§ 45 Abs. 1 Satz 2 Nr. 1 StVO)');
 sec('Verkehrsführung');kv('Regelplan (RSA 21)',an.rp);ck('Regelplan mit Änderungen bzw. eigener Verkehrszeichenplan (Anlage)',an.rp_mod);ck('Lichtzeichenanlage (Signallage- und Signalzeitenplan als Anlage)',an.lza);ck('Umleitung erforderlich (Umleitungsplan als Anlage)',an.umleitung);ck('Haltverbot (Z 283 / Z 286) erforderlich',an.hv);ck('Geh- oder Radweg betroffen',an.geh);ck('ÖPNV / Haltestelle betroffen',an.oepnv);
 const dims=PR.objects.filter(o=>o.type==='dim'&&o.cat!=='frei');if(dims.length){page(8);doc.setFont(F,'bold');T('Verbleibende Breiten laut Plan:',X,y);y+=5;doc.setFont(F,'normal');for(const o of dims){page(5);T('- '+(DIMCATS.find(c=>c[0]===o.cat)||['',''])[1]+': '+nf(dist(o.pts[0],o.pts[1]))+' m',X+3,y);y+=4.6}}
 if(an.bem)kv('Bemerkungen',an.bem);
 sec('Anlagen');doc.setFont(F,'normal');T('Verkehrszeichenplan ('+(blatt>1?'Blatt 1 bis '+blatt:'Blatt 1')+')'+($('#x-bom').checked?', Stückliste und Prüfprotokoll':''),X,y);y+=7;
 page(36);doc.setFont(F,'normal');doc.setFontSize(9);const vers=wrap('Der Antragsteller versichert, die Arbeitsstelle nach der verkehrsrechtlichen Anordnung einzurichten, zu unterhalten und zu überwachen sowie die verantwortliche Person jederzeit erreichbar zu halten.',W);T(vers,X,y);y+=vers.length*4.2+13;
 doc.setDrawColor(20);doc.line(X,y,X+70,y);doc.line(X+100,y,X+W,y);doc.setFontSize(8);T('Ort, Datum',X,y+4);T('Unterschrift / Firmenstempel',X+100,y+4);y+=10;
 doc.setFont(F,'normal');doc.setFontSize(7);doc.setTextColor(90);const n=wrap('Vorlage aus dem Verkehrszeichenplaner RSA 21. Form und benötigte Unterlagen mit der zuständigen Straßenverkehrsbehörde abstimmen; in Hamburg erfolgt die Antragstellung über den Onlinedienst BauWeiser.',W);page(n.length*3+2);T(n,X,y);doc.setTextColor(20);
}
function pdfBom(doc,T,wrap){
 let y=20;const X=18,W=174;const page=n=>{if(y+n>282){doc.addPage('a4','p');y=20}};
 doc.setFont(F,'bold');doc.setFontSize(15);T('Stückliste'+pdfPhase(),X,y);y+=4;doc.setFillColor(247,181,0);doc.rect(X,y,W,1.2,'F');y+=7;
 doc.setFontSize(9);doc.setFont(F,'bold');T('Position',X,y);T('Menge',X+W,y,{align:'right'});y+=1.5;doc.setLineWidth(.3);doc.line(X,y,X+W,y);y+=4.5;doc.setFont(F,'normal');
 for(const r of bom()){const ls=wrap(r.label,W-30);page(ls.length*4.3+2);T(ls,X,y);T((r.unit==='m'?nf(r.n,1):String(r.n))+' '+r.unit,X+W,y,{align:'right'});y+=ls.length*4.3+2;doc.setDrawColor(210);doc.setLineWidth(.15);doc.line(X,y-4.3,X+W,y-4.3)}
 y+=8;page(20);doc.setFont(F,'bold');doc.setFontSize(15);T('Prüfprotokoll',X,y);y+=4;doc.setFillColor(247,181,0);doc.rect(X,y,W,1.2,'F');y+=7;doc.setFontSize(9);
 const lab={err:'FEHLER',warn:'HINWEIS',info:'INFO',ok:'OK'};const col={err:[193,18,28],warn:[154,90,0],info:[10,111,214],ok:[27,122,60]};
 for(const c of runChecks()){const ls=wrap(c.t+(c.src?' ('+c.src+')':''),W-22);page(ls.length*4.2+2);doc.setFont(F,'bold');doc.setTextColor(...col[c.s]);T(lab[c.s],X,y);doc.setTextColor(20);doc.setFont(F,'normal');T(ls,X+22,y);y+=ls.length*4.2+1.6}
 y+=6;page(30);doc.setFontSize(7.5);doc.setTextColor(80);const q=wrap('Grundlagen: StVO § 45; RSA 21 (FGSV 370, Ausgabe 2021, eingeführt mit ARS 24/2021) Teile A–C mit Regelplänen; Behörde für Inneres und Sport Hamburg, Anleitung Verkehrszeichenplan (11/2025). Die automatische Prüfung ersetzt keine fachkundige Prüfung (MVAS) und keine Anordnung der Straßenverkehrsbehörde. Arbeitsschutz nach ASR A5.2 ist nicht Gegenstand der RSA und dieser Prüfung.',W);T(q,X,y);doc.setTextColor(20);
}
