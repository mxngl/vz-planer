/* Lageplan-Import (PDF, DXF) und Adresssuche. Testdateien werden hier erzeugt. */
const E = 566308, N = 5934088; // UTM 32N, Hamburg
const g = (...a) => { let s = ''; for (let i = 0; i < a.length; i += 2) s += `${a[i]}\n${a[i + 1]}\n`; return s; };
const dxf = ({units = 6, x = E, y = N, f = 1, extra = '', ver = 'AC1032'} = {}) => g(0, 'SECTION', 2, 'HEADER', 9, '$ACADVER', 1, ver, 9, '$DWGCODEPAGE', 3, 'ANSI_1252', 9, '$INSUNITS', 70, units, 0, 'ENDSEC')
  + g(0, 'SECTION', 2, 'TABLES', 0, 'TABLE', 2, 'LAYER', 70, 2, 0, 'LAYER', 2, 'Fahrbahnränder', 70, 0, 62, 1, 0, 'LAYER', 2, 'Kanal', 70, 1, 62, 5, 0, 'ENDTAB', 0, 'ENDSEC')
  + g(0, 'SECTION', 2, 'BLOCKS', 0, 'BLOCK', 8, 0, 2, 'Baum', 70, 0, 10, 1, 20, 1, 30, 0, 0, 'CIRCLE', 8, 0, 10, 1, 20, 1, 30, 0, 40, 2 * f, 0, 'ENDBLK', 0, 'ENDSEC')
  + g(0, 'SECTION', 2, 'ENTITIES',
    // Polylinie mit Code 91 je Punkt, wie AutoCAD sie seit 2010 schreibt
    0, 'LWPOLYLINE', 8, 'Fahrbahnränder', 90, 3, 70, 0, 10, x, 20, y, 91, 0, 10, x + 100 * f, 20, y, 42, 1, 91, 0, 10, x + 100 * f, 20, y + 10 * f, 91, 0,
    // Polylinie ohne SEQEND
    0, 'POLYLINE', 8, 'Fahrbahnränder', 66, 1, 70, 0, 0, 'VERTEX', 8, 'Fahrbahnränder', 10, x, 20, y + 20 * f, 0, 'VERTEX', 8, 'Fahrbahnränder', 10, x + 50 * f, 20, y + 20 * f,
    0, 'LINE', 8, 'Kanal', 10, x, 20, y, 11, x, 21, y + 50 * f,
    // gespiegeltes Objektsystem
    0, 'CIRCLE', 8, 'Fahrbahnränder', 10, -(x + 40 * f), 20, y + 30 * f, 30, 0, 40, 3 * f, 210, 0, 220, 0, 230, -1,
    0, 'INSERT', 8, 'Kanal', 66, 1, 2, 'Baum', 10, x + 80 * f, 20, y + 30 * f, 30, 0, 41, 2, 42, 2, 50, 30, 0, 'ATTRIB', 8, 'Fahrbahnränder', 10, x + 80 * f, 20, y + 30 * f, 40, 2 * f, 1, 'B17', 2, 'NR', 70, 0, 0, 'SEQEND', 8, 0,
    0, 'TEXT', 8, 'Fahrbahnränder', 10, x + 10 * f, 20, y + 5 * f, 40, 2 * f, 1, 'Müllerstraße %%c5',
    0, 'HATCH', 8, 0, 91, 1) + extra + g(0, 'ENDSEC', 0, 'EOF');
const pdf = () => { // zwei Blätter A3 quer, auf dem zweiten 1:250 und eine schwarze Linie über 50 m
  const s1 = 'BT /F1 20 Tf 60 60 Td (Deckblatt) Tj ET', s2 = 'BT /F1 20 Tf 60 60 Td (Lageplan 1 : 250, Stand 1.10.2026) Tj ET 6 w 283.46 420 m 850.39 420 l S', o = [];
  const seite = c => `<</Type/Page/Parent 2 0 R/MediaBox[0 0 1190.55 841.89]/Resources<</Font<</F1 7 0 R>>>>/Contents ${c} 0 R>>`;
  o.push('<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Kids[3 0 R 4 0 R]/Count 2>>', seite(5), seite(6), ...[s1, s2].map(s => `<</Length ${s.length}>>\nstream\n${s}\nendstream`), '<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>');
  let t = '%PDF-1.4\n'; const x = o.map((b, i) => { const p = t.length; t += `${i + 1} 0 obj\n${b}\nendobj\n`; return p; }), p = t.length;
  return t + `xref\n0 ${o.length + 1}\n0000000000 65535 f \n${x.map(v => String(v).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${o.length + 1}/Root 1 0 R>>\nstartxref\n${p}\n%%EOF`;
};
const start = async (seite, opt) => { const p = await seite(opt); await p.app('modalEnd&&modalEnd(null)'); return p; }; // Begrüßung schließen
const lade = (p, name, inhalt, enc = 'utf8') => p.setInputFiles('#f-bg', {name, mimeType: '', buffer: Buffer.from(inhalt, enc)});
const nah = (a, b, m) => Math.hypot((a[0] - b[0]) * 111320, (a[1] - b[1]) * 66100) <= m;
// eval ist in waitForFunction durch die CSP gesperrt, deshalb hier selbst abfragen
const warte = async (p, code) => { for (let i = 0; i < 200; i++) { if (await p.app(code)) return; await p.waitForTimeout(100); } throw new Error('Zeitüberschreitung: ' + code); };
const cadDa = async p => { await warte(p, '!!PR.cad'); await p.waitForTimeout(500); await p.app("$('#banner').hidden=true"); }; // Kartenflug abwarten, Hinweis „Karte lädt nicht“ verdeckt sonst die Karte

export default {
  async 'Koordinatenumrechnung stimmt mit PROJ überein'({seite, pruefe}) {
    const p = await start(seite);
    for (const [id, x, y, ll] of [['utm32', 566299.3629, 5933955.4464, [53.5503, 10.0007]], ['utm32', 32365824.6956, 5618186.4730, [50.7, 7.1]], ['utm33', 391440.0321, 5820079.6667, [52.52, 13.4]], ['gk3', 3566396.9393, 5935890.7811, [53.5503, 10.0007]], ['gk3', 3365844.7607, 5619993.6628, [50.7, 7.1]]]) {
      const q = await p.app(`crsLL('${id}',${x},${y})`); pruefe(nah(q, ll, .01), `${id}: ${q} statt ${ll}`);
    }
  },
  async 'DXF in UTM landet an der richtigen Stelle'({seite, pruefe, gleich}) {
    const p = await start(seite); await lade(p, 'plan.dxf', dxf()); await cadDa(p);
    const r = await p.app(`(()=>{const c=PR.cad,pos=cadPos(c),l=c.layer.find(l=>l.n==='Fahrbahnränder'),abs=p=>{let x=0,y=0;const o=[];for(let i=0;i<p.length;i+=2){x+=p[i];y+=p[i+1];o.push([(c.ox+x*c.q)*c.u,(c.oy+y*c.q)*c.u])}return o};return {crs:c.crs,u:c.u,layer:c.layer.map(l=>[l.n,l.on,l.c,l.lines.length,l.t.map(t=>t[4])]),pl:abs(l.lines[0]),kreis:abs(l.lines[2]),ll:cadBounds().getSouthWest(),soll:crsLL('utm32',${E},${N}),hinweis:$('#cadbox').textContent}})()`);
    gleich([r.crs, r.u], ['utm32', 1]);
    gleich(r.layer, [['Fahrbahnränder', true, '#ff0000', 3, ['B17', 'Müllerstraße Ø5']], ['Kanal', false, '#0000ff', 2, []]]);
    pruefe(Math.abs(r.pl[0][0] - E) < .01 && Math.abs(r.pl.at(-1)[1] - N - 10) < .01, 'Polylinie unvollständig'); pruefe(r.pl.length > 10, 'Bogen fehlt');
    pruefe(Math.abs(Math.max(...r.pl.map(q => q[0])) - E - 105) < .03, 'Bogen auf der falschen Seite');
    pruefe(r.kreis.every(q => Math.abs(Math.hypot(q[0] - E - 40, q[1] - N - 30) - 3) < .03), 'gespiegelter Kreis liegt falsch');
    pruefe(nah([r.ll.lat, r.ll.lng], r.soll, 2), 'Lage'); pruefe(/1 Schraffur nicht/.test(r.hinweis), 'Hinweis auf Schraffur fehlt'); gleich(p.fehler, []);
  },
  async 'DXF: Einheiten, alte Zeichensätze und Fehlermeldungen'({seite, pruefe, gleich}) {
    const p = await seite(), t = async () => p.locator('#toast').textContent();
    await lade(p, 'mm.dxf', dxf({units: 4, x: E * 1000, y: N * 1000, f: 1000})); await cadDa(p); gleich(await p.app('[PR.cad.crs,PR.cad.u]'), ['utm32', .001], 'mm');
    await p.app('PR.cad=null'); await lade(p, 'falsch.dxf', dxf({units: 4})); await cadDa(p); gleich(await p.app('[PR.cad.crs,PR.cad.u]'), ['utm32', 1], 'Einheit mm angegeben, in m gezeichnet');
    await p.app('PR.cad=null'); await lade(p, 'alt.dxf', dxf({ver: 'AC1015'}), 'latin1'); await cadDa(p); gleich(await p.app('PR.cad.layer[0].n'), 'Fahrbahnränder');
    await p.app('PR.cad=null'); await lade(p, 'x.dwg', 'AC1032'); await p.waitForTimeout(200); pruefe(/DXF speichern/.test(await t()), await t());
    await lade(p, 'x.dxf', 'Unsinn'); await p.waitForTimeout(300); pruefe(/keine lesbare DXF/.test(await t()), await t()); gleich(await p.app('PR.cad'), null); gleich(p.fehler, []);
  },
  async 'DXF ohne Landeskoordinaten: einpassen, rückgängig, entfernen'({seite, pruefe, gleich}) {
    const p = await start(seite); await lade(p, 'lokal.dxf', dxf({x: 0, y: 0})); await cadDa(p); gleich(await p.app('PR.cad.crs'), null);
    // Zielpunkte: Plan um 30° gedreht und verschoben
    await p.click('#tabs button[data-t="plan"]'); await p.click('#cad-fit');
    const ziel = await p.app(`(()=>{const c=PR.cad,pos=cadPos(c),i=v=>Math.round(v/c.q),A=pos(i(0-c.ox),i(0-c.oy)),B=pos(i(100-c.ox),i(0-c.oy)),a2=toLL([-20,-10],c.c),b2=toLL([-20+100*Math.cos(Math.PI/6),-10+50],c.c);map.setView(c.c,18,{animate:false});window.__z=[a2,b2];PR.ui.snap=false;return [A,a2,B,b2].map(q=>{const k=map.latLngToContainerPoint(q),r=$('#map').getBoundingClientRect();return [k.x+r.left,k.y+r.top]})})()`);
    for (const [i, q] of ziel.entries()) { pruefe((await p.locator('#hint-t').textContent()).startsWith(i + 1 + '/4'), 'Hinweis Schritt ' + (i + 1)); await p.mouse.click(...q); await p.waitForTimeout(350); }
    const r = await p.app(`(()=>{const c=PR.cad,pos=cadPos(c),i=v=>Math.round(v/c.q);return {rot:c.rot,d:[dist(pos(i(0-c.ox),i(0-c.oy)),__z[0]),dist(pos(i(100-c.ox),i(0-c.oy)),__z[1])],t:tool.id,n:PR.objects.length}})()`);
    pruefe(Math.abs(r.rot + 30) < 1 && Math.max(...r.d) < 1, JSON.stringify(r)); gleich([r.t, r.n], ['select', 0]);
    await p.app('undo()'); gleich(await p.app('PR.cad.rot'), 0); await p.app('undo()'); gleich(await p.app('!!PR.cad||!!cadLayer'), false); await p.app('redo()'); await p.click('#cad-del'); gleich(await p.app('!!PR.cad||!!cadLayer'), false); gleich(p.fehler, []);
  },
  async 'DXF erscheint auf der Karte und im Druckbild an derselben Stelle'({seite, pruefe, gleich}) {
    const p = await start(seite); await lade(p, 'plan.dxf', dxf()); await cadDa(p);
    const farbig = `(cv,x,y,r)=>{const d=cv.getContext('2d').getImageData(Math.round(x-r),Math.round(y-r),2*r+1,2*r+1).data;for(let i=3;i<d.length;i+=4)if(d[i]>60)return true;return false}`;
    const r = await p.app(`(()=>{const pr=${farbig},A=crsLL('utm32',${E}+50,${N}),leer=crsLL('utm32',${E}+50,${N}+15);map.setView(A,20,{animate:false});
      const c=cadLayer._c,b=c.getBoundingClientRect(),m=$('#map').getBoundingClientRect(),s=c.width/b.width,at=q=>{const k=map.latLngToContainerPoint(q);return [(k.x+m.left-b.left)*s,(k.y+m.top-b.top)*s]};
      const nw=toLL([-40,30],A),se=toLL([40,-30],A),k=4,cv=document.createElement('canvas');cv.width=960;cv.height=720;const a=map.project(L.latLng(...nw),22),e=map.project(L.latLng(...se),22),px=q=>{const v=map.project(L.latLng(...q),22);return [(v.x-a.x)*cv.width/(e.x-a.x),(v.y-a.y)*cv.height/(e.y-a.y)]};printCad(cv.getContext('2d'),px,k);
      return {karte:pr(c,...at(A),2),karteLeer:pr(c,...at(leer),2),druck:pr(cv,...px(A),1),druckLeer:pr(cv,...px(leer),1)}})()`);
    gleich(r, {karte: true, karteLeer: false, druck: true, druckLeer: false}); gleich(p.fehler, []);
  },
  async 'PDF-Seite mit Maßstab wird in richtiger Größe eingefügt'({seite, pruefe, gleich}) {
    const p = await start(seite); await lade(p, 'plan.pdf', pdf(), 'latin1'); await p.waitForSelector('#pi-nr', {timeout: 15000});
    await p.fill('#pi-nr', '2'); await p.locator('#pi-nr').blur(); await p.waitForFunction(() => document.querySelector('#pi-m').value === '250', null, {timeout: 10000});
    pruefe(/420 × 297 mm/.test(await p.locator('#pi-info').textContent()), 'Blattgröße'); await p.click('#modal-b button:first-child');
    await warte(p, '!!(PR.bg&&bgLayer)');
    const r = await p.app(`(()=>{const c=document.createElement('canvas');c.width=bgImg.naturalWidth;c.height=bgImg.naturalHeight;const x=c.getContext('2d');x.drawImage(bgImg,0,0);const y=Math.round(c.height*(1-420/841.89)),d=x.getImageData(0,y,c.width,1).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]<128)n++;return {breite:bgImg.naturalWidth*PR.bg.mpp,linie:n*PR.bg.mpp,px:c.width}})()`);
    pruefe(Math.abs(r.breite - 105) < .1 && Math.abs(r.linie - 50) < .15 && r.px >= 4000, JSON.stringify(r)); gleich(p.fehler, []);
  },
  async 'Bild-Import funktioniert weiterhin'({seite, gleich}) {
    const p = await start(seite); await lade(p, 'b.png', 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
    await warte(p, '!!(PR.bg&&bgLayer)'); gleich(await p.app('PR.bg.mpp'), 120); gleich(p.fehler, []);
  },
  async 'Adresssuche: Treffer, Quellenangabe, Zwischenspeicher, Koordinaten'({seite, pruefe, gleich}) {
    const anfragen = [], p = await start(seite, {netz: r => { const u = new URL(r.request().url()); if (u.hostname !== 'nominatim.openstreetmap.org') return r.abort(); anfragen.push(u); const q = u.searchParams.get('q');
      if (q === 'kaputt') return r.fulfill({status: 429, body: '', headers: {'access-control-allow-origin': '*'}});
      return r.fulfill({contentType: 'application/json', headers: {'access-control-allow-origin': '*'}, body: JSON.stringify(q === 'nichts' ? [] : [{lat: '53.5527', lon: '9.9941', name: '<img src=x onerror=alert(1)>', display_name: 'x', boundingbox: ['53.5526', '53.5528', '9.9940', '9.9942'], address: {road: 'Jungfernstieg', house_number: '7', suburb: 'Neustadt', city: 'Hamburg', postcode: '20354'}}, {lat: '53.5528', lon: '9.9942', name: 'Laden im Haus', display_name: 'y', address: {road: 'Jungfernstieg', house_number: '7', suburb: 'Neustadt', city: 'Hamburg', postcode: '20354'}}])}); }});
    const suche = async t => { await p.fill('#geo-q', t); await p.press('#geo-q', 'Enter'); };
    await suche('Jungfernstieg 7, Hamburg'); await p.waitForSelector('#geo-r button'); const t = await p.locator('#geo-r').textContent();
    pruefe(t.includes('Jungfernstieg 7') && t.includes('20354 Hamburg') && t.includes('OpenStreetMap'), t); gleich(await p.locator('#geo-r button').count(), 1, 'gleiche Adresse nur einmal'); gleich(await p.locator('#geo-r img').count(), 0, 'HTML aus dem Dienst'); gleich(anfragen[0].searchParams.get('countrycodes'), 'de');
    await p.click('#geo-r button'); await p.waitForTimeout(500); const c = await p.app('map.getCenter()'); pruefe(nah([c.lat, c.lng], [53.5527, 9.9941], 1), 'Karte nicht verschoben');
    await suche('nichts'); await p.waitForFunction(() => /Keine Adresse/.test(document.querySelector('#geo-r').textContent)); await suche('nichts'); await p.waitForTimeout(300); gleich(anfragen.length, 2, 'Zwischenspeicher');
    await suche('kaputt'); await p.waitForFunction(() => /keine Anfragen/.test(document.querySelector('#geo-r').textContent));
    for (const k of ['53,5503 10,0007', '53.5503, 10.0007', '32U 566299 5933955']) { await suche(k); await p.waitForTimeout(400); const m = await p.app('map.getCenter()'); pruefe(nah([m.lat, m.lng], [53.5503, 10.0007], 2), k); }
    gleich(anfragen.length, 3, 'Koordinaten dürfen nicht gesendet werden'); gleich(p.fehler, []);
  }
};
