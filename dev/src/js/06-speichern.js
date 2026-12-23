/* ---------- Speicherung ---------- */
/* Projekte, Vorlagen und Einstellungen liegen in der IndexedDB des Browsers. Nichts davon verlässt das Gerät.
   Ist die IndexedDB gesperrt (z. B. privates Fenster), bleibt alles nur bis zum Schließen im Speicher. */
const DBN='vzplaner'+(MODUS==='test'?'-test':'');
let dbP=null,speicherFluechtig=false;const ram={projects:new Map(),templates:new Map(),settings:new Map()};
function db(){return dbP=dbP||new Promise(res=>{let r;try{r=indexedDB.open(DBN,1)}catch(e){speicherFluechtig=true;return res(null)}
 r.onupgradeneeded=()=>{for(const s of ['projects','templates','settings'])r.result.createObjectStore(s,{keyPath:'id'})};
 r.onsuccess=()=>res(r.result);r.onerror=()=>{speicherFluechtig=true;res(null)}})}
async function dbDo(store,mode,fn){const d=await db();if(!d)return fn(null);return new Promise((res,rej)=>{const t=d.transaction(store,mode);const q=fn(t.objectStore(store));t.oncomplete=()=>res(q&&q.result);t.onerror=t.onabort=()=>rej(t.error||new Error('Speicherfehler'))})}
const dbGet=(s,id)=>dbDo(s,'readonly',o=>o?o.get(id):ram[s].get(id));
const dbAll=s=>dbDo(s,'readonly',o=>o?o.getAll():[...ram[s].values()]);
const dbPut=(s,v)=>dbDo(s,'readwrite',o=>{if(o)o.put(v);else ram[s].set(v.id,v)});
const dbDel=(s,id)=>dbDo(s,'readwrite',o=>{if(o)o.delete(id);else ram[s].delete(id)});

let saveT=0,geaendert=false,sperre=null,exportiert=false,thumbT=0;
const saveState=t=>{$('#savest').textContent=t};
function autosave(){if(exportiert)return;geaendert=true;saveState('Speichert …');clearTimeout(saveT);saveT=setTimeout(saveNow,500)}
const anzahl=p=>(p.objects||[]).length+(p.ph||[]).reduce((n,x)=>n+((x.objects||[]).length),0);
async function saveNow(){
 clearTimeout(saveT);if(!geaendert||exportiert)return;geaendert=false;
 const alt=saveNow.th&&saveNow.th.id===PR.id?saveNow.th.t:null;let th=alt;
 if(!alt||Date.now()-thumbT>8000){try{th=await thumb();thumbT=Date.now();saveNow.th={id:PR.id,t:th}}catch(_){}}
 try{await dbPut('projects',{id:PR.id,name:PR.name,ort:[PR.antrag.str,PR.antrag.ort].filter(Boolean).join(', '),n:anzahl(PR),t:Date.now(),th,data:JSON.stringify(PR)});
  saveState(speicherFluechtig?'Nur bis zum Schließen gespeichert':'Gespeichert')}
 catch(e){geaendert=true;saveState('Nicht gespeichert');toast('Speichern im Browser nicht möglich (Speicher voll?). Bitte als Projektdatei sichern.')}
}
addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveNow()});
addEventListener('pagehide',()=>saveNow());
addEventListener('beforeunload',e=>{if(geaendert){saveNow();e.preventDefault()}});

/* Ein Projekt ist immer nur in einem Tab offen, damit sich Tabs nicht gegenseitig überschreiben. */
async function belegen(id){
 if(!navigator.locks)return true;
 const nimm=()=>new Promise(res=>{navigator.locks.request(DBN+':'+id,{ifAvailable:true},l=>{if(!l){res(null);return}return new Promise(frei=>res(frei))}).catch(()=>res(()=>{}))});
 let f=await nimm();if(!f){await new Promise(r=>setTimeout(r,250));f=await nimm()}
 if(!f)return false;if(sperre)sperre();sperre=f;return true;
}
const merke=id=>{try{sessionStorage.setItem(DBN+'.offen',id);localStorage.setItem(DBN+'.zuletzt',id)}catch(_){}};
async function zeigeProjekt(p,fit){PR=p;undoS=[];redoS=[];bgStore.clear();selId=null;selIds.clear();merke(PR.id);afterLoad(fit);if(!fit&&PR.view)map.setView(PR.view.c,PR.view.z||18);undoBtns()}
async function openProject(id){
 if(id===PR.id&&sperre)return true;
 const r=await dbGet('projects',id);if(!r)return false;
 if(!await belegen(id)){toast('Dieses Projekt ist schon in einem anderen Tab geöffnet.');return false}
 await saveNow();await zeigeProjekt(JSON.parse(r.data),false);return true;
}
async function createProject(p,fit){await saveNow();const n=p||newProject();if(!p){const c=map.getCenter();n.view={c:[c.lat,c.lng],z:map.getZoom()};n.base=PR.base==='custom'?'bm_farbe':PR.base;await firmaIn(n,true)}
 await belegen(n.id);await zeigeProjekt(n,fit);geaendert=true;await saveNow()}
async function kopiere(id){const r=id===PR.id?{data:JSON.stringify(PR)}:await dbGet('projects',id);const p=JSON.parse(r.data);p.id=uid()+uid();p.name=(p.name||'Plan')+' (Kopie)';return p}

/* Projektübersicht */
async function projektDialog(willkommen){
 await saveNow();const L_=(await dbAll('projects')).sort((a,b)=>b.t-a.t);
 const datum=t=>new Date(t).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
 const karte=p=>`<div class="pcard ${p.id===PR.id?'cur':''}" data-id="${p.id}"><button class="th" data-a="open" aria-label="${esc(p.name)} öffnen">${p.th?`<img src="${p.th}" alt="">`:''}</button><div class="tx"><b>${esc(p.name||'Ohne Namen')}</b><span>${esc(p.ort||'')}${p.ort?' · ':''}${p.n} Objekte<br>${datum(p.t)}</span></div><div class="ac"><button data-a="open">Öffnen</button><button data-a="copy">Duplizieren</button><button data-a="del">Löschen</button></div></div>`;
 const intro=willkommen?`<h2>Willkommen beim Verkehrszeichenplaner</h2><p class="lead">Verkehrszeichenpläne für Baustellen nach RSA 21, vom Regelplan bis zum PDF für die Behörde.</p><div class="steps"><div><b>1. Ort finden</b>Adresse suchen oder eigenen Lageplan importieren.</div><div><b>2. Regelplan aufziehen</b>Im Assistenten die Lage beschreiben und am Bordstein entlang klicken.</div><div><b>3. Prüfen und ausgeben</b>Hinweise abarbeiten, Antrag ausfüllen, PDF erstellen.</div></div><p class="small">Pläne und Antragsdaten bleiben in deinem Browser. Sichere wichtige Projekte zusätzlich als Datei. Die App ist eine Planungshilfe: Die Anordnung trifft die Straßenverkehrsbehörde.</p>`:
  `<div class="phead"><h2>Projekte</h2><button class="btn" id="pj-exp">Alle sichern</button><button class="btn" id="pj-imp">Datei öffnen</button><button class="btn y" id="pj-new">Neues Projekt</button></div><div class="pgrid">${L_.map(karte).join('')||'<p class="small">Noch keine Projekte.</p>'}</div>`;
 const v=await modal(intro,willkommen?[['Leeren Plan beginnen',null,'y'],['Beispiel ansehen','demo','']]:[['Schließen',null,'']],{wide:true,init(m,end){
  if(willkommen)return;
  $('#pj-new').onclick=()=>end('neu');$('#pj-imp').onclick=()=>{end(null);$('#f-open').click()};
  $('#pj-exp').onclick=async()=>{const alle=(await dbAll('projects')).map(p=>JSON.parse(p.data));await saveFile(JSON.stringify({vzplaner:'sicherung',stand:new Date().toISOString(),projekte:alle}),'Verkehrszeichenplaner Sicherung '+todayISO()+'.json')};
  m.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>end([b.dataset.a,b.closest('[data-id]').dataset.id]));
 }});
 if(v==='demo')return loadDemo();
 if(v==='neu')return createProject();
 if(!Array.isArray(v))return;
 const [a,id]=v;
 if(a==='open'){await openProject(id);return}
 if(a==='copy'){await createProject(await kopiere(id));toast('Kopie angelegt und geöffnet');return}
 if(a==='del'){const p=L_.find(x=>x.id===id);if(await frage('Projekt löschen',`„${p.name}“ endgültig aus diesem Browser löschen?`,'Löschen','r')){
  if(id!==PR.id){if(navigator.locks){const q=await navigator.locks.query();if(q.held.some(l=>l.name===DBN+':'+id)){toast('Das Projekt ist in einem anderen Tab geöffnet.');return projektDialog()}}await dbDel('projects',id)}
  else{geaendert=false;clearTimeout(saveT);await dbDel('projects',id);await zeigeUndBelege()}}
  return projektDialog()}
}
async function zeigeUndBelege(){const p=newProject();await firmaIn(p,true);await belegen(p.id);await zeigeProjekt(p,false);geaendert=true;await saveNow()}

/* Dateien */
async function saveFile(data,name){
 try{const blob=data instanceof Blob?data:new Blob([data],{type:'application/octet-stream'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);toast('Download gestartet: '+name)}catch(e){toast('Download in dieser Ansicht nicht möglich')}
}
const fileBase=()=>(PR.name||'Verkehrszeichenplan').replace(/[^A-Za-z0-9ÄÖÜäöüß _.-]+/g,' ').replace(/\s+/g,' ').trim()||'Verkehrszeichenplan';
async function ladeDatei(f){
 const d=JSON.parse(await f.text());
 if(d.vzplaner==='sicherung'&&Array.isArray(d.projekte)){const da=new Set((await dbAll('projects')).map(p=>p.id));let n=0;for(const p of d.projekte){if(!p||!Array.isArray(p.objects))continue;if(da.has(p.id)){p.id=uid()+uid();p.name+=' (Sicherung)'}await dbPut('projects',{id:p.id,name:p.name,ort:'',n:anzahl(p),t:Date.now(),th:null,data:JSON.stringify(p)});n++}toast(n+' Projekte übernommen');return projektDialog()}
 if(!d||!Array.isArray(d.objects))throw new Error('keine Projektdatei des Verkehrszeichenplaners');
 const p=normal(d);if(!p.id||await dbGet('projects',p.id))p.id=uid()+uid();
 await createProject(p,true);toast('Projekt geöffnet: '+p.name);
}
/* Ältere Projektstände auf das aktuelle Format bringen */
function normal(p){
 const n=newProject();
 p.id=p.id||n.id;p.ui=Object.assign(n.ui,p.ui||{});p.ui.lay=p.ui.lay||{};p.print=Object.assign(n.print,p.print||{});p.assist=Object.assign(n.assist,p.assist||{});p.antrag=p.antrag||{};p.custom=p.custom||n.custom;
 if(!Array.isArray(p.ph)||!p.ph.length){p.ph=n.ph;p.pi=0;if(p.antrag.phase)p.ph[0].name=p.antrag.phase}
 p.pi=Math.min(Math.max(0,p.pi|0),p.ph.length-1);p.v=2;
 [p.objects,...p.ph.map(x=>x.objects||[])].forEach(l=>l.forEach(migrate));
 return p;
}

/* ---------- Firmenprofil ---------- */
const FIRMA=[['firma','Firma'],['f_adr','Anschrift'],['f_ap','Ansprechpartner/in'],['f_tel','Telefon'],['f_mail','E-Mail'],['v_name','Verantwortliche Person Verkehrssicherung'],['v_tel','Telefon (jederzeit erreichbar)'],['v_mvas','MVAS-Nachweis vom','date'],['vv_name','Vertreter/in'],['vv_tel','Telefon Vertreter/in'],['verf','Planverfasser'],['bh','Auftraggeber / Bauherr'],['bh_adr','Anschrift Auftraggeber']];
let firma={id:'firma'};
async function firmaIn(p,leer){for(const [k] of FIRMA)if(firma[k]&&(!leer||!p.antrag[k]))p.antrag[k]=firma[k]}
async function firmaDialog(){
 let logo=firma.logo||'';
 const zeig=()=>{$('#fi-logo').innerHTML=logo?`<img src="${logo}" alt="Logo" style="max-height:54px;max-width:200px;background:#fff;padding:4px;border-radius:4px">`:'<span class="small">Kein Logo</span>'};
 const v=await modal(`<h2>Firmenprofil</h2><p class="small">Neue Projekte übernehmen diese Angaben in den Antrag. Das Logo steht im Plankopf und auf dem Antrag. Gespeichert wird nur in diesem Browser.</p><div class="frm">${FIRMA.map(([k,l,t])=>`<label>${esc(l)}<input type="${t||'text'}" data-fk="${k}" value="${esc(firma[k]||PR.antrag[k]||'')}"></label>`).join('')}<div class="fl">Logo<div id="fi-logo"></div></div><div class="btns" style="margin:0"><button class="btn" id="fi-up">Logo wählen</button><button class="btn" id="fi-rm">Logo entfernen</button></div></div>`,[['Speichern','ok','y'],['Abbrechen',null,'']],{init(m){
  zeig();$('#fi-up').onclick=()=>$('#f-logo').click();$('#fi-rm').onclick=()=>{logo='';zeig()};
  $('#f-logo').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const img=await loadImg(URL.createObjectURL(f));const k=Math.min(1,900/Math.max(img.naturalWidth,img.naturalHeight));const c=document.createElement('canvas');c.width=Math.round(img.naturalWidth*k);c.height=Math.round(img.naturalHeight*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);logo=c.toDataURL('image/png');zeig()}catch(_){toast('Bild konnte nicht gelesen werden')}};
 }});
 if(v!=='ok')return;
 const n={id:'firma',logo};document.querySelectorAll('[data-fk]').forEach(i=>{n[i.dataset.fk]=i.value.trim()});firma=n;await dbPut('settings',n);
 snap();await firmaIn(PR,true);renderAntrag();refresh();toast('Firmenprofil gespeichert');
}
