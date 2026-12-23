/* Regelpläne mit Kreisverkehr: Eingabe durch Mitte, Radien und Zufahrten (14c-kreisverkehr.js).
   Winkel in Grad, Nord = 0, im Uhrzeigersinn; Meter ab Kreismitte. */
const RAND = ['B I/16', 'C I/12'], VOLL = ['B I/17', 'C I/13'], INSEL = ['B IV/4', 'C II/8'], ALLE = [...RAND, ...VOLL, ...INSEL];
const RI = 8, RA = 15;
// Zufahrten je Art: [Winkel, Abstand]; die erste ist die betroffene bzw. gesperrte
const vier = k => VOLL.includes(k) ? [[90, 24], [180, 31], [270, 26], [0, 31]] : [[0, 36], [90, 26], [180, 26], [270, 26]];
const zeichne = (p, k, o = {}) => p.app(`(()=>{const {k,o}=__arg,X=RPX(k),q=([w,r])=>toLL([r*Math.sin(w*D2R),r*Math.cos(w*D2R)],[53.55,10]);
  PR.objects=[];Object.assign(PR.assist,{ort:k[0],dauer:/^(B IV|C II)/.test(k)?'kurz':'lang',rpx:k[0]==='B'?k:'',cplan:k[0]==='C'?k:'',fb:7,ab:3.5,kb:X.kr==='insel'?1.8:3,gw:2.5,dz:null,tempo:'',mirror:false},o.a||{});
  renderAssistForm();renderAssistResult();$('#toast').textContent='';
  generate([q([0,0]),q([90,o.ri||${RI}]),q([0,o.ra||${RA}]),...(X.kr==='insel'?(o.bereich||[[90,8],[0,8]]).map(q):[]),...o.arme.map(q)]);
  const m=l=>xy(l,[53.55,10]);
  return {obj:PR.objects.map(x=>({...x,m:x.pts?x.pts.map(m):[m(x.ll)],st:x.type==='baken'?stations(x.pts,x.max).pos.map(m):null,abst:x.bp?dist(x.ll,x.bp):null})),pruef:runChecks(),toast:$('#toast').textContent,felder:[...document.querySelectorAll('#a-form [data-ak]')].map(e=>e.dataset.ak)}})()`, {k, o: {arme: vier(k), ...o}});
const r = q => Math.hypot(...q), typ = (z, t, f = () => true) => z.obj.filter(o => o.type === t && f(o));
const maengel = z => z.pruef.filter(x => x.s === 'err' || (x.s === 'warn' && /Z 123|Leitbaken|Leitkegel|Warnleuchten|Haltlinie|Restbreiten|Absperrung/.test(x.t))).map(x => x.t);
export default {
  async 'Zeichen je Zufahrt nach Regelplan, richtig gedreht und im richtigen Abstand'({seite, gleich, pruefe}) {
    const p = await seite();
    const kette = '123 −400 m, 131 −200 m, 274-50 −300 m', b = '123 −60 m', c2 = '123 −200 m';
    const soll = {'B I/16': [b, b, b, b], 'B I/17': [b, '1000-12, 250, 357-51', b, `${b}, 214-30, 250`], 'B IV/4': [b, b, b, b],
      'C I/12': [kette, kette, kette, kette], 'C I/13': [kette, '250, 357', kette, kette.replace('274', '214-30, 250, 274')], 'C II/8': [c2, c2, c2, c2]};
    soll['B I/17'][0] = '1000-22, ' + b;
    for (const k of ALLE) { const z = await zeichne(p, k), je = [180, 270, 0, 90].map(w => typ(z, 'sign', o => o.rot === w)); // Zufahrt Nord, Ost, Süd, West
      gleich(je.map(l => l.map(o => o.code + o.v + (o.dl ? ' ' + o.dl : '')).sort().join(', ')), soll[k], k); gleich(je.flat().length, typ(z, 'sign').length, k + ' schräg gedrehte Zeichen');
      for (const o of typ(z, 'sign', o => o.bp)) pruefe(Math.abs(o.abst - parseFloat(o.dl.slice(1))) < .15, `${k}: Z ${o.code} steht ${o.abst} m vor dem Bezugspunkt`);
      // rechts neben der eigenen Fahrbahnhälfte: Fahrtrichtung (sin, cos), rechts davon (cos, −sin)
      for (const o of typ(z, 'sign', o => o.code === '123')) { const w = o.rot * Math.PI / 180, quer = o.m[0][0] * Math.cos(w) - o.m[0][1] * Math.sin(w); pruefe(Math.abs(quer - (k[0] === 'B' ? 4.3 : 5.4)) < .05, `${k}: Z 123 quer ${quer}`); } }
    gleich(p.fehler, []);
  },
  async 'ohne Prüffehler bei drei, vier und fünf Zufahrten in schiefer Lage'({seite, gleich, pruefe}) {
    const p = await seite();
    const lagen = [vier, () => [[20, 34], [130, 36], [255, 36]], () => [[350, 34], [60, 34], [135, 34], [200, 34], [275, 34]], k => { const [a, ...l] = vier(k); return [a, ...l.reverse()]; }];
    for (const k of ALLE) for (const [i, l] of lagen.entries()) { const z = await zeichne(p, k, {arme: l(k)}), n = `${k} Lage ${i}`;
      pruefe(z.obj.length > 8, `${n}: ${z.toast}`); gleich(maengel(z), [], n); pruefe(z.obj.every(o => o.m.flat().every(Number.isFinite)), n + ' mit ungültigen Koordinaten');
      const alle = typ(z, 'baken').flatMap(o => o.st); let d = 0; alle.forEach((a, x) => alle.slice(x + 1).forEach(b => { if (Math.hypot(a[0] - b[0], a[1] - b[1]) < .3) d++; })); gleich(d, 0, n + ' doppelte Leitelemente');
      for (const o of z.obj.filter(o => o.pts && o.type !== 'area')) for (let j = 1; j < o.m.length; j++) pruefe(Math.hypot(o.m[j][0] - o.m[j - 1][0], o.m[j][1] - o.m[j - 1][1]) < 40, n + ' mit Sprung in ' + o.type); }
    gleich(p.fehler, []);
  },
  async 'Reihenfolge der übrigen Zufahrten ist gleichgültig'({seite, gleich}) {
    const p = await seite(), bild = z => z.obj.filter(o => o.type !== 'lsa').map(o => o.type + o.m.map(q => q.map(v => Math.round(v * 10) / 10 + 0)).join(' '));
    for (const k of ALLE) { const [a, b, c, d] = vier(k); gleich(bild(await zeichne(p, k, {arme: [a, d, b, c]})), bild(await zeichne(p, k)), k); }
  },
  async 'freie Fahrbahn: keine Absperrung und kein Arbeitsbereich in der Restbreite'({seite, gleich, pruefe}) {
    const p = await seite();
    const breite = (z, cat) => typ(z, 'dim', o => o.cat === cat).map(o => +Math.hypot(o.m[0][0] - o.m[1][0], o.m[0][1] - o.m[1][1]).toFixed(2));
    for (const k of ALLE) { const z = await zeichne(p, k), pts = [...typ(z, 'baken').flatMap(o => o.st), ...typ(z, 'schranke').flatMap(o => o.m), ...typ(z, 'area').flatMap(o => o.m)];
      gleich(breite(z, 'kreis'), [RAND.includes(k) ? 4 : VOLL.includes(k) ? 7 : 5.2], k); gleich(breite(z, 'wech'), RAND.includes(k) ? [3.5] : VOLL.includes(k) ? [3.5, 3.5] : [], k);
      for (const [x, y] of pts) { const l = Math.hypot(x, y);
        if (RAND.includes(k)) { pruefe(l < RI || l > RA - 3 - .02, `${k}: Punkt ${x.toFixed(1)}/${y.toFixed(1)} im Kreis`); pruefe(!(y > RA && y < 36.1 && x > -3.4 && x < -.02), k + ': Einfahrt verstellt'); }
        if (VOLL.includes(k)) pruefe(!(x < -.5 && l > RI + .05 && l < RA), `${k}: Punkt ${x.toFixed(1)}/${y.toFixed(1)} im Wechselverkehr`);
        if (INSEL.includes(k)) pruefe(l < RI + 1.82, k + ': Absperrung im freien Teil'); } }
  },
  async 'Absperrung nach Regelplan: Abstände, Warnleuchten, Schranken'({seite, gleich, pruefe}) {
    const p = await seite(), z = {}; for (const k of ALLE) z[k] = await zeichne(p, k);
    const max = {'B I/16': 5, 'B I/17': 5, 'B IV/4': 2, 'C I/12': 12, 'C I/13': 3, 'C II/8': 2};
    for (const k of ALLE) { pruefe(typ(z[k], 'baken').every(o => o.max <= max[k]), k); for (const o of typ(z[k], 'baken')) for (let i = 1; i < o.st.length; i++) pruefe(Math.hypot(o.st[i][0] - o.st[i - 1][0], o.st[i][1] - o.st[i - 1][1]) <= max[k] + .01, k); }
    gleich(typ(z['C I/12'], 'baken', o => o.kind === '605-10').every(o => o.max <= 5), true, 'Kreisfahrbahn C I/12');
    for (const k of VOLL) { gleich(typ(z[k], 'schranke', o => o.lamps === 'rot').map(o => [o.kind, o.lmin]), Array(2).fill([k[0] === 'B' ? 'gitter' : 'fb', 5]), k); gleich(typ(z[k], 'baken', o => o.kind === '605-40')[0].lamps, 'jede', k); }
    for (const k of INSEL) gleich([typ(z[k], 'lsa').length, typ(z[k], 'baken').every(o => o.kind === '610-41' && o.lamps === 'keine')], [0, true], k);
    for (const [k, n] of [['B I/16', 4], ['C I/12', 4], ['B I/17', 3], ['C I/13', 3]]) gleich([typ(z[k], 'mark', o => o.style === 'halt').length, typ(z[k], 'lsa', o => o.label).length], [n, n], k);
    gleich(typ(z['C I/12'], 'mark', o => o.style === 'voll').length, 1);
  },
  async 'unbrauchbare Eingaben werden mit Begründung abgelehnt'({seite, gleich, pruefe}) {
    const p = await seite();
    for (const [k, o, re] of [['B I/16', {ra: 9}, /Kreisfahrbahn wäre 1,0 m/], ['B I/16', {arme: [[0, 30], [90, 30]]}, /drei Zufahrten/], ['B I/16', {arme: [[0, 30], [12, 30], [180, 30]]}, /zu dicht/],
      ['B I/16', {arme: [[0, 10], [90, 30], [180, 30]]}, /außerhalb/], ['C I/12', {a: {kb: 6.5}}, /Kreisfahrbahn passt nicht/], ['C I/13', {a: {ab: 7}}, /Gesperrte Breite der Zufahrt/], ['B IV/4', {bereich: [[90, 8], [95, 8]]}, /ganze Mittelinsel/]]) {
      const z = await zeichne(p, k, o); gleich(z.obj.length, 0, k); pruefe(re.test(z.toast), z.toast); }
    const eng = await zeichne(p, 'B I/16', {a: {kb: 5}}); gleich(maengel(eng).length, 1); pruefe(/Kreisverkehr: 2,00 m/.test(maengel(eng)[0]), maengel(eng)[0]);
  },
  async 'Assistent: Auswahl, Felder und Klickfolge auf der Karte'({seite, gleich, pruefe}) {
    const p = await seite();
    const plan = o => p.app(`(()=>{Object.assign(PR.assist,{ort:'B',dauer:'lang',bereich:'fahrbahn',fbtyp:'zwei',rpx:'',kurz:'kreisel'},__arg);renderAssistForm();renderAssistResult();return lastRes.plan})()`, o);
    gleich([await plan({mass: 'kreisel'}), await plan({mass: 'kreisel_voll'}), await plan({dauer: 'kurz'})], ['B I/16', 'B I/17', 'B IV/4']);
    const f = async k => (await zeichne(p, k)).felder.filter(x => ['fb', 'ab', 'kb', 'gw', 'twoWay'].includes(x));
    gleich([await f('B I/16'), await f('C I/13'), await f('C II/8')], [['fb', 'ab', 'kb', 'gw'], ['fb', 'ab'], ['fb', 'kb']]);
    await zeichne(p, 'B I/16');
    const e = await p.app(`(async()=>{PR.objects=[];const hin=[],h=()=>hin.push($('#hint-t').textContent),klick=(w,r)=>{const q=toLL([r*Math.sin(w*D2R),r*Math.cos(w*D2R)],[53.55,10]);map.fire('mousemove',{latlng:L.latLng(q)});map.fire('click',{latlng:L.latLng(q),containerPoint:map.latLngToContainerPoint(q),originalEvent:{}});h()};
      $('#a-gen').click();h();for(const [w,r] of [[0,0],[90,8],[0,15],[0,36],[90,26]])klick(w,r);await finishDraft();const frueh=[tool.id,draft.length,PR.objects.length];klick(180,26);klick(270,26);await finishDraft();
      return {hin,frueh,ende:[tool.id,draft.length,PR.objects.length>30]}})()`);
    ['Mitte der Mittelinsel', 'Rand der Mittelinsel', 'Äußeren Rand', 'Zufahrt mit der Arbeitsstelle', '2. Zufahrt', '3. Zufahrt', '4. Zufahrt', '5. Zufahrt'].forEach((t, i) => pruefe(e.hin[i].startsWith(t), `Hinweis ${i}: ${e.hin[i]}`));
    gleich(e.frueh, ['kreis', 5, 0], 'zu früh beendet: Punkte bleiben'); gleich(e.ende, ['select', 0, true]); gleich(p.fehler, []);
  },
  async 'Höchstgeschwindigkeit innerorts an allen Zufahrten, Rückgängig entfernt alles'({seite, gleich}) {
    const p = await seite(), z = await zeichne(p, 'B I/16', {a: {tempo: '30'}});
    gleich([typ(z, 'sign', o => o.code === '123' && o.zz[0].v === '-30').length, typ(z, 'sign', o => o.code === '278').length], [4, 4]);
    gleich(await p.app('(undo(),PR.objects.length)'), 0);
  }
};
