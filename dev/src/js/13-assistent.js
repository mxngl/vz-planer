/* ---------- Assistent ---------- */
const RPOPT=f=>Object.keys(RP).filter(f).map(k=>[k,k+' – '+RP[k][0]]);
const AF=[
 {k:'ort',l:'Ortslage',o:()=>[['B','Innerorts – RSA 21 Teil B'],['C','Landstraße – RSA 21 Teil C'],['D','Autobahn – RSA 21 Teil D']]},
 {k:'dauer',l:'Dauer der Arbeitsstelle',o:()=>[['lang','Längere Dauer'],['kurz','Kürzere Dauer (Tagesbaustelle)']],w:a=>a.ort!=='D'},
 {k:'rpx',l:'Regelplan',o:a=>[['','automatisch aus den Angaben bestimmen'],...RPOPT(k=>k[0]==='B'&&(a.dauer==='kurz')===/^B IV/.test(k))],w:a=>a.ort==='B'},
 {k:'cplan',l:'Regelplan',o:a=>RPOPT(k=>a.dauer==='kurz'?/^C II/.test(k):/^C I\//.test(k)),w:a=>a.ort==='C'},
 {k:'bereich',l:'Lage der Arbeitsstelle',o:()=>[['fahrbahn','Auf der Fahrbahn'],['gehrad','Auf Geh- und/oder Radweg'],['schiene','Im Gleisbereich einer Schienenbahn']],w:a=>a.ort==='B'&&a.dauer==='lang'&&!a.rpx},
 {k:'fbtyp',l:'Straße',o:()=>[['gering','Geringe Verkehrsstärke oder geschwindigkeitsreduzierter Bereich'],['zwei','Zweistreifige Fahrbahn'],['vier','Vier- bzw. dreistreifige Fahrbahn']],w:a=>a.ort==='B'&&a.dauer==='lang'&&a.bereich==='fahrbahn'&&!a.rpx},
 {k:'mass',l:'Art der Einschränkung',o:a=>a.fbtyp==='gering'?[['auto','Einengung – nach Restbreite bestimmen'],['voll','Vollsperrung']]:a.fbtyp==='zwei'?[['auto','Einengung am Rand – nach Restbreite bestimmen'],['behelf','Führung über Behelfsfahrstreifen'],['mitte','Arbeitsstelle in Fahrbahnmitte'],['beidseitig','Beidseitige Einengung (geringe Verkehrsstärke)'],['einmuendung','Halbseitige Sperrung an einer Einmündung'],['kreisel','Kreisverkehr: Ausfahrt und Außenrand gesperrt'],['kreisel_voll','Kreisverkehr: eine Zufahrt voll gesperrt'],['voll','Vollsperrung']]:[['rechts_seiten','Rechter Fahrstreifen gesperrt, Führung über Seitenstreifen'],['links_seiten','Linker Fahrstreifen gesperrt, Führung über Seitenstreifen'],['rechts','Rechter Fahrstreifen gesperrt'],['links','Linker Fahrstreifen gesperrt'],['richtung','Alle Fahrstreifen einer Richtung gesperrt'],['voll','Vollsperrung']],w:a=>a.ort==='B'&&a.dauer==='lang'&&a.bereich==='fahrbahn'&&!a.rpx},
 {k:'gr',l:'Situation am Geh-/Radweg',o:()=>[['geh_notweg','Gehweg gesperrt, Notweg auf der Fahrbahn'],['geh_eng','Gehweg eingeengt, Mindestbreite bleibt'],['rad_parallel','Paralleler Geh- und Radweg, Radweg gesperrt'],['rad_gem','Paralleler Geh- und Radweg, Radweg gesperrt, gemeinsamer Geh- und Radweg'],['rad_nbp','Getrennter Geh-/Radweg (nicht benutzungspflichtig), Radweg gesperrt'],['gehrad_verschwenk','Geh- und Radweg gesperrt, Notweg über Fahrbahn, Verschwenkung'],['gehrad_halb','Geh- und Radweg gesperrt, Notweg über Fahrbahn, halbseitige Sperrung'],['halb_lza','Halbseitige Sperrung + teilweise Gehwegsperrung, LZA'],['halb_lza_fuss','Halbseitige Sperrung, LZA mit Fußgängerführung'],['tunnel','Fußgängerschutztunnel']],w:a=>a.ort==='B'&&a.dauer==='lang'&&a.bereich==='gehrad'&&!a.rpx},
 {k:'kurz',l:'Situation',o:()=>[['fahrbahn','Arbeitsstelle auf der Fahrbahn – nach Restbreite bestimmen'],['schiene','Sperrung des Schienenbereichs'],['kreisel','Zweistreifige Fahrbahn mit Kreisverkehr']],w:a=>a.ort==='B'&&a.dauer==='kurz'&&!a.rpx},
 {k:'fb',l:a=>kreisArt(a)?'Fahrbahnbreite der Zufahrten (m)':'Fahrbahnbreite gesamt (m)',t:'num',w:a=>a.ort!=='D'},
 {k:'ab',l:a=>kreisArt(a)?'Gesperrte Breite der Zufahrt bis zu den Leitbaken (m)':a.bereich==='gehrad'&&a.ort==='B'&&a.dauer==='lang'&&!a.rpx&&!['halb_lza','halb_lza_fuss','gehrad_halb','gehrad_verschwenk'].includes(a.gr)?'Breite der Arbeitsstelle auf dem Geh-/Radweg (m)':'Gesperrte Breite der Fahrbahn bis zu den Leitbaken (m)',t:'num',w:a=>a.ort!=='D'&&kreisArt(a)!=='insel'&&!(!a.rpx&&a.bereich==='gehrad'&&a.gr==='geh_notweg'&&a.dauer==='lang'&&a.ort==='B')&&!(!a.rpx&&a.fbtyp!=='vier'&&a.mass==='voll'&&a.bereich==='fahrbahn'&&a.dauer==='lang')},
 {k:'kb',l:a=>`Gesperrte Breite auf der Kreisfahrbahn bis zu den ${kreisArt(a)==='insel'?'Leitkegeln':'Leitbaken'} (m)`,t:'num',w:a=>['rand','insel'].includes(kreisArt(a))},
 {k:'gw',l:'Gehwegbreite (m)',t:'num',w:a=>a.ort==='B'&&a.dauer==='lang'&&((!a.rpx&&a.bereich==='gehrad'&&['geh_notweg','geh_eng'].includes(a.gr))||['B II/4','B II/9'].includes(a.rpx)||/^B (II\/([5678]|10)|I\/1[67])$/.test(decide(a).plan))},
 {k:'nw',l:'Notwegbreite auf der Fahrbahn (m)',t:'num',w:a=>a.ort==='B'&&a.dauer==='lang'&&((!a.rpx&&a.bereich==='gehrad'&&a.gr==='geh_notweg')||['B II/4','B II/9'].includes(a.rpx))},
 {k:'reg',l:'Regelung an der Engstelle',o:()=>[['lza','Lichtzeichenanlage (Baustellenampel)'],['vz','Vorrang nach § 6 StVO bzw. Z 208 / Z 308'],['einbahn','Einbahnregelung']],w:a=>needsReg(a)},
 {k:'v208',l:'Vorrang mit Z 208 / Z 308 regeln (Wartepflicht nicht eindeutig, RSA 21 Teil B 2.3.4)',t:'check',w:a=>a.ort==='B'&&decide(a).plan==='B I/2'},
 {k:'fuss',l:'Fußgängerführung bzw. -querung an der LZA nötig',t:'check',w:a=>!a.rpx&&((needsReg(a)&&a.reg==='lza')||(a.ort==='B'&&a.dauer==='lang'&&a.bereich==='fahrbahn'&&a.fbtyp==='zwei'&&a.mass==='einmuendung'))},
 {k:'tempo',l:'Geschwindigkeitsbeschränkung (Z 274 unter Z 123)',o:()=>[['','keine'],['10','10 km/h'],['20','20 km/h'],['30','30 km/h'],['40','40 km/h']],w:a=>a.ort==='B'&&a.dauer==='lang'},
 {k:'twoWay',l:'Gegenverkehr vorhanden (Zeichen auch für die Gegenrichtung)',t:'check',w:a=>a.ort!=='D'&&!kreisArt(a)}
];
const kreisArt=a=>a.ort==='D'?undefined:RPX(decide(a).plan).kr;
function rest(a){return (+a.fb||0)-(+a.ab||0)}
function needsReg(a){return a.ort==='B'&&!a.rpx&&a.dauer==='lang'&&a.bereich==='fahrbahn'&&a.fbtyp==='zwei'&&a.mass==='auto'&&rest(a)<MIN.B.beg.min}
/* Drei- und vierstreifige Regelpläne brauchen die ganze Fahrbahnbreite: passend vorbelegen, beim Wechsel zurück die alte Breite einsetzen */
function breitePassend(a){
 const n=streifen(decide(a).plan,a),vor=a.fbVor;
 if(vor!=null&&vor>=n*2.75){a.fb=vor;delete a.fbVor}
 if(n&&(+a.fb||0)<n*2.75){a.fbVor=vor??a.fb;a.fb=n*3.25}
}
const streifen=(plan,a)=>{const n=RPX(plan).n||0;return n&&a.ort==='B'&&!a.twoWay&&n<4?2:n};
function renderAssistForm(){
 const a=PR.assist;const f=$('#a-form');let h='';
 for(const d of AF){if(d.w&&!d.w(a))continue;const lbl=typeof d.l==='function'?d.l(a):d.l;
  if(d.o){const os=d.o(a);if(!os.some(x=>x[0]===a[d.k]))a[d.k]=os[0][0];h+=`<label>${esc(lbl)}<select id="as-${d.k}" data-ak="${d.k}">${opt(os,a[d.k])}</select></label>`}
  else if(d.t==='num')h+=`<label>${esc(lbl)}<input type="number" step="0.05" min="0" id="as-${d.k}" data-ak="${d.k}" value="${esc(a[d.k])}"></label>`;
  else if(d.t==='check')h+=`<label class="ck"><input type="checkbox" id="as-${d.k}" data-ak="${d.k}" ${a[d.k]?'checked':''}> ${esc(lbl)}</label>`}
 f.innerHTML=h;
 f.querySelectorAll('[data-ak]').forEach(el=>el.addEventListener('change',()=>{const k=el.dataset.ak;a[k]=el.type==='checkbox'?el.checked:el.type==='number'?parseFloat(el.value)||0:el.value;a.dz=null;if(k==='fb')delete a.fbVor;else breitePassend(a);renderAssistForm();renderAssistResult();autosave();renderChecks()}));
}
function decide(a){
 const r={plan:null,why:[],st:[],hints:[],gen:undefined,alt:null};
 const M=MIN[a.ort==='C'?'C':'B'];
 const chk=(v,m,lbl)=>{if(!m)return;const lim=m.exc??m.min;if(v+1e-6<lim)r.st.push(['err',`${lbl||m.label}: ${nf(v)} m – Mindestmaß ${nf(m.min)} m${m.exc?' (Ausnahme '+nf(m.exc)+' m)':''} unterschritten`,m.src]);else if(v+1e-6<m.min)r.st.push(['warn',`${lbl||m.label}: ${nf(v)} m – nur ${m.excNote||'ausnahmsweise'} zulässig (Regel ${nf(m.min)} m)`,m.src]);else r.st.push(['ok',`${lbl||m.label}: ${nf(v)} m ≥ ${nf(m.min)} m`,m.src])};
 const fin=()=>{const rp=RP[r.plan];if(r.gen===undefined)r.gen=rp?rp[3]:null;const X=RPX(r.plan);
  if(r.plan==='B I/2')r.vz=!!a.v208;
  if(X.sg!=null)r.lza=true;
  if(X.e)r.hints.push('Engstelle einschließlich der Querabsperrungen max. 50 m; sonst Lichtzeichenanlage (RSA 21 Teil B 2.3.4 bzw. Teil C 2.3.3).');
  if(X.k)r.hints.push('Leitkegel nur bei Tageslicht; bei Dunkelheit wie eine Arbeitsstelle längerer Dauer absichern.');
  return r};
 const planRest=()=>{const X=RPX(r.plan);if(X.r&&(+a.fb||0)>0)chk(rest(a),{min:X.r,label:'Restfahrbahn lt. Regelplan '+r.plan,src:'Regelplan '+r.plan}) };
 if(a.ort==='D'){r.why.push('Arbeitsstellen an Autobahnen (Teil D) bildet diese App nicht ab – dort plant in der Regel die Autobahn GmbH mit eigenen Vorgaben.');return r}
 if(a.ort==='C'){
  r.plan=a.cplan||(a.dauer==='kurz'?'C II/1':'C I/4');planRest();
  r.hints.push('Teil C: Z 123 in der Regel 400 m vor dem Bezugspunkt (Beginn der Einengung), danach die weiteren Zeichen im Abstand von je 100 m (RSA 21 Teil C 2.1). Verkehrszeichen außerorts mit 1,50 m Seitenabstand aufstellen (Teil A 2.3).');
  return fin()}
 const rs=rest(a);
 if(a.rpx){r.plan=a.rpx;r.why.push('Regelplan direkt gewählt.');planRest();return fin()}
 const beg=(plan,v,altPlan)=>{ // Regelpläne zeigen 6,00 m, Teil B 2.2.2 (3) nennt 5,70 m
  if(v>=6-1e-6){chk(v,BEG6);return true}
  if(v>=MIN.B.beg.min-1e-6){r.st.push(['warn',`Restfahrbahn ${nf(v)} m: Regelplan ${plan} zeigt mind. 6,00 m; Teil B 2.2.2 (3) lässt Begegnungsverkehr ab 5,70 m zu. Abweichung auf dem Plan kennzeichnen und mit der Behörde abstimmen – sonst ${altPlan}.`,'RSA 21 Teil B 2.2.2 / Regelplan '+plan]);return true}
  return false};
 if(a.dauer==='kurz'){
  if(a.kurz==='schiene')r.plan='B IV/3';else if(a.kurz==='kreisel')r.plan='B IV/4';
  else if(beg('B IV/1',rs,'B IV/2')){r.plan='B IV/1';r.why.push(`Restfahrbahn ${nf(rs)} m → Begegnungsverkehr bleibt möglich.`)}
  else{r.plan='B IV/2';r.why.push(`Restfahrbahn ${nf(rs)} m < 6,00 m → B IV/2: nur auf Straßen mit zulässiger Höchstgeschwindigkeit bis 50 km/h.`);chk(rs,M.wech)}
  r.why.push('Arbeitsstelle kürzerer Dauer: Leitkegel mind. 0,50 m hoch bei Tageslicht (RSA 21 Teil B 3.2).');
  return fin()}
 if(a.bereich==='schiene'){r.plan='B III/1';return fin()}
 if(a.bereich==='gehrad'){
  switch(a.gr){
   case 'geh_notweg':{const nw=+a.nw||0;const rf=(+a.fb||0)-nw-.5;r.rf=rf;
    if(beg('B II/4',rf,'B II/9')){r.plan='B II/4';r.why.push(`Restfahrbahn neben Notweg und Leitbaken ≈ ${nf(rf)} m (Fahrbahn − Notweg − 0,50 m) → geringe Einengung.`)}
    else{r.plan='B II/9';r.why.push(`Restfahrbahn neben Notweg und Leitbaken ≈ ${nf(rf)} m (Fahrbahn − Notweg − 0,50 m) → deutliche Einengung, Engstelle max. 50 m.`);chk(rf,M.wech)}
    chk(nw,MIN.B.geh,'Notweg für Fußgänger');break}
   case 'geh_eng':{const gr=(+a.gw||0)-(+a.ab||0);r.plan=null;r.own='Kein Regelplan – Gehweg eingeengt';r.gen='aussen';r.why.push('Bleibt die Mindestbreite des Gehwegs erhalten, genügt eine Absperrung der Arbeitsstelle mit Absperrschrankengittern; als Verkehrszeichenplan einreichen.');chk(gr,MIN.B.geh,'Restbreite Gehweg');if(gr<MIN.B.geh.exc)r.hints.push('Mindestbreite nicht einzuhalten → Gehweg sperren und Notweg anlegen (B II/4 bzw. B II/9).');return r}
   case 'rad_parallel':r.plan='B II/1';break;
   case 'rad_gem':r.plan='B II/2';break;
   case 'rad_nbp':r.plan='B II/3';break;
   case 'gehrad_verschwenk':r.plan='B II/7';break;
   case 'gehrad_halb':r.plan='B II/8';planRest();break;
   case 'halb_lza':r.plan='B II/5';planRest();break;
   case 'halb_lza_fuss':r.plan='B II/6';planRest();break;
   case 'tunnel':r.plan='B II/10';planRest();break;
  }
  if(['rad_parallel','rad_gem','rad_nbp'].includes(a.gr))r.st.push(['info','Restbreiten von Rad- und Gehweg nach dem Zeichnen mit „Restbreite bemaßen“ prüfen (Radweg ≥ 1,50 m, Gehweg ≥ 1,30 m, gemeinsamer Geh- und Radweg ≥ 2,50 m).','RSA 21 Teil B 2.4.2']);
  return fin()}
 if(a.mass==='voll'){r.plan='B I/15';r.why.push('Vollsperrung: Umleitung nach den Richtlinien für Umleitungsbeschilderung (RUB) planen und als Umleitungsplan beifügen.');return fin()}
 if(a.fbtyp==='gering'){
  if(beg('B I/1',rs,'B I/2')){r.plan='B I/1';r.why.push(`Restfahrbahn ${nf(rs)} m → Begegnungsverkehr möglich, geringe Einengung.`)}
  else{r.plan='B I/2';r.why.push(`Restfahrbahn ${nf(rs)} m < 6,00 m → deutliche Einengung, Wechselverkehr nach § 6 StVO.`);chk(rs,M.wech)}
  return fin()}
 if(a.fbtyp==='vier'){r.plan={rechts_seiten:'B I/9',links_seiten:'B I/10',rechts:'B I/11',links:'B I/12',richtung:'B I/13'}[a.mass];if(r.plan==='B I/11')r.st.push(['info','Verbleibende Fahrstreifen mit „Restbreite bemaßen“ prüfen (je ≥ 3,00 m, Ausnahme 2,85 m).','RSA 21 Teil B 2.2.2']);return fin()}
 switch(a.mass){
  case 'behelf':r.plan='B I/4';break;
  case 'mitte':r.plan='B I/7';break;
  case 'beidseitig':r.plan='B I/8';planRest();break;
  case 'einmuendung':r.plan=a.fuss?'B I/19':'B I/18';r.lza=true;planRest();break;
  case 'kreisel':r.plan='B I/16';planRest();break;
  case 'kreisel_voll':r.plan='B I/17';planRest();break;
  default:
   if(rs>=MIN.B.beg.min){r.plan='B I/3';r.why.push(`Restfahrbahn ${nf(rs)} m ≥ 5,70 m → Begegnungsverkehr bleibt möglich (Fahrstreifen ≥ 3,00 m).`);chk(rs,M.beg)}
   else{r.why.push(`Restfahrbahn ${nf(rs)} m < 5,70 m → halbseitige Sperrung mit Regelung des Wechselverkehrs.`);chk(rs,M.wech);
    if(a.reg==='lza'){r.plan=a.fuss?'B I/6':'B I/5';r.lza=true}
    else if(a.reg==='einbahn')r.plan='B I/14';
    else{r.plan='B I/2';r.hints.push('Regelung nach § 6 StVO bzw. mit Z 208/Z 308 setzt eine Engstelle von max. 50 m voraus, die aus beiden Richtungen voll überschaubar ist und keinen nennenswerten Rückstau erzeugt (Teil B 2.3.4). Bei stärkerem Verkehr Lichtzeichenanlage (B I/5).')}}
 }
 return fin();
}
let lastRes=null;
function renderAssistResult(){
 const a=PR.assist;const r=decide(a);lastRes=r;const el=$('#a-res');
 const rp=r.plan&&RP[r.plan];const X=RPX(r.plan);
 if(!r.plan&&!r.own){el.innerHTML=r.why.length?`<div class="note">${esc(r.why.join(' '))}</div>`:'';return}
 const z=rp&&rp[1];if(a.dz==null&&z)a.dz=Math.round((z[0]+z[1])/2);
 const lim=LIM[a.ort==='C'?'C':'B'];
 const kegel=a.dauer==='kurz'||X.k;
 let h=`<div class="res"><div class="hd"><div class="rp">${esc(r.plan||'VZ-Plan')}</div><div class="rt">${esc(rp?rp[0]:r.own)}${r.alt?`<br><span style="font-weight:500">alternativ ${esc(r.alt)}: ${esc(RP[r.alt][0])}</span>`:''}</div></div><div class="bd">`;
 if(r.why.length)h+=`<ul>${r.why.map(w=>`<li>${esc(w)}</li>`).join('')}</ul>`;
 h+='<dl class="kv">';
 if(X.s)h+=`<dt>Beschilderung lt. Regelplan</dt><dd>${esc(X.s)}</dd>`;
 else if(z)h+=`<dt>Z 123 vor dem Bezugspunkt</dt><dd>${z[0]===z[1]?z[0]:z[0]+'–'+z[1]} m</dd>`;
 h+=`<dt>Längsabstand ${kegel?'Leitkegel':'Leitbaken'}</dt><dd>max. ${rp?rp[2]:lim.bake} m</dd>`;
 if(X.r)h+=`<dt>Restfahrbahn lt. Regelplan</dt><dd>mind. ${nf(X.r)} m</dd>`;
 if(a.tempo&&a.ort==='B'&&a.dauer==='lang')h+=`<dt>Geschwindigkeit</dt><dd>Z 274-${esc(a.tempo)} unter Z 123, Ende Z 278 hinter der Arbeitsstelle</dd>`;
 if(r.lza)h+='<dt>Regelung</dt><dd>Lichtzeichenanlage mit Haltlinien; Signalzeiten-, Signallage- und Phasenfolgeplan beifügen</dd>';
 if(r.vz)h+='<dt>Regelung</dt><dd>Z 208 / Z 308 in 0–10 m vor der Engstelle</dd>';
 if(X.tl)h+='<dt>Einsatz</dt><dd>nur bei Tageslicht</dd>';
 h+='</dl>';
 if(rp&&rp[4])h+=`<div class="st info">${esc(rp[4])}<small>lt. Regelplan ${esc(r.plan)} (RSA 21)</small></div>`;
 for(const [s,t,src] of r.st)h+=`<div class="st ${s}">${esc(t)}<small>${esc(src||'')}</small></div>`;
 for(const t of r.hints)h+=`<div class="note">${esc(t)}</div>`;
 if(r.gen){
  const land=r.gen==='land';
  h+=`<h3 style="margin-top:14px">Auf die Karte zeichnen</h3><div class="frm">${r.gen!=='voll'&&!land&&!(X.kr&&X.ch)?`<label>Abstand Z 123 vor dem Bezugspunkt (m)<input type="number" id="g-dz" min="0" step="1" value="${a.dz??''}"></label>`:''}${X.nm?'':`<label class="ck"><input type="checkbox" id="g-mir" ${a.mirror?'checked':''}> Arbeitsstelle am linken Rand (Zeichnung spiegeln)</label>`}</div><p class="small">${X.kr?`Nacheinander klicken: Mitte der Mittelinsel, ihren Rand, den Außenrand der Kreisfahrbahn, ${X.kr==='insel'?'Beginn und Ende des Arbeitsbereichs, dann jede Zufahrt':'dann jede Zufahrt, zuerst die '+(X.kr==='rand'?'mit der Arbeitsstelle':'gesperrte')}. Die Karte zeigt bei jedem Schritt an, was als Nächstes zu klicken ist.`:r.gen==='gehweg'||r.gen==='aussen'?'Klicke entlang des Bordsteins in Fahrtrichtung des angrenzenden Fahrstreifens; der Gehweg liegt rechts davon.':'Klicke entlang des Fahrbahnrands in Fahrtrichtung des angrenzenden Fahrstreifens, vom Beginn bis zum Ende des Arbeitsbereichs; '+(X.f==='seitenstreifen'?'der Seitenstreifen mit der Arbeitsstelle liegt rechts davon.':'die Arbeitsstelle liegt links davon in der Fahrbahn.')}${land?' Die Zeichen werden in 100-m-Schritten bis 400 m vor dem Bezugspunkt gesetzt – den Kartenausschnitt dafür groß genug wählen.':''}</p>`;
 }
 h+=`<div class="btns">${r.gen?'<button class="btn y" id="a-gen">Auf Karte aufziehen</button>':'<button class="btn" id="a-draw">Selbst zeichnen</button>'}<button class="btn" id="a-ant">In Antrag übernehmen</button></div>`;
 h+=`<p class="small">Vorschlag nach der Regelplan-Systematik der RSA 21. Regelpläne zeigen Standardfälle und sind an die Örtlichkeit anzupassen (Teil A 1.5 Abs. 3); die Eignung prüft die Straßenverkehrsbehörde.</p></div></div>`;
 el.innerHTML=h;
 if(X.nm)a.mirror=false;const gb=$('#a-gen');if(gb)gb.onclick=()=>{setTool(X.kr?'kreis':'gen');if(innerWidth<860)$('#map').scrollIntoView({behavior:'smooth'})};
 const db=$('#a-draw');if(db)db.onclick=()=>showTab('draw');
 const gd=$('#g-dz');if(gd)gd.onchange=e=>{a.dz=+e.target.value||0;autosave()};
 const gm=$('#g-mir');if(gm)gm.onchange=e=>{a.mirror=e.target.checked;autosave()};
 $('#a-ant').onclick=()=>{PR.antrag.rp=r.plan?(r.plan+(r.alt?' / '+r.alt:'')):'eigener Verkehrszeichenplan';PR.antrag.rp_mod=true;PR.antrag.lza=!!r.lza;PR.antrag.ortslage=a.ort==='B'?'innerorts':'außerorts';PR.antrag.geh=a.bereich==='gehrad'||/^B II/.test(r.plan||'');PR.antrag.nacht=PR.antrag.nacht||false;renderAntrag();autosave();showTab('antrag');toast('Regelplan in den Antrag übernommen')};
}
