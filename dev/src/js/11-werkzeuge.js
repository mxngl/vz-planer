/* ---------- Werkzeuge ---------- */
const TOOLS=[
 {id:'select',l:'Auswählen',i:'<path d="M6 3l12 9-5 1 3 7-3 1-3-7-4 4z" fill="currentColor"/>'},
 {id:'road',l:'Straße skizzieren',i:'<rect x="3" y="4" width="18" height="16" rx="1" fill="#bbb"/><path d="M12 5v3M12 11v3M12 17v2" stroke="#fff" stroke-width="2"/>'},
 {id:'area',l:'Arbeitsbereich',i:'<path d="M4 6h16v12H4z" fill="#f7b500" stroke="#111"/>'},
 {id:'notweg',l:'Notweg / Fläche',i:'<path d="M4 6h16v12H4z" fill="#56c27b" stroke="#1b7a3c" stroke-dasharray="3 2"/>'},
 {id:'baken',l:'Leitbaken-Reihe',i:'<g fill="#fff" stroke="#c1121c" stroke-width="2.5"><circle cx="5" cy="17" r="2.5"/><circle cx="12" cy="12" r="2.5"/><circle cx="19" cy="7" r="2.5"/></g>'},
 {id:'kegel',l:'Leitkegel-Reihe',i:'<g fill="#ff6a1a" stroke="#8a0d14"><path d="M5 19l2-6 2 6zM11 15l2-6 2 6zM17 11l2-6 2 6z"/></g>'},
 {id:'schranke',l:'Absperrschranke (Fahrbahn)',i:'<path d="M3 12h18" stroke="#c1121c" stroke-width="6"/><path d="M3 12h18" stroke="#fff" stroke-width="6" stroke-dasharray="4 4"/>'},
 {id:'gitter',l:'Absperrschrankengitter (Geh-/Radweg)',i:'<path d="M3 12h18" stroke="#c1121c" stroke-width="4"/><path d="M3 12h18" stroke="#fff" stroke-width="4" stroke-dasharray="3 3"/><path d="M3 12h18" stroke="#111" stroke-width="1"/>'},
 {id:'mark',l:'Gelbe Markierung',i:'<path d="M3 18L21 6" stroke="#efb000" stroke-width="4"/>'},
 {id:'lsa',l:'Baustellenampel (LZA)',i:'<rect x="8" y="2" width="8" height="20" rx="2" fill="#111"/><circle cx="12" cy="7" r="2" fill="#c1121c"/><circle cx="12" cy="12" r="2" fill="#f7b500"/><circle cx="12" cy="17" r="2" fill="#1a9e45"/>'},
 {id:'route',l:'Umleitungsstrecke',i:'<path d="M4 20V8h13" fill="none" stroke="#7a1fa2" stroke-width="4"/><path d="M15 3l6 5-6 5z" fill="#7a1fa2"/>'},
 {id:'dim',l:'Restbreite bemaßen',i:'<path d="M4 12h16M4 8v8M20 8v8" stroke="currentColor" stroke-width="2"/>'},
 {id:'text',l:'Text',i:'<text x="12" y="17" text-anchor="middle" font-size="15" font-weight="700" fill="currentColor">T</text>'},
 {id:'measure',l:'Messen',i:'<path d="M3 16l13-13 5 5-13 13z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7 12l2 2M10 9l2 2M13 6l2 2" stroke="currentColor" stroke-width="1.5"/>'}
];
const TDEF={road:{min:2,hint:'Mittellinie der Straße klicken. An anderen Straßen rastet sie ein und wird verbunden. Doppelklick/Enter beendet.'},area:{min:3,hint:'Eckpunkte des Arbeitsbereichs klicken. Doppelklick/Enter schließt die Fläche.'},notweg:{min:3,hint:'Eckpunkte der Fläche klicken. Doppelklick/Enter schließt.'},baken:{min:2,hint:'Linie der Leitbaken klicken – Baken werden im zulässigen Abstand verteilt.'},kegel:{min:2,hint:'Linie der Leitkegel klicken.'},schranke:{min:2,hint:'Linie der Absperrschranke klicken.'},gitter:{min:2,hint:'Linie des Absperrschrankengitters klicken.'},mark:{min:2,hint:'Verlauf der gelben Markierung klicken.'},dim:{min:2,n:2,hint:'Zwei Punkte quer zur Fahrbahn klicken (z. B. Leitbake bis Bordstein).'},measure:{min:2,n:2,hint:'Zwei Punkte klicken – Abstand wird angezeigt.'},calib:{min:2,n:2,hint:'Zwei Punkte im Bild mit bekanntem Abstand klicken.'},kreis:{min:3},gen:{min:2,hint:'Entlang des Fahrbahnrands bzw. Bordsteins in Fahrtrichtung klicken (Anfang → Ende der Arbeitsstelle). Doppelklick/Enter beendet.'},sign:{pt:true},lsa:{pt:true,hint:'Standort der Baustellenampel klicken.'},text:{pt:true,hint:'Position des Textes klicken.'},route:{min:2,hint:'Umleitung in Fahrtrichtung klicken: auf der Zufahrt vor dem ersten Abbiegen beginnen, an jeder Kreuzung mit Richtungswechsel klicken. Doppelklick/Enter beendet und setzt die Zeichen.'},vorlage:{hint:'Einfügepunkt der Vorlage klicken.'}};
function setTool(t){
 tool=typeof t==='string'?{id:t}:t;draft=[];draftLayer.clearLayers();if(tool.id!=='select'&&selIds.size)select(null);
 const d=TDEF[tool.id]||{};
 $('#map').classList.toggle('drawing',tool.id!=='select');
 document.querySelectorAll('#tools button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tool===tool.id)));
 document.querySelectorAll('.lgrid button').forEach(b=>b.setAttribute('aria-pressed',String(tool.id==='sign'&&b.dataset.code===tool.code)));
 const h=$('#hint');
 if(tool.id==='select'){h.hidden=true}else{h.hidden=false;$('#hint-t').textContent=tool.id==='kreis'?kreisSchritt(kreisPlan(),0):tool.id==='sign'?`Z ${tool.code==='ZZ'?'(Zusatzzeichen)':tool.code} ${CATM[tool.code]?CATM[tool.code].name:''}: Standort klicken. Danach mit dem gelben Griff oder Taste R drehen.`:(d.hint||'');$('#hint-done').hidden=!(d.min&&!d.n)}
 renderHandles();
 if(tool.id==='select'){auswahl().forEach(redrawObj)}
}
function snapLL(e){
 if(!PR.ui.snap)return [e.latlng.lat,e.latlng.lng];
 const cp=e.containerPoint;let best=null,bd=13;
 const test=q=>{const p=map.latLngToContainerPoint(q);const d=p.distanceTo(cp);if(d<bd){bd=d;best=q}};
 for(const o of PR.objects){if(o.pts)o.pts.forEach(test);if(o.ll)test(o.ll)}
 for(const q of draft)test(q);
 if(!best&&tool.id==='road'){for(const o of PR.objects)if(o.type==='road'&&!o.solo&&sichtbar(o))for(let i=1;i<o.pts.length;i++){const a=map.latLngToContainerPoint(o.pts[i-1]),b=map.latLngToContainerPoint(o.pts[i]),q=L.LineUtil.closestPointOnSegment(cp,a,b),d=q.distanceTo(cp);if(d<bd){bd=d;const v=xy(o.pts[i],o.pts[i-1]),z=xy([e.latlng.lat,e.latlng.lng],o.pts[i-1]);best=toLL(mul(v,Math.max(0,Math.min(1,(z[0]*v[0]+z[1]*v[1])/(v[0]**2+v[1]**2||1)))),o.pts[i-1])}}}
 return best?[best[0],best[1]]:[e.latlng.lat,e.latlng.lng];
}
function drawDraft(cur){
 draftLayer.clearLayers();if(tool.id==='kreis'&&!draft.length)$('#hint-t').textContent=kreisSchritt(kreisPlan(),0);if(!draft.length)return;
 if(tool.id==='kreis'){drawKreisDraft(cur);return}
 const pts=cur?[...draft,[cur.lat,cur.lng]]:draft;
 const closed=['area','notweg'].includes(tool.id);
 const col=tool.id==='gen'?'#0a6fd6':'#141414';
 if(closed&&pts.length>2)L.polygon(pts,{color:col,weight:2,dashArray:'5 5',fillOpacity:.1,interactive:false}).addTo(draftLayer);else L.polyline(pts,{color:col,weight:2.5,dashArray:'6 6',interactive:false}).addTo(draftLayer);
 draft.forEach(q=>L.circleMarker(q,{radius:4,color:col,fillColor:'#fff',fillOpacity:1,weight:2,interactive:false}).addTo(draftLayer));
 if(pts.length>1){const L_=plen(pts);$('#hint-t').textContent=(TDEF[tool.id]||{}).hint+'  Länge: '+nf(L_,1)+' m'}
}
map.on('click',e=>{
 if(tool.id==='select'){if(selIds.size&&!zug.eben&&!e.originalEvent.shiftKey)select(null);return}
 if(tool.id==='vorlage'){setzeVorlage([e.latlng.lat,e.latlng.lng],tool.objs);setTool('select');return}
 const q=snapLL(e);const d=TDEF[tool.id]||{};
 if(d.pt){placePoint(q);return}
 draft.push(q);drawDraft(null);
 if(d.n&&draft.length>=d.n)finishDraft();
});
map.on('mousemove',e=>{if(draft.length)drawDraft(e.latlng)});
map.on('dblclick',()=>{if(draft.length)finishDraft()});
map.on('moveend',()=>{const c=map.getCenter();PR.view={c:[c.lat,c.lng],z:map.getZoom()};autosave()});
function placePoint(q){
 snap();let o;
 if(tool.id==='sign'){o={id:uid(),type:'sign',code:tool.code,v:tool.v!=null?tool.v:defV(tool.code),st:'neu',ll:q,rot:tool.rot||0,size:2};if(tool.code==='ZZ')o.text='Mo–Fr 7–17 h'}
 else if(tool.id==='lsa')o={id:uid(),type:'lsa',ll:q,rot:tool.rot||0,label:''};
 else o={id:uid(),type:'text',ll:q,text:'Text',size:3};
 PR.objects.push(o);waehle(o.id);refresh();
}
async function finishDraft(){
 const pts=[];for(const q of draft){if(!pts.length||dist(pts.at(-1),q)>.05)pts.push(q)}
 const d=TDEF[tool.id]||{};const id=tool.id;
 if(pts.length<(d.min||2)){toast('Zu wenige Punkte');return}
 if(id==='kreis'){const f=kreisMasse(kreisPlan(),PR.assist,pts).f;if(f){toast(f);return}}
 draft=[];draftLayer.clearLayers();
 if(id==='measure'){const v=dist(pts[0],pts[1]);toast('Abstand: '+nf(v)+' m');$('#hint-t').textContent='Abstand: '+nf(v)+' m – weitere zwei Punkte klicken oder Esc.';return}
 if(id==='calib'){const meas=dist(pts[0],pts[1]);const v=await modal(`<h2>Kalibrieren</h2><p>Gemessener Abstand im Bild: <b>${nf(meas)} m</b>. Wie lang ist die Strecke in Wirklichkeit?</p><div class="frm"><label>Tatsächlicher Abstand (m)<input type="number" step="0.01" min="0.01" data-ret value="${meas.toFixed(2)}"></label></div>`,[['Übernehmen','__input','y'],['Abbrechen',null,'']]);
  const real=parseFloat(String(v||'').replace(',','.'));
  if(real>0&&PR.bg){snap();const f=real/meas;const p1=xy(pts[0],PR.bg.c);PR.bg.c=toLL(mul(p1,1-f),PR.bg.c);PR.bg.mpp*=f;await bgRebuild();refresh();toast('Maßstab gesetzt: '+nf(PR.bg.mpp*100)+' cm/Pixel')}
  setTool('select');return}
 if(id==='gen'){generate(pts);setTool('select');return}
 if(id==='kreis'){generateKreis(pts);setTool('select');return}
 snap();let o;
 const T=TEIL();
 switch(id){
  case 'road':o={type:'road',kind:'fahrbahn',w:6.5,mid:true,pts};break;
  case 'area':o={type:'area',kind:'arbeit',pts,label:'Arbeitsbereich'};break;
  case 'notweg':o={type:'area',kind:'notweg',pts,label:'Notweg'};break;
  case 'baken':o={type:'baken',kind:'605-10',max:LIM[T].bake,lamps:'jede',pts};break;
  case 'kegel':o={type:'baken',kind:'610-41',max:LIM[T].kegel,lamps:'keine',pts};break;
  case 'schranke':o={type:'schranke',kind:'fb',h:250,elem:2,lamps:'gelb',nl:'auto',pts};break;
  case 'gitter':o={type:'schranke',kind:'gitter',h:100,elem:2,lamps:'gelb',nl:'auto',pts};break;
  case 'mark':o={type:'mark',style:'voll',pts};break;
  case 'route':o=newRoute(pts);break;
  case 'dim':o={type:'dim',cat:'frei',pts};break;
 }
 o.id=uid();PR.objects.push(o);if(id==='route'){setRouteSigns(o);PR.antrag.umleitung=true;renderAntrag()}
 waehle(o.id);refresh();
 if(id==='dim')toast('Kategorie der Restbreite im Eigenschaftenfeld wählen');
}
