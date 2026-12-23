/* ---------- Speicherung ---------- */
const LSKEY='vzplaner.projekt.v1';
let saveT=0;
function autosave(){clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(LSKEY,JSON.stringify(PR))}catch(e){try{const c=clone(PR);c.bg=null;localStorage.setItem(LSKEY,JSON.stringify(c))}catch(_){}}},500)}
let DL=null;
if(window.claude&&window.claude.use){try{window.claude.use('downloads').then(d=>{DL=d}).catch(()=>{})}catch(_){}}
async function saveFile(data,name){
 if(DL){try{await DL.save({filename:name,data});toast('Gespeichert: '+name);return}catch(e){const c=e&&e.code;if(c==='declined'){toast('Speichern abgebrochen');return}if(c==='rate_limited'){toast('Bitte kurz warten und erneut versuchen');return}}}
 try{const blob=data instanceof Blob?data:new Blob([data],{type:'application/octet-stream'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);toast('Download gestartet: '+name)}catch(e){toast('Download in dieser Ansicht nicht möglich')}
}
const fileBase=()=>(PR.name||'Verkehrszeichenplan').replace(/[^A-Za-z0-9ÄÖÜäöüß _.-]+/g,' ').replace(/\s+/g,' ').trim()||'Verkehrszeichenplan';
