/* ---------- Seitenleiste ---------- */
function showTab(t){document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.t===t)));document.querySelectorAll('.pane').forEach(p=>p.classList.toggle('on',p.id==='p-'+t));if(t==='export')renderFrame()}
function renderTools(){$('#tools').innerHTML=TOOLS.map(t=>`<button data-tool="${t.id}" aria-pressed="${tool.id===t.id}"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">${t.i}</svg>${esc(t.l)}</button>`).join('');$('#tools').querySelectorAll('button').forEach(b=>b.onclick=()=>setTool(b.dataset.tool==='select'?'select':{id:b.dataset.tool}))}
function renderLib(){
 const q=($('#lib-q').value||'').toLowerCase().trim();const gr={};
 for(const r of CAT){if(q&&!(r[0].toLowerCase().includes(q)||r[1].toLowerCase().includes(q)||r[2].toLowerCase().includes(q)))continue;(gr[r[2]]=gr[r[2]]||[]).push(r)}
 $('#lib').innerHTML=Object.entries(gr).map(([g,arr])=>`<h4>${esc(g)}</h4><div class="lgrid">${arr.map(r=>{const c=composite({type:'sign',code:r[0],v:defV(r[0]),text:r[0]==='ZZ'?'Angabe':undefined},false);return `<button data-code="${esc(r[0])}" class="${c.ersatz?'ers':''}" title="${r[0]==='ZZ'?'':'Z '+esc(r[0])+' – '}${esc(r[1])}${c.ersatz?' (Ersatzdarstellung, amtliche Abbildung fehlt)':''}" aria-pressed="${tool.id==='sign'&&tool.code===r[0]}"><img src="${c.url}" alt=""><span>${esc(r[0]==='ZZ'?'eigene':r[0])}</span></button>`}).join('')}</div>`).join('')||'<p class="small">Nichts gefunden.</p>';
 const ers=CAT.some(r=>composite({type:'sign',code:r[0],v:defV(r[0])},false).ersatz&&r[0]!=='ZZ');
 if(ers)$('#lib').insertAdjacentHTML('beforeend','<p class="small">Gestrichelt umrandet: amtliche BASt-Abbildung noch nicht geladen, vorläufige Ersatzdarstellung.</p>');
 $('#lib').querySelectorAll('button').forEach(b=>b.onclick=()=>setTool({id:'sign',code:b.dataset.code,v:defV(b.dataset.code),rot:tool.rot||0}));
}

function refresh(){renderObjects();renderHandles();renderProps();renderChecks();renderBom();renderFrame();autosave();updateExportInfo()}
