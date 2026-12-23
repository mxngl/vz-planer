import {readFile} from 'node:fs/promises';
const pdf = async (p, klick) => { const [d] = await Promise.all([p.waitForEvent('download', {timeout: 60000}), p.app('void exportPDF()'), klick && klick()]); return (await readFile(await d.path())).toString('latin1'); };
export default {
  async 'Beispiel: Übersicht und Detail zeigen zusammen jedes Objekt'({seite, gleich}) {
    const p = await seite(); await p.app('loadDemo()'); gleich(await p.app('planSheets().map(s=>[s.art,s.scale])'), [['uebersicht', 1000], ['detail', 250]]); gleich(await p.app('nichtGedruckt().length'), 0);
    const t = await pdf(p); gleich((t.match(/\/Type \/Page\b(?!s)/g) || []).length, 4, 'Seiten'); gleich(/\/BaseFont \/Helvetica/.test(t), false, 'nicht eingebettete Schrift');
  },
  async 'einzelner Druckrahmen meldet abgeschnittene Zeichen als Fehler'({seite, pruefe}) {
    const p = await seite(); await p.app("loadDemo();PR.print.mode='einzel';refresh()"); pruefe((await p.app('runChecks()')).some(c => c.s === 'err' && /fehlen im PDF/.test(c.t)), 'kein Fehler gemeldet');
    await pdf(p, () => p.click('#modal-b .y')); pruefe(await p.app('PR.print.mode') === 'auto', 'Übersicht nicht ergänzt');
  },
  async 'alle Bauphasen werden gedruckt'({seite, gleich}) {
    const p = await seite(); await p.app("loadDemo();PR.ph.push({id:'b',name:'Bauphase 2',objects:clone(PR.objects)});renderPhases();$('#x-ph').value='alle';$('#x-antrag').checked=$('#x-bom').checked=false"); const t = await pdf(p); gleich((t.match(/\/Type \/Page\b(?!s)/g) || []).length, 4); gleich(await p.app('PR.pi'), 0);
  },
  async 'lange Arbeitsstelle passt auf den Detailplan'({seite, pruefe}) {
    const p = await seite(); await p.app("Object.assign(PR.assist,{fb:9,ab:3});renderAssistResult();generate([[53.55,10],[53.55,10.002]])"); pruefe((await p.app('nichtGedruckt().length')) === 0, 'Objekte fehlen'); pruefe((await p.app("planSheets().find(s=>s.art==='detail'||s.art==='gesamt').scale")) >= 500, 'Maßstab');
  }
};
