/* ---------- Seitenleiste ---------- */
function showTab(t){document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.t===t)));document.querySelectorAll('.pane').forEach(p=>p.classList.toggle('on',p.id==='p-'+t));renderFrame()}
const TASTE={select:'V',road:'S',area:'A',baken:'B',kegel:'K',schranke:'Q',dim:'M',text:'T',route:'U'};
function renderTools(){
 const el=$('#tools'),trenn=['select','notweg','gitter','lsa'];
 el.innerHTML=TOOLS.map(t=>`<button data-tool="${t.id}" aria-label="${esc(t.l)}" data-tip="${esc(t.l)}${TASTE[t.id]?'  ('+TASTE[t.id]+')':''}" aria-pressed="${tool.id===t.id}"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">${t.i}</svg></button>${trenn.includes(t.id)?'<hr>':''}`).join('');
 el.querySelectorAll('button').forEach(b=>{b.onclick=()=>{tipWeg();setTool(b.dataset.tool==='select'?'select':{id:b.dataset.tool})};b.onmouseenter=()=>tip(b);b.onfocus=()=>{if(b.matches(':focus-visible'))tip(b)};b.onmouseleave=b.onblur=tipWeg});
}
function tip(b){tipWeg();const r=b.getBoundingClientRect(),d=document.createElement('div');d.id='tip';d.textContent=b.dataset.tip;document.body.appendChild(d);d.style.left=r.right+8+'px';d.style.top=r.top+r.height/2-d.offsetHeight/2+'px'}
function tipWeg(){const t=$('#tip');if(t)t.remove()}
function renderLayers(){
 const n={};PR.objects.forEach(o=>{const k=ebene(o);n[k]=(n[k]||0)+1});
 $('#layers').innerHTML=EBENEN.filter(([k])=>k!=='plan'||PR.bg||PR.cad).map(([k,l])=>{const s=lay(k);return `<div class="lrow"><span>${esc(l)}${n[k]?` <b>${n[k]}</b>`:''}</span><button data-l="${k}" data-w="h" aria-pressed="${!!s.h}" title="${s.h?'Einblenden':'Ausblenden'}" aria-label="${esc(l)} ${s.h?'einblenden':'ausblenden'}">${ico(s.h?'eyeoff':'eye')}</button>${k==='plan'?'<i></i>':`<button data-l="${k}" data-w="l" aria-pressed="${!!s.l}" title="${s.l?'Entsperren':'Sperren'}" aria-label="${esc(l)} ${s.l?'entsperren':'sperren'}">${ico(s.l?'lock':'unlock')}</button>`}</div>`}).join('');
 $('#layers').querySelectorAll('button').forEach(b=>b.onclick=()=>{const L_=PR.ui.lay=PR.ui.lay||{},s=L_[b.dataset.l]=L_[b.dataset.l]||{};s[b.dataset.w]=!s[b.dataset.w];selectMany([...selIds].filter(id=>frei(byId(id))));if(b.dataset.l==='plan')planSicht();refresh()});
}
function planSicht(){const h=!!lay('plan').h;map.getPane('bgPane').style.display=map.getPane('cadPane').style.display=h?'none':''}
function renderLib(){
 const q=($('#lib-q').value||'').toLowerCase().trim();const gr={};
 for(const r of CAT){if(q&&!(r[0].toLowerCase().includes(q)||r[1].toLowerCase().includes(q)||r[2].toLowerCase().includes(q)))continue;(gr[r[2]]=gr[r[2]]||[]).push(r)}
 $('#lib').innerHTML=Object.entries(gr).map(([g,arr])=>`<h4>${esc(g)}</h4><div class="lgrid">${arr.map(r=>{const c=composite({type:'sign',code:r[0],v:defV(r[0]),text:r[0]==='ZZ'?'Angabe':undefined},false);return `<button data-code="${esc(r[0])}" class="${c.ersatz?'ers':''}" title="${r[0]==='ZZ'?'':'Z '+esc(r[0])+' – '}${esc(r[1])}${c.ersatz?' (Ersatzdarstellung, amtliche Abbildung fehlt)':''}" aria-pressed="${tool.id==='sign'&&tool.code===r[0]}"><img src="${c.url}" alt=""><span>${esc(r[0]==='ZZ'?'eigene':r[0])}</span></button>`}).join('')}</div>`).join('')||'<p class="small">Nichts gefunden.</p>';
 const ers=CAT.some(r=>composite({type:'sign',code:r[0],v:defV(r[0])},false).ersatz&&r[0]!=='ZZ');
 if(ers)$('#lib').insertAdjacentHTML('beforeend','<p class="small">Gestrichelt umrandet: amtliche BASt-Abbildung noch nicht geladen, vorläufige Ersatzdarstellung.</p>');
 $('#lib').querySelectorAll('button').forEach(b=>b.onclick=()=>setTool({id:'sign',code:b.dataset.code,v:defV(b.dataset.code),rot:tool.rot||0}));
}

function refresh(){
 if(!selId)selIds.clear();else if(!selIds.has(selId))selIds=new Set([selId]);
 for(const id of [...selIds])if(!byId(id))selIds.delete(id);if(!selIds.has(selId))selId=[...selIds].at(-1)||null;
 renderObjects();renderHandles();renderProps();renderChecks();renderBom();renderFrame();renderLayers();updateExportInfo();autosave()}
