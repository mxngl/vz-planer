/* Straßen und Wege verbinden (02b-strassennetz.js). Koordinaten in Metern um [53.55,10]. */
const HILFE = `const q=([x,y])=>toLL([x,y],[53.55,10]),r=(kind,w,pts,x)=>({id:'r'+Math.random(),type:'road',kind,w,mid:kind==='fahrbahn',pts:pts.map(q),...x});
  const wind=(n,p)=>{let z=0;for(const g of n.ringe){const l=g.map(a=>xy(a,q(p)));for(let i=0;i<l.length;i++){const a=l[i],b=l[(i+1)%l.length];const s=(b[0]-a[0])*(-a[1])-(-a[0])*(b[1]-a[1]);if(a[1]<=0&&b[1]>0&&s>0)z++;else if(a[1]>0&&b[1]<=0&&s<0)z--}}return z!==0};
  const oben=(N,p)=>(N.filter(n=>wind(n,p)).at(-1)||{}).kind||'';`;
const netz = (p, code) => p.app(`(()=>{${HILFE}${code}})()`);
export default {
  async 'Einmündung wird eine Fläche mit ausgerundeten Ecken, auch wenn die Straße am Rand endet'({seite, gleich}) {
    const p = await seite();
    // Hauptstraße 6,5 m, Einmündung 5,5 m: Ecke bei (2,75 | -3,25), Ausrundung 6 m
    gleich(await netz(p, `return [-1,-3.5,-4.5].map(y=>{const N=strassenNetz([r('fahrbahn',6.5,[[-30,0],[30,0]]),r('fahrbahn',5.5,[[0,-30],[0,y]])]);return [N.length,oben(N,[0,-3.6]),oben(N,[3.5,-4]),oben(N,[6,-6.5]),oben(N,[3.5,-12])]})`),
      Array(3).fill([1, 'fahrbahn', 'fahrbahn', '', '']));
  },
  async 'Gehwege laufen um die Ecke und nicht über die Fahrbahn'({seite, gleich}) {
    const p = await seite();
    gleich(await netz(p, `const N=strassenNetz([r('fahrbahn',6.5,[[-30,0],[30,0]]),r('gehweg',2.5,[[-30,-4.5],[30,-4.5]]),r('fahrbahn',6.5,[[0,-30],[0,0]]),r('gehweg',2.5,[[4.5,-30],[4.5,-4]]),r('gehweg',2.5,[[-4.5,-30],[-4.5,-4]])]);
      const m=[9.25,-9.25],s=t=>[m[0]-t*Math.SQRT1_2,m[1]+t*Math.SQRT1_2];return [oben(N,[0,-4.5]),oben(N,[15,-4.5]),oben(N,[4.5,-15]),oben(N,s(6.2)),oben(N,s(5.8)),oben(N,s(3.7)),oben(N,s(3.3))]`),
      ['fahrbahn', 'gehweg', 'gehweg', 'fahrbahn', 'gehweg', 'gehweg', '']);
  },
  async 'Kreuzung, Breitenwechsel und Kreisfahrbahn: verbunden, Mittelinsel bleibt frei'({seite, gleich}) {
    const p = await seite();
    gleich(await netz(p, `const k=Array.from({length:37},(_,i)=>[11*Math.cos(i*10*D2R),11*Math.sin(i*10*D2R)]);
      const X=strassenNetz([r('fahrbahn',6,[[-30,0],[30,0]]),r('fahrbahn',6,[[0,-30],[0,30]])]),B=strassenNetz([r('fahrbahn',8,[[-30,0],[0,0]]),r('fahrbahn',5,[[.6,.2],[30,0]])]),K=strassenNetz([r('fahrbahn',6,k),r('fahrbahn',6,[[30,0],[12,0]]),r('fahrbahn',6,[[-30,0],[-12,0]])]);
      return [[X.length,oben(X,[4,4]),oben(X,[4,-4]),oben(X,[-4,4]),oben(X,[-4,-4]),oben(X,[7,7])],[B.length,oben(B,[2,3.4]),oben(B,[20,3.4])],[K.length,oben(K,[0,0]),oben(K,[11,0]),oben(K,[0,11]),oben(K,[14.5,4])]]`),
      [[1, 'fahrbahn', 'fahrbahn', 'fahrbahn', 'fahrbahn', ''], [1, 'fahrbahn', ''], [1, '', 'fahrbahn', 'fahrbahn', 'fahrbahn']]);
  },
  async 'nicht verbunden: nebeneinander, zu weit weg, Brücke; Parkstreifen bleibt auf der Fahrbahn sichtbar'({seite, gleich}) {
    const p = await seite();
    gleich(await netz(p, `const h=r('fahrbahn',6,[[-30,0],[30,0]]);return [strassenNetz([r('fahrbahn',3.5,[[-30,0],[30,0]]),r('fahrbahn',3.5,[[-30,3.5],[30,3.5]])]).length,strassenNetz([h,r('fahrbahn',6,[[0,-30],[0,-6]])]).length,strassenNetz([h,r('fahrbahn',6,[[0,-30],[0,30]],{solo:true})]).length,
      oben(strassenNetz([r('park',2,[[-10,-2],[10,-2]]),h]),[0,-2]),oben(strassenNetz([r('gehweg',2,[[0,-10],[0,10]]),h]),[0,0]),oben(strassenNetz([r('gehweg',2,[[0,-10],[0,10]],{oben:true}),h]),[0,0])]`),
      [2, 2, 2, 'park', 'fahrbahn', 'gehweg']);
  },
  async 'Straße rastet beim Zeichnen auf der Achse ein, Ausrundung einstellbar, Druck ohne Rand in der Einmündung'({seite, gleich, pruefe}) {
    const p = await seite(), fehler = []; p.on('pageerror', e => fehler.push(e.message));
    await p.app(`modalEnd&&modalEnd(null);PR.objects=[{id:'h',type:'road',kind:'fahrbahn',w:6.5,mid:false,pts:[[-40,0],[40,0]].map(q=>toLL(q,[53.55,10]))}];map.setView([53.55,10],20,{animate:false});refresh();setTool('road')`);
    const m = await p.app("(()=>{const r=map.getContainer().getBoundingClientRect(),q=map.latLngToContainerPoint([53.55,10]);return [r.left+q.x,r.top+q.y]})()");
    await p.mouse.click(m[0], m[1] + 170); await p.waitForTimeout(40); await p.mouse.click(m[0] + 2, m[1] + 9); await p.waitForTimeout(40); await p.keyboard.press('Enter');
    pruefe(await p.app("Math.abs(xy(PR.objects[1].pts[1],[53.55,10])[1])") < .02, 'nicht auf der Achse');
    gleich(await p.app('strassenNetz(PR.objects).length'), 1);
    const alt = await p.app('JSON.stringify(PR.objects[1].pts)'), ecke = () => netz(p, `return oben(strassenNetz(PR.objects),[4,-4.2])`);
    gleich(await ecke(), 'fahrbahn'); await p.fill('[data-k="er"]', '0'); await p.keyboard.press('Tab'); gleich(await ecke(), ''); await p.fill('[data-k="er"]', ''); await p.keyboard.press('Tab'); gleich(await ecke(), 'fahrbahn');
    gleich(await p.app('JSON.stringify(PR.objects[1].pts)'), alt, 'Punkte verändert');
    const f = await p.app(`(async()=>{PR.objects[1].mid=false;const c=document.createElement('canvas');c.width=c.height=800;const x=c.getContext('2d');await drawObjectsCanvas(x,q=>{const [a,b]=xy(q,[53.55,10]);return [400+a*20,200-b*20]},20,8,{ohneText:true});const s=new Set();for(let y=200;y<500;y++)s.add([...x.getImageData(400,y,1,1).data].join());return [...s]})()`);
    gleich(f, ['214,214,211,255']); gleich(fehler, []);
  }
};
