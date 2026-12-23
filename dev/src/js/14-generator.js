/* ---------- Zeichenvorschriften einzelner Regelpläne (RP-Zusatz f) ----------
   Koordinaten: s = Meter entlang der geklickten Linie (0 bis L = Arbeitsbereich, davor negativ),
   q = Meter quer dazu, positiv in die Fahrbahn hinein, negativ auf Gehweg bzw. Seitenstreifen.
   w = gesperrte Breite einschließlich Leitbaken, fb = ganze Fahrbahn, M = linker Rand der eigenen Fahrstreifen, ls = Fahrstreifenbreite.
   Jede Vorschrift gibt die Bezugspunkte (0 m) zurück: {ref, refG, off = Seitenabstand der Zeichen, eng = Länge der Engstelle}. */
const INNEN=.35; // Abstand Leitbake – Absperrschrankengitter bzw. Arbeitsbereich
const RPZ={
 // Behelfsfahrstreifen neben der Arbeitsstelle: B I/4, C I/3
 behelf(k){
  const {L,w,fb,B}=k,mitte=fb/2,neu=w+(fb-w)/2,v=10*Math.abs(neu-mitte),i=B?w-INNEN:w;
  k.flaeche(0,L,0,i);k.baken([[0,w],[L,w]],k.re,'enden');
  const t=k.keil(0,0,w,-1,k.re);
  if(B){k.git([[0,i],[L,i]]);k.git([[0,0],[L,0]]);k.quer(0,0,i);k.quer(L,0,i)}else k.keil(L,0,w,1,k.re);
  k.gelb([[-v,mitte],[0,neu],[L,neu],[L+v,mitte]]);
  k.mass('fs',L/2,w,neu);k.mass('fs',L/2,neu,fb);k.laenge(i/2);
  return B?{ref:-t,refG:L}:{ref:Math.min(-t,-v),refG:L+Math.max(t,v)};
 },
 // Arbeitsstelle in Fahrbahnmitte: B I/7
 mitte(k){
  const {L,w,fb}=k,m=fb/2,h=w/2,vor=40;
  k.flaeche(0,L,m-h+INNEN,m+h-INNEN);
  const t=k.keil(-vor+k.keilL(h),m,m-h,-1,k.li);k.keil(L+vor-k.keilL(h),m,m+h,1,k.li);
  k.baken([[-vor+t,m-h],[L+vor-t,m-h]],k.li,'enden');k.baken([[-vor+t,m+h],[L+vor-t,m+h]],k.li,'enden');
  k.git([[0,-.3],[L,-.3]]);k.git([[0,fb+.3],[L,fb+.3]]);
  k.mass('fs',L/2,0,m-h);k.mass('fs',L/2,m+h,fb);k.laenge(m);
  k.text('Keil ab 30–50 m vor dem Arbeitsbereich',-vor,m+1.2);
  return {ref:0,refG:L};
 },
 // Beidseitige Einengung mit Z 208 / Z 308: B I/8
 beidseitig(k){
  const {L,w,fb}=k,h=w/2,t=k.keilL(h);
  for(const [r,i] of [[0,h],[fb,fb-h]]){const d=i>r?1:-1;
   k.flaeche(0,L,r,i-d*INNEN);k.keil(0,r,i,-1,'605-40');k.baken([[0,i],[L,i]],'605-40','enden');k.keil(L,r,i,1,'605-40');
   k.git([[-t,r-d*.3],[L+t,r-d*.3]])}
  k.zeichen('208','',-t,5);k.zeichen('208','',-t,5,{q:fb+.8});if(k.twoWay)k.zeichen('308','',L+t,5,{g:1});
  k.mass('wech',L/2,h,fb-h);k.laenge(h/2);
  return {ref:-t,refG:L+t,eng:L+2*t};
 },
 // Rechter Fahrstreifen gesperrt, Führung über den Seitenstreifen: B I/9
 rechts_seiten(k){
  const {L,w,M}=k,S=3,i=w-INNEN;
  k.flaeche(0,L,INNEN,i);k.git([[0,INNEN],[L,INNEN]]);k.git([[0,i],[L,i]]);k.quer(0,INNEN,i);k.quer(L,INNEN,i);
  k.baken([[0,0],[L,0]],k.li,'enden');k.baken([[-10*w,w],[L,w]],k.re);
  k.schraeg([-10*w,w],[0,0],k.li);
  k.schraeg([-10*S,0],[0,-S],k.re);k.schraeg([L+2,-S],[L+2+10*S,0],k.re);
  k.mass('ufs',L/2,w,M);k.laenge(w/2);k.text('Seitenstreifen: Fahrstreifen mind. 3,00 m',L/2,-S-1.2);
  return {ref:-10*Math.max(w,S),refG:L,off:S+.8};
 },
 // Linker Fahrstreifen gesperrt, Führung über den Seitenstreifen: B I/10
 links_seiten(k){
  const {L,w,M,ls,twoWay}=k,S=3,r=M-w,g=Math.max(0,r-Math.max(2.75,Math.min(ls,3.25)));
  k.insel(M,w);
  k.baken([[0,r],[L,r]],k.li,'enden');k.schraeg([-10*w,M],[0,r],k.li);
  if(twoWay)k.baken([[-10*w,M],[L+5,M]],k.li,'enden');
  k.schraeg([-10*S,0],[0,-S],k.re);k.schraeg([L+2,-S],[L+2+10*S,0],k.re);
  k.gelb([[-10*S-10,ls],[-10*S,ls],[0,g],[L+2,g],[L+2+10*S,ls],[L+12+10*S,ls]]);
  k.mass('ufs',L/2,g,r);if(twoWay)k.mass('ufs',L/2,M,M+ls);k.laenge(M-w/2);k.text('Seitenstreifen: Fahrstreifen mind. 3,00 m',L/2,-S-1.2);
  return {ref:-10*Math.max(w,S),refG:L+5,off:S+.8};
 },
 // Linker Fahrstreifen gesperrt: B I/12, C I/8
 links(k){
  const {L,w,M,ls,B,twoWay}=k,r=M-w,aus=B?0:50;
  if(B)k.insel(M,w);else k.flaeche(0,L,r,M);
  const t=k.keil(0,M,r,-1,k.li);
  k.baken([[0,r],[L+aus,r]],k.li,'enden');if(twoWay)k.baken([[-t,M],[L+aus,M]],k.li,'enden');
  k.mass('fs',L/2,0,r);if(twoWay)k.mass(B?'ufs':'fs',L/2,M,M+ls);k.laenge(M-w/2);
  return {ref:-t,refG:L+aus,ende:L+aus};
 },
 // Rechter Fahrstreifen der zweistreifigen Richtung gesperrt: C I/7, C I/11 (Gegenverkehr verschwenkt), C II/7 (Absperrtafel)
 rechts(k){
  const {L,w,M,fb,plan,kegel}=k,gelb=plan==='C I/11';
  k.flaeche(0,L,0,w);let ref,refG=L;
  if(kegel){const T=-15;ref=T-50;refG=L+30;k.tafel(T,w/2,'links');k.baken([[T,w],[L+5,w]],k.re);k.baken([[ref,M],[refG,M]],k.li)}
  else{const t=k.keil(0,0,w,-1,k.re);k.baken([[0,w],[L+5,w]],k.re,'enden');ref=-t}
  if(gelb){ref=-10*w;refG=L+30;k.gelb([[ref,0],[0,w],[15,w]]);k.gelb([[ref,M],[refG,M]]);k.text('Vorhandene Pfeile und Sperrflächen gelb auskreuzen',-8,M+1.2)}
  k.mass('fs',L/2,w,M);if(plan!=='C I/7')k.mass('fs',L/2,M,fb);k.laenge(w/2);
  return {ref,refG,ende:plan==='C I/7'?L:refG};
 },
 // Fahrstreifen einer Richtung gesperrt, Führung auf der Gegenfahrbahn: B I/13, C I/9, C II/5
 richtung(k){
  const {L,M,ls,fb,B,kegel,plan}=k,v=10*ls,N=M+ls,i=B?M-INNEN:M;
  let ref,h=L+5;
  k.flaeche(0,L,0,i);
  if(B){
   k.git([[0,i],[L,i]]);k.git([[0,0],[L,0]]);k.quer(0,0,i);k.quer(L,0,i);
   k.schraeg([-v,ls],[0,M],k.re);k.baken([[-v-20,ls],[-v,ls]],k.re,'jede');ref=-v-20-k.keil(-v-20,0,ls,-1,k.re);
   k.gelb([[-v,M],[0,N],[h,N]]);
  }else if(kegel){
   const T=-15;ref=T-100;k.tafel(T,ls/2,'links');k.keil(L,0,M,1,k.re);
   k.schraeg([ref,M],[ref+v,N],k.li);k.baken([[ref+v,N],[h,N]],k.li);
  }else{
   ref=-v;k.keil(0,0,M,-1,k.re);k.gelb([[-v,0],[0,M]]);k.gelb([[-v,M],[0,N],[h,N]]);
  }
  k.baken([[kegel?-15:0,M],[L,M]],k.re,'enden');
  // Rückverschwenkung und Sperrung des linken Fahrstreifens der Gegenrichtung
  k.schraeg([h,N],[h+v,M],k.li);
  let refG;
  if(kegel){refG=h+v+20;k.tafel(refG,M+ls/2,'links',1)}
  else{const t=k.keilL(ls);refG=h+v+5;k.keil(refG-t,M,N,1,k.li);k.gelb([[h,N],[refG-t,N]])}
  k.mass('fs',L/2,M,N);k.mass('fs',L/2,N,fb>N+ls*1.5?N+ls:fb);k.laenge(M/2);
  return {ref,refG};
 },
 // Halbseitige Sperrung mit Teil- bzw. Vollsperrung des Gehwegs, Lichtzeichenanlage: B II/5, B II/6
 geh_halb(k){
  const {L,w,gw,fb,X,plan,lsaM}=k,voll=plan==='B II/6',i=w-INNEN,g=voll?gw:Math.max(.3,gw-INNEN-1),s1=lsaM(X.sg),s2=lsaM(X.sgg);
  k.flaeche(0,L,-g,i);k.baken([[0,w],[L,w]],'605-40','enden');k.git([[0,i],[L,i]]);if(!voll)k.git([[0,-g],[L,-g]]);
  k.quer(0,-g,i);k.quer(L,-g,i);
  k.ampel(-s1,L+s2);
  for(const s of [-s1+1,L+s2-4])for(const d of [0,3])k.gelb([[s+d,0],[s+d,fb]],'leit');
  k.text('Fußgängerfurt mit Signalgebern',-s1+2,fb+2.6);k.text('Fußgängerfurt mit Signalgebern',L+s2-2.5,-gw-1.2);
  if(voll){for(const [s,v,rev] of [[-.6,k.sg>0?'-12':'-22',0],[L+s2-5,k.sg>0?'-22':'-12',1]]){k.quer(s,-gw,0,{lmin:2,sp:1});k.schild('1000'+v,'',s+(rev?.4:-.4),-gw/2,rev)}}
  else k.mass('geh',L/2,-gw,-g);
  k.mass('wech',L/2,w,fb);k.laenge((i-g)/2);
  return {ref:0,refG:L};
 },
 // Geh- und Radweg gesperrt, Notweg auf der Fahrbahn: B II/7 (Verschwenkung), B II/8 (halbseitige Sperrung)
 notweg_rad(k){
  const {L,w,gw,fb,plan}=k,halb=plan==='B II/8',n=Math.max(.3,w-INNEN),bk=halb&&k.twoWay?'605-40':k.re,a=-3,e=L+3,rw=Math.min(1.6,gw/2);
  k.flaeche(0,L,-gw,0);k.flaeche(a,e,0,n,'notweg','Notweg');
  k.git([[0,0],[L,0]]);k.quer(0,-gw,0);k.quer(L,-gw,0);k.git([[a,n],[e,n]]);k.quer(a,0,n);k.quer(e,0,n);
  k.baken([[a,w],[e,w]],bk,'enden');const t=k.keil(a,0,w,-1,bk);
  k.mass(halb?'gehrad':'geh',L/2,0,n);k.laenge(-gw/2);k.text('Rampe/Podest bei Bord > 3 cm',a-3,w+1.6);
  if(halb){
   k.keil(e,0,w,1,bk);k.mass('wech',L/2+4,w,fb);
   k.schild('239','',a-t,-gw-.4,0,{zz:[{code:'1022-10',v:''}]});k.schild('241','-30',e+t,-gw-.4);
   return {ref:a-t,refG:e+t,eng:e-a+2*t};
  }
  // Überleitung des Radverkehrs auf die Fahrbahn vor dem Notweg
  const u=a-t-22,m=fb/2,neu=w+(fb-w)/2,v=10*Math.abs(neu-m);
  k.schraeg([u,0],[u+1.5,.8],k.re,{min:2});k.gelb([[u+1.5,1.1],[u+9,1.1]]);k.gelb([[u+9,1.1],[u+15,1.1]],'leit');k.gelb([[u+3,-rw],[u+7,0]]);
  k.absperr(u+9,-rw,0,{lmin:2});k.baken([[u+8.8,0],[u+9.2,0]],k.re,'enden',1);k.schild('239','',u+9,-gw-.4);k.text('Radweg anrampen',u+5,-gw-1.6);
  k.gelb([[a-v,m],[a,neu],[e,neu],[e+v,m]]);k.mass('fs',L/2+4,w,neu);k.mass('fs',L/2+4,neu,fb);
  return {ref:Math.min(u,a-v),refG:e};
 },
 // Fußgängerschutztunnel und Baustelleneinrichtung: B II/10
 tunnel(k){
  const {L,w,gw,fb}=k,i=w-INNEN;
  k.flaeche(0,L,0,i,'be','Baustelleneinrichtung');k.flaeche(0,L,-gw,0,'notweg','Fußgängerschutztunnel');
  k.baken([[0,w],[L,w]],'605-40','enden');k.git([[0,i],[L,i]]);k.quer(0,0,i,{lmin:3});k.quer(L,0,i,{lmin:3});
  k.mass('geh',L/2,-gw,0);k.mass('wech',L/2,w,fb);k.laenge(i/2);k.text('Tunnel innen: Breite mind. 1,30 m, Höhe mind. 2,20 m',L/2,-gw-1.4);
  return {ref:0,refG:L,eng:L};
 },
 // Schienenbahnbereich einer Fahrtrichtung gesperrt: B III/1
 schiene(k){
  const {L,w,M}=k,r=M-w,S=50;
  k.flaeche(0,L,r+INNEN,M);k.baken([[0,r],[L,r]],k.li,'enden');k.gelb([[0,M],[L+5,M]]);
  k.absperr(0,r+INNEN,M,{lmin:3});k.git([[0,-.3],[L,-.3]]);
  const t=Math.min(20,10*w),rand=s=>s<-S+t?M-w*(s+S)/t:r;
  k.gelb([[-S,M],[-S+t,r],[-.5,r]]);
  for(let s=-S+6;s<=-1;s+=6){const b=w/2,q0=rand(Math.max(s-b,-S));k.gelb([[Math.max(s-b,-S),q0],[s,M]])}
  k.text('Sperrfläche gelb, Empfehlung über 50 m',-S/2,r-1.4);k.text('Signal Sh 2 nach Festlegung des Verkehrsbetriebs',2,M+1.4);
  k.mass('fs',L/2,0,r);k.laenge(M-w/2);
  return {ref:0,refG:L};
 },
 // Schienenbahnbereich beider Richtungen gesperrt, kürzere Dauer: B IV/3
 schiene_kurz(k){
  const {L,w,M,fb}=k,h=w/2,e=6,gr='610-43',t=k.keilL(h);
  k.flaeche(0,L,M-h+INNEN,M+h-INNEN);
  k.keil(-e,M,M-h,-1,gr);k.keil(L+e,M,M+h,1,gr);
  k.baken([[-e,M-h],[L+e+t,M-h]],k.re);k.baken([[-e-t,M+h],[L+e,M+h]],k.re);
  k.text('Leitkegel 1,00 m mit synchronem gelbem Blinklicht',-e-t-2,M+h+1.6);k.text('Signal Sh 2 nach Festlegung des Verkehrsbetriebs',L+e+t+2,M-h-1.6);
  k.mass('fs',L/2,0,M-h);k.mass('fs',L/2,M+h,fb);k.laenge(M);
  return {ref:-e-t,refG:L+e+t};
 },
 // Befestigter Seitenstreifen außerorts: C I/1
 seitenstreifen(k){
  const {L,w}=k;
  k.flaeche(0,L,-w,-INNEN);k.baken([[0,0],[L,0]],'605-40');for(const s of [0,L])k.absperr(s,-w,-INNEN,{lamps:'keine',lmin:0,q:0});k.laenge(-w/2);
  if(L>1000)k.zeichen('278','-70',L,-20,{q:-w-1.9});
  return {ref:0,refG:L,off:w+1.9};
 },
 // Übergang vom Außer- in den Innerortsbereich: C I/6 (eigene Richtung kommt von innerorts)
 ortsrand(k){
  const {L,w,fb}=k,i=w-INNEN;
  k.flaeche(0,L,0,i);k.absperr(0,0,i,{lmin:3});k.baken([[0,w],[L,w]],'605-40','enden',9);const t=k.keil(L,0,w,1,'605-40');
  k.schild('274','-50',L/2,-1.9);k.text('Ortstafel Z 310/311 an die Arbeitsstelle versetzen',L/2,fb+3.2);
  k.mass('wech',L/2,w,fb);k.laenge(i/2);
  return {ref:0,refG:L+t,eng:L+t};
 },
 // Umfahrung mit Behelfsfahrbahn rechts neben der Straße: C I/10
 umfahrung(k){
  const {L,fb}=k,D=fb+1,v=10*D,a=-5,e=L+5;
  k.flaeche(0,L,0,fb);
  for(const q of [fb,0]){k.schraeg([a-v,q],[a,q-D],k.re);k.baken([[a,q-D],[e,q-D]],k.re,'enden');k.schraeg([e,q-D],[e+v,q],k.re)}
  k.gelb([[a-v,fb/2],[a,fb/2-D],[e,fb/2-D],[e+v,fb/2]]);
  k.mass('fs',L/2,fb-D,fb/2-D);k.mass('fs',L/2,fb/2-D,-D);k.laenge(fb/2);k.text('Behelfsfahrbahn: Verschwenkungen mit Schleppkurven bemessen',L/2,-D-1.6);
  return {ref:a-v,refG:e+v};
 },
 // Fahrbare Absperrtafel, halbseitige Sperrung: C II/2
 tafel(k){
  const {L,w,fb}=k,T=-15;
  k.tafel(T,w/2,'links','-31');k.flaeche(0,L,0,w-INNEN);k.baken([[0,w],[L,w]],k.re);const t=k.keil(L,0,w,1,k.re);
  k.mass('wech',L/2,w,fb);k.laenge(w/2);
  return {ref:T,refG:L+t,eng:L+t-T};
 },
 // Bewegliche Arbeitsstelle: C II/3; die geklickte Linie ist der ganze Arbeitsabschnitt
 beweglich(k){
  const {L,w}=k,E=Math.min(L,50);
  k.tafel(0,w/2,'links','-31');k.flaeche(Math.min(15,E/2),E,0,w,'arbeit','Arbeitsfahrzeug');k.laenge(-3);
  k.text('Bereich der beweglichen Arbeitsstelle max. 1000 m; Absperrtafel höchstens 50 m hinter dem Arbeitsfahrzeug',L/2,-6.5);
  if(L>1000)k.hinweis('Der Abschnitt ist länger als 1000 m.');
  return {ref:0,refG:E};
 },
 // Linker Fahrstreifen mit fahrbarer Absperrtafel gesperrt: C II/6
 links_tafel(k){
  const {L,w,M,fb}=k,T=-15;
  k.tafel(T,M-w/2,'rechts');k.flaeche(0,L,M-w+INNEN,M-INNEN);k.baken([[0,M-w],[L,M-w]],k.re);k.baken([[0,M],[L,M]],k.re);
  k.mass('fs',L/2,0,M-w);k.mass('fs',L/2,M,fb);k.laenge(M-w/2);
  return {ref:T,refG:L};
 },
 // Nicht befahrbare Fläche in Fahrbahnmitte, Arbeitsfahrzeug mit Sonderrechten: C II/AmS 1, C II/AmS 2
 ams_mitte(k){
  const {L,w,fb,plan}=k,m=fb/2,b=Math.min(w,1),links=plan==='C II/AmS 2',d=links?1:-1;
  k.flaeche(0,L,m,m+d*b);k.baken([[0,m],[L,m]],'610-41');
  k.text('Arbeitsfahrzeug mit Sonderrechten',L/2,links?fb*.8:fb*.2);k.text('Leitkegel dem Arbeitsfortschritt folgend, Wartezeit max. 10 Minuten',L/2,-6.5);
  if(links){k.schild('267','',L,m+(fb-m)/2,1);k.text('Z 267 am Sicherungsfahrzeug',L+3,fb+5.5);k.mass('fs',L/2+4,0,m)}else k.mass('fs',L/2+4,m,fb);
  k.laenge(m);if(L>1000)k.hinweis('Der Abschnitt ist länger als 1000 m.');
  return {ref:0,refG:L};
 },
 // Fortschreitende Arbeiten am Fahrbahnrand: C II/AmS 3
 ams_rand(k){
  const {L,w,fb}=k;
  k.flaeche(0,L,0,w);k.baken([[0,w],[L,w]],'610-41');k.text('Arbeitsfahrzeug mit Sonderrechten',L,-6.5);k.mass(fb-w>=6?'beg':'wech',L/2,w,fb);k.laenge(w/2);
  if(L>1000)k.hinweis('Längsabsperrung und Beschilderung in der Regel alle 1000 m anpassen.');
  return {ref:0,refG:L};
 }
};
/* ---------- Generator: Regelplan auf die Karte ---------- */
function generate(pts){
 const a=PR.assist,r=lastRes||decide(a);const fam=r.gen;if(fam==='kreis'){generateKreis(pts);return}if(!fam){toast('Für diesen Regelplan bitte selbst zeichnen');return}
 const {o:or,p}=local(pts);const c=cumLen(p);const L=c.at(-1);if(L<2){toast('Arbeitsstelle zu kurz');return}
 const nicht=rpzHindernis(r.plan,a);if(nicht){toast(nicht);return}
 snap();
 let zusatz='';
 const sg=a.mirror?-1:1,grp=uid(),out=[];const rp=RP[r.plan]||[];const X=RPX(r.plan);
 const mid=z=>z?(z[0]+z[1])/2:null;
 const fb=Math.max(2,+a.fb||6.5),w=Math.max(.3,+a.ab||1),dz=Math.max(0,+a.dz||mid(rp[1])||40),dzg=X.g?mid(X.g):dz;
 const vOffs=new Map();const vOff=off=>{if(!vOffs.has(off))vOffs.set(off,offsetP(p,off*sg));return vOffs.get(off)};
 const at=(s,off)=>{const [q,d]=along(p,c,s);const n=[-d[1],d[0]];return [add(q,mul(n,off*sg)),d]};
 const seg=(s0,s1,off)=>{const res=[at(s0,off)[0]];const vo=vOff(off);for(let i=1;i<p.length-1;i++)if(c[i]>s0+1e-6&&c[i]<s1-1e-6)res.push(vo[i]);res.push(at(s1,off)[0]);return res};
 const LLs=arr=>arr.map(q=>toLL(q,or));
 const add_=o=>{o.id=uid();o.grp=grp;out.push(o)};
 const sign=(code,s,off,rev,extra)=>{const [q,d]=at(s,off);add_(Object.assign({type:'sign',code,v:defV(code),st:'neu',ll:toLL(q,or),rot:Math.round((brgXY(d)+(rev?180:0))%360),size:2},extra||{}))};
 const lsa=(s,off,rev,label,dl)=>{const [q,d]=at(s,off);add_({type:'lsa',ll:toLL(q,or),rot:Math.round((brgXY(d)+(rev?180:0))%360),label,dl})};
 const txt=(t,s,off)=>add_({type:'text',text:t,size:2.5,ll:toLL(at(s,off)[0],or)});
 const dl=m=>'−'+nf(m,0)+' m';
 const gitter=(pts_,o)=>add_(Object.assign({type:'schranke',kind:'gitter',h:100,elem:2,lamps:'gelb',nl:'auto',sp:9,pts:LLs(pts_)},o||{}));
 const quer=(pts_,o)=>gitter(pts_,Object.assign({sp:1,lmin:3,q:1},o||{}));
 const bakMax=rp[2]||LIM.B.bake;
 const kurz=!!X.k||a.dauer==='kurz';
 const dimCat=v=>v>=MIN.B.beg.min?'beg':'wech';
 const lenDim=off=>add_({type:'dim',cat:'frei',pts:LLs([at(0,off)[0],at(L,off)[0]])});
 const zz123=()=>a.tempo&&a.ort==='B'&&!kurz?[{code:'274',v:'-'+a.tempo}]:[];
 if(X.f)zusatz=zeichneRPZ();
 else if(fam==='edge'){
  // w ist die gesperrte Breite bis zu den Leitelementen, so wie die Restbreite im Assistenten gerechnet wird
  const wi=kurz?w:Math.max(.2,w-INNEN);
  add_({type:'area',kind:'arbeit',label:'Arbeitsbereich',pts:LLs([...seg(0,L,0),...seg(0,L,wi).reverse()])});
  if(kurz){const kq=Math.min(1,w/2);
   add_({type:'baken',kind:'610-41',max:bakMax,lamps:'keine',pts:LLs(seg(0,L,w))});
   add_({type:'baken',kind:'610-41',max:kq,lamps:'keine',pts:LLs([at(0,0)[0],at(0,w)[0]])});
   add_({type:'baken',kind:'610-41',max:kq,lamps:'keine',pts:LLs([at(L,w)[0],at(L,0)[0]])})}
  else{const red=r.plan==='B I/14'||r.plan==='B I/18';
   add_({type:'baken',kind:a.twoWay?'605-40':(a.mirror?'605-20':'605-10'),max:bakMax,lamps:'enden',pts:LLs(seg(0,L,w))});
   gitter(seg(0,L,wi));gitter(seg(0,L,0));
   quer([at(0,0)[0],at(0,wi)[0]],red?{lamps:'rot',lmin:5}:{});quer([at(L,wi)[0],at(L,0)[0]])}
  if(rp[1])sign('123',-dz,-.8,false,{zz:zz123(),dl:dl(dz)});
  if(a.twoWay&&!X.one&&rp[1])sign('123',L+dzg,fb+.8,true,{zz:zz123(),dl:dl(dzg)});
  if(a.tempo&&a.ort==='B'&&!kurz){sign('278',L+5,-.8,false,{v:'-'+a.tempo,dl:'+5 m'});if(a.twoWay&&!X.one)sign('278',-5,fb+.8,true,{v:'-'+a.tempo,dl:'+5 m'})}
  if(r.vz&&a.twoWay){sign('208',-5,-.8,false,{dl:dl(5)});sign('308',L+5,fb+.8,true,{dl:dl(5)})}
  if(r.lza){const s1=mid(X.sg)??5,s2=mid(X.sgg)??25;lsa(-s1,-.8,false,'Signalgeber A',dl(s1));add_({type:'mark',style:'halt',pts:LLs([at(-s1,0)[0],at(-s1,fb/2)[0]])});if(a.twoWay){lsa(L+s2,fb+.8,true,'Signalgeber B',dl(s2));add_({type:'mark',style:'halt',pts:LLs([at(L+s2,fb/2)[0],at(L+s2,fb)[0]])})}}
  txt('0 m',0,-2.6);if(a.twoWay&&!X.one)txt('0 m',L,fb+2.6);
  const rs=fb-w;add_({type:'dim',cat:a.ort==='C'?(rs>=MIN.C.beg.min?'beg':'wech'):dimCat(rs),pts:LLs([at(L/2,w)[0],at(L/2,fb)[0]])});lenDim(w/2);
 }
 else if(fam==='voll'){
  add_({type:'area',kind:'sperr',label:'Gesperrter Bereich',pts:LLs([...seg(0,L,0),...seg(0,L,fb).reverse()])});
  quer([at(0,0)[0],at(0,fb)[0]],{lamps:'rot',lmin:5});quer([at(L,fb)[0],at(L,0)[0]],{lamps:'rot',lmin:5});
  sign('250',-1.5,fb/2);if(a.twoWay)sign('250',L+1.5,fb/2,true);lenDim(fb/2);
 }
 else if(fam==='gehweg'){
  const gw=Math.max(.5,+a.gw||2.5),nw=Math.max(.5,+a.nw||1.3),bo=nw+.35;
  add_({type:'area',kind:'arbeit',label:'Arbeitsbereich',pts:LLs([...seg(0,L,0),...seg(0,L,-gw).reverse()])});
  add_({type:'area',kind:'notweg',label:'Notweg',pts:LLs([...seg(-3,L+3,0),...seg(-3,L+3,nw).reverse()])});
  gitter(seg(0,L,0));gitter(seg(-3,L+3,nw));
  quer([at(0,-gw)[0],at(0,0)[0]],{lmin:0});quer([at(L,0)[0],at(L,-gw)[0]],{lmin:0});
  const bk=a.twoWay?'605-40':'605-10';
  add_({type:'baken',kind:bk,max:bakMax,lamps:'enden',pts:LLs(seg(-3,L+3,bo))});
  let ref=-3;
  if(r.plan==='B II/9'){quer([at(-3,0)[0],at(-3,nw)[0]]);quer([at(L+3,nw)[0],at(L+3,0)[0]])}
  else{const n=Math.max(3,Math.ceil(bo/1-1e-6)+1),tl=(n-1)*1.5,len=Math.hypot(tl,bo);ref=-3-tl;
   add_({type:'baken',kind:bk,max:len/(n-1)+.01,lamps:'jede',pts:LLs([at(-3-tl,0)[0],at(-3,bo)[0]])});
   add_({type:'baken',kind:bk,max:len/(n-1)+.01,lamps:'jede',pts:LLs([at(L+3,bo)[0],at(L+3+tl,0)[0]])})}
  sign('123',ref-dz,-.8,false,{dl:dl(dz)});if(a.twoWay)sign('123',L-ref+dzg,fb+.8,true,{dl:dl(dzg)});
  txt('0 m',ref,-2.6);if(a.twoWay)txt('0 m',L-ref,fb+2.6);
  add_({type:'dim',cat:'geh',pts:LLs([at(L/2,0)[0],at(L/2,nw)[0]])});
  const rf=fb-bo;add_({type:'dim',cat:dimCat(rf),pts:LLs([at(L/2+4,bo)[0],at(L/2+4,fb)[0]])});lenDim(-gw/2);
  add_({type:'text',text:'Rampe/Podest bei Bord > 3 cm',size:2.5,ll:toLL(at(-6,nw+1.8)[0],or)});
 }
 else if(fam==='aussen'){
  add_({type:'area',kind:'arbeit',label:'Arbeitsbereich',pts:LLs([...seg(0,L,0),...seg(0,L,-w).reverse()])});
  gitter(seg(0,L,0));gitter(seg(0,L,-w));
  quer([at(0,-w)[0],at(0,0)[0]],{lmin:r.plan?3:0});quer([at(L,0)[0],at(L,-w)[0]],{lmin:r.plan?3:0});
  if(r.plan){sign('123',-dz,-.8,false,{dl:dl(dz)});if(a.twoWay&&X.g)sign('123',L+dzg,fb+.8,true,{dl:dl(dzg)});txt('0 m',0,-w-1.6)}
  if(a.gr==='geh_eng')add_({type:'dim',cat:'geh',pts:LLs([at(L/2,-w)[0],at(L/2,-(+a.gw||w+1.3))[0]])});
  lenDim(-w/2);
 }
 else if(fam==='land'){
  const tl=Math.max(3,3*w),nq=Math.max(3,Math.ceil(w/.6-1e-6)+1),qmax=Math.hypot(tl,w)/(nq-1)+.01;
  const bk=kurz?'610-41':(a.mirror?'605-20':'605-10'),bkL=kurz?'610-41':(X.dk&&a.twoWay?'605-40':bk),lq=kurz?'keine':'jede';
  const r0=-tl,rG=L+tl,OFF=1.9;
  add_({type:'area',kind:'arbeit',label:'Arbeitsbereich',pts:LLs([...seg(0,L,0),...seg(0,L,w).reverse()])});
  add_({type:'baken',kind:bk,max:qmax,lamps:lq,pts:LLs([at(r0,0)[0],at(0,w)[0]])});
  add_({type:'baken',kind:bkL,max:bakMax,lamps:'keine',pts:LLs(seg(0,L,w))});
  add_({type:'baken',kind:bk,max:qmax,lamps:lq,pts:LLs([at(L,w)[0],at(rG,0)[0]])});
  const chain=(list,base,dir,off,rev)=>{for(const [d,code,v,zz] of (list||[]))sign(code,base+dir*d,off,rev,{v:v??defV(code),zz:(zz||[]).map(z=>Object.assign({v:''},z)),dl:dl(d)})};
  chain(X.ch,r0,-1,-OFF,false);if(a.twoWay)chain(X.chg,rG,1,fb+OFF,true);
  if(X.end)sign(X.end[0],rG+20,-OFF,false,{v:X.end[1]||defV(X.end[0]),dl:'+20 m'});
  if(a.twoWay&&X.endg)sign(X.endg[0],r0-20,fb+OFF,true,{v:X.endg[1]||defV(X.endg[0]),dl:'+20 m'});
  if(X.sg){lsa(r0-X.sg,-1,false,'Signalgeber A',dl(X.sg));add_({type:'mark',style:'halt',pts:LLs([at(r0-X.sg,0)[0],at(r0-X.sg,fb/2)[0]])});if(a.twoWay){lsa(rG+X.sg,fb+1,true,'Signalgeber B',dl(X.sg));add_({type:'mark',style:'halt',pts:LLs([at(rG+X.sg,fb/2)[0],at(rG+X.sg,fb)[0]])})}}
  txt('0 m',r0,-3.2);if(a.twoWay)txt('0 m',rG,fb+3.2);
  const rs=fb-w;add_({type:'dim',cat:rs>=MIN.C.beg.min?'beg':'wech',pts:LLs([at(L/2,w)[0],at(L/2,fb)[0]])});lenDim(w/2);
 }
 PR.objects.push(...out);selId=null;refresh();
 try{const all=[];out.forEach(x=>{if(x.pts)all.push(...x.pts);if(x.ll)all.push(x.ll)});map.fitBounds(L.latLngBounds(all).pad(.15),{maxZoom:20.5})}catch(_){}
 toast(`${out.length} Objekte nach ${r.plan||'Vorgabe'} erzeugt – Lage und Abstände vor Ort prüfen.${zusatz}`);
 // Regelpläne mit eigener Zeichenvorschrift (RPZ)
 function zeichneRPZ(){
  const T=TEIL(),B=T==='B',tw=a.twoWay,eig=X.eig||2,hin=[];
  const n=!X.n?2:B&&!tw&&X.n<4?2:B&&X.n===3&&fb>=11?4:X.n,ls=fb/n;
  const tausch=sg<0?{'605-10':'605-20','605-20':'605-10'}:{};
  const re=X.k?'610-41':tausch['605-10']||'605-10',li=X.k?'610-41':tausch['605-20']||'605-20';
  const zug=ps=>{const res=[at(...ps[0])[0]];for(let j=1;j<ps.length;j++){const [s0,q0]=ps[j-1],[s1,q1]=ps[j];
   for(let i=1;i<p.length-1;i++)if(c[i]>s0+1e-6&&c[i]<s1-1e-6)res.push((q0===q1?vOff(q0):offsetP(p,(q0+(q1-q0)*(c[i]-s0)/(s1-s0))*sg))[i]);
   res.push(at(s1,q1)[0])}return LLs(res)};
  const reihen=[];
  const reihe=(ps,kind,lamps,max)=>{const o={type:'baken',kind,max,lamps:kind.startsWith('610')?'keine':lamps||'keine',pts:zug(ps)};add_(o);reihen.push({o,ps})};
  // spitzwinklige Querabsperrung: Teil B längs 1,5 m, quer höchstens 1 m; Teil C 1:3, quer höchstens 0,6 m
  const keilN=d=>B?Math.max(X.n&&!X.k?4:3,Math.ceil(d-1e-6)+1):Math.max(3,Math.ceil(d/.6-1e-6)+1),keilL=d=>B?(keilN(d)-1)*1.5:3*d;
  const k={L,w,fb,B,ls,M:eig*ls,gw:Math.max(.5,+a.gw||2.5),plan:r.plan,X,sg,twoWay:tw,kegel:!!X.k,re,li,keilL,lsaM:mid,
   flaeche:(s0,s1,q0,q1,kind='arbeit',label='Arbeitsbereich')=>add_({type:'area',kind,label,pts:[...zug([[s0,q0],[s1,q0]]),...zug([[s0,q1],[s1,q1]]).reverse()]}),
   baken:(ps,kind,lamps,max)=>reihe(ps,kind,lamps,max||bakMax),
   // von (s, innen) aus nach vorn (dir −1) bzw. hinten (dir 1) bis zum Rand; gibt die Länge zurück
   keil:(s,rand,innen,dir,kind)=>{const d=Math.abs(innen-rand),len=keilL(d),e=[s+dir*len,rand],i=[s,innen];reihe(dir<0?[e,i]:[i,e],kind,'jede',Math.hypot(len,d)/(keilN(d)-1)+.01);return len},
   // Verschwenkung 1:10, Querabstand 0,5 m (Teil B und Leitkegel) bzw. 0,6 m (Teil C)
   schraeg:(p0,p1,kind,o={})=>{const d=Math.abs(p1[1]-p0[1]),m=Math.max(o.min||3,Math.ceil(d/(B||X.k?.5:.6)-1e-6)+1);reihe([p0,p1],kind,o.lamps||'jede',Math.hypot(p1[0]-p0[0],d)/(m-1)+.01)},
   git:ps=>add_({type:'schranke',kind:'gitter',h:100,elem:2,lamps:'gelb',nl:'auto',sp:9,pts:zug(ps)}),
   quer:(s,q0,q1,o)=>quer([at(s,q0)[0],at(s,q1)[0]],o),
   absperr:(s,q0,q1,o)=>add_(Object.assign({type:'schranke',kind:'fb',h:250,elem:2,lamps:'gelb',nl:'auto',sp:1,lmin:3,q:1,pts:LLs([at(s,q0)[0],at(s,q1)[0]])},o||{})),
   gelb:(ps,style='voll')=>add_({type:'mark',style,pts:zug(ps)}),
   // Insel zwischen den Richtungen: Arbeitsbereich mit Gittern ringsum
   insel:(M,w)=>{const q0=M-w+INNEN,q1=M-INNEN;k.flaeche(0,L,q0,q1);k.git([[0,q0],[L,q0]]);k.git([[0,q1],[L,q1]]);k.quer(0,q0,q1);k.quer(L,q0,q1)},
   mass:(cat,s,q0,q1)=>add_({type:'dim',cat,pts:LLs([at(s,q0)[0],at(s,q1)[0]])}),laenge:lenDim,text:txt,hinweis:t=>hin.push(t),
   schild:(code,v,s,q,rev,extra)=>sign(code,s,q,rev,Object.assign({v},extra||{})),
   // Zeichen im Abstand d vor dem Bezugspunkt (negativ = dahinter); bp hält den Bezugspunkt für die Prüfung fest
   zeichen:(code,v,ref,d,o={})=>{const g=!!o.g,bp=toLL(at(ref,g?fb:0)[0],or);sign(code,g?ref+d:ref-d,o.q??(g?fb+(B?.8:1.9):-(B?.8:1.9)),g,{v,zz:clone(o.zz||[]),dl:d<0?'+'+nf(-d,0)+' m':dl(d),bp})},
   tafel:(s,q,pfeil,g)=>{const rev=g===1;sign('616',s,q,rev,{v:typeof g==='string'?g:'-30',dl:'Blinkpfeil '+pfeil})},
   ampel:(sA,sB)=>{lsa(sA,-.8,false,'Signalgeber A',dl(-sA));add_({type:'mark',style:'halt',pts:LLs([at(sA,0)[0],at(sA,fb/2)[0]])});if(tw){lsa(sB,fb+.8,true,'Signalgeber B',dl(sB-L));add_({type:'mark',style:'halt',pts:LLs([at(sB,fb/2)[0],at(sB,fb)[0]])})}}
  };
  const {ref,refG,off=B?.8:1.9,eng,ende=refG}=RPZ[X.f](k);
  // Trifft eine schräge Reihe auf den Anfang oder das Ende einer Längsreihe, entfällt ihre Eckbake, sonst stünden dort zwei
  for(const R of reihen){if(R.ps[0][1]===R.ps[1][1])continue;const n=stations(R.o.pts,R.o.max).n,[u,v]=R.ps,um=f=>[u[0]+(v[0]-u[0])*f,u[1]+(v[1]-u[1])*f];
   const ecke=e=>reihen.some(Q=>Q!==R&&Q.ps[0][1]===Q.ps[1][1]&&Q.ps.some(z=>Math.hypot(z[0]-e[0],z[1]-e[1])<.05));
   const a0=ecke(u)?1/n:0,a1=ecke(v)?1-1/n:1;if(a0||a1<1)R.o.pts=zug([um(a0),um(a1)])}
  const kette=(list,rf,g)=>{for(const [d0,code,v,zz,beid] of list||[]){const d=d0==='dz'?(g?dzg:dz):d0,z=[...(d0==='dz'?zz123():[]),...(zz||[]).map(x=>Object.assign({v:''},x))];
   const q=g?fb+(B?.8:1.9):-off;k.zeichen(code,v,rf,d,{g,q,zz:z});if(beid)k.zeichen(code,v,rf,d,{g,q:g?-off:fb+(B?.8:1.9),zz:z})}};
  kette(X.ch||(rp[1]&&!X.chg?[['dz','123','']]:null),ref,false);
  if(tw)kette(X.chg||(X.g&&!X.ch?[['dz','123','']]:null),refG,true);
  if(X.end)k.zeichen(X.end[0],X.end[1],ende,-20,{q:-off});
  if(tw&&X.endg)k.zeichen(X.endg[0],X.endg[1],ref,-20,{g:1});
  if(a.tempo&&B&&!kurz){k.zeichen('278','-'+a.tempo,ende,-5,{q:-off});if(tw&&X.g)k.zeichen('278','-'+a.tempo,ref,-5,{g:1})}
  if(L>1000)for(let s=500;s<L-250;s+=500){if(X.rep)k.schild(X.rep[0],X.rep[1],s,-off);if(tw&&X.repg)k.schild(X.repg[0],X.repg[1],L-s,fb+1.9,1)}
  txt('0 m',ref,-off-2);if(tw&&(X.chg||X.g))txt('0 m',refG,fb+3);
  if(X.e&&eng>50.5)hin.push(`Engstelle mit Querabsperrungen ${nf(eng,0)} m lang, zulässig sind 50 m.`);
  return hin.length?' '+hin.join(' '):'';
 }
}
/* Gründe, aus denen ein Regelplan mit den Angaben im Assistenten nicht gezeichnet werden kann (leer = zeichenbar) */
function rpzHindernis(plan,a){
 const X=RPX(plan);if(!X.f)return '';
 if(X.nm&&a.mirror)return `${plan} lässt sich nicht spiegeln. Bitte am rechten Fahrbahnrand in Fahrtrichtung klicken.`;
 const fb=+a.fb||0,n=streifen(plan,a);
 if(n&&fb<n*2.75-1e-6)return `${plan} braucht die ganze Fahrbahnbreite mit ${n===2?'zwei':n===3?'drei':'vier'} Fahrstreifen, also mind. ${nf(n*2.75)} m. Eingetragen sind ${nf(fb)} m.`;
 return '';
}
