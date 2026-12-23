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
function modal(html,buttons){return new Promise(res=>{const m=$('#modal');$('#modal-c').innerHTML=html+'<div class="btns" id="modal-b"></div>';const bb=$('#modal-b');(buttons||[['Schließen',null,'k']]).forEach(([lbl,val,cls])=>{const b=document.createElement('button');b.className='btn '+(cls||'');b.textContent=lbl;b.onclick=()=>{const inp=m.querySelector('[data-ret]');m.hidden=true;res(val==='__input'?(inp?inp.value:null):val)};bb.appendChild(b)});m.hidden=false;const f=m.querySelector('input,select,button');f&&f.focus()})}
