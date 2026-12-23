/* ---------- Verkehrszeichen: amtliche Abbildungen der BASt (Verkehrszeichenkatalog 2017; amtliche Werke, kein Urheberrechtsschutz) ---------- */
const RED='#c1121c',BLU='#0b5aa6',YEL='#f9c400';
// VzKat-Nr. -> [Bild, Breite, Höhe] aus „Liste und Downloads aller Verkehrszeichen“ der BASt
const VZIMG=/*VZIMG*/{};
const V274=[10,20,30,40,50,60,70].map(v=>['-'+v,v+' km/h']);
const HV=[['','ohne Pfeil'],['-10','Anfang – Aufstellung rechts'],['-30','Mitte – Aufstellung rechts'],['-20','Ende – Aufstellung rechts'],['-21','Anfang – Aufstellung links'],['-31','Mitte – Aufstellung links'],['-11','Ende – Aufstellung links']];
// [Nr., amtliche Bezeichnung lt. BASt-Liste, Gruppe, {v: Unternummern, def: Vorgabe, img: Abbildung für alle Unternummern}]
const CAT=[
 ['101','Gefahrstelle','Gefahrzeichen',{v:[['',''],['-52','Splitt, Schotter']]}],['112','Unebene Fahrbahn','Gefahrzeichen'],['114','Schleuder- oder Rutschgefahr','Gefahrzeichen'],['120','Verengte Fahrbahn','Gefahrzeichen'],['121','Einseitig verengte Fahrbahn','Gefahrzeichen',{v:[['-10','Verengung rechts'],['-20','Verengung links']]}],['123','Arbeitsstelle','Gefahrzeichen'],['125','Gegenverkehr','Gefahrzeichen'],['131','Lichtzeichenanlage','Gefahrzeichen'],['133','Fußgänger','Gefahrzeichen',{v:[['-10','Aufstellung rechts'],['-20','Aufstellung links']]}],['138','Radverkehr','Gefahrzeichen',{v:[['-10','Aufstellung rechts'],['-20','Aufstellung links']]}],
 ['205','Vorfahrt gewähren','Vorschriftzeichen'],['206','Halt. Vorfahrt gewähren','Vorschriftzeichen'],['208','Vorrang des Gegenverkehrs','Vorschriftzeichen'],['209','Vorgeschriebene Fahrtrichtung','Vorschriftzeichen',{v:[['','rechts'],['-10','links'],['-30','geradeaus']]}],['220','Einbahnstraße','Vorschriftzeichen',{v:[['-20','rechtsweisend'],['-10','linksweisend']]}],['214','Vorgeschriebene Fahrtrichtung','Vorschriftzeichen',{v:[['','geradeaus oder rechts'],['-10','geradeaus oder links'],['-30','rechts oder links']]}],['222','Vorgeschriebene Vorbeifahrt','Vorschriftzeichen',{v:[['','rechts vorbei'],['-10','links vorbei']]}],['237','Radweg','Vorschriftzeichen'],['239','Gehweg','Vorschriftzeichen'],['240','Gemeinsamer Geh- und Radweg','Vorschriftzeichen'],['241','Getrennter Rad- und Gehweg','Vorschriftzeichen',{v:[['-30','Radweg links'],['-31','Radweg rechts']]}],['250','Verbot für Fahrzeuge aller Art','Vorschriftzeichen'],['251','Verbot für Kraftwagen','Vorschriftzeichen'],['254','Verbot für Radverkehr','Vorschriftzeichen'],['259','Verbot für Fußgänger','Vorschriftzeichen'],['260','Verbot für Kraftfahrzeuge','Vorschriftzeichen'],['264','Tatsächliche Breite','Vorschriftzeichen',{v:[['-2','2 m'],['-2,3','2,3 m']]}],['267','Verbot der Einfahrt','Vorschriftzeichen'],['274','Zulässige Höchstgeschwindigkeit','Vorschriftzeichen',{v:V274,def:'-30'}],['276','Überholverbot für Kraftfahrzeuge aller Art','Vorschriftzeichen'],['278','Ende der zulässigen Höchstgeschwindigkeit','Vorschriftzeichen',{v:V274,def:'-30'}],['280','Ende des Überholverbots für Kraftfahrzeuge aller Art','Vorschriftzeichen'],['282','Ende sämtlicher streckenbezogener Geschwindigkeitsbeschränkungen und Überholverbote','Vorschriftzeichen'],['283','Absolutes Haltverbot','Vorschriftzeichen',{v:HV}],['286','Eingeschränktes Haltverbot','Vorschriftzeichen',{v:HV}],
 ['306','Vorfahrtstraße','Richtzeichen'],['307','Ende der Vorfahrtstraße','Richtzeichen'],['308','Vorrang vor dem Gegenverkehr','Richtzeichen'],['357','Sackgasse','Richtzeichen',{v:[['',''],['-50','für Radverkehr und Fußgänger durchlässige Sackgasse'],['-51','für Fußgänger durchlässige Sackgasse'],['-52','für Radverkehr durchlässige Sackgasse']]}],['501','Überleitungstafel','Richtzeichen',{v:[['-16','ohne Gegenverkehr – 2-streifig, davon linker Fahrstreifen nach links übergeleitet und rechter Fahrstreifen geradeaus']]}],['511','Verschwenkungstafel','Richtzeichen',{v:[['-10','ohne Gegenverkehr – 1-streifig nach links'],['-21','ohne Gegenverkehr – 2-streifig nach rechts']]}],['514','Verschwenkungstafel','Richtzeichen',{v:[['-10','mit Gegenverkehr – 1-streifig nach links und 1 Fahrstreifen in Gegenrichtung'],['-20','mit Gegenverkehr – 1-streifig nach rechts und 1 Fahrstreifen in Gegenrichtung']]}],['531','Einengungstafel','Richtzeichen',{v:[['-10','ohne Gegenverkehr – Einzug rechts, von 2 auf 1 Fahrstreifen'],['-20','ohne Gegenverkehr – Einzug links, von 2 auf 1 Fahrstreifen']]}],['532','Einengungstafel','Richtzeichen',{v:[['-10','mit Gegenverkehr – Einzug rechts, noch 1 Fahrstreifen und 1 Fahrstreifen in Gegenrichtung']]}],['455.1','Ankündigung oder Fortsetzung der Umleitung','Richtzeichen',{v:[['-30','geradeaus'],['-10','Vorankündigung links'],['-11','hier links'],['-20','Vorankündigung rechts'],['-21','hier rechts']]}],['455.2','Ende der Umleitung (in Verb. m. Z 455.1)','Richtzeichen'],['457.1','Umleitungsankündigung','Richtzeichen'],['457.2','Ende der Umleitung','Richtzeichen'],
 ['600','Absperrschranke','Verkehrseinrichtungen',{img:'600-25'}],['605','Leitbake','Verkehrseinrichtungen',{v:[['-10','Schraffenbake – Aufstellung rechts'],['-20','Schraffenbake – Aufstellung links'],['-11','Pfeilbake – Aufstellung rechts'],['-21','Pfeilbake – Aufstellung links'],['-13','Warnlichtbake – Aufstellung rechts'],['-23','Warnlichtbake – Aufstellung links']]}],['610','Leitkegel','Verkehrseinrichtungen',{v:[['-41','Höhe 500 mm'],['-42','Höhe 750 mm'],['-43','Höhe 1000 mm'],['-40','Höhe 300 mm']],img:'610-41'}],['615','Fahrbare Absperrtafel','Verkehrseinrichtungen'],['616','Fahrbare Absperrtafel mit Blinkpfeil','Verkehrseinrichtungen',{v:[['-30','große Ausführung (3600 × 2200)'],['-31','kleine Ausführung (2500 × 1700)']],img:'616-30'}],['620','Leitpfosten','Verkehrseinrichtungen',{v:[['-40','rechts'],['-41','links']]}],['626','Leitplatte','Verkehrseinrichtungen',{v:[['-10','Aufstellung rechts'],['-20','Aufstellung links']]}],['628','Leitschwelle mit Leitbake','Verkehrseinrichtungen',{v:[['-10','Aufstellung rechts (mit 605-10)'],['-20','Aufstellung links (mit 605-20)']]}],['629','Leitbord mit Leitbake','Verkehrseinrichtungen',{v:[['-10','Aufstellung rechts (mit 605-10)'],['-20','Aufstellung links (mit 605-20)']]}],
 ['1060-31','Haltverbot auch auf dem Seitenstreifen','Zusatzzeichen'],['1053-34','Auf dem Seitenstreifen','Zusatzzeichen'],['1022-10','Radverkehr frei','Zusatzzeichen'],['1020-30','Anlieger frei','Zusatzzeichen'],['1020-12','Radverkehr und Anlieger frei','Zusatzzeichen'],['1012-32','Radfahrer absteigen','Zusatzzeichen'],['1000-12','Fußgänger Gehweg gegenüber benutzen, linksweisend','Zusatzzeichen'],['1000-22','Fußgänger Gehweg gegenüber benutzen, rechtsweisend','Zusatzzeichen'],['1000-11','Vorankündigung, linksweisend','Zusatzzeichen'],['1000-21','Vorankündigung, rechtsweisend','Zusatzzeichen'],['1004-30','Entfernungsangabe in m (100 m)','Zusatzzeichen'],['1007-33','Baustellenausfahrt','Zusatzzeichen'],['1007-38','Baustellenverkehr','Zusatzzeichen'],['1007-34','Straßenschäden','Zusatzzeichen'],['1012-31','Ende','Zusatzzeichen'],['ZZ','Zusatzzeichen mit eigener Angabe (z. B. Zeit 1040/1042, Entfernung 1004)','Zusatzzeichen']
];
const CATM=Object.fromEntries(CAT.map(r=>[r[0],{code:r[0],name:r[1],grp:r[2],o:r[3]||{}}]));
const defV=c=>{const e=CATM[c];if(!e)return '';return e.o.def!=null?e.o.def:(e.o.v?e.o.v[0][0]:'')};
const ped=c=>`<g fill="${c}"><circle cx="50" cy="31" r="7"/><path d="M44 40h12l4 20-3 1-3-9 3 31h-7l-2-20-2 20h-7l3-31-3 9-3-1z"/></g>`;
const bike=c=>`<g fill="none" stroke="${c}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="30" cy="63" r="13"/><circle cx="70" cy="63" r="13"/><path d="M30 63 44 44h20l6 19M44 44l9 19 11-19M39 38h10M60 39h7"/></g>`;
const carS=c=>`<g fill="${c}"><path d="M14 63v-6l8-14q3-5 9-5h34q6 0 10 6l7 6q5 2 5 7v6z"/><circle cx="31" cy="65" r="8" stroke="#fff" stroke-width="2.5"/><circle cx="71" cy="65" r="8" stroke="#fff" stroke-width="2.5"/></g>`;
const carR=(x,c)=>`<g fill="${c}" transform="translate(${x} 52)"><path d="M-13 10v-11l4-9q1-3 4-3h10q3 0 4 3l4 9v11z"/><rect x="-13" y="9" width="6" height="7" rx="1.5"/><rect x="7" y="9" width="6" height="7" rx="1.5"/></g>`;
const arUp=(x,c,s=1)=>`<path transform="translate(${x} 50) scale(${s})" fill="${c}" d="M0 -30 10 -14H4V30H-4V-14H-10Z"/>`;
const arDn=(x,c,s=1)=>`<path transform="translate(${x} 50) scale(${s}) rotate(180)" fill="${c}" d="M0 -30 10 -14H4V30H-4V-14H-10Z"/>`;
const worker='<g fill="#111"><circle cx="43" cy="37" r="6.5"/><path d="M38 45h11l7 17 7 14-7 3-8-14-6 14-8-1 7-18z"/><path d="M46 51 30 63l3 4 16-11z"/><path d="M24 59l11 10-5 7-11-10z"/><path d="M60 79q9-13 20 0z"/></g>';
const inTri=g=>`<path d="M50 5 96 87H4Z" fill="#fff" stroke="${RED}" stroke-width="8" stroke-linejoin="round"/><g transform="translate(50 63) scale(.6) translate(-50 -55)">${g}</g>`;
const inRing=g=>`<circle cx="50" cy="50" r="44" fill="#fff" stroke="${RED}" stroke-width="10"/><g transform="translate(50 50) scale(.7) translate(-50 -52)">${g}</g>`;
const inBlue=g=>`<circle cx="50" cy="50" r="46" fill="${BLU}" stroke="#fff" stroke-width="2.5"/><g transform="translate(50 50) scale(.74) translate(-50 -52)">${g}</g>`;
const stripes='<clipPath id="c"><circle cx="50" cy="50" r="43"/></clipPath><g clip-path="url(#c)" stroke="#222" stroke-width="2.6">'+[-24,-14,-4,6,16,26].map(o=>`<line x1="${8+o}" y1="${92+o}" x2="${92+o}" y2="${8+o}"/>`).join('')+'</g>';
const endC=g=>`<circle cx="50" cy="50" r="45" fill="#fff" stroke="#555" stroke-width="2"/>${g}${stripes}`;
const txt=(t,y,sz,c='#111',w=700)=>`<text x="50" y="${y}" text-anchor="middle" font-family="Arial Narrow,Arial,Helvetica,sans-serif" font-weight="${w}" font-size="${sz}" fill="${c}">${esc(t)}</text>`;
const diagStripes=(x,y,w,h,c=RED)=>`<clipPath id="d"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff"/><g clip-path="url(#d)" stroke="${c}" stroke-width="9">`+Array.from({length:14},(_,i)=>`<line x1="${x-60+i*16}" y1="${y+h+10}" x2="${x+40+i*16}" y2="${y-10}"/>`).join('')+'</g>';
function signSVG(o){
 const c=o.code,v=o.val!=null?o.val:'30';
 switch(c){
  case '101':return inTri('<rect x="44" y="20" width="12" height="44" rx="3" fill="#111"/><circle cx="50" cy="78" r="7" fill="#111"/>');
  case '120':return inTri('<g fill="none" stroke="#111" stroke-width="7"><path d="M32 88V58l12-18V14M68 88V58L56 40V14"/></g>');
  case '121-10':return inTri('<g fill="none" stroke="#111" stroke-width="7"><path d="M34 88V14M68 88V58L54 40V14"/></g>');
  case '121-20':return inTri('<g fill="none" stroke="#111" stroke-width="7"><path d="M66 88V14M32 88V58l14-18V14"/></g>');
  case '123':return inTri(worker);
  case '125':return inTri(arUp(64,'#111',.95)+arDn(36,'#111',.95));
  case '131':return inTri(`<rect x="37" y="14" width="26" height="74" rx="6" fill="#111"/><circle cx="50" cy="29" r="8" fill="${RED}"/><circle cx="50" cy="51" r="8" fill="#f7b500"/><circle cx="50" cy="73" r="8" fill="#1a9e45"/>`);
  case '133-10':return inTri(ped('#111'));
  case '138-10':return inTri(bike('#111'));
  case '205':return `<path d="M5 9h90L50 92Z" fill="#fff" stroke="${RED}" stroke-width="9" stroke-linejoin="round"/>`;
  case '206':{const pts=Array.from({length:8},(_,i)=>{const a=(22.5+45*i)*D2R;return (50+46*Math.cos(a)).toFixed(1)+','+(50+46*Math.sin(a)).toFixed(1)}).join(' ');return `<polygon points="${pts}" fill="${RED}" stroke="#fff" stroke-width="3"/>`+txt('STOP',60,27,'#fff')}
  case '208':return inRing(arUp(62,RED,.9)+arDn(38,'#111',.9));
  case '220':{const r=(o.dir||'r')!=='l';return `<rect x="2" y="30" width="96" height="40" rx="3" fill="${BLU}" stroke="#fff" stroke-width="2"/><path transform="${r?'':'translate(100 0) scale(-1 1)'}" d="M8 41h62v-6l24 15-24 15v-6H8z" fill="#fff"/>`+`<text x="${r?40:60}" y="54" text-anchor="middle" font-family="Arial Narrow,Arial,sans-serif" font-weight="700" font-size="11" fill="#111">Einbahnstraße</text>`}
  case '222':return inBlue('<path fill="#fff" d="M30 25 40 15 66 41 72 35 76 70 41 66 47 60 21 34Z" transform="translate(2 4)"/>');
  case '237':return inBlue(bike('#fff'));
  case '239':return inBlue(`<g transform="translate(-10 0)">${ped('#fff')}</g><g transform="translate(64 34) scale(.66)">${ped('#fff')}</g>`);
  case '240':return `<circle cx="50" cy="50" r="46" fill="${BLU}" stroke="#fff" stroke-width="2.5"/><rect x="10" y="48" width="80" height="4" fill="#fff"/><g transform="translate(50 26) scale(.42) translate(-50 -55)">${ped('#fff')}</g><g transform="translate(50 72) scale(.42) translate(-50 -60)">${bike('#fff')}</g>`;
  case '250':return inRing('');
  case '251':return inRing(carS('#111'));
  case '254':return inRing(bike('#111'));
  case '259':return inRing(ped('#111'));
  case '262':return inRing(txt(v+'t',64,(String(v).length>3?28:34)));
  case '264':return inRing(`<path d="M10 52 22 42v20zM90 52 78 42v20z" fill="#111"/>`+txt(v+'m',64,32));
  case '267':return `<circle cx="50" cy="50" r="46" fill="${RED}" stroke="#fff" stroke-width="2.5"/><rect x="16" y="41" width="68" height="18" fill="#fff"/>`;
  case '274':return `<circle cx="50" cy="50" r="44" fill="#fff" stroke="${RED}" stroke-width="10"/>`+txt(v,66,String(v).length>2?36:46);
  case '276':return inRing(carR(34,RED)+carR(66,'#111'));
  case '278':return endC(txt(v,66,String(v).length>2?34:44,'#777'));
  case '280':return endC(`<g opacity=".55">${carR(36,'#555')}${carR(64,'#555')}</g>`);
  case '282':return endC('');
  case '283':return `<clipPath id="h"><circle cx="50" cy="50" r="38"/></clipPath><circle cx="50" cy="50" r="41" fill="${BLU}"/><g clip-path="url(#h)" stroke="${RED}" stroke-width="10"><line x1="10" y1="10" x2="90" y2="90"/><line x1="90" y1="10" x2="10" y2="90"/></g><circle cx="50" cy="50" r="41" fill="none" stroke="${RED}" stroke-width="9"/><circle cx="50" cy="50" r="46" fill="none" stroke="#fff" stroke-width="2"/>`;
  case '286':return `<clipPath id="h"><circle cx="50" cy="50" r="38"/></clipPath><circle cx="50" cy="50" r="41" fill="${BLU}"/><g clip-path="url(#h)" stroke="${RED}" stroke-width="10"><line x1="10" y1="10" x2="90" y2="90"/></g><circle cx="50" cy="50" r="41" fill="none" stroke="${RED}" stroke-width="9"/><circle cx="50" cy="50" r="46" fill="none" stroke="#fff" stroke-width="2"/>`;
  case '306':return `<path d="M50 3 97 50 50 97 3 50Z" fill="#fff" stroke="#333" stroke-width="1.5"/><path d="M50 19 81 50 50 81 19 50Z" fill="${YEL}" stroke="#333" stroke-width="1"/>`;
  case '308':return `<rect x="4" y="4" width="92" height="92" rx="6" fill="${BLU}" stroke="#fff" stroke-width="3"/>`+arUp(62,'#fff',1)+arDn(38,RED,.8);
  case '357':return `<rect x="4" y="4" width="92" height="92" rx="6" fill="${BLU}" stroke="#fff" stroke-width="3"/><rect x="41" y="36" width="18" height="52" fill="#fff"/><rect x="22" y="20" width="56" height="16" fill="${RED}"/>`;
  case '600':return `<rect x="4" y="38" width="92" height="24" fill="#fff" stroke="#111" stroke-width="1"/>`+[0,2,4].map(i=>`<rect x="${4+i*18.4}" y="38" width="18.4" height="24" fill="${RED}"/>`).join('')+`<rect x="15" y="62" width="4" height="26" fill="#444"/><rect x="81" y="62" width="4" height="26" fill="#444"/>`;
  case '605':return diagStripes(36,6,28,82)+'<rect x="36" y="6" width="28" height="82" fill="none" stroke="#111" stroke-width="1.5"/><rect x="28" y="88" width="44" height="7" fill="#333"/>';
  case '610':return `<path d="M50 6 74 86H26Z" fill="${RED}"/><path d="M42 33h16l4 13H38zM36 56h28l4 13H32z" fill="#fff"/><rect x="18" y="86" width="64" height="8" rx="2" fill="#333"/>`;
  case '615':case '616':return diagStripes(6,10,88,72)+`<rect x="6" y="10" width="88" height="72" fill="none" stroke="#111" stroke-width="2"/>`+[[14,18],[86,18],[14,74],[86,74]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="${YEL}" stroke="#111"/>`).join('')+(c==='616'?`<rect x="26" y="28" width="48" height="36" rx="4" fill="#111"/><path d="M34 46 50 34v7h18v10H50v7z" fill="${YEL}"/>`:'')+`<rect x="44" y="82" width="12" height="12" fill="#444"/>`;
  case 'LZA':return `<rect x="30" y="4" width="40" height="92" rx="8" fill="#111" stroke="#f7b500" stroke-width="3"/><circle cx="50" cy="24" r="11" fill="${RED}"/><circle cx="50" cy="50" r="11" fill="#f7b500"/><circle cx="50" cy="76" r="11" fill="#1a9e45"/>`;
  default:return zzSVG(o);
 }
}
const SHAPEH={'220':100};
function zzSVG(z){
 const c=z.code;
 const frame=inner=>`<rect x="1" y="1" width="98" height="42" rx="5" fill="#fff" stroke="#bbb" stroke-width=".6"/><rect x="3.2" y="3.2" width="93.6" height="37.6" rx="3.5" fill="#fff" stroke="#111" stroke-width="2.6"/>${inner}`;
 if(c==='1060-31')return frame('<text x="50" y="19" text-anchor="middle" font-family="&apos;DIN 1451 Mittelschrift&apos;,&apos;DIN Alternate&apos;,&apos;Arial Narrow&apos;,&apos;Roboto Condensed&apos;,Arial,sans-serif" font-size="13" font-weight="700">auch auf dem</text><text x="50" y="34" text-anchor="middle" font-family="&apos;DIN 1451 Mittelschrift&apos;,&apos;DIN Alternate&apos;,&apos;Arial Narrow&apos;,&apos;Roboto Condensed&apos;,Arial,sans-serif" font-size="13" font-weight="700">Seitenstreifen</text>');
 if(c==='1022-10')return frame(`<g transform="translate(30 22) scale(.36) translate(-50 -60)">${bike('#111')}</g><text x="68" y="30" text-anchor="middle" font-family="&apos;DIN 1451 Mittelschrift&apos;,&apos;DIN Alternate&apos;,&apos;Arial Narrow&apos;,&apos;Roboto Condensed&apos;,Arial,sans-serif" font-size="20" font-weight="700">frei</text>`);
 const t=String(z.text||'').slice(0,60);const lines=wrapTxt(t,t.length>14?Math.ceil(t.length/2)+2:16).slice(0,2);const mx=Math.max(1,...lines.map(l=>l.length));
 const fs=Math.min(lines.length<2?17:13,Math.floor(86/(mx*.56)));const T_=(l,y)=>`<text x="50" y="${y}" text-anchor="middle" font-family="&apos;DIN 1451 Mittelschrift&apos;,&apos;DIN Alternate&apos;,&apos;Arial Narrow&apos;,&apos;Roboto Condensed&apos;,Arial,sans-serif" font-size="${fs}" font-weight="700">${esc(l)}</text>`;
 return frame(lines.length<2?T_(lines[0]||'',22+fs*.36):T_(lines[0],19)+T_(lines[1],35));
}
function wrapTxt(t,n){const w=String(t).split(/\s+/);const out=[];let cur='';for(const x of w){if((cur+' '+x).trim().length>n&&cur){out.push(cur);cur=x}else cur=(cur+' '+x).trim()}if(cur)out.push(cur);return out}
const isZZ=c=>!!(CATM[c]&&CATM[c].grp==='Zusatzzeichen');
const svgURL=s=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
const compCache=new Map();
const vzNo=o=>o.type==='lsa'?'LZA':o.code==='ZZ'?(o.no||'Zz'):String(o.code)+(o.v||'');
const signNo=vzNo;
function imgFor(o){if(o.type==='lsa'||o.code==='ZZ')return null;const n=vzNo(o);if(VZIMG[n])return VZIMG[n];const e=CATM[o.code];return (e&&e.o.img&&VZIMG[e.o.img])||null}
const isErsatz=o=>o.type!=='lsa'&&o.code!=='ZZ'&&!imgFor(o);
// Eigene Ersatzdarstellung der Verschwenkungstafeln Z 511 und Z 514, bis die BASt-Abbildungen vorliegen
function verschwSVG(b,v){
 const re=v[1]==='2',pfeil=(x,ab)=>{const d=re?22:-22,x0=x-d/2,x1=x+d/2,sp=ab?`<path d="M${x0-7} 78h14l-7 13z" fill="#111"/>`:`<path d="M${x1-7} 22h14l-7-13z" fill="#111"/>`;return `<path d="M${x0} ${ab?79:90}V70C${x0} 52 ${x1} 48 ${x1} 30V${ab?10:21}" fill="none" stroke="#111" stroke-width="5"/>${sp}`};
 return `<rect x="11" y="1" width="78" height="98" rx="5" fill="#fff" stroke="#111" stroke-width="2"/>`+(b==='514'?pfeil(35,true)+pfeil(65):v==='-21'?pfeil(37)+pfeil(63):pfeil(50));
}
function fallbackSVG(o){const b=o.code,v=o.v||'';
 if(b==='511'||b==='514')return verschwSVG(b,v||'-10');
 if(b==='274'||b==='278'||b==='264')return signSVG({code:b,val:v.replace(/^-/,'')});
 if(b==='220')return signSVG({code:'220',dir:v==='-10'?'l':'r'});
 if(b==='121')return signSVG({code:'121'+(v||'-10')});
 if(b==='133'||b==='138'){const t=signSVG({code:b+'-10'});return v==='-20'?`<g transform="translate(100 0) scale(-1 1)">${t}</g>`:t}
 if(isZZ(b))return zzSVG({code:b,text:CATM[b].name});
 return signSVG({code:b,val:o.val});
}
function partOf(x){
 if(x.type==='lsa')return {svg:signSVG({code:'LZA'}),h:100};
 if(x.code==='ZZ')return {svg:zzSVG({code:'ZZ',text:x.text}),h:44};
 const im=imgFor(x);
 if(im){const [u,w,h]=im;let pw=100,ph=100*h/w;if(ph>100){ph=100;pw=100*w/h}return {svg:`<image href="${u}" x="${((100-pw)/2).toFixed(2)}" y="0" width="${pw.toFixed(2)}" height="${ph.toFixed(2)}" preserveAspectRatio="none"/>`,h:ph}}
 const z=isZZ(x.code),hh=z?44:100;return {svg:`<svg x="0" y="0" width="100" height="${hh}" viewBox="0 0 100 ${hh}">${fallbackSVG(x)}</svg>`,h:hh,ersatz:true};
}
function composite(o,post=true){
 const key=JSON.stringify([o.type,o.code,o.v,o.val,o.text,o.zz,o.st,post]);
 if(compCache.has(key))return compCache.get(key);
 const parts=[partOf(o),...(o.zz||[]).map(z=>partOf(Object.assign({type:'sign'},z)))];
 let y=0,body='',h0=100;
 parts.forEach((p,i)=>{body+=`<g transform="translate(0 ${y.toFixed(2)})">${p.svg}</g>`;if(i===0)h0=p.h;y+=p.h+4});
 if(o.st==='abdecken')body+=`<path d="M8 4L92 ${(h0-4).toFixed(1)}M92 4L8 ${(h0-4).toFixed(1)}" stroke="#c1121c" stroke-width="8" stroke-linecap="round"/>`;
 let base=y;
 if(post){body+=`<line x1="50" y1="${(y-4).toFixed(2)}" x2="50" y2="${(y+30).toFixed(2)}" stroke="#222" stroke-width="4"/><circle cx="50" cy="${(y+34).toFixed(2)}" r="7" fill="#222"/>`;base=y+34;y+=42}
 const g=o.st==='bestand'?`<filter id="gr"><feColorMatrix type="saturate" values="0"/></filter><g filter="url(#gr)" opacity=".45">${body}</g>`:body;
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 ${y.toFixed(2)}" width="100" height="${y.toFixed(2)}">${g}</svg>`;
 const r={svg,url:svgURL(svg),h:y,base,ersatz:parts.some(p=>p.ersatz)};compCache.set(key,r);return r;
}
function vName(o){const e=CATM[o.code];if(!e||!e.o.v)return '';const f=e.o.v.find(x=>x[0]===(o.v||''));return f?f[1]:''}
function signName(o){if(o.type==='lsa')return 'Transportable Lichtzeichenanlage';if(o.code==='ZZ')return 'Zusatzzeichen „'+(o.text||'')+'“';const e=CATM[o.code];if(!e)return 'Zeichen '+o.code;const vn=vName(o);return e.name+(vn?' – '+vn:'')}
function migrate(o){
 if(o.type==='sign'){const c=String(o.code||'');
  if(/^(121|133|138)-(10|20)$/.test(c)){o.code=c.slice(0,3);o.v=c.slice(3)}
  else if((c==='274'||c==='278')&&o.v==null)o.v='-'+(o.val||'30');
  else if(c==='264'&&o.v==null)o.v='-'+String(o.val||'2').replace('.',',');
  else if(c==='220'&&o.v==null)o.v=o.dir==='l'?'-10':'-20';
  if(o.v==null)o.v=defV(o.code);delete o.val;delete o.dir;o.st=o.st||'neu';(o.zz||[]).forEach(z=>{if(z.v==null)z.v=''})}
 else if(o.type==='baken')o.kind={'605':'605-10','605d':'605-40','610':'610-41'}[o.kind]||o.kind;
 else if(o.type==='schranke'){if(o.h==null)o.h=o.kind==='gitter'?100:250;o.elem=+o.elem||2}
 return o}
