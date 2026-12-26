// Generated inside EXP-011 by tools/bottle-snapshot.cjs. Source is read-only.
// ../EXP-008-ritual-table/battle-study.js SHA-256 c178c922ab7cd0af5c12f21960becc2da428f7eb5b8c6118e4d81b560fe11aff
const combatContact=[[91.78134610493925,178.8931790040372],[91.8414049768457,178.87073113772854],[91.93287553812817,178.7748554228737],[92.03764092231185,178.6245412206382],[92.13495106019606,178.44956010225746],[92.2055324855423,178.2845692242294],[92.23540568143638,178.16224705342776],[96.24529068858918,32.099334668413185]];
function createCombatBody(samples){
'use strict';
const state={yaw:10.8,phase:1,bare:false,light:2,view:0,spell:1,mode:0,rate:1};
const settings={amber:'#FFD59B',flesh:'#BD3042',blood:'#FC4B42',bone:'#E1D2B7',ivory:'#D5B790',bead:'#34869B',silver:100,grime:100,hand:100,pitch:13.9,width:78,space:236,wood:100,touch:true,waiting:true,ornament:100,mass:100,throb:100,sheen:100,spray:true};
let g;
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
function dot(c,x,y,w=1,h=w){rect(c,x,y,w,h)}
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
const PI=Math.PI,TAU=2*PI,rad=PI/180,cos=Math.cos,sin=Math.sin,abs=Math.abs,pow=Math.pow;
const TX=112,TY=30;
const S=samples,W=224*S,H=232*S,N=W*H;
const plate=(w,h)=>{const el=document.createElement('canvas');el.width=w;el.height=h;return el};
const tile=plate(W,H),tileG=tile.getContext('2d',{willReadFrequently:true});
const frame=tileG.createImageData(W,H),buf=frame.data;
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
function draw(pose,foe,insideGlass){
  [A,B,C,D]=pose;half=settings.width/2;enemy=foe;
  near.fill(-10000);far.fill(10000);depth.fill(-10000);
  tag.fill(0);opaque.fill(0);seed=3726;
  shellMesh();rear();
  insideGlass({billboard,backboard,prism,S,W,H,N,TX,TY,near,far,depth,opaque,tag});
  neck();ironwork();glassPass();
  return tile
}
return {draw,TX,TY,S,sha256:"c178c922ab7cd0af5c12f21960becc2da428f7eb5b8c6118e4d81b560fe11aff"}
}
