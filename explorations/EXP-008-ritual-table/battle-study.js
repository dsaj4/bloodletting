// Bloodletting · EXP-008 · 已有血流和攻防画稿的独立绘制源件。
// 浏览器直接加载此文件后调用 createBattleStudy(canvas)。不加载游戏状态或外部资源。
// render('bone' | 'ward' | 'claw', 秒数, 'table' | 'detail') 对应三次独立的施法试画。
// render('flow', 秒数, 'detail' | 'lip', 0 | 1 | 2) 对应上淌下滴、汩汩下淌、挂珠滴落。
// 构图与时间沿用各自的试画。画面时间不控制战斗结算。仅用于回看和改稿。
function createBattleStudy(canvas){
'use strict';
canvas.width=1024;
canvas.height=576;
const ctx=canvas.getContext('2d');
const state={yaw:10.8,phase:1,bare:false,light:2,view:0,spell:1,mode:0,rate:1};
const rites=[
 {cup:'嗜血獠牙杯',place:'敌心 · 骨刺',id:2,pos:[28,93,6],dur:338,peak:1.65,hit:1.46,steps:[[0,'刻阵'],[.71,'咬合'],[.97,'骨阵显现'],[1.43,'穿心'],[2.47,'骨刺碎落'],[3.06,'余痕消退']]},
 {cup:'凝血护盾杯',place:'己心 · 六角护盾',id:5,pos:[0,121,7],dur:435,peak:1.94,hit:2.51,steps:[[0,'刻阵'],[.71,'合阵'],[.98,'盾片升起'],[1.72,'悬浮'],[2.27,'来刺'],[2.44,'局部受击'],[2.86,'恢复悬浮']]},
 {cup:'深渊骨爪',place:'桌面 · 召物',id:4,pos:[56,149,6],dur:520,peak:1.99,hit:3.77,steps:[[0,'刻阵'],[.71,'掌心睁眼'],[1.03,'桌面起阵'],[1.44,'探头'],[1.93,'攀出'],[2.12,'第一爪'],[2.81,'第二爪'],[3.54,'第三爪'],[4.21,'钻回桌缝'],[4.87,'残痕消退']]}
];
const attune={light:80,etch:100,shards:true,brackets:false,shield:100};

const current=()=>rites[state.spell],span=()=>current().dur/100;
let hoverCup=-1;

let beat=0,liftNow=0;
 const settings={amber:'#FFD59B',flesh:'#BD3042',blood:'#FC4B42',bone:'#E1D2B7',ivory:'#D5B790',bead:'#34869B',silver:100,grime:100,hand:100,pitch:13.9,width:78,space:236,wood:100,touch:true,waiting:true,ornament:100,mass:100,throb:100,sheen:100,spray:true};
 let g,scene=0,unit=28,extra=6,pad=15,detail=true;
const ink='#09070D',wine='#52142B',ink2='#160F1B',ox='#361523',coal='#110B15';
let seed;
function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
function rgb(c){return [1,3,5].map(i=>parseInt(c.slice(i,i+2),16))}
function mix(a,b,p){
 const x=rgb(a),y=rgb(b);
 return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*p).toString(16).padStart(2,'0')).join('');
}
function gradient(x,y,X,Y,...colors){
 const u=g.createLinearGradient(x,y,X,Y);colors.forEach((v,i)=>u.addColorStop(i/(colors.length-1),v));return u;
}
function scope(cb){g.save();cb();g.restore()}
function at(x,y,sx,sy,cb){scope(()=>{g.translate(x,y);g.scale(sx,sy);cb()})}
function rect(c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
function fill(c,d){g.fillStyle=c;g.fill(new Path2D(d))}
function line(c,w,d){g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path2D(d))}
function oval(c,x,y,w,h){g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fillStyle=c;g.fill()}
function cut(d,cb){scope(()=>{g.clip(new Path2D(d));cb()})}
function glow(x,y,w,h,c,p){
 at(x,y,w,h,()=>{const u=g.createRadialGradient(0,0,0,0,0,1);
 u.addColorStop(0,c);u.addColorStop(.45,c+'76');u.addColorStop(1,c+'00');
 g.globalAlpha*=p;rect(u,-1,-1,2,2)})
}
function broadUrn(level){
 const shell='M-20 0L-15 4Q-21 8 -17 12L-12 15 -13 17H14L11 14Q21 13 16 6L19 1 13 2Q4 4 -20 0Z';
 line(ink,2,shell);fill(gradient(-17,0,16,3,'#874646','#311526','#301327','#5D3D50'),shell);
 const inner='M-14 3Q-3 5 13 3L11 6Q19 11 9 13H-10Q-18 11 -12 6Z';
 cut(inner,()=>{
  fill('#170F1F',inner);
  const y=13-level*9;
  rect(gradient(0,y,0,14,'#E74748','#A4193A','#650B2B'),-16,y,32,12);
  rect('#FD7754',-13,y,12,1);
  fill('#130B18','M14 6L11 9 10 4 8 8 5 5 0 5 -4 8 2 7 4 8 1 10 -4 9 -1 11 6 11 12 15 15 9Z');
  fill('#381224','M-16 7L-13 10 -8 9 -11 11 -7 14 -14 13Z');
 });
 for(const k of [-1,1])at(0,0,k,1,()=>{
  fill(ink,'M11 14Q21 13 16 6L20 -2 15 1 12 6Q19 11 10 13Z');
  line(k<0?'#B46E4A':'#82555E',1.2,'M12 13Q20 12 15 6L18 1 12 3');
  hinge(16,7,.53,false);
 });
 line('#B77650',1,'M-19 0Q-10 4 12 3 M-12 15L-4 15');
 line('#EFAB66',.9,'M-18 1L-12 3 M-16 10L-13 12');
 if(level===1)line(settings.blood,1.25,'M-20 .5Q-6 3 20 .5');
}
const bronze='#A4603D',sepia='#553039',pale='#F8CA80',honey='#D88A42',tin='#957788',cool='#B6ABC5',slag='#3A273A',pith='#FFEFBD';
function solid(c,d,w=2,stroke=ink){line(stroke,w,d);fill(c,d)}
function grad(x1,x2,...a){return gradient(x1,0,x2,0,...a)}
function dot(c,x,y,w=1,h=w){rect(c,x,y,w,h)}
function hatch(c,x,y,dx,dy,k,ux=2,uy=0){
 for(let i=0;i<k;i++){
  let u=x+i*ux,v=y+i*uy,m=[1,.7,1.2,.9,.6][i%5];
  line(c,.78,'M'+u+' '+v+'l'+dx*m+' '+dy*m);
 }
}
function shell(d,well,a,b,cx,rx,f,col=0){
 
 solid(grad(cx-rx,cx+rx,'#70506B','#291B31','#140C19','#3B1D33','#94504A'),d,3.2);
 cut(d,()=>{
  fill(grad(cx-rx,cx+rx,'#62455C','#180F21','#100917','#24122B','#73414D'),well);
  if(col)fill(col===1?'#860D2768':'#130B2096',well);
  cut(well,()=>{
   if(f>0){
    const h=b-(b-a)*f;
    rect(gradient(0,h,0,b+1,'#E03C41','#BC1F38','#6B0E2A','#320D22'),cx-rx-5,h,rx*2+10,b-h+3);
    oval(settings.blood,cx,h,rx+4,1.55);
    oval('#98132F',cx-3,h-.5,rx+1,.92);
    line('#F6925E',1,'M'+cx+' '+(h+.1)+'h'+(rx*.65));
    fill('#7F1025','M'+(cx-rx-1)+' '+h+'l8 0 5 12 -7 -7 5 16 -12 -6Z');
   }
   hatch('#120A1666',cx-rx+2,b-14,-3,7,6,2,2);
   line('#FFC9826B',1,'M'+(cx+rx-4)+' '+(a+3)+'l1 8');
  });
  line('#200B19',1.2,well);
 });
}
function pedestal(x,y,w){
 at(x,y,1,1,()=>{
  solid(grad(-w,w,'#291C2B','#82503B','#2C1922','#D99657'), 'M-'+(w-5)+' -6h'+(2*w-10)+'l2 3 4 2v3h-'+(w*2+2)+'v-3l4 -1Z',2.6);
  oval('#24131C',0,-5,w-4,2);rect('#311822',-w,-2,2*w,1);
  rect('#AE6742',-w+2,0,2*w-4,1.1);rect(pale,1,-1,w/2,1);hinge(-1,-1,.7,true)
 });
}
function crow(f){
 const shape='M-31 16L-23 5 -22 20 -14 17Q0 13 14 23L34 14 42 14 36 23 16 33 10 45Q6 53 -6 59L-12 65 -25 60 -26 54Q-30 47 -31 35L-39 26 -32 27 -38 14 -28 20Z';
 solid('#201221','M-16 58L-26 68 -29 70H-4L4 66 0 59Z',3);
 line(bronze,2,'M-25 68L-17 63 -14 60M-11 66H1');
 shell(shape,'M-27 23Q-10 19 12 26L7 42Q3 53 -12 57Q-28 53 -26 32Z',26,57,-7,20,f);
 solid('#120D1D','M-39 10L-29 17 -25 4 -20 23 -26 34 -36 29 -29 31 -30 25 -39 17 -34 18Z',2);
 fill('#563550','M-34 15L-27 21 -25 10 -23 22 -28 29Z');
 line('#996675',1.3,'M-36 13L-29 18 -25 6 -24 16');
 solid('#16111F','M-27 21Q-11 13 9 21L14 25Q-10 34 -27 23Z',2);
 line('#8C5B69',2,'M-26 20Q-12 14 11 22');
 fill('#372131','M-37 23L-19 30 5 30 16 23 35 14 43 13 36 24 15 33 9 46 6 43 8 35 -17 33 -29 27Z');
 fill('#110C17','M-26 30L-12 32 -22 38 -15 38 -24 42 -18 43 -22 47 -12 53 -24 55 -34 41 -28 40 -35 30Z');
 line('#64445D',1.6,'M-35 30L-26 34 -30 36M-30 40L-23 47 -18 49');
 hatch('#895469',-29,32,3,2,4,1,3);
 solid(grad(8,41,'#603035','#D18042','#875035','#F6C67B'),'M6 27L19 21 34 14 42 13 36 21 15 30 7 36Z',2.1);
 fill('#36192A','M13 29L25 21 38 16 34 21 20 27 15 35 8 37Z');
 line('#FFE0A0',1.8,'M13 25Q28 17 41 14L37 19');
 line('#BA6D3D',1.3,'M15 30L35 21 M-29 24Q-11 31 5 27');
 line('#7A4959',1,'M-18 56Q-10 62 1 52M12 38Q7 51 -2 56');
 line(honey,1.7,'M-19 55Q-6 62 5 48');
 line(pale,1.6,'M-3 54L2 51M-8 29H0');
 solid('#140D1A','M-6 27L7 22 16 24 13 28Q9 27 7 34L3 39 -1 33Z',2);
 oval('#24405A',4,31,4.5,5);oval(settings.bead,4,31,3,4);
 fill('#9ED8CC','M2 30L6 28 6 31 3 34Z');dot('#E2FFF3',4,29,2,2);
 line('#86515A',1.3,'M-7 27L7 23 13 23');
 line('#E89853',1.8,'M-3 27L9 23');line('#1B1021',1.3,'M-2 29L8 26');
 fill('#29162A','M-30 46Q-23 57 -13 54L-21 58 -18 61 -26 59Z');
 line('#A28086',1.2,'M-30 32L-29 37 M-23 46L-20 49');
 line('#D08769',1.2,'M5 40L4 45 0 49');
 hinge(-16,59,1,true);
}
function littleBell(x,y,k,angle){
 at(x,y,k,k,()=>{
  g.rotate(angle);
  line(ink,3.8,'M-1 -9V2 M0 8V14');line('#D69251',1.4,'M-1 -9V2 M0 9V14');
  oval(ink,-1,14,2.5,2.5);oval(honey,-1,14,1.5,1.6);
  solid(grad(-6,6,'#602721','#CC7936','#77412C','#3C1C21','#B3602A'),'M-7 10Q-5 8 -5 3Q-4 -2 -2 -2L-2 -4H2V-2Q6 -2 5 4L6 8 8 10V11L-7 12Z',2.5);
  fill('#F5B957','M-4 7L-4 2 -1 0 0 2 -1 7Z');
  line('#51221D',1.2,'M-6 7Q0 9 6 7M1 4V8');
  line('#F4A64C',1.3,'M-7 10L4 10M3 1L5 5');
  dot(pith,-3,1,1.7,2.2);dot('#FAD081',4,9,1.5);line('#2B1021',1.3,'M0 11L0 8 2 7 1 5');
 });
}
function bells(f){
 const d='M-20 12L-13 19 16 15 22 11 22 23 32 37 24 40 12 41 2 45 -11 43 -26 41 -32 37 -22 24Z';
 shell(d,'M-19 20H19L16 24 24 39 12 42 0 43 -11 42 -24 38 -17 25Z',20,42,0,24,f,2);
 oval(ink,0,16,22,5);
 line('#725577',1.7,'M-22 15Q0 7 22 15');
 fill('#25192B','M-21 16Q0 24 21 15L17 21 0 24 -17 21Z');
 line('#B3785A',2,'M-19 18Q0 25 18 18');
 line('#ECC07D',1.3,'M2 21L16 18 22 13');
 for(const p of [-1,1])at(0,0,p,1,()=>{
  solid('#30213B','M14 22L19 11 24 11 25 17 22 22 34 30 37 42 31 37 29 41 24 40 15 42 23 36 16 26Z',2.4);
  fill('#6F4C63','M24 23L33 31 35 39 30 33 26 32Z');
  line(p<0?'#896478':'#CC947D',1.8,'M17 22L20 13 23 13M23 22L32 29 35 37');
  fill('#16101E','M20 35L13 40 9 43 0 46 0 40Z');
  line('#885473',1,'M13 42L8 44 6 40');
 });
 for(const p of [-1,1])at(0,0,p,1,()=>{
  fill('#A8799D55','M7 24L13 23 14 29 20 33 11 36Z');
  line('#BC9DA3',1.2,'M14 25L18 32 22 34');
 });
 solid(grad(-33,32,'#5A2635','#E9AD56','#70312C','#CE7D39','#4C202C'),'M-31 33L-21 36 0 38 21 36 31 32 32 37 22 42 0 46 -23 42 -32 38Z',3);
 line('#492329',1.3,'M-31 36Q-3 47 31 35');
 line(pale,1,'M2 39L24 36 29 34');
 littleBell(-31,43,.76,.47);littleBell(30,42,.75,-.22);
 littleBell(-17,48,.88,.16);littleBell(16,48,.9,-.23);
 littleBell(-1,54,1.2,.04);
 for(let x of [-28,-16,0,16,28])hinge(x,42-Math.abs(x)*.17,x===0?1.2:.75,true)
 line('#C88239',1,'M-26 39Q-23 48 -16 41 M1 43Q6 53 16 42');
}
function fangs(f){
 const d='M-32 14Q-28 8 -4 11L26 9 32 13 26 25Q27 43 14 49L6 53 2 61 -6 55 -10 51Q-26 46 -27 25Z';
 const well='M-23 15Q-5 13 23 15L22 31Q20 47 0 49Q-21 45 -22 31Z';
 const level=49-29*f;
 solid('#32111D','M-12 46Q0 48 13 45L10 52 6 55Q6 62 15 64L19 69Q0 74 -19 69L-16 64Q-5 61 -6 55Z',3);
 fill(grad(-11,12,'#76313A','#400F25','#B82737','#611022'),'M-12 48H11L4 54 5 61 14 66 -12 66 -4 60 -5 53Z');
 line('#EC644D',1.4,'M9 49L3 54 4 61 10 65 M4 68H14');
 const pipe='M-2 49C-3 64 -28 48 -28 60C-29 72 -9 71 -10 60Q-10 57 -13 56';
 line(ink,6,pipe);line('#623447',4,pipe);line('#200C1B',2.4,pipe);line(f>.25?'#C83644':'#8C5B69',1.05,pipe);
 line('#D08A72',1,'M-26 57Q-22 54 -14 56 M-22 68Q-17 69 -12 64');
 shell(d,well,20,49,0,23,f,1);
 for(const side of [-1,1])at(0,0,side,1,()=>{
  fill('#8E1932','M16 14L31 11 26 25Q28 44 10 49L20 38 23 26Z');
  line(side<0?'#956673':'#FF9261',1.7,'M28 18L25 24Q27 39 12 47');
  fill('#290C1D','M17 43L9 47 16 47 7 54 3 52 0 57 0 49Z');
  line('#C85344',1,'M9 48L3 51 1 54 M19 46L15 47');
  hatch('#591125',25,29,-2,-4,4,0,2);
 });
 oval(ink,0,13,31,6.5);
 line('#8B4354',1.8,'M-29 13Q-8 2 28 10');line('#D27860',1.15,'M-6 7Q11 5 27 10');
 fill('#5B0D24','M-23 13Q-5 7 24 13L20 16Q-2 11 -23 15Z');
 for(const side of [-1,1])at(0,0,side,1,()=>{
  solid('#94717A','M11 13L7 14 5 23 6 28 13 20 16 14Z',1.6);
  fill('#DFB394','M10 14L7 21 6 26 11 20 12 14Z');
  at(0,side>0?-2.4:2.4,1,side>0?1.13:.84,()=>{
  solid(grad(10,22,'#EBB88C','#AF7560','#754055'),'M18 13L13 15 14 23Q13 35 6 43Q22 34 23 17Z',2.2);
  fill(mix(settings.ivory,'#FFEAC0',.74),'M14 18L20 17Q20 31 8 41L13 31 15 24Z');
  line('#FFF4C8',1.6,'M16 21L15 27 12 33 M13 35L10 39');
  fill('#7C5953','M20 20L15 26 18 21Z M17 26L19 26 17 28Z');
  });
 });
 if(f>0){
  cut(well,()=>{
   rect('#9E082C66',-26,level,53,33);
   line('#FF634A',1,'M-17 '+level+'h8 M9 '+level+'h7');
   fill('#59102466','M-17 40Q0 46 18 40L0 51Z');
  });
 }
 for(const side of [-1,1])at(0,0,side,1,()=>{
  solid(grad(0,30,'#381121','#84172A','#520D22','#B8203F'),'M-1 18L10 15 15 13 23 14 28 10 33 12 31 18 25 26 23 20 17 18 13 20 9 18 4 20 0 24Z',2.3);
  fill('#DB3B42','M5 18L15 13 23 14 29 11 26 17 21 16 18 15Z');
  line(side>0?'#FFA365':'#BF5760',1.4,'M2 18L14 14 22 14 28 11 32 12');
  line('#340819',1.5,'M24 16L29 14 27 19 M19 12L20 15');
  solid('#B45247','M19 65L21 69 14 71 0 71 0 68 14 67Z',1.8);
  line('#EF9258',1,'M5 68H17');
 });
 fill('#1E0C1C','M-7 16L0 13 7 16 0 23Z');hinge(0,17,.85,true);
 dot('#F8B579',18,14,2,1);dot('#FCE1A4',24,27,1,4);
}
function abyss(f){
 const d='M-19 6L-12 13 11 17 18 14 12 28Q21 37 16 52L12 61 13 68 3 72 -14 68 -12 62Q-22 50 -17 35L-11 26Z';
 const well='M-12 14L13 19 8 28Q17 39 13 50L8 63 -8 62Q-18 48 -13 36L-8 25Z';
 pedestal(0,70,14);
 shell(d,well,20,63,0,16.5,f,2);
 fill('#55405E','M-17 14L-9 20 -8 27 -17 43 -15 34 -12 26Z');
 line('#725470',1.6,'M-17 15L-12 25 -16 34M-17 51L-13 59');
 fill('#693853','M16 34Q21 48 12 60L10 64 7 64 13 50 14 42 11 32Z');
 line('#DEA06F',1.35,'M13 32L16 40 16 47 M15 50L12 56 11 61');
 line('#8C5360',1,'M8 31L13 39 13 45M11 51L7 60');
 hatch('#B47168',10,33,1.4,3,3,1,3);
 solid('#281121','M-15 24L-10 26 8 28 12 25 13 28 10 32 -1 30 -12 31Z',1.8);
 line('#B77950',1.4,'M-12 25Q-3 30 10 27L12 25');
 solid('#180D1A','M-19 6Q-10 1 18 14L16 20Q2 25 -15 16Z',2.6);
 fill('#08060D','M-18 7Q-8 4 16 15Q7 19 -15 12Z');
 fill('#6F4351','M-19 6L-13 12Q-1 18 18 14L14 21Q-3 24 -16 16Z');
 line('#AF7380',1.4,'M-19 6Q-7 4 13 13');
 line('#EFA965',1.7,'M-8 16Q3 20 15 16L18 14');
 line('#371629',1.3,'M-10 18Q-3 21 8 20 M10 16L8 23');
 for(const side of [-1,1])at(0,0,side,side>0?1:.82,()=>{
  fill('#120815','M12 18L21 11 18 22 12 27 14 21Z');
  line(side>0?'#CC8D65':'#97636B',1.4,'M13 19L20 13 18 20');
 });
 const thorn='M13 65Q2 69 -10 62L-15 58 -21 59 -18 52 -25 41 -18 45 -19 34 -23 29 -17 30 -20 17 -12 24 -10 34 -6 32 -9 39 -6 41 -1 36 -1 31 2 35 9 32 6 39 -2 43 -4 48 2 49 8 45 6 52 -3 54 0 59 -6 55 -2 61 11 62Z';
 solid('#110A15',thorn,1.8);
 fill('#66102B','M-19 19L-13 25 -12 39 -17 33Z M-19 34L-11 45 -5 43 -10 51 -7 59 -16 53 -22 44 -15 49Z M-4 62L5 65 11 63 5 66 -9 62 -15 57 -12 56Z');
 fill('#460E24','M-10 45L-3 45 1 39 5 38 1 41 -3 49 4 50 -6 52Z');
 line('#BC3446',1.3,'M-19 19L-14 27 M-21 31L-15 36 -10 46 M-18 53L-12 57 -9 58 M-4 62Q3 66 10 63');
 line('#841735',1,'M-9 47L0 39 6 36 M-20 46L-14 50 M5 48L0 51');
 hatch('#150C19',-16,38,-2,3,4,1,2.2);
 dot('#FFC681',16,39,1,3);dot('#F6BE83',5,18,3,1);
 if(f>.94){
  line('#B12542',1.1,'M-12 12Q1 16 14 15');dot('#E04954',10,15,3,1);
 }
}
function claw(f){
 const d='M-21 15Q-2 11 20 16L19 24 28 30 31 46Q30 59 18 64L5 67 -18 64 -28 52 -32 35 -27 26 -20 24Z';
 const well='M-16 19H16L15 25 23 31 26 44Q25 58 9 61L-13 58 -24 48 -25 35 -16 25Z';
 pedestal(-1,69,17);shell(d,well,22,61,0,26,f,2);
 oval('#120E18',0,15,22,4.5);
 line('#896078',1.6,'M-21 14Q0 7 21 15');
 fill('#473044','M-22 15Q0 21 22 14L21 20Q0 25 -21 20Z');
 line('#B28A74',1.5,'M-19 16Q3 21 21 15 M20 16V19');
 line('#4F3756',2.3,'M-28 29L-31 39 -25 55M-20 19L-19 23 -26 28');
 fill('#231425','M-27 30L-29 24 -33 27 -30 17 -23 22 -13 44 -21 44Z');
 line('#85576A',1.5,'M-32 25L-30 17 -25 23 -21 33 M-26 29L-19 39');
 fill('#5F3549','M18 21L21 26 31 32 33 46 26 59 25 52 29 40 26 32 18 27Z');
 line('#DCA077',1.7,'M19 23L27 30 30 38 M30 43Q31 53 23 58');
 line('#946374',1,'M23 31L26 36 26 44 M25 47L21 54');
 at(-1,13.5,.87,.765,()=>{
 function bone(d,l,p,c=settings.ivory,b='#82565D'){
  solid(b,d,2.75);
  fill(c,l);
  line(c===settings.ivory?'#FCE3B6':'#DDC496',1.3,p);
 }
 bone('M-6 61L-18 55 -27 37 -24 29 -16 33 -11 43 0 54Z','M-8 56L-16 53 -25 36 -22 31 -19 34 -15 44Z','M-23 35L-17 48 -13 52','#AF8C78');
 bone('M-26 34L-25 21 -20 14 -14 15 -12 19 -18 23 -20 34Z','M-25 30L-23 21 -18 16 -15 18 -20 23 -22 31Z','M-24 26L-22 21 -19 18','#AF8C78');
 bone('M-19 15Q-1 6 1 25L-6 19 -14 20Z','M-17 15Q-7 11 -2 20L-8 17 -14 18Z','M-14 15L-8 15 -5 17','#AC8A76');
 bone('M-5 61L-13 52 -18 32 -13 27 -8 30 -7 44 4 56Z','M-2 56L-10 50 -16 33 -12 30 -10 33 -9 45Z','M-13 31L-11 40 -8 48');
 bone('M-17 29L-14 17 -9 10 0 10 3 16 -6 20 -10 31Z','M-15 27L-13 18 -8 12 -2 12 -3 16 -8 19 -12 28Z','M-13 22L-10 15 -6 13');
 bone('M-4 11L2 7 10 11Q18 15 13 29L10 22 5 18 -2 17Z','M-2 12L2 9 10 13 13 20 8 16 0 15Z','M1 10L8 13 11 17');
 hatch('#865961',-14,26,3,-4,3,1,2);
 bone('M-1 60L-5 52 -5 39 -1 35 4 37 3 45 7 56Z','M0 57L-3 51 -3 40 0 37 2 40 1 45 4 56Z','M-2 42L-1 49 3 55');
 bone('M-5 36L-3 28 5 21 11 21 13 26 6 31 2 37Z','M-4 34L-2 28 7 23 10 25 3 30 0 36Z','M-2 31L4 25 7 24');
 bone('M10 22L18 25Q25 31 17 42L16 33 8 28Z','M11 23L17 26 20 31 18 36 16 30 10 27Z','M12 24L17 27 18 30');
 line('#A37C67',1,'M-3 46L1 42 M-13 39L-10 37 M-1 30L0 33');
 bone('M3 61L11 52 16 44 23 42 22 51 15 61 8 65Z','M6 61L15 51 18 46 21 46 18 53 12 60Z','M12 57L19 47');
 bone('M16 46L11 41 6 45Q6 32 16 36L22 42Z','M17 43L12 39 8 41 10 37 15 37 20 41Z','M9 39L13 37 17 39');
 });
 cut(well,()=>{
  const ly=61-f*39;
  if(f>0){
   rect('#7E002A32',-28,ly,54,44);
   line('#FF8860',1,'M-24 '+ly+'h7 M16 '+ly+'h10');
  }
  fill('#251330AA','M-26 24L-14 23 -19 34 -18 47 -8 58 -4 63 -18 60 -25 46Z');
  fill('#E6B5A82B','M18 28L26 30 22 47 18 50 20 38Z');
 });
 line('#AD7A65',1,'M-12 19Q4 23 17 18');line('#E7BB7F',1.4,'M10 20L19 17');
 line('#F0AE7B',1.4,'M22 31L24 34 24 39M25 42L24 46');
 line('#85546E',1.3,'M-25 32L-25 42 -22 47');
 solid('#211321','M-31 45L-21 53 -20 49 -13 56 -7 56 -10 51 -1 56 3 62 12 58 12 61 23 55 28 53 20 64 10 68 -11 67 -18 65 -23 60Z',2.6);
 fill('#593750','M-29 48L-17 59 -13 64 -23 59Z M-11 58L-3 60 0 65 -7 64Z M8 65L21 58 15 64Z');
 line('#94758A',1.4,'M-28 49L-20 56M-20 61L-14 64 M-11 53L-5 57');
 line('#AC7454',1.7,'M4 64L12 63 23 56 M13 65L19 62');
 hinge(-2,63,.86,true);
}
function ward(f){
 const d='M-29 16Q-23 11 0 11Q25 11 29 16L25 25 24 51 19 57 11 60 8 65H-8L-12 60 -20 57 -24 51 -25 25Z';
 const well='M-21 18H21L20 49 15 54 0 58 -15 54 -20 49Z';
 pedestal(0,69,22);
 solid(grad(-16,16,'#7D5661','#2B1A2E','#915036','#3B2531','#D28751'),'M-17 56H17L12 61 16 66 -16 66 -11 61Z',2.7);
 line('#351B23',1.8,'M-15 63H15');line('#D28B57',1.3,'M-3 61H13');
 shell(d,well,19,57,0,23,f);
 const shieldY=28-7*f;
 at(0,shieldY,1,1,()=>{
  solid(grad(-14,14,'#BA7A4B','#D59247','#F2B856','#FFE4A1','#8C4E34'),'M-15 3Q-7 4 0 -1Q6 4 15 3L14 15Q12 26 0 32Q-11 27 -14 15Z',2.6);
  solid(grad(-11,11,'#79647A','#A89293','#DDC2A0','#FFECC9'),'M-12 6L0 2 12 6 11 15Q8 23 0 28Q-10 20 -11 14Z',1.9,'#623D35');
  fill('#786579','M-10 7L0 3 -1 25 -7 19Z');
  fill('#AE9F9C','M-10 7L0 4 -1 9 -8 14Z');
  fill('#E7CCAB','M1 4L10 7 4 14 1 23Z');
  fill('#FFE6B9','M1 3L9 6 6 9 1 8Z');
  line('#FFEFCD',1.6,'M0 2L0 24 M2 2L12 5 11 12 M10 17L7 22');
  line('#6F4951',1,'M-13 8L-12 15 -8 21');
  hatch('#69566C',-7,15,3,-3,3,1,2);
  dot(pith,6,5,3,1);dot('#B3764F',-11,5,1.5);dot('#C18E51',10,5,1.5);
 });
 for(const side of [-1,1])at(0,0,side,1,()=>{
  fill('#483044','M20 22L27 20 25 50 21 58 9 61 16 55 20 50Z');
  line(side<0?'#95798B':'#FFC486',1.8,'M25 22L24 48 20 55 15 57');
  line('#BC8890',1,'M21 24V38 M21 42V48');
  solid('#633038','M19 46H26V53L21 57 13 59 18 54Z',1.8);
  line('#D69352',1.3,'M20 47V52L17 56 M25 47V52');
  hinge(22,51,.75,true);
 });
 oval(ink,0,15,30,6.8);oval('#724952',0,14.3,29,5.25);oval('#110B19',0,14.3,26.6,4.2);
 line('#C08C77',1,'M-20 12Q0 8 24 12');
 solid(grad(-30,30,'#65494A','#DA9659','#5A2D2C','#A8653D','#F2C483'),'M-30 14Q0 24 30 14L28 21Q0 29 -28 21Z',1.7);
 line('#563543',1.3,'M-27 19Q0 25 28 18');
 line('#FFE8AE',1.4,'M0 19Q23 18 29 15 M27 16L28 20');
 dot('#F6BB77',14,21,7,1);dot('#FCE3B8',24,29,1,8);
}
function relic(x,y,type,wet){
 at(x,y,1,1,()=>{
  if(type==='cross'){
   if(detail){
    fill(ink,'M0 -11L4 -8 3 -4 9 -4 11 -1 8 2 3 2 3 6 0 10 -3 6 -3 2 -8 2 -11 -1 -8 -4 -3 -4 -4 -8Z');
    for(const side of [-1,1])at(0,0,side,1,()=>{
     line('#7B5052',1,'M1 -5Q6 -7 6 -2 M1 5Q6 7 6 0');
     fill('#B9875C','M8 -4L7 -1 8 1 2 0 0 5 1 -2Z');
    });
    fill(settings.bone,'M0 -9L2 -7 1 -2 8 -3 7 0 1 0 2 6 0 8 -2 6 -1 0 -7 0 -8 -3 -1 -2 -2 -7Z');
    fill('#815641','M0 -4L2 -1 0 2 -2 -1Z');rect('#F8DEA8',0,-2,1,2);return;
   }
   fill('#5B4240','M-2 -8H2V-3H7V1H2V8H-2V1H-7V-3H-2Z');
   rect(settings.bone,-1,-7,2,14);rect('#E0C69F',-6,-2,12,2);
   rect('#876547',-1,-2,2,2);
  }else{
   fill(ink,'M-6 7L-5 -5 0 -9 5 -5 6 7Z');
   line('#74505F',1,'M-6 7L-5 -5 0 -9 5 -5 6 7Z');
   line(wet?'#FFBE64':'#5A3543',1.3,'M0 6V-5 M-3 -3L0 0 3 -3M-3 4L0 1 3 4');
   rect('#6F4138',-7,7,14,1);
  }
 })
}
const set=[crow,bells,fangs,abyss,claw,ward];
function little(x,y,id,f){
 const k=[.247,.252,.288,.512,.29,.31][id],h=id===3?20:9;
 at(x,y,1,1,()=>{
  const ky=[.28,.283,.28,.546,.286,.297][id];
  at(0,h-70*ky,k,ky,()=>set[id](f));
  if(id===0){
   line('#F8C981',1.2,'M3 -3L10 -7');dot(mix(settings.bead,'#E1FFF3',.56),0,-3,2,2);
   line('#95728A',1,'M-7 -4Q-5 -6 1 -5 M-8 -1L-7 3 -5 4');
   line('#C17D5B',1,'M-5 5L-3 6 0 4 M3 0L2 3');
   if(f>0)dot('#EE6049',-4,5-8*f,4,1);
   line('#8D675D',1,'M-9 -7L-7 -5 -6 -9');dot('#DE9654',-2,5,2,1);
  }else if(id===1){
   for(let k=-2;k<=2;k++){
    const x=4*k,y=6-1.7*Math.abs(k);
    dot('#46202B',x-1,y-1,2,2);dot('#BE6737',x-1,y-1,2,2);
    dot('#FDD274',x-1,y-1,1,1);dot('#A35A30',x-.55,y+2,1,1);
    if(Math.abs(k)<2)dot('#C87942',x-.55,y-3,1,2);
   }
   line('#BD795B',1,'M-7 0L0 1 6 0');line('#876076',1,'M-6 -7L-9 -1 M-4 -7Q-1 -6 4 -7');
   if(f>0)dot('#FF8E5D',-3,-6*f,6,1);
  }else if(id===2){
   for(const m of [-1,1])at(0,0,m,1,()=>{
    fill(mix(settings.ivory,'#FFDB96',.5),m===1?'M3 -5L6 -6Q6 -1 2 2L3 -3Z':'M3 -5L6 -6Q6 -3 3 0Z');
    line('#FFF1BA',1,'M4 -5L4 -3 3 -2');dot('#D89069',7,-7,2,1);
   });
   line('#C45750',.9,'M-7 8Q-10 6 -5 5 M4 8H1 M7 -2Q6 2 2 4');
   if(f>0)dot('#FF775C',-2,3-8*f,4,1);
  }else if(id===3){
   line('#995970',1,'M-9 -12L-6 -9 -4 -4 M-8 11L-5 14');
   line('#E9A365',1,'M7 2V7 M6 9L5 12 M2 -9L6 -10');
   if(f>0){
    fill('#B51E37','M-3 -4L4 -3 6 1 4 6 5 10 -4 10 0 5Z');
    line('#FF674B',1.15,'M1 -4L5 -4 M-3 8L2 7');
   }
   line('#A13245',1,'M-10 2L-7 8 -4 11 M-9 -6L-6 -3');
   line('#100914',1.8,'M-6 6L-1 6 3 3M-5 10L0 11 2 9');
   dot('#EEA559',-3,18,4,1);
  }else if(id===4){
   line('#35132A',1.6,'M-5 2L-3 5M-3 0L-2 -3 1 -5 M2 5L2 0 5 2');
   line('#EACA9E',1.2,'M-6 0L-5 -4 -3 -5 M-3 3L-4 -1 -2 -5 1 -5 2 -3 M0 2L1 -2 3 -3 4 -1');
   line('#AC754E',1,'M-5 -6L4 -7 M6 -3L8 1');
   line('#94616A',1,'M-9 2L-6 6M8 4L3 8');
   dot('#CC946E',-1,4,2,1);
  }else{
   line('#F9CE80',1,'M-7 -7Q0 -5 8 -7 M4 5H7');
   fill('#DCC7A8','M-3 -3L0 -4 3 -3 3 0 0 3 -3 0Z');line(pith,1,'M0 -4V1');
   dot('#876579',-2,-3,2,3);
  }
 });
}
function ready(x,y,h){
 for(const m of [-1,1])for(const n of [-1,1])at(x+m*(10+extra/2),y+n*h,-m,-n,()=>{
  line('#170B19',2.6,'M0 4V0H4');line('#FFAF50',1.24,'M0 4V0H4');
  dot('#FFE2A3',0,0,1.55,1.55);
 });
}
function warning(){
 for(const m of [-1,1])for(const n of [-1,1])at(-11+m*22,54+n*11,-m,-n,()=>{
  fill(n>0?'#D491FF':'#FF795F','M-1 7L-1 -1 6 -1 3 2 1 2Z');
  rect(n>0?'#F5B5F8':'#FFD99F',-1,-1,2,2);
 });
 line('#D83A45',1.1,'M-28 43H6 M-33 44V53 M11 44V53');
 line('#A25DCA',1.1,'M-28 65H6 M-33 64V54 M11 64V54');
 fill('#FF7059','M-24 42L-18 41 -11 34 -4 41 1 42 -6 42 -11 39 -17 42Z');
 line('#FFC087',1.2,'M-15 39L-11 35 -7 39');
 line('#BA80E4',2.3,'M-22 70Q-17 65 -11 70T0 70');
 line('#F2B7F8',1,'M-21 69Q-17 66 -13 69 M-9 71Q-4 74 -1 70');
}
const carbon='#08070A',quartz='#ECE9D9',ash='#86817B',graphite='#353239';
const clamp=x=>Math.max(0,Math.min(1,x));
function smooth(t){t=clamp(t);return t*t*(3-2*t)}
function soft(x,a,b){return smooth((x-a)/(b-a))}
function faded(p,cb){
 if(p<=0)return;
 scope(()=>{g.globalAlpha*=Math.min(1,p);cb()});
}
function hatchRun(x,y,u,v,n,mx,my,b,w=.54){
 for(let i=0;i<n;i++){
  let a=x+i*mx+rnd()*.8,c=y+i*my+rnd()*.6,k=.47+rnd()*.79;
  line(b,w*(.4+rnd()*.8),'M'+a+' '+c+'l'+(u*k)+' '+(v*k));
 }
}
function dragInk(col,x,y,u,v,w){
 const dx=u-x,dy=v-y,k=w/Math.max(1,Math.hypot(dx,dy));
 g.beginPath();g.moveTo(x,y);g.lineTo(x-dy*k,y+dx*k);g.lineTo(u,v);g.closePath();g.fillStyle=col;g.fill();
}
function ring(c,w,x,y,rx,ry,a=0,b=6.29){
 g.beginPath();g.ellipse(x,y,rx,ry,0,a,b);g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
function specks(x,y,rx,ry,n,b,a=.65){
 for(let j=0;j<n;j++){
  const t=6.283*rnd(),k=rnd()**.7;
  const u=x+Math.cos(t)*k*rx,v=y+Math.sin(t)*k*ry;
  const r=.2+rnd()**4*1.4;
  faded(rnd()*a,()=>rect(b,u,v,r,r*(.4+rnd())));
 }
}
function dryPrint(x,y,k,r,p){
 at(x,y,k,k,()=>{
  g.rotate(r);
  faded(p,()=>{
   for(let j=0;j<13;j++){
    const a=1.4+j*.96;
    for(let i=0;i<5;i++){
     const t=i*1.26+rnd()*.25;
     faded(.32+.6*rnd(),()=>ring(j%4===0?'#A0A3A0':'#D3CBBA',.45,Math.sin(j*.24)*1.5,-j*.1,a*.72,a*1.1,t,t+.68+.61*rnd()));
    }
   }
   line('#E3D9C1',.48,'M-7 11Q-3 14 1 8C4 1 6 0 3 -7 M-7 -4Q-10 7 -5 10 M2 13Q12 6 7 -5');
  });
 });
}
function handMark(){
 const angle=state.light*.1;
 const shimmer=.61+.39*Math.cos(angle*3+.26);
 const stain='M84 132Q69 128 64 113Q57 108 50 106L34 100 26 92 16 89Q7 88 6 84Q4 79 13 79L18 82 26 81 33 84 36 78 29 70 22 63 18 52Q13 46 16 42Q20 38 23 47L26 57 37 65 42 70 41 62 34 47 30 37Q28 29 32 28Q38 26 38 38L41 46 48 55 51 65 53 53 48 43 46 31Q46 23 51 24Q55 24 54 34L56 43 60 52 61 63 64 55 62 47 62 38Q65 31 68 38L69 52 69 60 73 57 74 48Q76 42 79 47L80 60 75 73 79 85 76 99 86 118Z';
 faded(settings.hand/100,()=>{
  glow(48,61,43,63,'#888579',.18+.11*shimmer);
  fill(gradient(38,23,51,116,'#08070A5C','#0C0A0D8C','#08070BA2','#09080A2A'),stain);
  line('#B3A89441',1.55,stain);
  faded(shimmer,()=>{
   cut(stain,()=>{
    fill(gradient(34,21,55,119,'#ADAC9BBF','#95897279','#4B423C8F','#1A151A2A'),stain);
    fill('#07060CAB','M18 50L25 48 25 54 19 54Z M30 40L36 39 40 45 34 42 31 43Z M46 34L51 36 57 33 53 39 50 40 46 39Z M62 47L66 48 71 45 69 51 63 50Z M21 81L22 88 32 89 33 83 27 85Z');
    fill('#090810AD','M36 70L48 75 57 69 70 74 67 86 69 97 66 104 61 105 60 96 57 89 48 85 42 77Z M31 91L40 85 51 89 59 97 47 92 43 99Z');
    line('#C5BBB875',1.2,'M39 78L47 80 55 86 M50 73L56 69 63 71 M56 93L61 103 M16 86L25 85 M35 50L39 55 M20 55L24 61 M53 50L54 58 M68 54L67 61');
    line('#7A6B61AF',1.3,'M31 90L41 90 53 97 56 105 M70 71L68 79 69 87 M33 73L37 70 44 73');
    for(let j=0;j<720;j++){
     const x=5+rnd()*79,y=23+rnd()*96;
     rect(rnd()>.7?'#D3CDBB4B':'#0706099A',x,y,.23+rnd()*1.3,.36+2.85*rnd());
    }
    hatchRun(34,94,4,7,13,2.8,-.4,'#0606099A',.56);
   });
   for(const [x,y,r,k] of [[12,84,-1,.53],[19.2,46,-.46,.5],[34,33,-.3,.49],[50,29,-.16,.51],[65,39,.1,.4],[77,50,.28,.35]]){
    dryPrint(x,y,k,r,.64);
    dragInk('#BAAFA46D',x-2,y+1,x+.8,y+11+rnd()*12,.68);
    dragInk('#665D5861',x,y+4,x+5,y+rnd()*18+22,1.26);
    specks(x,y,4,5,14,'#DCD6BE',.45);
   }
  });
  dragInk('#0D0D107A',47,95,47,120,1.6);
  line('#D4CDB950',.57,'M70 99L69 131 M41 90L43 109 M33 88L35 99 M59 101L60 118');
 });
}
const vessel='M-44 3C-45 9 -63 8 -76 16Q-85 22 -86.8 39C-87.7 69 -87.2 113 -86 141Q-86 165 -76 170Q-66 176 -6 176Q64 176 77 170Q86 165 86.7 141Q89 74 87 42Q86 21 74 15C60 8 46 10 44 3Z';
const inside='M-41 8Q-43 12 -64 17Q-79 21 -79 38L-78 143Q-76 164 -63 165Q2 172 59 165Q79 163 79 143L79 37Q79 21 62 16Q40 11 40 8Z';
function hash(a,b,s){
 let u=Math.imul(a,1597334677)^Math.imul(b,3812015801)^s;
 u=Math.imul(u^(u>>>16),2246822507);u=Math.imul(u^(u>>>13),3266489909);
 return ((u^(u>>>16))>>>0)/4294967296;
}
function noise(u,v,s){
 const i=Math.floor(u),j=Math.floor(v),x=smooth(u-i),y=smooth(v-j);
 return (1-y)*(hash(i,j,s)*(1-x)+hash(i+1,j,s)*x)+y*(hash(i,j+1,s)*(1-x)+hash(i+1,j+1,s)*x);
}
function tear(x,y,r){
 at(x,y,r,r,()=>{
  fill('#131113BD','M0 -3Q-.1 -1.6 -.86 -.36Q-1.35 1 .08 1.34Q1.82 1.08 .66 -.93Z');
  line('#AEA998BD',.38,'M-.85 .46Q-.28 1.41 .63 .73');
  dot('#E6DAC5',.17,-.96,.45,.76);
 });
}
function bloom(x,y,k,lean,inverse){
 at(x,y,k*lean,k,()=>{
  const bone=inverse?'#A29480':'#5A5053';
  for(let i=0;i<7;i++){
   let u=rnd()*5,v=rnd()*4,a=rnd()*2.9-.29;
   for(let j=0;j<3+Math.floor(rnd()*4);j++){
    const w=2.3+rnd()*3.2;
    a+=(rnd()-.5)*1.05;
    const h=Math.cos(a)*w,l=Math.sin(a)*w;
    dragInk('#09070AC9',u,v,u+h*1.29,v+l*1.31,Math.max(1.9-j*.33,.5));
    line(bone,.45,'M'+u+' '+v+'l'+h+' '+l);
    if(j<3&&rnd()>.35)dragInk('#09080B',u,v,u-l*1.2,v+h*1.2,1.2);
    u+=h;v+=l;
   }
  }
 });
}
function stains(foe){
 const strength=settings.grime/100;
 faded(strength,()=>{
  cut(vessel,()=>{
   for(const sign of [-1,1])at(0,0,sign,1,()=>{
    const right=sign>0;
    for(let i=0;i<28;i++){
     let x=71+13*rnd(),y=13+149*rnd();
     if(i<14){x=37+38*rnd();y=9+(x-37)*.13+rnd()*8}
     specks(x,y,2+6*rnd(),1.5+rnd()*5,12,i%3?'#0A090B':'#E5DCC7',i%3?.81:.62);
     if(i%4===0)ring('#C9BEAB69',.55,x,y,1.3+rnd(),2.1,1.13,4.86);
    }
    for(let j=0;j<36;j++){
     const x=j<21?71+rnd()*14:43+30*rnd(),y=j<21?23+rnd()*119:12+rnd()*9;
     const len=j<21?3+rnd()*21:3+rnd()*10;
     line(j%2===0?'#09070A99':'#F2ECC945',.25+rnd()*.65,'M'+x+' '+y+'l'+(-1.2+rnd()*3)+' '+len);
     if(j%4===0)tear(x,y+len,.58+rnd()*1.13);
    }
    for(let i=0;i<100;i++){
     const x=rnd()*76,y=165+(1-Math.sqrt(x/76))*7+rnd()*4.2;
     dot(i%4?'#060608B8':'#C5AD89AA',x,y,.28+rnd()*1.23,.5+rnd());
    }
    const sc=sign>0?'#EDDDB76B':'#8C899070';
    line(sc,.76,'M80 140Q83 117 80 105 M73 153L77 132 M28 169L42 167 49 167 M73 36Q77 66 74 78');
    line('#151011A8',.82,'M75 118L79 99 76 107 M82 35L79 43 75 60 M47 162L63 160Q72 158 73 149');
    hatchRun(72,102,-1.35,10,6,1.75,-2.6,sc,.68);
    if(foe===right)bloom(81,126,.79,-1,true);
    else bloom(77,39,.63,-1,false);
   });
   if(!foe){
    dryPrint(61,34,1.21,-.57,.32);
    dryPrint(76,59,.92,-.2,.26);
    dryPrint(-77,121,.8,-.13,.26);
    tear(49,44,1.34);tear(54,51,.64);
    line('#DED5BD31',1.23,'M59 32Q65 44 67 61L66 78 M53 37L56 46 57 58');
    line('#131117CC',1.15,'M66 6L58 14 57 20 53 19 49 26 50 21 47 18 53 14 M55 12L59 14 67 13 70 17 71 22 80 26 M73 28L77 33');
    hatchRun(67,9,-4,6,7,1.6,1.3,'#0A080BC8',1.16);
    bloom(-36,13,.57,-1,true);
   }else{
    dryPrint(-74,90,.99,-.23,.33);
    line('#DCDFD12B',.7,'M18 33L24 53 M35 18L38 34 40 36 M63 29Q61 30 62 45');
    bloom(-59,15,.68,-1,true);
    bloom(67,20,.78,1,false);
   }
  });
 });
}
function fracture(foe){
 at(0,0,foe?-1:1,1,()=>{
  faded(settings.grime/100,()=>{
   fill('#120E1488','M-84 64L-80 53 -77 63 -68 49 -74 67 -76 91 -81 78Z');
   line('#D1CBB4A1',.59,'M-82 83L-81 66 -76 62 -73 55 -65 50 M-76 62L-71 63 -58 53 M-69 61L-67 56 -63 55');
   line('#B4A7928E',.75,'M-78 66L-74 71 -69 71 -72 77 M-80 77L-77 93 -75 97');
   line('#161216',.94,'M-80 57L-75 63 -73 60M-80 67L-77 63 -75 72');
   for(let i=0;i<13;i++)specks(-77+rnd()*7,53+rnd()*29,2.9,4.2,6,'#C2B899',.6);
   for(const [x,y,w] of [[-73,78,1.2],[-69,87,.55],[-80,85,.8],[-81,90,1.2],[-75,72,.66]])tear(x,y,w);
  });
 });
}
function accretion(foe){
 const side=foe?-1:1, t=side*state.light/10;
 cut(vessel,()=>{
  faded(settings.grime/100,()=>{
   for(let d of [-1,1])at(0,0,d,1,()=>{
    const strong=foe?d===-1:d===1;
    let a=strong?1:.52;
    faded(a,()=>{
     for(let k=0;k<21;k++){
      const xx=25+47*rnd(),yy=9+Math.pow(xx/70,1.9)*8+rnd()*7;
      const h=rnd()**3*(.55*xx)+1.2,w=.42+rnd()*1.73;
      dragInk('#110E0FB5',xx,yy,xx+2.1,yy+h,w);
      line('#ADA08B50',.46,'M'+(xx+w)+' '+yy+'l1 '+(h*.85));
      if(h>10)tear(xx+1.4,yy+h,.57+rnd()*.76);
     }
     for(let j=0;j<86;j++){
      const x=64+17*rnd(),y=23+rnd()*128;
      const w=rnd()**3*1.2+.26;
      rect(j%3?'#F6E9CE80':'#0B0808CD',x,y,w,rnd()*1.7+.25);
      if(j%9===0)ring('#E8D7BE86',.43,x-1.1,y,.8,w*2,0,5);
     }
     for(let n=0;n<9;n++){
      const h=43+rnd()*78,z=66+rnd()*14;
      dragInk('#B7A98C66',z,h,z+1.32,h+1+rnd()*13,.49);
     }
     line('#E8D2B979',.52,'M72 80L70 93 71 94 69 100 M76 54L73 71 M75 128L73 137 73 141 M74 158L68 162 61 165');
     line('#836D59AA',.64,'M68 161L53 165 36 165 20 168');
     hatchRun(64,156,-6.4,5.6,9,1,-1.1,'#AB948257',.54);
    });
   });
   at(0,0,foe?-1:1,1,()=>{
    for(let j=0;j<7;j++){
     const a=61+rnd()*8,b=25+rnd()*7;
     const ln=13+rnd()*35;
     line('#120D1168',1.5,'M'+a+' '+b+'q4 7 1 '+ln);
     line('#E8E2CF69',.45,'M'+(a+.9)+' '+b+'q3 7 1 '+ln);
     if(j%2===0)tear(a+1,b+ln,1.04);
    }
    for(const [x,y,k] of [[57,46,.62],[61,50,.9],[52,41,.75],[54,43,.7],[61,63,1.29],[-68,73,1.1],[-71,76,.7],[-70,81,1.45],[-67,72,.5]])tear(x,y,k);
    specks(64,42,9,20,69,'#D3CDB5',.46);
    line('#E9DCC023',1.2,'M60 27Q43 26 43 44L48 60M68 58Q67 81 47 91');
    line('#CFCCA94D',.44,'M51 30Q42 36 45 49 M63 50Q68 65 54 72 M51 53L49 63');
   });
  });
  const dx=state.light*side*1.5;
  faded(.75*settings.silver/100,()=>{
   at(dx,0,1,1,()=>{
    fill('#EFE8CB28','M40 15Q61 17 67 32L61 30 60 47 58 45 55 27 44 22Z');
    line('#E1DAC477',.73,'M30 14Q60 16 63 31 M61 29L64 56 M64 60L63 71');
    line('#E4DABF5C',.5,'M57 33Q62 51 58 85 M57 120L56 141');
    fill('#DACBA331','M45 17L50 19Q60 29 59 46L56 29Z');
   });
   line('#BEB4AA',.62,'M-25 166Q-10 169 2 168M46 164Q66 163 69 160 M-71 149Q-69 159 -61 159');
   ring('#D7C5ACB5',1.02,2+dx,164,45,6,.61,1.32);
   ring('#FBEDCCA5',.45,-4,163,61,7,1.54,2.6);
  });
 });
}
function lingering(){
 const t=liftNow;
 at(427.525,232,1,1,()=>{
  if(t<3)line('#76523A',.53,'M1 2L6 2 M22 5L26 5');
  at(0,-t,1,1,()=>{
   line('#76544A',1,'M4 0L5 -7 9 -13 11 -20 17 -23 M22 2L23 -6 22 -13 19 -18 M27 -23L33 -27 42 -34M35 1L36 -5 39 -8');
   line('#BE9571',.66,'M5 -2L6 -7 M10 -15L11 -19 M17 -24L20 -25M22 0L23 -4 M23 -13L21 -16M27 -23L31 -27');
   fill('#513434','M4 2L5 -3 10 -5 9 -2 5 1 2 2Z M21 4L23 -1 26 -2 25 2 22 4Z M36 -4L40 -7 38 -1 33 2Z');
   line('#B69375',.75,'M3 2L6 -2 9 -4 M21 4L24 0 26 0 M35 1L37 -3');
   line('#493337',.8,'M12 -20L15 -20 15 -17 M17 -22L18 -19 M23 -9L26 -13 28 -12 M22 -5L25 -8 M33 -8L38 -11 39 -13 M29 -19L36 -21 37 -24');
   hatchRun(24,-19,2.7,-4,4,1,1,'#492E2C',.8);
   hatchRun(8,-11,2.7,-5,4,1,-2.4,'#6A4338',.7);
  });
 });
}
// Orthographic camera, X across the rack, Y down, Z toward the viewing pane.
const PI=Math.PI,TAU=2*PI,rad=PI/180,cos=Math.cos,sin=Math.sin,abs=Math.abs,pow=Math.pow;
const TX=112,TY=30;
let S=4,W=224*S,H=232*S,N=W*H;
const plate=(w,h)=>{const el=document.createElement('canvas');el.width=w;el.height=h;return el};
const tile=plate(W,H),tileG=tile.getContext('2d',{willReadFrequently:true});
const surfaces=[null,null,null,null,tileG.createImageData(W,H)];
let frame=surfaces[S],buf=frame.data;
const opaque=new Uint8ClampedArray(4*N),tag=new Uint8Array(N);
const floats=()=>new Float32Array(N);
const depth=floats(),near=floats(),far=floats(),normalX=floats(),normalY=floats();
const cache=new Map();
let A,B,C,D,half,enemy;
function project(x,y,z,u=0,v=0,l=1){
 const k=x*B+z*A;
 return [(TX+x*A-z*B)*S,(TY+y*C+k*D)*S,k*C-y*D,u,v,l];
}
function tex(name,w,h,res,cb){
 if(cache.has(name))return cache.get(name);
 const old=g,ss=seed,t=plate(w*res,h*res);
 seed=191;g=t.getContext('2d',{willReadFrequently:true});g.scale(res,res);g.lineJoin='round';
 cb();const d=g.getImageData(0,0,t.width,t.height).data;
 g=old;seed=ss;
 const r={w:t.width,h:t.height,d};cache.set(name,r);return r;
}
function tri(a,b,c,mat,kind){
 const ax=a[0],ay=a[1],bx=b[0]-ax,by=b[1]-ay,cx=c[0]-ax,cy=c[1]-ay,det=bx*cy-by*cx;
 if(Math.abs(det)<.00001)return;
 const x0=Math.max(0,Math.floor(Math.min(ax,b[0],c[0]))),x1=Math.min(W-1,Math.ceil(Math.max(ax,b[0],c[0])));
 const y0=Math.max(0,Math.floor(Math.min(ay,b[1],c[1]))),y1=Math.min(H-1,Math.ceil(Math.max(ay,b[1],c[1])));
 const du=cy/det,dv=-by/det,eu=-cx/det,ev=bx/det,db=b[2]-a[2],dc=c[2]-a[2];
 const tb=typeof mat==='object',rr=mat>>16,gg=mat>>8&255,bb=mat&255;
 for(let j=y0;j<=y1;j++){
  let s=(x0+.5-ax)*du+(j+.5-ay)*eu,t=(x0+.5-ax)*dv+(j+.5-ay)*ev;
  for(let i=x0,n=j*W+x0;i<=x1;i++,s+=du,t+=dv,n++){
   if(s<-.00004||t<-.00004||s+t>1.00004)continue;
   let z=a[2]+db*s+dc*t;
   const w=1-s-t;
   if(kind===9){offer(n,z,a[5]*w+b[5]*s+c[5]*t,2);continue}
   if(kind===0){
    if(z<far[n])far[n]=z;
    if(z>near[n]){
     near[n]=z;normalX[n]=a[3]*w+b[3]*s+c[3]*t;normalY[n]=a[4]*w+b[4]*s+c[4]*t;
    }
    continue;
   }
   if(z<depth[n]-.0001)continue;
   const q=n*4,k=a[5]*w+b[5]*s+c[5]*t;
   if(tb){
    const u=a[3]*w+b[3]*s+c[3]*t,v=a[4]*w+b[4]*s+c[4]*t;
    const x=Math.min(mat.w-1,Math.max(0,(u*mat.w)|0)),y=Math.min(mat.h-1,Math.max(0,(v*mat.h)|0));
    const p=(y*mat.w+x)*4,d=mat.d;
    if(d[p+3]<75)continue;
    opaque[q]=d[p]*k;opaque[q+1]=d[p+1]*k;opaque[q+2]=d[p+2]*k;
   }else{
    opaque[q]=rr*k;opaque[q+1]=gg*k;opaque[q+2]=bb*k;
   }
   opaque[q+3]=255;tag[n]=kind;depth[n]=z;
  }
 }
}
function quad(a,b,c,d,m,h){tri(a,b,c,m,h);tri(a,c,d,m,h)}
function link(r,s,m,h){
 for(let i=1;i<r.length;i++)quad(r[i-1],r[i],s[i],s[i-1],m,h);
}
function surface(n,m,point,paint,kind){
 let last;
 for(let j=0;j<=m;j++){
  const row=[];
  for(let i=0;i<=n;i++)row.push(point(i/n,j/m));
  if(j)link(last,row,paint,kind);
  last=row;
 }
}
function billboard(x,y,z,w,h,texture,kind,light=1){
 surface(1,1,(u,v)=>project(x+w*u,y+h*v,z,u,v,light),texture,kind);
}
function prism(x,y,z,w,h,d,m,kind=3){
 const p=(i,j,k,l)=>project(x+i*w,y+j*h,z+k*d,0,0,l);
 const side=(ix,l)=>quad(p(ix,0,0,l),p(ix,0,1,l),p(ix,1,1,l),p(ix,1,0,l),m,kind);
 side(0,.4);side(1,.57);
 quad(p(0,0,1,.94),p(1,0,1,1),p(1,1,1,.74),p(0,1,1,.71),m,kind);
 quad(p(0,0,0,1.05),p(0,0,1,1.38),p(1,0,1,1.84),p(1,0,0,1.1),m,kind);
}
function unitVector(x,y,z){const f=1/(Math.hypot(x,y,z)||1);return [x*f,y*f,z*f]}
const cross3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function cable(nodes,r,m,kind=6,n=8){
 let last,axe;
 for(let i=0;i<nodes.length;i++){
  const a=nodes[Math.max(0,i-1)],b=nodes[Math.min(nodes.length-1,i+1)],q=nodes[i];
  const f=unitVector(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
  const up=axe|| (abs(f[2])>.81?[1,0,0]:[0,0,1]);
  const side=unitVector(...cross3(f,up));axe=unitVector(...cross3(side,f));
  const ring=[],width=q[3]??r;
  for(let j=0;j<=n;j++){
   const t=TAU*j/n,x=cos(t),y=sin(t);
   const nx=x*axe[0]+y*side[0],ny=x*axe[1]+y*side[1],nz=x*axe[2]+y*side[2];
   let hl=-ny*.7+(nx*B+nz*A)*.51+(nx*A-nz*B)*.51;
   let k=kind===5?.63+clamp(hl)*.55:kind===6?.15+.54*clamp(hl)+pow(clamp(hl),13)*1.11:.38+.83*clamp(hl);
   ring.push(project(q[0]+width*nx,q[1]+width*ny,q[2]+width*nz,0,0,k));
  }
  if(last)link(last,ring,m,kind);
  last=ring;
 }
}
function rivet3(x,y,z,r,m=0x9e9e9e,h=6){
 surface(10,6,(i,j)=>{
  const q=i*TAU,t=PI*j,dx=sin(t)*cos(q),dz=sin(t)*sin(q),dy=-cos(t);
  let l=clamp(dx*.38+dz*.55-dy*.72);
  return project(x+r*dx,y+dy*r,z+r*dz,0,0,.12+.57*l+1.5*pow(l,8));
 },m,h);
}
function hoops(x,z,rows,h=6,n=48){
 let last;
 for(let i=0;i<rows.length;i++){
  const [y,w,d,m,gl=1,offset=0]=rows[i],ring=[];
  for(let j=0;j<=n;j++){
   const p=j*TAU/n,c=cos(p),s=sin(p);
   const shine=clamp((s*A-c*B)*.49+(c*A+s*B)*.76);
   const k=gl*(.51+.35*shine+.46*pow(clamp(.08+shine),18)+.16*pow(clamp(-s),14));
   ring.push(project(x+offset+w*s,y,z+d*c,0,0,k));
  }
  if(last)link(last,ring,m,h);
  last=ring;
 }
}
function arch(points,n=10){
 const out=[];
 for(let i=0;i<=n;i++){
  const t=i/n,f=1-t;
  out.push(points[0].map((v,k)=>v*f*f*f+3*points[1][k]*t*f*f+3*points[2][k]*t*t*f+points[3][k]*t*t*t));
 }
 return out;
}
function hilite(x,center,spread){const a=abs(x-center)/spread;return a>=1?0:1-a*a*(3-2*a)}
// Rounded, lofted cross-sections connect the mouth to the heavy heel.
function shellMesh(){
 const profile=[[5,42,24,2],[8,46,26,2.15],[10,51,27.5,2.5],[12,60,30,3.2],[15,71,33.2,4],[18,77,35,4.9],[22,82,36.4,5.4],[26,85,37.5,5.95],[32,86.4,38.2,6.3],[43,87,38.85,6.5],[71,87.5,39.4,6.6],[114,87.5,39.5,6.6],[148,86.9,38.9,6.52],[158,86.4,38.2,6.3],[165,85.8,37.9,6.2],[170,84.3,37.3,6.1],[174,81.8,36.4,6],[176.5,78.5,35.1,5.9],[178,74,33,5.8],[178.5,70,31,5.8]];
 const n=108;
 const loops=profile.map(([y,w,d,e],j)=>{
  const row=[];
  for(let i=0;i<n;i++){
   const theta=TAU*i/n,si=sin(theta),co=cos(theta),a=pow(pow(abs(si),e)+pow(abs(co),e),-1/e);
   const wave=1+.00165*sin(i*1.2+y*.14)*sin(i*.7+y*.09);
   row.push([a*w*si*wave,y,a*co*wave*d*(1+(half/39-1)*soft(y,4,30))]);
  }
  return row;
 });
 const diff=(a,b)=>a.map((v,i)=>v-b[i]);
 let last;
 for(let j=0;j<loops.length;j++){
  const row=[];
  for(let i=0;i<n;i++){
   const dv=diff(loops[Math.min(j+1,loops.length-1)][i],loops[Math.max(j-1,0)][i]);
   const dh=diff(loops[j][(i+1)%n],loops[j][(i+n-1)%n]);
   const [x,y,z]=unitVector(...cross3(dh,dv));
   row.push(project(...loops[j][i],x*A-z*B,y*C+(x*B+z*A)*D));
  }
  row.push(row[0]);
  if(last)link(last,row,0,0);
  last=row;
 }
 const origin=project(0,178.5,0,0,C);
 for(let j=1;j<=n;j++)tri(last[j-1],last[j],origin,0,0);
}
function rear(){
 const l=-half+4;
 for(let n=0;n<N;n++){
  if(near[n]<-5000)continue;
  const q=n*4,x=(n%W+.5)/S-TX,y=((n/W|0)+.5)/S-TY;
  const z=far[n],v=y*C-z*D;
  const sh=v>=169?36:10;
  const hl=6*sin(.08*x-.03*y)+3*cos(.38*x+.011*y)+4*hash(x|0,y|0,15);
  let val=Math.max(3,sh+hl*.66);
  if(v>171&&v<174)val+=13;
  opaque[q]=opaque[q+1]=opaque[q+2]=val;opaque[q+3]=255;tag[n]=1;depth[n]=z-.5;
 }
}
function items(foe){
 return foe?
  [[-56,37,6,0],[0,150,7,0],[-56,121,1,0],[28,121,5,0],[-14,65,8,0]]:
  [[-56,37,6,0],[28,149,7,0],[56,149,4,0],[-56,121,0,0],[0,121,5,0],[-28,93,1,0],[28,93,2,0],[0,51,3,0]];
}
function backboard(pieces,foe){
 const z=-half+5;
 const texRack=tex('rack'+foe,150,150,3,()=>{
  rect(gradient(0,0,130,150,'#101010','#212121','#131313','#191919'),0,0,150,150);
  for(let j=0;j<470;j++){
   const x=rnd()*150,y=rnd()*150;
   rect(j%2?'#08080849':'#A5A5A516',x,y,.4,rnd()*8);
  }
  for(let i=0;i<=5;i++){
   const x=i*28+5;
   rect('#090909',3,x-1,144,1.7);rect('#424242',3,x+.6,144,.62);
   rect('#0808087E',x-.25,4,.8,142);
   rect('#55555561',x+.5,4,.66,142);
   for(let j=0;j<=5;j++){
    const y=j*28+5;
    rect('#111111',x-2,y-1,4,2);
    rect('#696969',x-1,y,2,.6);
    line('#0A0A0A',1,'M'+(x-2)+' '+y+'l2 -2 2 2');
    if(i<5&&j<5){
     rect('#090909',x+9,y+23,10,1.1);
     rect('#414141',x+9,y+24.25,10,.48);
    }
   }
  }
  for(const [x,y,id] of pieces){
   const a=x+73,b=y-18,h=id===3?31:15,w=id===8?32:17;
   glow(a-3,b+3,w*1.42,h*1.29,'#000000',.96);glow(a,b+3,w,h,'#040404',.98);
  }
  for(let j=0;j<52;j++){
   const x=rnd()*150,y=3+rnd()*145;
   hatchRun(x,y,-3,5,5,1.8,.28,'#05050570',.42);
  }
 });
 billboard(-75,18,z,150,150,texRack,2,foe?.9:.98);
 for(const i of [-1,1]){
  prism(i*74-1,28,z-1,2,134,3,0x373737,2);
  for(let j=0;j<5;j++){
   const y=37+j*28;
   prism(i*74-2.2,y-1,z,4.4,2,3,0x696969,2);
  }
 }
 prism(-72,166,z,144,2.6,half+18,0x1a1a1a,2);
 for(let i=0;i<5;i++)prism(-69+28*i,165.9,z,1.2,.3,half+17,0x333333,2);
}
function stand(x,bottom,w,id){
 const z=5-half,bronze=0x825338;
 const dx=Math.min(8,w*.36),y=bottom;
 prism(x-w*.44,y-6,z,w*.88,6.4,2.6,0x231922);
 prism(x-w*.43,y-5.9,z+.4,w*.86,.75,2.7,bronze);
 for(const u of [-1,1]){
  const a=x+u*dx;
  prism(a-1.25,y-.2,z+2,2.5,1.5,half+1,0x5a3933);
  prism(a-.65,y-.4,z+3,1.3,.32,half+.1,0x936243);
  cable([[a,y-5,z+1],[a,y-5,z+6],[a,y+.2,z+13]],.84,0x996143,3,5);
  cable([[a,y+.7,3],[a,y,7.5],[a,y-1,8.5],[a,y-3.1,8,.25]],.83,0xbb753f,3,6);
  rivet3(a,y-.2,z+4,1.2,0xc8975f,3);
 }
 prism(x-w*.47,y-1.2,-6,w*.94,1.2,12,0x382730);
 prism(x-w*.50,y-.25,5.9,w,1.1,1.1,0x8f5534);
}
function itemInk(id,f){
 return tex('item'+id+'/'+f,52,54,5,()=>{
  at(26,27,1.16,1.16,()=>{
   if(id===8)at(0,-8,1,1,()=>broadUrn(f));
   else if(id===6||id===7)relic(0,0,id===6?'cross':'stele',false);
   else little(0,0,id,f);
  });
 });
}
function sculpt(x,y,id,f){
 const art=itemInk(id,f),w=art.w,h=art.h,d=art.d;
 const e=id===8,flat=id===7||id===6;
 const bottom=y+(id===3?24:id===6?10:11.5),slot=e?35:id===3?17:14;
 stand(x,bottom,slot,id);
 const radius=[6.6,7.8,8.4,8.9,8.7,8.1,2.8,2.2,8.5][id];
 let rows=art.rows;
 if(!rows){
  rows=[];
  for(let j=0;j<h;j++){
   let a=w,b=-1;
   for(let i=0;i<w;i++){
    if(d[(j*w+i)*4+3]>82){a=Math.min(a,i);b=i}
   }
   if(b-a>=0)rows.push({a,b,j});
  }
  for(let i=0;i<rows.length;i++){
   let a=0,b=0,s=0;
   for(let k=-4;k<=4;k++){
    const r=rows[Math.min(rows.length-1,Math.max(0,i+k))],v=5-abs(k);a+=r.a*v;b+=r.b*v;s+=v;
   }
   const row=rows[i];
   row.left=Math.min(row.a,a/s)-1.25;row.right=Math.max(row.b,b/s)+1.25;
  }
  art.rows=rows;
 }
 let last,rev;
 const q=flat?3:20;
 const backs=[0x654051,0x743b29,0x69263a,0x57223b,0x674150,0x603847,0x886c48,0x392537,0x562239];
 const axis=id===3?19.7:9.4;
 const dist=(t,c,w)=>Math.max(0,1-abs(t-c)/w);
 for(let i=0;i<rows.length;i+=2){
  const {j,left,right}=rows[i],a=(left+right)*.5,b=(right-left)*.5,s=clamp((right-left)/(id===8?205:95));
  const v=j/h,yy=y+54*(v-.5),h1=(yy-y)/axis;
  const taper=id===3?1-.42*dist(h1,-.46,.38)-.14*dist(h1,.78,.19):id===1?1-.25*dist(h1,-.74,.65)-.27*dist(h1,.7,.74):1-.22*dist(h1,.8,.8);
  const length=flat?radius:radius*(.27+.73*Math.sqrt(s))*taper;
  const front=[],back=[];
  for(let k=0;k<=q;k++){
   const t=PI*(k/q-.5),dx=flat?2*k/q-1:sin(t);
   const u=(a+dx*b)/w,xx=x+52*(u-.5),zz=flat?length:length*pow(Math.max(0,cos(t)),.74);
   const side=dx*B+cos(t)*A;
   const key=(.75+.23*clamp(side+.12)+.21*clamp(dx+.18))* (enemy?.89:1);
   front.push(project(xx,yy,zz,u,v,key));
   const backlight=.28+.32*abs(dx)+.24*dist(zz/length,.42,.14)-.2*dist(zz/length,.92,.19);
   const ridge=1+1.06*dist(h1,-.63,.058)+.56*dist(h1,.74,.1)+.92*dist(h1,.86,.047)+.08*sin(.95*j);
   back.push(project(xx,yy,-zz,u,v,backlight*ridge));
  }
  if(last){
   link(last,front,art,4);link(rev,back,abs(h1+.67)<.034||abs(h1-.78)<.056?0xb27d50:backs[id],4);
   for(const k of [0,q])quad(last[k],front[k],back[k],rev[k],0x654239,4);
   if(!flat)for(const k of [0,q-1]){
    quad(front[k],front[k+1],last[k+1],last[k],0x3d2430,4);
   }
  }
  last=front;rev=back;
 }
 if(flat){
  if(id===6)rivet3(x,y,3.4,1.6,0xe7aa68,4);
  else prism(x-8,bottom-1,-4,16,1.4,8,0x542c28,4);
  return;
 }
 const lip=y+[-5.5,-7,-8.1,-16.1,-7.7,-8.45,0,0,-8.3][id];
 const rw=[6.8,7.45,10.35,10.1,7.7,10,0,0,22.6][id],rz=[5.5,6,7.8,7.4,6.4,7,0,0,7.45][id];
 const center=x+(id===0?-2:0);
 const hot=id===2?0xd68355:0xc78d5e;
 const footRadius=id===8?15.6:id===0?6.5:id===3?8:7;
 const baseX=x+(id===0?-1.6:0);
 hoops(baseX,0,[
  [bottom-2.8,footRadius-.9,5.4,0],[bottom-1.95,footRadius+.15,6.2,0x331827],
  [bottom-1.64,footRadius+.44,6.45,0x90613b],[bottom-.77,footRadius+.32,6.25,0x4d2a28],
  [bottom-.45,footRadius+.1,6.16,0x180e17]
 ],4,20);
 for(const sign of [-1,1]){
  const xh=center+sign*rw;
  const mul=(id===3||id===8)?1:.69;
  cable([[xh,lip+.4,.42,1.06],[xh+sign*mul,lip+1.87,-2,.88],[xh+sign*.64*mul,lip+4.8*mul,-3,.65],[xh-sign*2.5,lip+8.4*mul,-1,.18]],.73,0x9a5836,4,7);
  rivet3(xh,lip+1.06,-1.3,.97,0xf2bf74,4);
 }
 if(id===3){
  for(const m of [-1,1]){
   cable([[x+m*7.8,y+14,2,.22],[x+m*8.1,y+11,-3,1.11],[x+m*10.9,y+5,-4,1.06],[x+m*8.2,y-1,-6,.79],[x+m*6.5,y-6,-5,.07]],.8,0x231526,4);
   cable([[x+9*m,y+9,-3,.91],[x+11*m,y+3,-5,1.7],[x+12*m,y-.25,-7,.02]],.96,0x41172d,4);
   rivet3(x+9.35*m,y+7.3,-3.7,1.11,0xb46946,4);
  }
 }
 hoops(center,0,[
  [lip+1.8,rw-.8,rz-.8,0],
  [lip+.85,rw+.28,rz,0x321823],
  [lip-.24,rw+.3,rz+.34,hot],
  [lip-.8,rw,rz,0xffd592],
  [lip-.6,rw-1.25,rz-1,0x864331],
  [lip+.54,rw-1.4,rz-1.2,0x210e1b],
  [lip+.64,rw-1.6,rz-1.26,f>.8?0xff4b3b:0x482132],
  [lip+.66,.01,.01,f>.86?0xb90e2a:f>.1?0x670d24:0x140e18]
 ],4,28);
 if(id===1){
  for(let j=-2;j<=2;j++){
   const q=j*.58,r=x+8.95*sin(q),z=8.6*cos(q)+.75,t=y+1.55+1.4*cos(2*q);
   cable([[r,t-3,z],[r,t+.8,z+1]],.46,0xb37342,4,5);
   hoops(r,z+1,[[t,1.2,1,0],[t+1,1.6,1.4,0xce7636],[t+2.7,1.8,1.5,0x9d502b],[t+3.1,2.1,1.7,0xffc35c],[t+3.7,2,1.7,0x36161b]],4,10);
   rivet3(r,t+4,z+.8,.95,0xe08235,4);
  }
 }else if(id===2){
  for(let a of [-1,1])cable([[x+a*6,lip+.3,6,1.75],[x+a*5,lip+3,8,1.53],[x+a*3.6,lip+7,8.55,.14]],1,0xffdda0,4);
 }else if(id===3){
  const vine=[[x+6,y+19,6,.5],[x-4,y+14,9,2.2],[x-9,y+6,5,1.95],[x-6,y+1,7,2.1],[x+3,y-1,9.38,1.25],[x+6,y-6,6,.18]];
  cable(vine,1.3,0x270e20,4);
  cable([[x-6,y+2,8,1.78],[x-3,y-4,10,1.1],[x-5,y-9,9,.05]],.83,0x170919,4);
  cable([[x+7,y+10,5,2],[x+10,y+4,1,1.74],[x+12,y-3,-2,0]],1,0x39212c,4);
 }else if(id===5){
  const q=[[-5,-4],[0,-5],[5,-4],[5,2],[0,6],[-5,2],[-5,-4]];
  const band=q.map(([a,b])=>[x+a,y+b,8.9]);
  cable(band,.73,0xe7b773,4,6);
  for(let i=1;i<q.length;i++){
   const [r,t]=band[i-1],[u,v]=band[i];
   tri(project(r,t,8.94),project(u,v,8.94),project(x,y,10.5),i<3?0xffdead:i>4?0xa89191:0xdcb993,4);
  }
 }
}
// FILL
// Blackened iron tied across the shoulders, with the supports on the heel.
function neck(){
 hoops(0,0,[
  [10.5,43.8,24.4,0],[8.8,45,25.3,0x171717],[7,45.7,26.3,0x484848],[6.4,45.6,26.4,0xc8c8c8],[5,44.2,25.4,0x161616],
  [3.2,44.4,25,0x6a6a6a],[2.1,46.1,26.6,0x202020],[1.5,46.5,26.9,0x929292],
  [-1.2,46.7,27.1,0x464646],[-2,46.5,26.9,0xededed],[-2.65,45.9,26.5,0xc5c5c5],
  [-2.82,43.5,24.05,0x939393],[-2.3,41.3,22.1,0xdddddd],[-1.6,40,21,0x474747],[6.3,39.5,20.68,0x151515],
  [7.15,39.6,20.8,0x787878],[7.86,40,21,0x252525]
 ],6,80);
 for(let j=0;j<6;j++){
  const points=[];
  for(let i=0;i<6;i++){
   const q=(j*1.14+.04*i)+.15;
   points.push([46.78*sin(q),-.52+.12*i,27.16*cos(q)]);
  }
  cable(points,.34,0xf0f0f0,6,5);
 }
 for(let j=0;j<4;j++){
  const q=.4+.14*j;
  const on=(t,y,r)=>[r*sin(t),y,(r-18)*cos(t)];
  const pts=[on(q+.03,7.9,46.3),on(q,3.8,46.8),on(q-.04,-1.7,47.5),on(q-.025,-3.6,45.6),on(q-.052,-3.1,40.5),on(q-.05,2,39.5)];
  cable(pts,.84,0x979797,6,7);
  rivet3(...pts[0],1.25,0x989898);
 }
}
function ironwork(){
 const d=half/39;
 for(const i of [-1,1])for(const k of [-1,1]){
  const path=(p,m,r=2)=>cable(p.map(([x,y,z,w])=>[i*x,y,k*z*d,w]),r,m,6,7);
  path([[38,4,13,3],[43,5,15,4.6],[53,9,19,2.3],[63,12,25,3.05],[73,16,27,2.8],[80,21,29,3.25],[83,31,28,2.4],[84,45,28,.14]],0x787878);
  path([[45,6,13,4],[54,4,15,2.55],[58,-2,15,.1]],0x8e8e8e);
  path([[43,7,16,3.8],[50,10,20,2.6],[60,7.1,20,1.7],[62,1,21,.08]],0x6e6e6e);
  path([[53,9,17,2.9],[56,8,17,1.87],[57,2,18,.04]],0xa5a5a5);
  path([[69,15,27,2.53],[77,14,32,1.35],[82,17,32,.08]],0x979797);
  path([[77,19,28,3.75],[84,29,30,1.33],[86,50,24,.07]],0x949494);
  path([[43,6,15,3.45],[39,8.7,20,2],[36,16,26,.08]],0x737373);
  path([[55,9,21,2.1],[64,15,30,2.4],[63,26,37,.02]],0x737373);
  path([[77,18,28,3],[73,19,33,2.1],[78,33,38,.1]],0x787878);
  path([[78,19,27,2.45],[86,18,25,1.5],[91,27,25,.08]],0x989898);
  path([[66,12,25,2.84],[74,9,24,.02]],0x555555);
  for(let j=0;j<4;j++)path([[67+j*3,14+j*1.6,27,1.28],[69+j*2.9,16.5+j*1.6,32,.85],[68+j*2.85,19+j*1.5,35,.04]],0x888888);
  rivet3(43*i,5.5,15.4*k*d,4.55,0x393939);
  rivet3(43*i,5.7,19.3*k*d,2.9,0xababab);
  rivet3(77*i,18.8,29.4*k*d,2.65,0xa3a3a3);
  if(k===1&&i===-1||k===-1&&i===1){
   const ps=arch([[43,6,19],[50,24,32],[69,27,34],[77,19,30]]);
   for(let j=0;j<ps.length;j++){
    const arc=[];
    for(let n=0;n<=10;n++){
     const q=TAU*n/10;
     arc.push([ps[j][0]+cos(q)*2.56,ps[j][1]+sin(q)*(1.2-.65*(j%2))+cos(q)*(.96-.16*j),ps[j][2]+sin(q)*1.4*(j%2)]);
    }
    path(arc,0xaaaaaa,.55);
   }
  }
  path([[45,176,33,.08],[62,174,33,1.7],[71,170,33,3.3],[81,163,32,4.2],[84,152,29,2.15],[84,135,27,.1]],0x686868);
  path([[59,176,34,.15],[71,175,34,3.1],[83,166,31,3.9],[87,156,25,2.1],[89,142,20,.1]],0x878787);
  path([[74,169,33,3],[75,166,35,1.86],[73,161,36,.08]],0x606060);
  path([[82,162,28,3.75],[84,174,31,3.12],[92,178.5,33,.45]],0x707070);
  path([[84,159,31,2.25],[80,148,34,.7],[79,142,36,.1]],0x858585);
  path([[82,153,29,3.4],[89,154,30,.05]],0x888888);
  if(k>0){
   path([[82,165,32,1.55],[82,148,33,1.27],[86,143,31,.95],[86,133,30,.06]],0xcccccc);
   path([[82,152,32,1.75],[80,142,33,.27]],0x888888);
   path([[62,173,34,1],[75,172,35,1.84],[76,177,35,.07]],0x989898);
  }
  rivet3(81*i,164.4,31.9*k*d,3.9,0x3a3a3a);
  rivet3(81*i,164.4,34.2*k*d,2.2,0xcccccc);
 }
 for(let k of [-1,1]){
  const line3=(p,r,m)=>cable(p.map(([x,y,z,w])=>[x*k,y,z*d,w]),r,m,6,7);
  line3([[81,23,-29],[86,20,-18],[87,21,2],[86,23,18],[81,26,29]],2.4,0x777777);
  line3([[80,166,-31],[86,165,-18],[88,166,0],[86,165,22],[80,165,31]],2.8,0x5a5a5a);
  line3([[85,22,18,1.86],[90,38,16,2.15],[89,51,14,1.7],[87,68,10,.04]],2,0x777777);
  line3([[87,32,17,2.6],[90,33,24,1.6],[90,40,26,.06]],1,0x898989);
  line3([[86,165,-20,2.4],[90,141,-18,1.6],[89,120,-16,.05]],1,0x8a8a8a);
  line3([[87,143,-17,1.9],[92,132,-10,.1]],1,0x707070);
  line3([[87,24,0,3.3],[91,29,-2,2.7],[92,38,-2,1.5],[90,49,-5,.04]],1,0x8e8e8e);
  rivet3(90*k,27,0,3,0x9f9f9f);
  // A pair of linked loops cast a shadow on the narrow face.
  for(let j=0;j<2;j++){
   const loop=[];
   for(let n=0;n<=20;n++){
    const t=TAU*n/20;
    loop.push([(92.5+cos(t)*(j?1.1:2.7))*k,(j?42:32)+sin(t)*(j?7:4.5),cos(t)*(j?5.4:1.1)]);
   }
   cable(loop,j?1.16:1.05,0x969696);
  }
 }
}
function patinaMap(foe){
 return tex('film'+foe+'g'+settings.grime+'h'+settings.hand,188,184,3,()=>{
  g.translate(94,2);seed=foe?8833:355;
  stains(foe);fracture(foe);accretion(foe);
  if(foe)handMark();
  for(let j=0;j<165;j++){
   const x=(rnd()>.5?1:-1)*(60+26*rnd()),y=20+147*rnd();
   if(j%8===0)dryPrint(x,y,.23+rnd()*.18,rnd()-.5,.15);
   rect(j%4?'#AAAAAA44':'#06060680',x,y,.24+rnd()*.72,.33+rnd()*2.3);
  }
 });
}
function sideMap(){
 return tex('side',88,180,3,()=>{
  g.translate(44,0);seed=452;
  for(let k of [-1,1]){
   at(0,0,k,1,()=>{
    for(let j=0;j<90;j++){
     const x=20+rnd()*18,y=16+rnd()*158;
     rect(j%3?'#B4B4B446':'#151515D4',x,y,.2+rnd()*.56,1+rnd()*12);
     if(j%7===0)specks(x,y,2,6,13,'#DBDBDB',.53);
    }
   });
  }
  for(let j=0;j<=20;j++){
   const y=27+6.87*j;
   rect('#05050595',-23,y-1,j%4?4:10,1.35);
   rect('#E4E4E494',-23,y,j%4?4:10,j%4?.41:.78);
   if(j%4===0)ring('#C3C3C39F',.5,-9,y,1.4,1.4);
  }
  dryPrint(10,91,1.46,.5,.22);dryPrint(21,70,1.1,.2,.26);
  for(let j=0;j<17;j++){
   const x=rnd()*60-30,y=18+rnd()*17;
   dragInk('#0C0C09C0',x,y,x+3*rnd(),y+18*rnd(),.95);
  }
  line('#BDBDBD80',.7,'M-31 134L-14 143 -9 157 M-20 141L-20 152 -15 157 M-14 143L1 136 9 138');
  line('#04040490',1.15,'M-34 133L-15 142 -10 157');
  for(let j=0;j<8;j++)tear(11+rnd()*17,38+12*j,.41+rnd());
 });
}
function glassPass(){
 const film=patinaMap(enemy),side=sideMap(),strength=settings.silver/100;
 const dark=enemy?.935:1;
 buf.fill(0);
 for(let n=0;n<N;n++){
  const k=tag[n],q=n*4,vis=near[n];
  if(!k&&vis<-9000)continue;
  const x=(n%W+.5)/S-TX,y=((n/W|0)+.5)/S-TY;
  let r=opaque[q],h=opaque[q+1],b=opaque[q+2];
  const raw=hash(Math.floor(2*x),Math.floor(2*y),743),grain=raw-.5;
  const linecut=((x+y*.686+grain*.86+3e3)%2.73<.65?-.68:.16);
  const scratch=grain*17+linecut*12;
  const hidden=state.bare||vis<=-9000||depth[n]>vis-.04||k===4||k===5;
  if(!hidden){
   const nx=normalX[n],ny=normalY[n],nz=Math.sqrt(Math.max(0,1-nx*nx-ny*ny));
   const v=y*D+vis*C,xx=x*A+v*B,yy=y*C-vis*D,zz=-x*B+v*A;
   const sideplane=Math.abs(xx)>(66+19*abs(zz)/half)&&yy>17;
   const flank=soft(abs(xx),69,85)*soft(abs(zz)/half,1.02,.78);
   const band=zz/half;
   const face=1-flank;
   const texel=sideplane?side:film;
   const tx=sideplane?(zz*39/half+44)*3:(xx+94)*3,ty=(yy+(sideplane?0:2))*3;
   const j=((ty|0)*texel.w+(tx|0))*4;
   const pix=texel.d;let opacity=(pix[j+3]||0)/255;
   const pigment=(pix[j]+pix[j+1]+pix[j+2])/3||0;
   const wob=noise(xx*.18+zz*.12,yy*.073,311)-.5;
   const rim=1-nz,top=hilite(yy,18,16),foot=soft(yy,161,176),angle=nx+.027*wob+.007*grain;
   const narrowX=xx+sin(yy*.043)*3;
   const fall=1-hilite(nz,0,.18);
   const dirt=.68+.33*wob+.085*grain+.05*linecut;
   const vertical=hilite(angle,.64,.082)+.67*hilite(angle,-.76,.059)+.86*hilite(angle,.31,.022);
   const sparkle=(hilite(angle,-.68,.026)+hilite(angle,.78,.044)+hilite(angle,.6,.024))*1.28;
   const slope=hilite(ny,-.32,.16)*(.38+.9*hilite(nx,.25,.5));
   const under=hilite(ny,.57,.13)+.65*hilite(ny,.7,.05);
   const upright=1-soft(abs(ny),.24,.65);
   const warp=band+.034*wob+.042*sin(yy*.029)+.006*grain;
   const rail=hilite(warp,.71,.043)+.63*hilite(warp,-.718,.034);
   const gleam=hilite(warp,.52+.075*B,.19)*(.23+.82*hilite(yy,59,71));
   const sideLight=flank*(.062+.8*rail+.25*gleam+
     .37*hilite(warp,-.77,.096)+.42*hilite(warp,.57,.018)*hilite(yy,50,47)+
     .51*hilite(warp,.03-.18*A,.056)*hilite(yy,28,20));
   const u=narrowX+12*B+.003*(yy-54)*(yy-54)+wob*3;
   const shade=face*(1.8*hilite(u,59,11)*hilite(yy,41,58)+.7*hilite(u,51,1.4)*hilite(yy,48,48)
    +.38*hilite(u,61.6,2.5)*hilite(yy,68,67)+.21*hilite(u,43,21)*hilite(yy,29,32));
   const cut=soft(abs(xx),70,85)*(1-.97*flank);
   const waviness=.1*sin(yy*.194+xx*.63)+.11*wob;
   const caustic=hilite(yy,168.5+1.6*wob,1.05)+hilite(yy,174,.41);
   let lit=(vertical*.70+sparkle*.87+.06)*upright*cut*(.75+waviness)+1.56*slope*top+
     .79*under*foot+.81*caustic+.35*shade+sideLight+.14*top;
   lit+=(.98*pow(rim,4.2)+.67*pow(rim,8))*(1-.86*flank);
   lit+=.94*hilite(angle,-.949,.023)*hilite(yy,67,56)*face+.52*hilite(angle,.9,.049)*hilite(yy,115,54)*face;
   const protect=k===3?.54:1;
   const spec=clamp((lit*dirt+.045*top+.025*rim)*strength*protect*dark);
   opacity*=protect;
   const distort=clamp((rim*.96+top*.35+foot*.25+.2*sideLight)*protect);
   if(distort>.025){
    const dis=(1.1+12.4*rim+4.1*foot+2*wob)*S;
    const id=n-Math.round(dis*nx)-Math.round(dis*ny)*W;
    if(id>=0&&id<N&&tag[id]){
     const a=4*id;
     const v=(opaque[a]*.4+opaque[a+1]*.47+opaque[a+2]*.13);
     const w=distort*.74;
     r+=w*(v-r);h+=w*(v-h);b+=w*(v-b);
    }
   }
   let dim=1-.68*distort;
   if(sideplane)dim*=1-.36*protect;
   const L=clamp(spec*.98),paper=(201+6*grain)*L;
   const m=(1-opacity)*(1-L)*dim,t=paper*(1-opacity)+pigment*opacity*.93;
   r=r*m+t;h=h*m+t;b=b*m+t;
   if(k===1||k===2){
    r=h=b=((r+h+b)/3);
    const edge=near[n-2]<-5000||near[n+2]<-5000||near[n-2*W]<-5000||near[n+2*W]<-5000;
    if(edge)r=h=b=(.47+.53*raw)*(.35*r+113*fall+42);
   }
  }
  if(k===4||k===5||k===3){
   const a=k===3?.57:(r>h*2.3?1.075:1.12);
   r=(r-4)*a+3;h=(h-4)*a+3;b=(b-4)*a+3;
   const d=depth[n];
   if(k===4&&(d-depth[n+S]>5||d-depth[n-S*W]>5)){
    r*=.77;h*=.77;b*=.8;
   }
  }else{
   let p=(r+h+b)/3;
   if(k===2)p+=3;
   if(k===1&&vis-depth[n]>8)p+=1;
   p=p<19?.62*p:p<60?(p-19)*1.08+11:Math.min(251,55+(p-60)*1.48);
   if(k===6){
    const ed=depth[n]-Math.min(depth[n-S],depth[n+S],depth[n-W*S],depth[n+W*S]);
    p*=ed>5.6?.43:1.02;
    if(p<61)p*=.62;
    if(p>94)p=1.06*p;
    p=Math.round(p/16)*16;
   }
   r=h=b=p;
  }
  const amount=Math.min(1,Math.max(r,h,b)*.036)*(k===5?.14:k===4?.47:1);
  const delta=scratch*amount;
  buf[q]=r+delta;buf[q+1]=h+delta;buf[q+2]=b+delta;buf[q+3]=255;
 }
 
 tileG.putImageData(frame,0,0);
}
 
const slabs=new Map();
// Only material changes are cached. The original bottle and brackets keep their true camera depths.
const splitA=.63,splitB=4.34,splitR=1.93;
const lipOffsets=[-5.5,-7,-8.1,-16.1,-7.7,-8.45,0,0,-8.3];
const mouthW=[6.8,7.45,10.35,10.1,7.7,10,0,0,22.6];
const mouthD=[5.5,6,7.8,7.4,6.4,7,0,0,7.45];
function basin(x,y,id,side,opening,full,fraction=1){
 return {x,y,id,side,opening,full,fraction,lip:y+lipOffsets[id],rx:mouthW[id],rz:mouthD[id],film:[],low:1e3,high:-1e3};
}
function bowls(foe){
 if(foe)return [
  basin(-14,65,8,-1,-1.75,splitR),
  basin(-56,121,1,-1,splitR+.93,9.6,.81),basin(28,121,5,-1,splitR+.99,9.6,.81)
 ];
 return [basin(0,51,3,1,-2.18,splitA),
  basin(-28,93,1,1,splitA+.97,splitB),basin(28,93,2,1,splitA+1.09,splitB),
  basin(-58,121,0,1,splitB+.96,9.6,.415),basin(0,121,5,1,splitB+1,9.6,.83),basin(56,149,4,1,splitB+1.21,9.6,.41)];
}
function model(foe){
 const key=[state.yaw,settings.pitch,foe].join('/');
 if(slabs.has(key))return slabs.get(key);
 enemy=foe;
 near.fill(-10000);far.fill(10000);depth.fill(-10000);
 tag.fill(0);opaque.fill(0);seed=3726;
 shellMesh();rear();
 const pieces=items(foe),cups=bowls(foe);
 backboard(pieces,foe);
 pieces.forEach(item=>sculpt(...item));
 wetMetal(foe);
 neck();ironwork();glassPass();
 const base=buf.slice(),z=depth.slice(),dry=opaque.slice(),dryKind=tag.slice();
 depth.fill(-10000);tag.fill(0);opaque.fill(0);
 for(const [x,y,id] of pieces)if(id!==6&&id!==7)sculpt(x,y,id,1);
 for(let n=0;n<N;n++){
  if(tag[n]!==4||dryKind[n]!==4||abs(z[n]-depth[n])>1.25)continue;
  const p=n*4;
  if(opaque[p]<dry[p]+17||opaque[p]<opaque[p+1]*1.34)continue;
  const a=(n%W+.5)/S-TX,b=((n/W|0)+.5)/S-TY;
  const vx=a*A+B*(b*D+z[n]*C),vy=b*C-z[n]*D;
  for(const cup of cups){
   const xx=vx-cup.x;
   if(abs(xx)>cup.rx+1||vy<cup.lip+1||vy>cup.y+(cup.id===3?20:10.5))continue;
   cup.low=Math.min(cup.low,vy);cup.high=Math.max(cup.high,vy);
   cup.film.push([p,vy,xx,opaque[p],opaque[p+1],opaque[p+2]]);
   break;
  }
 }
 const result={base,z,cups,kind:dryKind};if(slabs.size>2)slabs.clear();
 slabs.set(key,result);return result;
}
function fillBowl(cup,t){
 const f=clamp((t-cup.opening)/(cup.full-cup.opening));
 const hit=hilite(t,cup.opening+.09,.164);
 const primed=state.spell>=0&&cup.side===1&&cup.id===current().id;
 const q=primed?1-.72*soft(clock,.84,1.11)*soft(clock,span(),1.24):f*cup.fraction,hot=pulse(t-cup.opening,cup.side);
 cup.q=q;
 if(q<=0)return;
 const brim=cup.high-q*(cup.high-cup.low+1);
 for(const [p,y,x,r,a,b] of cup.film){
  const h=y-brim+.38*sin(x*.7+t*12)*(.21+hot+hit)+.15*sin(x*1.56-t*8.4);
  if(h<-.15)continue;
  const stripe=hilite(h,.39,.66),shine=hilite(x,3.8+sin(t*4+y*.19),1.15);
  const lum=.84+.14*hot+.095*shine;
  buf[p]=r*lum+stripe*94+42*shine;
  buf[p+1]=a*lum+stripe*37+8*shine;
  buf[p+2]=b*lum+stripe*24+4*shine;
 }
}
// PLATES
// Use one physical grain size in both proofs. The unchanged glass & moving
// liquid are painted once before the two impressions are pulled.
const pitch=2,study=plate(1024,576);
const inkG=study.getContext('2d',{willReadFrequently:true});
const printColors=[
 '050407','0a070d','0e0a10','17111a','231921','34212a','452a30','63363a',
 '101013','18171b','222127','2d2b30','423e41','575353','716b68','89827a','ada598','ddd2b9',
 '130914','230c19','360e1d','511425','6b1928','892031','aa2c34','c8443b','e36341','fa9556',
 '251417','38201d','4a2a21','613829','84503a','ac7348','cd955e','e9b775','f9da98','ffedbc',
 '342029','543743','754c4d','9e695f','bd8978','d5a17d','c1ac90','e2cc9c',
 '0e1419','182029','242e34','34444b','495f62','66807b','8d9f8f','bcc7a5','e1e5bf'
].map(a=>rgb('#'+a));
const atlas=new Uint32Array(32768);
for(let i=0;i<32768;i++){
 const r=(i>>10)*8+4,h=(i>>5&31)*8+4,b=(i&31)*8+4;
 let best=1e8;
 for(const c of printColors){
  const error=(r-c[0])**2+1.2*(h-c[1])**2+.88*(b-c[2])**2;
  if(error<best){best=error;atlas[i]=(255<<24)|(c[2]<<16)|(c[1]<<8)|c[0]}
 }
}
function impression(){
 const a=inkG.getImageData(0,0,1024,576),src=a.data,dst=new Uint32Array(src.buffer);
 for(let j=0,n=0;j<576;j++)for(let i=0;i<1024;i++,n++){
  const k=n*4,r=src[k],h=src[k+1],b=src[k+2];
  let key=((i+j*2)%5===0?-2:0)+((Math.imul(i^j,17061)>>3)&3)-1;
  const l=Math.max(r,h,b);
  if(l<16)key=0;
  const gain=l>159?.913:l>66?.942:.97;
  const u=Math.max(0,Math.min(31,(r*gain+key)>>3)),v=Math.max(0,Math.min(31,(h*gain+key)>>3)),w=Math.max(0,Math.min(31,(b*gain+key)>>3));
  dst[n]=atlas[(u<<10)|(v<<5)|w];
 }
 inkG.putImageData(a,0,0);
}
function setup(p){
 g=p;g.setTransform(pitch,0,0,pitch,0,0);g.lineJoin='miter';g.miterLimit=2;g.lineCap='butt';
}
function present(x,y,w,h,X,Y,W,H){
 ctx.imageSmoothingEnabled=false;
 w=Math.round(w*pitch/1.5);h=Math.round(h*pitch/1.5);
 ctx.drawImage(study,Math.round(x*pitch-w/2),Math.round(y*pitch-h/2),w,h,X,Y,W,H);
}
// The rear stamp is mixed into the jar surface before the moving liquid is painted.
// The two sides of a spell are drawn on either side of the opaque heart.
function draw(t=clock){
 geometry();backdrop();
 const life=6.31+t,time=Math.round(t*24)/24,i=state.spell;
 const h=state.view===0?456:576;
 if(canvas.height!==h)canvas.height=h;
 setup(inkG);
 g.drawImage(setplate,0,0,WIDTH,HEIGHT);
 waitingHand(0);handOnTable(0);
 vesselPass(left,life);vesselPass(right,life);
 physicalCup(time);
 for(const l of [left,right]){
  const cutThrough=i===0&&l.d<0,shield=i===1&&l.d>0;
  const around=(front)=>at(l.x,35.2,1,1,()=>{
   if(cutThrough)flatThorn(time,front);
   if(shield)hexes(time,front);
  });
  around(false);
  reliquary.heart(l.x,l.d,time);
  around(true);
 }
 if(i===2)flatCreature(time);
 impression();
 ctx.fillStyle='#070509';ctx.fillRect(0,0,1024,h);
 if(state.view!==0){
  present(256,144,768,432,0,0,1024,576);
  return;
 }
 const [x,y]=cupPoint(i);
 present(x,y-1,102,114,0,0,408,456);
 if(i===2)present(273,205.7,209,156,412,0,612,456);
 else if(i===0)present(right.x-4.4,42.1,170,126,412,0,612,456);
 else present(left.x+7.2,38.1,153,114,412,0,612,456);
 for(const [x0,w] of [[0,408],[412,612]]){
  const u=ctx.createLinearGradient(x0,0,x0+w,0);
  for(const [k,a] of [[0,219],[.116,71],[.23,0],[.77,0],[.884,71],[1,219]])u.addColorStop(k,'rgba(5,4,8,'+a/255+')');
  ctx.fillStyle=u;ctx.fillRect(x0,0,w,h);
 }
 const v=ctx.createLinearGradient(0,0,0,h);
 for(const [k,a] of [[0,.86],[.14,.26],[.24,0],[.8,0],[.91,.37],[1,.81]])v.addColorStop(k,'rgba(5,4,8,'+a+')');
 ctx.fillStyle=v;ctx.fillRect(0,0,408,h);
}
function physicalCup(t){
 const i=state.spell,[x,y]=cupPoint(i);
 const write=soft(t,.06,.65),open=windowed(t,.085,.675,.729,.967);
 const p=write*soft(t,1.16,.778),live=i===2?windowed(t,.4,.78,4.33,4.77):0;
 if(state.view===1)for(let j=0;j<3;j++){
  if(hoverCup!==j&&!attune.brackets)continue;
  const [a,b]=cupPoint(j);
  faded(hoverCup===j?.78:.21,()=>ready(a,b,12));
 }
 at(x,y,1,1,()=>{
  if(p>0)nimbus(0,-5,12,9,['#A22230','#6A8A7D','#92352E'][i],hilite(t,.82,.13)*.21+.043*p);
  reliquary.cast(i,t,open,p,live);
 });
}
// The ink's starting points and skips are fixed to the strokes. A replay does
// not sprinkle new noise over the image. The marks work at 20–28 pixels high.
const reds=['#34101d','#9d2e30','#c96341','#edd098'];
const chalk=['#14212a','#456061','#98aa96','#d6d5ac'];
const soot=['#180e1b','#733A37','#bd7756','#ecc983'];
const vellum=['#221621','#715053','#b18670','#e0c79c'];
function brush(P,colors,k=1,progress=1,seed=7,outline=true){
 if(progress<=0||P.length<2)return;
 const N=P.length-1,count=N*Math.min(1,progress);
 for(let pass=outline?0:1;pass<3;pass++){
  for(let i=0;i<count;i++){
   const a=P[i],b=P[i+1],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||.1;
   const n=Math.max(1,Math.ceil(L*2.7));
   for(let j=0;j<=n*(count-i)&&j<=n;j++){
    const u=j/n,f=(i+u)/N,v=hash(i*n+j,seed,134),off=(v-.5)*.48;
    const x=a[0]+u*dx+dy/L*off,y=a[1]+u*dy-dx/L*off;
    const pressure=k*(.52+.43*sin(f*PI)+.15*v),w=pass===0?pressure+1.03:pass===1?pressure:.44*pressure;
    if(pass===2&&(v<.42||f<.06))continue;
    if(pass===1&&v<.062)continue;
    const col=pass===0?'#0a0710':pass===1?colors[v<.25?1:2]:colors[3];
    rect(col,x-w*.5,y-w*.5-(pass===2?.29:0),w,w);
   }
  }
 }
}
function eyeInk(x,y,w,h,look,c){
 if(h<.16)return;
 at(x,y,w,h,()=>{
  fill('#0B0810','M-1.29 -.2L-.4 -1.36 .48 -1.21 1.23 -.4 .67 .86 -.38 1.28Z');
  fill(c,'M-1 -.19L-.3 -1 .3 -.94 1 -.4 .3 .8 -.42 1Z');
  fill('#f9d898','M-.89 -.2L-.3 -.92 .27 -.86 -.4 .6Z');
  at(look,0,1,1,()=>fill('#120812','M0 -1.16L.2 -.2 -.07 1.1 -.25 -.13Z'));
 });
}
function rib(x,y,k,s,top,edge){
 at(x,y,k*s,s,()=>{
 fill(ink,'M0 0 Q5 -1 9 -6 Q14 -8 13 -3 L9 0 7 0 Q13 -1 16 3 Q11 1 0 0');
 line(top,.85,'M0 0 Q6 0 10 -5 Q14 -7 12 -4 L10 -3 M7 0 Q10 -1 14 2');
 fill(edge,'M16 1 Q15 -4 19 -5 L24 -4 Q19 -4 16 1 M7 1 Q4 4 1 1Z');
 })
}
function presence(){
 const lift=liftNow;
 at(415+.835*pad,232,1,1,()=>{
  oval('#08070B',35,1,28,4);
  oval('#0A060A',24,4,18,2);
  if(lift<3)line('#6F402D',.5,'M5 3L10 2 M21 5L25 5');
  at(0,-lift,1,1,()=>{
   fill('#09070D','M4 2Q1 -2 6 -9L11 -22 17 -26 25 -36 41 -50 77 -54V6L44 3 36 0 31 7 24 7 22 3 23 -12 20 -17 15 -14 12 0 9 3Z');
   fill('#24171F','M4 2Q1 -2 6 -8L10 -20 15 -23 24 -35 42 -47 35 -37 30 -35 23 -25 16 -21 13 -15 9 -10 7 -4Z');
   fill('#281A21','M21 2L23 -10 20 -17 24 -24 31 -28 36 -36 41 -38 37 -29 33 -23 29 -21 26 -12 29 -8 28 -5 24 2Z');
   fill('#3B2327','M4 1L4 -5 7 -8 12 -21 17 -22 14 -18 10 -12 8 -5Z M18 -25L23 -32 31 -38 27 -33 25 -30Z M23 -1L24 -10 22 -15 24 -19 26 -14Z');
   line('#5C3331',1.3,'M4 0L5 -5 8 -9 10 -15 M12 -20L15 -22 18 -23 M22 2L23 -6 M22 -14L24 -17');
   line('#895039',.85,'M5 -2L6 -6 M10 -16L12 -19 M23 -1L24 -3');
   fill('#583331','M4 2L5 -3 11 -5 10 -1 8 2Z M22 5L23 0 28 -2 28 1 26 4Z');
   fill('#382027','M6 0L7 -3 10 -4 9 -1Z M24 3L25 0 27 0 26 3Z');
   line('#8E583B',.85,'M4 1L7 1 9 0 M23 4L26 3');
   line('#412328',1,'M13 -17L16 -17 M16 -22L19 -20 M21 -17L24 -23 28 -25');
   fill('#211520','M35 3Q32 -1 36 -7L38 -17 34 -22 38 -25 45 -21 44 -12 40 -4 40 2Z');
   line('#3D2227',1.2,'M35 2L36 -5 40 -14 38 -19 M41 -20L44 -18 M14 -14L12 -8');
   line('#53312F',1,'M35 1L38 -1 M27 -6L29 -2 M15 -21L19 -20');
   fill('#42242A','M35 2L36 -1 39 -2 38 1Z M24 -22L31 -26 40 -28 33 -25Z');
   if(lift){
    rect('#4D2D2F',4,1,4,1);
    rect('#63352D',23,4,3,1);
   }
   fill(gradient(0,-50,0,-12,'#09070D','#0D0911F2','#09070C00'),'M2 -7L11 -22 17 -26 25 -36 41 -50 77 -54V-10H43L40 -20 24 -12 20 -17 15 -14 12 -8Z');
  });
 })
}
function hinge(x,y,k,side){
 at(x,y,k,k,()=>{
  fill(ink,'M-6 0L-2 -4 0 -6 2 -4 6 0 2 4 0 6 -2 4Z');
  line(side?'#AA6741':'#69404A',1.25,'M-4 0L0 -4 4 0 0 4Z');
  fill('#422627','M-3 0L0 -3 3 0 0 3Z');
  fill(side?'#EDB473':'#916354','M-1 -1L1 -2 2 0 0 2Z');
  rect('#201323',-1,0,1.4,2);
 })
}
// Pixel drawings on a 101 × 101 grid. The time of each point is stored with its ink.
// No orbiting texture. Both ends of the spell use the same drawing.
const sealSize=101,sealRadius=50;
const sealInks=[
 ['140910','37101e','71222b','b73530','ed6e49','f8bc75','ffde9a'],
 ['08141b','132b31','265359','437476','80b8ae','bedcba','f5efc8'],
 ['150c18','341a25','653130','a14534','d67d43','f1ab51','ffe9a3']
];
function engravedSeal(i){
 const N=sealSize,O=sealRadius,ink=new Uint8Array(N*N),atTime=new Float32Array(N*N);
 const pi=Math.PI,tau=2*pi,prongs=[3,6,5][i];
 const p=(a,r)=>[Math.sin(a)*r,-Math.cos(a)*r];
 const push=(x,y,c,start)=>{
  const a=Math.round(x*4/3)+O,b=Math.round(y*4/3)+O;
  if(a<0||a>=N||b<0||b>=N)return;
  const j=b*N+a;
  if(c>=ink[j]){
   ink[j]=c;
   atTime[j]=start;
  }
 };
 const mark=(a,b,c,start,end=start)=>{
  const n=Math.max(1,Math.round(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))*1.79));
  for(let j=0;j<=n;j++){
   const f=j/n,x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f;
   push(x,y,c,start+(end-start)*f);
  }
 };
 const path=(pts,c,start,end=start)=>{
  for(let j=1;j<pts.length;j++){
   mark(pts[j-1],pts[j],c,start+(end-start)*(j-1)/(pts.length-1),start+(end-start)*j/(pts.length-1));
  }
 };
 const arc=(r,from,to,c,start,end=start)=>{
  const n=Math.floor(Math.abs(to-from)*r*3.2)+3;
  for(let j=0;j<=n;j++){
   const f=j/n,a=from+(to-from)*f;
   const a0=p(a,r+.138*Math.sin(13*a+.2)+.128*Math.cos(9*a-.45));
   push(a0[0],a0[1],c,start+(end-start)*f);
  }
 };
 // A nearly unlit boundary, an outer line cut through by the studs, and a thinner inner return.
 for(let s of [-1,1]){
  arc(30.6,pi+s*.12,pi+s*(pi-.105),1,0,.48);
  arc(28,pi+s*.14,pi+s*(pi-.085),4,.036,.501);
  arc(i===1?22:23.74,pi+s*.12,pi+s*(pi-.14),i===1?2:3,.12,.56);
  arc(17,pi+s*.26,pi+s*(pi-.235),2,.42,.67);
 }
 const notch=(a,u,r)=>[Math.sin(a)*r+Math.cos(a)*u,-Math.cos(a)*r+Math.sin(a)*u];
 for(let j=0;j<prongs;j++){
  const a=tau*j/prongs,span=tau/prongs,b=a+span/2;
  const on=(.48+.202*Math.abs(Math.cos(a*.5)));
  const points=(t,arr)=>arr.map(([u,r])=>notch(t,u,r));
  arc(30.6,a+.174,b-.158,3,.46,.59);
  arc(30.6,b+.154,a+span-.18,3,.53,.62);
  arc(25,b-.119,b+.109,4,.42,.5);
  for(const s of [-1,1]){
   mark(notch(b,3.1*s,25),notch(b,3.3*s,27),3,.54);
   const n=i===0?8:i===1?3:4;
   for(let k=1;k<=n;k++){
    const d=b+s*(.123+k*(span/2-.245)/(n+1));
    if(k%3===1)mark(p(d,25.7),p(d,26.8),3,.45+.077*(k%3));
    if(k%3===2)push(...p(d,26.1),4,.48);
    if(k===n-1)arc(31.1,d-.053,d+.036,3,on);
   }
  }
  const tooth=(q,c)=>path(points(a,q),c,on,on+.123);
  if(i===0){
   // Three bone spurs. A reverse barb grows beside the main cut.
   path([p(a,26),p(a+span,26)],4,.34+.093*j,.71+.087*j);
   path([p(a,23),p(a+span,23)],2,.38,.68);
   arc(20,b-.73,b+.73,3,.41,.61);
   tooth([[-4,24],[0,35],[4,24],[0,20],[-4,24]],5);
   tooth([[-2,28],[0,31],[1,25],[0,23],[-2,28]],3);
   tooth([[0,32],[0,36]],6);
   for(const s of [-1,1]){
    tooth([[s*5,26],[s*7,31],[s*3,28]],4);
    path(points(b,[[s*4,22],[s*1.5,25],[s*1,31]]),4,.54,.86);
   }
   path(points(b,[[0,18],[0,22]]),5,.66);
  }else if(i===1){
   // Open, nested six-sided knots. No lettering inside the vessel silhouette.
   path([p(a,23.6),p(a+span,23.6)],4,.362+.052*j,.59+.043*j);
   arc(19.7,b-.185,b+.185,2,.38,.68);
   path([p(a,23.6),p(b,15.9),p(a+span,23.6)],3,.39,.691);
   tooth([[0,19],[-3.4,25.8],[0,33.4],[3.4,25.8],[0,19]],5);
   tooth([[-1,26],[0,28],[1,26],[0,24],[-1,26]],4);
   tooth([[0,33],[0,35]],6);
   mark(p(b,26),p(b,30),5,.59,.86);
   push(...p(b,32),5,.92);
  }else{
   // Five bent claws, each pulling one of the inner chords toward the centre.
   path([p(a,25),p(b,16.4),p(a+span,25)],4,.318+j*.054,.735+j*.045);
   path([p(a,22),p(b,14.8),p(a+span,22)],3,.31,.65);
   arc(20,b-.47,b+.46,3,.37,.684);
   tooth([[-4,24],[-4,28],[1,35],[4,26],[1,21],[-4,24]],4);
   tooth([[-2,24],[1,31],[1,27],[3,25]],5);
   tooth([[1,35],[3,36]],6);
   for(const s of [-1,1])path(points(b,[[s*6,26],[s*3,30],[0,31],[s*3,27],[s*2,24],[0,21]]),3,.68,.85);
   mark(p(b,24),p(b,29),5,.74,.836);
  }
  for(const s of [-1,1])push(...notch(a,s*6,30),4,on+.18);
 }
 // Dark keyline under each discrete pixel. It also keeps the line clear on scratched glass.
 const teeth=[];
 for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){
  const n=x+y*N;
  if(!ink[n])continue;
  const grain=(((x*617+y*1151)^(x*y*411))>>>2)%13;
  if(ink[n]>2&&grain===2)ink[n]--;
  if(ink[n]===4&&grain===6)ink[n]=5;
  teeth.push([x,y,n]);
 }
 return {ink,atTime,teeth};
}
// STAMPS
const drawings=[0,1,2].map(engravedSeal);
const copper=sealInks.map(r=>r.map(c=>rgb('#'+c)));
const emblem=plate(sealSize,sealSize),stampCtx=emblem.getContext('2d');
const imprint=stampCtx.createImageData(sealSize,sealSize);
function transfer(i,stroke,strength,heat){
 const {ink,atTime,teeth}=drawings[i],ramp=copper[i],N=sealSize,d=imprint.data;
 d.fill(0);
 const alpha=clamp(strength*Math.sqrt(attune.etch*.01));
 const inkAt=(n,c,f)=>{
  const base=4*n,R=ramp[c];
  d[base]=R[0];d[base+1]=R[1];d[base+2]=R[2];d[base+3]=Math.round(255*clamp(f));
 };
 const lift=attune.etch/100;
 for(const [x,y,n] of teeth){
  if(atTime[n]>stroke)continue;
  for(const j of [-1,1,-N,N]){
   if(d[4*(n+j)+3]===0)inkAt(n+j,0,alpha*.59);
  }
 }
 for(const [x,y,n] of teeth){
  if(atTime[n]>stroke)continue;
  const flash=stroke-atTime[n]<.086?1:0;
  const tonality=ink[n]+Math.min(1,flash+Math.floor(heat+.31))+(lift>1.22?1:0);
  inkAt(n,Math.min(6,tonality),alpha*(.948+.052*heat));
 }
 stampCtx.putImageData(imprint,0,0);
 return d;
}
function printBehindCup(model,t){
 const i=state.spell,release=[2.275,2.73,4.128][i];
 const live=windowed(t,.021,.228,release,release+.39);
 if(live<.011||attune.etch<=0)return;
 const [wx,wy]=cupPoint(i),rise=soft(t,.04,.711);
 const high=hilite(t,.709,.164),hit=hilite(t,[1.43,2.447,1.776][i],.135);
 const strength=live*(1-.098*soft(t,.93,1.53)+.114*hit-(i===2?.138*soft(t,2.3,3.05)-.16*activeClaws(t).tap:0));
 const ink=transfer(i,1.21*rise,strength,high+.68*hit);
 const N=sealSize,ox=wx-left.x,oy=wy-left.y-.78;
 const x0=Math.max(0,Math.round((TX+ox-26.6)*S)),x1=Math.min(W,x0+Math.ceil(53.2*S));
 const y0=Math.max(0,Math.round((TY+oy-26.6)*S)),y1=Math.min(H,y0+Math.ceil(53.2*S));
 const color=copper[i][3];
 // Snap at the resolution of the final ink, then mask each subpixel at jar resolution.
 const oxPixel=Math.floor((TX+ox)*pitch),oyPixel=Math.floor((TY+oy)*pitch);
 for(let y=y0;y<y1;y++){
  
  for(let x=x0;x<x1;x++){
   const n=x+y*W;
   // Only the exposed rear wall and rack can take an impression.
   if(model.kind[n]!==1&&model.kind[n]!==2)continue;
   
   const u=Math.floor((x+.5)*pitch/S)-oxPixel,v=Math.floor((y+.5)*pitch/S)-oyPixel;
   const a=u+sealRadius,b=v+sealRadius,r2=(u*u+v*v)*.5625;
   if(a<0||b<0||a>=N||b>=N||r2>1370)continue;
   const q=(a+b*N)*4,k=n*4;
   const op=ink[q+3]/255,halo=high*.136+hit*.076+.09;
   const wash=soft(r2,1360,650)*halo*strength*rise*attune.light*.01;
   // Keep shallow reflections. No compositing over the vessel or the feed above it.
   const shade=1-.38*soft(r2,1310,740)*strength*rise;
   for(let c=0;c<3;c++){
    const orig=buf[k+c],lit=orig*shade+color[c]*wash;
    buf[k+c]=lit*(1-op)+(ink[q+c]+orig*.127)*op;
   }
  }
 }
}
function stampOnPlane(i,x,y,w,h,tilt,amount,alpha,accent=0){
 if(amount<.002||alpha<.004||attune.etch<=0)return;
 transfer(i,1.21*amount,alpha,accent);
 turn(x,y,tilt,()=>{
  g.imageSmoothingEnabled=true;
  g.drawImage(emblem,-w,-h,2*w,2*h);
 });
}
function incision(x,y,a,t,p){
 if(p<.01)return;
 const rise=soft(t,.909,1.306),high=hilite(t,1.333,.09);
 const expansion=.86+.14*rise;
 turn(x,y,a,()=>{
  nimbus(0,0,13,19,'#7D1725',(.19+.23*high)*p);
  oval('#0D070E',0,0,5.1*rise,12.9*rise);
  stampOnPlane(0,0,0,11.73*expansion,19.9*expansion,.008,rise,p,high);
  faded(p,()=>{
   brush([[-.8,-11],[.31,-7],[-.4,-1],[.42,3],[-.51,11]],reds,1.04,rise,28);
   if(t>1.14)brush([[-2,-6.2],[-3,2],[-2,6.5]],reds,.69,rise,40);
  });
 });
}
function tableMark(x,y,t){
 const p=windowed(t,.934,1.26,4.647,4.99);
 if(p<.01)return;
 const rise=soft(t,.937,1.476),h=hilite(t,1.464,.172),strike=activeClaws(t).tap;
 const k=.957+.043*rise;
 faded(.63*p,()=>oval('#0e070e',x,y,34.6*rise,12.52*rise));
 nimbus(x,y,43,15,'#A3331F',p*(.17+.2*h));
 oval('#0A060E',x,y,22.7*rise,6.5*rise);
 stampOnPlane(2,x,y,36.7*k,14.12*k,0,rise,p*(1-.089*soft(t,2,2.7)+strike*.149),h);
 if(rise>.69){
  faded(p*rise,()=>{
   brush([[x-17,y+1.6],[x-9,y+4.2],[x-4,y+4.4]],soot,.94,.96,44);
   brush([[x+5,y+4.42],[x+15,y+2.9],[x+17,y+2.1]],soot,.88,.94,17);
  });
 }
}
// SEALPASS
// Open belt of flat, stepped energy cells. Nothing covers the crown of the heart.
// Each tile has two horizontal slopes and a small break in its second highlight.
const hexDisk=plate(35,35),cellContext=hexDisk.getContext('2d'),cellPixels=cellContext.createImageData(35,35);
const shieldTones=['#09131b','#1b303c','#2d515b','#497c7c','#6caa9d','#96cfb3','#c4e5bf','#fffada'].map(rgb);
// Hand-sized pixel sprite. The edge is one bright stair and a darker return.
// Its footprint follows the orbit, the ink does not inherit any of the heart's lights.
function hexTile(x,y,z,amount,shock,echo,index,t){
 if(amount<.025)return;
 const face=abs(z),near=soft(z,-.61,.16),heat=shock+.42*echo;
 const size=.68+.32*amount;
 const width=Math.round((7+4.6*face)*size*(1-.06*shock)),height=Math.round((9+3.1*face)*size);
 const edgeLight=(.59+.47*near)*(.925+.105*face);
 const intensity=attune.shield*.01;
 const w=width,h=height,d=cellPixels.data;
 const spark=(t*.795+.37*index)%1;
 const set=(u,v,c,a)=>{
  const px=((v+17)*35+17+u)*4,rgb=shieldTones[c];
  d[px]=rgb[0];d[px+1]=rgb[1];d[px+2]=rgb[2];d[px+3]=255*clamp(a*intensity*amount*edgeLight);
 };
 d.fill(0);
 for(let i=-w-1;i<=w+1;i++){
  const f=abs(i)/w,k=h-Math.round(f*h*.49);
  const high=Math.max(0,1-abs((i+w)/(2*w)-spark*2.5+.45)*5.8);
  for(let j=-k-1;j<=k+1;j++){
   const band=Math.min(k-abs(j),w-abs(i));
   const m=(i*5+j*9+index*13+140)%8;
   if(band<0){set(i,j,0,.78);continue}
   const front=j<=0;
   const angle=front?(i>0?1:.63):.07;
   if(band===0){
    const q=abs(i)>=w?(j<0&&j<-k+3?5:3.61):front?5.16:3.42;
    set(i,j,Math.min(7,Math.floor(q+heat*4.38+((front?high:0)>.44?1:0)+(m===3?.77:0))),1);
   }else if(band===1){
    set(i,j,Math.min(7,(front?4:2)+Math.round(3*heat)),.65+angle*.35);
   }else if(band===3&&front&&f>.27&&f<.79){
    set(i,j,Math.min(7,4+Math.round(3*heat)),.42+.28*high+.44*heat);
   }else{
    const fill=.094+.096*angle*(1-f)+.027*(m===1);
    set(i,j,4+Math.round(heat*1.65),fill+.445*heat);
   }
  }
 }
 if(shock>.14||echo>.12)nimbus(x,y,10.8,11.24,'#aafed6',.34*shock+.087*echo);
 const y0=-h+Math.round(h*.49);
 for(const s of [-1,1]){
  const k=s===1?1.0:.78;
  set(s*w,y0,6,k*.97);
  if(s===1)set(s*w-1,y0,7,.91);
  if(shock>.24){set(s*w,y0-1,7,1);set(s*(w+1),y0,7,1)}
 }
 if(shock>.18||spark>.847){
  set(0,-h-1,7,.98);set(0,-h-2,6,.82);set(1,-h,6,1);set(-1,-h,6,1);
 }
 cellContext.putImageData(cellPixels,0,0);
 scope(()=>{
  g.imageSmoothingEnabled=false;
  const m=g.getTransform();
  g.setTransform(1,0,0,1,0,0);
  g.drawImage(hexDisk,Math.round(x*m.a+m.e)-17,Math.round(y*m.d+m.f)-17);
 });
}
function hexes(t,front){
 if(t<.885)return;
 const lift=soft(t,1.014,1.765);
 if(!front){
  // A short second impression, partly eclipsed by the moving heart.
  const p=windowed(t,.886,1.107,1.225,1.584);
  if(p>.01)stampOnPlane(1,0,.5,34.45,34.45,0,soft(t,.891,1.26),p*.706,hilite(t,1.23,.153));
 }
 const hit=hilite(t,2.491,.163),n=10;
 const orbit=(t-2.49)*.348;
 const cells=[];
 for(let j=0;j<n;j++){
  const a=PI/2+orbit+j*TAU/n,c=cos(a),s=sin(a),d=Math.min(j,n-j);
  if((c>=0)!==front)continue;
  const raised=soft(t,1.015+d*.069,1.36+d*.074);
  const struck=j===0?hit:0,echo=d===1?hilite(t,2.589,.166):d===2?.44*hilite(t,2.674,.143):0;
  const r=26.3+5.16*lift;
  const x=r*s-1.92*struck-.45*echo;
  const y=1.12+14.88*c-3.31*s+4.1*(1-raised)+.697*sin(3.63*t+j*.47)-.34*struck;
  cells.push({x,y,z:c,q:raised,struck,echo,j});
 }
 cells.sort((a,b)=>a.z-b.z);
 for(const c of cells){
  hexTile(c.x,c.y,c.z,c.q,c.struck,c.echo,c.j,t);
  const blink=(t*.97+c.j*.323)%1;
  if(blink<.31&&c.q>.4&&c.z>-.24)faded(.67*sin(PI*blink/.31),()=>{
   rect('#B8CFAB',c.x+2.4,c.y-6-11*blink,1,1);
  });
 }
 if(!front)return;
 // The test shard stops at the outward edge. No ripple across the rest of the table.
 const arrive=windowed(t,2.12,2.282,2.627,2.855);
 if(arrive){
  const reach=soft(t,2.204,2.457),shatter=soft(t,2.494,2.77);
  const k=35.04-1.91*hit;
  const len=(54.91-k)/cos(.346);
  turn(54.91,-8.96,-.346,()=>at(0,0,-1,1,()=>faded(arrive,()=>{
   cut('M-2 -12H'+(len*(1-shatter))+'v24H-2Z',()=>flatSplinter(len*reach,.52,shatter>.04));
  })));
  flecks(k,-2.58,t-2.45,1,vellum);
 }
}
// HEXLOOP
function flecks(x,y,t,s,c){
 if(t<0||t>.32||!attune.shards)return;
 for(let j=0;j<4;j++){
  const q=t/(.223+hash(3,j,31)*.12);
  if(q>1)continue;
  const u=x+s*(2.3+j*1.82)*q,v=y-(6+j*3.3)*q+14*q*q;
  rect(c[j%2+2],u,v,1.33*(1-q)+.21,1.14);
 }
}
function flatSplinter(len,m,step){
 if(len<.64)return;
 at(0,0,len/89,m,()=>{
  const d='M-2 -1L1 -5 6 -4 12 -5 5 -11 12 -9 22 -5 29 -4 31 -3 51 -2.5 64 -1 75 -1.6 89 .1 59 1 46 2 31 2 24 3 18 3 11 5 15 2 6 4 1 3Z';
  solid('#61404A',d,2.06);
  fill('#AA7960','M0 -3L11 -3 7 -9 23 -4 31 -3 50 -2 65 -1 23 1 15 .3 6 2Z');
  fill('#DAC298','M2 -3L13 -3 8 -9 15 -6 24 -4 31 -3 62 -1 76 -1.6 89 0 42 -.63 20 -1 14 -2 10 -1Z');
  line('#F0D49D',.77,'M9 -8L16 -5 25 -3.7 M31 -2.8L47 -1.9 M64 -1L76 -1');
  line('#301C26',.8,'M4 -4L7 -1 5 2 M13 -2L17 .6 14 3 M21 1L34 .3 M61 -1L61.8 .4');
  for(let j=0;j<4;j++)line('#724340',.6,'M'+(16+j*1.6)+' -.2l3 -2.4');
  if(step)line('#2D1420',.83,'M11 -4L13 -2 9 3 M22 -4L26 -1 24 2 M35 -4L39 0 36 3 M65 -2L67 0 66 1');
 });
}
function flatThorn(t,front){
 const alive=windowed(t,.942,1.3,2.72,3.054),reach=soft(t,1.29,1.555);
 if(!alive)return;
 const brittle=soft(t,2.46,3.02);
 if(!front)incision(-39,14.5,-.28,t,alive);
 turn(-39,14.5,-.351,()=>{
  const end=95*(1-brittle);
  cut('M-4 -14H'+end+'l-2 13 2 3 -2 19H-4Z',()=>{
   const paint=()=>flatSplinter(89*reach,.44+.56*reach,brittle>.03);
   if(front){
    cut('M-4 -14L31 -13 31 -4 29 -2 32 0 29 4 27 10H-4Z',paint);
    faded(windowed(t,1.403,1.46,2.736,2.847),()=>{
     fill('#671423','M30 -5L33 -2 38 -6 35 -1 38 1 32 2 30 5 27 1 31 1 28 -1Z');
     brush([[28,-4],[31,-1],[35,-3]],reds,1,1,32,false);
    });
   }else paint();
  });
 });
 if(front){
  flecks(-9,3,t-1.407,-1,reds);
  if(t>2.425&&attune.shards)for(let j=0;j<5;j++){
   const u=(t-2.46-j*.093)/.34;
   if(u<0||u>1)continue;
   const x=44-19*j;
   turn(x+5*u,-15+6*j+u*u*13,2.4*u,()=>at(0,0,1-u,1-u,()=>fill(vellum[2],'M0 -1L5 0 -2 1Z')));
  }
 }
}
// Keep two short tracks in phase with the fingers. There is no spray.
function activeClaws(t){
 let reach=0,pull=0,tap=0,lift=0;
 for(const [s,d] of rakes){
  reach+=windowed(t,s-.27,s-.009,s+.026,s+d*.82);
  pull+=hilite(t,s+.69*d,d*.84);
  tap+=hilite(t,s+d*.41,d*.55);
  lift+=hilite(t,s-.184,.16);
 }
 const emerge=windowed(t,1.29,1.953,4.213,4.881);
 const wink=(1-.93*hilite(t,2.516,.11))*(1-.95*hilite(t,3.235,.09));
 return {reach,pull,tap,lift,emerge,wink};
}
function scratchPaths(t){
 for(let j=0;j<3;j++){
  const [s,d]=rakes[j],q=soft(t,s,s+d);
  if(!q)continue;
  for(const f of [-.55,.55]){
   const h=windowed(t,s,s+.058,s+d,s+d+.19);
   const pts=Array.from({length:8},(_,k)=>scratchAt(j,q*k/7,f));
   faded(.55*soft(t,4.856,4.168),()=>brush(pts,['','#424043','#857b74','#b4a495'],.94,1,28));
   faded(h,()=>{
    brush(pts,vellum,1.4,1,6);
    const [x,y]=pts.at(-1);rect('#FAD396',x-.72,y-.55,1.56,1.61);
   });
  }
 }
}
function limb(a,b,k,front=true){
 const path='M'+a.join(' ')+'L'+b.join(' ');
 line('#06050A',k+1.64,path);line(front?'#301F2D':'#1E1923',k,path);
 const x=a[0]+(b[0]-a[0])*.53,y=a[1]+(b[1]-a[1])*.53;
 line(front?'#B6826D':'#73535F',1.07,'M'+a.join(' ')+'L'+x+' '+y);
 solid('#271921','M'+(a[0]-k*.52)+' '+a[1]+'l'+(k*.61)+' '+(-k*.63)+' '+(k*.58)+' '+(k*.53)+' '+(-k*.59)+' '+k+'Z',.91);
}
function flatCreature(t){
 if(t<.92||t>5.06)return;
 const {reach,pull,tap,lift,emerge,wink}=activeClaws(t);
 tableMark(255,243.9,t);scratchPaths(t);
 if(emerge<.018)return;
 const x=255.6+reach*3.4-pull*1.86+tap*2.56,y=213.35-8.1*reach+4.3*pull+1.1*sin(8*t)+55*(1-emerge);
 cut('M195 128H337V243L259 246 213 244Z',()=>{
  const foot=(a,b,c,s)=>{
   limb(a,b,3.2,false);limb(b,c,2.31);
   at(...c,s,1,()=>{
    solid('#352131','M-2 -1L1 -3 5 -1 8 1 0 0 -4 1Z',.9);
    line('#C59270',.91,'M0 -2L4 -1 6 0');
   });
  };
  foot([x+4,y+10],[x+14,y+14],[269,242+31*(1-emerge)],1);
  foot([x-6,y+8],[x-18,y+10],[242,244+31*(1-emerge)],-1);
  const elbow=[x+12,y-19*emerge],anchor=[266+19*emerge,253-63*emerge];
  limb([x+2,y+9],elbow,2.7,false);limb(elbow,anchor,2,false);
  at(...anchor,1,1,()=>fill('#B18670','M-1 -1L4 -4 7 -2 3 -2 0 1Z'));
  turn(x,y,.094*pull-.13*reach,()=>{
   // One ragged silhouette and a single coal of an eye.
   const shape='M-3 18L-13 11 -20 13 -16 8 -23 6 -17 3 -21 -2 -16 -2 -24 -11 -16 -7 -18 -12 -11 -8 -14 -23 -10 -18 -6 -16 -2 -10 5 -12 7 -17 13 -22 11 -11 16 -9 20 -12 17 -6 21 -7 16 1 13 8 16 13 10 10 5 15 5 20 1 17 -2 23Z';
   solid('#0E0B15',shape,1.68);
   fill('#382334','M-20 -9L-11 -5 -15 -7 -9 -5 -7 -12 -4 -9 4 -11 12 -10 17 -8 8 -7 3 -4 -2 -5 -10 0 -12 5 -11 -3 -4 -6 -9 -4Z M-19 6L-9 4 -6 10 -11 8Z');
   fill('#553445','M-14 -21L-9 -13 -8 -9 -11 -11Z M7 -13L11 -20 9 -10Z M-20 -9L-7 -4 -15 -6Z M-13 6L-6 9 -7 14Z');
   line('#A47463',.76,'M-13 -22L-10 -13 M12 -20L8 -15 M-23 -10L-14 -6 M-20 6L-14 6 M15 -8L17 -9 M-16 9L-12 11');
   line('#563648',1,'M-10 2L-6 -3 -3 -4 M-8 3L-4 -2 M-7 5L-3 1 M1 6L5 9 11 8');
   fill('#3E2533','M-3 -2L-7 -8 -3 -7 2 -5 12 -9 19 -11 13 -5 1 2Z');
   line('#966151',.8,'M-6 -8L0 -5 5 -6 M11 -8L18 -10');
   turn(7,-1.7,-.22,()=>eyeInk(0,0,7.34,3.68*wink,.25+.27*reach,'#CB6C38'));
   fill('#130912','M-2 -5L8 -4 19 -8 14 -4 4 -2Z');
   line('#774338',.76,'M1 1L4 2 10 1');
   fill('#B98769','M4 5L6 5 5 8Z M8 5L10 4 10 7Z M12 4L14 3 12 6Z');
  });
  foot([x-6,y+9],[x-9,y+17],[254,245+27*(1-emerge)],1);
  const [ux,uy]=trackAt(t),w=[ux-9,uy+8+25*(1-emerge)];
  const a=[x+3,y+10],b=[x+22.1+reach*4.3,y+11.3-reach*15+pull*5];
  limb(a,b,3.69);limb(b,w,2.57);
  at(...b,1,1,()=>fill('#090711','M-3 1L4 -2 4 6 -5 3Z'));
  for(const f of [-.55,.55]){
   const [x,y]=trackAt(t,f),Y=y+25*(1-emerge);
   const kn=[x-4.63,Y-2.76];
   limb([w[0]+f*3.2,w[1]+f*3.6],kn,1.86);
   brush([kn,[x-1.66,Y-2.64],[x,Y]],vellum,1.43,1,34);
  }
 });
}
// One unit is a composition pixel. The hands, table, hearts and flasks share a fixed 16:9 stage.
const SCALE=2,WIDTH=512,HEIGHT=288;
const stage=plate(WIDTH*SCALE,HEIGHT*SCALE);
const work=stage.getContext('2d');
const setplate=plate(1536,864),wood=setplate.getContext('2d');
const palm=plate(354,315),fingers=palm.getContext('2d');
let left,right,sceneryKey='',pointer=null;
const band=(z,a,b)=>clamp((z-a)/(b-a));
function geometry(quick=false){
 S=4;W=224*S;H=232*S;N=W*H;frame=surfaces[S];buf=frame.data;
 const yaw=state.yaw*rad,elevation=settings.pitch*rad;
 A=cos(yaw);B=sin(yaw);C=cos(elevation);D=sin(elevation);half=settings.width/2;
 const h=178.4*C,delta=settings.space/2;
 left={x:WIDTH/2-delta,y:72,s:1,d:1,foot:72+h};
 right={...left,x:WIDTH-left.x,d:-1};
}
function world(l,x,y,z=0){
 return [l.x+l.d*l.s*(x*A-z*B),l.y+l.s*(y*C+(x*B+z*A)*D)];
}
// A transient depth surface. Each sample holds the leading surface of the moving liquid.
// Shading is evaluated only for the active part of the stream and compared with vessel depth.
const waterZ=floats(),travel=floats(),material=new Uint8Array(N),visible=new Uint32Array(N);
waterZ.fill(-6000);let wetCount=0;
function offer(n,z,v,k){
 if(z<=waterZ[n])return;
 if(waterZ[n]<-5000)visible[wetCount++]=n;
 waterZ[n]=z;travel[n]=v;material[n]=k;
}

function drop(x,y,z,r,v,k=1,elongate=1){
 if(r<.045)return;
 const d=x*B+z*A;
 const cx=(TX+x*A-z*B)*S,cy=(TY+y*C+d*D)*S,cz=d*C-y*D;
 const ax=r*S,ay=ax*elongate;
 const pear=k===3?soft(elongate,1,1.38):0;
 const y0=Math.floor(cy-ay*(1+.28*pear)),y1=Math.ceil(cy+ay),rs=r*r;
 for(let j=y0;j<=y1;j++){
  const dy=(j+.5-cy)/S;
  const yy=dy<0?dy/(elongate*(1+.28*pear)):dy/(elongate*(1-.235*pear));
  const taper=yy<0?1-.68*pear*pow(Math.min(1,-yy/r),1.38):1;
  const d2=(rs-yy*yy)*taper*taper;
  if(d2<=0)continue;
  const w=Math.sqrt(d2)*S;
  const a=Math.ceil(cx-w-.5),b=Math.floor(cx+w-.5);
  for(let i=a;i<=b;i++){
   const xx=(i+.5-cx)/S;
   offer(j*W+i,cz+Math.sqrt(Math.max(0,d2-xx*xx)),v,k);
  }
 }
}
function surfaceLight(n,z,back){
 const l=waterZ[n-1],r=waterZ[n+1],u=waterZ[n-W],d=waterZ[n+W];
 let nx=((l<-5000?z-1:l)-(r<-5000?z-1:r))*S*.5;
 let ny=((u<-5000?z-1:u)-(d<-5000?z-1:d))*S*.5;
 if(l<-5000&&r<-5000)nx=0;
 if(u<-5000&&d<-5000)ny=0;
 const nz=1/Math.sqrt(1+nx*nx+ny*ny);
 nx*=nz;ny*=nz;
 const a=travel[n],k=material[n],belt=k===2;
 const t=a*TAU,noise=.44*sin(t*3.17+.85)+.34*cos(t*7.4)+.22*sin(t*13.87);
 const comb=.56*sin(t*10.76)+.28*sin(t*14.8-2.24)+.16*cos(t*24.61);
 const f=1-nz;
 const warm=clamp(-.44*nx-.69*ny+.66*nz);
 const inward=clamp(.84*nx-.25*ny+.47*nz);
 const transmitted=hilite(nx,.56+.06*noise,.42)*(.5+.5*nz);
 const border=soft(f,.47,.94);
 const reflected=hilite(nx,-.41+.195*noise,.255)*hilite(ny,-.12+.22*noise,.62);
 const streak=hilite(nx,-.42+.12*noise,.32)*(.22+.78*soft(noise,-.39,.53));
 const spark=hilite(-.32*nx-.45*ny+.834*nz,1,.095);
 const edgeShine=hilite(nz,.74+.11*comb,.204);
 const flash=hilite(nx-.61*ny,-.46-.11*comb,.22)*(.46+.54*cos(t*7.1));
 const backlit=hilite(nz,.96,.12)*(.35+.58*comb);
 const skim=hilite(nx,.73,.1)*hilite(ny,-.05,.24)*(.4+.5*noise);
 const rim=belt?hilite(ny,-.95,.18)*(.41+.29*noise):0;
 const tint=clamp(.29+.43*warm+.21*noise+.31*transmitted-.18*f);
 const base=belt?.935:k===3?.885:k===4?.54:1;
 const glint=(reflected*(.56+.64*noise)+.31*streak+1.16*spark+.67*skim+rim+flash*.34+.51*edgeShine*soft(comb,-.04,.62))*settings.sheen*.01;
 const lamp=hilite(nx,-.34+.075*noise,.325)*hilite(ny,-.409,.238);
 const stained=hilite(ny,.44,.49)*hilite(nx,.31,.6);
 const shine=k===3?clamp(1.33*lamp+.48*streak+.35*skim+.146*edgeShine)*settings.sheen*.01:clamp(glint)*(.95-.67*border)*(k===4?.13:k===1?.82:1);
 const red=base*(43+114*tint+66*transmitted+30*inward-57*border+45*backlit);
 const q=n*4;
 buf[q]=red+shine*196+(k===3?87*stained:0);
 buf[q+1]=2+9*tint+13*transmitted+2*inward+shine*(75+138*shine);
 buf[q+2]=16+15*tint+10*transmitted+9*f+shine*(49+107*shine);
 buf[q+3]=255;
}
function flushLiquid(back){
 for(let j=0;j<wetCount;j++){
  const n=visible[j],z=waterZ[n];
  if(z>=back[n]-.015)surfaceLight(n,z,back);
 }
 for(let j=0;j<wetCount;j++)waterZ[visible[j]]=-6000;
 wetCount=0;
}
// Surface remains in the actual plane of the lip. The back edge and front edge mutually occlude.
function meniscus(c,t){
 const f=c.q;if(f<=.37)return;
 const now=t-c.opening,side=c.side;
 const radius=c.rx-1.14,deep=c.rz-1.11;
 const off=c.id===8?14:0;
 const y=c.lip+.49-1.34*soft(f,.73,1)+1.05*soft(f,.85,.37);
 const bounce=c.hit===undefined?hilite(now,.074,.18)*.62+pulse(now,side)*.65:c.hit*.85+.1*pulse(now,side);
 let last;
 for(let j=0;j<=10;j++){
  const ring=[],r=.0001+.1*j;
  for(let i=0;i<=42;i++){
   const a=TAU*i/42,x=cos(a)*radius*r,z=sin(a)*deep*r;
   const dist=Math.hypot(x-off,z),edge=pow(r,5);
   const moving=sin(dist*1.62-now*26)+.55*sin(dist*.86-now*15);
   const crest=(.21+.27*bounce)*moving*(1-.72*edge);
   const dy=.27*hilite(dist,0,2.8)-.41*hilite(dist,2.4,1.4)-.19*edge+crest;
   ring.push(project(c.x+x,y+dy,z,0,0,now-dist*.027+.006*x));
  }
  if(last)link(last,ring,0,9);
  last=ring;
 }
}
// The raised seams follow the outer contours of the cup. Flow cannot cross a gap sideways.
// A smear sticks to the metal. At the very last notch its supporting surface disappears.
const routes=[[],[]];
function lipRoute(id,cup,open,travelTime,source,atMouth){
 const length=source.length-1,pts=[];
 let work=0,dist=0;
 for(let i=0;i<=length*28;i++){
  const n=Math.min(length-1,Math.floor(i/28)),h=i/28-n;
  const a=source[Math.max(0,n-1)],b=source[n],c=source[n+1],d=source[Math.min(length,n+2)];
  const p=b.map((v,j)=>v+(h*.5)*((c[j]-a[j])+h*((2*a[j]-5*v+4*c[j]-d[j])+h*(3*(v-c[j])+d[j]-a[j]))));
  if(i){
   const [X,Y,Z]=pts[i-1].p;
   const ds=Math.hypot(p[0]-X,p[1]-Y,p[2]-Z);
   dist+=ds;work+=ds/(.58+.63*(p[1]-Y)/(ds+.00001));
  }
  pts.push({p,work,dist});
 }
 for(const v of pts){v.u=v.work/work;v.s=v.dist/dist}
 const lower=id>=2&&id<=5,foe=id>=6;
 const end=pts[pts.length-1].p,sign=Math.sign(end[0]-pts[0].p[0]);
 routes[foe?1:0].push({id,cup,open,span:travelTime,pts,lower,sign,end,to:atMouth});
}
// Coordinates are in the bottle's own frame. Each notch hangs directly over the receiving opening.
lipRoute(0,1,splitA,.487,[
 [-5.65,34.04,3.33],[-8.06,33.94,4.81],[-10.06,35.34,5.74],[-11.22,39.15,5.89],[-10.89,42.2,5.67],[-12.19,46.35,4.39],[-13.5,49.64,3.42],[-16.8,52.5,3.1],[-18.33,55.44,2.78],[-22.8,57.94,2.3],[-24.95,61.18,1.84]],[-25.56,86.51,.66]);
lipRoute(1,2,splitA,.592,[
 [6.24,34.06,3.55],[8.58,33.83,4.84],[10.36,35.82,5.61],[11.56,40.19,5.69],[11.24,44.17,4.86],[12.32,47.31,3.26],[14.66,49.95,3.41],[17.08,54.63,2.7],[21.72,57.65,2.3],[23.62,61.65,1.98]],[24.12,85.54,.8]);
lipRoute(2,3,splitB,.367,[
 [-32.92,85.25,2.4],[-34.83,85.16,3.03],[-36.41,87.08,3.87],[-38.24,91.24,3.57],[-42.83,94.25,3.28],[-46.23,94.91,2.92],[-50.75,97.82,2.63],[-54.52,99.83,1.4]],[-55.1,116.11,.21]);
lipRoute(3,4,splitB,.438,[
 [-23.16,85.16,2.35],[-21.54,85.24,3.24],[-19.85,86.74,3.19],[-17.75,90.64,2.9],[-14.37,92.48,3.14],[-10.23,93.27,2.85],[-7.17,96.21,2.4],[-4.41,97.94,1.55]],[-3.61,113.2,.35]);
lipRoute(4,4,splitB,.536,[
 [20.67,84.1,3.17],[18.45,84.28,3.91],[16.93,86.29,4.36],[15.85,90.05,3.12],[12.37,92.75,3.44],[7.83,94.63,3.01],[4.81,97.64,1.85]],[3.9,113.18,1.09]);
lipRoute(5,5,splitB,.508,[
 [35.49,84.15,3.02],[37.27,84.27,3.9],[39.19,86.75,4.29],[40.68,91.61,3.12],[44.29,95.12,3.55],[46.53,99.8,3.41],[50.4,103.61,2.79],[51.66,107.07,2.17],[53.91,110.8,1.67]],[54.78,141.91,.76]);
lipRoute(6,1,splitR,.537,[
 [-35.27,56.44,2.15],[-37.47,58.14,2.7],[-38.76,62,3.26],[-38.23,67.3,3.2],[-40.83,71.11,3.31],[-45.49,74.06,2.68],[-47.1,77.6,2.55],[-51.33,80.82,2.19],[-52.82,84.14,1.54]],[-53.81,114.63,.48]);
lipRoute(7,2,splitR,.43,[
 [6.89,56.54,1.19],[9.8,58.3,2.07],[10.27,61.05,2.95],[11.45,65.83,3.04],[15.11,68.74,3.1],[17.76,73.26,2.89],[21.72,76.12,2.14],[24.3,80.75,1.46]],[25.43,113.1,.44]);
function wetMetal(foe){
 for(const route of routes[+foe]){
  const {pts,end,sign,lower,id}=route;
  const stem=pts.filter((v,j)=>(j%6===0&&v.s>.17)||j===pts.length-1);
  const pin=lower?.84:1;
  const lip=stem.map(({p:[x,y,z],s})=>[x,y+.36,z-1.57,pin*(1.25+.41*sin(s*9+id)+.38*sin(s*26+id)+.6*(1-s))]);
  cable(lip,1,0x473241,3,9);
  const edge=stem.map(({p:[x,y,z],s},i)=>[x-.37*sign,y+.42,z-.47,pin*(.35+.24*sin(s*23+id))]);
  cable(edge,1,0x9e6b4b,3,6);
  const gutter=stem.map(({p:[x,y,z],s})=>[x+.72*sign,y+1.12,z-.78,pin*(.55+.19*cos(s*28))]);
  cable(gutter,1,0x754844,3,6);
  for(const u of [.51,.77]){
   const [x,y,z]=lip[Math.floor(u*lip.length)];
   cable([[x+.66*sign,y-1.34,z+.43,.17],[x,y+1.27,z+.51,1.1],[x-sign*1.06,y+3.18,z+.44,.05]],1,0x6a493b,3,7);
  }
  for(let k=0;k<3;k++){
   const idx=Math.floor(stem.length*(.24+.249*k));
   const [x,y,z]=lip[idx];
   cable([[x-sign*1.27,y+1.15,z,.15],[x,y+.44,z+.43,.78],[x+sign*.8,y-.75,z+.34,.18]],1,0x87604c,3,6);
  }
  const [x,y,z]=end;
  rivet3(x,y+.19,z-1.36,pin*1.52,0xaa7555,3);
  cable([[x-1.12*sign,y-.15,z-.8,.41],[x+.26*sign,y+.61,z-.7,.86],[x+1.58*sign,y-.49,z-.55,.33]],1,0xc78e53,3,6);
 }
}
// WATER
function carved(strength,path,h=1){
 faded(strength,()=>{
  line('#0B070B',h*2.75,path);
  at(0,.68,1,1,()=>line('#8D5735',h*.86,path));
  line('#251111',h*.86,path);
 });
}
function stylus(x,y,s){
 at(x,y,s,s,()=>{
  for(let m of [-1,1])at(0,0,m,1,()=>{
   fill('#10090E','M2 -2L11 -7 18 -8 24 -5 32 -6 44 -6 58 -4 66 -6 75 -3 90 -4 105 0 89 3 81 2 72 4 58 3 50 7 40 2 33 6 27 6 22 4 15 4 8 9Z');
   carved(.96,'M2 -1Q10 -8 16 -5L28 2 41 0 53 4 67 -2 77 0 85 -2 101 0 M14 -5L20 -2 18 0 14 0Q11 -3 16 -3',.92);
   carved(.74,'M8 6L17 2 25 3 28 5 34 4Q40 -1 43 -2L47 -2Q48 2 44 1 M56 4L62 0 60 -3 57 -4 M64 -1L67 -4 75 -3',.66);
   fill('#542D23','M21 -5L28 -5 34 -2 41 -5 37 -2 32 0 29 -2Z M50 -3L59 0 54 2Z M78 0L83 -1 87 2 82 2Z M9 -3L7 2 5 0Z');
   line('#A06840',.69,'M8 -3Q13 -7 16 -5 M23 1L28 3 32 2 M37 1L40 -1 M47 4L51 5 M66 -3L70 -4 M73 0L75 0');
   line('#241519',.64,'M0 8H34 M47 7L69 6 100 5');
   for(let l=0;l<6;l++)line('#10080E',.51,'M'+(21+l*9)+' -6l2 11');
  });
  fill('#10090D','M-11 -8Q-7 -6 -2 -9L0 -12 3 -9 11 -8 7 0 6 6 0 12 -6 6 -7 -1Z');
  carved(.96,'M-10 -7Q-4 -5 0 -10Q4 -5 10 -7L6 0 5 5 0 10 -5 5 -6 0Z',.95);
  fill('#653B2B','M0 -7L4 0 0 7 -4 0Z');
  fill('#1A0E13','M0 -4L2 0 0 4 -2 0Z');
  rect('#C18C59',-.38,-5.5,.8,2);
 });
}
function apron(){
 const y=267;
 rect(gradient(0,y,0,288,'#653B29','#31191A','#180F14','#0A070B','#040305'),0,y,512,22);
 rect('#170E14',0,268,512,1.6);
 rect('#5C3528',0,269.7,512,.65);
 rect('#080609',0,271,512,1);
 for(let j=0;j<96;j++){
  const x=rnd()*512,y=267+rnd()*3;
  rect(j%3?'#D7995946':'#100609AA',x,y,rnd()*23+.3,rnd()*.7+.17);
 }
 faded(settings.ornament/100,()=>{
  stylus(left.x,277,1);stylus(right.x,277,1);
  for(const sign of [-1,1])at(256,276,sign,1,()=>{
   fill('#0A060A','M1 -7Q8 -3 14 -7L18 -9 16 -3 21 -3 18 1 12 2 8 7 0 12Z');
   line('#7A462D',.89,'M1 -6L6 -3 11 -3 17 -7 15 -2 19 -2 12 2 9 3 5 8');
   line('#48231F',1.07,'M4 -2Q9 2 12 -2L14 -4 M3 7L7 2 7 -1');
   fill('#69392A','M0 -3L4 1 0 9Z');
   rect('#B87B45',14,-4.6,1.5,.65);
  });
 });
 for(let x of [38,256,474]){
  at(x,270,1,1,()=>{
   fill('#120B0E','M-2 -3H2L4 1 2 3H-2L-4 1Z');oval('#684330',.3,-.2,2.32,1.75);oval('#24181A',.5,.35,1.74,1.21);rect('#AC7146',-.9,-1.56,1.5,.71);
  });
 }
 rect(gradient(0,267,0,288,'#09050800','#09050828','#060406B4'),0,267,512,21);
}
function grainWood(){
 seed=94112;
 rect(gradient(0,197,0,269,'#060508','#140D11','#382020','#492622','#321B19','#512D22'),0,197,512,70);
 glow(256,248,196,42,'#97572D',.46*settings.wood/100);
 glow(328,232,108,34,'#563137',.35);
 for(let i=0;i<910;i++){
  const x=rnd()*515-6,y=205+61*rnd(),h=pow(rnd(),2)*.76+.18,w=2+34*pow(rnd(),2);
  const col=['#F4AE571A','#CA733A21','#1008104C','#A3613646','#06040A4D','#EB994F2A'][Math.floor(rnd()*6)];
  const slope=((x-256)*.00052+.14*(rnd()-.5));
  fill(col,'M'+x+' '+y+'l'+(w*.68)+' '+(slope-.4)+' '+(.34*w)+' '+h+' '+(-w*.72)+' '+(h*.48)+'Z');
 }
 for(let [y,xoff] of [[221,1],[242,-2.4],[259,1.9]]){
  const pts=[];
  for(let j=0;j<=41;j++)pts.push([j*13,y+xoff*.14+j*.008+rnd()*.38+.39*sin(j*.75)]);
  const p='M'+pts.map(q=>q.join(' ')).join('L');
  line('#12090D',1.15,p);
  at(0,.82,1,1,()=>line('#9259369E',.49,p));
 }
 line('#150C11',1.3,'M0 266H512 M49 214L8 267 M185 203L169 222 M277 222L280 242 M400 240L419 267');
 line('#AD70464B',.74,'M51 214L10 267 M277 221L281 242 M401 240L420 267 M201 265H299');
 for(let d of [-1,1])at(256,246,d,1,()=>{
  line('#1B0F13',1.4,'M-3 -2L5 -1 17 0 24 -1 38 1 58 1 M-6 14L3 13 15 15 36 15');
  for(let j=0;j<22;j++){
   const x=rnd()*35,y=rnd()*27-9;rect(j%3?'#190B1259':'#E296554A',x,y,.7+rnd()*8,.42);
  }
 });
 // A long split in the board, dark against the patch of grain between the jars.
 fill('#12080C','M237 267L246 264 248 259 254 258 252 253 267 248 261 248 249 252 245 258 243 262 232 265 221 266Z');
 line('#B57746A6',.55,'M234 266L245 262 246 259 251 257 M252 251L262 248 M246 257L243 254 235 254');
 line('#270F13',.66,'M241 264L244 265 246 268 M245 257L243 253 233 254 M253 254L259 253 270 256');
 for(let j=0;j<28;j++){
  const x=228+52*rnd(),y=213+45*rnd(),w=.34+2.72*pow(rnd(),4);
  oval('#2F09139C',x,y,w,.46*w);rect('#BC674A4F',x-w*.4,y-w*.39,w*.62,.4);
 }
 apron();
 rect(gradient(0,200,0,258,'#040306FF','#06040780','#0B060800','#0B060802'),0,197,512,70);
 rect(gradient(0,220,512,220,'#040305FF','#0A070A59','#130B0D00','#0D060932','#050408ED'),0,197,512,91);
}
function scratchCircle(l){
 const {x,foot,s,d}=l;
 at(x,foot,d*s,s,()=>{
  glow(0,-1,122,29,'#C27A42',.36*settings.wood/100);
  const radius=107;
  const angle=Math.max(.21,D);
  const mark=(r,a,b)=>'M'+Array.from({length:Math.ceil((b-a)*50)+1},(_,i)=>{
   const q=a+i*(b-a)/Math.ceil((b-a)*50);
   return [cos(q)*r,sin(q)*r*angle*.87].join(' ');
  }).join('L');
  for(let j=0;j<6;j++){
   const a=j*PI/3+.018,b=a+PI/3-.043;
   line('#17090E',1.4,mark(radius,a,b));
   line('#A46133A9',.5,mark(radius+1,a+.02,b-.04));
   line('#D5965463',.46,mark(radius-6,a+.16,b-.09));
  }
  for(let j=0;j<36;j++){
   const q=j*TAU/36,k=j%3===0?11:4;
   const u=cos(q),v=sin(q)*angle*.87;
   line(j%3?'#4E211E':'#A0653C',.74,'M'+(u*(radius-3))+' '+(v*(radius-3))+'l'+u*k+' '+v*k);
   if(j%6===0)oval('#754224',u*(radius-5),v*(radius-5),1.88,.67);
  }
  // Fresnel caustics break into dashes where the grain crosses the contact patch.
  const points=[];
  for(let i=0;i<=96;i++){
   const t=i*TAU/96,c=cos(t),q=sin(t),f=pow(pow(abs(q),5.95)+pow(abs(c),5.95),-1/5.95);
   const X=85*q*f,Z=half*c*f;
   points.push([X*A-Z*B,(X*B+Z*A)*D]);
  }
  const footPath=(dx,dz,k)=>'M'+points.map(([u,v])=>(dx+u*k)+' '+(dz+v*k)).join('L')+'Z';
  for(let i=0;i<6;i++)fill('#05030764',footPath(-6+1.35*i,.33*i-.88,1.14-i*.022));
  line('#AE6B3C91',.7,footPath(.6,1.44,1.074));
  fill('#030205',footPath(0,1.04,1.014));
  for(let i=0;i<90;i++){
   const p=points[(rnd()*42)|0];if(p[1]<0)continue;
   rect(i%4?'#F3B57160':'#17080ECC',p[0]-6+rnd()*7,1.8+p[1]+rnd()*4,.55+rnd()*6,.31+.51*rnd());
  }
 });
}
function backdrop(){
 const k=[settings.space,settings.wood,settings.ornament,settings.pitch,state.yaw].join('/');
 if(k===sceneryKey)return;
 const prev=g;g=wood;
 g.setTransform(3,0,0,3,0,0);g.lineJoin='round';seed=714;
 rect('#020203',0,0,512,288);
 glow(256,104,235,183,'#251923',.27);
 glow(left.x,128,127,124,'#351D20',.17);
 glow(right.x,128,127,124,'#281E30',.22);
 for(const l of [left,right]){
  at(l.x,l.y,l.s*l.d,l.s,()=>{
   glow(0,79,132,162,'#89817A',.093);
   glow(-2,-37,70,59,'#704238',.24);
   glow(0,84,113,145,'#020204',.66);
   for(let j=0;j<140;j++){
    const x=161*rnd()-82,y=-71+99*rnd(),r=1+rnd()*18;
    line(j%4?'#030205AD':'#68525513',.16+rnd()*.89,'M'+x+' '+y+'l'+r+' '+(-r*.97));
   }
  });
 }
 grainWood();
 scratchCircle(right);scratchCircle(left);
 rect(gradient(0,202,512,202,'#030204E0','#05040710','#09050900','#0302040A','#030204B0'),0,0,512,288);
 g=prev;sceneryKey=k;
}
const pose=rites[1].peak;
let clock=pose;
function pulse(t,side){
 const v=(t*(side===1?1.04:.89)+(side===1?0:.13))%1;
 return hilite(v,.17,.12)+.38*hilite(v,.35,.075);
}
function waitingHand(t){
 // Quiet fingertips at the other end of the plank. Their shadow stays on the wood.
 if(!settings.waiting)return;
 const x=left.x-98.5,y=left.foot;
 const recoil=hilite(t,4.05,.23);
 at(x,y,-.94,.94,()=>{
  glow(13,3,34,6,'#B76B39',.17);
  oval('#030205E2',28,4.77,30,3.05);oval('#050307',15,3,16,2.17);
  line('#61332C',.54,'M3 3L11 3 M20 5L25 5 M34 5L38 4');
  scope(()=>{
   g.translate(.38*recoil,-.7*recoil);
   fill('#09080C','M2 2L3 -4 8 -13 16 -21 26 -23 34 -32 47 -38 77 -47 77 3 38 4 34 5 29 4 29 -3 26 3 24 6 16 6 15 3 17 -6 17 -9 13 -7 11 -2 10 2 8 3Z');
   fill('#241C23','M2 2L3 -4 8 -13 16 -21 26 -23 34 -32 49 -37 43 -33 36 -29 31 -22 20 -17 13 -11 9 -4 7 2Z');
   fill('#18151D','M7 3L9 -4 17 -16 26 -22 39 -19 34 -15 27 -12 26 -18 18 -13 14 -4 12 2Z');
   fill('#2B2124','M16 4L17 -6 15 -9 17 -15 24 -20 32 -25 42 -26 38 -22 27 -17 24 -10 23 -6 24 -1 21 5Z');
   fill('#211D26','M29 4L30 -1 29 -10 28 -13 35 -20 40 -21 52 -17 48 -14 35 -13 37 -7 36 -4 34 2Z');
   fill('#3F3332','M2 2L3 -3 9 -13 13 -15 10 -10 7 -6 5 1Z M15 -18L17 -21 26 -23 25 -21 18 -19Z M16 4L17 -5 16 -9 20 -11 21 -7 18 -1 19 4Z M29 4L30 -2 29 -9 31 -10 32 -5 31 2Z');
   line('#514344',1.1,'M3 1L4 -3 9 -13 14 -17 M17 -20L21 -21 26 -22 M17 2L17 -4 16 -9 18 -13 24 -17 M29 3L31 -3 29 -9 M29 -16L35 -20 40 -20');
   line('#946D50',.65,'M3 1L4 -4 M7 -8L9 -12 M13 -16L17 -20 M18 2L18 -2 M17 -10L19 -14 M30 0L31 -4 M31 -17L34 -19');
   line('#130E16',1,'M5 -6L9 -5 12 -6 M9 -12L12 -13 14 -12 M17 -5L23 -7 M28 -8L34 -10 M30 -2L35 -3');
   fill('#493730','M2 2L4 -2 9 -3 8 1 6 2Z M15 4L18 0 23 0 22 4 19 5Z M29 4L32 1 35 1 34 3Z');
   line('#936F50',.7,'M3 2L6 0 9 0 M16 4L19 3 22 3 M29 4L33 3');
   line('#51433C',.6,'M4 -3L6 -5 M9 -8L11 -11 M19 -7L22 -9 M21 -11L24 -13 M32 -5L33 -9 M25 -22L30 -26 M30 -26L35 -32 40 -34 M34 -24L40 -26');
   fill('#22191A','M20 -16L25 -20 31 -14 25 -10Z');
   line('#825B3B',1.3,'M20 -16L23 -17 27 -14 27 -12');
   line('#594133',.72,'M23 -19L26 -19 30 -16 30 -14 M22 -15L24 -12');
   rect('#BF9762',21,-17.6,2.1,1.24);
   for(let j=0;j<5;j++)line('#38262B',.55,'M'+(13+j*1.5)+' '+(-14-j*.8)+'l1.3 -1.8');
  });
 });
}
function handOnTable(t){
 if(!settings.touch)return;
 liftNow=12.6*soft(t,1.5,2.42)*(1-soft(t,2.72,2.9));
 const x=right.x+right.s*98.5,y=right.foot;
 const dent=hilite(t,2.923,.19);
 const a=.91+.018*dent;
 const rub=1-liftNow/15;
 glow(x+15,y+3,41,5.4,'#C78D5B',.20+.26*dent);
 oval('#030205E2',x+34,y+4.2,33,3.6);
 faded(rub,()=>oval('#030205',x+24,y+3,24,2.65));
 const old=g;g=fingers;
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,palm.width,palm.height);
 g.setTransform(3,0,0,3,48-427.525*3,246-232*3);
 g.lineJoin='round';
 seed=918;presence();lingering();
 at(427.525,232-liftNow,1,1,()=>{
  fill('#100C14','M7 1L10 -4 11 -3 9 2 5 3 3 2Z M18 -19L23 -25 30 -27 25 -24 23 -18Z');
  line('#413039',.7,'M23 -7L24 -17 28 -22 37 -26 M13 -11L14 -15 16 -15 M24 -4L22 0 22 2');
  line('#8C6655',.64,'M7 -8L12 -11 M22 -8L25 -9 M34 -6L37 -7 M9 -3L7 -1 M21 3L24 4 M33 -27L36 -31');
  fill('#12101A','M31 -31L34 -34 40 -35 47 -33 35 -30Z');
  line('#86706C',.69,'M34 -32L42 -35 45 -35 M39 -29L46 -32');
  for(let n=0;n<6;n++)line('#65443C',.45,'M'+(12+n*.69)+' '+(-18+n*.32)+'l1.4 -1.4');
  line('#3B252D',.91,'M28 -13L33 -19 40 -21 M10 -9L14 -11 M27 -26L33 -29');
 });
 g=old;
 at(x,y,a,.94-.08*dent,()=>{
  g.filter='grayscale(1) brightness(.91)';
  g.drawImage(palm,-16,-82,118,105);
 });
 const p=band(t,2.87,3.54);
 if(p>0&&p<1){
  seed=47;
  faded((1-p)*.91,()=>{
   for(let j=0;j<25;j++){
    const u=x+5+rnd()*41-(.55+rnd())*p*16,v=y+1-rnd()*4-4*p*(1-p)*(3+rnd()*16);
    rect(j%2?'#966449':'#CA9B68',u,v,.28+rnd()*1.16,.46+rnd()*.4);
   }
   for(let j=0;j<3;j++)ring('#A1603C',.57,x+6,y+4,5+45*p+5*j,2+p*9+j*.7,.79,3.49);
  });
 }
}
// Several small lobes share a depth buffer. The advancing front, the dark film it leaves,
// and the hanging body evolve on separate time scales; all can be scrubbed backwards.
function running(r){return state.mode===1||(state.mode===0&&!r.lower)}
function rhythm(r){
 const rivulet=running(r);
 const period=rivulet?(r.lower?.526:.427):(r.lower?1.02:.891);
 const hold=rivulet?(r.lower?.171:.139):.363+[.005,.108,-.038,.209,-.117,.33,.221,.026][r.id];
 return [period,hold];
}
function nextDrop(r,j){
 const [period,hold]=rhythm(r);
 return hold+j*period+.055*sin(4.27*j+1.94*r.id)+.032*sin(j*2.17-r.id*.68);
}
function wetEdge(r,t){
 const age=t-r.open;
 if(age<=0)return;
 const isRun=running(r);
 const [period]=rhythm(r),d=r.id*.708;
 const scale=(r.lower?.81:.98)*settings.mass*.01;
 const wet=soft(age,.01,.13);
 const pin=r.id===0||r.id===1;
 if(pin){
  const sign=r.sign;
  const rim=soft(age,0,.14);
  for(let b=0;b<=48;b++){
   const v=b/48;
   const x=sign*(5.8+4.92*sin(1.59*v));
   const y=33.31+6.16*v*v+(r.sign<0?-.71:0)*sin(PI*v);
   const z=(r.sign<0?7.72:6.68)+1.03*sin(PI*v);
   const radius=wet*scale*(.73+.47*hilite(v,.48,.32)+.21*cos(t*5+v*3));
   drop(x,y,z,radius,t*.41+v*.031,4);
   if(v<rim*.78)drop(x,y-.18,z+.24,.77*radius,t*.27+v*.026,1);
  }
 }
 const gain=settings.throb/100;
 let front=null;
 for(const {p:[x,y,z],u,s} of r.pts){
  const local=age-r.span*u;
  if(local<0)break;
  const phase=(local+.019*sin(d+local*6.4))/period;
  const v=phase-Math.floor(phase+.35);
  const crest=hilite(v,.021,isRun?.213:.067);
  const wake=hilite(v,.113,isRun?.245:.14);
  const lip=hilite(s,.069,.142);
  const drift=.134*sin(18*s+d)+.073*sin(37*s-d)+.081*sin(13*local+r.id);
  const clump=hilite(s,.32+.055*sin(d),.073)+.69*hilite(s,.65+.095*cos(d),.082);
  const lead=hilite(local,0,.062);
  const shine=clamp(.24+.73*crest+.31*wake+.21*lead);
  const trail=(isRun?.61:.281)+.14*clump+.13*lip+.057*sin(24*s+r.id);
  const pulseSize=.69+.47*gain;
  const thickness=scale*(trail+pulseSize*(crest*(isRun?.78:.82)+wake*(isRun?.42:.36))+lip*.94+.18*clump+.13*lead)*(.96+drift*.47);
  const rad=thickness*soft(age,0,.061);
  drop(x-r.sign*.44,y+.54,z-.29,rad*.71+.28*scale*soft(age,0,.114),d+local*.17,4,1.11);
  drop(x+r.sign*drift,y+.18,z+.17+shine*.2,rad,d+local*.34+u*.11,shine>.43||lip>.42?1:4,1+drift*.22);
  front=[x,y,z,rad];
 }
 if(front&&age<r.span){
  const [x,y,z,w]=front;
  drop(x,y+.24,z+.36,Math.min(2.44,w+.22),d+age*.4,3,1.12);
 }
 // Each new bead rolls down a wet seam and merges into the drop hanging beneath it.
 if(!isRun){
  const n=Math.floor(age/period),until=age-n*period;
  const u=(until-.011)/r.span;
  if(u>0&&u<1.08){
   const dest=clamp(u-.033*sin(u*TAU));
   let lo=0,hi=r.pts.length-1;
   while(hi>lo+1){
    const mid=(lo+hi)>>1;
    if(r.pts[mid].u<dest)lo=mid;else hi=mid;
   }
   const from=r.pts[lo],to=r.pts[hi];
   const ratio=clamp((dest-from.u)/(to.u-from.u));
   const [x,y,z]=from.p.map((v,k)=>v+(to.p[k]-v)*ratio);
   const r0=(1.92+.52*dest)*scale*soft(u,0,.138)*soft(u,1.08,.939);
   drop(x,y+.6,z+.82,r0,d+u*.28,3,1.08+.1*sin(u*13));
  }
 }
}
// The incoming line never switches off. Most of its volume travels in visible, slow pulses.
function source(t,foe){
 const lm=foe?-1:1,top=-12.12,base=foe?57.33:35.47;
 const speed=foe?.537:.43,scale=settings.mass*.01,amp=settings.throb*.01;
 const time=t+(foe?.16:0);
 const n=foe?392:286;
 for(let j=0;j<=n;j++){
  const v=j/n,travelTime=(Math.sqrt(.12+v)-Math.sqrt(.12))/(Math.sqrt(1.12)-Math.sqrt(.12));
  const a=t-speed*travelTime,phase=(a*(foe?.89:1.04)+(foe?.13:0)+30)%1;
  const knot=hilite(phase,.222,.118),front=hilite(phase,.16,.071);
  const echo=hilite(phase,.446,.106)+.62*hilite(phase,.71,.07);
  const swell=.16*sin(a*22.73)+.09*sin(a*41.07);
  const choke=.21*hilite(phase,.308,.053);
  const nipple=1.12*hilite(v,.0,.068)+.29*hilite(v,.10,.09);
  const rad=scale*(.87+(.66+1.19*amp*knot+.68*amp*front+amp*.88*echo+swell-choke)*(1-.54*travelTime)+nipple);
  const wob=sin(PI*v)*(.29*cos(a*11.52)+.15*sin(v*9+3*time)+.074*sin(a*23.54));
  drop(wob,top+v*(base-top),sin(v*6+time*7)*.36,rad,a*.53,1);
 }
 const hit=pulse(t-speed-.046,lm);
 drop(0,base-.55,0,2.16+.84*hit,t*.34,1,.55);
 drop(-1.2,base-.28,1.12,1.17+.94*hit,t*.2,1,.65);
 drop(1.62,base-.17,.9,1.04+.51*hit,t*.25,1,.81);
}
// A pendant neck constricts behind the heavier lobe. The tail and the wet lip recoil in
// opposite directions after pinch-off. The detached center follows a ballistic trajectory.
function dose(r,j){
 const q=hash(r.id+37,j*3+19,203);
 const size=2.91*(r.lower?.819:.987)*(1+.115*(q-.5))*settings.mass*.01;
 const hanging=size*1.925;
 const fall=Math.max(2.35,r.to[1]-r.end[1]-hanging-.34);
 const flight=(Math.sqrt(144+2*681*fall)-12)/681;
 return {q,size,hanging,flight};
}
function drawPendant(r,age,j,hitList){
 const release=nextDrop(r,j),prior=j===0?-.04:nextDrop(r,j-1);

 const [x0,y0,z0]=r.end,[x1,y1,z1]=r.to;
 const s=age-release; if(s<prior-release+.024||s>.623)return;
 const {q,size,hanging,flight}=dose(r,j);
 const gather=clamp((age-prior-.024)/(release-prior-.024));
 const growth=pow(gather,.565);
 const stretch=soft(gather,.47,.985);
 const neckOff=.52,gy=681,v0=12;
 const meet=s-flight;
 if(meet>=-.05)hitList.push({age:meet,x:x1,y:y1,z:z1,w:size,seed:q});
 const pinch=Math.min(.118,.49*flight);
 const recoil=soft(s,pinch,pinch+.115);
 const tether=s<pinch,falling=Math.max(s,0);
 const p=clamp(s/flight),landing=soft(meet,-.024,.047);
 const x=x0+(x1-x0)*p+r.sign*.18*sin(PI*p);
 const y=y0+hanging*growth*(.47+.53*stretch)+v0*falling+.5*gy*falling*falling;
 const z=z0+(z1-z0)*p+.16*sin(PI*p);
 const lean=(q-.5)*.55;
 const belly=1+.36*stretch+.13*hilite(s,pinch,.063)-.205*soft(s,pinch+.014,pinch+.073);
 const sx=size*growth/(.93+.105*belly);
 const tailAt=y-.78*sx*belly;
 // Surface attached at the top, stretched inward through the neck, fatter at the lower end.
 if(age>0&&s<pinch+.118&&growth>.02){
  const length=Math.max(.04,Math.min(tailAt,y1-1.05)-y0);
  const threadEnd=tether?1:(1-recoil)*neckOff;
  const max=Math.max(2,Math.ceil(length*threadEnd*5.7));
  const tension=soft(s,-.039,pinch);
  for(let k=0;k<=max;k++){
   const v=k*threadEnd/max;
   const throat=soft(v,.026,.59);
   const waist=.31;
   let rr=(.76-.14*stretch)*(1-throat)+throat*(waist+.55*soft(v,.46,1));
   rr*=1-.92*tension*hilite(v,neckOff,.38);
   if(!tether)rr*=1-.61*soft(v,0,threadEnd);
   const xx=x0+(x-x0)*v+lean*sin(PI*v);
   drop(xx,y0+length*v,z0+(z-z0)*v,sx*rr*(1-recoil*.61),q+s*.62+v*.1,1);
  }
 }
 if(s<flight+.04&&growth>.01){
  const h=Math.min(y,y1-.16);
  const bulb=sx*(1-.85*landing);
  const ecc=belly*(1-.72*landing);
  drop(x,h,z,bulb,s*.54+q,3,Math.max(.16,ecc));
  if(!tether&&meet<0){
   const tail=1-soft(s,pinch,pinch+.102);
   if(tail>.005){
    const len=Math.max(0,(h-y0)*(1-neckOff)*tail);
    for(let i=0;i<45;i++){
     const u=i/44;
     drop(x-.14*r.sign*u,h-.58*ecc*bulb-u*len*.91,z+.05,(.62-.55*u)*bulb*tail,q+.024*u+s*.51,1);
    }
   }
  }
 }
 if(settings.spray&&s>pinch+.046&&s<flight+.09&&q>.37){
  const dt=s-pinch-.046,yt=y0+2.6+dt*18+.5*gy*dt*dt;
  if(yt<y1)drop(x0+lean+.31,yt,z0,.36*size*soft(dt,0,.06),q+.31,3,1.41);
 }
}
function impact(h){
 const {age:t,x,y,z,w,seed:a}=h;
 if(t<-.03||t>.29)return;
 const q=soft(t,-.03,.004)*(1-soft(t,.02,.24));
 const d=clamp(t/.232);
 if(q<=.009)return;
 drop(x,y-.31,z,w*(.65+.74*d)*Math.sqrt(q),a+t*.62,1,.71-.45*d);
 for(const sign of [-1,1]){
  drop(x+sign*(.34+1.33*d)*w,y-.31-q*.48,z+.32,w*.52*q,t*.23+a-.06,1,.68);
 }
}
// Slow irregular surges roll over the same edge. The trailing film periodically pulls apart.
function runDown(r,local,hits){
 const [period]=rhythm(r),[x0,y0,z0]=r.end,[x1,y1,z1]=r.to;
 const seed=r.id*1.752,scale=(r.lower?.78:1)*settings.mass*.01;
 const h=y1-y0;
 const speed=13,G=609;
 const flight=(Math.sqrt(speed*speed+2*G*h)-speed)/G;
 const n=Math.ceil(h*6.1);
 const phaseShift=.032*sin(r.id)+.026*sin(local*3.14+seed);
 
 let last=null;
 for(let j=0;j<=n;j++){
  const u=j/n,dt=(Math.sqrt(speed*speed+2*G*h*u)-speed)/G;
  const past=local-dt;
  if(past<0)break;
  const pulse=1.0+.071*sin(4.14*past+seed);
  const cyc=(past+phaseShift+.013*sin(past*13+seed))/period;
  const v=cyc-Math.floor(cyc+.15);
  const surge=hilite(v,.208,.197);
  const leading=hilite(v,.089,.108);
  const follow=hilite(v,.381,.113);
  const gap=hilite(v,.652,.268);
  const neck=soft(u,0,.39);
  const amp=settings.throb*.01;
  const shift=(.52*sin(11*past+seed)+.21*cos(24*past+seed)+.16*sin(u*16+local*9))*sin(PI*u);
  const xx=x0+(x1-x0)*u+shift;
  const zz=z0+(z1-z0)*u+.24*sin(9*past+u*5);
  const fold=.11*sin(30*past+seed)+.09*sin(49*past-.4*seed)+.081*cos(22*u-9*local);
  const lead=hilite(past,.013,.081);
  const interruption=.25+.92*hilite(sin(seed+past*3.45),.48,.94);
  const core=.54+.64*hilite(u,.016,.192)+.21*hilite(u,.978,.1);
  const r0=scale*(core+(surge*.78+leading*1.29+follow*.62+lead*.55)*(.6+amp*.4)*pulse+fold-gap*neck*interruption);
  const rad=Math.max(0,r0)*soft(local,0,.062);
  if(rad>.11)drop(xx,y0+u*h,zz,rad,seed+past*.44-u*.11,1);
  if(rad>1.19&&leading>.52&&u<.94){
   drop(xx+.4*shift,y0+u*h+.42,zz+.32,rad*.92,seed+past*.52,3,1.08);
  }
  last=[xx,y0+u*h,zz,rad];
 }
 if(last&&local<flight){
  const [x,y,z,w]=last;
  drop(x,y+.31,z,Math.max(.21,w*1.1),seed+local*.62,3,1.14);
 }
 const since=local-flight;
 if(since<0)return;
 const u=since+phaseShift-period*.115;
 const swipe=u-period*Math.floor((u+.075)/period);
 hits.push({age:swipe,x:x1,y:y1,z:z1,w:scale*2.54,seed});
 const b=.55+.71*hilite(swipe,.034,.157);
 drop(x1-.15,y1-.38,z1,scale*b*1.65,local*.31,1,.65);
}
function feed(foe,t){
 source(t,foe);
 for(const r of routes[+foe]){
  wetEdge(r,t);
  const local=t-r.open-r.span;
  if(local<=0)continue;
  const hits=[];
  if(running(r))runDown(r,local,hits);
  else{
   const [period,hold]=rhythm(r);
   const j0=Math.floor((local-hold)/period);
   for(let j=Math.max(0,j0-2);j<=j0+2;j++)drawPendant(r,local,j,hits);
  }
  for(const h of hits)impact(h);
 }
}
function streamPlate(foe,t){
 const m=model(foe);
 buf.set(m.base);
 if(!foe&&state.spell>=0)printBehindCup(m,Math.round((t-6.31)*24)/24);
 charge(foe,m,t);
 for(const cup of m.cups){fillBowl(cup,cup.clock);meniscus(cup,t)}
 feed(foe,t);
 shadeBehind(m.z);flushLiquid(m.z);
 tileG.putImageData(frame,0,0);
 return m;
}
function vesselPass(l,t){
 const foe=l.d===-1;
 const art=streamPlate(foe,t);
 at(l.x,l.y,l.d,1,()=>{
  g.drawImage(tile,-TX,-TY,W/S,H/S);
  if(t>0){
   const bright=(.33+.33*pulse(t-.14,l.d))*soft(t,.13,.17);
   glow(.12,-10.2,6,5,'#DE1B39',bright*.37);
   glow(-.65,5.4,8.2,2.7,'#C11631',bright*.7);
   faded(bright,()=>line('#D44137',.83,'M-3.5 4.31l2 .01 M.25 4.2l1.32 -.1 M3.8 4.2l1 -.12 M-1 6.2l2 .14'));
  }
  for(const cup of art.cups){
   if(cup.q<=0)continue;
   const x=cup.x*A,y=cup.lip*C+cup.x*B*D;
   const intensity=Math.max(cup.hit||0,hilite(t,cup.opening+.066,.136));
   const c=.06+.08*cup.q+.27*intensity+.025*pulse(t-cup.opening,l.d);
   glow(x,y,cup.rx+3,6,'#B11B2D',c);
  }
 });
}
function cupPoint(i){
 return world(left,...rites[i].pos);
}
function turn(x,y,a,cb){scope(()=>{g.translate(x,y);g.rotate(a);cb()})}
function windowed(t,a,b,c,d){return soft(t,a,b)*soft(t,d,c)}
function nimbus(x,y,w,h,c,p){glow(x,y,w,h,c,Math.min(1,p*attune.light*.01))}
function heartKick(t){
 const q=t-1.429;
 return q<=0?0:Math.exp(-q*6.8)*sin(29*q)*1.52;
}
const rakes=[[2.12,.33,302,171,-11,30],[2.81,.29,297,177,-10,32],[3.54,.386,307,167,-15,41]];
function scratchAt(j,q,f=0){
 const [,,x,y,dx,dy]=rakes[j];
 const w=sin(q*PI),z=j===1?1:-1;
 return [x+dx*q+z*1.75*w+f*(4.9+1.24*w),y+dy*q+f*3.65+abs(f)*2.55+f*q*1.15];
}
function trackAt(t,f=0){
 for(let i=0;i<rakes.length;i++){
  const [s,d]=rakes[i];
  if(t<s){
   const [px,py]=i?scratchAt(i-1,1,f):[281+2*f,224+4*f];
   const [x,y]=scratchAt(i,0,f);
   const p=soft(t,i?rakes[i-1][0]+rakes[i-1][1]+.025:1.51,s-.016);
   const curl=sin(PI*p);
   return [px+(x-px)*p-curl*(15-3*f),py+(y-py)*p-7*curl+f*curl*3];
  }
  if(t<=s+d)return scratchAt(i,smooth((t-s)/d),f);
 }
 const [x,y]=scratchAt(2,1,f),a=soft(t,4.13,4.74);
 return [x+(270+f*3.4-x)*a,y+(256-f*4.1-y)*a];
}
const reliquary=(()=>{
// Local 3-D stages. Positions are in table pixels, +Z faces the watcher.
// A second depth layer retains the foremost translucent wall independently.
const size=760,rows=584,total=size*rows,voidZ=-999;
const sheet=plate(size,rows),pen=sheet.getContext('2d',{willReadFrequently:true});
const layer=pen.createImageData(size,rows),rgba=layer.data,pixels=new Uint32Array(rgba.buffer);
const zbuf=new Float32Array(total),mat=new Uint8Array(total),film=new Float32Array(total),facet=new Uint8Array(total);
const blood=1,plum=2,red=3,iron=4,brass=5,gold=6,bone=7,horn=8,obsidian=9,iris=10,black=11,flame=12,lens=13,moon=14,frost=15,sinew=16,blind=17,umber=18,scuff=19,chalkCut=20;
function ramp(colors){
 const steps=colors.split(' ').map(c=>parseInt(c,16));
 return Array.from({length:256},(_,i)=>{
  const p=i*(steps.length-1)/255,j=Math.floor(p),u=.5*(p-j)+.5*smooth(p-j);
  const a=steps[j],b=steps[j+1]??a;
  return [16,8,0].map(n=>Math.round((a>>n&255)*(1-u)+(b>>n&255)*u));
 });
}
const palette=[null,
 '0c0614 26091b 51102a 89152d b82134 dd3336 f7593f ff9b65 fff1bd',
 '090612 190919 310d21 56102a 86172d ad243a d83c40 f47855 ffcca2',
 '230916 440c20 720e22 a51628 d9262c f83a2a ff5c39 ffb869 fff3cc',
 '070509 110e18 211929 352533 473444 775055 916b65 c6a380 ffe9b8',
 '0c0810 1f131e 342126 553130 824637 b86d44 df9957 efc98c fff3c3',
 '130c16 341c22 54302a 955533 c28440 e6ae5a fcd786 ffe9a6 fffbd6',
 '231322 402032 774348 995f4f bd875f d6ab7c ebd0a2 fff1ca fff8de',
 '0f0914 1b0f1f 321b2b 49293b 75424c 975959 bc896b eabd83 fff4b7',
 '06050b 0e0b17 191227 241930 39243a 553149 77404f aa6267 e49971',
 '701628 a52723 c64023 e56224 f78b31 ffb547 ffd775 ffe99d fff7c9',
 '030309 06030b 08040d 0e0611 120a13 1b121c 231321 332136 725974',
 '78172d a31c30 cd2b33 ea3c32 ff5238 ff6d3e ff9453 ffd889 fff2bf',
 '09121b 0c2130 103444 225252 417674 78a399 b7cfaf faedc2 fffedb',
 '281434 443650 645874 968085 b49476 d7be94 efdfb5 fff2cd fffbe2',
 '476575 6f898d 92b9ae a9d3c6 c0e8d0 d6f4db f0ffe5 fff9db fffff4',
 '150917 381023 5b122b 732036 973340 b14e48 d47158 f1ac75 fff1c0',null,
 '170f17 2e1c29 522e3a 70424b 855454 a96b58 bb886e e09c75 ebb67c',
 '2A2029 524047 866064 9a776c b08773 d99d79 eab37a f6dba3 fff1c0',
 '2e3843 456367 657377 7d938d 89a59b aac39d dce7c8 fff2da ffffd7'
].map(x=>x?ramp(x):null);
let tw,th,scale,ox,oy,ca,sa,ce,se,focal,clipY=10000,shine=0,hotspot=[0,0,0],glassAlpha=0;
let lower,upper,xmin,xmax;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const mag=a=>Math.sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2]);
const unit=a=>mul(a,1/(mag(a)||1));
const across=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function spin(a,u){return [a[0]*cos(u)+a[2]*sin(u),a[1],a[2]*cos(u)-a[0]*sin(u)]}
function roll(a,u){return [a[0]*cos(u)-a[1]*sin(u),a[1]*cos(u)+a[0]*sin(u),a[2]]}
function init(w,h,yaw,pitch,q,focus=295){
 scale=Math.min(q,(size-8)/w,(rows-8)/h);tw=Math.ceil(w*scale);th=Math.ceil(h*scale);
 ox=tw/2;oy=th/2;
 ca=cos(yaw);sa=sin(yaw);ce=cos(pitch);se=sin(pitch);focal=focus;
 zbuf.fill(voidZ,0,size*th);film.fill(voidZ,0,size*th);pixels.fill(0,0,size*th);
 shine=0;glassAlpha=0;clipY=10000;xmin=tw;xmax=0;lower=th;upper=0;
}
function screen(p){
 const x=p[0]*ca+p[2]*sa,u=p[2]*ca-p[0]*sa,y=p[1]*ce+u*se,z=u*ce-p[1]*se,k=focal/(focal-z);
 return [x*k,y*k,z*k];
}
function toPixel(p){
 const x=p[0]*ca+p[2]*sa,u=p[2]*ca-p[0]*sa,y=p[1]*ce+u*se,z=u*ce-p[1]*se,k=focal/(focal-z);
 return [ox+scale*x*k,oy+scale*y*k,z*k,p[1]];
}
function face(a,b,c,m){
 const x=a[0],y=a[1],u=b[0]-x,v=b[1]-y,w=c[0]-x,h=c[1]-y,D=u*h-w*v;
 if(abs(D)<.001)return;
 const x0=Math.max(1,Math.ceil(Math.min(x,b[0],c[0])-.5)),x1=Math.min(tw-2,Math.floor(Math.max(x,b[0],c[0])-.5));
 const y0=Math.max(1,Math.ceil(Math.min(y,b[1],c[1])-.5)),y1=Math.min(th-2,Math.floor(Math.max(y,b[1],c[1])-.5));
 if(x0>x1||y0>y1)return;
 xmin=Math.min(xmin,x0);xmax=Math.max(xmax,x1);lower=Math.min(lower,y0);upper=Math.max(upper,y1);
 const A=h/D,B=-w/D,C=-v/D,E=u/D,da=b[2]-a[2],db=c[2]-a[2];
 const translucent=m>50,Z=translucent?film:zbuf,inks=translucent?facet:mat;
 const clipping=clipY<90;
 for(let j=y0;j<=y1;j++){
  let i=(x0+.5-x)*A+(j+.5-y)*B,k=(x0+.5-x)*C+(j+.5-y)*E,n=j*size+x0;
  for(let r=x0;r<=x1;r++,i+=A,k+=C,n++){
   if(i<-.00001||k<-.00001||i+k>1.00001)continue;
   if(clipping&&a[3]*(1-i-k)+b[3]*i+c[3]*k>clipY)continue;
   const z=a[2]+da*i+db*k;
   if(z<Z[n])continue;
   Z[n]=z;inks[n]=m;
  }
 }
}
function strip(a,b,m){
 for(let i=1;i<a.length;i++){
  const c=typeof m==='function'?m(i-1):m;
  face(a[i-1],a[i],b[i],c);face(a[i-1],b[i],b[i-1],c);
 }
}
function grid(n,l,path,m){
 let prev;
 for(let j=0;j<=l;j++){
  const r=[];
  for(let i=0;i<=n;i++)r.push(toPixel(path(i/n,j/l)));
  if(j)strip(prev,r,typeof m==='function'?i=>m(i,j-1):m);
  prev=r;
 }
}
function orb(center,x,y,z,m,turn=0,n=12,v=8,bank=0){
 grid(n,v,(a,b)=>{
  const u=TAU*a,t=PI*b,r=sin(t);
  let p=[r*x*sin(u),-y*cos(t),r*z*cos(u)];
  if(bank)p=roll(p,bank);if(turn)p=spin(p,turn);
  return add(center,p);
 },m);
}
// Parallel-transport a polygonal cross-section along a spine.
function pipe(points,radii,m,n=7,ratio=1,orient=null,twist=0,closed=true){
 let guide=orient,ringPrev,first;
 const count=points.length;
 for(let j=0;j<count;j++){
  const o=points[j],axis=unit(sub(points[Math.min(count-1,j+1)],points[Math.max(0,j-1)]));
  if(!guide)guide=abs(axis[2])<.85?[0,0,1]:[1,0,0];
  let w=across(axis,guide);
  if(mag(w)<.001)w=across(axis,abs(axis[0])<.9?[1,0,0]:[0,1,0]);
  const b=unit(w),a=across(b,axis);
  guide=a;
  const row=[],r=typeof radii==='number'?radii:radii[j],ang=j*twist/(count-1);
  for(let i=0;i<n;i++){
   const phase=TAU*i/n+ang,p=r*cos(phase)*ratio,q=r*sin(phase);
   row.push(toPixel([o[0]+a[0]*p+b[0]*q,o[1]+a[1]*p+b[1]*q,o[2]+a[2]*p+b[2]*q]));
  }
  row.push(row[0]);
  if(ringPrev)strip(ringPrev,row,typeof m==='function'?i=>m(i,j-1):m);
  if(!j)first=row;
  ringPrev=row;
 }
 if(closed){
  for(let j=1;j<n-1;j++){
   face(first[0],first[j],first[j+1],typeof m==='function'?m(j,0):m);
   face(ringPrev[0],ringPrev[j],ringPrev[j+1],typeof m==='function'?m(j,count-2):m);
  }
 }
}
function curve(n,fn){return Array.from({length:n+1},(_,i)=>fn(i/n))}
function vein(n,fn,r,m,s=7,aspect=1,o=null,tw=0){
 pipe(curve(n,fn),typeof r==='function'?curve(n,r):r,m,s,aspect,o,tw);
}
function bez(a,b,c,q){return lerp(lerp(a,b,q),lerp(b,c,q),q)}
function spike(a,b,c,r,m,n=6){
 vein(4,u=>bez(a,b,c,u),u=>.04+r*pow(1-u,1.18),m,n);
}
function disk(o,a,b,k,r,m,n=24,s=5){
 vein(n,t=>add(o,add(mul(a,cos(TAU*t)*k),mul(b,sin(TAU*t)*k))),r,m,s,1,null,0);
}
function stone(o,r,m,v=1){
 orb(o,r,r*v,r*.72,m,0,6,4);
}
function lit(p,a){
 hotspot=toPixel(p);shine=a;
}
function diff(a,b,c){
 const l=b-a,r=c-b;
 if(abs(l)>3*abs(r))return r;
 if(abs(r)>3*abs(l))return l;
 return (l+r)*.5;
}
function finish(x,y){
 if(upper<lower)return;
 const offset=size,skip=Math.max(1,Math.round(scale*.46)),sep=skip*(size-1);
 const hp=hotspot;
 for(let j=lower;j<=upper;j++){
  let n=j*size+xmin;
  for(let i=xmin;i<=xmax;i++,n++){
   const z=zbuf[n],veiled=film[n]>z&&glassAlpha>.01;
   if(z===voidZ&&!veiled)continue;
   let R=0,G=0,B=0,alpha=255;
   const grain=(((i*37+j*23+(i^j)*17)&31)-16)*.36;
   const glimmer=shine?shine*clamp(1-((i-hp[0])**2+(j-hp[1])**2)/(scale*scale*725)):0;
   if(z>voidZ&&mat[n]!==blind){
    const m=mat[n],l=zbuf[n-1],r=zbuf[n+1],a=zbuf[n-offset],b=zbuf[n+offset];
    const dx=diff(l,z,r)*scale,dy=diff(a,z,b)*scale;
    const nz=1/Math.sqrt(1+dx*dx+dy*dy),nx=-nz*dx,ny=-nz*dy;
    const lambert=.56*nx-.68*ny+.466*nz,back=-.77*nx-.42*ny-.2*nz;
    const gloss=.35*nx-.45*ny+.821*nz,cut1=.73*nx-.43*ny+.528*nz;
    const d1=zbuf[n-sep]-z,d2=zbuf[n-3*sep]-z,d3=zbuf[n-6*sep]-z;
    const shade=(d1>1.2?.12:0)+(d2>2.9?.1:0)+(d3>5.9?.08:0);
    const crease=Math.max(a,b,l,r)-z;
    const edge=crease>2.6?.25:crease>1.25?.11:0;
    let q=.296+.50*lambert+.105*nz+Math.max(0,back)*.5-shade-edge;
    const glossiness=m<=3||m===16?.89:m===bone?.47:m===obsidian?.62:1;
    const banding=Math.pow(Math.max(0,gloss),32);
    q+=glossiness*(banding*.215+Math.max(0,(cut1-.977)*7)+.29*pow(1-nz,3));
    if(m===gold||m===brass||m===iron||m===horn||m===lens)q+=.085*sin((nx-ny)*11)+.08*ny;
    if(m===iris||m===flame||m===frost)q=.54+.39*lambert+.28*banding-edge;
    q+=.098*glimmer;
    if(m===horn||m===obsidian||m===iron)q-=.096+.073*Math.max(0,lambert)-.096*banding;
    if(m===bone)q-=.127;
    if(m===iris)q*=.83;
    if(m===iron||m===brass||m===gold)q-=.095;
    if(m===blood||m===plum||m===sinew){
     q=.919*q-.186+.06*ny+.033*Math.max(0,back);
     q+=.302*Math.pow(Math.max(0,gloss),78)+.083*Math.pow(Math.max(0,cut1),16);
    }
    if(m===umber||m===scuff||m===chalkCut)q=.463+q*.29;
    const s=palette[m][Math.max(0,Math.min(255,Math.round((q+grain*.0016)*5)*48))];
    const border=Math.min(l,r,a,b)===voidZ;
    const inking=border&&m!==flame&&m!==frost&&m<umber?.59:1;
    const hatch=((i-j)%8===0&&q<.43&&m!==iris)?.77:1;
    const k=inking*hatch;
    R=(s[0]+glimmer*33)*k;G=(s[1]+glimmer*11)*k;B=(s[2]+glimmer*6)*k;
   }else alpha=0;
   if(veiled){
    const f=film[n],tag=facet[n],bump=tag%4;
    const nx=diff(film[n-1],f,film[n+1])*scale,ny=diff(film[n-size],f,film[n+size])*scale;
    const nz=1/Math.sqrt(1+nx*nx+ny*ny);
    const spec=pow(Math.max(0,(-.51*nx+.51*ny+.69)*nz),16);
    const fresnel=pow(1-nz,1.07),v=glassAlpha*clamp(.059+.45*fresnel+.25*spec+bump*.018+glimmer*.18);
    const k=(alpha/255)*(1-v),h=k+v;
    if(h>0){
     R=(R*k+(53+140*spec+glimmer*150+fresnel*86+bump*8)*v)/h;
     G=(G*k+(104+104*spec+glimmer*92+fresnel*85+bump*12)*v)/h;
     B=(B*k+(111+88*spec+glimmer*62+fresnel*78+bump*7)*v)/h;
     alpha=h*255;
    }
   }
   const p=n*4;rgba[p]=R;rgba[p+1]=G;rgba[p+2]=B;rgba[p+3]=alpha;
  }
 }
 if(clipY<90){
  // One dry contour separates the thin folded legs from the grain of the table.
  for(let j=lower;j<=upper;j++){
   let a=j*size+xmin;
   for(let i=xmin;i<=xmax;i++,a++){
    if(zbuf[a]===voidZ)continue;
    for(const d of [-1,1,-size,size,-2,2,2*size,-2*size]){
     if(zbuf[a+d]===voidZ&&film[a+d]===voidZ)pixels[a+d]=0xe50e060a;
    }
   }
  }
 }
 pen.putImageData(layer,0,0,0,0,tw,th);
 scope(()=>{
  g.imageSmoothingEnabled=true;
  g.drawImage(sheet,0,0,tw,th,x-ox/scale,y-oy/scale,tw/scale,th/scale);
 });
}
// ZINC
// Clamped, wax-red votive. Each course has its own profile and contraction.
const courses=[
 [-16.2,1,1,-.6,-1],[-14.6,8.3,8.8,-.8,-1],[-12.1,13.5,11.2,-.8,-.6],
 [-9.3,17.8,13.3,-.6,0],[-5.1,19.1,14.5,-.5,.18],[-.8,18.4,14.24,-.3,.36],
 [3.9,16.9,13,.28,.63],[8.7,14.3,10.5,.5,.96],[13.1,10.65,7.8,.54,1],
 [17,6.71,5.3,.4,.84],[20.5,3.46,3.2,.1,.52],[23,1.7,1.95,0,.2],[24.75,.67,.8,0,0],[25,0,0,0,0]
];
function myocardium(side,T,kick){
 const b=pulse(T,side),slow=pulse(T-.08,side),enemy=side===-1;
 const sway=side*(.18+.048*sin(T*2.37)+.064*slow)+.235*kick;
 const hinge=(p,load=1)=>{
  const u=(25-p[1])/42;
  const v=roll(p,.038*side*b-.064*kick);
  const w=spin(v,sway);
  w[0]-=u*load*3.2*kick;w[1]-=1.28*kick*u;
  return w;
 };
 const local=(p)=>{
  const f=clamp((25-p[1])*.03),t=smooth(f);
  return hinge([p[0]*side*(1-.054*b*t),p[1]+t*(1.52*b+.36*slow),p[2]*(1-.046*slow*t)]);
 };
 function muscle(v,a,r=1){
  v=clamp(v)*(courses.length-1);
  const i=Math.min(v|0,courses.length-2),w=v-i;
  const P=courses[i],Q=courses[i+1];
  const y=P[0]*(1-w)+Q[0]*w,h=P[1]*(1-w)+Q[1]*w,d=P[2]*(1-w)+Q[2]*w;
  const groove=a+y*.046-.13,angle=a+.033*sin(y*.22+a);
  const rib=.025*cos(6*groove+.2)+.021*sin(3*groove+.43);
  const squeeze=1+rib-.122*pow(.5+.5*cos(groove),55)-.059*b*hilite(y,2,20);
  const x=sin(angle)*h*r*squeeze+P[3]*(1-w)+Q[3]*w;
  const z=cos(angle)*d*r*squeeze+P[4]*(1-w)+Q[4]*w;
  return local([x,y,z]);
 }
 grid(42,26,(a,v)=>muscle(v,TAU*a),blood);
 // Taper dark cuts over the actual surface in uneven groups. Leave broad planes red.
 for(let j=0;j<6;j++){
  const phase=j*TAU/6-.032;
  const flank=(u,h=0,s=1.023)=>{
   const v=.147+.68*u,a=phase+.591-1.34*u+.084*sin(6.1*u+j*1.63)+h;
   return muscle(v,a,s);
  };
  const first=.033+.071*(j%3),last=.78+.061*(j%4);
  const stroke=(a,b,offset,k,m)=>{
   const p=u=>flank(a+(b-a)*u,offset(u),1.013);
   vein(17,p,u=>.051+k*pow(sin(u*PI),.792),m,5);
  };
  stroke(first,last,u=>-.07,1.05,plum);
  stroke(first+.075,last+.042,u=>.024+.06*sin(u*5),.733,black);
  if(j%2===0){
   stroke(.296,.715,u=>.07+.46*u,.605,black);
   stroke(.338,.525,u=>.14+.15*u,.35,sinew);
   for(let i=0;i<3;i++)stroke(.403+i*.046,.462+i*.054,u=>-.13-.26*u,.355,plum);
  }else{
   stroke(.173,.4,u=>.097+.149*sin(u*PI*.55),.81,sinew);
  }
 }
 for(const sign of [-1,1]){
  const p=local([sign*10.8,-9.3,-3.8]);
  orb(p,6.83,6.73,7.84,plum,sign*.43,14,8,.45*sign);
 }
 const vessel=(ps,rs,m,cap=false)=>{
  const q=ps.map(p=>local(p));
  pipe(q,rs,m,10);
  if(!cap)return;
  const w=q.at(-1),a=unit(sub(w,q.at(-2))),e=unit(across(a,[0,0,1])),l=across(e,a),r=rs.at(-1);
  disk(w,e,l,r*.91,.48,sinew,13,5);
  pipe([w,add(w,mul(a,.08))],r*.73,black,10);
 };
 vessel([[-5,-10,1],[-8,-14,1],[-8,-17,0],[-7,-20,-.4],[-4.1,-22,-1],[.4,-22.7,-1],[4.6,-22.3,-1],[7.1,-20.1,-1],[8.5,-16,-1],[8,-12,-2]],[4,3.9,3.8,3.8,3.74,3.66,3.8,4.13,4.44,4.8],blood);
 vessel([[-4,-22,-2],[-4.7,-25.7,-2.2],[-5.64,-28.5,-1.3]],[1.9,1.7,1.5],plum,true);
 vessel([[2.5,-22,-1],[2.6,-25.5,-1],[3.54,-29.5,.4]],[1.91,1.54,1.42],plum,true);
 vessel([[-1,-7,9],[1,-11,10],[3,-14,9.5],[7,-16,7.5],[11.4,-15.6,5.5],[14.6,-17,4.4]],[3.9,3.8,3.55,3.28,2.9,2.72],blood,true);
 vessel([[-8,-8,-.6],[-10,-13,.2],[-12.6,-17,1.6],[-15,-19.7,3]],[4,3.2,2.62,2.39],plum,true);
 vessel([[-9,-5,9],[-7,-10,10],[-5,-13,9],[-2,-15,7],[.4,-16,5]],[3.6,3.07,2.83,2.04,1.63],plum);
 // Cages, hooks and chains are modelled on both sides of the organ.
 for(const s of [-1,1]){
  const k=enemy?iron:brass;
  const end=hinge([s*17.8,-14,2]);
  const anchor=[s*26,-49,-3.3];
  for(let j=0;j<8;j++){
   const p=lerp(end,anchor,j*.118);
   const dir=unit(sub(anchor,end)),v=spin([1,0,0],j%2?1.31:.12);
   disk(p,mul(v,1.28),mul(dir,2.91),1,.51,j%2?iron:k,10,5);
  }
  const bracket=[[2.4,20.6,1.8],[9.2,16.1,5.1],[16.1,9.3,6.6],[20.2,2,5.4],[21.2,-4,4.2],[18.6,-12,3.4],[17.7,-15,1.4],[12.6,-17,-2.9],[7.2,-16,-9.9]].map(p=>hinge([p[0]*s,p[1],p[2]]));
  pipe(bracket,[.25,.59,.97,1.83,1.42,1.27,1.8,1.38,.31],k,6);
  pipe(bracket.slice(1,7).map(p=>add(p,[0,0,.96])),[.17,.26,.5,.36,.35,.24],enemy?brass:gold,5);
  for(let j of [3,5]){
   const p=bracket[j];
   stone(p,2.36,k,1.26);stone(add(p,[0,.06,1.38]),1.49,gold,1.2);
   stone(add(p,[0,.06,2.42]),.96,enemy?plum:lens,1.2);
   spike(p,add(p,[s*3.42,-2,0]),add(p,[s*5.1,-7,-2]),1.44,iron,5);
  }
  if(enemy){
   const base=hinge([s*8,-16,-7]);
   const pts=[[s*12,-19,-7],[s*16,-23.1,-7.8],[s*18,-28,-7],[s*18.5,-32,-5]].map(p=>hinge(p));
   pipe([base,...pts],[3.2,2.71,1.68,.98,.04],horn,7);
   spike(pts[1],add(pts[1],[s*3,-.4,.2]),add(pts[1],[s*5.4,-4,1]),1,brass);
  }
 }
 disk([0,23.45,0],[1,0,0],[0,0,1],2.16,.59,brass,14,5);
}
function heartPass(x,side,t){
 const wound=side<0&&state.spell===0,warded=side>0&&state.spell===1;
 const kick=wound?heartKick(t):0;
 const yaw=wound?-.096*windowed(t,1.,1.71,1.93,2.87)+.052*kick:0;
 init(82,92,yaw,.107,2.4,330);
 const flash=wound?hilite(t,1.47,.2):warded?hilite(t,2.51,.17):0;
 nimbus(x,35.2,41,45,'#A71A29',.085+.067*pulse(6.31+t,side)+flash*.04);
 myocardium(side,6.31+t,kick);
 finish(x,35.2);
}
function castPass(i,t,open,p,live){
 if(p<.03&&live<.02)return;
 init(49,51,-.18,.205,2.5,185);
 if(i===0){
  for(const s of [-1,1]){
   const a=[7.4*s,-3,3],b=[s*(8.2+1.58*open),-8.5,6],c=[s*(.21+4.1*open),-8.3-4.93*open,5.6];
   pipe([a,lerp(a,b,.8),lerp(b,c,.28),c],[1.6*p,1.74*p,1.11*p,.09],bone,5,.94);
   stone(a,1.51*p,horn);
  }
  if(open>.16)pipe([[.6,-10.52,6],[.8,-8,6],[.83,-6.6,6]],[.05,1.53*open,.14],red,7);
 }else if(i===1){
  for(const s of [-1,1]){
   const d=[s*(7+2.99*open),-9,5];
   pipe([[1.7*s,4.5,7],[6.9*s,2.8,6],[s*(7+open*3.34),-3.2,5.4],d],[.25*p,1.04*p,.81*p,.1],lens,5);
   spike(add(d,[0,1.3,0]),add(d,[-s*1.7,2,0]),add(d,[-s*3.5,4,0]),.87*p,moon);
  }
 }else{
  const wink=1-.92*hilite(t,2.52,.11)-.94*hilite(t,3.247,.1),w=live*wink;
  if(w>.06){
   orb([.98,-1.4,5.2],6.26,3.66*w,2.2,black,.2,8,4,-.1);
   orb([1.2,-1.7,6.36],5.37,2.75*w,1.91,iris,.2,8,4,-.1);
   orb([2.49,-1.82,8.02],.87,3.02*w,.41,black,.19,6,4,.16);
  }
 }
 finish(0,0);
}
return {heart:heartPass,cast:castPass};
})();
function firstContact(r){
 const gap=r.to[1]-r.end[1];
 const transit=running(r)?(Math.sqrt(13*13+2*609*gap)-13)/609:nextDrop(r,0)+dose(r,0).flight;
 return r.open+r.span+transit;
}
function charge(foe,art,t){
 const list=routes[+foe];
 for(let i=0;i<art.cups.length;i++){
  const cup=art.cups[i];
  let wave=0;
  if(i===0){cup.clock=t;continue}
  let begin=1e4,level=0,limit=0,continuous=false;
  for(const r of list){
   if(r.cup!==i)continue;
   begin=Math.min(begin,firstContact(r));
   if(running(r)){continuous=true;continue}
   for(let j=0;j<12;j++){
    const hit=r.open+r.span+nextDrop(r,j)+dose(r,j).flight;
    if(hit>=cup.full-.064)break;
    const weight=1+.06*sin(j*4.28+r.id*3);
    level+=weight*soft(t,hit-.016,hit+.1);
    limit+=weight;
    wave=Math.max(wave,hilite(t,hit+.032,.187));
   }
  }
  cup.opening=begin;
  const period=cup.full-begin;
  const u=clamp((t-begin)/period);
  const delta=limit>0&&!continuous?.62*(level/limit-u):0;
  cup.clock=begin+period*clamp(u+delta);
  if(t>=cup.full)cup.clock=t;
  cup.hit=wave;
 }
}
// FILAMENT
function shadeBehind(back){
 // The dim shadow stays on the rear rack and leaves the material of the glass untouched.
 for(let j=0;j<wetCount;j++){
  const n=visible[j];
  if(material[n]===2||waterZ[n]<back[n])continue;
  const p=n+8*W+11;
  if(waterZ[p]>-5000||waterZ[n]-back[p]<15||back[p]<-5000)continue;
  const a=p*4;
  if(abs(buf[a]-buf[a+2])>3||buf[a]>69)continue;
  const h=.78;
  buf[a]*=h;buf[a+1]*=h;buf[a+2]*=h;
 }
}

// 此处仅回看原血流稿的瓶内两种特写，开场与战中悬心各有自己的版本。
function flowView(l,t){
 const foe=l.d===-1;
 beat=pulse(t,l.d);

 const art=streamPlate(foe,t);
 at(l.x,l.y,l.d,1,()=>{
  g.drawImage(tile,-TX,-TY,W/S,H/S);
  if(t>0){
   const bright=(.33+.33*pulse(t-.14,l.d))*soft(t,.13,.17);
   glow(.12,-10.2,6,5,'#DE1B39',bright*.37);
   glow(-.65,5.4,8.2,2.7,'#C11631',bright*.7);
   faded(bright,()=>line('#D44137',.83,'M-3.5 4.31l2 .01 M.25 4.2l1.32 -.1 M3.8 4.2l1 -.12 M-1 6.2l2 .14'));
  }
  for(const cup of art.cups){
   if(cup.q<=0)continue;
   const x=cup.x*A,y=cup.lip*C+cup.x*B*D;
   const intensity=Math.max(cup.hit||0,hilite(t,cup.opening+.066,.136));
   const c=.06+.08*cup.q+.27*intensity+.025*pulse(t-cup.opening,l.d);
   glow(x,y,cup.rx+3,6,'#B11B2D',c);
   if(cup.q===1&&!foe){
    const j=cup.y*C+cup.x*B*D;
    faded(.84+.16*cos((t-cup.full)*5.1),()=>at(x,j,1,1,()=>ready(0,0,cup.id===3?26:12)));
   }
  }
 });
}
function flow(t,lip){
 geometry();backdrop();
 if(canvas.height!==576)canvas.height=576;
 const z=2*(lip?3.15:1.96);
 g=work;g.setTransform(z,0,0,z,WIDTH-z*left.x,HEIGHT-z*(lip?132.2:164));
 g.lineJoin='round';g.lineCap='round';
 g.drawImage(setplate,0,0,WIDTH,HEIGHT);
 flowView(left,t);
 ctx.drawImage(stage,0,0);
}
const lengths=Object.freeze({flow:9.60,bone:rites[0].dur/100,ward:rites[1].dur/100,claw:rites[2].dur/100});
function render(name,t=0,view='detail',mode=0){
 if(!Object.hasOwn(lengths,name))throw new RangeError('未知试画');
 state.spell=['bone','ward','claw'].indexOf(name);
 state.mode=name==='flow'&&[1,2].includes(mode)?mode:0;
 state.view=view==='table'?1:0;
 clock=Number.isFinite(t)?Math.max(0,Math.min(t,lengths[name])):0;
 if(name==='flow')flow(clock,view==='lip');else draw(clock);
}
return {render,lengths};
}
