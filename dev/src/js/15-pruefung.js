/* ---------- Prüfung ---------- */
const AREQ=[['firma','Antragsteller (Firma)'],['v_name','Verantwortliche Person Verkehrssicherung'],['v_tel','Telefon der verantwortlichen Person'],['v_mvas','Datum MVAS-Nachweis'],['str','Straße'],['von','Beginn'],['bis','Ende'],['art','Art der Arbeiten'],['verf','Planverfasser']];
function runChecks(){
 const res=[];const push=(s,t,src,id)=>res.push({s,t,src,id});
 const T=TEIL(),lim=LIM[T],r=lastRes||decide(PR.assist),rp=r.plan&&RP[r.plan];
 const obs=PR.objects,areas=obs.filter(o=>o.type==='area'&&o.kind!=='notweg'),signs=obs.filter(o=>o.type==='sign');
 if(!obs.length){push('info','Der Plan ist noch leer. Starte mit dem Assistenten („Auf Karte aufziehen“) oder zeichne selbst.');}
 for(const o of obs.filter(o=>o.type==='dim')){const v=dist(o.pts[0],o.pts[1]);const st=dimStatus(o,v);if(!st.m)continue;
  if(st.s==='err')push('err',`${st.m.label}: ${nf(v)} m – Mindestmaß ${nf(st.m.min)} m${st.m.exc?' (Ausnahme '+nf(st.m.exc)+' m)':''} unterschritten`,st.m.src,o.id);
  else if(st.s==='warn')push('warn',`${st.m.label}: ${nf(v)} m – nur ${st.m.excNote||'als Ausnahme'} zulässig, Regel ${nf(st.m.min)} m`,st.m.src,o.id);
  else push('ok',`${st.m.label}: ${nf(v)} m ≥ ${nf(st.m.min)} m`,st.m.src,o.id)}
 for(const o of obs.filter(o=>o.type==='baken')){const k=isKegel(o);const plim=Math.min(k?lim.kegel:lim.bake,rp&&o.grp?rp[2]:99);const s=stations(o.pts,o.max);
  if(s.sp>plim+1e-6&&s.L>plim)push('err',`${k?'Leitkegel':'Leitbaken'}: Längsabstand ${nf(s.sp,1)} m > max. ${plim} m`,`RSA 21 Teil ${T}${k?' 3':' 2.2.5'}`,o.id);
  else if(o.max>plim+1e-6)push('warn',`${k?'Leitkegel':'Leitbaken'}: eingestellter Höchstabstand ${o.max} m liegt über ${plim} m`,`RSA 21 Teil ${T}`,o.id)}
 if(areas.length&&!signs.some(s=>s.code==='123')&&!(r.plan==='B I/15'))push('warn','Kein Zeichen 123 „Arbeitsstelle“ im Plan.','RSA 21 Regelpläne');
 const X=RPX(r.plan);const fr=z=>z[0]===z[1]?z[0]+' m':z[0]+'–'+z[1]+' m';
 if(rp&&rp[1]&&areas.length){const rg=[rp[1],X.g].filter(Boolean);const txt=rg.map(fr).join(' bzw. ');for(const s of signs.filter(s=>s.code==='123')){const d=s.bp?dist(s.ll,s.bp):Math.min(...areas.map(a=>distToArea(s.ll,a)));if(!rg.some(([z0,z1])=>d>=z0*.85&&d<=z1*1.15+8))push('warn',`Z 123 steht ${nf(d,0)} m vor dem Bezugspunkt – ${r.plan} sieht ${txt} vor`,'Regelplan '+r.plan+(T==='B'?', Tabelle B-1':', Teil C 2.1'),s.id);else push('ok',`Z 123 im Abstand von ${nf(d,0)} m (Regelplan ${txt})`,'Regelplan '+r.plan,s.id)}}
 if(X.e)for(const ar of areas.filter(a=>a.kind==='arbeit')){const P=ar.pts;let m=0;for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++)m=Math.max(m,dist(P[i],P[j]));if(m>51)push('warn',`Engstelle ca. ${nf(m,0)} m lang – ${r.plan} setzt max. 50 m einschließlich der Querabsperrungen voraus; sonst Lichtzeichenanlage`,T==='B'?'RSA 21 Teil B 2.3.4':'RSA 21 Teil C 2.3.3',ar.id)}
 for(const o of obs.filter(o=>o.type==='schranke'&&o.q)){const inf=schrInfo(o);const need=Math.ceil(inf.L/1-1e-6)+1;if(inf.nl<need)push('warn',`Querabsperrung: ${inf.nl} Warnleuchten auf ${nf(inf.L,1)} m – Abstand max. 1,00 m, also mind. ${need}`,'RSA 21 Teil A 3.5.4 (1)',o.id)}
 if(areas.length&&!obs.some(o=>o.type==='baken'||o.type==='schranke'||(o.type==='sign'&&o.code==='616')))push('warn','Arbeitsbereich ohne Absperrung (Leitbaken, Absperrschranken).','RSA 21 Teil A/B');
 for(const o of obs.filter(o=>o.type==='schranke'&&o.lmin)){const inf=schrInfo(o);if(inf.nl<o.lmin)push('warn',`Querabsperrung mit ${inf.nl} statt mind. ${o.lmin} Warnleuchten`,'Regelplan '+(r.plan||''),o.id)}
 if(obs.some(o=>o.type==='lsa')&&!obs.some(o=>o.type==='mark'&&o.style==='halt'))push('warn','Lichtzeichenanlage ohne Haltlinie (Z 294) eingezeichnet.','RSA 21 / StVO Anlage 2');
 if(areas.length&&!obs.some(o=>o.type==='dim'))push('warn','Keine Restbreiten bemaßt. Verkehrszeichenpläne brauchen die verbleibenden Fahrbahn- und Gehwegbreiten.','Merkblatt Verkehrszeichenplan Hamburg (11/2025)');
 if(X.tl)push('info',`${r.plan} gilt nur bei Tageslicht.`,'Regelplan '+r.plan);
 if(obs.some(o=>o.type==='baken'&&o.kind==='610-40'))push('warn','Leitkegel 300 mm (Z 610-40): die Regelpläne für Arbeitsstellen fordern Leitkegel von mind. 0,50 m Höhe.','RSA 21 Regelpläne B IV');
 if(PR.assist.dauer==='lang'&&obs.some(o=>o.type==='baken'&&isKegel(o)&&!o.grp))push('info','Leitkegel sind für Arbeitsstellen kürzerer Dauer vorgesehen; bei längerer Dauer Leitbaken verwenden.','RSA 21 Teil B');
 if(PR.assist.ort==='B'&&obs.some(o=>o.type==='schranke'&&o.kind==='fb')&&obs.some(o=>o.type==='area'&&o.kind==='notweg')&&!obs.some(o=>o.type==='schranke'&&o.kind==='gitter'))push('info','Für die Führung von Fuß- und Radverkehr Absperrschrankengitter mit Tastleiste verwenden.','RSA 21 Teil B 2.4');
 const allS=obs.filter(o=>o.type==='sign').flatMap(o=>[o,...(o.zz||[]).map(z=>Object.assign({type:'sign'},z))]);const ers=[...new Set(allS.filter(isErsatz).map(vzNo))];
 if(ers.length)push('warn','Ersatzdarstellung statt amtlicher Abbildung bei Z '+ers.join(', Z ')+' – vor dem Einreichen die BASt-Abbildungen laden.','BASt, Verkehrszeichenkatalog 2017');else if(allS.length)push('ok','Alle Verkehrszeichen als amtliche BASt-Abbildung (VzKat 2017)','BASt');
 if(allS.some(z=>z.code==='ZZ'))push('info','Zusatzzeichen mit eigener Angabe (z. B. Z 1004-30 „400 m“, Z 1040/1042 Zeitangaben) sind als Ersatzdarstellung mit VzKat-Nummer gezeichnet; die Ausführung nach VzKat übernimmt der Hersteller.','VzKat 2017');
 if(obs.length){const f=nichtGedruckt();if(f.length)push('err',`${f.length} ${f.length===1?'Objekt fehlt':'Objekte fehlen'} im PDF, weil ${f.length===1?'es':'sie'} außerhalb des Druckrahmens ${f.length===1?'liegt':'liegen'}. Unter „Ausgabe“ die Blätter auf „bei Bedarf mit Übersicht“ stellen.`,'Ausgabe',f[0].id);
  const d=planSheets().find(s=>s.art==='detail'||s.art==='gesamt');if(PR.print.mode==='auto'&&d&&d.scale>250&&areas.length)push('info',`Der Detailplan hat den Maßstab 1:${d.scale}. Hamburg wünscht 1:250. Bei langen Arbeitsstellen den Plan auf Bauphasen oder Abschnitte aufteilen.`,'Merkblatt Verkehrszeichenplan Hamburg (11/2025)');
  const h=EBENEN.filter(([k])=>lay(k).h&&obs.some(o=>ebene(o)===k));if(h.length)push('warn','Ausgeblendete Ebenen fehlen im PDF: '+h.map(x=>x[1]).join(', '),'Grundlage, Ebenen')}
 routeChecks(push);hvChecks(push);
 const an=PR.antrag;const miss=AREQ.filter(([k])=>!String(an[k]||'').trim()).map(x=>x[1]);
 if(miss.length)push('warn','Antrag unvollständig: '+miss.join(', '),'§ 45 Abs. 6 StVO, RSA 21 Teil A 1.4');else push('ok','Pflichtangaben im Antrag vollständig','');
 if(an.v_mvas){const days=daysFrom(an.v_mvas,todayISO());if(days>3*365)push('warn','MVAS-Nachweis älter als 3 Jahre – viele Behörden verlangen einen aktuellen Nachweis.','z. B. Merkblatt Kreis Soest zur RSA 21')}
 if(an.von){const d=daysFrom(todayISO(),an.von);if(d<14)push('warn',`Beginn in ${d} Tagen – in Hamburg ist mit ca. 2 Wochen Bearbeitungsdauer zu rechnen.`,'Hamburg Service: Verkehrsraumeinschränkung')}
 if(an.von&&an.bis&&daysFrom(an.von,an.bis)<0)push('err','Ende liegt vor dem Beginn.','');
 return res;
}
function renderChecks(){
 const res=runChecks();const nE=res.filter(x=>x.s==='err').length,nW=res.filter(x=>x.s==='warn').length;
 const b=$('#bdg');b.textContent=nE||nW||'';b.className='bdg'+(nE?'':' w');
 const ord={err:0,warn:1,info:2,ok:3};res.sort((a,b)=>ord[a.s]-ord[b.s]);
 $('#chk').innerHTML=`<p><b>${nE}</b> Fehler · <b>${nW}</b> Hinweise · <b>${res.filter(x=>x.s==='ok').length}</b> erfüllt</p>`+res.map((x,i)=>`<div class="st ${x.s}" ${x.id?`data-go="${x.id}" style="cursor:pointer"`:''}>${esc(x.t)}<small>${esc(x.src||'')}</small></div>`).join('');
 $('#chk').querySelectorAll('[data-go]').forEach(el=>el.onclick=()=>{const o=byId(el.dataset.go);if(!o)return;const pts=o.pts||[o.ll];if(!map.getBounds().contains(L.latLngBounds(pts)))map.fitBounds(L.latLngBounds(pts).pad(.6),{maxZoom:20});select(o.id)});
 lastChecks=res;
}
let lastChecks=[];
