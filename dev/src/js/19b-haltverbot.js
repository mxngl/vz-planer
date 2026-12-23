/* ---------- Haltverbote: Aufstell- und Kontrollprotokoll, Vorlauf, Prüfung ----------
   Vorlauf: BVerwG, Urteil vom 24.05.2018, 3 C 25.16 – kostenpflichtiges Abschleppen erst nach drei vollen Tagen,
   die Zeichen müssen also spätestens am vierten Tag vor Beginn stehen.
   Kennzeichen werden absichtlich nicht im Projekt gespeichert (personenbezogene Daten), sondern vor Ort eingetragen.
   Angaben im Antrag (alle freiwillig): hv_ab Beginn der Gültigkeit, hv_bis Ende, hv_zeit Uhrzeiten, hv_auf aufgestellt am, hv_name aufgestellt durch. */
const HV_VORLAUF=4;
const isHv=o=>o.type==='sign'&&(o.code==='283'||o.code==='286')&&(o.st||'neu')==='neu';
const hvAb=()=>PR.antrag.hv_ab||PR.antrag.von||'';
const hvBis=()=>PR.antrag.hv_bis||PR.antrag.bis||'';
const isoPlus=(iso,n)=>{const d=new Date(iso+'T12:00:00');d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const hvSpaetestens=()=>hvAb()?isoPlus(hvAb(),-HV_VORLAUF):'';
/* Haltverbotszeichen in der Reihenfolge entlang der Straße (Achse durch die beiden entferntesten Zeichen, von West nach Ost) */
function hvZeichen(){
 const z=PR.objects.filter(isHv);if(z.length<2)return z;
 const p=z.map(o=>xy(o.ll,z[0].ll));let best=[0,1],m=-1;for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++){const d=vlen(sub(p[i],p[j]));if(d>m){m=d;best=[i,j]}}
 let a=unit(sub(p[best[1]],p[best[0]]));if(a[0]<-1e-9||(Math.abs(a[0])<1e-9&&a[1]<0))a=mul(a,-1);
 return z.map((o,i)=>[o,p[i][0]*a[0]+p[i][1]*a[1]]).sort((x,y)=>x[1]-y[1]).map(x=>x[0]);
}
const hvZusatz=o=>(o.zz||[]).map(z=>z.code==='ZZ'?(z.text||''):vzNo(z)+' '+signName(z)).join('; ');
function hvChecks(push){
 const z=hvZeichen(),an=PR.antrag,src='BVerwG 3 C 25.16';
 if(an.hv&&!z.length)push('warn','Im Antrag ist ein Haltverbot angegeben, im Plan fehlen Z 283 / Z 286.','Antrag');
 if(!z.length)return;
 if(!an.hv)push('warn','Der Plan enthält Haltverbote, im Antrag ist „Haltverbot erforderlich“ nicht angekreuzt.','Antrag',z[0].id);
 const ohne=z.filter(o=>!(o.zz||[]).some(q=>q.code==='ZZ'&&/\d/.test(q.text||'')));
 if(ohne.length)push('info',`${ohne.length} Haltverbotszeichen ohne Zusatzzeichen mit Datum oder Uhrzeit: Sie gelten ab dem Aufstellen ohne zeitliche Begrenzung.`,'StVO Anlage 2',ohne[0].id);
 const ab=hvAb();if(!ab)return;
 const sp=hvSpaetestens();
 if(an.hv_auf){const d=daysFrom(an.hv_auf,ab);if(d<HV_VORLAUF)push('warn',`Haltverbot am ${deDate(an.hv_auf)} aufgestellt, gültig ab ${deDate(ab)}: weniger als drei volle Tage Vorlauf. Abschleppkosten sind dann in der Regel nicht durchsetzbar.`,src,z[0].id);else push('ok',`Haltverbot mit mindestens drei vollen Tagen Vorlauf aufgestellt (${deDate(an.hv_auf)})`,src,z[0].id)}
 else if(daysFrom(todayISO(),sp)<0)push('warn',`Haltverbot hätte spätestens am ${deDate(sp)} aufgestellt werden müssen (drei volle Tage vor dem ${deDate(ab)}).`,src,z[0].id);
 else push('info',`Haltverbot spätestens am ${deDate(sp)} aufstellen und Protokoll führen.`,src,z[0].id);
}
/* Zeichnet ab der aktuellen Seite (A4 hoch). Leere Felder werden vor Ort von Hand ausgefüllt. */
function pdfHaltverbot(doc,T,wrap){
 const an=PR.antrag,X=18,W=174,zs=hvZeichen();let y=20;
 const seite=()=>{doc.addPage('a4','p');y=20};
 const fett=b=>doc.setFont('helvetica',b?'bold':'normal');
 doc.setTextColor(20);fett(1);doc.setFontSize(15);T('Aufstell- und Kontrollprotokoll Haltverbot',X,y);y+=4;doc.setFillColor(247,181,0);doc.rect(X,y,W,1.2,'F');y+=6.5;
 const sec=(t,need=20)=>{if(y+need>282)seite();fett(1);doc.setFontSize(10.5);T(t,X,y);y+=1.5;doc.setDrawColor(20);doc.setLineWidth(.3);doc.line(X,y,X+W,y);y+=4.8;doc.setFontSize(9)};
 // zwei Felder je Zeile; ohne Wert bleibt eine Schreiblinie
 const feld=(k,v,x,w)=>{fett(1);doc.setFontSize(8.5);T(k,x,y);fett(0);doc.setFontSize(9);if(v){const l=wrap(v,w-34).slice(0,2);T(l,x+34,y);return l.length}doc.setDrawColor(120);doc.setLineWidth(.2);doc.line(x+34,y+.8,x+w-3,y+.8);return 1};
 const zeile=(a,b)=>{const n=Math.max(feld(a[0],a[1],X,b?W/2:W),b?feld(b[0],b[1],X+W/2,W/2):1);y+=2.2+n*4};
 sec('Angaben zur Maßnahme');
 zeile(['Maßnahme',an.art||PR.name]);zeile(['Ort',[[an.str,an.hnr].filter(Boolean).join(' '),an.ortsteil,an.ort].filter(Boolean).join(', ')]);
 zeile(['Firma',an.firma],['Telefon',an.f_tel||an.v_tel]);zeile(['Anordnung vom',''],['Aktenzeichen','']);
 zeile(['Gültig ab',deDate(hvAb())],['Gültig bis',deDate(hvBis())]);zeile(['Uhrzeiten',an.hv_zeit||''],['Spätestens stellen',deDate(hvSpaetestens())]);
 y+=1;sec('Aufstellung');
 zeile(['Aufgestellt am',deDate(an.hv_auf)],['Uhrzeit','']);zeile(['Aufgestellt durch',an.hv_name||''],['Plan-Nr.',an.planno||'']);
 fett(0);doc.setFontSize(8);const hin=wrap('Drei volle Tage Vorlauf: Der Aufstelltag und der erste Gültigkeitstag zählen nicht mit (BVerwG, 24.05.2018, 3 C 25.16). Abweichende Fristen in der Anordnung gehen vor.',W-3);doc.setTextColor(80);T(hin,X,y);doc.setTextColor(20);y+=hin.length*3.5+3;
 // Tabelle: sp = [[Kopf, Breite]], reihen = Zellen; Kopf wird auf Folgeseiten wiederholt
 const tab=(sp,reihen,h)=>{
  const kopf=()=>{doc.setDrawColor(90);doc.setLineWidth(.2);let x=X;fett(1);doc.setFontSize(7.5);for(const [t,w] of sp){doc.setFillColor(235,235,232);doc.rect(x,y,w,8,'FD');T(wrap(t,w-2).slice(0,2),x+1.2,y+3.2);x+=w}y+=8;fett(0);doc.setFontSize(8)};
  if(y+8+h>282)seite();kopf();
  for(const r of reihen){const zl=r.map((t,i)=>t?wrap(t,sp[i][1]-2.4):[]);const hh=Math.max(h,...zl.map(l=>l.length*3.4+2.4));if(y+hh>282){seite();kopf()}let x=X;sp.forEach(([,w],i)=>{doc.rect(x,y,w,hh);if(zl[i].length)T(zl[i],x+1.2,y+4);x+=w});y+=hh}
  y+=6};
 sec('Aufgestellte Zeichen',30);y-=2.5;
 const zr=zs.map((o,i)=>[String(i+1),'Z '+vzNo(o)+(vName(o)?' '+vName(o):''),hvZusatz(o),nf(o.ll[0],5)+' / '+nf(o.ll[1],5),'','']);
 while(zr.length<4)zr.push([String(zr.length+1),'','','','','']);
 tab([['Nr.',9],['Zeichen',42],['Zusatzzeichen',40],['Lage laut Plan (Breite / Länge)',34],['Standort (vor Haus-Nr.)',31],['Steht (ja/nein)',18]],zr,7.5);
 sec('Beim Aufstellen bereits geparkte Fahrzeuge',40);
 fett(0);doc.setFontSize(8);doc.setTextColor(80);T('Ventilstellung als Uhrzeit eintragen (z. B. 3 Uhr), damit ein späteres Umparken erkennbar ist. Fotos beifügen.',X,y);doc.setTextColor(20);y+=3;
 tab([['Nr.',9],['Kennzeichen',36],['Marke / Farbe',38],['Standort (vor Haus-Nr.)',36],['Ventil vorn',17],['Ventil hinten',17],['Uhrzeit',21]],Array.from({length:12},(_,i)=>[String(i+1),'','','','','','']),7.5);
 if(y+8>282)seite();doc.setDrawColor(20);doc.setLineWidth(.25);doc.rect(X,y-3,3.4,3.4);doc.setFontSize(9);T('Beim Aufstellen stand kein Fahrzeug im Bereich.',X+6,y);y+=9;
 sec('Kontrollen bis zum Abbau',45);y-=2.5;
 tab([['Datum',26],['Uhrzeit',20],['Zeichen vollständig und lesbar (ja/nein, was fehlte)',74],['Name',30],['Unterschrift',24]],Array.from({length:6},()=>['','','','','']),7.5);
 sec('Abbau und Bestätigung',42);zeile(['Abgebaut am',''],['Uhrzeit','']);y+=2;
 fett(0);doc.setFontSize(9);T('Die Angaben sind vollständig und wurden vor Ort aufgenommen.',X,y);y+=15;
 doc.setDrawColor(20);doc.setLineWidth(.25);doc.line(X,y,X+70,y);doc.line(X+100,y,X+W,y);doc.setFontSize(8);T('Ort, Datum',X,y+4);T('Unterschrift',X+100,y+4);y+=10;
 doc.setFontSize(7);doc.setTextColor(90);const ds=wrap('Kennzeichen sind personenbezogene Daten. Protokoll nur zum Nachweis der Aufstellung verwenden und löschen, sobald es dafür nicht mehr gebraucht wird.',W);if(y+ds.length*3>285)seite();T(ds,X,y);doc.setTextColor(20);
}
