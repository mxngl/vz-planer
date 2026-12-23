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
  },
  async 'fällt die Vektorkarte aus, kommen die Kacheln ins PDF'({seite, pruefe, gleich}) {
    // Stil ist da, die Quellenbeschreibung nicht: MapLibre meldet dann „fertig“, zeichnet aber nichts
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkmPm/HgAFJAJMPxkrYAAAAABJRU5ErkJggg==', 'base64'), kopf = {'access-control-allow-origin': '*'};
    const netz = r => { const u = r.request().url(); return /raster/.test(u) ? r.fulfill({body: png, contentType: 'image/png', headers: kopf}) : /styles/.test(u) ? r.fulfill({json: {version: 8, sources: {k: {type: 'vector', url: 'https://sgx.geodatenzentrum.de/k.json'}}, layers: [{id: 'l', type: 'fill', source: 'k', 'source-layer': 'x'}]}, headers: kopf}) : r.abort(); };
    const p = await seite({netz}); await p.app("loadDemo();setBase('bm_farbe')");
    const r = await p.app("(async()=>{const x=await renderPlanCanvas(4,planSheets()[1],null);return [x.note,x.cv.getContext('2d').getImageData(5,5,1,1).data[0]<253]})()"); gleich(r, ['', true]);
  },
  async 'ohne erreichbare Karte warnt ein Dialog vor dem Speichern'({seite, pruefe}) {
    const p = await seite(); await p.app("modalEnd&&modalEnd(null);loadDemo();setBase('bm_farbe')"); await p.app('void exportPDF()'); await p.waitForSelector('#modal h2:has-text("Karte fehlt im PDF")', {timeout: 60000}); pruefe(await p.isVisible('#modal'), 'Dialog nicht sichtbar');
  },
  async 'Zeichen am selben Pfosten liegen im Plan nicht übereinander'({seite, pruefe}) {
    const p = await seite(); const v = await p.app("(()=>{const px=q=>{const [x,y]=xy(q,[53.55,10]);return [x*10,-y*10]};const z=[['121',0,0,0],['250',90,0,.2],['259',0,.3,0],['123',90,.5,1]].map(([code,rot,x,y],i)=>({id:'z'+i,type:'sign',code,v:defV(code),rot,ll:toLL([x,y],[53.55,10])}));const m=stiele(z,px,()=>40),b=z.map(o=>symbolBox(o,px,40,m.get(o.id)));let n=0;b.forEach((a,i)=>b.slice(i+1).forEach(c=>{n=Math.max(n,Math.max(0,Math.min(a[2],c[2])-Math.max(a[0],c[0]))*Math.max(0,Math.min(a[3],c[3])-Math.max(a[1],c[1])))}));return n})()"); pruefe(v < 40, 'Überdeckung ' + v);
  },
  async 'Zeichenerklärung lässt nichts weg'({seite, gleich}) {
    const p = await seite(); await p.app(`(()=>{loadDemo();PR.print.paper='a4';const m=PR.objects.find(o=>o.type==='area').pts[0];['101','112','114','120','121','125','205','206','208','209','220','237','239','240','250','254','259','260'].forEach((code,i)=>PR.objects.push({id:uid(),type:'sign',code,v:defV(code),st:'neu',size:2,rot:0,ll:toLL([i*1.5,10+i%3*5],m)}));refresh()})()`);
    const t = await p.app(`(async()=>{const doc=await pdfDoc(),x=[];const T=(s,a,b,o)=>{x.push([].concat(s).join(' '));doc.text(s,a,b,o)};await planBlatt(doc,T,(s,w)=>doc.splitTextToSize(pdfs(s),w),{sh:planSheets().at(-1)},1,1);return [x.join('|'),doc.getNumberOfPages()]})()`);
    gleich(['101', '125', '260', '605-40', '600-50'].filter(c => !t[0].includes('Z ' + c)), []); gleich(t[1], 2);
  }
};
