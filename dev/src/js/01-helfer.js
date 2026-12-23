/* ---------- kleine Helfer ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=(n,d=2)=>Number.isFinite(+n)?(+n).toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d}):'–';
const uid=()=>Math.random().toString(36).slice(2,10);
const clone=o=>JSON.parse(JSON.stringify(o));
const todayISO=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const deDate=s=>{if(!s)return '';const p=String(s).split('-');return p.length===3?p[2]+'.'+p[1]+'.'+p[0]:String(s)};
const daysFrom=(a,b)=>Math.round((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/864e5);
let toastT=0;
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),3200)}
let modalEnd=null;
function modal(html,buttons,opts={}){return new Promise(res=>{
 const m=$('#modal');m.classList.toggle('wide',!!opts.wide);
 const zurueck=document.activeElement;
 const end=v=>{if(modalEnd!==end)return;modalEnd=null;m.hidden=true;res(v);if(zurueck&&zurueck.isConnected&&zurueck.focus)zurueck.focus()};
 if(modalEnd)modalEnd(null);modalEnd=end;
 $('#modal-c').innerHTML=html+'<div class="btns" id="modal-b"></div>';const bb=$('#modal-b');
 (buttons||[['Schließen',null,'k']]).forEach(([lbl,val,cls])=>{const b=document.createElement('button');b.className='btn '+(cls||'');b.textContent=lbl;b.onclick=()=>{const inp=m.querySelector('[data-ret]');end(val==='__input'?(inp?inp.value:null):val)};bb.appendChild(b)});
 m.onclick=e=>{if(e.target===m&&!opts.fest)end(null)};
 m.onkeydown=e=>{if(e.key==='Escape'&&!opts.fest){e.stopPropagation();end(null)}
  else if(e.key==='Enter'&&e.target.matches('input[data-ret]')){e.preventDefault();const b=bb.querySelector('.y');b&&b.click()}
  else if(e.key==='Tab'){const f=[...m.querySelectorAll('button,input,select,textarea,a[href]')].filter(x=>!x.disabled&&x.offsetParent);if(!f.length)return;if(e.shiftKey&&document.activeElement===f[0]){e.preventDefault();f.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===f.at(-1)){e.preventDefault();f[0].focus()}}};
 m.hidden=false;const f=m.querySelector('[data-ret],input,select')||bb.querySelector('button');f&&f.focus();if(f&&f.select)f.select();
 if(opts.init)opts.init(m,end);
})}
const frage=(titel,text,ja,cls='y')=>modal(`<h2>${esc(titel)}</h2><p>${esc(text)}</p>`,[[ja,'ja',cls],['Abbrechen',null,'']]).then(v=>v==='ja');
const loadJs=src=>new Promise((res,rej)=>{const t=document.createElement('script');t.src=src;t.onload=res;t.onerror=()=>rej(new Error('Bibliothek nicht geladen: '+src));document.head.appendChild(t)});
