/* Umleitung (14b) und Haltverbots-Protokoll (19b). Ruft die Funktionen direkt auf, ohne die Bedienoberfläche. */
// Punkte in Metern (Ost, Nord) um einen festen Ursprung
const HILFE = `const P_=(x,y)=>toLL([x,y],[53.55,10]);const route=(p,o)=>Object.assign(newRoute(p.map(q=>P_(...q))),{id:'r1'},o||{});`;
const codes = z => z.map(s => s.code + s.v + (s.m ? '@' + s.m : ''));
const imSpiel = (p, code) => p.app(`(()=>{${HILFE}${code}})()`);
const pdf = (p, aufruf) => imSpiel(p, `return (async()=>{setBase('none');const doc=new window.jspdf.jsPDF({orientation:'landscape',unit:'mm',format:PR.print.paper,compress:false});
  const texte=[];const T=(s,x,y,o)=>{for(const t of [].concat(s))texte.push([pdfs(t),doc.getCurrentPageInfo().pageNumber,x,y]);doc.text(Array.isArray(s)?s.map(pdfs):pdfs(s),x,y,o)};const wrap=(s,w)=>doc.splitTextToSize(pdfs(s),w);
  ${aufruf};return {seiten:doc.getNumberOfPages(),texte}})()`);

export default {
  async 'Abbiegestellen: links, rechts, abgerundete Kurve, leichter Knick'({seite, gleich}) {
    const p = await seite();
    const t = await imSpiel(p, `return [[[0,0],[0,300],[-300,300],[-300,600]],[[0,0],[0,300],[5,310],[15,315],[300,315]],[[0,0],[0,300],[80,600]],[[0,0],[0,300]]].map(q=>routeTurns(q.map(a=>P_(...a))).map(x=>x.dir+Math.round(x.s)))`);
    gleich(t, [['links300', 'rechts600'], ['rechts300'], [], []]);
  },
  async 'Zeichenfolge: Ankündigung, Abbiegen, Wiederholung, Ende'({seite, gleich, pruefe}) {
    const p = await seite();
    const z = await imSpiel(p, `const r=route([[0,0],[0,250],[700,250],[700,0]]);return routePlan(r.pts,r)`);
    gleich(codes(z), ['457.1@200', '455.1-20@50', '455.1-21', '455.1-30', '455.1-30', '455.1-20@50', '455.1-21', '457.2']);
    gleich(z.map(s => Math.round(s.s)), [50, 200, 240, 483, 717, 900, 940, 1200]);
    const kurz = await imSpiel(p, `const r=route([[0,0],[0,60],[40,60],[40,0]]);return routePlan(r.pts,r)`);
    gleich(codes(kurz), ['457.1@60', '455.1-21', '455.1-21', '457.2'], 'kurze Strecke ohne Vorankündigung');
    pruefe(kurz.every((s, i) => !i || s.s >= kurz[i - 1].s), 'Reihenfolge');
  },
  async 'Zeichen stehen rechts, zeigen in Fahrtrichtung und werden beim Neusetzen ersetzt'({seite, gleich, pruefe}) {
    const p = await seite();
    const r = await imSpiel(p, `const r=route([[0,0],[0,250],[400,250]],{gegen:true});PR.objects=[r];const a=setRouteSigns(r),b=setRouteSigns(r);
      return {a,b,n:PR.objects.length,s:signsOfRoute(r).map(s=>[s.code,s.rr,s.rot,xy(s.ll,[53.55,10]).map(v=>Math.round(v))])}`);
    gleich(r.a, r.b); gleich(r.n, r.a + 1);
    const hin = r.s.find(s => s[0] === '457.1' && !s[1]), rueck = r.s.find(s => s[0] === '457.1' && s[1]);
    gleich(hin, ['457.1', 0, 0, [5, 50]]); gleich(rueck, ['457.1', 1, 270, [200, 255]]);
  },
  async 'Prüfung meldet fehlende, veraltete und vollständige Umleitung'({seite, gleich, pruefe}) {
    const p = await seite();
    const r = await imSpiel(p, `const lauf=()=>{const x=[];routeChecks((s,t)=>x.push(s+': '+t));return x};const out=[];
      PR.objects=[];PR.antrag.umleitung=true;out.push(lauf());const r=route([[0,0],[0,250],[400,250]]);PR.objects=[r];out.push(lauf());setRouteSigns(r);out.push(lauf());
      r.pts[2]=P_(500,250);out.push(lauf());setRouteSigns(r);PR.objects=PR.objects.filter(o=>o.code!=='457.2');out.push(lauf());return out`);
    pruefe(/keine Umleitungsstrecke/.test(r[0][0]), r[0]); pruefe(/noch keine Zeichen/.test(r[1][0]), r[1]);
    gleich(r[2], ['ok: Umleitung U1: Ankündigung und Ende vorhanden']); pruefe(/geändert/.test(r[3][0]), r[3]); pruefe(/Ende der Umleitung/.test(r[4][0]), r[4]);
  },
  async 'Karte und Druck zeichnen die Strecke'({seite, gleich, pruefe}) {
    const p = await seite();
    const r = await imSpiel(p, `const r=route([[0,0],[0,250],[400,250]],{nr:'<b>'});const g=L.featureGroup().addTo(map);drawRoute(r,g,true);
      const cv=document.createElement('canvas');cv.width=cv.height=600;const c=cv.getContext('2d');printRoute(c,r,q=>{const a=xy(q,[53.55,10]);return [50+a[0],550-a[1]]},7);
      const d=[...c.getImageData(50,530,1,1).data];return {n:g.getLayers().length,d,roh:!!document.querySelector('.diml b')}`);
    pruefe(r.n >= 4, 'Ebenen ' + r.n); gleich(r.d, [122, 31, 162, 255], 'Linienfarbe'); gleich(r.roh, false, 'HTML in der Nummer'); gleich(p.fehler, []);
  },
  async 'Umleitungsplan: alle Zeichen gelistet, lange Liste läuft auf Folgeseite'({seite, gleich, pruefe}) {
    const p = await seite();
    const r = await pdf(p, `const r=route([[0,0],[0,900],[1200,900],[1200,300],[2400,300],[2400,1500],[3600,1500],[3600,0]],{gegen:true});PR.objects=[r];setRouteSigns(r);texte.n=signsOfRoute(r).length;await pdfUmleitung(doc,T,wrap);texte.push(['n='+texte.n,0])`);
    const n = +r.texte.find(t => /^n=/.test(t[0]))[0].slice(2), nr = new Set(r.texte.filter(t => /^\d+$/.test(t[0]) && t[1]).map(t => +t[0]));
    for (let i = 1; i <= n; i++) pruefe(nr.has(i), 'Nummer ' + i + ' fehlt'); pruefe(r.seiten >= 2, 'Folgeseite fehlt');
    pruefe(r.texte.some(t => t[0] === 'Umleitungsplan'), 'Kopf'); gleich(p.fehler, []);
  },
  async 'Haltverbot: spätester Aufstelltag und Hinweise'({seite, gleich, pruefe}) {
    const p = await seite();
    const r = await imSpiel(p, `const lauf=()=>{const x=[];hvChecks((s,t)=>x.push(s+': '+t));return x};const hv=(x,v)=>({id:uid(),type:'sign',code:'283',v,ll:P_(x,0),st:'neu',zz:[{code:'ZZ',text:'ab 04.03. 7 h'}]});
      PR.objects=[hv(50,'-20'),hv(0,'-10'),hv(25,'-30')];PR.antrag.hv=true;PR.antrag.von='2027-03-04';const out={sp:hvSpaetestens(),folge:hvZeichen().map(o=>o.v)};
      PR.antrag.hv_auf='2027-02-28';out.gut=lauf();PR.antrag.hv_auf='2027-03-01';out.spaet=lauf();PR.antrag.hv=false;PR.objects.forEach(o=>o.st='bestand');out.bestand=lauf();return out`);
    gleich(r.sp, '2027-02-28'); gleich(r.folge, ['-10', '-30', '-20']); pruefe(r.gut.length === 1 && /^ok/.test(r.gut[0]), r.gut); pruefe(r.spaet.length === 1 && /^warn/.test(r.spaet[0]), r.spaet); gleich(r.bestand, []);
  },
  async 'Haltverbots-Protokoll: Zeichen aus dem Plan, nichts läuft aus der Seite'({seite, gleich, pruefe}) {
    const p = await seite();
    for (const n of [0, 3, 40]) {
      const r = await pdf(p, `PR.antrag.von='2027-03-04';PR.objects=Array.from({length:${n}},(_,i)=>({id:uid(),type:'sign',code:'283',v:'-30',ll:P_(i*20,0),st:'neu',zz:[{code:'ZZ',text:'04.03.-30.04. Mo-Fr 7-17 h'},{code:'1060-31',v:''}]}));doc.addPage('a4','p');const rect=doc.rect;doc.rect=(x,y,w,h,s)=>{if(s==='FD')texte.push(['Kopf '+doc.getFillColor(),0,20,20]);return rect.call(doc,x,y,w,h,s)};pdfHaltverbot(doc,T,wrap)`);
      pruefe(r.texte.every(t => t[3] <= 288 && t[2] >= 17 && t[2] <= 193), 'Text außerhalb der Seite'); gleich(r.texte.filter(t => /^Z 283-30/.test(t[0])).length, n, 'Zeichen im Protokoll');
      pruefe(r.texte.some(t => t[0] === '28.02.2027'), 'spätester Aufstelltag'); pruefe(r.texte.some(t => t[0] === 'Kennzeichen'), 'Fahrzeugtabelle');
      gleich([...new Set(r.texte.filter(t => /^Kopf #/.test(t[0])).map(t => t[0]))], ['Kopf #eaeae8'], 'Tabellenkopf lesbar');
    }
    gleich(p.fehler, []);
  }
};
