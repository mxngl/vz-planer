/* ---------- Regelpläne mit Kreisverkehr (RP-Zusatz kr) ----------
   kr = 'rand'  Ausfahrt einer Zufahrt und Außenrand der Kreisfahrbahn gesperrt: B I/16, C I/12
   kr = 'voll'  eine Zufahrt voll gesperrt, Wechselverkehr auf der anderen Seite der Mittelinsel: B I/17, C I/13
   kr = 'insel' Arbeitsstelle kürzerer Dauer am Rand der Mittelinsel: B IV/4, C II/8
   Eingabe auf der Karte: Mitte, Rand der Mittelinsel, Außenrand der Kreisfahrbahn, bei 'insel' Beginn und Ende des Arbeitsbereichs, dann je ein Punkt auf der Achse der Zufahrten.
   Koordinaten: b = Richtung in Radiant (Nord = 0, im Uhrzeigersinn). Je Zufahrt t = Meter ab Kreismitte, q = Meter quer, positiv auf der Seite der Ausfahrt. */
const KREIS_AUSRUNDUNG=10; // Eckausrundung zwischen Kreis und Zufahrt (m), wird bei engen Zufahrten verkleinert
const kreisVor=plan=>RPX(plan).kr==='insel'?5:3; // Klicks vor der ersten Zufahrt
const kreisMin=plan=>kreisVor(plan)+3;
const kreisPlan=()=>(lastRes||decide(PR.assist)).plan;
function kreisSchritt(plan,n){
 const kr=RPX(plan).kr,v=kreisVor(plan),fertig=n>=kreisMin(plan)?' Doppelklick oder Enter beendet.':'';
 if(n===0)return 'Mitte der Mittelinsel klicken.';
 if(n===1)return 'Rand der Mittelinsel klicken.';
 if(n===2)return 'Äußeren Rand der Kreisfahrbahn klicken.';
 if(kr==='insel'&&n<5)return n===3?'Beginn des Arbeitsbereichs an der Mittelinsel klicken (in Fahrtrichtung, also gegen den Uhrzeigersinn).':'Ende des Arbeitsbereichs an der Mittelinsel klicken.';
 if(kr==='insel')return `${n-v+1}. Zufahrt: Mitte der Fahrbahn neben der Verkehrsinsel klicken.${fertig}`;
 if(n===v)return kr==='rand'?'Zufahrt mit der Arbeitsstelle: auf der Fahrbahnmitte klicken, wo der Arbeitsbereich außen endet.':'Gesperrte Zufahrt: auf der Fahrbahnmitte klicken, wo die Querabsperrung stehen soll.';
 return (kr==='rand'?`${n-v+1}. Zufahrt: auf der Fahrbahnmitte klicken, wo die Haltlinie liegen soll.`:`${n-v+1}. Zufahrt: auf der Fahrbahnmitte klicken. Bei den beiden Nachbarn der gesperrten Zufahrt dort, wo die Längsabsperrung endet, sonst an der Haltlinie.`)+fertig;
}
function drawKreisDraft(cur){
 const plan=kreisPlan(),v=kreisVor(plan),pts=cur?[...draft,[cur.lat,cur.lng]]:draft,o=pts[0],st={color:'#0a6fd6',weight:2.5,dashArray:'6 6',interactive:false};
 const kreis=r=>L.polygon(Array.from({length:72},(_,i)=>toLL([r*Math.sin(i*5*D2R),r*Math.cos(i*5*D2R)],o)),{...st,fill:false}).addTo(draftLayer);
 pts.slice(1,3).forEach(q=>kreis(dist(o,q)));
 pts.slice(3).forEach((q,i)=>L.polyline([o,q],{...st,color:i+3===v?'#c1121c':'#0a6fd6'}).addTo(draftLayer));
 draft.forEach(q=>L.circleMarker(q,{radius:4,color:'#0a6fd6',fillColor:'#fff',fillOpacity:1,weight:2,interactive:false}).addTo(draftLayer));
 $('#hint-t').textContent=kreisSchritt(plan,draft.length)+(cur&&draft.length<3?` Radius: ${nf(dist(o,pts.at(-1)),1)} m`:'');
}
/* Maße aus den geklickten Punkten; bei unbrauchbarer Eingabe {f: Begründung} */
function kreisMasse(plan,a,pts){
 const X=RPX(plan),v=kreisVor(plan),o=pts[0],p=pts.map(q=>xy(q,o)),B=plan[0]==='B',tau=2*Math.PI;
 if(pts.length<kreisMin(plan))return {f:'Bitte mindestens drei Zufahrten anklicken.'};
 const ri=vlen(p[1]),ra=vlen(p[2]),rb=ra-ri,fb=+a.fb||0,ab=+a.ab||0,kb=+a.kb||0,winkel=q=>(Math.atan2(q[0],q[1])+tau)%tau;
 if(ri<1||rb<3)return {f:`Mittelinsel und Außenrand passen nicht zusammen: Die Kreisfahrbahn wäre ${nf(Math.max(0,rb),1)} m breit.`};
 if(ra>80)return {f:'Der Außenrand liegt mehr als 80 m von der Mitte entfernt. Bitte die Punkte prüfen.'};
 if(fb<5||fb/2>ra*.8)return {f:`Fahrbahnbreite der Zufahrten von ${nf(fb)} m passt nicht zu diesem Kreisverkehr.`};
 if(X.kr!=='insel'&&!(ab>0&&ab<fb-1))return {f:'Gesperrte Breite der Zufahrt bitte größer als 0 und kleiner als die Fahrbahnbreite eintragen.'};
 if(X.kr!=='voll'&&!(kb>=.5&&kb<rb-1))return {f:`Gesperrte Breite auf der Kreisfahrbahn passt nicht: Die Kreisfahrbahn ist ${nf(rb,1)} m breit.`};
 const roh=p.slice(v).filter((q,i,l)=>!i||vlen(sub(q,l[i-1]))>1).map((q,i)=>({b:winkel(q),t:vlen(q),nr:i}));
 if(roh.length<3)return {f:'Bitte mindestens drei Zufahrten anklicken.'};
 if(roh.some(z=>z.t<ra))return {f:'Die Zufahrten bitte außerhalb der Kreisfahrbahn anklicken.'};
 const b0=roh[0].b,Z=roh.sort((x,y)=>(x.b-b0+tau)%tau-(y.b-b0+tau)%tau),n=Z.length; // im Uhrzeigersinn ab der ersten Zufahrt
 // Ecke i liegt zwischen Zufahrt i und der nächsten im Uhrzeigersinn: Ausrundung e, Tangentenpunkte t (auf der Zufahrt) und d (Winkel auf dem Kreis)
 const E=Z.map((z,i)=>{const w=(Z[(i+1)%n].b-z.b+tau)%tau||tau;
  for(let e=KREIS_AUSRUNDUNG;e>=2;e-=.5){const m=fb/2+e,t=Math.sqrt((ra+e)**2-m*m),d=Math.atan2(m,t);if(2*d<w*.95)return {e,t,d,w,m}}return null});
 if(E.some(x=>!x))return {f:'Zwei Zufahrten liegen zu dicht nebeneinander.'};
 Z.forEach((z,i)=>z.tk=Math.max(E[i].t,E[(i-1+n)%n].t)); // ab hier verlaufen beide Fahrbahnränder gerade
 const von=v===5?winkel(p[3]):0,bis=v===5?winkel(p[4]):0;
 if(v===5&&(von-bis+tau)%tau+12*kb/(2*ri+kb)>tau*.97)return {f:'Der Arbeitsbereich reicht fast um die ganze Mittelinsel. Bitte zuerst den Beginn, dann das Ende gegen den Uhrzeigersinn klicken.'};
 return {o,B,X,ri,ra,rb,fb,ab,kb,Z,E,n,von,bis};
}
function generateKreis(pts){
 const a=PR.assist,r=lastRes||decide(a),plan=r.plan,K=kreisMasse(plan,a,pts);if(K.f){toast(K.f);return false}
 snap();
 const {o,B,X,ri,ra,rb,fb,ab,kb,Z,E,n}=K,tau=2*Math.PI,h2=fb/2,rp=RP[plan],bakMax=rp[2],gw=Math.max(.5,+a.gw||2.5),off=B?.8:1.9,grp=uid(),out=[],hin=[];
 const dz=Math.max(0,+a.dz||(rp[1][0]+rp[1][1])/2),grad=b=>Math.round(((b/D2R)%360+360)%360)%360,dl=m=>'−'+nf(m,0)+' m';
 const neu=x=>out.push(Object.assign(x,{id:uid(),grp})),LL=q=>toLL(q,o),LLs=l=>l.map(LL);
 const pol=(b,rad)=>[rad*Math.sin(b),rad*Math.cos(b)];
 const P=(z,t,q)=>add(pol(z.b,t),pol(z.b+Math.PI/2,q));
 const bogen=(b0,b1,rad)=>{const m=Math.max(2,Math.ceil(Math.abs(b1-b0)/(4*D2R)));return Array.from({length:m+1},(_,i)=>pol(b0+(b1-b0)*i/m,rad))};
 const naechste=i=>(i+1)%n,vorige=i=>(i-1+n)%n;
 /* Fahrbahnrand der Ecke i im Abstand s nach außen, von Zufahrt i bei t0 im Uhrzeigersinn bis zur nächsten Zufahrt bei t1 */
 const halb=(z,c,sg,s,t)=>{const cm=P(z,c.t,sg*c.m),e=Math.max(.3,c.e-s),w0=z.b-sg*Math.PI/2,w1=z.b+sg*c.d+Math.PI,dw=((w1-w0)%tau+3*Math.PI)%tau-Math.PI;
  return [...(t>c.t+.05?[P(z,t,sg*(h2+s))]:[]),...Array.from({length:7},(_,k)=>add(cm,pol(w0+dw*k/6,e)))]};
 const rand=(i,s,t0,t1)=>{const c=E[i],z=Z[i];return [...halb(z,c,1,s,t0),...bogen(z.b+c.d,z.b+c.w-c.d,ra+s).slice(1,-1),...halb(Z[naechste(i)],c,-1,s,t1).reverse()]};
 const flaeche=(p,kind='arbeit',label='Arbeitsbereich')=>neu({type:'area',kind,label,pts:LLs(p)});
 // oA/oE: Bake am Anfang bzw. Ende weglassen, weil dort schon die der anschließenden Reihe steht
 const reihe=(p,kind,max,lamps,oA,oE)=>{const c=cumLen(p),len=c.at(-1),m=Math.max(1,Math.ceil(len/max-1e-9)),s0=oA?len/m:0,s1=oE?len-len/m:len;if(s1<=s0)return;
  neu({type:'baken',kind,max:oA||oE?Math.min(max,len/m+1e-4):max,lamps:kind.startsWith('610')?'keine':lamps,pts:LLs([along(p,c,s0)[0],...p.filter((_,i)=>c[i]>s0+1e-6&&c[i]<s1-1e-6),along(p,c,s1)[0]])})};
 const gitter=p=>neu({type:'schranke',kind:'gitter',h:100,elem:2,lamps:'gelb',nl:'auto',sp:9,pts:LLs(p)});
 const quer=(p,x)=>neu(Object.assign({type:'schranke',kind:B?'gitter':'fb',h:B?100:250,elem:2,lamps:'gelb',nl:'auto',sp:1,lmin:3,q:1,pts:LLs(p)},x));
 const mark=(p,style='voll')=>neu({type:'mark',style,pts:LLs(p)});
 const mass=(cat,p,q)=>neu({type:'dim',cat,pts:LLs([p,q])}),text=(t,q)=>neu({type:'text',text:t,size:2.5,ll:LL(q)});
 const zeichen=(code,v,q,rot,x)=>neu(Object.assign({type:'sign',code,v,st:'neu',ll:LL(q),rot:grad(rot),size:2},x));
 const ampel=(q,rot,label)=>neu({type:'lsa',ll:LL(q),rot:grad(rot),label:label||''});
 // Länge und Bakenzahl der spitzwinkligen Querabsperrung auf d Metern Breite: Teil B längs 1,5 m, quer höchstens 1 m; Teil C 1:3, quer höchstens 0,6 m
 const keil=d=>{const m=B?Math.max(3,Math.ceil(d-1e-6)+1):Math.max(3,Math.ceil(d/.6-1e-6)+1);return {m,len:B?(m-1)*1.5:3*d}};
 const keilReihe=(p,m,kind,oA,oE)=>reihe(p,kind,cumLen(p).at(-1)/(m-1)+1e-6,'jede',oA,oE);
 const re='605-10',dop='605-40',buchst='ABCDEFGHIJKLMNOP';
 let ampeln=0,verschoben=false;
 const mind=(t,min)=>{if(t<min-.05)verschoben=true;return Math.max(t,min)};
 /* Zufahrt z: Bezugspunkt bei t0 (0 m), Haltlinie bei th, davor die Zeichenfolge */
 const zufahrt=(z,t0,th)=>{
  const s=-(h2+off),rot=z.b+Math.PI,bp=LL(P(z,t0,-h2));
  if(th!=null){
   mark([P(z,th,-h2),P(z,th,0)],'halt');ampel(P(z,th-3,s),rot,'Signalgeber '+buchst[ampeln++%16]);
   if(B){ampel(P(z,th-3,z.arbeit?h2+off:0),rot);for(const d of [1.5,4.5])mark([P(z,th-d,-h2),P(z,th-d,h2)],'leit');text('Fußgängerfurt mit Signalgebern',P(z,th-3,h2+gw+1.5+6*Math.abs(Math.cos(z.b))))}
   if(th-t0>1)text('Haltlinie '+dl(th-t0),P(z,th,s-3.5));
  }
  text('0 m',P(z,t0,s-(B?gw:1.5)));
  const zz=a.tempo&&B&&!X.k?[{code:'274',v:'-'+a.tempo}]:[];
  for(const [d0,code,v,z2] of X.ch||[['dz','123','']]){const d=d0==='dz'?dz:d0;
   zeichen(code,v,P(z,t0+d,s),rot,{zz:[...(d0==='dz'?zz:[]),...(z2||[]).map(x=>Object.assign({v:''},x))],dl:dl(d),bp})}
  if(zz.length)zeichen('278','-'+a.tempo,P(z,t0+5,h2+off),z.b,{dl:'+5 m'});
 };
 if(X.kr==='insel'){
  /* Arbeitsbereich im Kreis entlang der Mittelinsel, gegen den Uhrzeigersinn von K.von bis K.bis */
  const rl=ri+kb,w=(K.von-K.bis+tau)%tau,v=3*kb/((ri+rl)/2),e0=K.von,e1=K.von-w;
  const zug=(b0,r0,b1,r1)=>Array.from({length:9},(_,k)=>pol(b0+(b1-b0)*k/8,r0+(r1-r0)*k/8)),mx=Math.min(bakMax,Math.hypot(3*kb,kb)/2);
  flaeche([...bogen(e0,e1,rl-.2),...bogen(e1,e0,ri)]);
  reihe(zug(e0+v,ri,e0,rl),'610-41',mx,'keine',false,true);reihe(bogen(e0,e1,rl),'610-41',bakMax,'keine');reihe(zug(e1,rl,e1-v,ri),'610-41',mx,'keine',true,false);
  const m=(e0+e1)/2;mass('kreis',pol(m,rl),pol(m,ra));
  for(const z of Z)zufahrt(z,z.tk,null);
 }else if(X.kr==='rand'){
  const z=Z[0],zn=Z[1],c=E[0],q1=h2-ab,rl=ra-kb,T=mind(z.t,z.tk+3),t0=Math.sqrt(rl*rl-q1*q1),w0=Math.asin(q1/rl),wk=c.w-c.d;
  let k=keil(kb),w1=wk-k.len/((ra+rl)/2);
  if(w1<w0+2*D2R){w1=w0+2*D2R;hin.push('Die Querabsperrung auf der Kreisfahrbahn ist kürzer als im Regelplan, der Platz zwischen den Zufahrten reicht nicht.')}
  const verz=(d,b0=z.b)=>Array.from({length:7},(_,j)=>pol(b0+wk+(w1-wk)*j/6,ra-kb*j/6+d*Math.min(1,j/2)));
  flaeche([P(z,T,q1+INNEN),P(z,Math.sqrt((rl+INNEN)**2-(q1+INNEN)**2),q1+INNEN),...bogen(z.b+Math.asin((q1+INNEN)/(rl+INNEN)),z.b+w1,rl+INNEN),...verz(INNEN).slice(0,-1).reverse(),...rand(0,0,T,c.t).filter(q=>{const w=(Math.atan2(q[0],q[1])-z.b+2*tau)%tau;return w<wk-.001||w>tau/2}).reverse()]);
  z.arbeit=true;
  reihe([P(z,T,q1),P(z,t0,q1)],dop,bakMax,'enden');
  reihe(bogen(z.b+w1,z.b+w0,rl),re,5,'keine',true,true);
  keilReihe(verz(0),k.m,re);
  quer([P(z,T,q1+INNEN),P(z,T,h2)]);
  if(B){
   gitter(rand(0,.3,T,c.t).filter(q=>{const w=(Math.atan2(q[0],q[1])-z.b+2*tau)%tau;return w<wk||w>tau/2}));gitter(rand(n-1,.3,E[n-1].t,T));
   mass('geh',P(z,T-2,h2+.3),P(z,T-2,h2+gw));mass('geh',P(z,T-2,-h2-.3),P(z,T-2,-h2-gw));
  }else mark([P(z,T,q1-.3),P(z,Math.sqrt((rl-.3)**2-(q1-.3)**2),q1-.3),...bogen(z.b+Math.asin((q1-.3)/(rl-.3)),z.b+w1,rl-.3).slice(1),...verz(-.3).slice(1,-1).reverse(),...halb(zn,c,-1,-.15,zn.tk).reverse().slice(1)]);
  mass('wech',P(z,(T+t0)/2,q1),P(z,(T+t0)/2,-h2));const wm=z.b+(w0+w1)/2;mass('kreis',pol(wm,rl),pol(wm,ri));
  zufahrt(z,T,T+(B?25:20));
  for(const y of Z.slice(1)){const th=mind(y.t,B?Math.max(y.tk,ra+5):Math.max(y.tk,ra+2));zufahrt(y,th,th)}
 }else{
  /* E = gesperrte Zufahrt, N = Nachbar gegen, S = Nachbar im Uhrzeigersinn; N und S sind auf der Seite von E gesperrt */
  const G=Z[0],N=Z[n-1],S=Z[1],q1=h2-ab,x1=Math.min(q1,ri*.95),x0=Math.max(x1,-ri*.95),k=keil(ab),TG=mind(G.t,G.tk),TN=mind(N.t,N.tk),TS=mind(S.t,S.tk),tl=k.len;
  const bN=N.b+Math.asin(x0/ri),bS0=S.b-Math.asin(x0/ri),w=(bN-bS0+2*tau)%tau,ti=Math.sqrt(ri*ri-x0*x0),aussen=B?gw:0;
  const linie=[P(N,TN,q1),P(N,ra,q1),...bogen(bN,bN-w,ri),P(S,ra,-q1),P(S,TS,-q1)],tS=Math.min(TS,E[0].t);
  const innen=[P(N,TN,q1+INNEN),P(N,ra,q1+INNEN),...bogen(bN,bN-w,ri-INNEN),P(S,ra,-q1-INNEN),P(S,tS,-q1-INNEN)];
  flaeche([...innen,...rand(0,0,TG,tS).reverse(),...(B?[P(G,TG,-h2-gw)]:[]),...rand(n-1,aussen,TN,TG).reverse()]);
  reihe(linie,dop,bakMax,'jede');
  // Abschluss an der oberen Zufahrt: Teil B spitzwinklig mit Leitbaken, Teil C Absperrschranke
  if(B)keilReihe([P(N,TN,q1),P(N,TN+tl,h2)],k.m,dop,true,false);else quer([P(N,TN,q1+INNEN),P(N,TN,h2)]);
  keilReihe([P(S,TS+tl,-h2),P(S,TS,-q1)],k.m,re,false,true);
  const rot={lamps:'rot',lmin:5};
  quer([P(G,TG,-h2),P(G,TG,h2)],rot);zeichen('250','',P(G,TG+1.5,-h2/2),G.b+Math.PI);
  quer([P(S,ti+.5,-q1-INNEN-.4),P(S,ra-.2,-q1-INNEN-.4)],rot);zeichen('250','',P(S,(ti+ra)/2,-q1-INNEN-2),S.b-Math.PI/2);
  let t0N,hN,hS;
  if(B){
   t0N=TN+tl;hN=t0N+25;hS=TS+tl+6;N.arbeit=S.arbeit=true;
   for(const [z,t,sg,v] of [[N,t0N,1,'-22'],[G,TG,-1,'-12']]){quer([P(z,t,sg*h2),P(z,t,sg*(h2+gw))],{lmin:2});zeichen('1000'+v,'',P(z,t+.6,sg*(h2+gw/2)),z.b+Math.PI)}
   gitter(rand(0,.3,TG,TS+tl));
   if(n===3)gitter(rand(1,.3,TS+tl,t0N));else{gitter(rand(n-2,.3,E[n-2].t,t0N));gitter(rand(1,.3,TS+tl,E[1].t))}
   for(const [z,t,sg] of [[N,TN,-1],[S,TS,1]])mass('geh',P(z,t,sg*(h2+.3)),P(z,t,sg*(h2+gw)));
   const m=G.b+E[0].w/2;mass('geh',pol(m,ra+.3),pol(m,ra+gw));
   zeichen('357','-51',P(G,TG+10,-h2-off),G.b+Math.PI);
  }else{
   t0N=hN=TN+20;hS=TS+tl+3;
   quer([P(G,TG+5,-h2),P(G,TG+5,0)]);reihe([P(G,TG+5,.3),P(G,TG+3,.3)],re,2,'jede');zeichen('357','',P(G,TG+7,-h2-off),G.b+Math.PI);
  }
  hin.push('Z 357 an die letzte vorgelagerte Kreuzung der gesperrten Zufahrt versetzen.');
  mass('wech',P(N,(TN+N.tk)/2,q1),P(N,(TN+N.tk)/2,-h2));mass('wech',P(S,(TS+S.tk)/2,-q1),P(S,(TS+S.tk)/2,h2));
  const m=bN-w/2;mass('kreis',pol(m,ri),pol(m,ra));
  zufahrt(N,t0N,hN);zufahrt(S,hS,hS);
  const frei=Z.slice(2,-1);
  for(const z of frei){const th=mind(z.t,B?Math.max(z.tk,ra+5):Math.max(z.tk,ra+2));zufahrt(z,th,th);if(frei.length===1)zeichen('214','-30',halb(z,E[Z.indexOf(z)-1],-1,off+.4,0)[3],z.b+Math.PI)}
  if(frei.length>1)hin.push('Vorgeschriebene Fahrtrichtungen an den offenen Zufahrten selbst ergänzen.');
 }
 if(verschoben)hin.push('Einzelne Punkte lagen zu nah am Kreis und wurden auf der Zufahrt nach außen gerückt.');
 hin.push('Befahrbarkeit mit Schleppkurven prüfen.');
 PR.objects.push(...out);selId=null;refresh();
 try{map.fitBounds(L.latLngBounds(out.flatMap(x=>x.type==='sign'?[]:x.pts||[x.ll])).pad(.15),{maxZoom:20.5})}catch(_){}
 toast(`${out.length} Objekte nach ${plan} erzeugt – Lage und Abstände vor Ort prüfen. ${hin.join(' ')}`);
 return true;
}
