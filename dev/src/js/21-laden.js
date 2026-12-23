/* ---------- Laden / Start ---------- */
function afterLoad(fit){
 $('#pname').value=PR.name||'';
 normal(PR);
 $('#ui-sym').value=PR.ui.sym;$('#ui-lbl').checked=PR.ui.labels;$('#ui-snap').checked=PR.ui.snap;
 $('#x-paper').value=PR.print.paper;$('#x-mode').value=PR.print.mode;if(!$('#x-scale').querySelector(`option[value="${PR.print.scale}"]`))$('#x-scale').insertAdjacentHTML('beforeend',`<option value="${PR.print.scale}">1:${PR.print.scale}</option>`);$('#x-scale').value=PR.print.scale;$('#x-sym').value=PR.print.sym;$('#x-frame').checked=!!PR.print.frame;
 if((PR.base||'bm_farbe')!==curBase)setBase(PR.base||'bm_farbe');
 renderPhases();planSicht();
 renderAssistForm();renderAssistResult();renderAntrag();bgRebuild().then(()=>refresh()).catch(()=>{});if(typeof cadRebuild==='function')cadRebuild();refresh();
 if(fit){const all=[];PR.objects.forEach(o=>{if(o.pts)all.push(...o.pts);if(o.ll)all.push(o.ll)});if(all.length)map.fitBounds(L.latLngBounds(all).pad(.25),{maxZoom:20});else if(PR.view)map.setView(PR.view.c,PR.view.z||18)}
}
async function start(){
 document.documentElement.dataset.theme=localStorage.getItem('vzplaner.theme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');
 document.querySelectorAll('#tabs button').forEach(b=>b.insertAdjacentHTML('afterbegin',ico(b.dataset.t)));
 for(const [id,k] of [['b-undo','undo'],['b-redo','redo'],['b-theme','theme'],['b-phase','edit']])$('#'+id).innerHTML=ico(k);$('#geo button').innerHTML=ico('search');
 $('#modus').hidden=MODUS!=='test';
 map.setView(PR.view.c,PR.view.z);renderTools();renderLib();
 firma=await dbGet('settings','firma')||firma;
 // Projekt der früheren Fassung (ein Plan im localStorage) einmalig übernehmen
 if(MODUS!=='test')try{const a=localStorage.getItem('vzplaner.projekt.v1');if(a){const p=normal(JSON.parse(a));if(p.objects.length||p.bg)await dbPut('projects',{id:p.id,name:p.name,ort:'',n:anzahl(p),t:Date.now(),th:null,data:JSON.stringify(p)});localStorage.setItem('vzplaner.projekt.v1.alt',a);localStorage.removeItem('vzplaner.projekt.v1');if(p.objects.length||p.bg)localStorage.setItem(DBN+'.zuletzt',p.id)}}catch(_){}
 let id=null;try{id=sessionStorage.getItem(DBN+'.offen')||localStorage.getItem(DBN+'.zuletzt')}catch(_){}
 const r=id&&await dbGet('projects',id);
 if(r&&await belegen(id))await zeigeProjekt(JSON.parse(r.data),false);
 else{const p=newProject();await firmaIn(p,true);await belegen(p.id);await zeigeProjekt(p,false);const n=(await dbAll('projects')).length;if(r)toast('Dein letztes Projekt ist in einem anderen Tab offen. Hier beginnt ein neues.');else if(n)projektDialog();else projektDialog(true)}
 clearTimeout(saveT);geaendert=false;saveState(speicherFluechtig?'Nur bis zum Schließen gespeichert':'Gespeichert');
 renderVorlagen();bereit=true;
}
let bereit=false;
