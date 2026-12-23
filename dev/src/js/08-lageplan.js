/* ---------- Lageplan im Hintergrund: Bild, PDF-Seite (PR.bg) und DXF-Zeichnung (PR.cad) ---------- */
let bgLayer=null,bgRot=null,bgImg=null,bgTok=0;
const loadImg=src=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src});
const BG_MAX=3000,PDF_MAX=5000,BG_CHARS=3.2e6; // Kantenlängen in Pixeln, Obergrenze für das gespeicherte Bild (localStorage fasst rund 5 Mio. Zeichen)
$('#f-bg').accept='image/png,image/jpeg,image/webp,application/pdf,.pdf,.dxf';

async function bgRebuild(){
 const tok=++bgTok;
 if(bgLayer){map.removeLayer(bgLayer);bgLayer=null}
 renderBgBox();drawCad();
 const b=PR.bg;if(!b)return;
 if(!bgImg||bgImg._src!==b.src){const im=await loadImg(b.src);im._src=b.src;if(tok!==bgTok)return;bgImg=im}
 const a=(b.rot||0)*D2R,w=bgImg.naturalWidth,h=bgImg.naturalHeight;
 const W=Math.abs(w*Math.cos(a))+Math.abs(h*Math.sin(a)),H=Math.abs(w*Math.sin(a))+Math.abs(h*Math.cos(a));
 const cv=document.createElement('canvas');cv.width=Math.ceil(W);cv.height=Math.ceil(H);const cx=cv.getContext('2d');cx.translate(W/2,H/2);cx.rotate(a);cx.drawImage(bgImg,-w/2,-h/2);
 bgRot={url:cv.toDataURL('image/png'),W,H};
 bgLayer=L.imageOverlay(bgRot.url,bgBounds(),{opacity:b.op??.85,pane:'bgPane',interactive:false}).addTo(map);
}
function bgBounds(){const b=PR.bg;const hw=bgRot.W*b.mpp/2,hh=bgRot.H*b.mpp/2;return L.latLngBounds([toLL([-hw,-hh],b.c),toLL([hw,hh],b.c)])}

/* ----- Import: verteilt nach Dateiart ----- */
const dateiArt=f=>{const n=(f.name||'').toLowerCase();return /\.dwg$/.test(n)?'dwg':/\.dxf$/.test(n)?'dxf':/\.pdf$/.test(n)||f.type==='application/pdf'?'pdf':'bild'};
class ImportFehler extends Error{}
async function importBg(file){
 const art=dateiArt(file);
 try{
  if(art==='dwg')throw new ImportFehler('DWG-Dateien können nicht gelesen werden. Bitte im CAD-Programm als DXF speichern.');
  if(art==='pdf')await importPdf(file);else if(art==='dxf')await importDxf(file);else await importBild(file);
 }catch(e){
  if(!(e instanceof ImportFehler))console.warn('Import',e);
  toast(e instanceof ImportFehler?e.message:{pdf:'PDF konnte nicht gelesen werden',dxf:'DXF konnte nicht gelesen werden',bild:'Bild konnte nicht gelesen werden'}[art]);
 }
}
async function importBild(file){
 const url=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file)});
 let img=await loadImg(url),src=url;
 if(Math.max(img.naturalWidth,img.naturalHeight)>BG_MAX){const k=BG_MAX/Math.max(img.naturalWidth,img.naturalHeight);const cv=document.createElement('canvas');cv.width=Math.round(img.naturalWidth*k);cv.height=Math.round(img.naturalHeight*k);cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);src=cv.toDataURL('image/jpeg',.88);img=await loadImg(src)}
 await setBg({src,name:file.name,mpp:120/img.naturalWidth});
 toast('Bild eingefügt (vorläufig 120 m breit). Jetzt mit „Kalibrieren“ den Maßstab setzen.');
}
async function setBg(b){
 snap();const c=map.getCenter();
 PR.bg=Object.assign({rot:0,c:[c.lat,c.lng],op:.85,edit:true},b);
 await bgRebuild();refresh();
}

/* ----- PDF ----- */
let pdfP=null;
function loadPdfLib(){
 if(!pdfP){const u=p=>new URL(p,document.baseURI).href;pdfP=import(u(LIB.pdf)).then(m=>{m.GlobalWorkerOptions.workerSrc=u(LIB.pdfworker);return m});pdfP.catch(()=>{pdfP=null})}
 return pdfP;
}
const PT=25.4/72; // PDF-Punkt in mm
async function pdfMassstab(page){ // häufigste Angabe „1:250“ auf der Seite
 try{const t=(await page.getTextContent()).items.map(i=>i.str).join(' '),n=new Map();for(const m of t.matchAll(/(?:^|[^\d.,:])1\s*:\s*(\d{1,2}[. ]\d{3}|\d{2,5})(?![\d.,:]*\d)/g)){const v=+m[1].replace(/\D/g,'');if(v>=50&&v<=10000)n.set(v,(n.get(v)||0)+1)}return [...n].sort((a,b)=>b[1]-a[1])[0]?.[0]||0}catch(_){return 0}
}
async function pdfCanvas(page,px){
 const v1=page.getViewport({scale:1}),v=page.getViewport({scale:px/Math.max(v1.width,v1.height)});
 const cv=document.createElement('canvas');cv.width=Math.round(v.width);cv.height=Math.round(v.height);
 await page.render({canvasContext:cv.getContext('2d'),viewport:v,background:'#fff'}).promise;
 return cv;
}
async function importPdf(file){
 toast('PDF wird gelesen …');
 let lib;try{lib=await loadPdfLib()}catch(e){throw new ImportFehler('PDF-Bibliothek nicht geladen – Internetverbindung prüfen')}
 const task=lib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false});
 try{
  let doc;try{doc=await task.promise}catch(e){throw e&&e.name==='PasswordException'?new ImportFehler('Das PDF ist mit einem Kennwort geschützt. Bitte ohne Kennwort speichern.'):e}
  const p=modal(`<h2>PDF-Lageplan importieren</h2><div class="frm"><div class="row2"><label>Seite (von ${doc.numPages})<input type="number" id="pi-nr" min="1" max="${doc.numPages}" value="1" ${doc.numPages<2?'disabled':''}></label><label>Maßstab 1:<input type="number" id="pi-m" min="1" step="1" placeholder="unbekannt"></label></div><p class="small" id="pi-info"></p><canvas id="pi-v" style="max-width:100%;max-height:45vh;border:1px solid #999;align-self:center"></canvas><p class="small">Mit Maßstab erscheint der Plan sofort in richtiger Größe. Das stimmt nur, wenn das PDF nicht verkleinert gedruckt wurde. Ohne Angabe kalibrierst du danach mit zwei Punkten.</p></div>`,[['Importieren','ok','y'],['Abbrechen',null,'']]);
  let tok=0,seite=null;
  const zeige=async()=>{
   const t=++tok,nr=Math.max(1,Math.min(doc.numPages,Math.round(+$('#pi-nr').value)||1)),pg=await doc.getPage(nr);if(t!==tok)return;
   seite=pg;const v=pg.getViewport({scale:1}),m=await pdfMassstab(pg);if(t!==tok||!$('#pi-m'))return;
   $('#pi-m').value=m||'';$('#pi-info').textContent=`Blattgröße ${nf(v.width*PT*(pg.userUnit||1),0)} × ${nf(v.height*PT*(pg.userUnit||1),0)} mm.`+(m?` Auf dem Plan steht 1:${m}, bitte prüfen.`:'');
   const cv=await pdfCanvas(pg,700),z=$('#pi-v');if(t!==tok||!z)return;z.width=cv.width;z.height=cv.height;z.getContext('2d').drawImage(cv,0,0);
  };
  $('#pi-nr').onchange=()=>zeige().catch(()=>toast('Seite konnte nicht angezeigt werden'));
  let geladen=zeige();geladen.catch(()=>{});
  if(await p!=='ok')return;
  const nr=Math.max(1,Math.min(doc.numPages,Math.round(+$('#pi-nr').value)||1)),m=+$('#pi-m').value||0;tok++;
  await geladen.catch(()=>{});
  if(!seite||seite.pageNumber!==nr)seite=await doc.getPage(nr);
  toast('PDF-Seite wird gezeichnet …');
  let px=PDF_MAX,cv,src;
  for(;;px*=.8){cv=await pdfCanvas(seite,px);src=cv.toDataURL('image/png');if(src.length>BG_CHARS)src=cv.toDataURL('image/jpeg',.85);if(src.length<=BG_CHARS||px<1500)break}
  const mm=seite.getViewport({scale:1}).width*PT*(seite.userUnit||1),breite=m>0?mm*m/1000:120;
  await setBg({src,name:file.name,mpp:breite/cv.width,fix:m>0});
  toast(m>0?`Plan im Maßstab 1:${m} eingefügt (${nf(breite,1)} m breit). Mit „Einpassen“ an die Karte legen.`:'Plan eingefügt (vorläufig 120 m breit). Jetzt mit „Kalibrieren“ den Maßstab setzen.');
 }finally{task.destroy()}
}

/* ----- Koordinatensysteme (UTM/ETRS89 und Gauß-Krüger) ----- */
const ELL={grs:[6378137,1/298.257222101],bessel:[6377397.155,1/299.1528128]};
const CRS={
 utm32:{n:'UTM 32N (ETRS89)',lon0:9,k:.9996,fe:500000,e:'grs'},utm33:{n:'UTM 33N (ETRS89)',lon0:15,k:.9996,fe:500000,e:'grs'},
 gk2:{n:'Gauß-Krüger Zone 2',lon0:6,k:1,fe:2500000,e:'bessel'},gk3:{n:'Gauß-Krüger Zone 3',lon0:9,k:1,fe:3500000,e:'bessel'},gk4:{n:'Gauß-Krüger Zone 4',lon0:12,k:1,fe:4500000,e:'bessel'},gk5:{n:'Gauß-Krüger Zone 5',lon0:15,k:1,fe:5500000,e:'bessel'}
};
function crsLL(id,x,y){ // Umkehrung der transversalen Mercatorabbildung (Krüger-Reihe), Genauigkeit im Millimeterbereich
 const c=CRS[id],[a,f]=ELL[c.e],n=f/(2-f),n2=n*n,n3=n2*n,n4=n3*n,A=a/(1+n)*(1+n2/4+n4/64);
 if(c.e==='grs'&&x>1e6)x-=Math.floor(x/1e6)*1e6; // vorangestellte Zonennummer
 const xi=y/(c.k*A),et=(x-c.fe)/(c.k*A),b=[n/2-2*n2/3+37*n3/96-n4/360,n2/48+n3/15-437*n4/1440,17*n3/480-37*n4/840,4397*n4/161280];
 let xp=xi,ep=et;b.forEach((v,i)=>{const j=2*(i+1);xp-=v*Math.sin(j*xi)*Math.cosh(j*et);ep-=v*Math.cos(j*xi)*Math.sinh(j*et)});
 const chi=Math.asin(Math.sin(xp)/Math.cosh(ep)),d=[2*n-2*n2/3-2*n3+116*n4/45,7*n2/3-8*n3/5-227*n4/45,56*n3/15-136*n4/35,4279*n4/630];
 let la=chi;d.forEach((v,i)=>{la+=v*Math.sin(2*(i+1)*chi)});
 const lo=c.lon0*D2R+Math.atan2(Math.sinh(ep),Math.cos(xp));
 return c.e==='grs'?[la/D2R,lo/D2R]:dhdnWgs(la,lo);
}
function dhdnWgs(la,lo){ // DHDN (Potsdam) nach WGS84, bundesweite Parameter EPSG:1777, auf etwa 1 bis 3 m genau
 const [a,f]=ELL.bessel,e2=f*(2-f),N=a/Math.sqrt(1-e2*Math.sin(la)**2),X=N*Math.cos(la)*Math.cos(lo),Y=N*Math.cos(la)*Math.sin(lo),Z=N*(1-e2)*Math.sin(la);
 const s=D2R/3600,rx=.202*s,ry=.045*s,rz=-2.455*s,m=1+6.7e-6,x=598.1+m*(X-rz*Y+ry*Z),y=73.7+m*(rz*X+Y-rx*Z),z=418.2+m*(-ry*X+rx*Y+Z);
 const [A,F]=ELL.grs,E2=F*(2-F),p=Math.hypot(x,y);let t=Math.atan2(z,p*(1-E2));for(let i=0;i<5;i++)t=Math.atan2(z+E2*A/Math.sqrt(1-E2*Math.sin(t)**2)*Math.sin(t),p);
 return [t/D2R,Math.atan2(y,x)/D2R];
}
function crsErkennen(x,y,nahe){ // Koordinaten in Metern; null, wenn sie zu keinem System passen
 if(!(y>5.2e6&&y<6.15e6))return null;
 const z=Math.floor(x/1e6);
 if(z>=2&&z<=5&&Math.abs(x-z*1e6-5e5)<2.5e5)return 'gk'+z;
 if(z===32||z===33)return 'utm'+z;
 if(!(x>1.5e5&&x<9.5e5))return null;
 const ok=['utm32','utm33'].map(k=>[k,crsLL(k,x,y)]).filter(([,q])=>q[1]>5.5&&q[1]<15.5&&q[0]>47&&q[0]<55.5);
 return ok.length?ok.sort((a,b)=>dist(a[1],nahe)-dist(b[1],nahe))[0][0]:null;
}

/* ----- DXF lesen ----- */
const DXF_PUNKTE=300000,DXF_ART=new Set(['LINE','LWPOLYLINE','POLYLINE','VERTEX','SEQEND','ARC','CIRCLE','ELLIPSE','SPLINE','INSERT','TEXT','MTEXT','ATTRIB','DIMENSION','SOLID','3DFACE']);
const DXF_OCS=new Set(['LWPOLYLINE','POLYLINE','ARC','CIRCLE','INSERT','TEXT','ATTRIB','SOLID']); // Koordinaten stehen im Objektsystem und sind bei Blickrichtung -Z gespiegelt
function dxfText(buf){
 const kopf=new TextDecoder('windows-1252').decode(buf.slice(0,65536));
 if(kopf.startsWith('AutoCAD Binary DXF'))throw new ImportFehler('Binäres DXF wird nicht unterstützt. Bitte als ASCII-DXF speichern.');
 if(/^AC10\d\d/.test(kopf))throw new ImportFehler('Das ist eine DWG-Datei. Bitte im CAD-Programm als DXF speichern.');
 const v=/\$ACADVER\s+1\s+AC(\d+)/.exec(kopf),cp=/\$DWGCODEPAGE\s+3\s+ANSI_(\d+)/i.exec(kopf);
 if(v&&+v[1]<1021){try{return new TextDecoder('windows-'+(cp?cp[1]:1252)).decode(buf)}catch(_){return new TextDecoder('windows-1252').decode(buf)}}
 return new TextDecoder().decode(buf);
}
/* Bereinigt die Datei vor dem Lesen: dxf-parser bricht Polylinien an unbekannten Codes ab (91 seit AutoCAD 2010),
   hängt bei fehlendem SEQEND und kennt weder Blockattribute noch gespiegelte Objektsysteme bei Kreisen. */
function dxfBereinigen(txt){
 const z=txt.split(/\r\n|\r|\n/),out=[],fehlt=new Map();
 let sek='',tab='',poly=false,i=0;
 if(z.length<4||!z.slice(0,400).some(s=>s.trim()==='SECTION'))throw new ImportFehler('Die Datei ist keine lesbare DXF-Datei.');
 const p=(c,v)=>out.push(String(c),v);
 while(i+1<z.length){
  let art=z[i+1].trim();if(z[i].trim()!=='0'){i+=2;continue}
  const g=[];let j=i+2;for(;j+1<z.length;j+=2){const c=parseInt(z[j]);if(c===0)break;g.push([c,z[j+1]])}
  i=j;
  if(art==='EOF')break;
  if(art==='SECTION'){sek=(g[0]&&g[0][1]||'').trim();if(['TABLES','BLOCKS','ENTITIES'].includes(sek)){p(0,'SECTION');p(2,sek)}
   else if(sek==='HEADER'){const k=g.findIndex(x=>x[0]===9&&x[1].trim()==='$INSUNITS');p(0,'SECTION');p(2,'HEADER');if(k>=0&&g[k+1]){p(9,'$INSUNITS');p(70,g[k+1][1])}}
   continue}
  if(poly&&art!=='VERTEX'&&art!=='SEQEND'){p(0,'SEQEND');poly=false}
  if(art==='ENDSEC'){if(['HEADER','TABLES','BLOCKS','ENTITIES'].includes(sek))p(0,'ENDSEC');sek='';continue}
  if(sek==='TABLES'){
   if(art==='TABLE')tab=(g.find(x=>x[0]===2)||[])[1]?.trim();
   if(tab==='LAYER'){p(0,art);for(const [c,v] of g)if([2,62,70].includes(c)&&!(art==='TABLE'&&c===62))p(c,c===2?v.trim():v)}
   continue}
  if(sek!=='BLOCKS'&&sek!=='ENTITIES')continue;
  if(art==='BLOCK'||art==='ENDBLK'){p(0,art);if(art==='BLOCK'){let n=0;for(const [c,v] of g)if([2,10,20,30].includes(c)&&!(c===2&&n++))p(c,v)}continue}
  if(!DXF_ART.has(art)){if(art!=='ATTDEF'&&art!=='VIEWPORT'&&art!=='POINT')fehlt.set(art,(fehlt.get(art)||0)+1);continue}
  if((art==='VERTEX'||art==='SEQEND')&&!poly)continue;
  let e=g;const em=e.findIndex(x=>x[0]===101);if(em>=0)e=e.slice(0,em); // eingebettete Objekte seit AutoCAD 2018
  const spiegel=DXF_OCS.has(art)&&e.some(x=>x[0]===230&&parseFloat(x[1])<0);
  if(art==='ATTRIB'){if(e.some(x=>x[0]===70&&(parseInt(x[1])&1)))continue;e=e.filter(x=>![2,70,73].includes(x[0])).map(x=>x[0]===74?[73,x[1]]:x);art='TEXT'}
  if(art==='LWPOLYLINE'){const n=e.filter(x=>x[0]===10).length;if(!n)continue;const v=[10,20,40,41,42];p(0,art);p(90,String(n));for(const x of e)if(![90,...v].includes(x[0])&&x[0]<100)p(...x);if(spiegel)p(6,'OCS-');for(const x of e)if(v.includes(x[0]))p(...x);p(39,'0');continue}
  p(0,art);if(art==='POLYLINE')poly=true;if(art==='SEQEND')poly=false;
  for(const x of e)if(x[0]<100&&x[0]!==6)p(...x);
  if(spiegel)p(6,'OCS-');
 }
 if(poly)p(0,'SEQEND');
 if(sek)p(0,'ENDSEC');
 p(0,'EOF');out.push('');
 return {txt:out.join('\n'),fehlt};
}
const dxfStr=s=>String(s??'').replace(/\\U\+([0-9a-f]{4})/gi,(_,h)=>String.fromCharCode(parseInt(h,16))).replace(/%%(\d{3})/g,(_,n)=>String.fromCharCode(+n)).replace(/%%([cdpuok%])/gi,(_,c)=>({c:'Ø',d:'°',p:'±','%':'%'}[c.toLowerCase()]||''));
const dxfMtext=s=>dxfStr(String(s??'').replace(/\\\\/g,'\u0001').replace(/\\P/g,'\n').replace(/\\S([^;^#/]*)[\^#/]([^;]*);/g,'$1/$2').replace(/\\[ACcFfHhTtQqWp][^;\\]*;/g,'').replace(/\\~/g,' ').replace(/\\[LlOoKkN]/g,'').replace(/\\([{}])/g,'$1').replace(/[{}]/g,'').replace(/\u0001/g,'\\')).trim();
const mMul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
const mPt=(m,x,y)=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
function spline(e,tolN){ // B-Spline (de Boor); ohne Kontrollpunkte die Stützpunkte
 const P=e.controlPoints||[],k=e.degreeOfSplineCurve||3,U=e.knotValues||[];
 if(P.length<2||U.length<P.length+k+1)return (e.fitPoints||P).map(q=>[q.x,q.y]);
 const a=U[k],b=U[P.length],N=Math.min(400,Math.max(2,(P.length-k)*tolN)),r=[];
 for(let i=0;i<=N;i++){const t=i===N?b:a+(b-a)*i/N;let s=k;while(s<P.length-1&&t>=U[s+1])s++;
  const d=[];for(let j=0;j<=k;j++){const q=P[j+s-k];d.push([q.x,q.y])}
  for(let q=1;q<=k;q++)for(let j=k;j>=q;j--){const u0=U[j+s-k],w=U[j+1+s-q]-u0,al=w?(t-u0)/w:0;d[j]=[(1-al)*d[j-1][0]+al*d[j][0],(1-al)*d[j-1][1]+al*d[j][1]]}
  r.push(d[k])}
 return r;
}
/* Löst Blöcke auf und wandelt alles in Linienzüge und Texte je Layer. tol = zulässige Abweichung bei Bögen in Zeichnungseinheiten */
function dxfFlach(dxf,tol){
 const lay=new Map(),blk=new Map(Object.entries(dxf.blocks||{}));let n=0,voll=false;
 const ende=(a,b)=>{const v=2*Math.PI;return a+((((b??v)-a)%v+v)%v||v)};
 const L_=k=>{if(!lay.has(k))lay.set(k,{l:[],t:[]});return lay.get(k)};
 const lin=(k,m,pts,zu)=>{if(voll)return;const q=pts.filter(p=>Number.isFinite(p[0])&&Number.isFinite(p[1])).map(p=>mPt(m,p[0],p[1]));if(q.length<2)return;if(zu)q.push(q[0]);L_(k).l.push(q);if((n+=q.length)>DXF_PUNKTE)voll=true};
 const bogen=(cx,cy,ax,ay,bx,by,t0,t1,r,sk)=>{const sw=t1-t0,st=tol>0&&r*sk>tol?2*Math.acos(1-tol/(r*sk)):Math.PI/6,N=Math.min(720,Math.max(2,Math.ceil(Math.abs(sw)/Math.min(st,Math.PI/6))));const o=[];for(let i=0;i<=N;i++){const t=t0+sw*i/N;o.push([cx+ax*Math.cos(t)+bx*Math.sin(t),cy+ay*Math.cos(t)+by*Math.sin(t)])}return o};
 const poly=(e,sk)=>{const v=e.vertices||[],o=[];const N=e.shape?v.length:v.length-1;for(let i=0;i<v.length;i++){const a=v[i];o.push([a.x,a.y]);const b=v[(i+1)%v.length];if(i<N&&a.bulge&&b){const s=4*Math.atan(a.bulge),dx=b.x-a.x,dy=b.y-a.y,h=(1/a.bulge-a.bulge)/4,cx=(a.x+b.x)/2-dy*h,cy=(a.y+b.y)/2+dx*h,r=Math.hypot(a.x-cx,a.y-cy),t=Math.atan2(a.y-cy,a.x-cx);o.push(...bogen(cx,cy,r,0,0,r,t,t+s,r,sk).slice(1,-1))}}return o};
 const text=(k,m,q,h,rot,s,ha,va)=>{if(voll||!q||!s||!(h>0))return;const p=mPt(m,q.x,q.y),c=Math.cos(rot),d=Math.sin(rot),ux=m[0]*c+m[2]*d,uy=m[1]*c+m[3]*d,sk=Math.sqrt(Math.abs(m[0]*m[3]-m[1]*m[2]));if(!Number.isFinite(p[0]+p[1]))return;L_(k).t.push([p[0],p[1],h*sk,Math.atan2(uy,ux)/D2R,s.slice(0,300),ha,va]);n++};
 const geh=(ents,M,erbe,tief)=>{for(const e of ents||[]){
  if(voll)return;if(e.visible===false||e.inPaperSpace)continue;
  const k=!e.layer||(e.layer==='0'&&erbe)?erbe||'0':e.layer,m=e.lineType==='OCS-'?mMul(M,[-1,0,0,1,0,0]):M,sk=Math.sqrt(Math.abs(m[0]*m[3]-m[1]*m[2]))||1;
  switch(e.type){
   case 'LINE':case 'LWPOLYLINE':lin(k,m,poly(e,sk),e.shape);break;
   case 'POLYLINE':if(!e.isPolyfaceMesh&&!e.is3dPolygonMesh){e.vertices=e.vertices.filter(v=>!v.splineControlPoint);lin(k,m,poly(e,sk),e.shape)}break;
   case 'ARC':if(e.center){const a=e.startAngle||0;const b=ende(a,e.endAngle);lin(k,m,bogen(e.center.x,e.center.y,e.radius,0,0,e.radius,a,b,e.radius,sk))}break;
   case 'CIRCLE':if(e.center)lin(k,m,bogen(e.center.x,e.center.y,e.radius,0,0,e.radius,0,2*Math.PI,e.radius,sk));break;
   case 'ELLIPSE':if(e.center&&e.majorAxisEndPoint){const x=e.majorAxisEndPoint.x,y=e.majorAxisEndPoint.y,r=e.axisRatio||1,a=e.startAngle||0;const b=ende(a,e.endAngle);lin(k,m,bogen(e.center.x,e.center.y,x,y,-y*r,x*r,a,b,Math.hypot(x,y),sk))}break;
   case 'SPLINE':lin(k,m,spline(e,8),false);break;
   case 'SOLID':case '3DFACE':{const v=(e.points||e.vertices||[]).filter(Boolean).map(q=>[q.x,q.y]);lin(k,m,e.type==='SOLID'&&v.length>3?[v[0],v[1],v[3],v[2]]:v,true);break}
   case 'TEXT':{const h=e.halign||0,v=e.valign||0,al=(h||v)&&h!==3&&h!==5&&e.endPoint;text(k,m,al?e.endPoint:e.startPoint,e.textHeight,(e.rotation||0)*D2R,dxfStr(e.text),al?(h===4?1:h):0,al?(h===4||v===2?1:v===3?2:0):0);break}
   case 'MTEXT':{const a=(e.attachmentPoint||1)-1,d=e.directionVector;text(k,m,e.position,e.height,d?Math.atan2(d.y,d.x):(e.rotation||0)*D2R,dxfMtext(e.text),a%3,2-Math.floor(a/3));break}
   case 'DIMENSION':{const b=blk.get(e.block);if(b&&tief<8)geh(b.entities,M,k,tief+1);break}
   case 'INSERT':{const b=blk.get(e.name);if(!b||!b.entities||tief>=8||!e.position)break;const r=(e.rotation||0)*D2R,c=Math.cos(r),s=Math.sin(r),bp=b.position||{x:0,y:0};
    const nc=Math.max(1,e.columnCount||1),nr=Math.max(1,e.rowCount||1);for(let i=0;i<nc&&!voll;i++)for(let j=0;j<nr&&!voll;j++)geh(b.entities,mMul(mMul(mMul(m,[c,s,-s,c,e.position.x,e.position.y]),[1,0,0,1,i*(e.columnSpacing||0),j*(e.rowSpacing||0)]),mMul([e.xScale||1,0,0,e.yScale||1,0,0],[1,0,0,1,-bp.x,-bp.y])),k,tief+1);break}
  }}};
 geh(dxf.entities,[1,0,0,1,0,0],'',0);
 return {lay,voll};
}
const EINHEIT={1:.0254,2:.3048,4:.001,5:.01,6:1,14:.1};
function dxfZuCad(txt,name,nahe){
 const {txt:rein,fehlt}=dxfBereinigen(txt);
 const dxf=new window.DxfParser().parseSync(rein);
 let {lay}=dxfFlach(dxf,0);
 const xs=[],ys=[];for(const g of lay.values()){for(const p of g.l)for(const q of p){xs.push(q[0]);ys.push(q[1])}for(const t of g.t){xs.push(t[0]);ys.push(t[1])}}
 if(!xs.length)throw new ImportFehler('In der DXF-Datei wurden keine Linien gefunden.');
 xs.sort((a,b)=>a-b);ys.sort((a,b)=>a-b);const qu=(v,p)=>v[Math.round((v.length-1)*p)],mx=qu(xs,.5),my=qu(ys,.5),ext=Math.max(qu(xs,.98)-qu(xs,.02),qu(ys,.98)-qu(ys,.02))||1;
 // Einheit: Angabe in der Datei, sofern Lage oder Größe dazu passen
 const ein=EINHEIT[+(dxf.header&&dxf.header.$INSUNITS)],kand=[...new Set([ein,1,.001,.01].filter(Boolean))];
 let u=0,crs=null;for(const k of kand){crs=crsErkennen(mx*k,my*k,nahe);if(crs){u=k;break}}
 if(!u)u=kand.find(k=>ext*k>=10&&ext*k<=20000)||ein||1;
 const tol=.02/u,q=Math.max(ext/5e5,.001/u),grenze=Math.max(ext*5,5000/u);
 const r=dxfFlach(dxf,tol),tab=new Map(Object.entries(dxf.tables&&dxf.tables.layer&&dxf.tables.layer.layers||{})),layer=[];let weg=0;
 const fern=(x,y)=>Math.abs(x-mx)>grenze||Math.abs(y-my)>grenze;
 for(const [k,g] of r.lay){
  const l=[],t=[];
  for(const p of g.l){if(p.some(v=>fern(v[0],v[1]))){weg++;continue}let px=Math.round((p[0][0]-mx)/q),py=Math.round((p[0][1]-my)/q);const o=[px,py];for(let i=1;i<p.length;i++){const x=Math.round((p[i][0]-mx)/q),y=Math.round((p[i][1]-my)/q);if(x===px&&y===py)continue;o.push(x-px,y-py);px=x;py=y}if(o.length>2)l.push(o)}
  for(const v of g.t){if(fern(v[0],v[1])){weg++;continue}t.push([Math.round((v[0]-mx)/q),Math.round((v[1]-my)/q),+(v[2]/q).toFixed(1),+v[3].toFixed(2),v[4],v[5],v[6]])}
  if(!l.length&&!t.length)continue;
  const d=tab.get(k)||{},c=Number.isInteger(d.color)&&d.colorIndex!==7?'#'+(d.color&0xffffff).toString(16).padStart(6,'0'):'#000000';
  layer.push({n:k,c,on:!(d.frozen||d.visible===false),l,t});
 }
 if(!layer.length)throw new ImportFehler('In der DXF-Datei wurden keine Linien gefunden.');
 layer.sort((a,b)=>a.n.localeCompare(b.n,'de',{numeric:true}));
 return {cad:{v:1,name,u,q,ox:mx,oy:my,crs,c:[nahe[0],nahe[1]],rot:0,op:1,farbe:false,txt:true,edit:!crs,layer},fehlt,weg,voll:r.voll};
}
async function importDxf(file){
 if(file.size>150e6)throw new ImportFehler('Die DXF-Datei ist zu groß (über 150 MB). Bitte im CAD-Programm auf den Baubereich zuschneiden.');
 toast('DXF wird gelesen …');
 if(!window.DxfParser){try{await loadJs(LIB.dxf)}catch(e){throw new ImportFehler('DXF-Bibliothek nicht geladen – Internetverbindung prüfen')}}
 await new Promise(r=>setTimeout(r,30)); // Meldung anzeigen, bevor das Lesen den Browser beschäftigt
 const c=map.getCenter(),r=dxfZuCad(dxfText(await file.arrayBuffer()),file.name,[c.lat,c.lng]);
 snap();PR.cad=r.cad;await bgRebuild();refresh();
 const b=cadBounds();if(b)map.fitBounds(b,{maxZoom:20});
 const h=r.fehlt.get('HATCH')||0,s=[...r.fehlt].reduce((a,[k,v])=>k==='HATCH'?a:a+v,0),hin=[];
 if(r.voll)hin.push('Die Zeichnung ist sehr groß und wurde nur teilweise übernommen. Bitte auf den Baubereich zuschneiden.');
 if(h)hin.push(`${h} Schraffur${h>1?'en':''} nicht übernommen (Umrisse bleiben, wenn sie als Linie gezeichnet sind).`);
 if(s)hin.push(`${s} weitere Objekte nicht unterstützt: ${[...r.fehlt.keys()].filter(k=>k!=='HATCH').slice(0,5).join(', ')}.`);
 if(r.weg)hin.push(`${r.weg} Objekt${r.weg>1?'e':''} weit außerhalb des Plans weggelassen.`);
 if(r.cad.crs&&r.cad.crs[0]==='g')hin.push('Gauß-Krüger wird auf etwa 1 bis 3 m genau umgerechnet. Lage mit der Karte vergleichen.');
 if(!r.cad.crs)hin.push('Keine Landeskoordinaten erkannt: Der Plan liegt in der Kartenmitte. Mit „Einpassen“ an die Karte legen.');
 toast(r.cad.crs?`Lageplan über ${CRS[r.cad.crs].n} an der richtigen Stelle eingefügt.`:'Lageplan eingefügt.');
 cadHinweise=hin;cadHinweisFuer=PR.cad.name;renderBgBox();
}

/* ----- DXF zeichnen: gemeinsame Zeichenroutine für Karte und Druck ----- */
let cadLayer=null,cadHdl=null,cadGeoC=null,cadHinweise=[],cadHinweisFuer='';
const merc=q=>[(q[1]+180)/360,.5-Math.log(Math.tan(Math.PI/4+q[0]*D2R/2))/(2*Math.PI)],mercLL=p=>[Math.atan(Math.sinh(Math.PI*(1-2*p[1])))/D2R,p[0]*360-180];
function cadPos(cad){ // Zeichnungspunkt (gespeicherte Ganzzahlen) nach [Breite, Länge]
 if(cad.crs)return (x,y)=>crsLL(cad.crs,(cad.ox+x*cad.q)*cad.u,(cad.oy+y*cad.q)*cad.u);
 const f=cad.q*cad.u,a=(cad.rot||0)*D2R,c=Math.cos(a)*f,s=Math.sin(a)*f;return (x,y)=>toLL([x*c+y*s,-x*s+y*c],cad.c);
}
function cadGeo(){ // Linien in Mercator-Koordinaten, zwischengespeichert bis sich Plan oder Lage ändern
 const cad=PR.cad;if(!cad)return null;
 const key=[cad.crs,cad.u,cad.rot,cad.c].join();
 if(cadGeoC&&cadGeoC.l===cad.layer&&cadGeoC.key===key)return cadGeoC;
 const pos=cadPos(cad),box=[1,1,0,0];
 const layer=cad.layer.map(g=>({g,l:g.l.map(p=>{const o=new Float64Array(p.length),b=[1,1,0,0];let x=0,y=0;for(let i=0;i<p.length;i+=2){x+=p[i];y+=p[i+1];const m=merc(pos(x,y));o[i]=m[0];o[i+1]=m[1];b[0]=Math.min(b[0],m[0]);b[1]=Math.min(b[1],m[1]);b[2]=Math.max(b[2],m[0]);b[3]=Math.max(b[3],m[1])}return {o,b}}),
  t:g.t.map(t=>{const a=t[3]*D2R,m=merc(pos(t[0],t[1])),e=merc(pos(t[0]+Math.cos(a)*1000,t[1]+Math.sin(a)*1000));return {m,d:[(e[0]-m[0])/1000,(e[1]-m[1])/1000],h:t[2],z:String(t[4]).split('\n'),ha:t[5],va:t[6]}})}));
 for(const g of layer){for(const p of g.l){box[0]=Math.min(box[0],p.b[0]);box[1]=Math.min(box[1],p.b[1]);box[2]=Math.max(box[2],p.b[2]);box[3]=Math.max(box[3],p.b[3])}for(const t of g.t){box[0]=Math.min(box[0],t.m[0]);box[1]=Math.min(box[1],t.m[1]);box[2]=Math.max(box[2],t.m[0]);box[3]=Math.max(box[3],t.m[1])}}
 return cadGeoC={l:cad.layer,key,layer,box};
}
function cadBounds(){const g=cadGeo();return g?L.latLngBounds([mercLL([g.box[0],g.box[3]]),mercLL([g.box[2],g.box[1]])]):null}
function cadMalen(ctx,W,H,toPx,lw,minText){
 const cad=PR.cad,geo=cadGeo();if(!geo)return;
 // toPx ist in Mercator-Koordinaten linear, deshalb genügen drei Punkte statt eines Aufrufs je Zeichnungspunkt
 const m0=[(geo.box[0]+geo.box[2])/2,(geo.box[1]+geo.box[3])/2],dm=1e-5,p0=toPx(mercLL(m0)),p1=toPx(mercLL([m0[0]+dm,m0[1]])),p2=toPx(mercLL([m0[0],m0[1]+dm]));
 const a=(p1[0]-p0[0])/dm,b=(p1[1]-p0[1])/dm,c=(p2[0]-p0[0])/dm,d=(p2[1]-p0[1])/dm;
 const X=(x,y)=>p0[0]+a*(x-m0[0])+c*(y-m0[1]),Y=(x,y)=>p0[1]+b*(x-m0[0])+d*(y-m0[1]);
 const drin=q=>{const xs=[X(q[0],q[1]),X(q[2],q[1]),X(q[0],q[3]),X(q[2],q[3])],ys=[Y(q[0],q[1]),Y(q[2],q[1]),Y(q[0],q[3]),Y(q[2],q[3])];return Math.max(...xs)>=0&&Math.min(...xs)<=W&&Math.max(...ys)>=0&&Math.min(...ys)<=H};
 ctx.save();ctx.globalAlpha=cad.op??1;ctx.lineWidth=lw;ctx.lineJoin=ctx.lineCap='round';ctx.setLineDash([]);
 for(const {g,l,t} of geo.layer){
  if(!g.on)continue;
  ctx.strokeStyle=ctx.fillStyle=cad.farbe?g.c:'#4a4a4a';ctx.beginPath();
  for(const p of l){if(!drin(p.b))continue;const o=p.o,n=o.length;let x=X(o[0],o[1]),y=Y(o[0],o[1]);ctx.moveTo(x,y);for(let i=2;i<n;i+=2){const u=X(o[i],o[i+1]),v=Y(o[i],o[i+1]);if(i<n-2&&Math.abs(u-x)<.4&&Math.abs(v-y)<.4)continue;ctx.lineTo(x=u,y=v)}}
  ctx.stroke();
  if(cad.txt===false)continue;
  for(const s of t){const ux=a*s.d[0]+c*s.d[1],uy=b*s.d[0]+d*s.d[1],h=s.h*Math.hypot(ux,uy);if(h<minText)continue;const x=X(...s.m),y=Y(...s.m);if(x<-W||x>2*W||y<-H||y>2*H)continue;
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(uy,ux));ctx.font=`${h/.716}px Arial, Helvetica, sans-serif`;ctx.textAlign=['left','center','right'][s.ha]||'left';ctx.textBaseline='alphabetic';
   const zh=h*5/3,hoch=h+(s.z.length-1)*zh,y0=s.va===2?h:s.va===1?h-hoch/2:h-hoch;s.z.forEach((z,i)=>ctx.fillText(z,0,y0+i*zh));ctx.restore()}
 }
 ctx.restore();
}
/* Druck: vom PDF-Export nach dem Hintergrundbild aufzurufen. toPx([Breite, Länge]) liefert Pixel, k = Pixel je mm */
function printCad(ctx,toPx,k){if(PR.cad)cadMalen(ctx,ctx.canvas.width,ctx.canvas.height,toPx,.18*k,.7*k)}
const CadLayer=L.Layer.extend({
 onAdd(m){const c=this._c=L.DomUtil.create('canvas','leaflet-layer leaflet-zoom-animated');c.style.cssText='position:absolute;left:0;top:0;pointer-events:none';m.getPane('bgPane').appendChild(c);this.draw()},
 onRemove(){this._c.remove();this._c=null},
 getEvents(){const e={moveend:this.draw,resize:this.draw,zoom:()=>this._tr(this._map.getCenter(),this._map.getZoom())};if(this._map._zoomAnimated)e.zoomanim=x=>this._tr(x.center,x.zoom);return e},
 _tr(ce,z){if(!this._nw)return;const m=this._map,vh=m.getSize().divideBy(2),q=m.project(this._nw,z).subtract(m.project(ce,z).subtract(vh)); // Lage der Ecke im Fenster bei neuem Ausschnitt
  L.DomUtil.setTransform(this._c,q.subtract(m._getMapPanePos()),m.getZoomScale(z,this._z))},
 draw(){const m=this._map,c=this._c;if(!m||!c)return;const s=m.getSize(),r=Math.min(2,window.devicePixelRatio||1),pad=s.multiplyBy(.15).round(),W=s.x+2*pad.x,H=s.y+2*pad.y,tl=m.containerPointToLayerPoint(L.point(-pad.x,-pad.y));
  this._z=m.getZoom();this._nw=m.layerPointToLatLng(tl);
  c.width=W*r;c.height=H*r;c.style.width=W+'px';c.style.height=H+'px';L.DomUtil.setTransform(c,tl,1);
  const o=m.getPixelOrigin(),z=this._z;cadMalen(c.getContext('2d'),c.width,c.height,q=>{const p=m.project(L.latLng(q[0],q[1]),z);return [(p.x-o.x-tl.x)*r,(p.y-o.y-tl.y)*r]},1.1*r,4*r)}
});
function drawCad(){
 if(cadHdl){map.removeLayer(cadHdl);cadHdl=null}
 if(!PR.cad){if(cadLayer){map.removeLayer(cadLayer);cadLayer=null}cadGeoC=null;return}
 if(cadLayer)cadLayer.draw();else cadLayer=new CadLayer().addTo(map);
 const cad=PR.cad;if(cad.crs||!cad.edit)return;
 let raf=0;cadHdl=L.marker(cad.c,{draggable:true,icon:hdlIcon('mv'),title:'Lageplan (DXF) verschieben',zIndexOffset:2000}).addTo(map);
 cadHdl.on('dragstart',()=>snap());cadHdl.on('drag',e=>{const q=e.target.getLatLng();cad.c=[q.lat,q.lng];cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>cadLayer&&cadLayer.draw())});cadHdl.on('dragend',()=>{drawCad();autosave()});
}
function cadCrs(id){ // Lagebezug wechseln; beim Lösen vom Koordinatensystem bleibt der Plan an seinem Platz
 const cad=PR.cad,p=cadPos(cad),c=p(0,0),n=p(0,1000);
 if(id){const q=crsLL(id,cad.ox*cad.u,cad.oy*cad.u);if(!(q[0]>47&&q[0]<55.5&&q[1]>5.5&&q[1]<15.5)){toast('Die Koordinaten der Zeichnung passen nicht zu '+CRS[id].n+'.');return false}cad.crs=id;cad.rot=0;cad.edit=false}
 else{cad.crs=null;cad.c=c;cad.rot=+bearing(c,n).toFixed(3);if(cad.rot>180)cad.rot=+(cad.rot-360).toFixed(3);cad.edit=true}
 return true;
}

/* ----- Einpassen: zwei Punkte im Plan auf zwei Punkte der Karte legen ----- */
const FITH=['1/4: Punkt im Lageplan klicken (z. B. eine Hausecke).','2/4: Denselben Punkt auf der Karte klicken.','3/4: Zweiten, möglichst weit entfernten Punkt im Lageplan klicken.','4/4: Diesen zweiten Punkt auf der Karte klicken.'];
let fitPts=[];
function startFit(ziel){TDEF.fit={min:4,n:4,get hint(){return FITH[Math.min(3,fitPts.length)]}};fitPts=[];setTool({id:'fit',ziel})}
map.on('click',e=>{ // läuft vor dem allgemeinen Klick der Werkzeuge, der nur noch die Punkte anzeigt
 if(tool.id!=='fit')return;
 if(!draft.length)fitPts=[];
 fitPts.push(snapLL(e));$('#hint-t').textContent=FITH[Math.min(3,fitPts.length)];
 if(fitPts.length<4)return;
 const [a,a2,b,b2]=fitPts,ziel=tool.ziel;setTool('select');einpassen(ziel,a,a2,b,b2);
});
function einpassen(ziel,a,a2,b,b2){
 const o=ziel==='cad'?PR.cad:PR.bg;if(!o||(ziel==='cad'&&o.crs))return;
 const p=q=>xy(q,o.c),v=sub(p(b),p(a)),w=sub(p(b2),p(a2));if(vlen(v)<.5||vlen(w)<.5){toast('Die beiden Punkte liegen zu dicht beieinander.');return}
 const fest=ziel==='cad'||o.fix,f=vlen(w)/vlen(v),s=fest?1:f,t=Math.atan2(w[1],w[0])-Math.atan2(v[1],v[0]),c=Math.cos(t)*s,d=Math.sin(t)*s;
 const mv=mul(add(p(a),p(b)),.5),mw=mul(add(p(a2),p(b2)),.5);
 snap();const neu=toLL(add(mw,[-(c*mv[0]-d*mv[1]),-(d*mv[0]+c*mv[1])]),o.c);
 let r=(o.rot||0)-t/D2R;r=((r+180)%360+360)%360-180;o.rot=+r.toFixed(3);o.c=neu;if(!fest)o.mpp*=s;
 bgRebuild().then(refresh);
 toast(fest?`Plan eingepasst. Die Strecke weicht um ${nf(Math.abs(f-1)*100,1)} % von der Karte ab.`+(Math.abs(f-1)>.03?' Bitte Maßstab bzw. Einheit prüfen.':''):'Plan eingepasst, Maßstab aus der Karte übernommen.');
}

/* ----- Bedienfeld ----- */
function renderBgBox(){
 const b=PR.bg,cad=PR.cad,el=$('#bgbox');let h='';
 if(b)h+=`${b.name?`<b class="small">${esc(b.name)}</b>`:''}<label>Deckkraft<input type="range" id="bg-op" min="0.2" max="1" step="0.05" value="${b.op??.85}"></label><div class="row2"><label>Drehung (°)<input type="number" id="bg-rot" step="0.5" value="${b.rot||0}"></label><label>Maßstab (cm/Pixel)<input type="number" id="bg-mpp" step="0.01" value="${(b.mpp*100).toFixed(2)}"></label></div><label class="ck"><input type="checkbox" id="bg-edit" ${b.edit?'checked':''}> Lage mit Griff verschieben</label><div class="btns" style="margin:0"><button class="btn" id="bg-cal">Kalibrieren</button><button class="btn" id="bg-fit">Einpassen</button><button class="btn r" id="bg-del">Entfernen</button></div>`;
 if(cad){
  const hin=cadHinweisFuer===cad.name?cadHinweise:[],opt=(l,w)=>l.map(([v,n])=>`<option value="${v}" ${String(v)===String(w)?'selected':''}>${esc(n)}</option>`).join('');
  h+=`<b class="small"${b?' style="margin-top:10px"':''}>${esc(cad.name||'DXF-Lageplan')}</b>${hin.map(t=>`<p class="small" style="margin:0">${esc(t)}</p>`).join('')}<label>Deckkraft<input type="range" id="cad-op" min="0.2" max="1" step="0.05" value="${cad.op??1}"></label><div class="row2"><label>Lagebezug<select id="cad-crs">${opt([['','frei (von Hand)'],...Object.entries(CRS).map(([k,c])=>[k,c.n])],cad.crs||'')}</select></label><label>Zeichnungseinheit<select id="cad-u">${opt([[1,'Meter'],[.01,'Zentimeter'],[.001,'Millimeter'],...(![1,.01,.001].includes(cad.u)?[[cad.u,'aus Datei']]:[])],cad.u)}</select></label></div>`
  +(cad.crs?'':`<div class="row2"><label>Drehung (°)<input type="number" id="cad-rot" step="0.5" value="${cad.rot||0}"></label><label class="ck"><input type="checkbox" id="cad-edit" ${cad.edit?'checked':''}> Mit Griff verschieben</label></div>`)
  +`<label class="ck"><input type="checkbox" id="cad-farbe" ${cad.farbe?'checked':''}> Layerfarben statt Grau</label><label class="ck"><input type="checkbox" id="cad-txt" ${cad.txt===false?'':'checked'}> Beschriftungen anzeigen</label><details id="cad-lay"${cadLayOffen?' open':''}><summary class="small">Layer (${cad.layer.filter(l=>l.on).length} von ${cad.layer.length} sichtbar)</summary><div class="btns" style="margin:4px 0"><button class="btn" id="cad-an">Alle</button><button class="btn" id="cad-aus">Keine</button></div><div style="max-height:220px;overflow:auto">${cad.layer.map((l,i)=>`<label class="ck"><input type="checkbox" data-i="${i}" ${l.on?'checked':''}> <span style="overflow-wrap:anywhere">${esc(l.n)}</span></label>`).join('')}</div></details><div class="btns" style="margin:0">${cad.crs?'':'<button class="btn" id="cad-fit">Einpassen</button>'}<button class="btn" id="cad-zeig">Zum Plan</button><button class="btn r" id="cad-del">Entfernen</button></div>`;
 }
 h+=`<div class="btns" style="margin:${b||cad?'8px 0 0':'0'}"><button class="btn${b||cad?'':' k'}" id="bg-imp">${b||cad?'Anderen Lageplan importieren':'Bild, PDF oder DXF importieren'}</button></div>`;
 el.innerHTML=h;$('#bg-imp').onclick=()=>$('#f-bg').click();
 if(b){
  $('#bg-op').oninput=e=>{b.op=+e.target.value;bgLayer&&bgLayer.setOpacity(b.op);autosave()};
  $('#bg-rot').onchange=e=>{snap();b.rot=+e.target.value||0;bgRebuild().then(refresh)};
  $('#bg-mpp').onchange=e=>{const v=+e.target.value;if(v>0){snap();b.mpp=v/100;bgRebuild().then(refresh)}};
  $('#bg-edit').onchange=e=>{b.edit=e.target.checked;renderHandles();autosave()};
  $('#bg-cal').onclick=()=>setTool({id:'calib',n:2});
  $('#bg-fit').onclick=()=>startFit('bg');
  $('#bg-del').onclick=()=>{snap();PR.bg=null;bgRebuild();refresh()};
 }
 if(cad){
  const neu=()=>{renderBgBox();drawCad();autosave()},ck=(id,f)=>{$(id).onchange=e=>{snap();cad[f]=e.target.checked;neu()}};
  $('#cad-op').oninput=e=>{cad.op=+e.target.value;cadLayer&&cadLayer.draw();autosave()};
  $('#cad-crs').onchange=e=>{const v=e.target.value;snap();if(cadCrs(v||null)&&v)map.fitBounds(cadBounds(),{maxZoom:20});neu()};
  $('#cad-u').onchange=e=>{snap();if(cad.crs)cadCrs(null);cad.u=+e.target.value;neu()};
  if(!cad.crs){$('#cad-rot').onchange=e=>{snap();cad.rot=+e.target.value||0;neu()};$('#cad-fit').onclick=()=>startFit('cad');ck('#cad-edit','edit')}
  ck('#cad-farbe','farbe');ck('#cad-txt','txt');
  $('#cad-lay').ontoggle=e=>{cadLayOffen=e.target.open};
  const alle=v=>()=>{snap();cad.layer.forEach(l=>l.on=v);neu()};$('#cad-an').onclick=alle(true);$('#cad-aus').onclick=alle(false);
  $('#cad-lay').querySelectorAll('[data-i]').forEach(i=>i.onchange=()=>{snap();cad.layer[+i.dataset.i].on=i.checked;$('#cad-lay summary').textContent=`Layer (${cad.layer.filter(l=>l.on).length} von ${cad.layer.length} sichtbar)`;drawCad();autosave()});
  $('#cad-zeig').onclick=()=>map.fitBounds(cadBounds(),{maxZoom:20});
  $('#cad-del').onclick=()=>{snap();PR.cad=null;bgRebuild();refresh()};
 }
}
let cadLayOffen=false;
