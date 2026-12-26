// EXP-010 暮祷 · R8 · 基于下述 EXP-008 源件独立改绘，待审阅。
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
 ['140714','401025','8a1826','ce2a29','ff6333','ffb65c','fff0ac'],
 ['08131a','17292e','305659','4d9386','8ad8b9','d6ebb3','ffecad'],
 ['130811','381422','662021','b35225','ed8c31','ffd46c','fff4ce']
];
function engravedSeal(i){
  const N=sealSize,O=sealRadius,ink=new Uint8Array(N*N),atTime=new Float32Array(N*N);
  const teeth=[],lobes=[3,6,5][i],ray=TAU/lobes;
  const point=(a,u,r)=>[sin(a)*r+cos(a)*u,-cos(a)*r+sin(a)*u];
  function dot(p,c,t){
    const x=O+Math.round(p[0]),y=O+Math.round(p[1]);
    if(x<1||x>=N-1||y<1||y>=N-1)return;
    const n=x+N*y;
    if(c<ink[n])return;
    ink[n]=c;atTime[n]=t;
  }
  function cutLine(path,c,t,l=.14,weight=0){
    for(let j=1;j<path.length;j++){
      const [x,y]=path[j-1],[a,b]=path[j];
      const n=Math.ceil(Math.hypot(b-y,a-x)*2.1);
      for(let k=0;k<=n;k++){
        const f=k/n,h=(j-1+f)/(path.length-1);
        const p=x+f*(a-x),q=y+f*(b-y);
        dot([p,q],c,t+h*l);
        if(weight&&h>.09&&h<.86){
          dot([p+weight,q+.74],Math.max(1,c-2),t+h*l);
        }
      }
    }
  }
  const arc=(a,b,r,c,t,weight=0)=>{
    const path=Array.from({length:48},(_,j)=>{
      const angle=a+(b-a)*j/47;
      return point(angle,0,r+.36*sin(11*angle)+.26*sin(21*angle+.43));
    });
    cutLine(path,c,t,.24,weight);
  };
  for(let s of [-1,1]){
    arc(PI+.09*s,PI+s*(PI-.12),35,3,.026,-.8);
    arc(PI+.23*s,PI+s*(PI-.28),31,2,.12);
  }
  for(let j=0;j<lobes;j++){
    const a=j*ray,b=a+.5*ray;
    const onset=.332+.22*abs(cos(a*.5));
    const strike=(shape,c,dt=0,weight=0,angle=a)=>cutLine(shape.map(([u,r])=>point(angle,u,r)),c,onset+dt,.143,weight);
    arc(a+.19,b-.068,40,3,onset-.14);
    arc(b+.123,a+ray-.19,39,3,onset-.05);
    arc(a+.199,b-.091,36,4,onset-.235,1);
    arc(b+.05,a+ray-.13,29,3,onset-.26);
    for(let s of [-1,1]){
      strike([[s*7,34],[s*4,37],[s*3,42],[0,48]],4,.029,s);
      strike([[0,48],[s*2,39],[0,31]],5,.122);
      strike([[s*6,36],[s*5,30],[0,24]],3,.11);
      strike([[s*6,37],[s*3,40],[0,44]],3,.21,0,b);
    }
    dot(point(b,0,39),6,onset+.19);
    if(i===0){
      cutLine([point(a,0,33),point(a+ray,0,33)],4,onset-.11,.34,.61);
      for(const s of [-1,1]){
        strike([[s*3,36],[s*12,41],[s*11,35],[s*5,30],[s*3,23],[0,16]],5,.045,s);
        strike([[s*3,24],[s*7,26],[s*6,21]],3,.126);
        strike([[s*5,25],[s*4,32],[0,39]],4,.227,s,b);
      }
      arc(b-.44,b+.27,22,3,onset-.08);
    }else if(i===1){
      cutLine([point(a,0,30),point(b,0,21),point(a+ray,0,30)],4,onset-.055,.144,.86);
      strike([[0,23],[-6,30],[-3,35],[0,38],[4,34],[6,30],[0,23]],5,.069);
      strike([[-2,31],[0,28],[2,31],[0,34],[-2,31]],4,.18);
      strike([[0,30],[0,38]],4,.151,1,b);
      arc(b-.114,b+.104,28,3,onset-.11);
    }else{
      cutLine([point(a,0,32),point(b,-3,20),point(a+ray,0,30)],4,onset-.15,.281,.82);
      strike([[-8,29],[-5,40],[2,46],[6,35],[5,28],[2,23],[-1,22]],5,.089,1);
      strike([[-1,25],[2,31],[-3,36],[-5,31]],4,.121);
      strike([[-6,33],[-2,29],[1,25],[4,30],[6,31]],4,.103,.64,b);
    }
    for(let h=0;h<5;h++){
      const angle=a+(.21+h*.133)*ray;
      if(h===2)continue;
      cutLine([point(angle,0,37),point(angle,0,40+h%2)],h%2?3:4,onset+.086*h,.046);
    }
    dot(point(a,0,46),6,onset+.24);
  }
  for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){
    const n=x+N*y;
    if(!ink[n])continue;
    const cut=((x*883+y*311)^(x*y*629))%29;
    if(ink[n]===3&&cut===2)continue;
    if(ink[n]>2&&(cut===1||cut===7))ink[n]--;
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
const shieldTones=['#070c15','#122536','#1c4150','#417d74','#74ba9c','#a8e9c5','#daeead','#ffefb7'].map(rgb);
// Hand-sized pixel sprite. The edge is one bright stair and a darker return.
// Its footprint follows the orbit, the ink does not inherit any of the heart's lights.
function hexTile(x,y,z,amount,shock,echo,index,t){
 if(amount<.025)return;
 const face=abs(z),near=soft(z,-.61,.16),heat=shock+.42*echo;
 const size=.68+.32*amount;
 const width=Math.round((7+4.6*face)*size*(1-.06*shock)),height=Math.round((9+3.1*face)*size);
 const edgeLight=(.71+.41*near)*(.962+.142*face);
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
    const scratch=(i*2+j+50)%6<1&&j<0&&i>0;
    const fill=.066+.083*angle*(1-f)+.046*(m===1)+.146*scratch;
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
 // A hollow keystone. The upper edge takes a second, broken impression.
 for(let s of [-1,1]){
  for(let j=0;j<4;j++){
   set(s*j,-h-1+j,6-j%2,.95);
   set(s*j,-h+5-j,5,.66);
  }
  set(s*(w-2),h-6,4,.81);set(s*(w-3),h-5,6,.67);
 }
 if(shock>.18){
  for(let j=-5;j<=5;j++){set(0,j,7,.93);set(j,0,7,.71)}
  for(let j=1;j<5;j++)set(j,-j,6,.72);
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
