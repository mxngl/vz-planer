import {readFile} from 'node:fs/promises';
export default {
  async 'Start ohne Fehler'({seite, gleich}) { const p = await seite(); gleich(p.fehler, [], 'Fehler in der Konsole'); },
  async 'jeder automatisch zeichenbare Regelplan erzeugt Objekte ohne Prüffehler'({seite, pruefe, gleich}) {
    const p = await seite();
    const r = await p.app(`(()=>{const out=[];for(const k of Object.keys(RP)){if(!RP[k][3]||RP[k][3]==='kreis')continue; // Kreisverkehre: kreisverkehr.mjs
     
      PR.objects=[];Object.assign(PR.assist,{ort:k[0],dauer:/^(B IV|C II)/.test(k)?'kurz':'lang',rpx:k[0]==='B'?k:'',cplan:k[0]==='C'?k:'',fb:k==='B I/11'?13:Math.max(9,(RPX(k).n||0)*3.25),ab:RP[k][5]&&RP[k][5].r>=6?2:3,gw:2.5,nw:1.5,dz:null});
      renderAssistForm();renderAssistResult();generate([[53.5500,10.0000],[53.5500,10.0004]]);
      const c=runChecks();out.push([k,PR.objects.length,c.filter(x=>x.s==='err').map(x=>x.t)])}return out})()`);
    pruefe(r.length >= 22, 'nur ' + r.length + ' Regelpläne'); for (const [k, n, e] of r) { pruefe(n >= 4, k + ' hat nur ' + n + ' Objekte'); gleich(e, [], k); } gleich(p.fehler, []);
  },
  async 'Rückgängig und Wiederholen'({seite, gleich}) {
    const p = await seite(); await p.app('loadDemo()'); const n = await p.app('PR.objects.length');
    await p.app('snap();PR.objects.pop();refresh()'); await p.app('undo()'); gleich(await p.app('PR.objects.length'), n); await p.app('redo()'); gleich(await p.app('PR.objects.length'), n - 1);
  },
  async 'PDF-Export liefert eine Datei'({seite, pruefe, gleich}) {
    const p = await seite(); await p.app('loadDemo()');
    const [d] = await Promise.all([p.waitForEvent('download', {timeout: 60000}), p.app('void exportPDF()')]);
    const b = await readFile(await d.path()); pruefe(b.subarray(0, 5).toString() === '%PDF-' && b.length > 20000, 'keine gültige PDF'); gleich(p.fehler, []);
  }
};
