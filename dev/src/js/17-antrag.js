/* ---------- Antrag ---------- */
const ANT=[
 ['h','Antragsteller (ausführendes Unternehmen)'],['firma','Firma',1],['f_adr','Anschrift'],['row',['f_ap','Ansprechpartner/in'],['f_tel','Telefon']],['f_mail','E-Mail'],
 ['h','Auftraggeber / Bauherr'],['bh','Name'],['bh_adr','Anschrift'],
 ['h','Verantwortlich für die Verkehrssicherung'],['row',['v_name','Name',1],['v_tel','Telefon (jederzeit erreichbar)',1]],['v_mvas','Qualifikationsnachweis nach MVAS vom',1,'date'],['row',['vv_name','Vertreter/in'],['vv_tel','Telefon Vertreter/in']],
 ['h','Lage der Arbeitsstelle'],['row',['str','Straße',1],['hnr','Hausnummer / Abschnitt']],['row',['ortsteil','Ortsteil / Bezirk'],['ort','Gemeinde']],['ortslage','Ortslage',0,'sel',[['innerorts','innerorts'],['außerorts','außerorts']]],
 ['h','Zeitraum'],['row',['von','Beginn',1,'date'],['bis','Ende',1,'date']],['zeiten','Arbeitszeiten (z. B. Mo–Fr 7–17 Uhr)'],['nacht','Arbeiten auch bei Dunkelheit / nachts',0,'check'],
 ['h','Maßnahme'],['art','Art der Arbeiten',1,'area'],['grund','Anlass',0,'sel',[['a1','Arbeiten im Straßenraum (§ 45 Abs. 1 Satz 2 Nr. 1 StVO)'],['a2','Straßenbauarbeiten (§ 45 Abs. 2 Satz 1 StVO)']]],
 ['h','Verkehrsführung'],['rp','Regelplan nach RSA 21'],['rp_mod','Regelplan mit Änderungen bzw. eigener Verkehrszeichenplan (Anlage)',0,'check'],['lza','Lichtzeichenanlage (Signallage- und Signalzeitenplan als Anlage)',0,'check'],['umleitung','Umleitung erforderlich (Umleitungsplan als Anlage)',0,'check'],['hv','Haltverbot (Z 283/Z 286) erforderlich',0,'check'],['geh','Geh- oder Radweg betroffen',0,'check'],['oepnv','ÖPNV / Haltestelle betroffen',0,'check'],['bem','Bemerkungen',0,'area'],
 ['h','Haltverbot (nur falls nötig)'],['row',['hv_ab','Gültig ab (leer = Beginn)',0,'date'],['hv_bis','Gültig bis (leer = Ende)',0,'date']],['hv_zeit','Uhrzeiten (z. B. 7–17 Uhr)'],['row',['hv_auf','Aufgestellt am',0,'date'],['hv_name','Aufgestellt durch']],
 ['h','Planverfasser'],['row',['verf','Name / Firma',1],['datum','Datum',0,'date']],['row',['planno','Plan-Nr. / Index'],['phase','Bauphase (bei nur einer)']],['beh','Zuständige Straßenverkehrsbehörde (falls bekannt)']
];
function antField(f){const [k,l,req,t,os]=f;const v=PR.antrag[k];const star=req?' *':'';
 if(t==='check')return `<label class="ck"><input type="checkbox" id="an-${k}" data-an="${k}" ${v?'checked':''}> ${esc(l)}</label>`;
 if(t==='area')return `<label>${esc(l)+star}<textarea id="an-${k}" data-an="${k}">${esc(v||'')}</textarea></label>`;
 if(t==='sel')return `<label>${esc(l)}<select id="an-${k}" data-an="${k}">${opt(os,v)}</select></label>`;
 return `<label>${esc(l)+star}<input type="${t==='date'?'date':'text'}" id="an-${k}" data-an="${k}" value="${esc(v||'')}"></label>`}
function renderAntrag(){
 const el=$('#antrag');let h='';
 for(const f of ANT){if(f[0]==='h')h+=`<h3>${esc(f[1])}</h3>`;else if(f[0]==='row')h+=`<div class="row2">${antField(f[1])}${antField(f[2])}</div>`;else h+=antField(f)}
 const dims=PR.objects.filter(o=>o.type==='dim'&&o.cat!=='frei');
 h+=`<h3>Restbreiten aus dem Plan</h3>`+(dims.length?'<table><tbody>'+dims.map(o=>{const v=dist(o.pts[0],o.pts[1]);const st=dimStatus(o,v);return `<tr><td>${esc((DIMCATS.find(c=>c[0]===o.cat)||['',''])[1])}</td><td class="n">${nf(v)} m</td></tr>`}).join('')+'</tbody></table>':'<p class="small">Noch keine Restbreiten bemaßt (Werkzeug „Restbreite bemaßen“).</p>')+'<p class="small">* Pflichtangaben für die Prüfung.</p>';
 el.innerHTML=h;
 el.querySelectorAll('[data-an]').forEach(i=>{const ev=i.tagName==='SELECT'||i.type==='checkbox'||i.type==='date'?'change':'input';i.addEventListener(ev,()=>{PR.antrag[i.dataset.an]=i.type==='checkbox'?i.checked:i.value;autosave();clearTimeout(renderAntrag.t);renderAntrag.t=setTimeout(renderChecks,300)})});
}
