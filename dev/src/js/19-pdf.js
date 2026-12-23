/* ---------- Druckrahmen & PDF ---------- */
const PAPER={a3:{W:420,H:297,leg:100},a4:{W:297,H:210,leg:82}};
function planBox(){const p=PAPER[PR.print.paper]||PAPER.a3;return {x:10,y:10,w:p.W-20-p.leg-6,h:p.H-20}}
function corePts(){const all=[];const core=PR.objects.filter(o=>o.type!=='road'&&o.type!=='text');(core.length?core:PR.objects).forEach(o=>{if(o.pts)all.push(...o.pts);if(o.ll)all.push(o.ll)});return all}
function frameCenter(){if(PR.print.c)return PR.print.c;const p=corePts();if(p.length){const c=L.latLngBounds(p).getCenter();return [c.lat,c.lng]}const c=map.getCenter();return [c.lat,c.lng]}
function frameMissesPlan(){const p=corePts();if(!p.length)return false;if(!PR.print.c)return true;const f=frameCorners(),b=L.latLngBounds([f.nw,f.se]);return !p.some(q=>b.contains(q))}
function frameCorners(){const b=planBox(),s=+PR.print.scale||250,c=frameCenter();const hw=b.w*s/2000,hh=b.h*s/2000;return {nw:toLL([-hw,hh],c),se:toLL([hw,-hh],c),hw,hh}}
function renderFrame(){frameLayer.clearLayers();if(!PR.print.frame)return;const f=frameCorners();L.rectangle([f.nw,f.se],{color:'#141414',weight:2,dashArray:'8 6',fill:false,interactive:false}).addTo(frameLayer);const m=L.marker(frameCenter(),{draggable:true,icon:hdlIcon('mv'),title:'Druckrahmen verschieben',zIndexOffset:2500}).addTo(frameLayer);m.on('drag',e=>{const q=e.target.getLatLng();PR.print.c=[q.lat,q.lng];const g=frameCorners();frameLayer.eachLayer(l=>l.setBounds&&l.setBounds([g.nw,g.se]))});m.on('dragend',()=>autosave())}
function updateExportInfo(){const f=frameCorners();$('#x-info').textContent=`Planausschnitt ${nf(f.hw*2,0)} × ${nf(f.hh*2,0)} m im Maßstab 1:${PR.print.scale} auf ${PR.print.paper.toUpperCase()} quer.`}
function fitFrameToObjects(){const all=corePts();if(!all.length){toast('Keine Objekte im Plan');return}const b=L.latLngBounds(all);const c=b.getCenter();PR.print.c=[c.lat,c.lng];const ext=[dist([b.getSouth(),b.getWest()],[b.getSouth(),b.getEast()]),dist([b.getSouth(),b.getWest()],[b.getNorth(),b.getWest()])];const pb=planBox();const need=Math.max(ext[0]*1000/pb.w,ext[1]*1000/pb.h)*1.1;const sc=[200,250,500,1000,2000].find(s=>s>=need)||2000;PR.print.scale=sc;if(!$('#x-scale').querySelector(`option[value="${sc}"]`))$('#x-scale').insertAdjacentHTML('beforeend',`<option value="${sc}">1:${sc}</option>`);$('#x-scale').value=sc;PR.print.frame=true;$('#x-frame').checked=true;renderFrame();updateExportInfo();map.fitBounds(L.latLngBounds([frameCorners().nw,frameCorners().se]).pad(.1));autosave()}
const pdfs=s=>String(s??'').replace(/≥/g,'>=').replace(/≤/g,'<=').replace(/→/g,'->').replace(/[–—]/g,'-').replace(/[„“”]/g,'"').replace(/[‘’]/g,"'").replace(/…/g,'...').replace(/•/g,'-').replace(/€/g,'EUR').replace(/[\u2009\u202f\u00ad]/g,'').replace(/[^\x00-\xFF]/g,'?');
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
  await new Promise((res,rej)=>{const t=setTimeout(()=>rej(new Error('Zeitüberschreitung Vektorkarte')),45000);m.once('idle',()=>{clearTimeout(t);res()})});
  const cv=m.getCanvas(),r=cv.width/cw;const a=m.project([f.nw[1],f.nw[0]]),e=m.project([f.se[1],f.se[0]]);
  ctx.drawImage(cv,a.x*r,a.y*r,(e.x-a.x)*r,(e.y-a.y)*r,0,0,Wp,Hp);
 }finally{try{m&&m.remove()}catch(_){}div.remove()}
}
async function drawBackground(ctx,Wp,Hp,f,k){
 let note='';
 const pr=(q,z)=>map.project(L.latLng(q[0],q[1]),z);
 try{
  const b=BASE[PR.base],w=wmsSpec();let done=false;
  if(b&&b.vec&&!vecFail){try{await drawVec(ctx,Wp,Hp,f,b,k);done=true}catch(e){ctx.fillStyle='#fff';ctx.fillRect(0,0,Wp,Hp)}}
  if(!done&&w){done=true;const n=await drawWms(ctx,Wp,Hp,f,w);if(!n)note='Kartenhintergrund nicht übernommen (Der Kartendienst lässt den Zugriff nicht zu oder ist nicht erreichbar).'}
  if(!done){const tt=tileTemplate();if(tt){const mpp=(f.hw*2)/Wp;const lat=frameCenter()[0];let z=Math.ceil(Math.log2(2*Math.PI*R*Math.cos(lat*D2R)/(256*mpp)));z=Math.max(1,Math.min(tt.nz,z));const a=pr(f.nw,z),b=pr(f.se,z);const sx=Wp/(b.x-a.x),sy=Hp/(b.y-a.y);const tx0=Math.floor(a.x/256),tx1=Math.floor(b.x/256),ty0=Math.floor(a.y/256),ty1=Math.floor(b.y/256);const jobs=[];if((tx1-tx0+1)*(ty1-ty0+1)<=160){for(let x=tx0;x<=tx1;x++)for(let y=ty0;y<=ty1;y++){const u=tt.u.replace('{z}',z).replace('{x}',x).replace('{y}',y).replace('{s}','a');jobs.push(loadCors(u).then(img=>{if(!img)return false;ctx.drawImage(img,(x*256-a.x)*sx,(y*256-a.y)*sy,256*sx+.6,256*sy+.6);return true}))}}const got=await Promise.all(jobs);if(!got.some(Boolean))note='Kartenhintergrund nicht übernommen (Kacheln gesperrt oder offline).'}}
  ctx.getImageData(0,0,1,1);
 }catch(e){ctx.clearRect(0,0,Wp,Hp);ctx.fillStyle='#fff';ctx.fillRect(0,0,Wp,Hp);note='Kartenhintergrund nicht übernommen (Zugriff gesperrt).'}
 return note;
}
function loadCors(u,ms=9000){return new Promise(res=>{const i=new Image();i.crossOrigin='anonymous';const t=setTimeout(()=>res(null),ms);i.onload=()=>{clearTimeout(t);res(i)};i.onerror=()=>{clearTimeout(t);res(null)};i.src=u})}
async function renderPlanCanvas(k){
 const b=planBox(),Wp=Math.round(b.w*k),Hp=Math.round(b.h*k);const cv=document.createElement('canvas');cv.width=Wp;cv.height=Hp;const ctx=cv.getContext('2d');
 ctx.fillStyle='#fff';ctx.fillRect(0,0,Wp,Hp);
 const f=frameCorners();const Z=22;const a=map.project(L.latLng(f.nw[0],f.nw[1]),Z),bb=map.project(L.latLng(f.se[0],f.se[1]),Z);const sx=Wp/(bb.x-a.x),sy=Hp/(bb.y-a.y);
 const toPx=q=>{const p=map.project(L.latLng(q[0],q[1]),Z);return [(p.x-a.x)*sx,(p.y-a.y)*sy]};
 const pxm=Wp/(f.hw*2);
 const note=await drawBackground(ctx,Wp,Hp,f,k);
 if(PR.bg&&bgRot){const im=await imgOf(bgRot.url);const bd=bgBounds();const p1=toPx([bd.getNorth(),bd.getWest()]),p2=toPx([bd.getSouth(),bd.getEast()]);ctx.globalAlpha=PR.bg.op??.85;ctx.drawImage(im,p1[0],p1[1],p2[0]-p1[0],p2[1]-p1[1]);ctx.globalAlpha=1}
 await drawObjectsCanvas(ctx,toPx,pxm,k);
 return {cv,note};
}
async function drawObjectsCanvas(ctx,toPx,pxm,k){
 const mm=v=>v*k;const sz=(m,minmm)=>Math.max(m*pxm,mm(minmm));
 const path=(pts,close)=>{ctx.beginPath();pts.forEach((q,i)=>{const [x,y]=toPx(q);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});if(close)ctx.closePath()};
 const hatch=(col,bg)=>{const c=document.createElement('canvas');const s=Math.max(8,Math.round(mm(1.6)));c.width=c.height=s;const x=c.getContext('2d');if(bg){x.fillStyle=bg;x.fillRect(0,0,s,s)}x.strokeStyle=col;x.lineWidth=Math.max(1,mm(.18));x.beginPath();x.moveTo(-1,s+1);x.lineTo(s+1,-1);x.stroke();return ctx.createPattern(c,'repeat')};
 const objs=PR.objects;const by=t=>objs.filter(o=>o.type===t);
 for(const o of by('road')){const st=ROADST[o.kind]||ROADST.fahrbahn;const rb=ribbon(o.pts,+o.w||3);if(!rb.length)continue;path(rb,true);ctx.fillStyle=st.fill;ctx.fill();ctx.strokeStyle=st.edge;ctx.lineWidth=mm(.25);ctx.stroke();if(o.kind==='fahrbahn'&&o.mid){path(o.pts);ctx.strokeStyle='#fff';ctx.lineWidth=sz(.12,.35);ctx.setLineDash([sz(3,2),sz(6,3)]);ctx.stroke();ctx.setLineDash([])}}
 for(const o of by('area')){path(o.pts,true);const kd=o.kind;if(kd==='arbeit'){ctx.fillStyle='rgba(247,181,0,.45)';ctx.fill();ctx.fillStyle=hatch('#141414');ctx.fill();ctx.strokeStyle='#141414'}else if(kd==='notweg'){ctx.fillStyle='rgba(86,194,123,.35)';ctx.fill();ctx.strokeStyle='#1b7a3c';ctx.setLineDash([mm(1.5),mm(1)])}else if(kd==='sperr'){ctx.fillStyle=hatch(RED,'rgba(193,18,28,.08)');ctx.fill();ctx.strokeStyle=RED;ctx.setLineDash([mm(2),mm(1.2)])}else{ctx.fillStyle='rgba(155,155,155,.35)';ctx.fill();ctx.fillStyle=hatch('#555');ctx.fill();ctx.strokeStyle='#555'}ctx.lineWidth=mm(.3);ctx.stroke();ctx.setLineDash([])}
 for(const o of by('mark')){path(o.pts);ctx.strokeStyle='#efb000';ctx.lineCap='butt';ctx.lineWidth=o.style==='halt'?sz(.5,1.2):sz(.15,.6);if(o.style==='leit')ctx.setLineDash([sz(3,2.5),sz(6,3.5)]);ctx.stroke();ctx.setLineDash([])}
 for(const o of by('schranke')){const gi=o.kind==='gitter';const w=gi?sz(.12,.9):sz(.2,1.3);path(o.pts);ctx.lineCap='butt';ctx.strokeStyle=RED;ctx.lineWidth=w;ctx.stroke();ctx.strokeStyle='#fff';ctx.setLineDash([sz(.5,1.4),sz(.5,1.4)]);ctx.stroke();ctx.setLineDash([]);if(gi){ctx.strokeStyle='#111';ctx.lineWidth=mm(.15);ctx.stroke()}const inf=schrInfo(o);for(const q of lampPos(o,inf.nl)){const [x,y]=toPx(q);ctx.beginPath();ctx.arc(x,y,mm(.55),0,7);ctx.fillStyle=o.lamps==='rot'?'#ff2a2a':'#ffc400';ctx.fill();ctx.lineWidth=mm(.12);ctx.strokeStyle='#111';ctx.stroke()}}
 for(const o of by('baken')){const s=stations(o.pts,o.max);s.pos.forEach((q,i)=>{const [x,y]=toPx(q);const a=s.dirs[i]*D2R;ctx.save();ctx.translate(x,y);ctx.rotate(a);if(isKegel(o)){const r=sz(.2,.8);ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(r*.9,r*.8);ctx.lineTo(-r*.9,r*.8);ctx.closePath();ctx.fillStyle='#ff6a1a';ctx.fill();ctx.strokeStyle='#8a0d14';ctx.lineWidth=mm(.12);ctx.stroke()}else{const l=sz(.6,1.9),w=sz(.2,.75);ctx.fillStyle='#fff';ctx.fillRect(-w/2,-l/2,w,l);ctx.fillStyle=RED;ctx.fillRect(-w/2,-l/2,w,l/3);ctx.fillRect(-w/2,l/6,w,l/3);if(o.kind==='605-40'){ctx.fillRect(-w/2,-l/6,w*.35,l/3)}ctx.strokeStyle='#111';ctx.lineWidth=mm(.12);ctx.strokeRect(-w/2,-l/2,w,l);if(lampOn(o,i,s.pos.length)){ctx.beginPath();ctx.arc(0,-l/2-mm(.35),mm(.4),0,7);ctx.fillStyle='#ffc400';ctx.fill();ctx.stroke()}}ctx.restore()})}
 const lbl=(t,x,y,szmm,col='#111',align='left')=>{ctx.font=`700 ${mm(szmm)}px Arial, Helvetica, sans-serif`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.lineWidth=mm(.6);ctx.strokeStyle='rgba(255,255,255,.95)';ctx.strokeText(t,x,y);ctx.fillStyle=col;ctx.fillText(t,x,y)};
 for(const o of by('dim')){const v=dist(o.pts[0],o.pts[1]);const st=dimStatus(o,v);const col={ok:'#1b7a3c',warn:'#9a5a00',err:RED,none:'#111'}[st.s];const [x1,y1]=toPx(o.pts[0]),[x2,y2]=toPx(o.pts[1]);ctx.strokeStyle=col;ctx.lineWidth=mm(.25);ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();const dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy)||1,nx=-dy/l*mm(1.2),ny=dx/l*mm(1.2);for(const [x,y] of [[x1,y1],[x2,y2]]){ctx.beginPath();ctx.moveTo(x-nx,y-ny);ctx.lineTo(x+nx,y+ny);ctx.stroke()}lbl(nf(v)+' m',(x1+x2)/2,(y1+y2)/2,2.4,col,'center')}
 const symW=mm(+PR.print.sym||8);
 for(const o of [...by('lsa'),...by('sign')]){const c=composite(o);const img=await imgOf(c.url);const w=symW,h=w*c.h/100,ay=h*c.base/c.h;const [x,y]=toPx(o.ll);ctx.save();ctx.translate(x,y);ctx.rotate((+o.rot||0)*D2R);ctx.drawImage(img,-w/2,-ay,w,h);ctx.restore();lbl(signNo(o),x+mm(1.4),y+mm(.2),2.2);if(o.dl)lbl(o.dl,x+mm(1.4),y+mm(2.9),1.9,'#333')}
 for(const o of by('text')){const [x,y]=toPx(o.ll);lbl(o.text||'',x,y,+o.size||3,'#111','center')}
}
async function exportPDF(){
 if(!window.jspdf){toast('PDF-Bibliothek nicht geladen – Internetverbindung prüfen');return}
 if(frameMissesPlan()){const had=!!PR.print.c;fitFrameToObjects();if(had)toast('Der Druckrahmen lag neben dem Plan und wurde um alle Objekte gelegt.')}
 const btn=$('#x-pdf');btn.disabled=true;btn.textContent='PDF wird erstellt …';
 try{
 const {jsPDF}=window.jspdf;const pap=PAPER[PR.print.paper]||PAPER.a3;const doc=new jsPDF({orientation:'landscape',unit:'mm',format:PR.print.paper});
 const T=(s,x,y,o)=>doc.text(Array.isArray(s)?s.map(pdfs):pdfs(s),x,y,o);const wrap=(s,w)=>doc.splitTextToSize(pdfs(s),w);
 const b=planBox();const k=7;
 const {cv,note}=await renderPlanCanvas(k);
 const usePng=PR.base==='none'||!!note;
 doc.addImage(usePng?cv.toDataURL('image/png'):cv.toDataURL('image/jpeg',.9),usePng?'PNG':'JPEG',b.x,b.y,b.w,b.h,undefined,'FAST');
 doc.setDrawColor(20);doc.setLineWidth(.4);doc.rect(b.x,b.y,b.w,b.h);
 // Nordpfeil
 const nx=b.x+b.w-12,ny=b.y+8;doc.setFillColor(255,255,255);doc.rect(nx-6,ny-5,12,17,'F');doc.setFillColor(20,20,20);doc.triangle(nx,ny-3,nx+3.5,ny+7,nx,ny+5,'F');doc.setDrawColor(20);doc.triangle(nx,ny-3,nx-3.5,ny+7,nx,ny+5,'S');doc.setFontSize(9);doc.setFont('helvetica','bold');T('N',nx,ny+11,{align:'center'});
 // Maßstabsleiste
 const sc=+PR.print.scale;const nice=[2,5,10,20,25,50,100,200,250,500].find(m=>m*1000/sc>=30)||500;const bl=nice*1000/sc;const sx=b.x+5,sy=b.y+b.h-9;doc.setFillColor(255,255,255);doc.rect(sx-3,sy-5,bl+30,11,'F');for(let i=0;i<4;i++){doc.setFillColor(i%2?255:20,i%2?255:20,i%2?255:20);doc.rect(sx+i*bl/4,sy,bl/4,1.8,'FD')}doc.setFontSize(7.5);doc.setFont('helvetica','normal');T('0',sx,sy-1.2,{align:'center'});T(nice+' m',sx+bl,sy-1.2,{align:'center'});doc.setFont('helvetica','bold');T('M 1:'+sc,sx+bl+4,sy+1.6);
 if(note){doc.setFontSize(7);doc.setFont('helvetica','normal');doc.setTextColor(150,20,20);T(note,b.x+2,b.y+b.h+4);doc.setTextColor(20)}
 // rechte Spalte
 const cx=b.x+b.w+6,cw=pap.leg;let y=b.y;
 doc.setFillColor(247,181,0);doc.rect(cx,y,cw,9,'F');doc.setFont('helvetica','bold');doc.setFontSize(11);T('Zeichenerklärung',cx+3,y+6.2);y+=13;
 const used=[];const seen=new Set();
 for(const o of PR.objects.filter(o=>o.type==='sign'||o.type==='lsa')){const n=Object.assign({},o,{st:'neu',zz:[]});const key=o.type+'|'+vzNo(o)+'|'+(o.text||'');if(!seen.has(key)){seen.add(key);used.push(n)}for(const z of (o.zz||[])){const zz=Object.assign({type:'sign'},z);const kk='zz|'+vzNo(zz)+(z.text||'');if(!seen.has(kk)){seen.add(kk);used.push(zz)}}}
 const titleH=PR.print.paper==='a3'?124:104;const legBottom=b.y+b.h-titleH-4;
 doc.setFontSize(PR.print.paper==='a3'?8:7.2);doc.setFont('helvetica','normal');
 for(const o of used){if(y>legBottom-6){T('… weitere Zeichen siehe Stückliste',cx,y+3);y+=6;break}const r=await rasterSign(o,96);const iw=6,ih=Math.min(7,iw*r.ar);doc.addImage(r.url,'PNG',cx,y,iw,ih);const lines=wrap((o.type==='lsa'?'':'Z ')+signNo(o)+' '+signName(o),cw-10);T(lines,cx+8,y+3);y+=Math.max(ih,lines.length*3.3)+1.8}
 const dev=[];const has=(t,f)=>PR.objects.some(o=>o.type===t&&(!f||f(o)));
 [...new Set(PR.objects.filter(o=>o.type==='baken').map(o=>o.kind))].forEach(kd=>dev.push([kd.startsWith('610')?'kegel':kd==='605-40'?'bake2':'bake','Z '+kd+' '+(BAKNAMES[kd]||'')]));[...new Set(PR.objects.filter(o=>o.type==='schranke').map(o=>schrNo(o)+'|'+o.kind+'|'+(o.h||250)+'|'+o.elem))].forEach(k=>{const [no,kd,h,el]=k.split('|');dev.push([kd==='gitter'?'gitt':'schr','Z '+no+' Absperrschranke '+h+' × '+Math.round(el*1000)+' mm'+(kd==='gitter'?' (Gitter mit Tastleiste)':'')])});if(PR.objects.some(o=>o.type==='sign'&&o.st==='bestand'))dev.push(['best','Bestandszeichen, bleibt (grau)']);if(PR.objects.some(o=>o.type==='sign'&&o.st==='abdecken'))dev.push(['abd','Bestandszeichen, wird abgedeckt']);if(has('area',o=>o.kind==='arbeit'))dev.push(['arb','Arbeitsbereich']);if(has('area',o=>o.kind==='notweg'))dev.push(['not','Notweg']);if(has('area',o=>o.kind==='sperr'))dev.push(['sperr','Gesperrter Bereich']);if(has('area',o=>o.kind==='be'))dev.push(['be','Baustelleneinrichtung']);if(has('mark',o=>o.style==='voll'))dev.push(['mv','Fahrstreifenbegrenzung gelb Z 295']);if(has('mark',o=>o.style==='leit'))dev.push(['ml','Leitlinie gelb Z 340']);if(has('mark',o=>o.style==='halt'))dev.push(['mh','Haltlinie Z 294']);if(has('dim'))dev.push(['dim','Maßangabe in m (Restbreite, Länge)']);if(has('baken',o=>o.lamps&&o.lamps!=='keine'&&!isKegel(o))||has('schranke',o=>o.lamps==='gelb'))dev.push(['wlg','Warnleuchte gelb (Dauerlicht)']);if(has('schranke',o=>o.lamps==='rot'))dev.push(['wlr','Warnleuchte rot (Dauerlicht)']);if(has('text',o=>/^0 m$/.test(o.text||'')))dev.push(['ref','Bezugspunkt der Entfernungsangaben (Beginn der Einengung)']);
 for(const [kd,l] of dev){if(y>legBottom-4)break;const ix=cx,iy=y+1;doc.setLineDashPattern([],0);
  if(kd==='bake'||kd==='bake2'){doc.setFillColor(255,255,255);doc.setDrawColor(20);doc.rect(ix+2,iy-.5,1.6,4.5,'FD');doc.setFillColor(193,18,28);doc.rect(ix+2,iy-.5,1.6,1.5,'F');doc.rect(ix+2,iy+2,1.6,1.5,'F');doc.setFillColor(255,196,0);doc.circle(ix+2.8,iy-1.3,.6,'F')}
  else if(kd==='kegel'){doc.setFillColor(255,106,26);doc.triangle(ix+3,iy-.5,ix+4.5,iy+3.5,ix+1.5,iy+3.5,'F')}
  else if(kd==='schr'||kd==='gitt'){doc.setFillColor(193,18,28);doc.rect(ix,iy+.8,6,kd==='schr'?1.6:1.1,'F');doc.setFillColor(255,255,255);doc.rect(ix+1.2,iy+.8,1.2,kd==='schr'?1.6:1.1,'F');doc.rect(ix+3.6,iy+.8,1.2,kd==='schr'?1.6:1.1,'F')}
  else if(kd==='arb'){doc.setFillColor(250,214,128);doc.setDrawColor(20);doc.rect(ix,iy,6,3.5,'FD')}else if(kd==='not'){doc.setFillColor(178,226,192);doc.setDrawColor(27,122,60);doc.rect(ix,iy,6,3.5,'FD')}else if(kd==='sperr'){doc.setFillColor(244,212,214);doc.setDrawColor(193,18,28);doc.rect(ix,iy,6,3.5,'FD')}else if(kd==='be'){doc.setFillColor(215,215,215);doc.setDrawColor(85);doc.rect(ix,iy,6,3.5,'FD')}
  else if(kd[0]==='m'){doc.setDrawColor(239,176,0);doc.setLineWidth(kd==='mh'?1.4:.7);if(kd==='ml')doc.setLineDashPattern([1.5,1.5],0);doc.line(ix,iy+1.8,ix+6,iy+1.8);doc.setLineDashPattern([],0);doc.setLineWidth(.2)}
  else if(kd==='best'){doc.setFillColor(200,200,200);doc.circle(ix+3,iy+1.8,1.8,'F')}else if(kd==='abd'){doc.setDrawColor(193,18,28);doc.setLineWidth(.6);doc.line(ix+1,iy,ix+5,iy+3.6);doc.line(ix+5,iy,ix+1,iy+3.6);doc.setLineWidth(.2)}
  else if(kd==='wlg'||kd==='wlr'){if(kd==='wlg')doc.setFillColor(255,196,0);else doc.setFillColor(255,42,42);doc.setDrawColor(20);doc.circle(ix+3,iy+1.8,1.1,'FD')}
  else if(kd==='ref'){doc.setFont('helvetica','bold');doc.setFontSize(7);T('0 m',ix+3,iy+2.8,{align:'center'});doc.setFont('helvetica','normal');doc.setFontSize(PR.print.paper==='a3'?8:7.2)}
  else if(kd==='dim'){doc.setDrawColor(20);doc.setLineWidth(.25);doc.line(ix,iy+1.8,ix+6,iy+1.8);doc.line(ix,iy+.8,ix,iy+2.8);doc.line(ix+6,iy+.8,ix+6,iy+2.8)}
  doc.setDrawColor(20);doc.setLineWidth(.2);T(l,cx+8,y+3);y+=5.6}
 // Plankopf
 const an=PR.antrag,ty=b.y+b.h-titleH,A3=PR.print.paper==='a3';doc.setDrawColor(20);doc.setLineWidth(.4);doc.rect(cx,ty,cw,titleH);doc.setFillColor(20,20,20);doc.rect(cx,ty,cw,10,'F');doc.setTextColor(255);doc.setFont('helvetica','bold');doc.setFontSize(12);T('Verkehrszeichenplan',cx+3,ty+6.8);doc.setFontSize(8);T(an.planno?'Plan-Nr. '+an.planno:'',cx+cw-3,ty+6.6,{align:'right'});doc.setTextColor(20);
 const rp_=an.rp?String(an.rp):'';const rpT=rp_&&RP[rp_.split(' / ')[0]]?'RSA 21 Regelplan '+rp_:(rp_?rp_:'RSA 21');
 const rows=[['Maßnahme',an.art||PR.name],['Ort',[[an.str,an.hnr].filter(Boolean).join(' '),an.ortsteil,an.ort].filter(Boolean).join(', ')],['Antragsteller',[an.firma,an.f_tel].filter(Boolean).join(', ')],['Verantwortlich',[an.v_name,an.v_tel].filter(Boolean).join(', ')+(an.v_mvas?' (MVAS '+deDate(an.v_mvas)+')':'')],['Zeitraum',(an.von||an.bis?deDate(an.von)+' bis '+deDate(an.bis):'')+(an.zeiten?', '+an.zeiten:'')],['Grundlage',rpT+(an.rp_mod?', angepasst an die Örtlichkeit':'')],['Bauphase',an.phase||''],['Maßstab','1:'+sc+' (Druck '+PR.print.paper.toUpperCase()+' quer)'],['Verfasser',an.verf||''],['Datum',deDate(an.datum||todayISO())]];
 const rh=A3?6.0:5.0;let yy=ty+14.5;doc.setFontSize(A3?8:7);for(const [kk,v] of rows){doc.setFont('helvetica','bold');T(kk,cx+3,yy);doc.setFont('helvetica','normal');const ls=wrap(v||'–',cw-29);T(ls[0]||'',cx+26,yy);yy+=rh;doc.setDrawColor(200);doc.setLineWidth(.2);doc.line(cx+2,yy-rh*.7,cx+cw-2,yy-rh*.7)}
 // Unterschrift Verfasser, Vermerk der Behörde
 yy+=A3?5:3.5;doc.setDrawColor(20);doc.setLineWidth(.25);doc.line(cx+3,yy,cx+cw/2-3,yy);doc.line(cx+cw/2+3,yy,cx+cw-3,yy);doc.setFontSize(6.5);T('Ort, Datum',cx+3,yy+3);T('Unterschrift Planverfasser',cx+cw/2+3,yy+3);
 yy+=A3?6:5;const bh=A3?24:19;doc.setLineWidth(.3);doc.rect(cx+3,yy,cw-6,bh);doc.setFont('helvetica','bold');doc.setFontSize(7);T('Vermerk der Straßenverkehrsbehörde',cx+5,yy+4);doc.setFont('helvetica','normal');doc.setFontSize(6.5);T('verkehrsrechtlich angeordnet gemäß § 45 StVO am / Az.:',cx+5,yy+8);T('Dienstsiegel / Unterschrift',cx+cw-5,yy+bh-2.5,{align:'right'});
 doc.setFontSize(6.2);doc.setFont('helvetica','normal');doc.setTextColor(60);const att=baseAttrText();const foot=wrap(`Darstellung nach Umklappregel (RSA 21 Teil A 1.5 Abs. 3): Unterkante = Aufstellort, sichtbar für den Verkehr aus Richtung der Unterkante. Entfernungsangaben ab Bezugspunkt 0 m. Verkehrszeichen: amtliche Abbildungen der BASt (VzKat), Nummern nach VzKat. ${att?'Kartengrundlage: '+att+'.':''}`,cw-6);T(foot,cx+3,ty+titleH-2.2-(foot.length-1)*2.5);doc.setTextColor(20);
 if($('#x-antrag').checked){doc.addPage('a4','p');pdfAntrag(doc,T,wrap)}
 if($('#x-bom').checked){doc.addPage('a4','p');pdfBom(doc,T,wrap)}
 const blob=doc.output('blob');await saveFile(blob,fileBase()+' - Verkehrszeichenplan.pdf');
 }catch(e){console.error(e);toast('PDF fehlgeschlagen: '+(e&&e.message||e))}
 finally{btn.disabled=false;btn.textContent='PDF erstellen'}
}
function pdfAntrag(doc,T,wrap){
 const an=PR.antrag;let y=20;const X=18,W=174;
 const page=need=>{if(y+need>282){doc.addPage('a4','p');y=20}};
 doc.setFont('helvetica','bold');doc.setFontSize(15);T('Antrag auf verkehrsrechtliche Anordnung',X,y);y+=6;doc.setFontSize(10);doc.setFont('helvetica','normal');T('zur Sicherung einer Arbeitsstelle an Straßen gemäß § 45 Abs. 6 StVO',X,y);y+=5;
 doc.setFillColor(247,181,0);doc.rect(X,y,W,1.2,'F');y+=7;
 if(an.beh){doc.setFontSize(9);T('An: '+an.beh,X,y);y+=7}
 const sec=t=>{y+=2;page(14);doc.setFont('helvetica','bold');doc.setFontSize(10.5);T(t,X,y);y+=1.5;doc.setDrawColor(20);doc.setLineWidth(.3);doc.line(X,y,X+W,y);y+=4.6;doc.setFontSize(9.2)};
 const kv=(k,v)=>{const ls=wrap(v||'–',W-55);page(ls.length*4.1+1);doc.setFont('helvetica','bold');T(k,X,y);doc.setFont('helvetica','normal');T(ls,X+55,y);y+=ls.length*4.1+1};
 const ck=(k,v)=>{page(5);doc.setDrawColor(20);doc.setLineWidth(.25);doc.rect(X,y-3,3.4,3.4);if(v){doc.setLineWidth(.5);doc.line(X+.6,y-1.4,X+1.5,y-.3);doc.line(X+1.5,y-.3,X+2.9,y-2.5)}doc.setFont('helvetica','normal');T(k,X+6,y);y+=4.7};
 sec('Antragsteller (ausführendes Unternehmen)');kv('Firma',an.firma);kv('Anschrift',an.f_adr);kv('Ansprechpartner/in',[an.f_ap,an.f_tel,an.f_mail].filter(Boolean).join(' · '));
 sec('Auftraggeber / Bauherr');kv('Name',an.bh);kv('Anschrift',an.bh_adr);
 sec('Verantwortlich für die Verkehrssicherung');kv('Name',an.v_name);kv('Telefon (jederzeit)',an.v_tel);kv('MVAS-Nachweis vom',deDate(an.v_mvas));kv('Vertreter/in',[an.vv_name,an.vv_tel].filter(Boolean).join(' · '));
 sec('Lage und Zeitraum');kv('Straße / Abschnitt',[an.str,an.hnr].filter(Boolean).join(' '));kv('Ortsteil / Gemeinde',[an.ortsteil,an.ort].filter(Boolean).join(', '));kv('Ortslage',an.ortslage);kv('Zeitraum',(an.von?deDate(an.von):'–')+' bis '+(an.bis?deDate(an.bis):'–'));kv('Arbeitszeiten',an.zeiten);ck('Arbeiten auch bei Dunkelheit / nachts',an.nacht);
 sec('Maßnahme');kv('Art der Arbeiten',an.art);kv('Anlass',an.grund==='a2'?'Straßenbauarbeiten (§ 45 Abs. 2 Satz 1 StVO)':'Arbeiten im Straßenraum (§ 45 Abs. 1 Satz 2 Nr. 1 StVO)');
 sec('Verkehrsführung');kv('Regelplan (RSA 21)',an.rp);ck('Regelplan mit Änderungen bzw. eigener Verkehrszeichenplan (Anlage)',an.rp_mod);ck('Lichtzeichenanlage (Signallage- und Signalzeitenplan als Anlage)',an.lza);ck('Umleitung erforderlich (Umleitungsplan als Anlage)',an.umleitung);ck('Haltverbot (Z 283 / Z 286) erforderlich',an.hv);ck('Geh- oder Radweg betroffen',an.geh);ck('ÖPNV / Haltestelle betroffen',an.oepnv);
 const dims=PR.objects.filter(o=>o.type==='dim'&&o.cat!=='frei');if(dims.length){page(8);doc.setFont('helvetica','bold');T('Verbleibende Breiten laut Plan:',X,y);y+=5;doc.setFont('helvetica','normal');for(const o of dims){page(5);T('- '+(DIMCATS.find(c=>c[0]===o.cat)||['',''])[1]+': '+nf(dist(o.pts[0],o.pts[1]))+' m',X+3,y);y+=4.6}}
 if(an.bem)kv('Bemerkungen',an.bem);
 sec('Anlagen');doc.setFont('helvetica','normal');T('Verkehrszeichenplan (Blatt 1)'+($('#x-bom').checked?', Stückliste und Prüfprotokoll':''),X,y);y+=7;
 page(36);doc.setFont('helvetica','normal');doc.setFontSize(9);const vers=wrap('Der Antragsteller versichert, die Arbeitsstelle nach der verkehrsrechtlichen Anordnung einzurichten, zu unterhalten und zu überwachen sowie die verantwortliche Person jederzeit erreichbar zu halten.',W);T(vers,X,y);y+=vers.length*4.2+13;
 doc.setDrawColor(20);doc.line(X,y,X+70,y);doc.line(X+100,y,X+W,y);doc.setFontSize(8);T('Ort, Datum',X,y+4);T('Unterschrift / Firmenstempel',X+100,y+4);y+=10;
 doc.setFont('helvetica','normal');doc.setFontSize(7);doc.setTextColor(90);const n=wrap('Vorlage aus dem Verkehrszeichenplaner RSA 21. Form und benötigte Unterlagen mit der zuständigen Straßenverkehrsbehörde abstimmen; in Hamburg erfolgt die Antragstellung über den Onlinedienst BauWeiser.',W);page(n.length*3+2);T(n,X,y);doc.setTextColor(20);
}
function pdfBom(doc,T,wrap){
 let y=20;const X=18,W=174;const page=n=>{if(y+n>282){doc.addPage('a4','p');y=20}};
 doc.setFont('helvetica','bold');doc.setFontSize(15);T('Stückliste',X,y);y+=4;doc.setFillColor(247,181,0);doc.rect(X,y,W,1.2,'F');y+=7;
 doc.setFontSize(9);doc.setFont('helvetica','bold');T('Position',X,y);T('Menge',X+W,y,{align:'right'});y+=1.5;doc.setLineWidth(.3);doc.line(X,y,X+W,y);y+=4.5;doc.setFont('helvetica','normal');
 for(const r of bom()){const ls=wrap(r.label,W-30);page(ls.length*4.3+2);T(ls,X,y);T((r.unit==='m'?nf(r.n,1):String(r.n))+' '+r.unit,X+W,y,{align:'right'});y+=ls.length*4.3+1.5;doc.setDrawColor(210);doc.line(X,y-2.6,X+W,y-2.6)}
 y+=8;page(20);doc.setFont('helvetica','bold');doc.setFontSize(15);T('Prüfprotokoll',X,y);y+=4;doc.setFillColor(247,181,0);doc.rect(X,y,W,1.2,'F');y+=7;doc.setFontSize(9);
 const lab={err:'FEHLER',warn:'HINWEIS',info:'INFO',ok:'OK'};const col={err:[193,18,28],warn:[154,90,0],info:[10,111,214],ok:[27,122,60]};
 for(const c of runChecks()){const ls=wrap(c.t+(c.src?' ('+c.src+')':''),W-22);page(ls.length*4.2+2);doc.setFont('helvetica','bold');doc.setTextColor(...col[c.s]);T(lab[c.s],X,y);doc.setTextColor(20);doc.setFont('helvetica','normal');T(ls,X+22,y);y+=ls.length*4.2+1.6}
 y+=6;page(30);doc.setFontSize(7.5);doc.setTextColor(80);const q=wrap('Grundlagen: StVO § 45; RSA 21 (FGSV 370, Ausgabe 2021, eingeführt mit ARS 24/2021) Teile A–C mit Regelplänen; Behörde für Inneres und Sport Hamburg, Anleitung Verkehrszeichenplan (11/2025). Die automatische Prüfung ersetzt keine fachkundige Prüfung (MVAS) und keine Anordnung der Straßenverkehrsbehörde. Arbeitsschutz nach ASR A5.2 ist nicht Gegenstand der RSA und dieser Prüfung.',W);T(q,X,y);doc.setTextColor(20);
}
