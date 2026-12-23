/* Automatisch gezeichnete Regelpläne: Zeichenfolge, Abstände, Restbreiten und Sonderfälle.
   Die Linie liegt am rechten Fahrbahnrand; geprüft wird in Metern längs (s) und quer (q) dazu. */
const KREIS = ['B I/16', 'B I/17', 'B IV/4', 'C I/12', 'C I/13', 'C II/8']; // eigene Eingabe, geprüft in kreisverkehr.mjs
const NEU = ['B I/4', 'B I/7', 'B I/8', 'B I/9', 'B I/10', 'B I/12', 'B I/13', 'B II/5', 'B II/6', 'B II/7', 'B II/8', 'B II/10', 'B III/1', 'B IV/3',
  'C I/1', 'C I/3', 'C I/6', 'C I/7', 'C I/8', 'C I/9', 'C I/10', 'C I/11', 'C II/2', 'C II/3', 'C II/5', 'C II/6', 'C II/7', 'C II/AmS 1', 'C II/AmS 2', 'C II/AmS 3'];
// Zeichen mit Abstand zum Bezugspunkt: eigene Richtung | Gegenrichtung (+20 = hinter dem Ende)
const SOLL = {
  'B I/4': '123 −60 | 123 −60', 'B I/7': '123 −60 | 123 −60', 'B I/8': '123 −60, 208 −5, 208 −5 | 123 −60, 308 −5',
  'B I/9': '123 −85, 501-16 −60 | ', 'B I/10': '123 −85, 511-21 −60 | 123 −60', 'B I/12': '123 −85, 531-20 −60 | 123 −85',
  'B I/13': '123 −85, 531-20 −60 | 123 −85, 531-20 −60', 'B II/5': '123 −60 | 123 −85', 'B II/6': '1000-12, 123 −60 | 1000-22, 123 −85',
  'B II/7': '123 −60, 239 | 123 −60', 'B II/8': '123 −60, 239, 241-30 | 123 −60', 'B II/10': '123 −60 | 123 −60', 'B III/1': '123 −85, 531-20 −60 | ',
  'B IV/3': '123 −85, 531-20 −60 | 123 −85, 531-20 −60', 'C I/1': '123 −400 | ', 'C I/3': '123 −400, 274-50 −100, 276 −200, 282 +20 | 123 −400, 276 −200, 280 +20',
  'C I/6': '123 −40, 274-50, 278-50 +20 | 123 −400, 274-50 −100, 276 −200, 280 +20', 'C I/7': '123 −400, 274-50 −100, 274-50 −100, 278-50 +20, 531-10 −200 | ',
  'C I/8': '123 −400, 274-50 −100, 274-50 −100, 278-50 +20, 531-20 −200, 531-20 −200 | 123 −400, 274-50 −100, 278-50 +20',
  'C I/9': '123 −400, 274-50 −100, 278-50 +20, 511-10 −200 | 123 −400, 274-50 −100, 274-50 −100, 278-50 +20, 531-20 −200, 531-20 −200',
  'C I/10': '123 −400, 274-50 −100, 276 −300, 282 +20, 514-20 −200 | 123 −400, 274-50 −100, 276 −300, 282 +20, 514-10 −200',
  'C I/11': '123 −400, 274-50 −100, 278-50 +20, 532-10 −200 | 123 −400, 274-50 −100, 278-50 +20', 'C II/2': '616-31 Blinkpfeil links | 123 −400', 'C II/3': '123 −400, 616-31 Blinkpfeil links | 123 −400',
  'C II/5': '123 −400, 274-50 −100, 278-50 +20, 616-30 Blinkpfeil links | 123 −400, 274-50 −100, 278-50 +20, 616-30 Blinkpfeil links', 'C II/6': '274-50 −200, 278-50 +20, 616-30 Blinkpfeil rechts | 123 −400',
  'C II/7': '123 −400, 274-50 −200, 278-50 +20, 616-30 Blinkpfeil links | 123 −400, 274-50 −200, 278-50 +20', 'C II/AmS 1': '123 −200 | 123 −200', 'C II/AmS 2': '123 −200 | 123 −400, 267',
  'C II/AmS 3': '123 −200 | 123 −400, 274-50 −100, 282 +20'
};
// Zeichnet einen Plan auf einer 30 m langen Linie nach Osten; o überschreibt Angaben des Assistenten
const zeichne = (p, k, o = {}) => p.app(`(()=>{const {k,o}=__arg,X=RPX(k),pts=o.pts||[[53.55,10],toLL([30,0],[53.55,10])];delete o.pts;
  PR.objects=[];Object.assign(PR.assist,{ort:k[0],dauer:/^(B IV|C II)/.test(k)?'kurz':'lang',rpx:k[0]==='B'?k:'',cplan:k[0]==='C'?k:'',fb:Math.max(9,(X.n||0)*3.25),ab:X.r>=6?2:3,gw:2.5,nw:1.5,dz:null,tempo:'',mirror:false,twoWay:true},o);
  renderAssistForm();renderAssistResult();generate(pts);
  const m=q=>{const [x,y]=xy(q,pts[0]);return [x,y]};
  return {obj:PR.objects.map(x=>({...x,m:x.pts?x.pts.map(m):x.ll?[m(x.ll)]:[],abst:x.bp?Math.abs(xy(x.ll,x.bp)[0]):null})),pruef:runChecks(),toast:$('#toast').textContent}})()`, {k, o: {...o}});
export default {
  async 'jeder Regelplan hat eine Zeichnung, Kreisverkehre mit eigener Eingabe'({seite, gleich}) { const p = await seite(); gleich(await p.app('Object.keys(RP).filter(k=>!RP[k][3])'), []); gleich(await p.app("Object.keys(RP).filter(k=>RP[k][3]==='kreis')"), KREIS); gleich(await p.app('Object.keys(RP).filter(k=>RPX(k).f)'), NEU); },
  async 'Zeichenfolge und Entfernungen'({seite, gleich, pruefe}) {
    const p = await seite();
    for (const k of NEU) {
      const {obj} = await zeichne(p, k), seiten = [[], []];
      for (const o of obj.filter(o => o.type === 'sign')) {
        seiten[o.rot === 270 ? 1 : 0].push(o.code + o.v + (o.dl ? ' ' + o.dl.replace(' m', '') : ''));
        if (o.bp) pruefe(Math.abs(o.abst - Math.abs(parseFloat(o.dl.replace('−', '-')))) < .1, `${k}: Z ${o.code} steht ${o.abst} m statt ${o.dl} vom Bezugspunkt`);
      }
      gleich(seiten.map(s => s.sort().join(', ')).join(' | '), SOLL[k], k);
    }
    gleich(p.fehler, []);
  },
  async 'keine Prüffehler, Bakenabstände eingehalten'({seite, gleich, pruefe}) {
    const p = await seite();
    for (const k of NEU) { const {obj, pruef} = await zeichne(p, k); gleich(pruef.filter(x => x.s === 'err').map(x => x.t), [], k); pruefe(k === 'C II/3' || obj.some(o => o.type === 'baken'), k + ' ohne Leitbaken'); pruefe(obj.every(o => o.m.flat().every(Number.isFinite)), k + ' mit ungültigen Koordinaten'); }
  },
  async 'keine zwei Leitbaken am selben Platz'({seite, gleich}) {
    const p = await seite();
    for (const k of NEU) { await zeichne(p, k); gleich(await p.app(`(()=>{const q=PR.objects.filter(o=>o.type==='baken').flatMap(o=>stations(o.pts,o.max).pos);let n=0;q.forEach((a,i)=>q.slice(i+1).forEach(b=>{if(dist(a,b)<.3)n++}));return n})()`), 0, k); }
  },
  async 'Fahrbahn frei: Leitbaken und Arbeitsbereich ragen nicht in die bemaßten Restbreiten'({seite, pruefe}) {
    const p = await seite();
    for (const k of NEU) { const {obj} = await zeichne(p, k);
      for (const d of obj.filter(o => o.type === 'dim' && o.cat !== 'frei')) { const s = d.m[0][0], [u, v] = d.m.map(q => q[1]).sort((a, b) => a - b);
        for (const o of obj.filter(o => o.type === 'baken' || (o.type === 'area' && o.kind === 'arbeit'))) { const n = o.m.length;
          for (let i = 0; i < n - (o.type === 'baken' ? 1 : 0); i++) { const a = o.m[i], b = o.m[(i + 1) % n]; if (Math.min(a[0], b[0]) > s || Math.max(a[0], b[0]) < s || Math.abs(a[0] - b[0]) < .01) continue;
            const q = a[1] + (b[1] - a[1]) * (s - a[0]) / (b[0] - a[0]); pruefe(q <= u + .01 || q >= v - .01, `${k}: ${o.type} bei q=${q.toFixed(2)} liegt im Maß ${u.toFixed(2)}–${v.toFixed(2)}`); } } } }
  },
  async 'Verschwenkungen gelb markiert mit höchstens 1:10'({seite, pruefe}) {
    const p = await seite();
    for (const k of ['B I/4', 'B I/10', 'B I/13', 'B II/7', 'C I/3', 'C I/9', 'C I/10', 'C I/11']) { const {obj} = await zeichne(p, k);
      for (const o of obj.filter(o => o.type === 'mark' && o.style === 'voll' && o.m.length > 2)) for (let i = 1; i < o.m.length; i++) { const dx = Math.abs(o.m[i][0] - o.m[i - 1][0]), dy = Math.abs(o.m[i][1] - o.m[i - 1][1]); pruefe(dy <= dx / 10 + .01, `${k}: ${dy.toFixed(2)} m auf ${dx.toFixed(2)} m`); } }
  },
  async 'zu schmale Fahrbahn und Spiegeln werden mit Begründung abgelehnt'({seite, gleich, pruefe}) {
    const p = await seite();
    let r = await zeichne(p, 'B I/13', {fb: 6.5}); gleich(r.obj.length, 0); pruefe(/mind\. 11,00 m/.test(r.toast), r.toast);
    r = await zeichne(p, 'C I/7', {mirror: true}); pruefe(r.obj.length > 5, 'nicht gezeichnet'); gleich([await p.app('PR.assist.mirror'), await p.app("!!$('#g-mir')")], [false, false], 'Spiegeln');
    r = await zeichne(p, 'B II/6', {mirror: true}); pruefe(r.obj.some(o => o.code === '1000-22' && o.m[0][0] < 0), 'Zusatzzeichen nicht gespiegelt');
  },
  async 'Einbahn- und Richtungsfahrbahn ohne Zeichen für den Gegenverkehr'({seite, gleich}) {
    const p = await seite();
    for (const k of ['B I/4', 'B I/9', 'B I/10', 'B I/12', 'B II/7', 'C I/3']) { const {obj, pruef} = await zeichne(p, k, {twoWay: false, fb: /B I\/(9|10|12)/.test(k) ? 6.5 : 9, ab: k === 'B I/10' ? 3 : 2}); gleich(obj.filter(o => o.type === 'sign' && o.rot === 270).length, 0, k); gleich(pruef.filter(x => x.s === 'err').map(x => x.t), [], k); }
  },
  async 'Hinweise bei langer Engstelle, Wiederholung über 1000 m und Höchstgeschwindigkeit'({seite, gleich, pruefe}) {
    const p = await seite(), lang = m => [[53.55, 10], [53.55, 10 + m / 66150]];
    pruefe(/zulässig sind 50 m/.test((await zeichne(p, 'B II/8', {pts: lang(45)})).toast), 'kein Hinweis zur Engstelle');
    const r = await zeichne(p, 'C I/3', {pts: lang(1600)}); gleich(r.obj.filter(o => o.code === '274' && !o.bp).length, 2); gleich(r.obj.filter(o => o.code === '276' && !o.bp).length, 2);
    const t = await zeichne(p, 'B I/4', {tempo: '30'}); gleich(t.obj.filter(o => o.code === '278').length, 2); gleich(t.obj.filter(o => o.code === '123').every(o => o.zz[0].v === '-30'), true);
  },
  async 'geknickte Linie bleibt zusammenhängend'({seite, pruefe}) {
    const p = await seite(), pts = [[53.55, 10], [53.55, 10.0003], [53.5501, 10.0006]];
    for (const k of NEU) { const {obj} = await zeichne(p, k, {pts}); for (const o of obj.filter(o => o.pts)) for (let i = 1; i < o.m.length; i++) pruefe(Math.hypot(o.m[i][0] - o.m[i - 1][0], o.m[i][1] - o.m[i - 1][1]) < 160, k + ' mit Sprung in ' + o.type); }
  }
};
