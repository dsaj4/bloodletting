// EXP-010 暮祷 · R8 · 基于下述 EXP-008 源件独立改绘，待审阅。
// Bloodletting · 开场动作原画 / 固定桌面，画面以 512 × 288 逻辑像素编排。
// 使用浏览器原生 Canvas。createOpening(canvas).render(秒数, 0=整桌 / 1=左 / 2=右)。
// 下方按“平面手绘”“落瓶”“托心和挂扣”拆分可改的路径、骨节和时间。
export function createOpening(canvas){
const ctx=canvas.getContext("2d");
const state={yaw:10.8,bare:false,light:2};
const attune={light:80};
const settings={blood:'#FC4B42',bone:'#E1D2B7',ivory:'#D5B790',bead:'#34869B',silver:100,grime:100,hand:100,pitch:13.9,width:78,space:236,wood:100,ornament:100};
let g;
const ink='#09070D';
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
const bronze='#A4603D',pale='#F8CA80',honey='#D88A42',pith='#FFEFBD';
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
      fill('#0b080f','M0 -10L4 -7 3 -3 8 -4 10 0 7 2 3 2 2 7 0 8 -3 6 -3 2 -7 3 -10 0 -8 -4 -3 -3 -4 -7Z');
      ring('#76503C',.94,0,-1,6.85,6.7);
      ring('#2C1C28',.67,0,-1,5.75,5.6);
      for(let j=0;j<4;j++)scope(()=>{
        g.rotate(j*PI/2);
        fill('#825338','M0 -9L2.15 -6L.94 -2L0 -1L-1.34 -2L-2.72 -6Z');
        fill(j===0?'#E3C189':'#AE825B','M0 -8L1.63 -6L0 -3L-2 -6Z');
        line('#553434',.64,'M0 -8V-4');
      });
      fill('#573036','M0 -4L3 0 0 3 -3 0Z');
      fill('#C1955A','M0 -3L1.6 0 0 1.87 -1.82 0Z');
    }else{
      fill('#09070F','M-7 7L-6 -3L0 -10L6 -3L7 7Z');
      line('#82605A',.91,'M-7 7L-6 -3L0 -10L6 -3L7 7Z');
      line('#3D2C34',.69,'M-5 6V-3L0 -8L5 -3V6M-6 7H6');
      line(wet?'#FFBE64':'#8b5442',1.08,'M0 6V-5 M-3 -3L0 0 3 -3M-3 4L0 1 3 4');
      rect('#93664D',-7,7,14,.72);
    }
  });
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
   
   if(kind===8){
    if(z>inner[n]){inner[n]=z;innerX[n]=a[3]*w+b[3]*s+c[3]*t;innerY[n]=a[4]*w+b[4]*s+c[4]*t}
    continue;
   }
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
const inner=floats(),innerX=floats(),innerY=floats();
function shellMesh(innerLayer=false){
 const type=innerLayer?8:0;
 const profile=[[5,42,24,2],[8,46,26,2.15],[10,51,27.5,2.5],[12,60,30,3.2],[15,71,33.2,4],[18,77,35,4.9],[22,82,36.4,5.4],[26,85,37.5,5.95],[32,86.4,38.2,6.3],[43,87,38.85,6.5],[71,87.5,39.4,6.6],[114,87.5,39.5,6.6],[148,86.9,38.9,6.52],[158,86.4,38.2,6.3],[165,85.8,37.9,6.2],[170,84.3,37.3,6.1],[174,81.8,36.4,6],[176.5,78.5,35.1,5.9],[178,74,33,5.8],[178.5,70,31,5.8]];
 const n=108;
 const loops=profile.map(([y,w,d,e],j)=>{
  if(innerLayer){w-=4.65;d-=3.92;y+=3.05-11.55*soft(y,112,179);e-=.33;}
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
  if(last)link(last,row,0,type);
  last=row;
 }
 const origin=project(0,innerLayer?170:178.5,0,0,C);
 for(let j=1;j<=n;j++)tri(last[j-1],last[j],origin,0,type);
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
  const rack=tex('apse'+foe,150,150,4,()=>{
    rect(gradient(5,3,111,155,'#16151B','#332327','#130F18','#2E2223','#110E14'),0,0,150,150);
    glow(69,82,76,81,'#623C24',.32);
    for(let row=0;row<5;row++)for(let col=0;col<5;col++){
      at(19+28*col,19+28*row,1,1,()=>{
        // The opener and pass-throughs share this rear plane, but no guide line spans open cells.
        const socket='M-13.5 -11L-10 -13.6H10L13.4 -10.7V11L10 13.7H-10L-13.6 10Z';
        const bow='M-12 11L-11.2 -4Q-10 -9 0 -12Q10 -9 11 -4L12 11Z';
        fill('#0C0910',socket);
        line('#3F3435',.91,'M-12.7 -10V9L-9 12.6H9.8L13 10');
        fill(gradient(-11,-9,7,15,'#241F23','#19161D','#100D14','#1D151C'),bow);
        line('#372F34',.58,'M-11 4V-3Q-10 -9 -1 -11M2 -11Q9 -8 10 -5');
        for(const s of [-1,1])at(0,0,s,1,()=>{
          fill('#241C23','M-13 -11H-6L-10 -8L-12 -5Z');
          fill('#0D0A11','M-11 9L-7 5L-6 9H-4V11H-12Z');
          line('#322733',.55,'M-11 10L-7 7L-8 10L-5 11');
        });
        for(let j=0;j<13;j++){
          const x=-10+rnd()*17,y=-9+rnd()*15;
          line(j%2?'#5943444B':'#08050B8B',rnd()*.32+.2,'M'+x+' '+y+'l'+(-rnd()*2)+' '+(2+rnd()*3));
        }
        // Socket for the fork's pivot. Open cells stay low-contrast behind the blood.
        fill('#07060A','M-4 7L-2 5H2L4 7H2V9H-2V7Z');
        line('#403036',.61,'M-3.7 7L-1 9H2L3 8');
      });
    }
    for(let i=0;i<76;i++){
      const x=rnd()*149,y=rnd()*143;
      hatchRun(x,y,-3.5,6,3,1.23,.26,'#07050975',.55);
    }
    for(const [x,y,id] of pieces){
      const a=x+72,b=y-13,h=id===3?31:17,w=id===8?34:16;
      glow(a-2,b+1,w*1.54,h*1.36,'#040207',.87);
      glow(a,b+1,w,h,'#050307',.93);
      glow(a+9,b-11,w*.67,h*.8,'#832321',.15);
    }
    glow(17,131,43,42,'#944322',.127);glow(123,47,28,51,'#6c5463',.113);
    rect(gradient(0,0,149,0,'#0605097C','#05030700','#05040700','#05040980'),0,0,150,150);
  });
  billboard(-75,18,z,150,150,rack,2);
  for(let col=0;col<=5;col++){
    const x=-70+28*col,edge=col===0||col===5;
    prism(x-.61,22,z,.96,143,1.4,edge?0x645049:0x322936,2);
    for(let row=0;row<=5;row++){
      const y=23+28*row;
      const c=(edge||row===5)?0x634535:0x4e3833;
      const point=(u,v,h,k)=>project(x+u,y+v,z+h,0,0,k);
      for(let d of [-1,1]){
        quad(point(0,-2.4,1.3,.97),point(d*1.72,0,.5,d===1?.98:.42),
             point(0,2.4,1.36,.25),point(0,0,2.41,1.21),c,2);
      }
      rivet3(x,y,z+2.11,.62,0x694f39,2);
    }
  }
  for(const sign of [-1,1]){
    const x=74*sign;
    prism(x-1.2,21,z-1,2.52,142,4.1,0x514446,2);
    for(let j=0;j<5;j++){
      const y=37+28*j;
      prism(x-2,y-.78,z,4,1.92,3.6,0x654732,2);
      cable([[x-sign*1.2,y+5,z+3,.52],[x,y,z+4,1.3],[x+sign*1.6,y-6,z+3,.04]],1,0x9a6b41,2);
    }
  }
  prism(-72,166,z,144,2.6,half+18,0x211d22,2);
  for(let i=0;i<6;i++){
    const x=-70+28*i;
    prism(x-.64,165.71,z,1.22,.39,half+17,0x453637,2);
    prism(x-.51,165.71,4,.93,.42,7,0x765338,2);
  }
  for(const [y,h,col] of [[166,.51,0x8c6544],[166.61,.71,0x271c22],[167.49,.42,0x684030]]){
    prism(-70,y,19,140,h,1.4,col,2);
  }
}
function stand(x,bottom,w,id){
  const z=5-half,y=bottom;
  const flat=id===6||id===7;
  const span=flat?6:id===8?15.4:id===3?8.46:7.43;
  prism(x-span*.64,y-5.7,z,span*1.28,6.1,2.47,0x231823);
  prism(x-span*.66,y-5.2,z+1,span*1.32,.79,2.1,0x5c4539);
  const width=span+.8;
  for(const s of [-1,1]){
    const a=x+s*span*(id===8?.65:.76),b=x+s*(span-1.65);
    // A wedge in the plate, a cantilever and the claw that returns over the foot.
    rivet3(a,y-4.54,z+3,1.37,0x75422d,3);
    cable([[a,y-4.6,z+3,1.25],[a+s*1.18,y-4,z+5,.96],[a+s*1.2,y-2,z+12,1.11],
      [a,y-1.4,z+21,.76],[b,y-.53,-2,.95],[b,y-.43,5,.74]],1,0x4d342b,3);
    cable([[a,y-4.9,z+3,.53],[a+s*1.17,y-5,z+6,.45],[a+s*1.2,y-3.01,z+12,.37],
      [a,y-2.19,z+21,.18]],.3,0x674533,3);
    prism(a-1.04,y,z+2,2.05,1.14,half+1,0x59362e,3);
    cable([[a,y+1.4,.3,1.4],[a+s*1.05,y-.6,3,1.11],[a+s*.61,y-3.74,4.7,.87],
      [a-s*.67,y-5.1,5.55,.03]],1,0xa46e3e,3);
    rivet3(a,y+.22,5.7,1.28,0xb97d44,3);
    cable([[a,y+1.36,5.4,.9],[b,y+1.94,7.14,.7],[x+s*1.17,y+2.27,7.78,.22]],1,0x55322a,3);
  }
  prism(x-width,y-1.19,-5.96,2*width,1.09,12.84,0x160e19,3);
  prism(x-width+.3,y-.15,5.94,2*width-.6,1.16,1.34,0x815136,3);
  prism(x-width+.77,y-.23,7,2*width-1.54,.38,.47,0xc48a50,3);
  rivet3(x,y+1.29,7.27,1.43,0x7a4a36,3);
  prism(x-.43,y+.14,8.45,.86,2.05,.31,0xdaa468,3);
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
function inlay(id,profile,tube,pin){
  const on=([x,y,r],lift=0)=>{
    const j=Math.max(1,profile.findLastIndex(p=>y>=p[0])+1);
    const a=profile[j-1],b=profile[j]||a;
    const t=clamp((y-a[0])/(b[0]-a[0]||1));
    const k=i=>(a[i]||0)*(1-t)+(b[i]||0)*t;
    const u=clamp(abs(x-k(3))/k(1));
    const z=Math.sqrt(1-u*u)*k(2);
    return [x,y,z+lift,r];
  };
  const draw=(line,c,lift=.17,width=1)=>{
    tube(line.map(([x,y,r])=>on([x,y,r*width],lift)),1,c,4);
  };
  const leaf=(pts,c)=>{
    draw(pts,0x110914,.27,1.64);
    draw(pts.map(([x,y,r])=>[x+.28,y-.19,r]),c,1.25);
  };
  const gold=0xe4994b,ivory=0xffde96,ash=0x523c4a,dark=0x150918;
  const [y,w,z,x=0]=profile[0];
  // A ragged break in the rubbed gold lip recurs on each corresponding spout.
  for(const [a,b] of [[-.83,-.5],[.28,.73]]){
    const n=8;
    tube(Array.from({length:n+1},(_,i)=>{
      const k=a+(b-a)*i/n;
      return [x+w*k,y-.11,z*Math.sqrt(1-k*k)+.63,.21+.32*sin(i*PI/n)];
    }),.52,a<0?0xb37a42:0xffecac,5);
  }
  if(id===0){
    draw([[-7,-3,.01],[-4,-.4,.72],[-1,.17,.6],[1,-1,.1]],0x906481);
    draw([[-5,2,.29],[-3,3.3,.94],[.41,3,.12]],0x533551);
    leaf([[-9,-3.6,.11],[-7,1.8,.61],[-3,3.91,.49],[-.51,4.87,.01]],0xad6943);
  }else if(id===1){
    draw([[-6.6,-5,.09],[-8,-3.9,1],[-8.74,-2.6,.33]],0x916579);
    draw([[3.82,-5.1,.13],[5.4,-4.47,.86],[6.61,-2.65,.58]],0xff9452);
    for(let j=-1;j<=1;j++){
      leaf([[4.17*j-1.5,-2,.12],[4.17*j,-.67,.88],[4.17*j+1.6,-2.15,.07]],0xb57c3b);
    }
  }else if(id===2){
    for(const s of [-1,1]){
      leaf([[s*7.3,-2.61,.07],[s*6.2,1.14,.64],[s*1.1,4.66,.09]],s>0?0xf2945a:0x902b42);
    }
    draw([[-4,-4.1,.21],[-.4,-2.1,.76],[3.9,-4.24,.16]],dark);
  }else if(id===3){
    // A broken diagonal ridge with two rising flukes, pulled around the belly.
    draw([[-7.5,-12,.1],[-2.6,-9.6,1.54],[1,-9.43,1.21],[5.52,-10.54,.31]],0x1e0b1e,.54);
    leaf([[-6.8,-11.9,.14],[-4,-11.8,.8],[1.92,-10.74,.46],[5.89,-12.31,.11]],gold);
    draw([[1.9,-9,.22],[5,-7.74,.95],[7.67,-4.1,.02]],0xd16847);
    draw([[-5.1,-6.43,.33],[-.21,-6.49,1.5],[4.62,-7.06,.42]],dark,.35);
    leaf([[-6.4,-1.73,.12],[-1.9,-1.1,1.33],[3.44,-4.2,1.21],[5.11,-7.81,.02]],0x8b1f32);
    draw([[1.06,-1.12,.15],[3.86,-2.57,.79],[5.51,-5.3,.1]],0xf46640,1.56);
    draw([[-6.11,1.46,.12],[-2.14,2.41,1.56],[2.72,1.7,1.37],[6,-2.82,.13]],dark,.62);
    draw([[6.8,-3.3,.08],[8.43,-1.08,.58],[9.76,1.67,.16]],ivory,.41);
    draw([[8.56,.3,.48],[6.49,3.2,1.3],[3.91,9.08,.02]],0xe4894e,.63);
    draw([[-5,8.4,.34],[-2.22,8.1,1.26],[4.1,6.44,.05]],0x6c132b,1.13);
    leaf([[-6.3,16,.1],[-1.4,14.8,.91],[.62,13.66,1.07],[4.56,9.08,.07]],0x9f2736);
    draw([[2.61,9.51,.19],[5.76,11,.92],[4.16,15,.08]],0xfb9858,.8);
    draw([[-4,17,.3],[.46,17.75,.62],[3.6,17.21,.08]],gold);
  }else if(id===4){
    leaf([[5,-5.4,.1],[8.23,-4.36,.69],[9,-.2,.24]],0xbc8054);
    draw([[3.95,-4.4,.36],[6,-3.11,.63],[7,-2.31,.01]],0xf3b877);
    draw([[-1,6,.1],[2.46,4.6,1.52],[4,.72,.08]],dark);
  }else if(id===5){
    for(const s of [-1,1]){
      leaf([[s*8.7,-6,.31],[s*7.4,-3.95,.87],[s*7.34,2.74,.51],[s*4.4,6.15,.14]],s===1?ivory:0xa37b63);
      draw([[s*8.97,-1.19,.11],[s*8.27,3,.67],[s*6.63,4.77,.02]],0xc2d5b9);
    }
  }else {
    for(const s of [-1,1]){
      leaf([[s*19,-6,.14],[s*14,-5.12,1.1],[s*9,-5.66,.74],[s*5,-6,.12]],gold);
      draw([[s*17,4,.03],[s*14.5,1.61,1.08],[s*14.51,-2.5,.12]],0xff9557);
      draw([[s*2.44,.18,.21],[s*6.33,-2,.64],[s*8.77,-1.8,.09]],0xc33d32);
      draw([[s*3.11,6.49,.12],[s*7,7.71,.65],[s*10,6.38,.04]],gold);
    }
  }
}
function forge(x,y,id,f){
  const lip=[-5.5,-7,-8.1,-16.1,-7.7,-8.45,0,0,-8.3][id];
  const mouth=[6.8,7.45,10.35,10.1,7.7,10,0,0,22.6][id];
  const deep=[5.5,6,7.8,7.4,6.4,7,0,0,7.45][id];
  const basinX=id===0?-2:0,heel=id===3?23.12:11.68;
  const foot=[4.6,4.3,4,6.5,5,7,0,0,14.1][id];
  const baseX=[-1.37,0,.66,.3,0,0,0,0,.55][id];
  stand(x,y+heel,0,id);
  // y, horizontal radius, depth radius, lateral lean. Bowls are open at the top.
  const profile=[
   [[-4.9,6.8,5.4,-2],[-3.8,7.8,6.8,-2],[-.8,8.7,7.8,-1],
    [2,6.9,6.53,-1.1],[4,4.8,4.2,-1.2],[6,2.95,3,-2.46],[8.9,1.18,1.3,-2]],
   [[-6.67,7,6],[-5.61,7.5,6],[ -3.91,9.7,7.8],[-2.6,10.55,8.16],
    [-.4,10.66,8.1],[1.22,8.67,6.48],[2.8,5.42,4.35],[3.7,1.37,1.6],[9.63,1.18,1.48]],
   [[-7.63,9.7,7.6],[-6.5,10.26,8.24],[-4,9.57,8.55],[-.15,8.45,7.87],
    [2.31,6.92,6.37],[5.6,2.91,2.8,.5],[6,1.8,1.7,.6],[9.55,1.06,1.34,.7]],
   [[-15.8,10,7.33],[-14,9.43,7.9,.29],[-9.9,6.42,5.96,1],[-7.4,6.19,5.71,1.48],
    [-3.71,7.9,7.4,1.57],[.4,10.07,8.72,1.61],[6,10.7,9.12,1.4],
    [10,9.91,8.9,.97],[14,8.86,8,.1],[17.1,6.32,5.7,-.37],[19.6,3.47,4,-.34],[21.8,5,4]],
   [[-7.1,7.44,6.4],[-5.43,9.43,8.08],[-2.23,10.96,9.31],[.84,11.42,9.77],
    [4.63,10.05,8.75],[7.5,6.43,6.48],[9.27,3.26,3.5]],
   [[-8.04,9.88,6.98],[-6.89,10.29,7.21],[-4.23,9.52,7.65],[.36,9.43,7.51],
    [4.73,8.5,7.34],[7.41,5.88,6.62],[9.66,5.76,5.34]],
   null,null,
   [[-7.84,22.47,7.69],[-6.19,21.3,7.5],[-4.49,18.68,6.73],[-2.37,18.18,7.72],
    [.54,20.03,9.1],[3.33,19.1,8.97],[6.7,15.84,7.06],[8.98,11.6,6.23],[10.3,11.3,6.5]]
  ][id];
  const metal=0xb97342,patina=0x533136;
  const sides=[16,20,18,22,18,18,0,0,28][id];
  const dry=[0x283647,0x522d3b,0x4d1326,0x581e36,0x331d35,0x273344,0,0,0x4a1b2e][id];
  const wanted=[0xb6142f,0xbb1f2f,0xcb162a,0xac1830,0x991730,0xab1530,0,0,0xa61929][id];
  const tube=(nodes,r,c,n=7)=>cable(nodes.map(([i,j,k,w])=>[x+i,y+j,k,w]),r,c,4,n);
  const pin=(i,j,k,w,c)=>rivet3(x+i,y+j,k,w,c,4);
  const spin=(u,z,rows,n=20)=>hoops(x+u,z,rows.map(([a,...p])=>[a+y,...p]),4,n);
  // Directional enamel, bevelled facets and a narrow opposite rim.
  function wall(i,j){
    const [v,rx,rz,dx=0]=profile[j],a=TAU*i/sides;
    const s=sin(a),c=cos(a);
    const shine=clamp((s*A-c*B)*.69+(c*A+s*B)*.532);
    const groove=(j%3===2?.905:1);
    const f0=clamp((v-lip)/(heel-lip));
    const light=.36+.59*shine+.44*hilite(s,.62,.16)+.44*hilite(s,-.93,.18);
    const k=(.085+Math.round(light*groove*(1.13-.40*f0)*4)*.252)*(enemy?.97:1);
    return project(x+dx+rx*s,y+v,rz*c,0,0,k);
  }
  let prev;
  for(let j=0;j<profile.length;j++){
    const row=Array.from({length:sides+1},(_,i)=>wall(i,j));
    if(prev)for(let i=1;i<=sides;i++){
      const c=cos((i-.5)*TAU/sides);
      const wet=f&&c>-.08&&j<profile.length-(id===1||id===2?2:1);
      const col=wet?wanted:c<-.1?0x341c2b:dry;
      quad(prev[i-1],prev[i],row[i],row[i-1],col,4);
    }
    prev=row;
  }
  // The rim lines up with the original spouts and the simulated meniscus.
  spin(basinX,0,[
    [lip+1.63,mouth-.23,deep,0],
    [lip+1.03,mouth+.42,deep+.16,0x160b16],
    [lip+.52,mouth+.65,deep+.52,0x915338],
    [lip-.31,mouth+.49,deep+.33,id===2?0xb5352b:metal],
    [lip-.77,mouth,deep,0xffcf78],
    [lip-.63,mouth-1.14,deep-.83,0x804337],
    [lip+.49,mouth-1.2,deep-1.06,0x170813],
    [lip+.53,.01,.01,f?0xc10d26:0x0c0913]
  ],sides+4);
  spin(baseX,0,[
    [heel-2.55,foot-.86,3.33,0],[heel-2,foot+.4,4.44,patina],
    [heel-1.56,foot+.69,4.6,metal],[heel-.72,foot+.63,4.48,0x281522],
    [heel-.42,foot,4.25,0x80402d]
  ],16);
  inlay(id,profile,tube,pin);
  adorn(id,tube,pin,spin,x,y);
}
function adorn(id,tube,pin,spin,x,y){
  const gold=0xe5a64e,rust=0x844531,dark=0x150c19,pearl=0xffe2a9,iron=0x452b35;
  const rib=(pts,col,t=1,segments=7)=>tube(pts.map(([a,b,c,r])=>[a,b,c,r*t]),1,col,segments);
  if(id===0){
    // A raven beak folded from two different alloys. The aperture stays on the left.
    rib([[-1,4,5,.36],[3,.6,6,1.87],[6,-3.2,5,2.36],[11,-7.16,4,1.56],[13.22,-7.32,3,.21]],0xf0ab43);
    rib([[2,1.8,6,.74],[5,-1.4,6,1.06],[8.7,-3.43,5,1.21],[13.26,-7.3,3.07,.05]],0x37202e);
    rib([[3.8,-2,7,.37],[6.46,-4.25,6.65,.77],[11.25,-7.24,5,.66],[13,-7.44,4,.04]],0xffdf87);
    for(let j=0;j<3;j++){
      const h=3.3*j;
      rib([[-2,4-h*.36,6,.31],[-7,2-h,6,1.38],[-10.8,1-h,3.3,1.57],[-11.7+.82*j,-3-h,2.8,.1]],0x47516a);
      rib([[-8,2.4-h,6,.25],[-11,1-h,4,.49],[-11.8+.8*j,-3-h,3,.03]],0xae8a6b);
    }
    rib([[-9,-4,4,.55],[-3,-2,7.5,1.21],[3.5,-3.7,7.2,1.81],[6,-5.4,5,.2]],dark);
    pin(2.8,-2.05,7.4,1.84,0x5caaa8);pin(3,-2.7,8.83,.85,0xeefee3);
    rib([[-5,9.5,0,.64],[1,5.6,4,.9],[5,1.5,5.1,.36]],gold);
  }
  if(id===1){
    spin(0,0,[[-2,10.72,8.24,0],[-1.2,11.08,8.7,gold],[.2,11,8.58,0x5d2f2c],[.72,10.4,8.21,0xc3803e]]);
    for(const s of [-1,1]){
      rib([[s*9.7,0,1,1.11],[s*10.7,-5,2,1.41],[s*10.26,-8.7,3,.93],[s*9.24,-10.77,4,.06]],0xae6f49);
    }
    for(let j=-2;j<=2;j++){
      const u=j*5.14,h=4.31-2.11*abs(j),d=9.62-j*j*.53;
      const w=j===0?1.06:abs(j)===1?.82:.75;
      tube([[u*.8,-1.07,3,.89],[u*.94,-1.34,d-1,.67],[u,-1.45,d,.54]],.78,rust,7);
      pin(u,-1.45,d,1.16,j%2?rust:gold);
      rib([[u,-.74,d,.47],[u+.13,h-.44,d+.6,.4],[u,h+.58,d+.9,.59]],0x995529);
      spin(u,d+1,[[h,1*w,1,0],[h+.85,1.62*w,1.6,0xf0b957],[h+2.59,1.57*w,1.62,0xc4712a],
        [h+3.76,2.11*w,2,0xd58a3d],[h+4.18,2.09*w,2.04,0xffde84],[h+4.89,1.68*w,1.56,0x311824]],12);
      rib([[u-.87*w,h+3.8,d+2.69,.28],[u-.33*w,h+2.54,d+2.4,.33],[u-.78*w,h+1.15,d+2.48,.08]],dark);
      pin(u,h+5.21,d+1.1,.82*w,gold);
    }
  }
  if(id===2){
    // Mismatched fangs in front of the dark well. A curled tube returns to the foot.
    for(const s of [-1,1]){
      const h=s>0?4.65:.72;
      rib([[s*1.2,5.88,3,.5],[s*8.2,1.2,4,1.24],[s*10,-4,4,1.4],[s*12.67,-9,1.7,1.33],[s*12.24,-11.79,1,.06]],0x9e272d);
      rib([[s*12,-8,1.1,.1],[s*7.38,-6.7,6,2.35],[s*5,-5.74,7.95,2.55],[0,-4.37,9,.86]],dark);
      rib([[s*12,-9.7,2,.21],[s*7.38,-7.69,7.1,1.32],[s*4,-7.28,8.84,1.06],[0,-5.1,10.09,.25]],0x922427);
      rib([[s*6.41,-6.49,8.6,2.4],[s*5.42,-3.8,9.8,2.21],[s*4.4,-.75,9.54,1.51],[s*2.52,h,8.41,.05]],dark);
      rib([[s*6.4,-6.35,9.74,1.83],[s*5.51,-3.81,11.03,1.65],[s*4.39,-.95,10.74,1.17],[s*2.7,h-.31,10.17,.06]],pearl,1,6);
    }
    pin(0,-5.56,10.14,1.52,gold);
    rib([[2,4.43,3,1.04],[-2.5,6.17,3,1.11],[-6.94,5.87,3.18,1.22],[-8.4,7.41,4,.97],
      [-7.7,9.8,4.12,.86],[-4.81,9.8,4,.66],[-5,8.02,4,.04]],0x993b3a);
  }
  if(id===3){
    // A crooked, open thorn. The negative space between the two upper barbs is the mouth.
    spin(.79,0,[[-12.9,8.98,7.81,0],[-11.6,8.31,7.58,0xa16940],[-10.63,7.74,6.86,0x291524],[-9.87,7.34,6.1,gold]]);
    rib([[-11.6,-22.64,4,.08],[-10.7,-17,5,1.94],[-7.12,-12.8,6,2.29],[-4.6,-9.61,6.3,1.42],[3.21,-10.55,6.79,.04]],0x2d1221);
    rib([[-11.6,-22.18,4.64,.18],[-10.36,-17,7,.88],[-7.56,-13.18,8,.68],[-3.47,-10.83,7.4,.11]],0xca6741);
    rib([[3,-8,6,.27],[8,-12,4,1.61],[10.4,-19.3,3,.11]],0xb05f3b);
    rib([[3,18,6,.24],[-5,16.5,7,2.04],[-9.28,12.2,6,2.78],[-9.63,6,5.4,2.16],[-6.89,-2.77,5,2.73],[-6.38,-9.64,4.1,.07]],dark);
    for(let j=0;j<3;j++){
      const y=11.83-j*6.28,k=j<2?0:1;
      rib([[-13.42,y-8.02,4.22,.04],[-10.9+k,y-2.72,6.4,1.45],[-7.3+k,y,7.26,2.07],[-3.2+k,y+1.4,9.49,1.83],
        [1.2,y-.64,10.24,.92],[4-j,y-3.37,9.9,.08]],0x2f0c20);
      rib([[-13.49,y-7.86,5,.09],[-10,y-2.4,8.3,.76],[-6.7,y,9.12,.62],[-2.7,y+.8,11,.03]],0xae2b35);
    }
    rib([[-5.6,17,7,.52],[.17,18.11,6.8,1.88],[7.9,14.74,5.74,1.04],[10.5,8,6,1.64],[10.7,1.3,5,.18]],0xc27641);
    rib([[4.64,16.45,7,.31],[7.61,11.64,8.2,.93],[7.78,4.11,8.31,1.05],[6.51,.26,7.83,.06]],0xf7ac59);
    rib([[7.52,14.33,6,.14],[11.36,9.03,3,1.98],[12.7,5.01,3,.03]],0x8f3139);
    pin(1,17.97,7.83,1.85,rust);
  }
  if(id===4){
    for(const s of [-1,1]){
      rib([[s*3,8.43,6,.8],[s*9,5.1,6,1.61],[s*11.71,-.68,4,1.23],[s*9,-5,3,.02]],0x663839);
    }
    // Two foremost phalanges read against deliberate black gaps.
    const digits=[
      [[-7,6.7,5,.16],[-10.7,1.36,6,1.37],[-9.7,-3.68,6,1.15],[-10.5,-7.54,5,.07]],
      [[-2.8,7.68,7,.12],[-5.42,1.98,9.43,1.85],[-3.8,-3.15,9.72,1.64],[1.27,-5.35,8.86,.21]],
      [[2.63,7,8.6,.12],[.98,2.15,10.19,1.74],[3.45,-1.4,10.4,1.53],[6.6,-.81,9.68,.12]],
      [[4,6.9,7.1,.2],[7,4,8,1.34],[6,1.8,7.92,.19]]
    ];
    for(const [j,path] of digits.entries()){
      rib(path,dark,1.29);
      rib(path.map(([i,v,d,r])=>[i,v,d+1.57,r]),j<1||j>2?0xc59570:pearl,.99,6);
      for(const [i,v,d] of path.slice(1,-1)){
        pin(i,v,d+2.18,1.32,j===0||j===3?0xae8268:0xe4b479);
        rib([[i-1.26,v+.21,d+2.92,.27],[i,v+.42,d+3.38,.35],[i+1.2,v+.35,d+2.69,.13]],0x462035);
      }
    }
  }
  if(id===5){
    for(const s of [-1,1]){
      rib([[s*8.8,-6.5,4,.56],[s*10.5,-4.77,5,.82],[s*10.55,2,4,.67],[s*6.97,7.8,4,.3]],0xb88447);
      pin(s*9,3.5,5.64,1.47,gold);
    }
    // The guard sits in front of the liquid. Its broad facets share a single keel.
    const band=[[-6,-4.7,7.7],[-1.2,-5,9.4],[0,-6,9.4],[1.2,-5,9.4],[6,-4.7,7.7],
      [5.65,1.84,8.8],[3.98,4.21,9],[0,7.5,8.97],[-3.98,4.21,9],[-5.65,1.84,8.8],[-6,-4.7,7.7]];
    tube(band,1.26,dark,7);tube(band.map(([i,j,k])=>[i,j,k+.44]),.88,gold,6);
    // Triangles use the same camera as the bowl via a local plate.
    const center=project(x,y+.02,11.27);
    const point=([a,b,c])=>project(x+a,y+b,c+.36);
    for(let j=1;j<band.length;j++){
      const a=band[j-1],b=band[j];
      const colour=j<=2||j>=8?0x778c80:j<5?0xf8dab1:0xc3bc98;
      tri(point(a),point(b),center,colour,4);
    }
    rib([[0,-5.4,10,.4],[0,.21,11.98,.52],[0,7.15,9.49,.19]],0xf4e5ae);
  }
  if(id===8){
    // The wide urn has turned-under rams' horns, a folded skin and a high centre clasp.
    for(const s of [-1,1]){
      rib([[s*9,8,5,.13],[s*17.5,6,5,1.64],[s*22.4,1.5,4,2.6],[s*21,-3.1,5,1.9],[s*17,-4,6,1.15],[s*16,0,7,.05]],0xbf7441);
      rib([[s*19.65,5.2,6,.38],[s*21.2,1.28,6,1.12],[s*19,-2.65,7,.97],[s*17.92,-.11,7,.09]],dark);
      rib([[s*15,-3.5,7,.65],[s*18,-7.67,5,2.46],[s*23,-10.4,4,1.64],[s*25.46,-12.71,4,.06]],0x682039);
      rib([[s*14.6,-2,8,.39],[s*17.55,-5.1,7,1.12],[s*20.5,-7.7,7,.26]],0xd19156);
      for(let j=0;j<3;j++){
        const pos=3.82*j;
        rib([[s*(1+pos),7.1,8.65,.24],[s*(3.3+pos),5.4,9.53,1.74],[s*(5+pos),2.3,9.6,1.37],[s*(4.05+pos),-.58,9.16,.02]],j===0?iron:dark);
        rib([[s*(2.14+pos),6.71,10.19,.26],[s*(4+pos),4.22,11,.54],[s*(4.94+pos),1.8,11.2,.17]],0x93504a);
      }
      rib([[s*17.8,-4.66,5.86,.51],[s*10.31,-4,8.81,1.23],[s*2.48,-5.4,9.65,1.51],[0,-3.23,10.12,.82]],rust);
    }
    pin(0,-3.41,10.1,2.18,gold);
    pin(0,-3.41,11.85,1.12,0x6c2536);
  }
}
function sculpt(x,y,id,f){
 if(id!==6&&id!==7){forge(x,y,id,f);return;}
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
  // A deep hollow, a chipped inner bevel, then the narrow metal binding.
  hoops(0,0,[
    [12,44,24.5,0],[9,45.8,25.7,0x282828],[8.5,46.1,26.1,0x080808],
    [7.6,46.1,26.1,0x929292],[6.8,46.3,26.2,0x363636],
    [6.25,46,26,0x111111],[5.85,44.1,25.4,0x626262],
    [3,44.1,25.4,0x202020],[2,46.5,27,0x444444],[1.47,46.8,27.3,0xbcbcbc],
    [.8,46.8,27.4,0x131313],[-1.8,46.5,27.4,0x494949],[-2.6,45.8,26.7,0xe6e6e6],
    [-2.95,44.4,25.5,0x767676],[-2.9,41.7,22.8,0x383838],[-2.43,40,21.5,0xababab],
    [-2.2,39.4,20.45,0x626262],[.33,39.1,20.2,0x1b1b1b],[5.85,39,20,0x181818],
    [6.4,39,20,0x838383],[8.5,38,19,0x161616]
  ],7,96);
  for(let j of [-1,1]){
    for(let i=0;i<3;i++){
      const q=j*(.64+.105*i);
      const on=(t,y,r)=>[r*sin(t),y,(r-18)*cos(t)];
      const pts=[on(q,8.2,46.5),on(q,3.7,47),on(q+.03*j,-2,48.4),
        on(q+.034*j,-3.5,45.6),on(q+.014*j,-3.3,40.5),on(q,3,38.9)];
      cable(pts,.69,0x848484,6,6);
      rivet3(...pts[0],i===1?1.75:1.19,0xaeaeae);
    }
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
  if(foe)faded(.55,()=>at(26,12,.66,.72,handMark));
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
  const film=patinaMap(enemy),side=sideMap();
  buf.fill(0);
  for(let n=0;n<N;n++){
    const k=tag[n],q=4*n,front=near[n],z=depth[n];
    if(!k && front<-9000)continue;
    const x=(n%W+.5)/S-TX,y=((n/W|0)+.5)/S-TY;
    let r=opaque[q],g1=opaque[q+1],b=opaque[q+2];
    const fleck=hash(Math.floor(x*2),Math.floor(y*2),743)-.5;
    const stroke=(x+y*.663+fleck*.27+3000)%2.91;
    const cross=(x-y*.74+3000)%3.4;
    const bite=(stroke<.57?-.21:0)+(cross<.55?-.107:0);
    if(k===6||k===7){
      // No constant rim around the mouth. The key skips the centre of the lip.
      const edge=z-Math.min(depth[n-3],depth[n+3],depth[n-3*W],depth[n+3*W]);
      const worn=.99+.19*fleck+bite;
      const angle=x+.18*y+.38*fleck;
      const glint=hilite(angle,24,9)+.83*hilite(angle,-39,6.6)+.5*hilite(angle,-18,1.42);
      let m=r;
      if(k===7){
        const top=y*C-z*D;
        const face=soft(y*D+z*C,-1,12);
        const band=hilite(top,2.2,3.2)*face;
        m=(m*(.39+.73*glint+.09*face)+band*(21+121*hilite(angle,23,3)+61*hilite(angle,-34,1.25)))*worn;
        m+=glint*hilite(top,-2.59,.42)*71;
        if(edge>11)m*=.68;
        const candle=(.92*hilite(angle,-27,20)+.68*hilite(angle,36,10)+.29*hilite(angle,3,35));
        m+=candle*(177*hilite(top,-2.81,.43)+57*hilite(top,-2.05,1.5)+57*hilite(top,5.6,.51))*worn;
      }else{
        m=(m<51?m*.38:m<112?m*.68:m*1.27)*worn*(.81+.37*hilite(y,14,18));
        if(edge>5.2)m*=.31;
      }
      r=g1=b=Math.round(m/13)*13;
    }else if(k===4||k===5){
      const sep=n+S*W, groove=z-depth[n-3]>2.54||z-depth[sep]>3.6;
      const hatch=(r<143&&cross<.67&&stroke<1.85);
      const scale=(r>g1*2.3?1.12:1.19)*(groove?.81:hatch?.71:1);
      r=(r-4)*scale+3;g1=(g1-4)*scale+3;b=(b-4)*scale+3;
      if(k===4&&(z-depth[n+S]>5||z-depth[n-S*W]>5)){r*=.77;g1*=.77;b*=.8}
    }else if(front>-9000&&!state.bare&&z<=front-.04){
      const nx=normalX[n],ny=normalY[n],nz=Math.sqrt(Math.max(0,1-nx*nx-ny*ny));
      const vx=y*D+front*C,u=x*A+vx*B,v=y*C-front*D,w=-x*B+vx*A;
      const iw=inner[n],solid=iw<-9000;
      const width=solid?clamp((front-far[n])/17)*18:Math.max(0,front-iw);
      const path=clamp((width-3.7)/12);
      const zx=abs(u),vertical=soft(v,11,37)*soft(v,174,140);
      const sideplane=zx>66+19*abs(w)/half&&v>17;
      const texel=sideplane?side:film;
      const tx=sideplane?(w*39/half+44)*3:(u+94)*3,ty=(v+(sideplane?0:2))*3;
      const id=((ty|0)*texel.w+(tx|0))*4;
      const pix=texel.d;
      const pigment=(pix[id]+pix[id+1]+pix[id+2])/3||0;
      const drag=noise(u*.085+w*.094,v*.064,311)-.5;
      const soot=.76+.18*fleck+.29*drag+bite;
      const cut=soft(zx,42,80);
      const grime=(pix[id+3]||0)/255*(.19+.58*cut+.18*soft(v,157,174));
      const curvature=1-nz;
      const incidence=Math.min(1,abs(nx)+abs(ny)*.7);
      const protect=k===3?.34:1;
      let reflected=0;
      // The mould seam and the broken caustic at the second, interior contour.
      const innerWall=innerX[n]+.026*drag+.009*fleck;
      const innerEdge=solid?0:hilite(abs(innerWall),.89,.092)+hilite(innerY[n],.847,.102);
      const outerEdge=near[n-3]<-5000||near[n+3]<-5000||near[n-3*W]<-5000||near[n+3*W]<-5000;
      const bevel=nx+.029*drag+.008*fleck;
      const high=hilite(v,37,56),low=hilite(v,139,51);
      const flutes=hilite(bevel,-.65,.12)*(.54+high)+hilite(bevel,.734,.076)*(.5+low);
      const fire=hilite(bevel,.53,.117)*high+hilite(bevel,-.82,.069)*low;
      const ribbon=hilite(bevel,-.617,.031)+hilite(bevel,.53,.024)+hilite(bevel,.84,.033);
      reflected+=(flutes*67+fire*86+ribbon*121+innerEdge*102)*(.34+.53*vertical+.43*high);
      const bevelLight=hilite(zx,83.5,5.6)*(19+28*high+29*low);
      const rail=w/half+.015*drag+.008*sin(.09*v+u*.71);
      if(sideplane)reflected+=bevelLight+hilite(rail,.61,.044)*(83+92*high)+hilite(rail,-.653,.033)*94;
      reflected+=pow(curvature,3.5)*(46+87*high+95*low);
      if(outerEdge)reflected+=42+66*high;
      const foot=soft(v,154,174),upper=soft(v,44,14);
      const ridge=ny+.013*drag+.0035*fleck;
      const shoulder=(.21+.82*hilite(u,37,52)+.64*hilite(u,-53,24));
      reflected+=upper*shoulder*(22+80*hilite(ridge,-.55,.32)+137*hilite(ridge,-.382,.061));
      reflected+=foot*(19+104*hilite(ridge,.51,.152)+87*hilite(ridge,.32,.034)+66*hilite(v,174.6+drag,.69))*
          (.25+.64*hilite(u,33,49)+.74*hilite(u,-57,22));
      // Broad broken reflection of the ribbed arch. It grazes the shoulder and retreats.
      const arc=u+.35*v+.0056*(v-46)**2+drag*1.24;
      const window=hilite(v,49,62)*soft(zx,38,59)*soft(w,11,33);
      reflected+=window*(hilite(arc,82,12)*58+hilite(arc,73,2.6)*74+hilite(arc,69,.88)*115);
      const lake=soft(v,142,175)*hilite(u,-36+2.4*drag,24);
      reflected+=lake*hilite(v,172,.88)*103;
      const short=hilite(v,38,50)+hilite(v,134,31)+.37*hilite(v,89,35);
      const flash=hilite(u,-49,25)+.69*hilite(u,31,46);
      const slant=u+4.9*drag+1.5*sin(v*.117);
      reflected+=cut*short*(hilite(slant,-77,1.19)*116+hilite(slant,81,1.24)*135);
      reflected+=foot*flash*(58*hilite(v,172.5,.93)+139*hilite(v,176.5+drag*.8,.85)+76*hilite(v,166,.47));
      reflected+=upper*hilite(v,20.8+drag*2,.84)*112*flash;
      reflected+=.72*window*(53*hilite(arc,82,9)+72*hilite(arc,70,2.7));
      const notch=.58+.36*hilite(v,70,26)+.23*hilite(v,125,16)+.17*fleck;
      reflected+=124*short*notch*hilite(bevel,-.493,.03)*cut;
      reflected+=foot*(23*hilite(v,171,4)+75*hilite(v,176.13+.48*drag,.35))*(.3+flash);
      const cove=abs(u)-.37*sin(v*.09)+.1*fleck;
      const shard=soft(v,16,26)*soft(v,94,36);
      const nick=soft(v,91,113)*soft(v,168,143);
      const flake=hilite(v,32,14)+hilite(v,68,22)+.61*hilite(v,130,33);
      const strip=abs(nx)-.042*sin(v*.079)-.023*drag;
      const reflect=hilite(strip,.338,.049)*shard+hilite(strip,.761,.018)*nick;
      reflected*=.8+.27*soft(cove,62,86);
      reflected+=cut*reflect*141+165*hilite(cove,80.7,.57)*flake;
      reflected+=126*hilite(v,24.6+2.1*drag,.89)*hilite(u,43,23);
      reflected+=foot*(166*hilite(v,175.74+.32*drag,.49)+77*hilite(v,172.43,.31))*(.48+flash);
      const frost=pow(clamp((reflected-34)/107),1.75);
      const spec=Math.min(244,Math.max(0,reflected*(.15+soot)+frost*28))*protect;
      // Refract the rear board and the foot. Never offset live cup and blood pixels.
      let power=(.17+.54*path+.37*curvature)*incidence*protect;
      if(power>.032){
        const offset=S*(width*.59+curvature*6+foot*2.5);
        const j=n-Math.round(offset*nx)-Math.round(offset*ny)*W;
        if(j>=0&&j<N&&tag[j]&&tag[j]!==6){
          const a=4*j,light=(opaque[a]*.35+opaque[a+1]*.48+opaque[a+2]*.17);
          r+=power*(light-r);g1+=power*(light-g1);b+=power*(light-b);
        }
      }
      const shadow=(1-path*.52)*(1-.45*curvature)*(1-.39*upper);
      if(k===3){r*=.91;g1*=.88;b*=.84}
      else if(k===2){r*=.82;g1*=.80;b*=.84;}else {
        r=g1=b=(r+g1+b)/3*(.72+.09*fleck+.13*bite)+.7;
      }
      const dye=(1-grime*protect)*(1-spec/271)*shadow;
      const white=spec*(1-grime*.52)+grime*protect*pigment*.777;
      r=r*dye+white;g1=g1*dye+white;b=b*dye+white;
    }
    const delta=(9*fleck+6*bite)*(k===4||k===5?.58:1);
    buf[q]=r+delta;buf[q+1]=g1+delta;buf[q+2]=b+delta;buf[q+3]=255;
  }
  tileG.putImageData(frame,0,0);
}
 
const slabs=new Map();
function model(foe){
 const key=[state.yaw,settings.pitch,foe].join('/');
 if(slabs.has(key))return slabs.get(key);
 enemy=foe;
 near.fill(-10000);far.fill(10000);depth.fill(-10000);
 tag.fill(0);opaque.fill(0);seed=3726;
 inner.fill(-10000);shellMesh();shellMesh(true);rear();
 const pieces=items(foe);
 backboard(pieces,foe);
 pieces.forEach(item=>sculpt(...item));
 wetMetal(foe);
 neck();ironwork();glassPass();
 const image=plate(W,H);image.getContext("2d").drawImage(tile,0,0);slabs.set(key,image);return image;
}
const pitch=2,study=plate(1024,576);
const inkG=study.getContext('2d',{willReadFrequently:true});
const printColors=[
 '040306','08090e','100e15','17191f','242028','0e1016','171620','21232a','252932','383640','190d14','09060c','10090e','170b10','211016','2b1117','391619','461b1a','59201a','682917','7c301d','95421b','b35a25','dea14a','0a070d','0e0a10','17111a','231921','34212a','452a30','63363a',
 '101013','18171b','222127','2d2b30','423e41','575353','716b68','858583','9c9d9c','b5b5af','d6d6d0','ebece3','ada598','ddd2b9',
 '130914','24081b','400c22','690b20','931128','ba1523','ce222b','ee352a','fa5b36','ff804b','ffaa6d','230c19','360e1d','511425','6b1928','892031','aa2c34','c8443b','e36341','fa9556',
 '251417','38201d','4a2a21','613829','84503a','ac7348','cd955e','e9b775','f9da98','ffedbc',
 '342029','543743','754c4d','9e695f','bd8978','d5a17d','c1ac90','e2cc9c',
 '15202b','293840','425459','71827a','98b2a2','c5dbbb','0e1419','182029','242e34','34444b','495f62','66807b','8d9f8f','bcc7a5','e1e5bf'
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
function hinge(x,y,k,side){
 at(x,y,k,k,()=>{
  fill(ink,'M-6 0L-2 -4 0 -6 2 -4 6 0 2 4 0 6 -2 4Z');
  line(side?'#AA6741':'#69404A',1.25,'M-4 0L0 -4 4 0 0 4Z');
  fill('#422627','M-3 0L0 -3 3 0 0 3Z');
  fill(side?'#EDB473':'#916354','M-1 -1L1 -2 2 0 0 2Z');
  rect('#201323',-1,0,1.4,2);
 })
}
// One unit is a composition pixel. The hands, table, hearts and flasks share a fixed 16:9 stage.
const WIDTH=512;
const setplate=plate(1536,864),wood=setplate.getContext('2d');
let left,right,sceneryKey='';
function geometry(){
 S=4;W=224*S;H=232*S;N=W*H;frame=surfaces[S];buf=frame.data;
 const yaw=state.yaw*rad,elevation=settings.pitch*rad;
 A=cos(yaw);B=sin(yaw);C=cos(elevation);D=sin(elevation);half=settings.width/2;
 const h=178.4*C,delta=settings.space/2;
 left={x:WIDTH/2-delta,y:72,s:1,d:1,foot:72+h};
 right={...left,x:WIDTH-left.x,d:-1};
}
const routes=[[],[]];
function lipRoute(id,source){
 const length=source.length-1,pts=[];
 let dist=0;
 for(let i=0;i<=length*28;i++){
  const n=Math.min(length-1,Math.floor(i/28)),h=i/28-n;
  const a=source[Math.max(0,n-1)],b=source[n],c=source[n+1],d=source[Math.min(length,n+2)];
  const p=b.map((v,j)=>v+(h*.5)*((c[j]-a[j])+h*((2*a[j]-5*v+4*c[j]-d[j])+h*(3*(v-c[j])+d[j]-a[j]))));
  if(i){
   const [X,Y,Z]=pts[i-1].p;
   const ds=Math.hypot(p[0]-X,p[1]-Y,p[2]-Z);
   dist+=ds;
  }
  pts.push({p,dist});
 }
 for(const v of pts)v.s=v.dist/dist;
 const lower=id>=2&&id<=5,foe=id>=6;
 const end=pts[pts.length-1].p,sign=Math.sign(end[0]-pts[0].p[0]);
 routes[foe?1:0].push({id,pts,lower,sign,end});
}
// Coordinates are in the bottle's own frame. Each notch hangs directly over the receiving opening.
lipRoute(0,[
 [-5.65,34.04,3.33],[-8.06,33.94,4.81],[-10.06,35.34,5.74],[-11.22,39.15,5.89],[-10.89,42.2,5.67],[-12.19,46.35,4.39],[-13.5,49.64,3.42],[-16.8,52.5,3.1],[-18.33,55.44,2.78],[-22.8,57.94,2.3],[-24.95,61.18,1.84]]);
lipRoute(1,[
 [6.24,34.06,3.55],[8.58,33.83,4.84],[10.36,35.82,5.61],[11.56,40.19,5.69],[11.24,44.17,4.86],[12.32,47.31,3.26],[14.66,49.95,3.41],[17.08,54.63,2.7],[21.72,57.65,2.3],[23.62,61.65,1.98]]);
lipRoute(2,[
 [-32.92,85.25,2.4],[-34.83,85.16,3.03],[-36.41,87.08,3.87],[-38.24,91.24,3.57],[-42.83,94.25,3.28],[-46.23,94.91,2.92],[-50.75,97.82,2.63],[-54.52,99.83,1.4]]);
lipRoute(3,[
 [-23.16,85.16,2.35],[-21.54,85.24,3.24],[-19.85,86.74,3.19],[-17.75,90.64,2.9],[-14.37,92.48,3.14],[-10.23,93.27,2.85],[-7.17,96.21,2.4],[-4.41,97.94,1.55]]);
lipRoute(4,[
 [20.67,84.1,3.17],[18.45,84.28,3.91],[16.93,86.29,4.36],[15.85,90.05,3.12],[12.37,92.75,3.44],[7.83,94.63,3.01],[4.81,97.64,1.85]]);
lipRoute(5,[
 [35.49,84.15,3.02],[37.27,84.27,3.9],[39.19,86.75,4.29],[40.68,91.61,3.12],[44.29,95.12,3.55],[46.53,99.8,3.41],[50.4,103.61,2.79],[51.66,107.07,2.17],[53.91,110.8,1.67]]);
lipRoute(6,[
 [-35.27,56.44,2.15],[-37.47,58.14,2.7],[-38.76,62,3.26],[-38.23,67.3,3.2],[-40.83,71.11,3.31],[-45.49,74.06,2.68],[-47.1,77.6,2.55],[-51.33,80.82,2.19],[-52.82,84.14,1.54]]);
lipRoute(7,[
 [6.89,56.54,1.19],[9.8,58.3,2.07],[10.27,61.05,2.95],[11.45,65.83,3.04],[15.11,68.74,3.1],[17.76,73.26,2.89],[21.72,76.12,2.14],[24.3,80.75,1.46]]);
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
 });
}
function chapel() {
  rect('#070509',0,0,512,288);
  // Very distant smoke through a slit in the apse.
  glow(255,166,183,180,'#69251E',.83);
  glow(258,140,43,128,'#943021',.47);
  for(let d of [-1,1])at(256,0,d,1,()=>{
    for(let i=0;i<6;i++){
      const w=9+i*12.3,h=51-i*16;
      const p='M0 '+h+'C'+(w*.44)+' '+(h+20)+' '+w+' '+(h+29)+' '+w+' 127V222H150V-4H0Z';
      fill(i%2?'#120B10':'#0A070C',p);
      line(i<3?'#69241A':'#34141B',.8,p);
      line('#11080C',1.8,'M'+(w+4)+' 217L'+(w+1)+' 99 0 '+(h+11));
      line('#49221D',.65,'M'+(w+4)+' 134L'+(w+4)+' 201');
    }
    for(let i=0;i<23;i++){
      let x=3+rnd()*69,y=151+28*rnd(),len=38*rnd();
      fill('#0B060ABB','M'+x+' '+(y-len)+'l'+(-1-rnd()*4)+' '+(len+8)+'v83h9V'+y+'Z');
      if(i%4===0) rect('#8C341C',x-1,y,.6,rnd()*9);
    }
    glow(122,81,93,104,d>0?'#49212C':'#632625',.61);
    // Two broken arcades seen grazing the edges of the frame.
    for(let j=0;j<4;j++)at(120,25,1+j*.13,1+j*.1,()=>{
      const bow='M-74 135L-74 73C-74 13 -31 6 4 -42C28 -6 75 13 77 66L77 151';
      line('#050407',8,bow);line(j%2?'#34151A':'#21101A',1.3,bow);
      line('#040307',.74,'M-77 99L-77 58Q-74 23 -46 7M44 -2Q80 25 80 53');
    });
    glow(214,160,44,79,'#893313',.71);
    glow(120,30,95,53,'#370E18',.72);
    // Gradual opening of the dark behind the suspension points.
    glow(118,34,44,42,'#7F1B1F',.31);
    for(let i=0;i<212;i++){
      const x=rnd()*237,y=rnd()*180;
      line(i%5?'#04030984':'#DB784520',rnd()*.62+.24,'M'+x+' '+y+'l'+(-.56*(i%18))+' '+(i%18));
    }
  });
  for(let i=0;i<330;i++){
    const x=34+rnd()*442,y=rnd()*205;
    if(abs(x-256)>29&&abs(x-256)<140&&y>61)continue;
    rect(i%7===0?'#9A492B88':'#5C2B23AA',x,y,.33+rnd()*.64,rnd()*1.45+.4);
  }
  rect(gradient(0,128,0,206,'#04030700','#09050842','#070507FE'),0,128,512,80);
}
function roots(d) {
  // The path on the lit side is cut back into the black silhouette.
  at(d===1?0:512,0,d,1,()=>{
    const bough=(shape,light,dust)=>{
      fill('#050407',shape);
      line('#36191C',1.19,light);line('#6E3726',.48,dust);
    };
    bough('M0 0H99Q50 6 43 27Q36 40 38 55L26 42Q20 59 26 82L43 105L28 98Q15 114 23 134Q24 145 6 169L0 205Z',
          'M14 153C36 107 4 98 15 69L21 50 M23 81Q15 49 31 34L35 43M38 28Q42 13 61 8',
          'M16 129L13 111L16 105M20 62L22 50 29 39 M36 41L38 32 46 22');
    bough('M9 -3H126Q81 7 70 22Q60 34 70 43Q48 32 76 8Q59 14 51 32L43 64L60 81Q28 71 35 43L48 12Z',
          'M35 45Q32 62 49 74M43 39Q49 11 73 9M65 38Q51 18 94 6',
          'M46 72L39 64 36 56M61 30L61 24 67 17 M69 10L63 13');
    bough('M123 0H239L250 7L259 19L254 51L233 102Q231 58 203 54L230 56Q219 31 197 26Q183 24 182 42Q171 19 202 21L176 11Z',
          'M168 5Q215 9 236 48M179 31Q179 19 201 23M232 91Q232 64 247 43',
          'M209 17L218 23 230 41M181 34Q181 25 187 24M234 72L238 60 241 58');
    bough('M1 20Q2 51 47 61Q64 64 82 35L79 24Q89 32 79 49L69 63L51 74L24 77L0 103Z',
          'M12 44Q55 88 81 37M23 79L57 71 69 63',
          'M36 59Q49 66 57 62M68 57L73 51');
    for(const [x,y,n] of [[84,-2,6],[204,-2,d===1?10:8],[23,66,8],[47,-2,8]]){
      for(let j=0;j<n;j++){
        const cx=x+1.35*sin(.36*j),cy=y+5.72*j;
        g.beginPath();g.ellipse(cx,cy,j%2?1.1:2.2,3.84,.17*sin(2*j),0,TAU);
        g.lineWidth=2.23;g.strokeStyle='#060408';g.stroke();
        ring('#4A2620',.54,cx,cy,j%2?.83:2.1,3.57,.38,2.7);
        if(j%2===1)rect('#92503488',cx+.6,cy+1,.6,1);
      }
    }
  });
}
function thurible(){
  at(256,-4,1,1,()=>{
    for(const d of [-1,1])at(0,0,d,1,()=>{
      line('#0A050A',2,'M28 0Q22 22 4 38M10 0L0 24');
      line('#653322',.68,'M29 2Q22 22 4 38');
      fill('#090508','M0 13L5 29L18 35L11 49L6 51L4 58L0 68Z');
      line('#63301F',1,'M0 20L4 33L15 36L9 46L5 46L3 56L0 64M9 33L22 27Q22 40 11 43');
      line('#9D562F',.68,'M4 31L1 19M13 37L10 42M5 49L4 55');
      fill('#411A19','M0 29L6 39L0 55Z');
      line('#98502E',.68,'M0 33L4 39L0 50');
    });
    fill('#120811','M0 34L2.68 39L0 48L-3 39Z');
    rect('#985332',-.4,54,.8,4);
  });
}
function tallow(x,y,s) {
  at(x,y,s,s,()=>{
    glow(0,-4,28,46,'#9A3413',.43);
    glow(0,-2,14,16,'#FA7821',.42);
    fill('#190B0E','M-6 -1L-3 0L1 -2L5 0L6 54L-7 53Z');
    fill(gradient(-4,0,3,0,'#3B1A17','#7B311B','#622418','#2C1111'),'M-4 1L0 -1L4 1L4 40L1 35L-5 40Z');
    fill('#9F5326','M-5 0Q0 3 4 0L3 13L1 4L0 7L-2 5L-3 19Z');
    line('#491314',1.4,'M0 1L-1 -6');
    line('#DC812C',.83,'M-5 1L-2 3L4 1M-4 3L-3 12');
    fill('#B85118','M-1 -2Q-5 -4 1 -13Q0 -10 2 -8Q4 -2 -1 -2Z');
    fill('#FFBF53','M-1 -3L0 -9L1.5 -4L1 -2Z');
    glow(-1,-4,4,8,'#FFD061',.36);
  });
}
function altarLight(){
  // Foreground reflected fire and the two interrupted circles on dark wood.
  glow(255,244,68,21,'#E26A18',.35);
  for(const d of [-1,1])at(256,246,d,1,()=>{
    glow(160,14,77,10,'#CB5318',.31);
    glow(221,-23,50,17,'#D56117',.31);
    for(let i=0;i<160;i++){
      const x=rnd()*220,y=x<32?rnd()*39-21:9+rnd()*12;
      rect(i%3?'#2B0F1669':'#F699364F',x,y,.8+7*rnd(),.4+rnd()*.45);
    }
    line('#B35525',.65,'M30 16L65 19 80 18 M201 14L228 12M4 -2L16 -1M4 -5L8 -5');
    fill('#080507','M21 32L123 24L167 26L222 12L252 10L261 41H13Z');
    line('#4C2119',1,'M47 31L123 25L167 27L234 11M198 28L239 14L258 15');
    for(const [x,y,k] of [[191,23,1],[204,20,.8],[214,19,1],[222,18,.7],[234,15,1]]){
      ring('#060407',4,x,y,7*k,3*k);
      ring('#6F3822',.88,x,y,7*k,3*k,3.01,5.94);
      rect('#AE6933',x-3,y-3,2,.54);
    }
  });
}
function choir(){
  rect('#050407',0,0,512,288);
  glow(256,132,224,162,'#242332',.85);
  glow(250,143,93,109,'#36303B',.97);
  glow(257,175,53,37,'#823624',.57);
  // Sagging tracery. Each aperture hides a differently leaning second row of ribs.
  for(const sign of [-1,1])at(256,0,sign,1,()=>{
    for(let i=0;i<4;i++)at(i*12,23-i*13,1.03+i*.035,1,()=>{
      const arch='M0 13Q20 55 17 97L18 167H92V-22H0Z';
      fill('#0C0911',arch);line(i===0?'#493439':'#262332',.96,arch);
      line('#08060A',.64,'M1 13Q15 58 15 89L16 162');
      line('#71402B',.4,'M13 58L17 82V111');
    });
    for(let j=0;j<28;j++){
      const x=1+32*rnd(),y=147+44*rnd(),len=5+rnd()*31;
      fill('#0E0B12','M'+x+' '+(y-len)+'l-2 '+len+'v80h6V'+(y+1)+'Z');
      if(j%5===0)rect('#804028',x-1,y-7,.67,3.4);
    }
    glow(112,45,113,84,sign<0?'#683328':'#36394E',.81);
    glow(120,29,56,43,sign<0?'#974022':'#77312F',.53);
    for(let j=0;j<6;j++)at(122,-26,1+j*.06,1+j*.04,()=>{
      const ribs='M-70 110L-69 85Q-63 36 0 0Q53 23 68 83L69 113';
      line('#08060B',4.6,ribs);
      line(j%2?'#2A1921':'#31212A',.91,ribs);
      line('#110D14',1.1,'M-64 82Q-63 43 -44 36M57 55Q66 66 67 92');
    });
    for(let j=0;j<107;j++){
      const x=rnd()*232,y=rnd()*119,r=rnd()*14;
      line(j%6?'#05050886':'#7F513726',.32+.75*rnd(),'M'+x+' '+y+'l'+r+' '+(-r*.89));
    }
    glow(230,141,53,89,'#85401D',.5);
    glow(214,180,65,80,'#D84414',.38);
    glow(192,94,51,77,sign>0?'#262337':'#4B1A1B',.4);
    // Ink columns fade into smoke instead of crossing a flat horizon.
    for(let i=0;i<17;i++){
      const x=170+rnd()*74;
      fill('#09060A4F','M'+x+' 202l'+(rnd()*4-2)+' -116 4 -12 4 136Z');
    }
  });
  rect(gradient(0,137,0,213,'#05040700','#08040944','#080509EE'),0,137,512,77);
}
function oculus(){
  // A dim, pierced censer with offset ribs. Its empty centre is a slit, not an actor.
  at(256,0,1,1,()=>{
    for(const s of [-1,1])at(0,0,s,1,()=>{
      const r=s>0?14:12;
      for(let j=0;j<8;j++){
        const x=r*(1-j*.09),y=j*4.73;
        ring('#080608',1.48,x,y,j%2===1?.73:1.57,3.45);
        ring('#67422F',.68,x,y,j%2===1?.69:1.59,3.31,2.35,4.34);
      }
      const shadow='M0 0H5L3 20L9 32L18 28L14 39L12 48L5 56L0 76Z';
      fill('#0B070B',shadow);
      line('#543123',1.1,'M3 11L2 24 9 34 15 30 12 42 9 49 5 53 0 70');
      fill('#3F1D1D','M0 26Q14 38 1 55L0 58Z');
      fill('#150B11','M0 32Q8 39 0 54Z');
      line('#99542C',.65,'M2 22L4 29 10 39 13 37M6 47L2 56 1 63');
      line('#613923',.84,'M2 27Q3 36 9 39L13 35 21 23 17 35 12 39M4 50Q9 54 17 38');
      line('#B06C39',.46,'M12 39L16 36 19 31M9 42L8 47 5 49M2 16V21');
      for(let j=0;j<5;j++){
        const y=34+6*j;
        line('#815136',.63,'M'+(7-.87*j)+' '+y+'l2 -1');
      }
      line('#0B090C',1.28,'M18 38Q18 48 14 61L12 66');
    });
    fill('#7C2B19','M0 33L2 42L0 50L-1 43Z');
    rect('#C84D22',-.12,38,.53,4);
    line('#6F4634',.73,'M0 7V25M0 64V76');
    oval('#572421',0,78,1.11,1.67);
  });
}
function bracken(sign){
  at(sign===1?0:512,0,sign,1,()=>{
    const old=seed;seed=sign===1?337:1348;
    // A dry, tapering stroke follows an arc. Never repeat the same branching silhouette.
    const root=(pts,r,side=1)=>{
      const contour=[],lower=[];
      for(let j=0;j<pts.length;j++){
        const [x,y,w]=pts[j],a=pts[Math.max(0,j-1)],b=pts[Math.min(pts.length-1,j+1)];
        const n=Math.hypot(b[1]-a[1],b[0]-a[0])||1;
        const u=-(b[1]-a[1])/n*r*w,v=(b[0]-a[0])/n*r*w;
        contour.push([x+u,y+v]);lower.push([x-u,y-v]);
      }
      const d=path=>'M'+path.map(p=>p.join(' ')).join('L');
      fill('#070508',d(contour.concat([...lower].reverse()))+'Z');
      const lit=side>0?contour:lower;
      line('#29141A',.9,d(lit));
      for(let j=1;j<pts.length;j++){
        const a=lit[j-1],b=lit[j];
        line(j%3===0?'#733721':'#4B2420',.35+rnd()*.43,d([a,[a[0]+.64*(b[0]-a[0]),a[1]+.64*(b[1]-a[1])]]));
      }
    };
    root([[0,12,1],[24,40,.8],[31,71,.58],[22,88,.42],[6,96,.24],[2,109,.12],[12,119,.01]],12);
    root([[35,-9,1],[30,23,.68],[37,47,.55],[47,59,.33],[62,61,.21],[80,45,.045]],10,-1);
    root([[3,94,1],[15,111,.56],[16,128,.36],[9,139,.25],[0,133,.04]],8,-1);
    for(let j=0;j<4;j++){
      const x=29+j*7.4,y=4+rnd()*22;
      root([[x,-3,.9],[x+1,y,.65],[x-6,y+19,.47],[x-3,y+29,.23],[x+7,y+43,.04]],4.7,j%2?1:-1);
    }
    for(let j=0;j<3;j++){
      const x=162+j*8.4,k=rnd()*10;
      root([[x,-4,1],[x+18,14+k,.84],[x+21,29+k,.53],[x+15,39+k,.37],[x+11,38+k,.1]],4.4,-1);
    }
    root([[227,-12,1],[204,18,.78],[197,38,.56],[204,51,.43],[218,58,.26],[221,73,.2],[211,83,.04]],7.7);
    root([[239,93,.99],[237,59,.68],[223,37,.31],[211,27,.21],[202,29,.01]],6.5);
    if(sign<0)root([[18,23,1],[12,44,.54],[21,54,.37],[38,57,.21],[47,65,.12],[45,75,.01]],8);
    for(let j=0;j<19;j++){
      const x=12+rnd()*69,y=10+rnd()*72;
      hatchRun(x,y,2.81,-6.3,4,1,.74,'#050409A6',.75);
    }
    seed=old;
  });
}
function altarWax(){
  for(const sign of [-1,1])at(sign===1?0:512,0,sign,1,()=>{
    // Drips and short shards sit on the nearer ledge. The near hands interrupt this plane.
    glow(29,194,45,13,'#7B2D11',.39);
    fill('#10090D','M0 194L19 189 26 191 36 188 56 190V211H0Z');
    line('#59251B',1,'M7 194L19 192 27 193 37 191 52 193M12 198L39 197');
    for(let j=0;j<12;j++){
      const x=13+rnd()*32,y=187+rnd()*10;
      oval('#45201A',x,y,1+rnd()*5,.62+rnd());
      rect('#7D3E23',x-1,y-.41,rnd()*2.4+.56,.56);
    }
    for(let j=0;j<4;j++){
      const x=4+j*8.3;
      line('#391819',1.34,'M'+x+' 198l1 11 -2 4');
      rect('#60271F',x+1,198,1,rnd()*6);
    }
  });
}
function flames(t){
  const time=Math.floor(t*12)/12;
  for(const [x,y,m] of [[34,162,.95],[24,182,.68],[478,151,.94],[487,183,.62]]){
    const p=x+time*7.16,f=sin(p)+.52*cos(p*2.7);
    at(x,y,m,m,()=>{
      glow(0,-5,21,36,'#E76517',.146+.034*f);
      glow(0,-4,7,16,'#FF8123',.34+.07*f);
      const tip=1.5*sin(p*.74),h=-12.83-1.07*f;
      fill('#B94712','M-1 -1Q-3 -3 -2 -7L'+tip+' '+h+'Q.4 -10 2 -6Q3 -1 -1 -1Z');
      fill('#E79931','M-1 -1Q-2 -3 0 -9L1.4 -4 1 -2Z');
      rect('#FFD883',-.6,-5,.86,2.61);
      for(let i=0;i<4;i++){
        const q=(1+(time*.39+hash(i,x,4)))%1;
        rect(q>.6?'#673422':'#9C5130',3*sin(p*.34+i*1.7)+q*5,-9-q*30,.64,.87);
      }
    });
  }
  for(let j=0;j<43;j++){
    const k=hash(j,1,536),life=(time*(.067+k*.042)+hash(j,7,71))%1;
    const cx=j%3===0?256+(k-.5)*38:j%3===1?137+(k-.5)*178:374+(k-.5)*176;
    const x=Math.round(cx+3*sin(life*7+j)),y=Math.round(126-135*life);
    rect(j%4?'#724328A8':'#B7743BA9',x,y,j%2?.53:.82,.83);
  }
}
function backdrop(){
  const k=[settings.space,settings.wood,settings.ornament,settings.pitch,state.yaw].join('/');
  if(k===sceneryKey)return;
  const prev=g;g=wood;
  g.setTransform(3,0,0,3,0,0);g.lineJoin='round';seed=714;
  choir();
  roots(1);roots(-1);bracken(1);bracken(-1);oculus();
  tallow(34,162,.95);tallow(24,182,.68);tallow(478,151,.94);tallow(487,183,.62);
  altarWax();grainWood();altarLight();
  glow(254,236,37,28,'#FC7419',.16);
  for(const d of [-1,1])at(256,0,d,1,()=>{
    glow(187,241,54,17,'#D95E1D',.27);
    for(let j=0;j<39;j++){
      const x=138+rnd()*94,y=239+rnd()*26;
      rect(j%3?'#5724149D':'#D87129A9',x,y,rnd()*9+1,.61);
    }
    for(let j=0;j<11;j++){
      const y=235+j*2.79,x=4+rnd()*7;
      line(j%3?'#2F1110':'#B2511E',.57,'M'+x+' '+y+'l'+(10+rnd()*29)+' '+(.41-rnd()*.77));
    }
    glow(103,265,78,6,'#C3571E',.23);
  });
  scratchCircle(right);scratchCircle(left);
  rect(gradient(0,202,512,202,'#03020474','#05040703','#09050900','#03020409','#03020458'),0,0,512,288);
  g=prev;sceneryKey=k;
}
function pulse(t,side){
 const v=(t*(side===1?1.04:.89)+(side===1?0:.13))%1;
 return hilite(v,.17,.12)+.38*hilite(v,.35,.075);
}
function turn(x,y,a,cb){scope(()=>{g.translate(x,y);g.rotate(a);cb()})}
function nimbus(x,y,w,h,c,p){glow(x,y,w,h,c,Math.min(1,p*attune.light*.01))}
const reliquary=(()=>{
// Local 3-D stages. Positions are in table pixels, +Z faces the watcher.
const size=224,rows=252,total=size*rows,voidZ=-999;
const sheet=plate(size,rows),pen=sheet.getContext('2d',{willReadFrequently:true});
const layer=pen.createImageData(size,rows),rgba=layer.data,pixels=new Uint32Array(rgba.buffer);
const zbuf=new Float32Array(total),mat=new Uint8Array(total);
const blood=1,plum=2,iron=4,brass=5,gold=6,bone=7,horn=8,obsidian=9,iris=10,black=11,flame=12,lens=13,frost=15,sinew=16,blind=17,umber=18,scuff=19,chalkCut=20;
function ramp(colors){
 const steps=colors.split(' ').map(c=>parseInt(c,16));
 return Array.from({length:256},(_,i)=>{
  const p=i*(steps.length-1)/255,j=Math.floor(p),u=.5*(p-j)+.5*smooth(p-j);
  const a=steps[j],b=steps[j+1]??a;
  return [16,8,0].map(n=>Math.round((a>>n&255)*(1-u)+(b>>n&255)*u));
 });
}
const palette=[null,
 '0e0512 23091b 490e25 7c1022 ac1123 d32427 ff4930 ff9360 ffe99b',
 '080411 160519 30091c 560b25 941129 cf282d ec4930 ff924e ffe48a',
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
let tw,th,scale,ox,oy,ca,sa,ce,se,focal;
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
 zbuf.fill(voidZ,0,size*th);pixels.fill(0,0,size*th);
 xmin=tw;xmax=0;lower=th;upper=0;
}
function screen(p){
 const x=p[0]*ca+p[2]*sa,u=p[2]*ca-p[0]*sa,y=p[1]*ce+u*se,z=u*ce-p[1]*se,k=focal/(focal-z);
 return [x*k,y*k,z*k];
}
function toPixel(p){
 const x=p[0]*ca+p[2]*sa,u=p[2]*ca-p[0]*sa,y=p[1]*ce+u*se,z=u*ce-p[1]*se,k=focal/(focal-z);
 return [ox+scale*x*k,oy+scale*y*k,z*k];
}
function face(a,b,c,m){
 const x=a[0],y=a[1],u=b[0]-x,v=b[1]-y,w=c[0]-x,h=c[1]-y,D=u*h-w*v;
 if(abs(D)<.001)return;
 const x0=Math.max(1,Math.ceil(Math.min(x,b[0],c[0])-.5)),x1=Math.min(tw-2,Math.floor(Math.max(x,b[0],c[0])-.5));
 const y0=Math.max(1,Math.ceil(Math.min(y,b[1],c[1])-.5)),y1=Math.min(th-2,Math.floor(Math.max(y,b[1],c[1])-.5));
 if(x0>x1||y0>y1)return;
 xmin=Math.min(xmin,x0);xmax=Math.max(xmax,x1);lower=Math.min(lower,y0);upper=Math.max(upper,y1);
 const A=h/D,B=-w/D,C=-v/D,E=u/D,da=b[2]-a[2],db=c[2]-a[2];
 for(let j=y0;j<=y1;j++){
  let i=(x0+.5-x)*A+(j+.5-y)*B,k=(x0+.5-x)*C+(j+.5-y)*E,n=j*size+x0;
  for(let r=x0;r<=x1;r++,i+=A,k+=C,n++){
   if(i<-.00001||k<-.00001||i+k>1.00001)continue;
   const z=a[2]+da*i+db*k;
   if(z<zbuf[n])continue;
   zbuf[n]=z;mat[n]=m;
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
function diff(a,b,c){
 const l=b-a,r=c-b;
 if(abs(l)>3*abs(r))return r;
 if(abs(r)>3*abs(l))return l;
 return (l+r)*.5;
}
function finish(x,y){
 if(upper<lower)return;
 const offset=size,skip=Math.max(1,Math.round(scale*.46)),sep=skip*(size-1);
 for(let j=lower;j<=upper;j++){
  let n=j*size+xmin;
  for(let i=xmin;i<=xmax;i++,n++){
   const z=zbuf[n];
   if(z===voidZ)continue;
   let R=0,G=0,B=0,alpha=255;
   const grain=(((i*37+j*23+(i^j)*17)&31)-16)*.36;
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
    if(m===horn||m===obsidian||m===iron)q-=.096+.073*Math.max(0,lambert)-.096*banding;
    if(m===bone)q-=.127;
    if(m===iris)q*=.83;
    if(m===iron||m===brass||m===gold)q-=.095;
    if(m===blood||m===plum||m===sinew){
     const dx=(i-ox)/scale,dy=(j-oy)/scale;
     const amber=clamp(.753*nx-.53*ny+.379*nz);
     const reflected=clamp(-.87*nx-.427*ny+.186*nz);
     const tendril=sin(i*.211+j*.125)+sin(j*.46-i*.19);
     q=.936*q-.126+.039*ny+.172*pow(reflected,4)+.087*pow(amber,5);
     q+=.076*hilite(dy,-7,13)*hilite(dx,4.7,19)-.069*soft(dy,4,20);
     q+=.151*pow(clamp(.19*nx-.61*ny+.77*nz),53)+.024*tendril;
     if(q<.48&&(i+Math.floor(j*.66)+Math.round(tendril))%7<2)q-=.101;
     if(crease>1.2) q-=.11;
     q+=.302*Math.pow(Math.max(0,gloss),78)+.083*Math.pow(Math.max(0,cut1),16);
    }
    if(m===umber||m===scuff||m===chalkCut)q=.463+q*.29;
    const s=palette[m][Math.max(0,Math.min(255,Math.round((q+grain*.0016)*5)*48))];
    const border=Math.min(l,r,a,b)===voidZ;
    const inking=border&&m!==flame&&m!==frost&&m<umber?.59:1;
    const hatch=((i-j)%8===0&&q<.43&&m!==iris)?.77:1;
    const k=inking*hatch;
    R=s[0]*k;G=s[1]*k;B=s[2]*k;
   }else alpha=0;
   const p=n*4;rgba[p]=R;rgba[p+1]=G;rgba[p+2]=B;rgba[p+3]=alpha;
  }
 }
 pen.clearRect(tw,0,2,th+2);pen.clearRect(0,th,tw,2);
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
function engravedMuscle(muscle,beat,side){
  // Tapered ribbons, with paired dark channels widening in the trough of the beat.
  const chisel=(p,q,r,s,w,m,height=1.03)=>{
    const point=t=>{
      const v=1-t,b=v*v*v,c=3*t*v*v,d=3*t*t*v,e=t*t*t;
      const at=n=>b*p[n]+c*q[n]+d*r[n]+e*s[n];
      return muscle(at(0),at(1),height);
    };
    vein(18,point,t=>.045+w*pow(sin(PI*t),.72)*(1-.23*beat),m,5,.83);
  };
  chisel([.21,-1.37],[.32,-.85],[.4,-.6],[.77,-.18],1.13,black,1.044);
  chisel([.285,-1.06],[.31,-.73],[.43,-.62],[.58,-.42],.63,sinew,1.067);
  chisel([.4,-.65],[.51,-.77],[.56,-.83],[.62,-1.07],.57,plum,1.058);
  chisel([.305,-.84],[.3,-.63],[.31,-.47],[.43,-.26],.56,black,1.046);
  chisel([.162,.16],[.23,.24],[.27,.46],[.32,.69],.92,sinew);
  chisel([.245,.36],[.3,.53],[.31,.67],[.39,.91],.38,blood,1.079);
  chisel([.27,.68],[.375,.71],[.56,.29],[.73,.37],1.13,plum,1.051);
  chisel([.28,.77],[.36,.83],[.45,.59],[.57,.5],.59,sinew,1.056);
  if(side===1)chisel([.39,.596],[.434,.47],[.43,.27],[.56,.217],.62,black,1.044);
}
function locket(nodes,s,foe){
  // A recurved half-cage. A dark slot divides each hook into root and barb.
  const p=nodes[3],k=foe?iron:brass;
  const shift=(x,y,z)=>add(p,[s*x,y,z]);
  pipe([shift(-.2,-3,0),shift(1.1,.5,1),shift(2.2,3.6,.2),shift(-.2,8,-.9),shift(-4,10,-1.3)],
       [.49,1.81,1.06,.74,.027],k,7);
  spike(shift(1,2,0),shift(4,1.1,-1.6),shift(6,-1,-2.6),1.12,foe?horn:brass);
  spike(shift(1,1,.4),shift(-2,6,3),shift(-6.1,7.1,4.3),1.45,k);
  spike(shift(-.5,-.6,2),shift(-2,3,4.3),shift(-5,6,4.9),.66,foe?brass:gold);
  const base=nodes[5],tip=add(base,[s*(foe?3.5:3),foe?-4:-6,.2]);
  spike(base,add(base,[s*3.2,-3,1]),tip,1.09,k);
  const foot=nodes[1];
  pipe([add(foot,[s*2,-1,0]),foot,add(foot,[-s*1.8,3.87,.8]),add(foot,[-s*5.6,5.8,-1.5])],[.33,.87,.62,.02],k,5);
}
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
 engravedMuscle(muscle,b,side);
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
  const lug=hinge([s*17.8,-14.8,2.3]);
  disk(lug,[1,0,0],[0,1,0],2.49,.65,k,12,5);
  pins.push([s,...screen(lug)]);
  const bracket=[[2.4,20.6,1.8],[9.2,16.1,5.1],[16.1,9.3,6.6],[20.2,2,5.4],[21.2,-4,4.2],[18.6,-12,3.4],[17.7,-15,1.4],[12.6,-17,-2.9],[7.2,-16,-9.9]].map(p=>hinge([p[0]*s,p[1],p[2]]));
  pipe(bracket,[.25,.59,.97,1.83,1.42,1.27,1.8,1.38,.31],k,6);
  pipe(bracket.slice(1,7).map(p=>add(p,[0,0,.96])),[.17,.26,.5,.36,.35,.24],enemy?brass:gold,5);
  locket(bracket,s,enemy);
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
 disk([0,23.45,0],[1,0,0],[0,0,1],2.33,.74,brass,14,5);
}
// 用心脏上的金属耳环反求两枚挂钩的实际位置，摆动期间保持咬合。
let pins=[];
function suspend(x,y,side,t,angle,yaw){
 pins=[];init(82,92,yaw,.107,2.55,330);
 myocardium(side,t+6.31,0);
 turn(x,y,angle,()=>finish(0,0));
 return pins.map(([s,a,b])=>[s,x+a*cos(angle)-b*sin(angle),y+a*sin(angle)+b*cos(angle)]);
}
return {suspend};
})();

// ─── 平面手绘 · 暖色裂皮与冷色角质，同一组关节分出两套笔触 ──────────
// 指根和各关节位置是握紧时的屏幕坐标。松开时逐节转动，指骨长度不变。
const skin=[
 {under:'#1D1017',deep:'#391D22',shade:'#60332B',half:'#844832',body:'#AB6845',
  light:'#D89960',rim:'#F1C58A',nail:'#C48A62',claw:'#FAD29D',metal:'#B2773E',rag:'#581629'},
 {under:'#0D0A13',deep:'#1A111F',shade:'#2D202E',half:'#47323F',body:'#704955',
  light:'#A9796E',rim:'#D7B193',nail:'#9E8776',claw:'#E3D3AF',metal:'#795041',rag:'#30202C'}
];
const poly=pts=>'M'+pts.map(p=>p.join(' ')).join('L')+'Z';
function engravedRing(x,y,ang,r,foe){
 turn(x,y,ang,()=>at(0,0,r/6,r/6,()=>{
  solid('#38212A','M-4 -6L0 -7 4 -6 5 -2 3 6 0 7 -5 5 -3 0Z',2);
  fill(foe?'#A68760':'#DE984B','M-4 -6L0 -7 4 -6 3 -4 -3 -3Z M-3 -2L3 -3 2 0 -3 2Z');
  line('#FFDF9D',.7,'M-3 -5L0 -6 3 -5 M-4 4L0 5');
  solid('#95502A','M-4 -4L0 -6 4 -4 3 1 -1 3 -5 0Z',1);
  fill(foe?'#340918':'#14212A','M-3 -3L0 -5 3 -3 1 0 -2 1Z');
  fill(foe?'#ED3932':'#64908B','M-2 -3L1 -4 0 -1 -2 0Z');
  rect('#FDECC1',-.8,-4,1.2,1.1);
 }));
}
function digit(pose,radii,opens,amount,foe,kind,seal=false){
 const pts=[pose[0]],theta=[],p=skin[+foe],inner=kind==='palm',thumb=kind==='thumb';
 for(let i=0;i<3;i++){
  const dx=pose[i+1][0]-pose[i][0],dy=pose[i+1][1]-pose[i][1];
  const len=Math.hypot(dx,dy)*(foe?1.045:1);
  const a=Math.atan2(dy,dx)+opens[i]*rad*amount;
  theta.push(a);
  pts.push([pts[i][0]+cos(a)*len,pts[i][1]+sin(a)*len]);
 }
 const r=radii.map((v,i)=>v*(foe?[.96,.93,.84,.74][i]:1));
 const edge=(i,u,v,a=i===0?theta[0]:i===3?theta[2]:(theta[i-1]+theta[i])/2)=>
  [pts[i][0]+cos(a)*u-sin(a)*v,pts[i][1]+sin(a)*u+cos(a)*v];
 const st=(i,u,v)=>edge(i,u*r[i],v*r[i]);
 function ridge(s){
  const out=[st(0,-.7,s*.62),st(0,-.2,s),st(0,.72,s*.99)];
  for(let i=1;i<3;i++){
   out.push(edge(i,-r[i]*.84,r[i]*s*.93,theta[i-1]),st(i,-.09,s*(foe?1.14:1.05)),edge(i,r[i]*.76,r[i]*s*.9,theta[i]));
  }
  out.push(st(3,-.96,s*.96),st(3,.1,s*.92),st(3,.74,s*.55));
  return out;
 }
 const up=ridge(-1),down=ridge(1),shell=poly([...up,st(3,.93,0),...down.reverse()]);
 solid(inner?p.deep:p.shade,shell,2.65,'#09060E');
 cut(shell,()=>{
  for(let i=0;i<3;i++){
   const f=i+1,e=(n,u,v)=>edge(n,r[n]*u,r[n]*v,theta[i]);
   const face=inner?p.half:i===2?p.half:p.body;
   fill(face,poly([e(i,-.6,-1.08),e(f,.23,-1.27),e(f,-.46,.1),e(f,-1.1,.32),e(i,.62,.08),e(i,-.28,.62)]));
   fill(inner?p.shade:p.half,poly([e(i,.05,.4),e(i,1.45,.08),e(f,-.48,.29),e(f,-.61,.58),e(i,1.6,.54)]));
   fill(p.deep,poly([e(i,.48,.78),e(f,-1.4,.6),e(f,-.4,.34),e(f,-.14,1.39),e(i,.9,1.07)]));
   fill(inner?p.body:p.light,poly([e(i,-.25,-1),e(f,-.62,-.98),e(f,-1.5,-.78),e(i,.63,-.41),e(i,.03,-.27)]));
   if(foe&&!inner)fill(p.shade,poly([e(i,.05,-.2),e(f,-.47,-.75),e(i,.69,-.07),e(i,.38,.25)]));
   const q=Math.hypot(pts[f][0]-pts[i][0],pts[f][1]-pts[i][1]);
   turn(...pts[i],theta[i],()=>{
    for(let j=0;j<(foe?5:3);j++){
     const x=.36*q+j*1.44,y=r[i]*(.5+.13*sin(j*3+i));
     line(p.deep,.54,'M'+x+' '+y+'l-2.6 '+(.42*r[i]));
    }
    line(p.shade,.56,'M'+(q*.27)+' '+(-.15*r[i])+'l'+(.43*q)+' '+(-.12*r[i]));
   });
  }
 });
 for(let i=1;i<3;i++){
  fill(inner?p.half:p.body,poly([st(i,-.72,-.55),st(i,-.12,-.96),st(i,.56,-.74),st(i,.32,-.06),st(i,-.02,.25),st(i,-.37,.08)]));
  line(inner?p.body:p.rim,.82,'M'+st(i,-.86,-.92)+'L'+st(i,-.08,-1.03)+'L'+st(i,.34,-.86));
  line(p.deep,.78,'M'+st(i,-.5,.67)+'L'+st(i,-.22,.19)+'L'+st(i,-.29,-.22)+'M'+st(i,.22,.62)+'L'+st(i,.36,.13));
  line(inner?p.shade:p.light,.56,'M'+st(i,-.12,-.56)+'L'+st(i,.12,-.02)+'L'+st(i,-.14,.34));
  if(foe&&!inner){
   const q=poly([st(i,-.9,-.77),st(i,-.26,-1.01),st(i,.18,-1.68),st(i,.21,-.86),st(i,.75,-.38)]);
   solid(p.shade,q,1.05);
   line(p.rim,.68,'M'+st(i,-.91,-.79)+'L'+st(i,-.26,-1.04)+'L'+st(i,.18,-1.68));
  }
 }
 if(!(inner&&!foe))turn(...pts[3],theta[2],()=>at(0,0,r[3]/5,r[3]/5,()=>{
  if(foe){
   solid('#34252B','M-8 -4Q-2 -6 4 -4Q12 -1 15 6Q8 2 3 2L-6 2 -9 0Z',1.6);
   fill(p.nail,'M-7 -4Q0 -5 5 -3L12 3 4 0 -1 0 -5 1Z');
   fill(p.claw,'M-3 -4Q8 -5 14.4 5L7 -.4 3 -2Z');
   line(p.deep,.78,'M-7 -3L-3 -1 3 -1 M-6 -1L-3 0');
  }else{
   solid('#7A4137','M-8.6 -3L-6 -4.25 -1 -4 2.56 -3 3.5 .15 2 2 -6 2 -8.8 .57Z',1.26,p.deep);
   fill(p.nail,'M-7.4 -2.74L-4 -3.7 1 -3 2 0 1 1 -5 1.4 -7 0Z');
   fill(p.claw,'M-6 -3L-1 -3.7 2 -2 2.6 .5 1 1.5 -.4 -2Z');
   line(p.shade,.62,'M-6 -.6L-2 -1 M-6 .2L-3 0 M-10 -3L-10 0 -9 1');
   if(thumb)line('#70152A',1.18,'M2 -1L1 2 -1 2');
  }
 }));
 if(seal)engravedRing((pts[1][0]+pts[2][0])*.5,(pts[1][1]+pts[2][1])*.5,theta[1],r[1],foe);
 return pts[3];
}
// 手腕与衣褶留在画外的黑色中，切光只照亮袖口、指骨和金属。
function sleeve(x,y,a,foe){
 const p=skin[+foe];
 turn(x,y,a,()=>{
  const cloth='M-178 -49L-69 -34 -51 -29 -38 -30 -29 -24 -11 -23 1 -17 3 15 -12 19 -22 25 -43 26 -54 33 -174 48Z';
  solid('#100B13',cloth,3);
  fill(p.rag,'M-132 -43L-53 -28 -38 -29 -23 -22 -8 -21 -10 -11 -36 -18 -62 -11 -36 -22Z M-102 10L-58 0 -21 -2 -13 6 -44 2Z');
  fill('#26101F','M-84 -12L-43 -17 -31 -12 -7 -11 -24 -1 -52 -1 -36 -6Z');
  line(foe?'#684349':'#A63334',1.22,'M-54 -27L-36 -28 -27 -22 -32 -17 M-52 2L-25 -2 -17 0 M-39 20L-21 12');
  if(foe){
   for(let j=0;j<5;j++)at(-16-j*6,-17+j*7,1,1,()=>{
    solid('#271A26','M0 -1L-8 -7 -31 -12 -17 -4 -22 -4 -13 2 -6 4 -17 7 0 7 7 0Z',1.4);
    line('#70474B',.92,'M-29 -11L-11 -6 0 0 -9 -2 M-15 -1L-7 2');
   });
  }
  if(foe){
   const wrap='M-31 -28L-15 -24 -6 -27 -3 -23 6 -24 13 -17 7 -10 10 -2 5 3 9 12 -2 19 -17 20 -26 26 -23 13 -27 7 -21 -5Z';
   solid('#1D1520',wrap,3);
   cut(wrap,()=>{
    for(let i=0;i<6;i++)turn(-8,-24+i*8,.21+(i%2)*.22,()=>{
     solid(i===4?'#431827':'#412834','M-21 -5L-9 -6 1 -4 20 -6 24 2 6 1 -8 4 -24 1Z',2);
     line('#805354',.92,'M-20 -5L-9 -6 1 -4 15 -6 22 -5 M-7 2L8 -1');
     line('#150B16',1.1,'M-14 -4L-4 0 7 -2 M2 -2L0 1');
    });
    line('#A47861',1,'M-19 21L-15 11 -11 3 -6 -8 -1 -12 2 -24');
   });
   line('#BD8C74',.85,'M-28 -27L-15 -24 -7 -26 M-1 -23L7 -24 12 -18 M9 -1L5 2');
   for(let i=0;i<3;i++)turn(-2-i*4,-13+i*11,.35,()=>{
    solid('#503742','M0 -6L4 -4 5 0 1 5 -4 3 -5 -2Z',1.45);
    line('#CC9876',.78,'M-4 -2L0 -6 4 -4 5 -1');
    fill('#09070D','M0 -4L2 0 0 4 -2 0Z');
    rect('#E43636',0,-2,1,2);
   });
   return;
  }
  const cuff='M-20 -24L-7 -26 -3 -23 3 -23 7 -15 6 7 1 23 -17 24 -23 19 -17 10 -15 -5 -17 -18Z';
  solid(gradient(0,-22,0,24,'#82442E','#38202A','#271721','#100B13'),cuff,3);
  line(p.metal,1.5,'M-16 -23L-11 -14 -10 -7 -12 6 -17 18 M2 -20L4 -6 2 9 -3 21');
  line('#EDBA78',.78,'M-13 -23L-7 -24 -3 -21 2 -21 4 -15 M-12 -13L-11 -6 M3 -11L2 -6');
  for(let i=0;i<6;i++){
   const y=-18+i*6.7,x=-5-y*y/110;
   line(i>3?'#78472F':'#C38752',1,'M'+(x-2)+' '+y+'l2 2 2 -2');
  }
  turn(-5,-5,.22,()=>{
   solid(p.metal,'M-8 -1L0 -8 6 -2 5 3 -1 8 -9 2Z',2);
   solid('#291421','M-6 0L0 -6 4 0 -1 6Z',1);
   fill(foe?'#AF1A2E':'#68837A','M-4 0L0 -4 1 0 -1 3Z');
   rect('#FFE2A1',-1,-3,1,1);line('#F8D38B',.9,'M-7 -1L0 -8 5 -3');
  });
  if(!foe)for(let i=0;i<5;i++)line('#7E4536',.8,'M-21 '+(-17+i*6)+'l-5 2.8');
 });
}

// 一只手在瓶沿形成对握。拇指躲在玻璃后面，近侧四指各自解开。
const grip=[
 [[-34,-35],[-3,-34],[17,-18],[20,5]],
 [[-40,-26],[-14,-23],[1,-9],[-1,11]],
 [[-48,-18],[-29,-14],[-18,-2],[-22,12]],
 [[-56,-11],[-45,-5],[-39,5],[-43,13]]
];
function clasp(foe,q,behind){
 const p=skin[+foe];
 if(behind){
  digit([[-76,-12],[-64,9],[-48,14],[-34,8]],[10,8,7,5],[10,-17,-22],soft(q,0,.24),foe,'palm');
  return;
 }
 const shell='M-122 -46L-98 -45 -76 -42Q-60 -46 -44 -44L-33 -43 -24 -38 -27 -26 -32 -19 -48 -9 -54 -3 -69 1 -80 -1 -97 -7 -117 -9Z';
 solid(p.shade,shell,2.7);
 cut(shell,()=>{
  fill(p.deep,'M-113 -41L-94 -27 -79 -17 -70 -9 -52 -9 -64 0 -90 1 -117 -6Z');
  fill(p.half,'M-112 -41L-77 -40 -62 -44 -31 -39 -39 -17 -53 -14 -60 -9 -79 -14 -84 -23 -106 -27Z');
  fill(p.body,'M-100 -44L-63 -42 -43 -47 -30 -39 -38 -29 -57 -31 -74 -29 -80 -34Z M-89 -28L-48 -28 -42 -23 -53 -22 -71 -22Z');
  fill(p.light,'M-96 -45L-72 -41 -48 -44 -41 -41 -51 -39 -63 -39 -72 -36Z');
  line(p.shade,1,'M-92 -37L-79 -31 -62 -34 -41 -34 M-84 -21L-76 -18 -69 -19 -49 -15 M-100 -31L-83 -26 -69 -26');
  for(let i=0;i<14;i++)line(i%4?p.deep:p.light,.65,'M'+(-93+i*2.6)+' '+(-19+i*.87+2*sin(i))+'l-4 -5');
  for(let i=0;i<6;i++)line(p.half,.7,'M'+(-68+i*3)+' '+(-32-i*.64)+'l6 -4');
  if(foe){
   fill(p.deep,'M-88 -40L-77 -33 -58 -32 -72 -31 -62 -23 -79 -31 -82 -24 -83 -32Z M-63 -16L-77 -5 -70 -16 -82 -21 -70 -18 -54 -22Z');
   line('#862335',1,'M-91 -39L-80 -34 -78 -28 -73 -22 -62 -17 -55 -18');
  }else{
   line('#59232A',1.3,'M-66 -36L-65 -31 -61 -27 -60 -18');
   line('#FFCE89',.78,'M-64 -32L-60 -28 -59 -21 M-67 -28L-60 -30 M-64 -24L-57 -26');
  }
 });
 line(p.rim,1,'M-105 -45L-74 -42 -57 -44 -48 -43');
 if(foe)for(let i=0;i<3;i++)turn(-87+i*12,-41-.9*i,.19-.11*i,()=>{
  solid('#301B29','M-7 3L-6 -3 -12 -14 -2 -8 4 -4 5 3Z',1.68);
  fill('#754B4E','M-12 -14L-2 -8 4 -4 5 1 0 -5Z');
  line('#C68A70',.8,'M-11 -13L-3 -9 4 -4');
 });
 sleeve(-99,-25,.11,foe);
 const curl=[[7.3,6.68,5.86,5],[7.45,6.98,6.12,5.2],[6.8,6.12,5.36,4.63],[5.4,5.22,4.33,3.76]];
 const lag=foe?[.205,.048,.01,0]:[.08,.042,.02,0];
 for(let i=3;i>=0;i--){
  const u=soft(q,lag[i],lag[i]+.31);
  digit(grip[i],curl[i],[-9+i*3,-29+i*5,-63+i*8],u,foe,'back',i===2&&!foe);
  const [x,y]=grip[i][0];
  turn(x,y,.13+i*.078,()=>{
   fill(p.half,'M-17 -3L-9 -5 -4 -5 1 -6 6 -5 2 -2 0 2 -3 4 -8 1Z');
   fill(p.body,'M-14 -3L-4 -6 1 -6 5 -4 0 -4 -3 -1 -7 -2Z');
   line(p.deep,.92,'M-17 1L-7 3 -3 6 3 5 M-5 -2L-2 -3');
   line(p.light,.93,'M-15 -4L-5 -6 0 -6 3 -5 M-1 -1L2 -3');
   if(foe)line(p.rim,.65,'M-10 -4L-3 -8 2 -6');
  });
 }
}
// 翻掌后，指腹在心脏背面托起，拇指最后离开靠近观众的金属支架。
const cradle=[
 [[-44,5],[-19,-3],[7,-7],[20,-5]],
 [[-37,12],[-9,15],[13,9],[24,-2]],
 [[-33,18],[-7,22],[10,18],[21,7]],
 [[-38,25],[-17,28],[1,27],[11,19]]
];
function offering(foe,q,front){
 const p=skin[+foe],loose=soft(q,.025,foe?.49:.36);
 if(!front){
  const palm='M-115 14L-92 10 -71 6 -58 2 -44 -3 -32 1 -28 9 -11 17 -15 31 -32 34 -46 35 -65 32 -78 29 -100 43 -116 44Z';
  solid(p.shade,palm,3);
  cut(palm,()=>{
   fill(p.half,'M-101 11L-66 4 -40 0 -23 18 -36 28 -59 29 -77 24 -91 30Z');
   fill(p.body,'M-98 16L-63 5 -36 -4 -41 13 -65 21 -75 18Z');
   fill(p.deep,'M-107 36L-79 24 -71 24 -83 27 -62 28 -45 33 -28 29 -11 23 -17 42 -92 49Z');
   line(p.light,.9,'M-95 15L-77 8 -61 8 -46 0 M-73 22L-55 26 -41 25');
   line(p.deep,1.18,'M-91 23L-81 21 -69 24 -61 24 M-78 16L-70 18 -61 16 -36 21 M-55 27L-42 29 -33 26');
   for(let i=0;i<10;i++)line(p.shade,.8,'M'+(-74+i*3)+' '+(27+sin(i*.46)*3)+'l4 -4.2');
  });
  line(p.rim,1,'M-100 13L-76 6 -62 4 -53 1');
  const widths=[[6.5,5.53,4.84,4.16],[6.75,5.87,5.27,4.33],[6.3,5.68,5.06,4.35],[5.26,4.55,4.08,3.62]];
  for(let i=0;i<4;i++){
   const release=soft(q,i===1&&foe?.25:.09+i*.027,.53+i*.034);
   digit(cradle[i],widths[i],[14-i*5,21-i*4,28+i*2],release,foe,'palm',i===2&&!foe);
  }
  sleeve(-93,24,-.32,foe);
  return;
 }
 const web='M-80 10L-74 6 -56 0 -47 2 -43 11 -42 17 -51 25 -61 26 -72 22 -82 16Z';
 fill(p.half,web);
 fill(p.body,'M-80 11L-67 4 -50 2 -48 15 -59 21 -70 19Z');
 line(p.shade,1.1,'M-74 18L-64 22 -56 21 -52 17 M-60 24L-52 22 -45 16');
 line(p.light,1,'M-72 7L-61 4 -53 6 M-77 9L-72 8');
 digit([[-57,11],[-40,6],[-27,3],[-15,6]],[8.84,7.8,6.66,5.71],[14,28,37],loose,foe,'thumb');
 fill(p.body,'M-69 11L-62 6 -54 3 -46 3 -47 13 -53 15 -57 21 -66 18Z');
 fill(p.light,'M-73 9L-58 2 -49 3 -58 5 -64 10Z');
 line(p.deep,1.09,'M-64 17L-59 18 -54 16 -47 15 M-60 20L-55 18');
 for(let i=0;i<6;i++)line(p.half,.62,'M'+(-68+i*2)+' '+(16+sin(i*.82)*1.4)+'l4 -3.5');
 if(foe)line('#221823',1.7,'M-74 9L-67 13 -66 17 M-67 13L-61 11 -55 12 -44 9');
}

// ─── 落瓶 · 瓶底投影单独贴桌，手和瓶共用运动基点，松指后才分离 ───
const seconds=6.4;
const cues=[
 {lift:.02,hit:1.16,offer:2.59,catch:3.99},
 {lift:.46,hit:1.69,offer:3.00,catch:4.46}
];
function contact(l,x,height,force){
 seed=862;
 at(x,l.foot,l.d,1,()=>{
  glow(0,-2,121+height*.35,16+height*.55,'#030207',.72);
  faded(.12+.88*soft(height,15,0),()=>{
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
  faded(force,()=>{
   glow(-54,6,48,5,'#F69F4A',.44);
   for(let i=0;i<8;i++){
    const d=i%2?-1:1;
    rect('#CC894E',d*(65+17*rnd()+5*(1-force)),8+rnd()*3-force,1+7*rnd(),.45);
   }
  });
 });
}
function bottle(l,t){
 const foe=l.d<0,c=cues[+foe],q=t-c.hit;
 if(t<c.lift)return;
 const entry=soft(t,c.lift,c.hit-(foe?.12:.16));
 const roll=soft(q,0,foe?.12:.14);
 const settle=soft(q,-.23,0),clang=hilite(q,.021,.111);
 const swing=sin(entry*PI),drop=pow(clamp((q+.325)/.325),2.31);
 const tilt=foe?-.032*(1-settle)-.016*swing:-.056*(1-roll)+.026*swing;
 const lift=(foe?10:19)*(1-drop)+swing*(foe?2:6);
 const height=lift+abs(tilt)*74;
 const skid=foe?16*(1-soft(q,-.22,.105)):0;
 const x=l.x+l.d*(-256*(1-entry)-skid+175*sin(tilt)+.5*clang);
 const y=l.y-height;
 if(x<-120||x>632)return;
 contact(l,x-175*sin(tilt)*l.d,height,clang);
 at(x,y,l.d,1,()=>turn(0,0,tilt,()=>{
  const loosen=q-(foe?.134:.117),away=soft(loosen,.275,foe?.984:.89);
  const flex=soft(loosen,.09,.48);
  const hand=(behind)=>{
   if(away>=.999)return;
   turn(-221*away-3*flex,1.1*clang-11*flex+12*away-7*sin(away*PI),-.12*flex+.32*away,()=>clasp(foe,loosen,behind));
  };
  hand(true);
  g.imageSmoothingEnabled=true;
  g.drawImage(model(foe),-TX,-TY,W/S,H/S);
  faded((1-soft(loosen,.08,.49))*.7,()=>{
   glow(-31,-1,59,27,'#0F090E',.9);
   for(let i=0;i<4;i++){
    const [x,y]=grip[i][3];
    glow(x-2,y,11,16,'#050408',.94);
   }
  });
  // 指尖抽离时瓶肩留下一道短促反光。
  faded((1-soft(loosen,.28,.672))*(foe?.52:.34),()=>{
   for(let i=0;i<4;i++){
    const [a,b]=grip[i][3],u=soft(loosen,.12+i*.026,.5+i*.02);
    turn(a-18*u,b+2-8*u,.37-i*.22,()=>{
     fill(i%2?'#DDB280':'#D1BCAA','M-2 0L-1 4 1 6 1 1 3 -2 2 3 0 7 -2 4Z');
    });
   }
  });
  hand(false);
 }));
}
// ─── 托心和挂扣 · 吊链先放出空钩，托高对孔，再让整颗心压实链条 ───
function hook(l,t,i,X,Y,c,slack){
 const foe=l.d<0,age=t-c.catch,metal=foe?'#696161':'#AC7849';
 const rim=foe?'#C5BCAF':'#F2C58B',origin=l.x+i*26;
 const u=soft(age,-.97,-.39),lock=soft(age,-.195,-.008);
 const freeX=l.x+i*(23.3+3.7*(1-u))+sin(16*age+i)*1.52;
 const freeY=-10+20*u+1.37*sin(age*15+i)*u;
 const x=freeX+(X-freeX)*lock,y=freeY+(Y-freeY)*lock;
 const glint=hilite(age,.041+(i===1?.039:0),.119);
 if(y< -5)return;
 // 链环从画外经过固定的上端，不靠缩放单个链环来填空。
 const top=-8,span=y-3-top,len=Math.hypot(origin-x,span),bulge=i*(.77+slack*1.9);
 const trace=f=>[x+f*(origin-x)+bulge*sin(f*PI),y-3-span*f];
 for(let j=0;j<=len/3.78;j++){
  const f=j*3.78/len,[a,b]=trace(f),[v,w]=trace(f+.05);
  turn(a,b,Math.atan2(v-a,b-w),()=>{
   const path=j%2?'M0 -2.9L.62 -1.7 .4 1.82 0 2.9 -.67 1.7 -.55 -1.9Z':'M-.6 -2.94H.6L1.56 -1.7 1.39 1.7 .43 2.83H-.65L-1.55 1.59 -1.42 -1.66Z';
   line('#06050A',2.42,path);line(j%2?'#514040':metal,1.18,path);
   line(rim,.73,j%2?'M0 -1.9L.14 1.3':'M.2 -2.88L1.47 -1.34 1.33 .35 M-1.4 .6L-.7 2.24');
  });
 }
 at(x,y,i,1,()=>{
  const path='M0 -6L1.8 -4.7 2.6 -.16Q2.8 2.9 .37 2.85Q-2.84 2.88 -2.07 -1.4L-1.28 -.34';
  line('#0A070D',3.4,path);line(metal,1.86,path);
  line(rim,.77,'M.13 -6L1.94 -4.2 2.75 .15 M-2 .2Q-1 3.1 1.6 2.13');
  faded(glint,()=>{
   glow(1,.2,9,10,foe?'#DECFB4':'#FFA051',.72);
   fill('#FFE5AD','M1 -6L1.77 -.41 6 0 1.76 .42 1 4.1 .21 .45 -2 0 .2 -.39Z');
  });
 });
}
function install(l,t){
 const foe=l.d<0,c=cues[+foe],q=t-c.catch;
 if(t<c.offer)return;
 const u=soft(t,c.offer,c.catch-.182),reach=1-u;
 const high=soft(q,-.39,-.06),set=pow(clamp((q-.042)/.159),2.02);
 const h=Math.max(0,q-.201),swing=sin(h*13.7)*Math.exp(-4.19*h);
 const angle=(.28*reach-.13*sin(PI*u)-.037*(1-high)+.076*swing)*l.d;
 const yaw=(-.46*reach+.185*sin(u*PI)-.142*swing)*l.d;
 const x=l.x+l.d*(-184*reach+1.86*sin(PI*u)-1.97*swing);
 const y=35.2+27*reach+11.4*sin(PI*u)-3.64*high+3.64*set+.91*sin(h*28)*Math.exp(-6.3*h);
 const loose=q-.075,away=soft(loose,foe?.355:.276,foe?1.28:1.118);
 const hand=front=>{
  if(away>=.999)return;
  const relax=soft(loose,.018,.509);
  at(x,y,l.d,1,()=>turn(-9*relax-202*away,7.48*relax+9.5*sin(PI*away)-15*away,angle*l.d-.041*relax-.165*away,()=>offering(foe,loose,front)));
 };
 const onscreen=x> -51&&x<563;
 let pins=[[-1,l.x-18,21],[1,l.x+18,21]];
 if(onscreen){
  faded(1-away,()=>glow(x-25*l.d,y+27,77,18,'#070509',.69));
  hand(false);
  nimbus(x,y,41,45,'#A71A29',.085+.067*pulse(6.31+t,l.d));
  pins=reliquary.suspend(x,y,l.d,t,angle,yaw);
 }
 for(const [i,X,Y] of pins)hook(l,t,i,X,Y,c,1-set);
 if(onscreen)hand(true);
}
geometry();backdrop();model(false);model(true);
function render(secondsIn,view=0){
 const t=Math.max(0,Math.min(seconds,secondsIn));
 setup(inkG);g.imageSmoothingEnabled=true;
 g.drawImage(setplate,0,0,512,288);flames(t);
 bottle(left,t);bottle(right,t);
 install(left,t);install(right,t);
 // 侧光止于桌面两端。袖口退入暗处，明暗交界不随镜头移动。
 for(const l of [left,right]){
  at(l.d===1?0:512,0,l.d,1,()=>{
   rect(gradient(0,0,53,0,'#050309BE','#07040A3B','#07040900'),0,0,53,287);
  });
 }
 impression();
 ctx.imageSmoothingEnabled=false;
 const crop=view===1||view===2;
 ctx.drawImage(study,view===2?512:0,0,crop?512:1024,crop?288:576,0,0,canvas.width,canvas.height);
}
return {render,duration:seconds};
}
