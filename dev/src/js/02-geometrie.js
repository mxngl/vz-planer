/* ---------- Geometrie (lokale ebene Näherung, für Baustellenmaßstab ausreichend) ---------- */
const R=6378137,D2R=Math.PI/180;
// Meter je Grad in Ost- und Nordrichtung auf dem Ellipsoid (WGS84/GRS80); mit einer Kugel wären 3,00 m in Ost-West-Richtung nur 2,99 m
const E2=.00669438;
const jeGrad=b=>{const s=Math.sin(b*D2R),n=1-E2*s*s;return [R/Math.sqrt(n)*Math.cos(b*D2R)*D2R,R*(1-E2)/(n*Math.sqrt(n))*D2R]};
const xy=(q,o)=>{const [x,y]=jeGrad(o[0]);return [(q[1]-o[1])*x,(q[0]-o[0])*y]};
const toLL=(p,o)=>{const [x,y]=jeGrad(o[0]);return [o[0]+p[1]/y,o[1]+p[0]/x]};
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],add=(a,b)=>[a[0]+b[0],a[1]+b[1]],mul=(a,k)=>[a[0]*k,a[1]*k];
const vlen=a=>Math.hypot(a[0],a[1]);
const unit=a=>{const l=vlen(a)||1;return [a[0]/l,a[1]/l]};
const lnorm=(a,b)=>{const u=unit(sub(b,a));return [-u[1],u[0]]};
const dist=(a,b)=>vlen(xy(b,a));
const brgXY=d=>(Math.atan2(d[0],d[1])/D2R+360)%360;
const bearing=(a,b)=>brgXY(xy(b,a));
function local(pts){const o=pts[0];return {o,p:pts.map(q=>xy(q,o))}}
function cumLen(p){const c=[0];for(let i=1;i<p.length;i++)c.push(c[i-1]+vlen(sub(p[i],p[i-1])));return c}
function plen(pts){return pts&&pts.length>1?cumLen(local(pts).p).at(-1):0}
function along(p,c,s){const n=p.length;let i=1;if(s>0){while(i<n-1&&c[i]<s)i++}const d=unit(sub(p[i],p[i-1]));return [add(p[i-1],mul(d,s-c[i-1])),d]}
function offsetP(p,d){const n=p.length;return p.map((q,i)=>{let nv;if(i===0)nv=lnorm(p[0],p[1]);else if(i===n-1)nv=lnorm(p[n-2],p[n-1]);else{const a=lnorm(p[i-1],p[i]),b=lnorm(p[i],p[i+1]);const m=unit(add(a,b));const c=Math.max(m[0]*a[0]+m[1]*a[1],.35);nv=mul(m,1/c)}return add(q,mul(nv,d))})}
function ribbon(pts,w){if(!pts||pts.length<2)return [];const {o,p}=local(pts);return [...offsetP(p,w/2),...offsetP(p,-w/2).reverse()].map(q=>toLL(q,o))}
function stations(pts,max){const {o,p}=local(pts);const c=cumLen(p);const L=c.at(-1);if(!(L>1e-6))return {L:0,pos:[pts[0]],dirs:[0],n:0,sp:0};const n=Math.max(1,Math.ceil(L/Math.max(+max||1,.1)-1e-9));const pos=[],dirs=[];for(let i=0;i<=n;i++){const [q,d]=along(p,c,L*i/n);pos.push(toLL(q,o));dirs.push(brgXY(d))}return {L,pos,dirs,n,sp:L/n}}
function distPtSeg(q,a,b){const ab=sub(b,a),aq=sub(q,a);const t=Math.max(0,Math.min(1,(aq[0]*ab[0]+aq[1]*ab[1])/((ab[0]**2+ab[1]**2)||1)));return vlen(sub(q,add(a,mul(ab,t))))}
function inPoly(q,poly){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>q[1])!==(b[1]>q[1])&&q[0]<(b[0]-a[0])*(q[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function distToArea(pt,area){const poly=area.pts.map(q=>xy(q,pt));if(inPoly([0,0],poly))return 0;let m=1e9;for(let i=0;i<poly.length;i++)m=Math.min(m,distPtSeg([0,0],poly[i],poly[(i+1)%poly.length]));return m}
function areaM2(pts){if(!pts||pts.length<3)return 0;const {p}=local(pts);let s=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];s+=a[0]*b[1]-b[0]*a[1]}return Math.abs(s/2)}
