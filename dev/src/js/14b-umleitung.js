/* ---------- Umleitung: Strecke {type:'route',pts}, Zeichen entlang der Strecke, Umleitungsplan ----------
   Verlauf in Fahrtrichtung, beginnend auf der Zufahrt vor dem ersten Abbiegen, endend auf der ursprünglichen Straße.
   Zeichen nach StVO Anlage 3 Abschnitt 11: Z 457.1 Ankündigung mit Entfernung, Z 455.1 Fortsetzung, Z 457.2/455.2 Ende.
   Die Abstände (vor, ank, iv) sind einstellbare Vorgaben des Programms, keine Werte aus den RUB. */
const ROUTE_COL='#7a1fa2';
const ROUTE_ART=[['alle','Alle Fahrzeuge'],['lkw','Nur Lkw'],['rad','Nur Radverkehr']];
const ROUTE_DEF={nr:'U1',art:'alle',gegen:false,ank:200,vor:50,iv:300,off:5,ende:'457.2'};
const newRoute=pts=>{const n=PR.objects.filter(o=>o.type==='route').length+1;return Object.assign({type:'route',pts},ROUTE_DEF,{nr:'U'+n})};
const routeVal=(o,k)=>{const v=parseFloat(String(o[k]??'').replace(',','.'));return Number.isFinite(v)&&v>=0?v:ROUTE_DEF[k]};
const kmText=m=>m>=1000?nf(m/1000,1)+' km':nf(m,0)+' m';
const routeLabel=o=>'Umleitung '+(o.nr||'')+(o.art&&o.art!=='alle'?' ('+ROUTE_ART.find(a=>a[0]===o.art)[1]+')':'')+' · '+kmText(plen(o.pts));

/* Abbiegestellen: Richtungsänderung ab 40°. Stützpunkte im Abstand unter 25 m gelten als eine Kurve. */
function routeTurns(pts){
 const {p}=local(pts),c=cumLen(p),out=[];let cur=null;
 for(let i=1;i<p.length-1;i++){
  const a=unit(sub(p[i],p[i-1])),b=unit(sub(p[i+1],p[i]));
  const w=Math.atan2(a[0]*b[1]-a[1]*b[0],a[0]*b[0]+a[1]*b[1])/D2R; // links positiv
  if(Math.abs(w)<3)continue;
  if(cur&&c[i]-cur.s1<25){cur.w+=w;cur.s1=c[i]}else{cur={s:c[i],s1:c[i],w};out.push(cur)}
 }
 return out.filter(t=>Math.abs(t.w)>=40).map(t=>({s:t.s,s1:t.s1,dir:t.w>0?'links':'rechts'}));
}
/* Zeichen einer Fahrtrichtung als [{s,code,v,m}], m = Entfernungsangabe auf dem Zusatzzeichen */
function routePlan(pts,o){
 const len=plen(pts),turns=routeTurns(pts),out=[],ank=routeVal(o,'ank'),vor=routeVal(o,'vor'),iv=routeVal(o,'iv');
 const z=(s,code,v,m)=>out.push({s,code,v:v||'',m});
 if(turns.length){const t=turns[0].s,d=ank?Math.min(t,ank):t;if(d>=10)z(t-d,'457.1','',Math.max(10,Math.round(d/10)*10))}
 else z(0,'457.1');
 let prev=turns.length?turns[0].s:0;
 turns.forEach((t,i)=>{
  const li=t.dir==='links',frei=i?t.s-turns[i-1].s1:t.s;
  const davor=i?0:(out[0]?t.s-out[0].s:0); // Abstand der Umleitungsankündigung zum ersten Abbiegen
  if(vor&&frei>=vor+30&&(i||davor>=vor+50))z(t.s-vor,'455.1',li?'-10':'-20',vor);
  z(Math.max(t.s-Math.min(10,frei/2),0),'455.1',li?'-11':'-21');
  prev=t.s1;
  const next=i<turns.length-1?turns[i+1].s:len;
  if(iv){const n=Math.floor((next-prev)/iv);for(let j=1;j<=n;j++){const s=prev+(next-prev)*j/(n+1);z(s,'455.1','-30')}}
 });
 z(len,o.ende==='455.2'?'455.2':'457.2');
 return out.sort((a,b)=>a.s-b.s);
}
function routeSigns(o){
 const mk=(pts,rueck)=>{const {o:or,p}=local(pts),c=cumLen(p),off=routeVal(o,'off');
  return routePlan(pts,o).map(z=>{const [q,d]=along(p,c,z.s);
   return {id:uid(),grp:o.id,rid:o.id,rs:Math.round(z.s),rr:rueck?1:0,type:'sign',code:z.code,v:z.v,st:'neu',size:2,
    ll:toLL(add(q,mul([d[1],-d[0]],off)),or),rot:Math.round(brgXY(d))%360,...(z.m?{zz:[{code:'ZZ',v:'',no:'1004',text:z.m+' m'}]}:{})}})};
 return [...mk(o.pts,false),...(o.gegen?mk([...o.pts].reverse(),true):[])];
}
const routeSig=o=>JSON.stringify([o.pts.map(q=>[+q[0].toFixed(6),+q[1].toFixed(6)]),!!o.gegen,o.ende,...['ank','vor','iv','off'].map(k=>routeVal(o,k))]);
const signsOfRoute=o=>PR.objects.filter(x=>x.type==='sign'&&x.rid===o.id);
/* Setzt die Zeichen neu. Von Hand verschobene Zeichen dieser Umleitung werden dabei ersetzt. */
function setRouteSigns(o){
 PR.objects=PR.objects.filter(x=>x.rid!==o.id);o.grp=o.id;const s=routeSigns(o);PR.objects.push(...s);o.zsig=routeSig(o);return s.length;
}

/* Richtungspfeile gleichmäßig auf der Strecke: [[Punkt, Richtung in Grad]] */
function routeArrows(pts,each){
 const {o,p}=local(pts),c=cumLen(p),len=c.at(-1);if(!(len>1))return [];
 const n=Math.max(1,Math.min(60,Math.round(len/each)));
 return Array.from({length:n},(_,i)=>{const [q,d]=along(p,c,len*(i+.5)/n);return [toLL(q,o),brgXY(d)]});
}
const routeMid=pts=>{const {o,p}=local(pts),c=cumLen(p);return toLL(along(p,c,c.at(-1)*.42)[0],o)};
function drawRoute(o,g,sel){
 if(!o.pts||o.pts.length<2)return;
 L.polyline(o.pts,PO({color:'#fff',weight:10,opacity:.8,interactive:false})).addTo(g);
 L.polyline(o.pts,PO({color:sel?'#0a6fd6':ROUTE_COL,weight:sel?7:6,opacity:.85,dashArray:o.art==='rad'?'10 8':null,lineCap:'butt'})).addTo(g);
 const fest={interactive:false,keyboard:false};
 for(const [q,b] of routeArrows(o.pts,120))L.marker(q,{...fest,icon:L.divIcon({className:'',iconSize:[16,16],html:`<svg width="16" height="16" viewBox="-8 -8 16 16" style="display:block"><path transform="rotate(${b.toFixed(1)})" d="M0-6 5 4 0 1.500-5 4Z" fill="#fff"/>${o.gegen?`<path transform="rotate(${(b+180).toFixed(1)})" d="M0-6 5 4 0 1.500-5 4Z" fill="#fff" opacity=".6"/>`:''}</svg>`})}).addTo(g);
 L.marker(routeMid(o.pts),{...fest,icon:L.divIcon({className:'diml',iconSize:[0,0],html:`<span>${esc(routeLabel(o))}</span>`})}).addTo(g);
}
function printRoute(ctx,o,toPx,k){
 if(!o.pts||o.pts.length<2)return;
 const mm=v=>v*k,P=o.pts.map(toPx);
 const linie=(col,w,dash)=>{ctx.beginPath();P.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=col;ctx.lineWidth=mm(w);ctx.setLineDash(dash||[]);ctx.stroke()};
 ctx.save();ctx.lineJoin='round';ctx.lineCap='butt';
 linie('rgba(255,255,255,.85)',2.4);linie(ROUTE_COL,1.5,o.art==='rad'?[mm(3),mm(2)]:null);ctx.setLineDash([]);
 let px=0;for(let i=1;i<P.length;i++)px+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);
 const len=plen(o.pts),jeder=px>0?len*mm(28)/px:len; // ein Pfeil je 28 mm auf dem Papier
 for(const [q,b] of routeArrows(o.pts,jeder))for(const r of o.gegen?[0,180]:[0]){const [x,y]=toPx(q);ctx.save();ctx.translate(x,y);ctx.rotate((b+r)*D2R);if(o.gegen)ctx.translate(0,-mm(1.3));ctx.beginPath();ctx.moveTo(0,-mm(1.3));ctx.lineTo(mm(.7),mm(.8));ctx.lineTo(0,mm(.35));ctx.lineTo(-mm(.7),mm(.8));ctx.closePath();ctx.fillStyle='#fff';ctx.fill();ctx.restore()}
 const [x,y]=toPx(routeMid(o.pts)),t=routeLabel(o);
 ctx.font=`700 ${mm(2.6)}px Arial, Helvetica, sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';const w=ctx.measureText(t).width+mm(2.4);
 ctx.fillStyle='#fff';ctx.fillRect(x-w/2,y-mm(2),w,mm(4));ctx.strokeStyle=ROUTE_COL;ctx.lineWidth=mm(.3);ctx.strokeRect(x-w/2,y-mm(2),w,mm(4));ctx.fillStyle=ROUTE_COL;ctx.fillText(t,x,y);
 ctx.restore();
}

/* Eigenschaftenfeld */
function routeProps(o){
 const n=signsOfRoute(o).length,alt=n&&o.zsig!==routeSig(o),t=routeTurns(o.pts).length;
 return `<div class="row2"><label>Nummer<input type="text" data-k="nr" value="${esc(o.nr||'')}"></label><label>Gilt für<select data-k="art">${opt(ROUTE_ART,o.art)}</select></label></div>
 <label class="ck"><input type="checkbox" data-k="gegen" ${o.gegen?'checked':''}> Auch in Gegenrichtung beschildern</label>
 <div class="row2"><label>Umleitungsankündigung vor dem ersten Abbiegen (m)<input type="number" min="0" step="10" data-k="ank" value="${routeVal(o,'ank')}"></label><label>Vorankündigung vor dem Abbiegen (m, 0 = keine)<input type="number" min="0" step="10" data-k="vor" value="${routeVal(o,'vor')}"></label></div>
 <div class="row2"><label>Wiederholung geradeaus alle … m (0 = keine)<input type="number" min="0" step="50" data-k="iv" value="${routeVal(o,'iv')}"></label><label>Abstand der Zeichen von der Linie (m)<input type="number" min="0" step="0.5" data-k="off" value="${routeVal(o,'off')}"></label></div>
 <label>Zeichen am Ende<select data-k="ende">${opt([['457.2','457.2 – Ende der Umleitung'],['455.2','455.2 – Ende der Umleitung (kleine Tafel)']],o.ende)}</select></label>
 <div class="btns"><button class="btn y" id="rt-set">${n?'Zeichen neu setzen':'Zeichen setzen'}</button></div>
 <div class="meta">Länge <b>${kmText(plen(o.pts))}</b> · ${t} Abbiegestelle${t===1?'':'n'} · ${n} Zeichen${alt?'<br><b style="color:var(--wa)">Strecke oder Einstellungen geändert – Zeichen neu setzen. Von Hand verschobene Zeichen werden dabei ersetzt.</b>':''}<br><span class="small">An weiteren größeren Kreuzungen Z 455.1-30 von Hand ergänzen. Wo die Straße ohne Kreuzung abknickt, Zeichen löschen.</span></div>`;
}
function bindRouteProps(o){const b=$('#rt-set');if(b)b.onclick=()=>{snap();const n=setRouteSigns(o);refresh();toast(n+' Zeichen für die Umleitung gesetzt – Standorte vor Ort prüfen.')}}

/* Prüfung; push(status,text,quelle,id) wie in runChecks */
function routeChecks(push){
 const rs=PR.objects.filter(o=>o.type==='route'),src='StVO Anlage 3 Abschnitt 11';
 if(PR.antrag.umleitung&&!rs.length)push('warn','Im Antrag ist eine Umleitung angegeben, im Plan ist keine Umleitungsstrecke eingezeichnet.','Antrag');
 if(rs.length&&!PR.antrag.umleitung)push('warn','Der Plan enthält eine Umleitung, im Antrag ist „Umleitung erforderlich“ nicht angekreuzt.','Antrag',rs[0].id);
 for(const o of rs){
  const n='Umleitung '+(o.nr||''),z=signsOfRoute(o);
  if(!z.length){push('warn',n+': noch keine Zeichen gesetzt.',src,o.id);continue}
  if(o.zsig!==routeSig(o))push('warn',n+': Strecke oder Einstellungen wurden nach dem Setzen der Zeichen geändert.',src,o.id);
  let ok=true;const fehlt=t=>{ok=false;push('warn',n+': '+t,src,o.id)};
  for(const r of o.gegen?[0,1]:[0]){const zr=z.filter(x=>(x.rr||0)===r),wo=r?' (Gegenrichtung)':'';
   if(!zr.some(x=>x.code==='457.1'||x.code==='458'))fehlt('Umleitungsankündigung Z 457.1 fehlt'+wo+'. Die Strecke muss vor dem ersten Abbiegen beginnen.');
   if(!zr.some(x=>x.code==='457.2'||x.code==='455.2'))fehlt('Ende der Umleitung (Z 457.2 oder 455.2) fehlt'+wo+'.')}
  if(o.art&&o.art!=='alle')push('info',n+' gilt nur für bestimmte Verkehrsarten: Zusatzzeichen mit dem Sinnbild über Z 455.1 und 457.1 anordnen, es ist im Plan nicht dargestellt.',src,o.id);
  if(ok)push('ok',n+': Ankündigung und Ende vorhanden',src,o.id);
 }
}

/* ---------- Umleitungsplan als eigenes Blatt: Übersicht mit nummerierten Standorten, rechts die Zeichenliste ----------
   Zeichnet auf die aktuelle Seite (Querformat, PR.print.paper) und hängt bei langen Listen Folgeseiten in A4 an. */
const ROUTE_SC=[500,1000,1500,2000,2500,5000,7500,10000,15000,20000,25000,50000];
async function pdfUmleitung(doc,T,wrap){
 const routes=PR.objects.filter(o=>o.type==='route'&&o.pts.length>1);if(!routes.length)return;
 const pap=PAPER[PR.print.paper]||PAPER.a3,A3=pap===PAPER.a3,b=planBox(),k=7,Wp=Math.round(b.w*k),Hp=Math.round(b.h*k);
 const signs=[];routes.forEach(r=>signsOfRoute(r).sort((a,c)=>(a.rr||0)-(c.rr||0)||a.rs-c.rs).forEach(z=>signs.push([z,r])));
 const bd=L.latLngBounds([...routes.flatMap(r=>r.pts),...signs.map(([z])=>z.ll)]),ce=bd.getCenter(),c=[ce.lat,ce.lng];
 const bw=dist([c[0],bd.getWest()],[c[0],bd.getEast()]),bh=dist([bd.getSouth(),c[1]],[bd.getNorth(),c[1]]);
 const need=Math.max(bw*1000/(b.w-24),bh*1000/(b.h-34)),sc=ROUTE_SC.find(s=>s>=need)||Math.ceil(need/10000)*10000;
 const hw=b.w*sc/2000,hh=b.h*sc/2000,f={nw:toLL([-hw,hh],c),se:toLL([hw,-hh],c),hw,hh};
 const cv=document.createElement('canvas');cv.width=Wp;cv.height=Hp;const ctx=cv.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,Wp,Hp);
 const P=q=>map.project(L.latLng(q[0],q[1]),22),a=P(f.nw),e=P(f.se),toPx=q=>{const p=P(q);return [(p.x-a.x)*Wp/(e.x-a.x),(p.y-a.y)*Hp/(e.y-a.y)]};
 const note=await drawBackground(ctx,Wp,Hp,f,k);
 for(const o of PR.objects)if(o.type==='road'){const rb=ribbon(o.pts,+o.w||3);if(!rb.length)continue;ctx.beginPath();rb.forEach((q,i)=>{const [x,y]=toPx(q);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.closePath();const st=ROADST[o.kind]||ROADST.fahrbahn;ctx.fillStyle=st.fill;ctx.fill();ctx.strokeStyle=st.edge;ctx.lineWidth=.15*k;ctx.stroke()}
 const sperr=PR.objects.filter(o=>o.type==='area'&&(o.kind==='sperr'||o.kind==='arbeit'));
 for(const o of sperr){ctx.beginPath();o.pts.forEach((q,i)=>{const [x,y]=toPx(q);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.closePath();ctx.fillStyle=ctx.strokeStyle=RED;ctx.lineWidth=1.2*k;ctx.stroke();ctx.fill()}
 routes.forEach(o=>printRoute(ctx,o,toPx,k));
 // Nummern neben den Standorten; belegte Plätze werden umgangen
 const r=2.3*k,belegt=[];
 signs.forEach(([z],i)=>{const [x,y]=toPx(z.ll),w=(z.rot+90)*D2R;let best=null;
  for(let ring=0;ring<6&&!best;ring++)for(const dw of [0,.6,-.6,1.2,-1.2,2,-2,Math.PI]){const d=(4+ring*4.8)*k,q=[x+Math.sin(w+dw)*d,y-Math.cos(w+dw)*d];if(q[0]>r&&q[1]>r&&q[0]<Wp-r&&q[1]<Hp-r&&!belegt.some(m=>Math.hypot(m[0]-q[0],m[1]-q[1])<2.15*r)){best=q;break}}
  best=best||[x,y];belegt.push(best);ctx.strokeStyle='#111';ctx.lineWidth=.2*k;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(...best);ctx.stroke();ctx.beginPath();ctx.arc(x,y,.6*k,0,7);ctx.fillStyle='#111';ctx.fill();
  ctx.beginPath();ctx.arc(...best,r,0,7);ctx.fillStyle='#f7b500';ctx.fill();ctx.stroke();ctx.fillStyle='#111';ctx.font=`700 ${2.5*k}px Arial, Helvetica, sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(i+1),...best)});
 const png=PR.base==='none'||!!note;doc.addImage(png?cv.toDataURL('image/png'):cv.toDataURL('image/jpeg',.9),png?'PNG':'JPEG',b.x,b.y,b.w,b.h,undefined,'FAST');
 doc.setDrawColor(20);doc.setTextColor(20);doc.setLineWidth(.4);doc.rect(b.x,b.y,b.w,b.h);
 // Nordpfeil und Maßstabsleiste
 const nx=b.x+b.w-9,ny=b.y+7;doc.setFillColor(255,255,255);doc.rect(nx-5,ny-5,10,17,'F');doc.setFillColor(20,20,20);doc.triangle(nx,ny-3,nx+3.5,ny+7,nx,ny+5,'F');doc.triangle(nx,ny-3,nx-3.5,ny+7,nx,ny+5,'S');doc.setFont('helvetica','bold');doc.setFontSize(9);T('N',nx,ny+11,{align:'center'});
 const m=[10,20,50,100,200,500,1000,2000].find(v=>v*1000/sc>=25)||5000,bl=m*1000/sc,sx=b.x+5,sy=b.y+b.h-7;doc.setFillColor(255,255,255);doc.rect(sx-3,sy-5,bl+31,10,'F');for(let i=0;i<4;i++){const g=i%2?255:20;doc.setFillColor(g,g,g);doc.rect(sx+i*bl/4,sy,bl/4,1.6,'FD')}doc.setFontSize(7.5);T('0',sx,sy-1.2,{align:'center'});T(m+' m',sx+bl,sy-1.2,{align:'center'});T('M 1:'+sc,sx+bl+5,sy+1.6);
 // rechte Spalte: Kopf unten, Zeichenliste darüber
 const an=PR.antrag,cx=b.x+b.w+6,cw=pap.leg,rows=[['Maßnahme',an.art||PR.name],['Ort',[[an.str,an.hnr].filter(Boolean).join(' '),an.ortsteil,an.ort].filter(Boolean).join(', ')],['Umleitung',routes.map(o=>routeLabel(o).replace('Umleitung ','')+(o.gegen?', beide Richtungen':'')).join('; ')],['Zeitraum',an.von||an.bis?deDate(an.von)+' bis '+deDate(an.bis):''],['Antragsteller',[an.firma,an.f_tel].filter(Boolean).join(', ')],['Maßstab','1:'+sc+' (Druck '+PR.print.paper.toUpperCase()+' quer)'],['Verfasser',an.verf||''],['Datum',deDate(an.datum||todayISO())]];
 const fs=A3?8:7,lh=A3?3.4:3;doc.setFontSize(fs);const zl=rows.map(([kk,v])=>[kk,wrap(v||'–',cw-29).slice(0,3)]),bhv=A3?22:18;
 const att=baseAttrText();doc.setFontSize(6);const foot=wrap((att?'Kartengrundlage: '+att+'. ':'')+'Verkehrszeichen: BASt (VzKat). Entfernungen ab Beginn der Umleitungsstrecke.',cw-6);doc.setFontSize(fs);
 const hk=14+zl.reduce((s,q)=>s+q[1].length*lh+2.2,0)+bhv+foot.length*2.4+5,ty=b.y+b.h-hk;
 doc.setLineWidth(.4);doc.rect(cx,ty,cw,hk);doc.setFillColor(20,20,20);doc.rect(cx,ty,cw,9,'F');doc.setTextColor(255);doc.setFontSize(12);T('Umleitungsplan',cx+3,ty+6.2);doc.setFontSize(8);T(an.planno?'Plan-Nr. '+an.planno:'',cx+cw-3,ty+6,{align:'right'});doc.setTextColor(20);doc.setFontSize(fs);
 let y=ty+13;for(const [kk,ls] of zl){doc.setFont('helvetica','bold');T(kk,cx+3,y);doc.setFont('helvetica','normal');T(ls,cx+26,y);y+=ls.length*lh+2.2;doc.setDrawColor(200);doc.setLineWidth(.2);doc.line(cx+2,y-lh-.7,cx+cw-2,y-lh-.7)}
 doc.setDrawColor(20);doc.setLineWidth(.3);doc.rect(cx+3,y-1.5,cw-6,bhv);doc.setFont('helvetica','bold');doc.setFontSize(7);T('Vermerk der Straßenverkehrsbehörde',cx+5,y+2.5);doc.setFont('helvetica','normal');doc.setFontSize(6.5);T('Dienstsiegel / Unterschrift',cx+cw-5,y+bhv-4,{align:'right'});y+=bhv+1.5;doc.setFontSize(6);T(foot,cx+3,y);
 if(note){doc.setFontSize(7);doc.setTextColor(150,20,20);T(note,b.x+2,b.y+b.h+4);doc.setTextColor(20)}
 // Zeichenliste
 let X=cx,W=cw,bis=ty-3;y=b.y;
 const kopf=t=>{doc.setFillColor(247,181,0);doc.rect(X,y,W,8,'F');doc.setFont('helvetica','bold');doc.setFontSize(10.5);T(t,X+3,y+5.6);y+=11};
 kopf('Zeichen der Umleitung');
 if(sperr.length){doc.setFillColor(193,18,28);doc.rect(X+.5,y-.5,5,3,'F');doc.setFont('helvetica','normal');doc.setFontSize(fs);T('Arbeitsstelle / gesperrter Bereich',X+8,y+2);y+=5.5}
 if(!signs.length){doc.setFont('helvetica','normal');doc.setFontSize(fs);T('Noch keine Zeichen gesetzt.',X,y+3)}
 for(let i=0;i<signs.length;i++){const [z,ro]=signs[i],img=await rasterSign(z,140);let ih=9,iw=ih/img.ar;if(iw>11){iw=11;ih=iw*img.ar}
  doc.setFont('helvetica','normal');doc.setFontSize(fs);const zu=(z.zz||[]).map(q=>q.code==='ZZ'?q.text:'Z '+vzNo(q)).join(', ');
  const t=[...wrap('Z '+vzNo(z)+' '+signName(z)+(zu?', Zusatz „'+zu+'“':''),W-22),...wrap((routes.length>1?(ro.nr||'')+', ':'')+'bei '+nf(z.rs,0)+' m'+(ro.gegen?(z.rr?', Gegenrichtung':', Hinrichtung'):''),W-22)];
  const h=Math.max(ih+1.5,t.length*lh+2);if(y+h>bis){doc.addPage('a4','p');X=18;W=174;y=18;bis=280;kopf('Zeichen der Umleitung (Fortsetzung)');doc.setFont('helvetica','normal');doc.setFontSize(fs)}
  doc.setDrawColor(20);doc.setLineWidth(.2);doc.setFillColor(247,181,0);doc.circle(X+2.5,y+h/2-.7,2.3,'FD');doc.setFont('helvetica','bold');doc.setFontSize(7);T(String(i+1),X+2.5,y+h/2+.2,{align:'center'});doc.setFont('helvetica','normal');doc.setFontSize(fs);
  doc.addImage(img.url,'PNG',X+12-iw/2,y,iw,ih);T(t,X+20,y+2.6);y+=h;doc.setDrawColor(215);doc.line(X,y-.7,X+W,y-.7);y+=.6}
 doc.setDrawColor(20);
}
