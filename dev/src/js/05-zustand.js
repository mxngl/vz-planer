/* ---------- Projektzustand ---------- */
/* PR ist das offene Projekt. PR.objects sind immer die Objekte der aktuellen Bauphase PR.ph[PR.pi];
   die Objekte der übrigen Bauphasen liegen in PR.ph[i].objects (bei der aktuellen steht dort null). */
function newProject(){return {v:2,id:uid()+uid(),name:'Neuer Verkehrszeichenplan',view:{c:[53.5503,10.0007],z:18},base:'bm_farbe',custom:{url:'',layer:'',wms:false,attr:''},objects:[],bg:null,cad:null,
 ph:[{id:uid(),name:'Bauphase 1',von:'',bis:'',objects:null,c:null}],pi:0,
 assist:{ort:'B',dauer:'lang',bereich:'fahrbahn',fbtyp:'zwei',mass:'auto',reg:'lza',fuss:false,gr:'geh_notweg',kurz:'einengung',creg:'vz',ckurz:'beschilderung',fb:6.5,ab:2.5,kb:2,gw:2.5,nw:1.5,tempo:'',twoWay:true,mirror:false,dz:null},
 antrag:{ort:'Hamburg',grund:'a1',datum:todayISO(),ortslage:'innerorts'},
 print:{mode:'auto',paper:'a3',scale:250,sym:8,frame:false,c:null},ui:{sym:34,labels:true,snap:true,lay:{}}}}
let PR=newProject();
let selId=null,selIds=new Set(),tool={id:'select'},draft=[];
let undoS=[],redoS=[];
// Der importierte Lageplan ist groß und ändert sich selten: im Verlauf nur einmal ablegen
const bgStore=new Map();
const pack=()=>JSON.stringify(PR,(k,v)=>{if((k==='src'||k==='lines')&&v&&(typeof v==='string'?v.length>2000:v.length>50)){let id=[...bgStore].find(([,x])=>x===v);if(!id){id=[uid(),v];bgStore.set(id[0],v)}return {$ref:id[0]}}return v});
const unpack=s=>JSON.parse(s,(k,v)=>v&&v.$ref&&bgStore.has(v.$ref)?bgStore.get(v.$ref):v);
function snap(){undoS.push(pack());if(undoS.length>80)undoS.shift();redoS.length=0;undoBtns()}
function undo(){if(!undoS.length)return toast('Nichts rückgängig zu machen');redoS.push(pack());PR=unpack(undoS.pop());afterLoad(false);undoBtns()}
function redo(){if(!redoS.length)return;undoS.push(pack());PR=unpack(redoS.pop());afterLoad(false);undoBtns()}
function undoBtns(){$('#b-undo').disabled=!undoS.length;$('#b-redo').disabled=!redoS.length}
const byId=id=>PR.objects.find(o=>o.id===id);
const TEIL=()=>PR.assist.ort==='C'?'C':'B';

/* Bauphasen */
const curPh=()=>PR.ph[PR.pi];
function gotoPhase(i){if(i===PR.pi||!PR.ph[i])return;const a=curPh();a.objects=PR.objects;a.c=PR.print.c;PR.pi=i;const b=curPh();PR.objects=b.objects||[];b.objects=null;PR.print.c=b.c||null;selId=null;selIds.clear()}
function renderPhases(){const s=$('#s-phase');s.innerHTML=PR.ph.map((p,i)=>`<option value="${i}" ${i===PR.pi?'selected':''}>${esc(p.name)}</option>`).join('');$('#x-ph-l').hidden=PR.ph.length<2}
function phaseDialog(){
 const zeile=(p,i)=>`<div class="tpl" data-i="${i}" style="grid-template-columns:minmax(0,1fr) 132px 132px auto"><input type="text" data-f="name" value="${esc(p.name)}" aria-label="Name"><input type="date" data-f="von" value="${esc(p.von||'')}" aria-label="von"><input type="date" data-f="bis" value="${esc(p.bis||'')}" aria-label="bis"><button class="btn r" data-del title="Bauphase löschen" ${PR.ph.length<2?'disabled':''}>Löschen</button></div>`;
 modal(`<h2>Bauphasen</h2><p class="small">Jede Bauphase hat ihren eigenen Plan. Karte, Lageplan und Antrag gelten für das ganze Projekt. Name und Zeitraum stehen im Plankopf.</p><div class="frm" id="ph-l">${PR.ph.map(zeile).join('')}</div><div class="btns"><button class="btn" id="ph-copy">Neue Bauphase als Kopie</button><button class="btn" id="ph-new">Neue leere Bauphase</button></div>`,[['Fertig',null,'y']],{wide:true,init(m,end){
  m.querySelectorAll('[data-f]').forEach(el=>el.onchange=()=>{snap();PR.ph[+el.closest('[data-i]').dataset.i][el.dataset.f]=el.value;renderPhases();refresh()});
  m.querySelectorAll('[data-del]').forEach(el=>el.onclick=async()=>{const i=+el.closest('[data-i]').dataset.i;end(null);if(!await frage('Bauphase löschen',`„${PR.ph[i].name}“ mit allen Objekten löschen?`,'Löschen','r'))return phaseDialog();snap();if(i===PR.pi)gotoPhase(i?i-1:1);PR.ph.splice(i,1);if(PR.pi>i)PR.pi--;afterLoad(false);phaseDialog()});
  const neu=kopie=>{snap();const o=kopie?clone(PR.objects):[];const g=new Map();o.forEach(x=>{x.id=uid();if(x.grp){if(!g.has(x.grp))g.set(x.grp,uid());x.grp=g.get(x.grp)}});PR.ph.push({id:uid(),name:'Bauphase '+(PR.ph.length+1),von:'',bis:'',objects:o,c:kopie?PR.print.c:null});gotoPhase(PR.ph.length-1);end(null);afterLoad(false);phaseDialog()};
  $('#ph-copy').onclick=()=>neu(true);$('#ph-new').onclick=()=>neu(false);
 }});
}
