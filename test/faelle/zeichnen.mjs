export default {
  async 'jedes Zeichenwerkzeug legt mit Klicks auf die Karte sein Objekt an'({seite, gleich}) {
    const p = await seite(), fehler = []; p.on('pageerror', e => fehler.push(e.message)); await p.app("modalEnd&&modalEnd(null);PR.objects=[];refresh();map.setView([53.55,10],18,{animate:false})");
    const m = await p.app("(()=>{const r=map.getContainer().getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()"), art = {};
    for (const [t, n] of [["{id:'sign',code:'123'}", 1], ["'lsa'", 1], ["'text'", 1], ["'road'", 2], ["'area'", 3], ["'notweg'", 3], ["'baken'", 2], ["'kegel'", 2], ["'schranke'", 2], ["'gitter'", 2], ["'mark'", 2], ["'dim'", 2], ["'route'", 3]]) {
      await p.app(`PR.objects=[];refresh();setTool(${t})`);
      for (const [x, y] of [[-120, 60], [120, 60], [120, -90]].slice(0, n)) { await p.mouse.click(m[0] + x, m[1] + y); await p.waitForTimeout(30); }
      if (await p.app('draft.length')) await p.keyboard.press('Enter');
      art[t] = await p.app("[PR.objects[0]?.type,selIds.has(PR.objects[0]?.id),PR.objects.length>1]");
    }
    gleich(fehler, []); gleich(Object.entries(art).filter(([, a]) => !a[0] || !a[1]), []); gleich([art["'route'"][2], await p.app('PR.antrag.umleitung')], [true, true], 'Umleitungszeichen');
  },
  async 'Strecken stimmen mit UTM-Koordinaten überein'({seite, pruefe}) {
    // 100 m Ost und 100 m Nord in UTM 32N, Hamburg; Maßstabsfaktor der Abbildung dort rund 0,99965
    const p = await seite(); const d = await p.app("(()=>{const a=crsLL('utm32',565811,5933977);return [dist(a,crsLL('utm32',565911,5933977)),dist(a,crsLL('utm32',565811,5934077))]})()");
    pruefe(d.every(x => Math.abs(x - 100.035) < .01), d.join(' / '));
  },
  async 'Restbreite im Plan gleich Restbreite im Assistenten, gemessen bis zur Leitbake'({seite, gleich}) {
    const p = await seite(); await p.app('loadDemo()');
    gleich(await p.app("(()=>{const b=PR.objects.find(o=>o.type==='baken').pts,d=PR.objects.find(o=>o.type==='dim'&&o.cat==='wech').pts;return [+dist(d[0],d[1]).toFixed(2),+rest(PR.assist).toFixed(2),+Math.abs(xy(d[0],b[0])[1]).toFixed(2)]})()"), [4, 4, 0]);
  },
  async 'vierstreifiger Plan stellt die Fahrbahnbreite ein und wieder zurück'({seite, gleich}) {
    const p = await seite(); const s = v => p.app(`(()=>{const e=$('#as-rpx');e.value='${v}';e.dispatchEvent(new Event('change'));return PR.assist.fb})()`);
    gleich([await s('B I/13'), await s('B I/3')], [13, 6.5]);
  },
  async 'kopierte Umleitung behält eigene Zeichen'({seite, gleich}) {
    const p = await seite(); gleich(await p.app("(()=>{const q=(x,y)=>toLL([x,y],[53.55,10]);const r=Object.assign(newRoute([q(0,0),q(0,250),q(400,250)]),{id:'r'});PR.objects=[r];setRouteSigns(r);const n=signsOfRoute(r).length;selectMany(PR.objects.map(o=>o.id));duplizieren();const k=PR.objects.filter(o=>o.type==='route')[1];return [signsOfRoute(r).length===n,signsOfRoute(k).length===n,k.zsig===routeSig(k)]})()"), [true, true, true]);
  },
  async 'Mehrfachauswahl löschen, kopieren, einfügen'({seite, gleich, pruefe}) {
    const p = await seite(); await p.app('modalEnd&&modalEnd(null)'); await p.app('loadDemo()'); const n = await p.app('PR.objects.length');
    await p.keyboard.press('Control+a'); const m = await p.app('selIds.size'); pruefe(m > 10, 'nur ' + m + ' ausgewählt');
    await p.keyboard.press('Control+c'); await p.keyboard.press('Control+v'); gleich(await p.app('PR.objects.length'), n + m);
    await p.keyboard.press('Delete'); gleich(await p.app('PR.objects.length'), n); await p.keyboard.press('Control+z'); gleich(await p.app('PR.objects.length'), n + m);
  },
  async 'Auswahl mit der Maus ziehen und mit Rahmen wählen'({seite, pruefe, gleich}) {
    const p = await seite(); await p.app('modalEnd&&modalEnd(null)');
    await p.app("PR.objects=[{id:'a',type:'area',kind:'arbeit',pts:[[0,0],[20,0],[20,10],[0,10]].map(q=>toLL(q,[53.55,10]))}];map.setView([53.55,10],20,{animate:false});refresh()");
    const s = await p.app("(()=>{const r=map.getContainer().getBoundingClientRect(),q=map.latLngToContainerPoint(toLL([10,5],[53.55,10]));return [r.left+q.x,r.top+q.y]})()");
    await p.keyboard.down('Shift'); await p.mouse.move(s[0] - 260, s[1] + 160); await p.mouse.down(); await p.mouse.move(s[0] + 260, s[1] - 160, {steps: 4}); await p.mouse.up(); await p.keyboard.up('Shift'); gleich(await p.app('[...selIds]'), ['a'], 'Rahmen');
    const v = await p.app('PR.objects[0].pts[0]'); await p.waitForTimeout(80); await p.mouse.move(...s); await p.mouse.down(); await p.mouse.move(s[0] + 60, s[1], {steps: 5}); await p.mouse.up(); await p.waitForTimeout(80);
    pruefe((await p.app('PR.objects[0].pts[0]'))[1] > v[1], 'nicht verschoben'); gleich(await p.app('[...selIds]'), ['a'], 'Auswahl nach dem Ziehen');
  },
  async 'gesperrte und ausgeblendete Ebenen'({seite, gleich, pruefe}) {
    const p = await seite(); await p.app('loadDemo()'); await p.app("PR.ui.lay={sign:{l:true},dim:{h:true}};refresh();alleWaehlen()");
    gleich(await p.app("auswahl().filter(o=>o.type==='sign'||o.type==='dim').length"), 0); pruefe((await p.app('runChecks()')).some(c => /Ausgeblendete/.test(c.t)), 'kein Hinweis auf ausgeblendete Ebene');
  },
  async 'Beschriftungen überdecken weder Zeichen noch einander'({seite, gleich}) {
    const p = await seite(); await p.app('loadDemo()');
    const n = await p.app("(()=>{const px=q=>{const p=map.latLngToLayerPoint(q);return [p.x,p.y]};const l=layoutLabels(PR.objects,px,{sym:34,fs:12,fd:12,fm:13,tw:tw_});const ov=(a,b)=>Math.min(a[2],b[2])-Math.max(a[0],b[0])>1&&Math.min(a[3],b[3])-Math.max(a[1],b[1])>1;let n=0;const z=PR.objects.filter(o=>o.type==='sign'||o.type==='lsa').map(o=>symbolBox(o,px,34));l.forEach((a,i)=>{z.forEach(r=>{if(ov(a.b,r))n++});l.slice(i+1).forEach(b=>{if(ov(a.b,b.b))n++})});return n})()"); gleich(n, 0, 'Überdeckungen');
  }
};
