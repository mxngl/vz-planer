/* ---------- Beispiel ---------- */
function loadDemo(){
 snap();const c=map.getCenter(),o=[c.lat,c.lng];const P_=(x,y)=>toLL([x,y],o);const g='demo';
 PR.objects=PR.objects.filter(x=>x.grp!==g);
 PR.objects.push({id:uid(),grp:g,type:'road',kind:'fahrbahn',w:6.5,mid:true,pts:[P_(-140,0),P_(140,0)]},{id:uid(),grp:g,type:'road',kind:'gehweg',w:2.5,pts:[P_(-140,-4.5),P_(140,-4.5)]},{id:uid(),grp:g,type:'road',kind:'gehweg',w:2.5,pts:[P_(-140,4.5),P_(140,4.5)]},{id:uid(),grp:g,type:'text',text:'Beispielstraße (Skizze)',size:3.5,ll:P_(-100,8.5)});
 Object.assign(PR.assist,{ort:'B',dauer:'lang',bereich:'fahrbahn',fbtyp:'zwei',mass:'auto',reg:'lza',fb:6.5,ab:2.5,twoWay:true,mirror:false,dz:null});
 renderAssistForm();renderAssistResult();
 if(PR.name===newProject().name)PR.name='Beispielstraße, B I/5';if(!PR.antrag.rp)Object.assign(PR.antrag,{rp:'B I/5',lza:true});
 generate([P_(-12,-3.25),P_(14,-3.25)]);
 PR.print.c=null;setBase('none');refresh();afterLoad(false);map.fitBounds(L.latLngBounds([P_(-110,-20),P_(115,20)]),{paddingTopLeft:[60,60],paddingBottomRight:[20,20],animate:false});
 toast('Beispiel: B I/5 auf einer skizzierten Straße (Beispieldaten). Karte ausgeblendet, oben wieder einschaltbar.');
}
