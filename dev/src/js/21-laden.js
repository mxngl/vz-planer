/* ---------- Laden / Start ---------- */
function afterLoad(fit){
 $('#pname').value=PR.name||'';
 (PR.objects||[]).forEach(migrate);
 PR.ui=Object.assign({sym:34,labels:true,snap:true},PR.ui||{});PR.print=Object.assign({paper:'a3',scale:250,sym:8,frame:false,c:null},PR.print||{});PR.assist=Object.assign(newProject().assist,PR.assist||{});PR.antrag=PR.antrag||{};PR.custom=PR.custom||{url:'',layer:'',wms:false,attr:''};
 $('#ui-sym').value=PR.ui.sym;$('#ui-lbl').checked=PR.ui.labels;$('#ui-snap').checked=PR.ui.snap;
 $('#x-paper').value=PR.print.paper;if(!$('#x-scale').querySelector(`option[value="${PR.print.scale}"]`))$('#x-scale').insertAdjacentHTML('beforeend',`<option value="${PR.print.scale}">1:${PR.print.scale}</option>`);$('#x-scale').value=PR.print.scale;$('#x-sym').value=PR.print.sym;$('#x-frame').checked=!!PR.print.frame;
 if((PR.base||'bm_farbe')!==curBase)setBase(PR.base||'bm_farbe');
 selId=byId(selId)?selId:null;
 renderAssistForm();renderAssistResult();renderAntrag();bgRebuild().then(()=>refresh());refresh();
 if(fit){const all=[];PR.objects.forEach(o=>{if(o.pts)all.push(...o.pts);if(o.ll)all.push(o.ll)});if(all.length)map.fitBounds(L.latLngBounds(all).pad(.25),{maxZoom:20});else if(PR.view)map.setView(PR.view.c,PR.view.z||18)}
}
function start(hotData){
 let loaded=null;
 if(hotData&&hotData.p){try{loaded=JSON.parse(hotData.p)}catch(_){}}
 if(!loaded){try{const s=localStorage.getItem(LSKEY);if(s)loaded=JSON.parse(s)}catch(_){}}
 PR=loaded&&Array.isArray(loaded.objects)?loaded:newProject();
 map.setView(PR.view&&PR.view.c||[53.5503,10.0007],PR.view&&PR.view.z||18);
 setBase(PR.base||'bm_farbe');
 renderTools();renderLib();afterLoad(false);
}
