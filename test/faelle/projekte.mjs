export default {
  async 'Projekt übersteht Neuladen'({seite, bereit, gleich}) {
    const p = await seite(); await p.app('loadDemo()'); await p.app("PR.name='Hafenstraße';$('#pname').value=PR.name;autosave()"); await p.app('saveNow()');
    const n = await p.app('PR.objects.length'); await p.reload(); await bereit(p);
    gleich([await p.app('PR.name'), await p.app('PR.objects.length')], ['Hafenstraße', n]);
  },
  async 'zweiter Tab überschreibt den ersten nicht'({seite, pruefe, gleich}) {
    const a = await seite(); await a.app("PR.name='Eins';autosave()"); await a.app('saveNow()'); const id = await a.app('PR.id');
    const b = await seite({ctx: a.context()});
    pruefe(await b.app('PR.id') !== id, 'beide Tabs haben dasselbe Projekt offen'); gleich(await b.app(`openProject('${id}')`), false, 'Öffnen im zweiten Tab');
    await b.app("PR.name='Zwei';autosave()"); await b.app('saveNow()'); gleich((await b.app("dbAll('projects').then(l=>l.map(x=>x.name).sort())")), ['Eins', 'Zwei']);
  },
  async 'Plan der früheren Fassung wird übernommen'({seite, gleich, browser, url}) {
    const ctx = await browser.newContext({serviceWorkers: 'block', viewport: {width: 1440, height: 900}});
    await ctx.addInitScript(() => { if (!localStorage.getItem('vorbereitet')) { localStorage.setItem('vorbereitet', 1); localStorage.setItem('vzplaner.projekt.v1', JSON.stringify({v: 1, name: 'Alter Plan', objects: [{id: 'x', type: 'sign', code: '274', val: '30', ll: [53.55, 10]}], antrag: {firma: 'Bau AG', phase: 'BP 2'}, print: {scale: 500}})); } });
    const p = await seite({ctx});
    gleich([await p.app('PR.name'), await p.app('PR.objects[0].v'), await p.app('PR.print.scale'), await p.app('PR.ph[0].name')], ['Alter Plan', '-30', 500, 'BP 2']);
  },
  async 'Bauphasen haben eigene Objekte'({seite, gleich}) {
    const p = await seite(); await p.app('loadDemo()'); const n = await p.app('PR.objects.length');
    await p.app("snap();PR.ph.push({id:'b',name:'Bauphase 2',objects:[]});gotoPhase(1);afterLoad(false)"); gleich(await p.app('PR.objects.length'), 0);
    await p.app('undo()'); gleich([await p.app('PR.ph.length'), await p.app('PR.objects.length')], [1, n]);
  },
  async 'Sicherung lässt sich wieder einlesen'({seite, gleich}) {
    const p = await seite(); await p.app('loadDemo()'); await p.app('saveNow()');
    const n = await p.app("(async()=>{const alle=(await dbAll('projects')).map(x=>JSON.parse(x.data));await ladeDatei(new File([JSON.stringify({vzplaner:'sicherung',projekte:alle})],'a.json')).catch(()=>{});return 1})(),new Promise(r=>setTimeout(()=>dbAll('projects').then(l=>r(l.length)),600))"); gleich(n, 2);
  }
};
