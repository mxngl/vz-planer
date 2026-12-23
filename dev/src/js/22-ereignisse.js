/* ---------- Ereignisse ---------- */
document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>showTab(b.dataset.t));
$('#pname').addEventListener('input',e=>{PR.name=e.target.value;autosave()});
$('#b-new').onclick=async()=>{const v=await modal('<h2>Neues Projekt</h2><p>Der aktuelle Plan wird verworfen. Vorher speichern?</p>',[['Verwerfen und neu','new','r'],['Abbrechen',null,'']]);if(v!=='new')return;snap();const c=map.getCenter(),z=map.getZoom();PR=newProject();PR.view={c:[c.lat,c.lng],z};PR.base=baseLayer?PR.base:'bm_farbe';selId=null;afterLoad(false)};
$('#b-save').onclick=()=>saveFile(JSON.stringify(PR,null,1),fileBase()+'.vzplan.json');
$('#f-open').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const d=JSON.parse(await f.text());if(!Array.isArray(d.objects))throw new Error('Keine Projektdatei');snap();PR=d;selId=null;afterLoad(true);toast('Projekt geladen: '+(d.name||f.name))}catch(err){toast('Datei konnte nicht geladen werden: '+err.message)}};
$('#b-undo').onclick=undo;$('#b-redo').onclick=redo;
$('#s-base').onchange=e=>{if(e.target.value==='custom')customBase();else setBase(e.target.value)};
$('#f-bg').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)importBg(f).catch(()=>toast('Bild konnte nicht gelesen werden'))};
$('#lib-q').addEventListener('input',renderLib);
$('#ui-sym').addEventListener('input',e=>{PR.ui.sym=+e.target.value;renderObjects();renderHandles();autosave()});
$('#ui-lbl').onchange=e=>{PR.ui.labels=e.target.checked;renderObjects();autosave()};
$('#ui-snap').onchange=e=>{PR.ui.snap=e.target.checked;autosave()};
$('#hint-x').onclick=()=>setTool('select');
$('#hint-done').onclick=()=>{if(draft.length)finishDraft()};
$('#bn-x').onclick=()=>{$('#banner').hidden=true};
$('#bn-img').onclick=()=>{$('#banner').hidden=true;showTab('draw');$('#f-bg').click()};
$('#bn-road').onclick=()=>{$('#banner').hidden=true;showTab('draw');setTool({id:'road'})};
$('#bn-demo').onclick=()=>{$('#banner').hidden=true;loadDemo()};
$('#a-demo').onclick=()=>loadDemo();
$('#b-csv').onclick=async()=>{try{await navigator.clipboard.writeText(bomCSV());toast('Stückliste kopiert')}catch(e){toast('Kopieren nicht erlaubt – „CSV speichern“ nutzen')}};
$('#b-csvdl').onclick=()=>saveFile('\ufeff'+bomCSV(),fileBase()+' - Stueckliste.csv');
$('#x-paper').onchange=e=>{PR.print.paper=e.target.value;renderFrame();updateExportInfo();autosave()};
$('#x-scale').onchange=e=>{PR.print.scale=+e.target.value;renderFrame();updateExportInfo();autosave()};
$('#x-sym').onchange=e=>{PR.print.sym=Math.max(4,Math.min(16,+e.target.value||8));autosave()};
$('#x-frame').onchange=e=>{PR.print.frame=e.target.checked;renderFrame();autosave()};
$('#x-center').onclick=()=>{const c=map.getCenter();PR.print.c=[c.lat,c.lng];PR.print.frame=true;$('#x-frame').checked=true;renderFrame();updateExportInfo();autosave()};
$('#x-fit').onclick=fitFrameToObjects;
$('#x-pdf').onclick=exportPDF;
$('#b-help').onclick=()=>modal(`<h2>Hilfe &amp; Quellen</h2>
<h3>So geht's</h3><ul><li><b>Assistent:</b> Situation beschreiben → Regelplan-Vorschlag mit Restbreiten-Prüfung → „Auf Karte aufziehen“ und entlang des Fahrbahnrands (bzw. Bordsteins) in Fahrtrichtung klicken.</li><li><b>Zeichnen:</b> Werkzeug wählen, klicken, Doppelklick/Enter beendet. Verkehrszeichen mit dem gelben Griff oder Taste R / Umschalt+R drehen. Fuß des Zeichens zeigt zum ankommenden Verkehr (Umklappregel).</li><li><b>Tasten:</b> Entf löscht, Strg+Z/Strg+Y, Strg+D dupliziert, Pfeiltasten verschieben um 0,1 m (mit Umschalt 1 m), Esc bricht ab.</li><li><b>Speichern:</b> Der Stand bleibt im Browser erhalten; „Speichern“ legt eine Projektdatei (.json) ab, die du später wieder öffnen kannst.</li><li><b>Karte:</b> Standard ist basemap.de (BKG) als Vektorkarte, scharf in jedem Maßstab. In Hamburg zeigt „Hamburg: Luftbild (LGV)“ die echten Bordsteine und Fahrstreifen. Ohne Internet oder bei gestörtem Kartendienst: Lageplan-Bild importieren und kalibrieren oder die Straße mit Breiten skizzieren.</li></ul>
<h3>Wichtige Hinweise</h3><p>Planungshilfe ohne Gewähr. Maßgeblich sind StVO, VwV-StVO und die RSA 21 im Original (FGSV-Verlag) sowie Landeserlasse. Regelpläne sind Standardfälle und an die Örtlichkeit anzupassen; die Anordnung trifft die Straßenverkehrsbehörde. Die verantwortliche Person braucht Fachkenntnisse nach MVAS. Arbeitsschutz (ASR A5.2) ist nicht Gegenstand der RSA. Verkehrszeichen: amtliche Abbildungen der BASt (Verkehrszeichenkatalog 2017); sie unterliegen keinem Urheberrechtsschutz. Zeichen mit gestricheltem Rahmen in der Bibliothek sind vorläufige Ersatzdarstellungen, bis die BASt-Abbildung geladen ist. Plansymbole für Leitbaken, Absperrschranken usw. sind schematisch.</p>
<h3>Quellen</h3><ul>
<li>RSA 21 – Richtlinien für die verkehrsrechtliche Sicherung von Arbeitsstellen an Straßen, FGSV 370, Ausgabe 2021 (<a href="https://www.fgsv-verlag.de" target="_blank" rel="noopener">FGSV-Verlag</a>): Mindestbreiten, Aufstellentfernungen (Tabelle B-1, Teil C 2.1), Absperrgeräte und Warnleuchten (Teil A 3), Kenndaten aller Regelpläne der Teile B und C</li>
<li><a href="https://www.bgbau.de/fileadmin/bgbau/Uebersicht_wesentliche_Aenderungen_RSA_21.pdf" target="_blank" rel="noopener">BG BAU: Übersicht wesentliche Änderungen RSA 21</a> (Mindestbreiten, Leitbaken 9 m / 12 m, Aufstellhöhen)</li>
<li><a href="https://digitall.hamburg.de/wp-content/uploads/2025/11/Anleitung-Verkehrszeichenplan_Stand-20251121.pdf" target="_blank" rel="noopener">Hamburg BIS: Anleitung Verkehrszeichenplan (11/2025)</a> (Planinhalt, Umklappregel, Maßstab 1:250)</li>
<li><a href="https://www.gesetze-im-internet.de/stvo_2013/__45.html" target="_blank" rel="noopener">StVO § 45</a> · <a href="https://www.hamburg.de/service/info/111100789/" target="_blank" rel="noopener">Hamburg Service: verkehrsrechtliche Anordnung</a></li>
<li><a href="https://www.soest.de/fileadmin/user_upload/MERKBLATT_21_VAO.pdf" target="_blank" rel="noopener">Kreis Soest: Merkblatt RSA 21</a> (Antragsunterlagen, MVAS-Nachweis)</li>
<li><a href="https://www.bast.de/DE/Themen/Sicherheit/HF_2/Massnahmen/verkehrszeichen/vz-download.html" target="_blank" rel="noopener">BASt: Liste und Downloads aller Verkehrszeichen (VzKat 2017)</a> (Abbildungen und amtliche Bezeichnungen)</li>
<li>Kartengrundlage: <a href="https://basemap.de" target="_blank" rel="noopener">basemap.de</a> Web Vektor und Web Raster (BKG und Länder), dargestellt mit MapLibre GL JS</li>
<li>Hamburg: Luftbild (Digitale Orthophotos, unbelaubt, jeweils neuester Jahrgang) des <a href="https://www.hamburg.de/lgv/" target="_blank" rel="noopener">Landesbetriebs Geoinformation und Vermessung</a>, <a href="https://www.govdata.de/dl-de/by-2-0" target="_blank" rel="noopener">Datenlizenz Deutschland – Namensnennung 2.0</a>. Es zeigt Bordsteine, Fahrstreifen und Markierungen und ist bis 1:250 scharf. basemap.de zeichnet Straßen dagegen nur als Symbol ohne echte Breite.</li><li>Bibliotheken: Leaflet (BSD-2), MapLibre GL JS (BSD-3), jsPDF (MIT); Schrift Barlow Semi Condensed (SIL OFL 1.1) – lokal ausgeliefert</li></ul><p class="small"><a href="impressum.html" target="_blank" rel="noopener">Impressum</a> · <a href="datenschutz.html" target="_blank" rel="noopener">Datenschutz</a></p>`);
document.addEventListener('keydown',e=>{
 const tag=(e.target.tagName||'').toLowerCase();if(['input','textarea','select'].includes(tag))return;
 const k=e.key;const ctrl=e.ctrlKey||e.metaKey;
 if(ctrl&&k.toLowerCase()==='z'&&!e.shiftKey){e.preventDefault();undo();return}
 if(ctrl&&(k.toLowerCase()==='y'||(k.toLowerCase()==='z'&&e.shiftKey))){e.preventDefault();redo();return}
 if(ctrl&&k.toLowerCase()==='d'){e.preventDefault();const o=byId(selId);if(o)duplicate(o);return}
 if(k==='Escape'){if(draft.length){draft=[];draftLayer.clearLayers()}else if(tool.id!=='select')setTool('select');else select(null);return}
 if(k==='Enter'&&draft.length){finishDraft();return}
 if(k==='Backspace'&&draft.length){e.preventDefault();draft.pop();drawDraft(null);return}
 if((k==='Delete'||k==='Backspace')&&selId){e.preventDefault();snap();PR.objects=PR.objects.filter(x=>x.id!==selId);selId=null;refresh();return}
 if((k==='r'||k==='R')&&!ctrl){const o=byId(selId);if(o&&(o.type==='sign'||o.type==='lsa')){snap();o.rot=(((o.rot||0)+(e.shiftKey?-15:15))%360+360)%360;refresh()}else if(tool.id==='sign'){tool.rot=(((tool.rot||0)+(e.shiftKey?-15:15))%360+360)%360;toast('Drehung für neue Zeichen: '+tool.rot+'°')}return}
 if(selId&&k.startsWith('Arrow')){e.preventDefault();const s=e.shiftKey?1:.1;if(!moveSel.snapped){snap();moveSel.snapped=true;setTimeout(()=>moveSel.snapped=false,800)}moveSel(k==='ArrowLeft'?-s:k==='ArrowRight'?s:0,k==='ArrowUp'?s:k==='ArrowDown'?-s:0)}
});
