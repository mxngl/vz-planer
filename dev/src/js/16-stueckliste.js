/* ---------- Stückliste ---------- */
function bom(){
 const rows=new Map();const put=(key,label,n,unit='Stk',grp='')=>{if(!(n>0))return;const r=rows.get(key)||{label,n:0,unit,grp};r.n+=n;rows.set(key,r)};
 let posts=0;
 for(const o of PR.objects){
  if(o.type==='sign'){if(o.st==='bestand')continue;if(o.st==='abdecken'){put('abd','Abdeckung für Bestandszeichen (Haube/Folie)',1+(o.zz||[]).length,'Stk','1 Verkehrszeichen');continue}const sz=' (Größe '+(o.size||2)+')';put('vz'+vzNo(o)+(o.text||'')+o.size,'Z '+vzNo(o)+' '+signName(o)+sz,1,'Stk','1 Verkehrszeichen');for(const z of (o.zz||[])){const zz=Object.assign({type:'sign'},z);put('zz'+vzNo(zz)+(z.text||''),z.code==='ZZ'?signName(zz):'Z '+vzNo(zz)+' '+signName(zz),1,'Stk','1 Verkehrszeichen')}posts++}
  else if(o.type==='lsa'){put('lsa','Transportable Lichtzeichenanlage – Signalgeber',1,'Stk','3 Sonstiges')}
  else if(o.type==='baken'){const s=stations(o.pts,o.max);const n=s.pos.length;put(o.kind,'Z '+o.kind+' '+(BAKNAMES[o.kind]||''),n,'Stk','2 Absperrung');if(!isKegel(o)){put('fp605','Fußplatte für Leitbake',n,'Stk','2 Absperrung');const nl=s.pos.filter((_,i)=>lampOn(o,i,s.pos.length)).length;put('wlg','Warnleuchte gelb (Dauerlicht)',nl,'Stk','2 Absperrung')}}
  else if(o.type==='schranke'){const inf=schrInfo(o);put('s'+schrNo(o)+o.kind,`Z ${schrNo(o)} Absperrschranke ${o.h||250} × ${Math.round((+o.elem||2)*1000)} mm`+(o.kind==='gitter'?' als Absperrschrankengitter mit Tastleiste':''),inf.n,'Stk','2 Absperrung');put('fuss','Schrankenfuß / Fußplatte',inf.n+1,'Stk','2 Absperrung');if(o.lamps==='rot')put('wlr','Warnleuchte rot (Dauerlicht)',inf.nl,'Stk','2 Absperrung');else if(o.lamps==='gelb')put('wlg','Warnleuchte gelb (Dauerlicht)',inf.nl,'Stk','2 Absperrung')}
  else if(o.type==='mark'){put('m'+o.style,MARKN[o.style]+', Länge',Math.round(plen(o.pts)*10)/10,'m','3 Sonstiges')}
 }
 put('post','Aufstellvorrichtung (Ständer mit Fußplatte) für Verkehrszeichen',posts,'Stk','1 Verkehrszeichen');
 return [...rows.values()].sort((a,b)=>a.grp.localeCompare(b.grp)||a.label.localeCompare(b.label,'de'));
}
function renderBom(){const b=bom();$('#bomt').innerHTML=b.length?`<table><thead><tr><th>Position</th><th class="n">Menge</th></tr></thead><tbody>${b.map(r=>`<tr><td>${esc(r.label)}</td><td class="n">${r.unit==='m'?nf(r.n,1):r.n} ${r.unit}</td></tr>`).join('')}</tbody></table><p class="small">Richtwerte zur Disposition. Ersatzmaterial, Sandsäcke/Ballast und Umleitungsbeschilderung kommen hinzu.</p>`:'<p class="small">Noch keine Objekte im Plan.</p>'}
const bomCSV=()=>'Position;Menge;Einheit\n'+bom().map(r=>`"${r.label.replace(/"/g,'""')}";${String(r.unit==='m'?r.n.toFixed(1):r.n).replace('.',',')};${r.unit}`).join('\n');
