/* ---------- Straßennetz: Straßen und Wege verbinden ----------
   Straßen gleicher Art, die sich kreuzen oder deren Enden aufeinandertreffen, werden zu einer Fläche zusammengefasst:
   keine durchlaufenden Ränder, ausgerundete Ecken, weicher Übergang bei unterschiedlicher Breite.
   Die Objekte selbst bleiben unverändert, nur die Darstellung (Karte und Druck) entsteht hier.
   o.solo = nicht verbinden (Brücke, Unterführung); o.oben = Weg über die Fahrbahn zeichnen; o.er = Eckausrundung in m */
const NETZ_ER=6,NETZ_LUFT=1.5,NETZ_WEG=1.5,NETZ_RAND=1; // Ausrundung der Fahrbahn; Lücke, die noch als verbunden gilt; Ausrundung freier Wege; Aufweitung eines Wegs am Fahrbahnrand (m)
const netzArt=o=>o.kind||'fahrbahn';
/* Ergebnis in Zeichenreihenfolge: [{kind, ids, ringe:[[lat,lng]…], mitte:[[lat,lng]…]}]; alle Ringe gleich orientiert, Füllregel nonzero */
function strassenNetz(objs){
 const S=objs.filter(o=>o.type==='road'&&o.pts&&o.pts.length>1&&plen(o.pts)>.05);if(!S.length)return [];
 const o0=S[0].pts[0],ll=q=>toLL(q,o0);
 const R=S.map((o,i)=>{const p=o.pts.map(q=>xy(q,o0)).filter((q,k,a)=>!k||vlen(sub(q,a[k-1]))>.01);return {o,i,kind:netzArt(o),w:Math.max(.2,+o.w||3),roh:p,ende:[null,null],schnitt:[]}}).filter(r=>r.roh.length>1);
 const lang=p=>cumLen(p).at(-1),pfad=(p,a,b)=>{const c=cumLen(p);return [along(p,c,a)[0],...p.filter((_,i)=>c[i]>a+1e-6&&c[i]<b-1e-6),along(p,c,b)[0]]};
 // nächster Punkt der Linie: [Abstand, Station, Punkt, Richtung]
 const lot=(q,p)=>{const c=cumLen(p);let b=null;for(let i=1;i<p.length;i++){const d=sub(p[i],p[i-1]),l=vlen(d)||1,u=mul(d,1/l),v=sub(q,p[i-1]),t=Math.max(0,Math.min(l,v[0]*u[0]+v[1]*u[1])),f=add(p[i-1],mul(u,t)),a=vlen(sub(q,f));if(!b||a<b[0])b=[a,c[i-1]+t,f,u]}return b};
 const kreuz=(a,b,c,d)=>{const u=sub(b,a),v=sub(d,c),n=u[0]*v[1]-u[1]*v[0];if(Math.abs(n)<1e-9)return null;const w=sub(c,a);return [(w[0]*v[1]-w[1]*v[0])/n,(w[0]*u[1]-w[1]*u[0])/n]};
 const schnitte=(p,q)=>{const cp=cumLen(p),cq=cumLen(q),e=[];for(let i=1;i<p.length;i++)for(let j=1;j<q.length;j++){const k=kreuz(p[i-1],p[i],q[j-1],q[j]);if(!k||k[0]<-1e-9||k[0]>1+1e-9||k[1]<-1e-9||k[1]>1+1e-9)continue;const s=cp[i-1]+k[0]*(cp[i]-cp[i-1]);if(!e.some(x=>Math.abs(x[0]-s)<.01))e.push([s,cq[j-1]+k[1]*(cq[j]-cq[j-1]),along(p,cp,s)[0],Math.abs(unit(sub(p[i],p[i-1]))[0]*unit(sub(q[j],q[j-1]))[1]-unit(sub(p[i],p[i-1]))[1]*unit(sub(q[j],q[j-1]))[0])])}return e};
 // Straßenende e (0 = Anfang, 1 = Ende): Punkt und Richtung nach außen
 const kopf=(r,e)=>{const p=r.roh,n=p.length;return e?[p[n-1],unit(sub(p[n-1],p[n-2]))]:[p[0],unit(sub(p[0],p[1]))]};
 const winkel=(u,v)=>Math.acos(Math.max(-1,Math.min(1,u[0]*v[0]+u[1]*v[1])))/D2R;
 /* Knoten {kind, q, t: Teilnehmer {r, e: 0/1 Ende oder null = läuft durch, s}} */
 const K=[];
 const knoten=(kind,q,t)=>K.push({kind,q,t});
 const verb=(a,b)=>{
  const X=schnitte(a.roh,b.roh),la=lang(a.roh),lb=lang(b.roh),fertig=[[0,0],[0,0]];
  for(const [s,u,q,sn] of X){const f=(l,s,w)=>{const m=Math.min(w/2/Math.max(sn,.3)+NETZ_LUFT,l/2);return s<m?0:l-s<m?1:null};const ea=f(la,s,b.w),eb=f(lb,u,a.w);if(ea!=null)fertig[0][ea]=1;if(eb!=null)fertig[1][eb]=1;knoten(a.kind,q,[{r:a,e:ea,s},{r:b,e:eb,s:u}])}
  for(const [r,z,m] of [[a,b,0],[b,a,1]])for(const e of [0,1]){if(fertig[m][e]||X.some(x=>{const s=x[m];return (e?(m?lb:la)-s:s)<z.w/2/Math.max(x[3],.3)*2+NETZ_LUFT}))continue; // endet kurz hinter einer Kreuzung
   const [q,d]=kopf(r,e),[ab,s,f,u]=lot(q,z.roh);if(ab>z.w/2+NETZ_LUFT)continue;
   // Trifft das Ende auf ein Ende der anderen Straße?
   let ez=null;for(const k of [0,1]){const [qz]=kopf(z,k);if(vlen(sub(q,qz))<=Math.hypot(z.w,r.w)/2+NETZ_LUFT&&(lot(qz,r.roh)[0]<=r.w/2+NETZ_LUFT)&&(ez==null||vlen(sub(q,qz))<vlen(sub(q,kopf(z,ez)[0]))))ez=k}
   if(ez!=null){const [qz,dz]=kopf(z,ez),w=winkel(d,dz);if(w<20)continue; // gleiche Richtung: Straßen liegen nebeneinander
    if(w>165&&Math.abs(sub(q,qz)[0]*d[1]-sub(q,qz)[1]*d[0])>Math.max(r.w,z.w)*.6)continue; // versetzt
    let n=w>165?(r.w>z.w?q:qz):mul(add(q,qz),.5);const k=w<165&&kreuz(q,add(q,d),qz,add(qz,dz)),max=Math.max(r.w,z.w)*1.5+NETZ_LUFT;if(k&&Math.abs(k[0])<max&&Math.abs(k[1])<max)n=add(q,mul(d,k[0]));
    fertig[m][e]=fertig[1-m][ez]=1;knoten(r.kind,n,[{r,e},{r:z,e:ez}]);continue}
   const sn=Math.abs(d[0]*u[1]-d[1]*u[0]);if(sn<.3)continue; // verläuft daneben
   const c=cumLen(z.roh);let n=f,sz=s;for(let i=1;i<z.roh.length;i++){const k=kreuz(q,add(q,d),z.roh[i-1],z.roh[i]);if(k&&k[1]>=0&&k[1]<=1&&k[0]>-.01&&k[0]<=(z.w/2+NETZ_LUFT)/sn+.1){n=add(q,mul(d,k[0]));sz=c[i-1]+k[1]*(c[i]-c[i-1]);break}}
   fertig[m][e]=1;knoten(r.kind,n,[{r,e},{r:z,e:null,s:sz}])}
 };
 const V=R.filter(r=>!r.o.solo);
 for(let i=0;i<V.length;i++){const a=V[i];
  if(a.roh.length>3&&vlen(sub(a.roh[0],a.roh.at(-1)))<=NETZ_LUFT)knoten(a.kind,mul(add(a.roh[0],a.roh.at(-1)),.5),[{r:a,e:0},{r:a,e:1}]); // Ring, z. B. Kreisfahrbahn
  for(let j=i+1;j<V.length;j++)if(a.kind===V[j].kind)verb(a,V[j])}
 // Knoten an derselben Stelle zusammenfassen, eine durchlaufende Straße gibt die Lage vor
 const N=[];
 for(const k of K.sort((a,b)=>b.t.some(x=>x.e==null)-a.t.some(x=>x.e==null))){const g=N.find(n=>n.kind===k.kind&&vlen(sub(n.q,k.q))<1.5);if(!g){N.push(k);continue}
  for(const t of k.t)if(!g.t.some(x=>x.r===t.r&&(x.e===t.e||x.e==null)))g.t.push(t)}
 for(const n of N)for(const t of n.t)if(t.e!=null)t.r.ende[t.e]=n.q;
 // Achsen bis in die Knoten verlängern bzw. dort kürzen
 for(const r of R){let p=r.roh.slice();for(const e of [1,0]){const q=r.ende[e];if(!q)continue;if(!e)p.reverse();
   const l=lot(q,p),L=lang(p),da=vlen(sub(q,p.at(-1)));if(da<=.02){}else if(l[0]<.02&&l[1]<L-.01&&l[1]>L/2)p=pfad(p,0,l[1]);else{const d=unit(sub(p.at(-1),p.at(-2)));if(winkel(d,unit(sub(q,p.at(-1))))<1||da<vlen(sub(p.at(-1),p.at(-2)))*.15)p[p.length-1]=q;else p.push(q)}
   if(!e)p.reverse()}
  r.p=p.length>1?p:r.roh}
 // Wege, die an einer Fahrbahn enden, laufen unter ihr bis zur Achse weiter
 const F=V.filter(r=>r.kind==='fahrbahn'),weg=[];
 for(const r of V)if(r.kind!=='fahrbahn'&&!r.o.oben)for(const e of [0,1]){if(r.ende[e])continue;const p=r.p,q=e?p.at(-1):p[0],d=unit(e?sub(q,p.at(-2)):sub(q,p[1]));
  for(const f of F){const [ab,,,u]=lot(q,f.p),sn=Math.abs(d[0]*u[1]-d[1]*u[0]);if(ab>f.w/2+NETZ_LUFT||sn<.3)continue;let n=null;for(let i=1;i<f.p.length&&!n;i++){const k=kreuz(q,add(q,d),f.p[i-1],f.p[i]);if(k&&k[1]>=0&&k[1]<=1&&k[0]>0&&k[0]<=(f.w/2+NETZ_LUFT)/sn+.1)n=add(q,mul(d,k[0]))}
   if(n){if(e)p.push(n);else p.unshift(n);weg.push({r,e,f,q:n})}break}}
 const ringe=new Map(R.map(r=>[r,[[...offsetP(r.p,r.w/2),...offsetP(r.p,-r.w/2).reverse()]]]));
 const armVon=(r,q,rueck,e)=>{const L=lang(r.p),s=e==null?lot(q,r.p)[1]:e*L,rund=L>10&&vlen(sub(r.p[0],r.p.at(-1)))<.05,vor=s>.01?pfad(r.p,0,s):[],nach=s<L-.01?pfad(r.p,s,L):[],
   p=rueck?[...vor.slice().reverse(),...(rund?nach.slice().reverse().slice(vor.length?1:0):[])]:[...nach,...(rund?vor.slice(nach.length?1:0):[])];if(p.length<2)return {r,w:r.w,p:[q,q],l:0};return {r,w:r.w,p,l:lang(p)}};
 const richtung=a=>{const v=sub(along(a.p,cumLen(a.p),Math.min(a.l,Math.max(4,a.w)))[0],a.p[0]);return Math.atan2(v[1],v[0])};
 /* Ausrundung zwischen Arm a und dem nächsten Arm b gegen den Uhrzeigersinn; r wird verkleinert, bis der Bogen passt */
 const ecke=(a,b,r0)=>{
  for(let r=r0;r>=.25;r*=.8){const A=offsetP(a.p,a.w/2+r),B=offsetP(b.p,-(b.w/2+r)),x=schnitte(A,B)[0];if(!x)continue;
   const c=x[2],ra=offsetP(a.p,a.w/2),rb=offsetP(b.p,-b.w/2),ta=lot(c,ra),tb=lot(c,rb);if(ta[0]<r*.8||tb[0]<r*.8||ta[0]>r*1.05||tb[0]>r*1.05)continue;
   const w0=Math.atan2(ta[2][1]-c[1],ta[2][0]-c[0]),dw=((Math.atan2(tb[2][1]-c[1],tb[2][0]-c[0])-w0)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI,m=Math.max(4,Math.ceil(Math.abs(dw)/(6*D2R)));
   const fa=lot(ta[2],a.p)[1],fb=lot(tb[2],b.p)[1];
   return [...pfad(a.p,0,fa),...Array.from({length:m+1},(_,i)=>{const w=w0+dw*i/m,l=ta[0]+(tb[0]-ta[0])*i/m;return [c[0]+l*Math.cos(w),c[1]+l*Math.sin(w)]}),...pfad(b.p,0,fb).reverse().slice(0,-1)]}
  return null};
 const huelle=P=>{const s=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]),kr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),h=l=>{const e=[];for(const q of l){while(e.length>1&&kr(e.at(-2),e.at(-1),q)<=0)e.pop();e.push(q)}return e.slice(0,-1)};return [...h(s),...h(s.slice().reverse())]};
 const eigen=t=>Math.max(0,...t.map(x=>x.r.o.er==null||x.r.o.er===''?-1:+x.r.o.er).filter(v=>v>=0).concat(t.some(x=>x.r.o.er!=null&&x.r.o.er!=='')?[]:[NETZ_ER]));
 const fbKnoten=N.filter(n=>n.kind==='fahrbahn');
 for(const n of N){
  const arme=n.t.flatMap(t=>t.e==null?[armVon(t.r,n.q,true),armVon(t.r,n.q,false)]:[armVon(t.r,n.q,t.e===1,t.e)]).filter(a=>a.l>.3);
  arme.forEach(a=>a.b=richtung(a));arme.sort((x,y)=>x.b-y.b);
  let er=eigen(n.t);
  if(n.kind!=='fahrbahn'&&!n.t.some(t=>t.r.o.er!=null&&t.r.o.er!=='')){ // Gehweg an einer Straßenecke: gleicher Mittelpunkt wie die Ausrundung der Fahrbahn
   const w=Math.min(...arme.map(a=>a.w)),f=fbKnoten.map(k=>[vlen(sub(k.q,n.q)),k]).filter(([d,k])=>d<Math.max(...k.t.map(t=>t.r.w))+w*2).sort((x,y)=>x[0]-y[0])[0];er=f?Math.max(.5,eigen(f[1].t)-w):NETZ_WEG}
  const ziel=ringe.get(n.t[0].r),durch=n.t.some(t=>t.e==null);
  const breit=arme.length===2&&!durch&&Math.abs(arme[0].w-arme[1].w)>.1&&Math.abs(((arme[1].b-arme[0].b)/D2R)-180)<30;
  if(breit){const [s,g]=arme[0].w<arme[1].w?arme:[arme[1],arme[0]],l=Math.min(s.l*.8,Math.max(2,(g.w-s.w)*4)),c=cumLen(s.p),dg=unit(sub(g.p[1],g.p[0])),sl=offsetP(s.p,s.w/2)[0],sr=offsetP(s.p,-s.w/2)[0],vl=sub(add(g.p[0],mul([dg[1],-dg[0]],g.w/2)),sl),vr=sub(add(g.p[0],mul([-dg[1],dg[0]],g.w/2)),sr),li=[],re=[]; // vom Querschnitt der breiten auf den der schmalen Straße
   for(let i=0;i<=10;i++){const t=i/10,k=1-t*t*(3-2*t),h=s.w/2,[q,d]=along(s.p,c,l*t);li.push(add(add(q,mul([-d[1],d[0]],h)),mul(vl,k)));re.push(add(add(q,mul([d[1],-d[0]],h)),mul(vr,k)))}
   ziel.push([...li,...re.reverse()])}
  else if(er>0)arme.forEach((a,i)=>{const b=arme[(i+1)%arme.length];if(a.r===b.r)return;const w=((b.b-a.b)/D2R+360)%360;if(w>5&&w<172){const e=ecke(a,b,er);if(e)ziel.push(e)}});
  if(!durch&&arme.length>1){ // stumpf aufeinandertreffende Enden: Außenseite runden, Fuge schließen
   const h=Math.min(...arme.map(a=>a.w))/2;ziel.push(Array.from({length:36},(_,i)=>add(n.q,[h*Math.cos(i*10*D2R),h*Math.sin(i*10*D2R)])));
   ziel.push(huelle(arme.flatMap(a=>{const d=unit(sub(a.p[1],a.p[0]));return [0,Math.min(.5,a.l)].flatMap(s=>[1,-1].map(v=>add(add(a.p[0],mul(d,s)),mul([-d[1],d[0]],v*a.w/2))))})))}
  // Mittellinien: durchlaufende (sonst breiteste) Straße behält ihre Linie, die anderen enden vor ihr
  const lauf=n.t.filter(t=>t.e==null).sort((x,y)=>y.r.w-x.r.w||x.r.i-y.r.i)[0];
  if(lauf||arme.length>2)for(const t of n.t){if(t===lauf)continue;const s=t.e==null?lot(n.q,t.r.p)[1]:t.e*lang(t.r.p);
   const and=lauf?[lauf]:n.t.filter(x=>x!==t),d0=armVon(t.r,n.q,t.e===1,t.e),u=unit(sub(d0.p[1],d0.p[0]));let m=0;
   for(const x of and){const [,,,v]=lot(n.q,x.r.p);m=Math.max(m,x.r.w/2/Math.max(.35,Math.abs(u[0]*v[1]-u[1]*v[0])))}t.r.schnitt.push([s-m-.5,s+m+.5])}
 }
 // Weg mündet in die Fahrbahn: kleine Aufweitung am Rand
 for(const {r,e,f,q} of weg){const a=armVon(r,q,e===1),z=[armVon(f,q,true),armVon(f,q,false)].filter(x=>x.l>.3);a.b=richtung(a);z.forEach(x=>x.b=richtung(x));
  for(const x of z){const w=((x.b-a.b)/D2R+360)%360,k=r.o.er==null||r.o.er===''?NETZ_RAND:+r.o.er;if(!(k>0))continue;const c=w<172&&w>5?ecke(a,x,k):w>188&&w<355?ecke(x,a,k):null;if(c)ringe.get(r).push(c)}}
 // Zusammenhängende Straßen bilden eine Fläche
 const chef=new Map(R.map(r=>[r,r])),wurzel=r=>{while(chef.get(r)!==r)r=chef.get(r);return r};
 for(const n of N)for(const t of n.t)chef.set(wurzel(t.r),wurzel(n.t[0].r));
 const G=new Map();for(const r of R){const w=wurzel(r);if(!G.has(w))G.set(w,[]);G.get(w).push(r)}
 const gerichtet=p=>{let s=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];s+=a[0]*b[1]-b[0]*a[1]}return s<0?p.slice().reverse():p};
 // Streifen, die überwiegend auf einer Fahrbahn liegen (Parkstreifen, Radfahrstreifen), bleiben über ihr sichtbar
 const auf=r=>r.kind!=='fahrbahn'&&(r.o.oben||R.some(f=>{if(f.kind!=='fahrbahn'||f.w<=r.w)return false;const L=lang(r.roh),c=cumLen(r.roh);let n=0;for(let i=0;i<=20;i++)if(lot(along(r.roh,c,L*i/20)[0],f.roh)[0]<f.w/2)n++;return n>12}));
 return [...G.values()].map(g=>({rang:g[0].kind==='fahrbahn'?1:g.some(auf)?2:0,nr:Math.min(...g.map(r=>r.i)),kind:g[0].kind,ids:g.map(r=>r.o.id),ringe:g.flatMap(r=>ringe.get(r)).map(p=>gerichtet(p).map(ll)),
  mitte:g.flatMap(r=>{if(r.kind!=='fahrbahn'||!r.o.mid)return [];const L=lang(r.p);let st=[[0,L]];for(const [a,b] of r.schnitt)st=st.flatMap(([x,y])=>[[x,Math.min(y,a)],[Math.max(x,b),y]].filter(([u,v])=>v-u>.5));return st.map(([a,b])=>pfad(r.p,a,b).map(ll))})})).sort((a,b)=>a.rang-b.rang||a.nr-b.nr);
}
/* Netz auf eine Zeichenfläche: erst die Ränder, darauf die Flächen, so bleibt nur der äußere Rand stehen */
function printNetz(ctx,objs,toPx,rand,linie){
 for(const n of strassenNetz(objs)){const st=ROADST[n.kind]||ROADST.fahrbahn,zug=(l,zu)=>{ctx.beginPath();for(const r of l){r.forEach((q,i)=>{const [x,y]=toPx(q);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});if(zu)ctx.closePath()}};
  zug(n.ringe,true);ctx.lineJoin='round';ctx.strokeStyle=st.edge;ctx.lineWidth=rand*2;ctx.stroke();ctx.fillStyle=st.fill;ctx.fill('nonzero');ctx.lineJoin='miter';
  if(linie&&n.mitte.length){zug(n.mitte);ctx.lineCap='butt';ctx.strokeStyle='#fff';ctx.lineWidth=linie.w;ctx.setLineDash(linie.dash);ctx.stroke();ctx.setLineDash([])}}
}
