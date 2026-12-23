/* ---------- Ereignisse ---------- */
document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>showTab(b.dataset.t));
$('#pname').addEventListener('input',e=>{PR.name=e.target.value;autosave()});
const dateiMenue=auf=>{const d=$('#m-file .drop');d.hidden=!auf;$('#b-file').setAttribute('aria-expanded',String(auf));if(auf)d.querySelector('button').focus()};
$('#b-file').onclick=e=>{e.stopPropagation();dateiMenue($('#m-file .drop').hidden)};
document.addEventListener('click',e=>{if(!$('#m-file .drop').hidden&&(!e.target.closest('#m-file .drop')||e.target.closest('button,label')))dateiMenue(false)});
$('#m-file').addEventListener('keydown',e=>{const d=$('#m-file .drop');if(e.key==='Escape'){e.stopPropagation();dateiMenue(false);$('#b-file').focus()}else if((e.key==='ArrowDown'||e.key==='ArrowUp')&&!d.hidden){e.preventDefault();const l=[...d.querySelectorAll('button:not([hidden]),label')];const n=l.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1);l[(n+l.length)%l.length].focus()}else if(e.key==='Enter'&&e.target.matches('label'))$('#f-open').click()});
const speichereDatei=()=>saveFile(JSON.stringify(PR,null,1),fileBase()+'.vzplan.json');
$('#b-new').onclick=()=>createProject();$('#b-home').onclick=$('#b-projects').onclick=()=>projektDialog();$('#b-copyproj').onclick=async()=>{await createProject(await kopiere(PR.id));toast('Kopie angelegt und geöffnet')};
$('#b-save').onclick=speichereDatei;$('#b-firma').onclick=firmaDialog;
$('#an-firma').onclick=async()=>{if(!Object.keys(firma).some(k=>k!=='id'&&k!=='logo'&&firma[k]))return firmaDialog();snap();await firmaIn(PR,false);renderAntrag();refresh();toast('Firmenprofil eingesetzt')};
$('#f-open').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{await ladeDatei(f)}catch(err){toast('Datei konnte nicht geöffnet werden: '+err.message)}};
$('#s-phase').onchange=e=>{gotoPhase(+e.target.value);afterLoad(false)};$('#b-phase').onclick=$('#b-phasen').onclick=phaseDialog;
$('#b-theme').onclick=()=>{const d=document.documentElement,t=d.dataset.theme==='dark'?'light':'dark';d.dataset.theme=t;try{localStorage.setItem('vzplaner.theme',t)}catch(_){}};
$('#b-pdf').onclick=()=>exportPDF();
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
$('#bn-img').onclick=()=>{$('#banner').hidden=true;showTab('plan');$('#f-bg').click()};
$('#bn-road').onclick=()=>{$('#banner').hidden=true;setTool({id:'road'})};
$('#a-demo').onclick=()=>loadDemo();
$('#b-csv').onclick=async()=>{try{await navigator.clipboard.writeText(bomCSV());toast('Stückliste kopiert')}catch(e){toast('Kopieren nicht erlaubt – „CSV speichern“ nutzen')}};
$('#b-csvdl').onclick=()=>saveFile('\ufeff'+bomCSV(),fileBase()+' - Stueckliste.csv');
const druckNeu=()=>{renderFrame();updateExportInfo();renderChecks();autosave()};
$('#x-mode').onchange=e=>{PR.print.mode=e.target.value;druckNeu()};
$('#x-paper').onchange=e=>{PR.print.paper=e.target.value;druckNeu()};
$('#x-scale').onchange=e=>{PR.print.scale=+e.target.value;druckNeu()};
$('#x-uml').onchange=druckNeu;
$('#x-sym').onchange=e=>{PR.print.sym=Math.max(4,Math.min(16,+e.target.value||8));autosave()};
$('#x-frame').onchange=e=>{PR.print.frame=e.target.checked;druckNeu()};
const rahmenAn=()=>{PR.print.frame=true;$('#x-frame').checked=true;druckNeu()};
$('#x-center').onclick=()=>{const c=map.getCenter();snap();PR.print.c=[c.lat,c.lng];if(PR.print.mode==='alles'){PR.print.mode='auto';$('#x-mode').value='auto'}rahmenAn()};
$('#x-fit').onclick=()=>{snap();PR.print.c=null;rahmenAn();const f=planSheets().map(frameOf);map.fitBounds(L.latLngBounds(f.flatMap(x=>[x.nw,x.se])).pad(.05))};
$('#x-pdf').onclick=()=>exportPDF();
$('#b-help').onclick=()=>modal(`<h2>Hilfe</h2>
<h3>So geht's</h3><ul><li><b>Assistent:</b> Arbeitsstelle beschreiben, „Auf Karte aufziehen“ wählen und in Fahrtrichtung am Fahrbahnrand (bzw. Bordstein) entlang klicken. Bei Kreisverkehren nennt die Karte jeden Schritt: Mitte, Radien, Zufahrten.</li><li><b>Zeichnen:</b> Werkzeug links auf der Karte wählen. Doppelklick oder Enter beendet eine Linie, Esc bricht ab. Straßen und Wege verbinden sich, wo sie aufeinandertreffen; Eckausrundung und Brücken stellst du in den Eigenschaften ein. Der Fuß eines Zeichens zeigt zum ankommenden Verkehr (Umklappregel).</li><li><b>Auswählen:</b> Umschalt + Klick nimmt Objekte dazu, Umschalt + Ziehen markiert mit einem Rahmen, Alt + Klick wählt die ganze Gruppe.</li><li><b>Ausgabe:</b> Passt nicht alles auf den Detailplan, kommt automatisch ein Übersichtsplan dazu.</li><li><b>Speichern:</b> Projekte bleiben in diesem Browser. „Als Projektdatei speichern“ legt eine Datei zum Weitergeben oder Sichern an.</li></ul>
<h3>Tasten</h3><table><tbody>${[['V S A B K Q U M T','Werkzeuge: Auswählen, Straße, Arbeitsbereich, Leitbaken, Leitkegel, Schranke, Umleitung, Bemaßen, Text'],['R / Umschalt + R','Zeichen um 15° drehen'],['Pfeiltasten','0,1 m verschieben, mit Umschalt 1 m'],['Strg + C / X / V','Kopieren, Ausschneiden, Einfügen (auch in ein anderes Projekt)'],['Strg + D, Strg + A','Duplizieren, alles auswählen'],['Strg + Z / Y','Rückgängig, Wiederholen'],['Strg + S','Projektdatei speichern'],['Entf','Löschen']].map(([a,b])=>`<tr><td style="white-space:nowrap"><b>${a}</b></td><td>${b}</td></tr>`).join('')}</tbody></table>
<h3>Wichtige Hinweise</h3><p>Planungshilfe ohne Gewähr. Maßgeblich sind StVO, VwV-StVO und die RSA 21 im Original (FGSV-Verlag) sowie Landeserlasse. Regelpläne sind Standardfälle und an die Örtlichkeit anzupassen; die Anordnung trifft die Straßenverkehrsbehörde. Die verantwortliche Person braucht Fachkenntnisse nach MVAS. Arbeitsschutz (ASR A5.2) ist nicht Gegenstand der RSA. Verkehrszeichen: amtliche Abbildungen der BASt (Verkehrszeichenkatalog 2017); sie unterliegen keinem Urheberrechtsschutz. Zeichen mit gestricheltem Rahmen in der Bibliothek sind vorläufige Ersatzdarstellungen, bis die BASt-Abbildung geladen ist. Plansymbole für Leitbaken, Absperrschranken usw. sind schematisch.</p>
<h3>Quellen</h3><ul>
<li>RSA 21 – Richtlinien für die verkehrsrechtliche Sicherung von Arbeitsstellen an Straßen, FGSV 370, Ausgabe 2021 (<a href="https://www.fgsv-verlag.de" target="_blank" rel="noopener">FGSV-Verlag</a>): Mindestbreiten, Aufstellentfernungen (Tabelle B-1, Teil C 2.1), Absperrgeräte und Warnleuchten (Teil A 3), Kenndaten aller Regelpläne der Teile B und C</li>
<li><a href="https://www.bgbau.de/fileadmin/bgbau/Uebersicht_wesentliche_Aenderungen_RSA_21.pdf" target="_blank" rel="noopener">BG BAU: Übersicht wesentliche Änderungen RSA 21</a> (Mindestbreiten, Leitbaken 9 m / 12 m, Aufstellhöhen)</li>
<li><a href="https://digitall.hamburg.de/wp-content/uploads/2025/11/Anleitung-Verkehrszeichenplan_Stand-20251121.pdf" target="_blank" rel="noopener">Hamburg BIS: Anleitung Verkehrszeichenplan (11/2025)</a> (Planinhalt, Umklappregel, Maßstab 1:250)</li>
<li><a href="https://www.gesetze-im-internet.de/stvo_2013/__45.html" target="_blank" rel="noopener">StVO § 45</a> · <a href="https://www.hamburg.de/service/info/111100789/" target="_blank" rel="noopener">Hamburg Service: verkehrsrechtliche Anordnung</a></li>
<li><a href="https://www.soest.de/fileadmin/user_upload/MERKBLATT_21_VAO.pdf" target="_blank" rel="noopener">Kreis Soest: Merkblatt RSA 21</a> (Antragsunterlagen, MVAS-Nachweis)</li>
<li><a href="https://www.bast.de/DE/Themen/Sicherheit/HF_2/Massnahmen/verkehrszeichen/vz-download.html" target="_blank" rel="noopener">BASt: Liste und Downloads aller Verkehrszeichen (VzKat 2017)</a> (Abbildungen und amtliche Bezeichnungen)</li>
<li>Kartengrundlage: <a href="https://basemap.de" target="_blank" rel="noopener">basemap.de</a> Web Vektor und Web Raster (BKG und Länder), dargestellt mit MapLibre GL JS</li>
<li>Adresssuche: Nominatim, © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap-Mitwirkende</a> (ODbL)</li>
<li>Hamburg: Luftbild (Digitale Orthophotos, unbelaubt, jeweils neuester Jahrgang) des <a href="https://www.hamburg.de/lgv/" target="_blank" rel="noopener">Landesbetriebs Geoinformation und Vermessung</a>, <a href="https://www.govdata.de/dl-de/by-2-0" target="_blank" rel="noopener">Datenlizenz Deutschland – Namensnennung 2.0</a>. Es zeigt Bordsteine, Fahrstreifen und Markierungen und ist bis 1:250 scharf. basemap.de zeichnet Straßen dagegen nur als Symbol ohne echte Breite.</li><li>Bibliotheken: Leaflet (BSD-2), MapLibre GL JS (BSD-3), jsPDF (MIT), PDF.js (Apache-2.0), dxf-parser (MIT); Schrift Barlow Semi Condensed (SIL OFL 1.1) – lokal ausgeliefert</li></ul><p class="small"><a href="impressum.html" target="_blank" rel="noopener">Impressum</a> · <a href="datenschutz.html" target="_blank" rel="noopener">Datenschutz</a> · <a href="https://github.com/mxngl/vz-planer" target="_blank" rel="noopener">Quelltext</a> · Fassung ${VERSION}</p>`,null,{wide:true});
document.addEventListener('keydown',e=>{
 const tag=(e.target.tagName||'').toLowerCase(),k=e.key,l=k.toLowerCase(),ctrl=e.ctrlKey||e.metaKey;
 if(ctrl&&l==='s'){e.preventDefault();speichereDatei();return}
 if((tag==='input'&&!['checkbox','range','button'].includes(e.target.type))||tag==='textarea'||tag==='select'||!$('#modal').hidden||exportiert)return;
 if(ctrl){
  const f={z:()=>e.shiftKey?redo():undo(),y:redo,d:duplizieren,a:alleWaehlen,x:()=>{if(kopieren(true))loescheAuswahl()},v:einsetzen}[l];
  if(l==='c'){if(selIds.size&&!String(getSelection())){e.preventDefault();kopieren()}return}
  if(f){e.preventDefault();f()}return}
 if(k==='Escape'){if(draft.length){draft=[];draftLayer.clearLayers()}else if(tool.id!=='select')setTool('select');else select(null);return}
 if(k==='Enter'&&draft.length){finishDraft();return}
 if(k==='Backspace'&&draft.length){e.preventDefault();draft.pop();drawDraft(null);return}
 if((k==='Delete'||k==='Backspace')&&selIds.size){e.preventDefault();loescheAuswahl();return}
 if(l==='r'){const d=e.shiftKey?-15:15;if(auswahl().some(o=>o.type==='sign'||o.type==='lsa'))aendereAuswahl(o=>{if(o.type==='sign'||o.type==='lsa')o.rot=(((+o.rot||0)+d)%360+360)%360});else if(tool.id==='sign'){tool.rot=(((tool.rot||0)+d)%360+360)%360;toast('Drehung für neue Zeichen: '+tool.rot+'°')}return}
 if(selIds.size&&k.startsWith('Arrow')&&document.activeElement.closest('#tabs,#tools')===null){e.preventDefault();e.stopPropagation();const s=e.shiftKey?1:.1;if(!moveSel.snapped){snap();moveSel.snapped=true;setTimeout(()=>moveSel.snapped=false,800)}moveSel(k==='ArrowLeft'?-s:k==='ArrowRight'?s:0,k==='ArrowUp'?s:k==='ArrowDown'?-s:0);return}
 if(!e.altKey&&!e.shiftKey){const w=Object.keys(TASTE).find(t=>TASTE[t].toLowerCase()===l);if(w)setTool(w)}
},true);
