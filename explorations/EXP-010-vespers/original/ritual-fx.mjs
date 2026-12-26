// EXP-008 · 器物背后的法阵和悬心周围的能量片。试画源件，尚未定稿。
// 浏览器 ES 模块。导出的每一帧都是新画布，可直接保存 PNG 或按锚点叠放。
// 所有时间参数均为美术演出秒数，独立于战斗结算。
const PI=Math.PI,TAU=PI*2,{cos,sin,abs}=Math;
const plate=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const clamp=x=>Math.max(0,Math.min(1,x));
const attune={etch:100,shield:100,light:80};
let g;
function rgb(c){return [1,3,5].map(i=>parseInt(c.slice(i,i+2),16))}
function scope(cb){g.save();cb();g.restore()}
function at(x,y,sx,sy,cb){scope(()=>{g.translate(x,y);g.scale(sx,sy);cb()})}
function rect(c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
function glow(x,y,w,h,c,p){
 at(x,y,w,h,()=>{const u=g.createRadialGradient(0,0,0,0,0,1);
 u.addColorStop(0,c);u.addColorStop(.45,c+'76');u.addColorStop(1,c+'00');
 g.globalAlpha*=p;rect(u,-1,-1,2,2)})
}
function smooth(t){t=clamp(t);return t*t*(3-2*t)}
function soft(x,a,b){return smooth((x-a)/(b-a))}
function faded(p,cb){
 if(p<=0)return;
 scope(()=>{g.globalAlpha*=Math.min(1,p);cb()});
}
function hilite(x,center,spread){const a=abs(x-center)/spread;return a>=1?0:1-a*a*(3-2*a)}
function nimbus(x,y,w,h,c,p){glow(x,y,w,h,c,Math.min(1,p*attune.light*.01))}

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
const emblem=plate(sealSize,sealSize),stampCtx=emblem.getContext('2d',{willReadFrequently:true});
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

const hexDisk=plate(35,35),cellContext=hexDisk.getContext('2d',{willReadFrequently:true}),cellPixels=cellContext.createImageData(35,35);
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
}

export const sealNames=['bone','ward','claw'];
export function sealFrame(name,seconds,opacity=1){
 const i=sealNames.indexOf(name);
 if(i<0)throw new RangeError('Use bone, ward or claw.');
 transfer(i,1.21*soft(seconds,.04,.711),opacity*soft(seconds,.021,.228),hilite(seconds,.709,.164));
 const out=plate(sealSize,sealSize);
 out.getContext('2d',{willReadFrequently:true}).drawImage(emblem,0,0);
 return out;
}

// 先画 back，再画心脏，最后叠 front。两层图的中心都对齐心脏中心。
// 这里只输出盾片，起阵纹样、心脏和用于测试受击的来刺各自独立。
export function shieldFrame(layer,seconds){
 if(layer!=='back'&&layer!=='front')throw new RangeError('Use front or back.');
 const out=plate(176,128);
 g=out.getContext('2d',{willReadFrequently:true});
 g.setTransform(2,0,0,2,88,64);
 hexes(Math.round(seconds*24)/24,layer==='front');
 return out;
}

export const sealTimes=[.19,.30,.39,.49,.57,.74,1.23];
export const shieldTimes=[1.31,1.55,1.94,2.31,2.51,2.62,3.15];

// 图集每格 176 × 128。法阵原图 101 × 101，阵心对齐格内 (88,64)。
export function ritualSheet(){
 const out=plate(176*7,128*5),ctx=out.getContext('2d',{willReadFrequently:true});
 for(const [row,key] of sealNames.entries()){
  sealTimes.forEach((t,i)=>ctx.drawImage(sealFrame(key,t),176*i+38,128*row+14));
 }
 for(const [row,layer] of ['back','front'].entries()){
  shieldTimes.forEach((t,i)=>ctx.drawImage(shieldFrame(layer,t),176*i,(3+row)*128));
 }
 return out;
}
