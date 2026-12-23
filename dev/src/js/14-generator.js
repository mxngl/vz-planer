/* ---------- Generator: Regelplan auf die Karte ---------- */
function generate(pts){
 const a=PR.assist,r=lastRes||decide(a);const fam=r.gen;if(!fam){toast('Für diesen Regelplan bitte selbst zeichnen');return}
 const {o:or,p}=local(pts);const c=cumLen(p);const L=c.at(-1);if(L<2){toast('Arbeitsstelle zu kurz');return}
 snap();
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
 if(fam==='edge'){
  add_({type:'area',kind:'arbeit',label:'Arbeitsbereich',pts:LLs([...seg(0,L,0),...seg(0,L,w).reverse()])});
  if(kurz){const kq=Math.min(1,w/2);
   add_({type:'baken',kind:'610-41',max:bakMax,lamps:'keine',pts:LLs(seg(0,L,w))});
   add_({type:'baken',kind:'610-41',max:kq,lamps:'keine',pts:LLs([at(0,0)[0],at(0,w)[0]])});
   add_({type:'baken',kind:'610-41',max:kq,lamps:'keine',pts:LLs([at(L,w)[0],at(L,0)[0]])})}
  else{const red=r.plan==='B I/14'||r.plan==='B I/18';
   add_({type:'baken',kind:a.twoWay?'605-40':(a.mirror?'605-20':'605-10'),max:bakMax,lamps:'enden',pts:LLs(seg(0,L,w+.35))});
   gitter(seg(0,L,w));gitter(seg(0,L,0));
   quer([at(0,0)[0],at(0,w)[0]],red?{lamps:'rot',lmin:5}:{});quer([at(L,w)[0],at(L,0)[0]])}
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
 toast(`${out.length} Objekte nach ${r.plan||'Vorgabe'} erzeugt – Lage und Abstände vor Ort prüfen.`);
}
