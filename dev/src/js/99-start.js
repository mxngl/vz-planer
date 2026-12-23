/* ---------- Start ---------- */
start().catch(e=>{console.error(e);toast('Start fehlgeschlagen: '+e.message)});
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')){
 navigator.serviceWorker.register('sw.js').catch(()=>{});
 let bip=null;const ib=$('#b-install');
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();bip=e;ib.hidden=false;ib.textContent='Als App installieren';ib.onclick=async()=>{if(!bip)return;bip.prompt();try{await bip.userChoice}catch(_){}bip=null;ib.hidden=true}});
 addEventListener('appinstalled',()=>{ib.hidden=true;toast('App installiert – sie startet jetzt auch über das Startmenü bzw. den Desktop.')});
}
