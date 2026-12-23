/* ---------- Auswahl & Eigenschaften ---------- */
/* selIds = alle markierten Objekte, selId = das zuletzt gewählte (für das Eigenschaftenfeld) */
const auswahl=()=>PR.objects.filter(o=>selIds.has(o.id));
function waehle(id){selId=id||null;selIds=new Set(id?[id]:[])}
function selectMany(ids){const alt=selIds;selIds=new Set(ids);selId=[...selIds].at(-1)||null;for(const id of new Set([...alt,...selIds])){const o=byId(id);if(o)redrawObj(o)}renderHandles();renderProps()}
function select(id,dazu,gruppe){
 if(!id)return selectMany([]);
 let ids=[id];const o=byId(id);if(gruppe&&o&&o.grp)ids=PR.objects.filter(x=>x.grp===o.grp&&frei(x)).map(x=>x.id);
 if(dazu){const n=new Set(selIds);if(n.has(id)&&!gruppe)ids.forEach(x=>n.delete(x));else ids.forEach(x=>n.add(x));return selectMany([...n])}
 selectMany(ids)}
const alleWaehlen=()=>selectMany(PR.objects.filter(o=>frei(o)&&o.type!=='road').map(o=>o.id));
function loescheAuswahl(){const n=selIds.size;if(!n)return;snap();PR.objects=PR.objects.filter(o=>!selIds.has(o.id)&&!selIds.has(o.rid));waehle(null);refresh();if(n>1)toast(n+' Objekte gelöscht (Strg+Z macht es rückgängig)')}
function aendereAuswahl(f){snap();auswahl().forEach(f);refresh()}

/* Zwischenablage: gilt auch für andere Projekte und Tabs dieses Browsers */
const CLIP=DBN+'.ablage';let maus=null;
map.on('mousemove',e=>{maus=[e.latlng.lat,e.latlng.lng]});map.on('mouseout',()=>{maus=null});
const mitte=objs=>{const c=L.latLngBounds(objs.flatMap(o=>o.pts||[o.ll])).getCenter();return [c.lat,c.lng]};
const relativ=objs=>{const m=mitte(objs);return objs.map(o=>{const c=clone(o);if(c.ll)c.ll=xy(c.ll,m);if(c.bp)c.bp=xy(c.bp,m);if(c.pts)c.pts=c.pts.map(q=>xy(q,m));return c})};
function einfuegen(rel,m){const g=new Map(),strecke=new Map(rel.filter(o=>o.type==='route').map(o=>[o.id,uid()])),neu=rel.map(o=>{const c=clone(o);c.id=strecke.get(o.id)||uid();if(c.rid&&!strecke.has(c.rid))delete c.rid;if(strecke.has(c.rid||o.id)){c.grp=strecke.get(c.rid||o.id);if(c.rid)c.rid=c.grp}else if(c.grp){if(!g.has(c.grp))g.set(c.grp,uid());c.grp=g.get(c.grp)}if(c.ll)c.ll=toLL(c.ll,m);if(c.bp)c.bp=toLL(c.bp,m);if(c.pts)c.pts=c.pts.map(q=>toLL(q,m));return c});for(const c of neu)if(c.zsig)c.zsig=routeSig(c);snap();PR.objects.push(...neu);selIds=new Set(neu.map(o=>o.id));selId=neu.at(-1).id;refresh();return neu}
function kopieren(still){const a=auswahl();if(!a.length)return false;try{localStorage.setItem(CLIP,JSON.stringify({o:relativ(a),m:mitte(a)}))}catch(_){toast('Kopieren nicht möglich');return false}if(!still)toast(a.length===1?'Objekt kopiert':a.length+' Objekte kopiert');return true}
function einsetzen(){let d=null;try{d=JSON.parse(localStorage.getItem(CLIP)||'null')}catch(_){}if(!d||!d.o.length)return toast('Zwischenablage ist leer');const c=map.getCenter();const m=maus||(map.getBounds().contains(d.m)?toLL([2,-2],d.m):[c.lat,c.lng]);einfuegen(d.o,m)}
function duplizieren(){const a=auswahl();if(a.length)einfuegen(relativ(a),toLL([2,-2],mitte(a)))}

/* Eigene Vorlagen */
async function vorlageSpeichern(){const a=auswahl();if(!a.length)return;const n=await modal(`<h2>Als Vorlage speichern</h2><p class="small">${a.length} ${a.length===1?'Objekt':'Objekte'}</p><div class="frm"><label>Name<input type="text" data-ret value="Neue Vorlage"></label></div>`,[['Speichern','__input','y'],['Abbrechen',null,'']]);if(!n)return;await dbPut('templates',{id:uid(),name:n,objs:relativ(a),t:Date.now()});await renderVorlagen();toast('Vorlage gespeichert')}
function setzeVorlage(m,objs){einfuegen(objs,m)}
async function renderVorlagen(){const L_=(await dbAll('templates')).sort((a,b)=>a.name.localeCompare(b.name,'de'));const el=$('#tpls');
 el.innerHTML=L_.map(t=>`<div class="tpl" data-id="${t.id}"><span>${esc(t.name)}</span><button class="btn" data-a="set">Einfügen</button><button class="btn r" data-a="del" aria-label="${esc(t.name)} löschen">Löschen</button></div>`).join('')||'<p class="small">Noch keine Vorlagen.</p>';
 el.querySelectorAll('[data-a]').forEach(b=>b.onclick=async()=>{const t=L_.find(x=>x.id===b.closest('[data-id]').dataset.id);if(b.dataset.a==='set')setTool({id:'vorlage',objs:t.objs});else if(await frage('Vorlage löschen',`„${t.name}“ löschen?`,'Löschen','r')){await dbDel('templates',t.id);renderVorlagen()}})}
const opt=(arr,v)=>arr.map(([k,l])=>`<option value="${esc(k)}" ${String(k)===String(v)?'selected':''}>${esc(l)}</option>`).join('');
function renderProps(){
 const box=$('#props');if(selIds.size>1)return propsMehrere(box);const o=byId(selId);
 if(!o){box.hidden=true;box.innerHTML='';return}
 let title='',body='';
 const meta=t=>`<div class="meta">${t}</div>`;
 switch(o.type){
  case 'sign':{title='Z '+esc(vzNo(o));const e=CATM[o.code];
   body+=`<label>Zeichen<select data-k="code">${opt(CAT.map(r=>[r[0],(r[0]==='ZZ'?'':r[0]+' – ')+r[1]]),o.code)}</select></label>`;
   if(e&&e.o.v)body+=`<label>Ausführung (VzKat-Unternummer)<select data-k="v">${opt(e.o.v.map(([sx,l])=>[sx,o.code+sx+(l?' – '+l:'')]),o.v||'')}</select></label>`;
   if(o.code==='ZZ')body+=`<div class="row2"><label>Angabe<input type="text" data-k="text" value="${esc(o.text||'')}"></label><label>VzKat-Nr.<input type="text" data-k="no" value="${esc(o.no||'')}" placeholder="z. B. 1042-33"></label></div>`;
   body+=`<label>Entfernung zum Bezugspunkt (Beschriftung im Plan, z. B. −60 m)<input type="text" data-k="dl" value="${esc(o.dl||'')}"></label>`;body+=rotRow(o)+`<div class="row2"><label>Größe (VwV-StVO)<select data-k="size">${opt([[1,'Größe 1 (70 %)'],[2,'Größe 2 (Regel)'],[3,'Größe 3']],o.size||2)}</select></label><label>Status<select data-k="st">${opt([['neu','Neu (anzuordnen)'],['bestand','Bestand, bleibt (grau)'],['abdecken','Bestand, abdecken']],o.st||'neu')}</select></label></div>`;
   if(!isZZ(o.code)){body+=`<div><div class="fl">Zusatzzeichen am selben Pfosten</div><div class="zzl">${(o.zz||[]).map((z,i)=>`<span>${esc(z.code==='ZZ'?(z.text||'Text'):vzNo(z))}<button data-zzdel="${i}" aria-label="Entfernen">×</button></span>`).join('')||'<span class="small">keine</span>'}</div><div class="row2" style="margin-top:6px"><select id="zz-add">${opt(CAT.filter(r=>r[2]==='Zusatzzeichen').map(r=>[r[0],r[0]==='ZZ'?'Eigene Angabe …':r[0]+' '+r[1]]),'1060-31')}</select><button class="btn" id="zz-addb">Hinzufügen</button></div></div>`}
   body+=`<label>Bemerkung<input type="text" data-k="note" value="${esc(o.note||'')}"></label>`;
   body+=meta(esc(signName(o))+(composite(o).ersatz?'<br><b style="color:var(--wa)">Ersatzdarstellung – amtliche BASt-Abbildung noch nicht geladen</b>':''));break}
  case 'lsa':title='Lichtzeichenanlage';body+=rotRow(o)+`<label>Bezeichnung<input type="text" data-k="label" value="${esc(o.label||'')}" placeholder="z. B. Signalgeber A"></label>`+meta('Transportable LZA nach RSA 21; Signalzeitenplan und Haltlinien (Z 294) gehören zum Antrag.');break;
  case 'text':title='Text';body+=`<label>Text<input type="text" data-k="text" value="${esc(o.text||'')}"></label><label>Schriftgröße im Plan (mm)<input type="number" min="1.5" max="12" step="0.5" data-k="size" value="${o.size||3}"></label>`;break;
  case 'road':{title='Straßenskizze';body+=`<label>Art<select data-k="kind">${opt(Object.entries(ROADST).map(([k,v])=>[k,v.n]),o.kind)}</select></label><label>Breite (m)<input type="number" step="0.05" min="0.5" data-k="w" value="${o.w}"></label>`+(o.kind==='fahrbahn'?`<label class="ck"><input type="checkbox" data-k="mid" ${o.mid?'checked':''}> Mittellinie zeigen</label>`:`<label class="ck"><input type="checkbox" data-k="oben" ${o.oben?'checked':''}> Über die Fahrbahn führen</label>`)+`<label>Eckausrundung an Einmündungen (m)<input type="number" step="0.5" min="0" max="30" data-k="er" value="${o.er??''}" placeholder="automatisch"></label><label class="ck"><input type="checkbox" data-k="solo" ${o.solo?'checked':''}> Nicht verbinden (Brücke, Unterführung)</label>`+meta('Länge '+nf(plen(o.pts),1)+' m');break}
  case 'area':title=(AREAST[o.kind]||{}).n||'Fläche';body+=`<label>Art<select data-k="kind">${opt(Object.entries(AREAST).map(([k,v])=>[k,v.n]),o.kind)}</select></label><label>Bezeichnung<input type="text" data-k="label" value="${esc(o.label||'')}"></label>`+meta('Fläche '+nf(areaM2(o.pts),1)+' m²');break;
  case 'baken':{const s=stations(o.pts,o.max);const T=TEIL();const lim=isKegel(o)?LIM[T].kegel:LIM[T].bake;title='Z '+esc(o.kind);
   body+=`<label>Art<select data-k="kind">${opt(Object.entries(BAKNAMES).map(([k,l])=>[k,k+' '+l]),o.kind)}</select></label><label>Max. Längsabstand (m) – Regel Teil ${T}: ${lim} m<input type="number" step="0.5" min="0.5" data-k="max" value="${o.max}"></label><label>Warnleuchten (gelbes Dauerlicht)<select data-k="lamps">${opt([['jede','an jeder Leitbake'],['enden','nur erste und letzte (Teil der Querabsperrung)'],['zweite','an jeder zweiten'],['keine','keine']],o.lamps)}</select></label>`+meta(`Länge ${nf(s.L,1)} m · <b>${s.pos.length} Stück</b> · tatsächlicher Abstand ${nf(s.sp,2)} m`);break}
  case 'schranke':{const inf=schrInfo(o);title=o.kind==='gitter'?'Absperrschrankengitter':'Absperrschranke';
   const hs=o.kind==='gitter'?[[100,'100 mm mit Tastleiste']]:[[250,'250 mm'],[100,'100 mm'],[500,'500 mm']];const ls=(+o.h===500?[1.6,2,2.4]:[0.8,1.2,1.6,2,2.4]).map(x=>[x,Math.round(x*1000)+' mm']);
   body+=`<label>Art<select data-k="kind">${opt([['fb','Absperrschranke Z 600 (Fahrbahn)'],['gitter','Absperrschranke Z 600, 100 mm als Gitter mit Tastleiste (Geh-/Radweg)']],o.kind)}</select></label><div class="row2"><label>Höhe<select data-k="h">${opt(hs,o.h)}</select></label><label>Elementlänge<select data-k="elem">${opt(ls,o.elem)}</select></label></div><div class="row2"><label>Warnleuchten<select data-k="lamps">${opt([['gelb','gelb'],['rot','rot'],['keine','keine']],o.lamps)}</select></label><label>Anzahl (leer = auto)<input type="number" min="0" step="1" data-k="nl" value="${o.nl&&o.nl!=='auto'?o.nl:''}" placeholder="${Math.max(o.lmin||0,inf.n+1)}"></label></div>`+meta(`<b>Z ${schrNo(o)}</b> · Länge ${nf(inf.L,1)} m · <b>${inf.n} Elemente</b> · ${inf.nl} Warnleuchten`+(o.lmin?` (mind. ${o.lmin} lt. Regelplan)`:''));break}
  case 'mark':title='Gelbe Markierung';body+=`<label>Art<select data-k="style">${opt(Object.entries(MARKN),o.style)}</select></label>`+meta('Länge '+nf(plen(o.pts),1)+' m');break;
  case 'dim':{const v=dist(o.pts[0],o.pts[1]);const st=dimStatus(o,v);title='Restbreite';body+=`<label>Kategorie<select data-k="cat">${opt(DIMCATS,o.cat)}</select></label>`+meta(`<b>${nf(v)} m</b>`+(st.m?` · Mindestmaß ${nf(st.m.min)} m${st.m.exc?' (Ausnahme '+nf(st.m.exc)+' m)':''} · ${st.s==='ok'?'eingehalten':st.s==='warn'?'nur als Ausnahme':'unterschritten'}<br><span class="small">${esc(st.m.src)}</span>`:''));break}
 }
 if(o.type==='route'){title='Umleitung '+esc(o.nr||'');body+=routeProps(o)}
 body+=`<div class="btns"><button class="btn" id="pp-dup">Duplizieren</button>${o.grp?'<button class="btn" id="pp-grp">Ganze Gruppe</button>':''}<button class="btn r" id="pp-del">Löschen</button></div>`;
 box.innerHTML=`<h3><span>${title}</span><button id="pp-x" aria-label="Schließen">×</button></h3><div class="pp">${body}</div>`;
 box.hidden=false;
 box.querySelectorAll('[data-k]').forEach(el=>{el.addEventListener('change',()=>{snap();const k=el.dataset.k;let v=el.type==='checkbox'?el.checked:el.value;if(['w','max','elem','size','rot','h'].includes(k))v=parseFloat(String(v).replace(',','.'))||0;if(k==='er')v=v===''?null:Math.max(0,Math.min(30,parseFloat(String(v).replace(',','.'))||0));if(k==='nl')v=el.value===''?'auto':Math.max(0,parseInt(el.value)||0);o[k]=v;if(k==='code'){o.v=defV(v);if(v==='ZZ'&&!o.text)o.text='Mo–Fr 7–17 h'}if(o.type==='schranke'){if(o.kind==='gitter')o.h=100;if(+o.h===500&&o.elem<1.6)o.elem=1.6}refresh()})});
 const r=$('#pp-rot');if(r){let taken=false;const setR=v=>{o.rot=((Math.round(v)%360)+360)%360;$('#pp-rotn').value=o.rot;r.value=o.rot;redrawObj(o);placeRotHandle(o)};r.addEventListener('input',()=>{if(!taken){snap();taken=true}setR(+r.value)});r.addEventListener('change',()=>{taken=false;refresh()});$('#pp-rotn').addEventListener('change',e=>{snap();setR(+e.target.value||0);refresh()});$('#pp-rl').onclick=()=>{snap();setR((o.rot||0)-15);refresh()};$('#pp-rr').onclick=()=>{snap();setR((o.rot||0)+15);refresh()}}
 box.querySelectorAll('[data-zzdel]').forEach(b=>b.onclick=()=>{snap();o.zz.splice(+b.dataset.zzdel,1);refresh()});
 const za=$('#zz-addb');if(za)za.onclick=async()=>{const c=$('#zz-add').value;let z={code:c,v:''};if(c==='ZZ'){const t=await modal('<h2>Zusatzzeichen</h2><div class="frm"><label>Text (max. 2 Zeilen)<input type="text" data-ret value="Mo–Fr 7–17 h"></label></div>',[['Übernehmen','__input','y'],['Abbrechen',null,'']]);if(!t)return;z.text=t}snap();o.zz=o.zz||[];o.zz.push(z);refresh()};
 if(o.type==='route')bindRouteProps(o);
 $('#pp-x').onclick=()=>select(null);
 $('#pp-del').onclick=loescheAuswahl;
 $('#pp-dup').onclick=duplizieren;
 const gb=$('#pp-grp');if(gb)gb.onclick=()=>select(o.id,false,true);
}
function rotRow(o){return `<div><div class="fl">Ausrichtung (° gegen Nord, Fuß zeigt zum Verkehr)</div><div class="rotrow"><button id="pp-rl" aria-label="15° links">⟲</button><input type="range" id="pp-rot" min="0" max="359" value="${Math.round(o.rot||0)}" aria-label="Drehung"><button id="pp-rr" aria-label="15° rechts">⟳</button><input type="number" id="pp-rotn" value="${Math.round(o.rot||0)}" aria-label="Grad"></div></div>`}
function moveSel(dx,dy){const f=q=>toLL([dx,dy],q);for(const o of auswahl()){if(o.ll)o.ll=f(o.ll);if(o.pts)o.pts=o.pts.map(f);if(o.bp&&selIds.size>1)o.bp=f(o.bp);redrawObj(o)}renderHandles();clearTimeout(moveSel.t);moveSel.t=setTimeout(refresh,400)}
function propsMehrere(box){
 const a=auswahl(),z=a.filter(o=>o.type==='sign'||o.type==='lsa');const gr=new Set(a.map(o=>o.grp||o.id)).size===1&&a[0].grp;
 box.innerHTML=`<h3><span>${a.length} Objekte</span><button id="pp-x" aria-label="Schließen">×</button></h3><div class="pp"><div class="meta">Ziehen oder Pfeiltasten verschieben alle gemeinsam.</div>${z.length?`<div><div class="fl">${z.length} Zeichen drehen</div><div class="btns" style="margin-top:4px"><button class="btn" id="pm-l">−15°</button><button class="btn" id="pm-r">+15°</button><button class="btn" id="pm-u">Umkehren</button></div></div>`:''}${z.some(o=>o.type==='sign')?`<label>Status der Zeichen<select id="pm-st">${opt([['','–'],['neu','Neu (anzuordnen)'],['bestand','Bestand, bleibt'],['abdecken','Bestand, abdecken']],'')}</select></label>`:''}<div class="btns"><button class="btn" id="pm-dup">Duplizieren</button><button class="btn" id="pm-g">${gr?'Gruppe auflösen':'Gruppieren'}</button><button class="btn" id="pm-t">Als Vorlage</button><button class="btn r" id="pm-del">Löschen</button></div></div>`;
 box.hidden=false;$('#pp-x').onclick=()=>select(null);
 const dreh=d=>aendereAuswahl(o=>{if(o.type==='sign'||o.type==='lsa')o.rot=(((+o.rot||0)+d)%360+360)%360});
 if(z.length){$('#pm-l').onclick=()=>dreh(-15);$('#pm-r').onclick=()=>dreh(15);$('#pm-u').onclick=()=>dreh(180)}
 const st=$('#pm-st');if(st)st.onchange=()=>{const v=st.value;if(v)aendereAuswahl(o=>{if(o.type==='sign')o.st=v})};
 $('#pm-dup').onclick=duplizieren;$('#pm-del').onclick=loescheAuswahl;$('#pm-t').onclick=vorlageSpeichern;
 $('#pm-g').onclick=()=>{const g=uid();aendereAuswahl(o=>{if(gr)delete o.grp;else o.grp=g})};
}
