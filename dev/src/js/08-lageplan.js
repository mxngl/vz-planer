/* ---------- Hintergrundbild (Lageplan) ---------- */
let bgLayer=null,bgRot=null,bgImg=null;
const loadImg=src=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src});
async function bgRebuild(){
 if(bgLayer){map.removeLayer(bgLayer);bgLayer=null}
 renderBgBox();
 const b=PR.bg;if(!b)return;
 if(!bgImg||bgImg._src!==b.src){bgImg=await loadImg(b.src);bgImg._src=b.src}
 const a=(b.rot||0)*D2R,w=bgImg.naturalWidth,h=bgImg.naturalHeight;
 const W=Math.abs(w*Math.cos(a))+Math.abs(h*Math.sin(a)),H=Math.abs(w*Math.sin(a))+Math.abs(h*Math.cos(a));
 const cv=document.createElement('canvas');cv.width=Math.ceil(W);cv.height=Math.ceil(H);const cx=cv.getContext('2d');cx.translate(W/2,H/2);cx.rotate(a);cx.drawImage(bgImg,-w/2,-h/2);
 bgRot={url:cv.toDataURL('image/png'),W,H};
 bgLayer=L.imageOverlay(bgRot.url,bgBounds(),{opacity:b.op??.85,pane:'bgPane',interactive:false}).addTo(map);
}
function bgBounds(){const b=PR.bg;const hw=bgRot.W*b.mpp/2,hh=bgRot.H*b.mpp/2;return L.latLngBounds([toLL([-hw,-hh],b.c),toLL([hw,hh],b.c)])}
async function importBg(file){
 const url=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file)});
 let img=await loadImg(url);let src=url;
 const mx=3000;if(Math.max(img.naturalWidth,img.naturalHeight)>mx){const k=mx/Math.max(img.naturalWidth,img.naturalHeight);const cv=document.createElement('canvas');cv.width=Math.round(img.naturalWidth*k);cv.height=Math.round(img.naturalHeight*k);cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);src=cv.toDataURL('image/jpeg',.88);img=await loadImg(src)}
 snap();const c=map.getCenter();
 PR.bg={src,mpp:120/img.naturalWidth,rot:0,c:[c.lat,c.lng],op:.85,edit:true};
 await bgRebuild();refresh();
 toast('Bild eingefügt (vorläufig 120 m breit). Jetzt mit „Kalibrieren“ den Maßstab setzen.');
}
function renderBgBox(){
 const b=PR.bg,el=$('#bgbox');
 if(!b){el.innerHTML='<div class="btns" style="margin:0"><button class="btn k" id="bg-imp">Bild importieren</button></div>';$('#bg-imp').onclick=()=>$('#f-bg').click();return}
 el.innerHTML=`<label>Deckkraft<input type="range" id="bg-op" min="0.2" max="1" step="0.05" value="${b.op??.85}"></label><div class="row2"><label>Drehung (°)<input type="number" id="bg-rot" step="0.5" value="${b.rot||0}"></label><label>Maßstab (cm/Pixel)<input type="number" id="bg-mpp" step="0.01" value="${(b.mpp*100).toFixed(2)}"></label></div><label class="ck"><input type="checkbox" id="bg-edit" ${b.edit?'checked':''}> Lage mit Griff verschieben</label><div class="btns" style="margin:0"><button class="btn" id="bg-cal">Kalibrieren</button><button class="btn" id="bg-new">Anderes Bild</button><button class="btn r" id="bg-del">Entfernen</button></div>`;
 $('#bg-op').oninput=e=>{b.op=+e.target.value;bgLayer&&bgLayer.setOpacity(b.op);autosave()};
 $('#bg-rot').onchange=e=>{snap();b.rot=+e.target.value||0;bgRebuild().then(refresh)};
 $('#bg-mpp').onchange=e=>{const v=+e.target.value;if(v>0){snap();b.mpp=v/100;bgRebuild().then(refresh)}};
 $('#bg-edit').onchange=e=>{b.edit=e.target.checked;renderHandles();autosave()};
 $('#bg-cal').onclick=()=>setTool({id:'calib',n:2});
 $('#bg-new').onclick=()=>$('#f-bg').click();
 $('#bg-del').onclick=()=>{snap();PR.bg=null;bgRebuild();refresh()};
}
