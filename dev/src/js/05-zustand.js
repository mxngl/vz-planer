/* ---------- Projektzustand ---------- */
function newProject(){return {v:1,name:'Neuer Verkehrszeichenplan',view:{c:[53.5503,10.0007],z:18},base:'bm_farbe',custom:{url:'',layer:'',wms:false,attr:''},objects:[],bg:null,
 assist:{ort:'B',dauer:'lang',bereich:'fahrbahn',fbtyp:'zwei',mass:'auto',reg:'lza',fuss:false,gr:'geh_notweg',kurz:'einengung',creg:'vz',ckurz:'beschilderung',fb:6.5,ab:2.5,gw:2.5,nw:1.5,tempo:'',twoWay:true,mirror:false,dz:null},
 antrag:{ort:'Hamburg',grund:'a1',datum:todayISO(),ortslage:'innerorts'},
 print:{paper:'a3',scale:250,sym:8,frame:false,c:null},ui:{sym:34,labels:true,snap:true}}}
let PR=newProject();
let selId=null,tool={id:'select'},draft=[];
const undoS=[],redoS=[];
function snap(){undoS.push(JSON.stringify(PR));if(undoS.length>80)undoS.shift();redoS.length=0}
function undo(){if(!undoS.length)return toast('Nichts rückgängig zu machen');redoS.push(JSON.stringify(PR));PR=JSON.parse(undoS.pop());afterLoad(false)}
function redo(){if(!redoS.length)return;undoS.push(JSON.stringify(PR));PR=JSON.parse(redoS.pop());afterLoad(false)}
const byId=id=>PR.objects.find(o=>o.id===id);
const TEIL=()=>PR.assist.ort==='C'?'C':'B';
