// 640 x 360 logical pixels. Static architecture is built on load, never loaded from bitmaps.
function atelier(canvas){
 const W=640,H=360,ctx=canvas.getContext('2d',{alpha:false});
 let c=ctx,seed=37;
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const round=Math.round, sin=Math.sin,cos=Math.cos,pi=Math.PI,limit=(v,a,b)=>Math.max(a,Math.min(b,v));
 function surface(){const a=document.createElement('canvas');a.width=W;a.height=H;return a}
 const bg=surface(),caseBack=surface(),caseFront=surface();
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))};
 function line(x,y,u,v,col,w=1){
  const z=Math.max(Math.abs(u-x),Math.abs(v-y),1);
  for(let i=0;i<=z;i++)box(x+(u-x)*i/z,y+(v-y)*i/z,w,w,col)
 }
 function oval(x,y,w,h,col){
  h=Math.max(1,round(h));
  for(let j=-h;j<=h;j++){const u=round(w*Math.sqrt(1-j*j/(h*h)));box(x-u,y+j,2*u+1,1,col)}
 }
 function ring(x,y,w,h,col,a=0,b=2*pi){
  const n=Math.ceil(Math.max(w,h)*(b-a)*1.45);
  for(let j=0;j<=n;j++){const t=a+(b-a)*j/n;box(x+cos(t)*w,y+sin(t)*h,1,1,col)}
 }
 function poly(coords,color){
  const p=coords.map(([x,y])=>[round(x),round(y)]);
  const ys=p.map(v=>v[1]);
  for(let y=Math.min(...ys);y<=Math.max(...ys);y++){
   const xs=[];
   p.forEach(([x1,y1],i)=>{const [x2,y2]=p[(i+1)%p.length];if((y1<=y&&y2>y)||(y2<=y&&y1>y))xs.push(x1+(x2-x1)*(y-y1)/(y2-y1))});
   xs.sort((a,b)=>a-b);for(let i=0;i<xs.length;i+=2)box(xs[i],y,xs[i+1]-xs[i]+1,1,color)
  }
 }
 function glow(x,y,r,col,alpha=1){
  let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');
  c.save();c.globalAlpha*=alpha;c.globalCompositeOperation='lighter';box(x-r,y-r,2*r,2*r,g);c.restore()
 }
 function grad(y,h,colors){let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 const gold=['#221124','#572838','#925038','#d28947','#ffcb71','#fff4bb'],ice=['#0c1024','#202544','#344b69','#4883a2','#81c1ca','#d4f7ea'];
 function jewel(x,y,r,t='#eb3546'){
  for(let i=0;i<r;i++){let d=r-i;box(x-d,y+i,d*2+1,1,gold[1]);box(x-d,y-i,d*2+1,1,gold[4])}
  for(let i=0;i<r-1;i++){let d=r-1-i;box(x-d,y+i,d*2+1,1,'#6b112f');box(x-d,y-i,d*2+1,1,t)}
  box(x-1,y-1,1,2,gold[5])
 }
 function chain(x,y,a,b,step=5){
  const n=Math.ceil(Math.hypot(a-x,b-y)/step);
  line(x,y,a,b,'#110e20',2);
  for(let j=0;j<n;j++){
   let X=x+(a-x)*j/n,Y=y+(b-y)*j/n;
   ring(X,Y,j%2?1:2,3,gold[1]);box(X-1,Y-2,1,3,gold[3]);box(X,Y+2,1,1,gold[4])
  }
 }
 function star(x,y,r,col){line(x-r,y,x+r,y,col);line(x,y-r-1,x,y+r+1,col);box(x-1,y-1,3,3,col);box(x,y,1,1,'#fffddd')}
 const candles=[];
 function candle(x,y,h){
  box(x-3,y,7,h,'#211429');box(x-2,y,5,h,grad(y,h,['#c4834a','#6d3940','#2a172c']));
  box(x-2,y,1,h*.62,'#ffd486');box(x,y,2,h*.36,'#9f5842');box(x+2,y,1,4,'#ffc172');
  ring(x,y,3,1,'#ffd781');box(x,y-3,1,3,'#190f1e');box(x-4,y+h,9,2,gold[2]);box(x-3,y+h,4,1,gold[4]);
  candles.push([x,y-5,rng()*20]);
 }
 function hall(){
  c=bg.getContext('2d');box(0,0,W,H,grad(0,H,['#070818','#1b1f38','#0e1125','#201328']));
  glow(320,89,230,'#183553');glow(320,235,187,'#43142b',.58);
  // Lancets, mullions and tracery
  for(let s of [-1,1]){
   for(let k=0;k<4;k++){
    const x=320+s*(89+k*63),y=-18+(k%2)*23;
    for(let w of [34,31,28,26,22]){
     const col=w===34?'#090e20':w===31?'#2d3653':w===28?'#0e142b':w===26?'#334662':grad(y,212,['#192744','#356181','#213b57','#17192f']);
     for(let i=0;i<55;i++){let u=round(w*Math.pow(i/55,.64));box(x-u,y+i,u*2+1,1,col)}
     box(x-w,y+55,w*2+1,180,col)
    }
    for(let j=-2;j<=2;j++)box(x+j*8,y+19+9*Math.abs(j),2,183,'#141f39');
    for(let j=0;j<6;j++)ring(x+10*sin(j*pi/3),y+50+10*cos(j*pi/3),8,9,'#13192c');
    for(let r of [4,6,19,21])ring(x,y+50,r,r,'#0f1830');
    for(let j=0;j<7;j++)box(x-22,y+73+j*23,45,2,'#15203a')
    for(let j=0;j<140;j++)box(x-21+42*rng(),y+60+151*rng(),1+rng(),2+rng()*6,rng()>.5?'#8bcdeb1a':'#1112312b');
    for(let j=-2;j<=2;j++){
     let a=x+31+j*4;box(a,y+65,4,221,['#0b0b1a','#141731','#243151','#15162d','#0a0d20'][j+2]);
     box(a+1,y+70,1,192,'#5881ae24')
    }
    for(let j of [63,66,74,170,173,219,222,224])box(x+19,y+j,25,2,j%2?'#44303a':'#111025')
   }
   for(let i=0;i<6;i++){
    const x=320+s*(68+rng()*120);
    poly([[x,-2],[x+s*(4+22*rng()),-2],[x-s*65,222],[x-s*84,222]],'#6999c20b')
   }
   const drape=320+190*s;
   for(let j=0;j<65;j++){
    let w=1+Math.sin(j*.37);
    box(drape+j*s,0,1,round(72+2.2*j+16*sin(j*.28)),w>1.6?'#351329':w>1?'#220e26':'#130d20')
   }
   for(let j=0;j<4;j++)line(drape+j*s,0,drape+(67+j)*s,202,j===1?'#784037':'#2e1529')
  }
  for(let s of [-1,1]){
   const g=c.createLinearGradient(320+s*95,0,320+s*239,0);
   g.addColorStop(0,'#07061900');g.addColorStop(.47,'#080918de');g.addColorStop(1,'#070615f5');
   box(s<0?0:405,0,235,325,g);
   for(let j=0;j<3;j++)chain(320+s*(105+j*30),-8,320+s*(117+j*30),65-j*16,6);
   chain(320+114*s,-3,320+139*s,103);jewel(320+139*s,104,4);
   chain(320+121*s,101,320+162*s,61);chain(320+162*s,61,320+171*s,-5);
   for(let i=0;i<2;i++){
    let x=320+s*(129+i*9);
    box(x,220+i*7,2,85,'#3b2432');
    for(let j=0;j<3;j++){
     let y=224+i*12+Math.abs(j-1)*6;
     box(x+(j-1)*5,y,2,9,'#8b5944');glow(x+(j-1)*5,y-1,11,'#d84c12',.25);box(x+(j-1)*5,y-2,2,4,'#f6b05e')
    }
   }
  }
  box(0,288,640,72,grad(288,72,['#160f22','#24152b','#090917']));
  for(let i=-9;i<=9;i++)line(320+i*34,288,320+i*83,360,'#080b1b');
  for(let j of [291,298,311,333,358]){box(0,j,640,2,'#0a0918');box(0,j+2,640,1,'#3b2332')}
  for(let j=0;j<1500;j++)box(640*rng(),290+70*rng(),1+15*rng(),1,rng()>.5?'#88484a19':'#08061955');
  glow(320,317,120,'#70152d',.42);
  for(let i of [0,5,14,46])ring(320,317,237-i,35-i*.14,'#6f3731');
  for(let j=0;j<216;j++){let t=j*pi/108;line(320+sin(t)*212,317+cos(t)*31,320+sin(t)*(j%9?217:230),317+cos(t)*34,'#733934')}
  oval(320,312,149,21,'#070815');ring(320,310,144,19,gold[2]);ring(320,308,142,19,gold[3]);oval(320,307,140,18,'#25192d');
  for(let s of [-1,1]){
   for(let j=0;j<7;j++){
    const x=320+s*(144+18*j),h=9+round(rng()*29);candle(x,304-h+Math.abs(3-j)*2,h)
   }
   for(let j=0;j<6;j++){let h=15+rng()*46;candle(320+s*(260+j*11),328-h+rng()*13,h)}
  }
  // Behind the heart is a forged solar reliquary.
  for(let r of [32,34,40,43,45,49])ring(320,52,r,r,gold[r%3+1]);
  for(let j=0;j<96;j++){
   let t=j*pi/48,d=j%12===0?61:j%4===0?53:46;
   line(320+38*cos(t),52+38*sin(t),320+d*cos(t),52+d*sin(t),gold[j%4?2:4]);
   if(j%8===0)jewel(320+45*cos(t),52+45*sin(t),2)
  }
  for(let s of [-1,1]){
   chain(320+21*s,30,320+51*s,-5);chain(320+26*s,41,320+80*s,-6);
   for(let j=0;j<8;j++){
    const x=320+(44+j*5)*s,y=52+j*3;
    poly([[x,y],[x+24*s,y-15],[x+10*s,y+2],[x,y+4]],'#59303b');
    line(x,y,x+24*s,y-15,gold[3]);line(x,y+3,x+10*s,y+2,gold[2])
   }
  }
  for(let i=0;i<14500;i++)box(rng()*640,rng()*360,1,1,rng()>.5?'#83445510':'#0002171f')
 }
 const gx=215,gy=114,cw=42,ch=36;
 const X=x=>gx+cw*(x+.5),Y=y=>gy+ch*(y+.5);
 function stamped(x,y,w,h){
  box(x-1,y-1,w+2,h+2,'#150f1e');
  box(x,y,w,h,grad(y,h,[gold[4],gold[2],gold[1],gold[3],gold[1]]));
  for(let i=0;i<w;i++){
   const d=(i/w),f=sin(18*d+1)+.61*sin(43*d);
   if(f>1)box(x+i,y,1,h,'#ffc45b6e');
   if(f<-.5)box(x+i,y,1,h,'#170b2366')
  }
  box(x+2,y+1,w-4,1,'#ffdf8988');box(x+3,y+h-2,w-6,1,'#20152b88')
 }
 function flask(){
  c=caseBack.getContext('2d');
  box(210,111,221,186,grad(111,186,['#0e152ce8','#091326eb','#18112ad9']));
  for(let y=109;y<=300;y++){
   const d=Math.max(0,138-y,y-274),width=123-round(d*d*.025)-round(1.6*sin((y-134)*.046));
   for(let s of [-1,1]){
    const x=320+s*width;
    for(let j=0;j<=width-104;j++){
     let col=[0,2,4,3,1,2,2,3,4,3,2,2,1,1,2,1,1,1,1,1][j]||1;
     if(j===0)col=0;
     if((j===2||j===8)&&sin(y*.08+s)>.5)col=5;
     if((j===3||j===9)&&sin(y*.074+s)>.92)col=4;
     if((j===5||j===6)&&y>211)col=1;
     box(x-s*j,y,1,1,ice[col])
    }
    if(y%9===0)box(x-s*6,y,1,2,ice[5])
   }
  }
  for(let j=0;j<5;j++){
   const x=X(j);
   for(let s of [-1,1]){
    line(x+19*s,292,x+19*s,142,'#567faf0d',2);
    for(let i=0;i<=24;i++)box(x+s*19*(1-(i/24)**2),141-i,1,1,'#6998cc24')
   }
   ring(x,133,6,6,'#668dcd1a');
  }
  glow(320,215,130,'#123868',.14);
  for(let j=0;j<5;j++){
   box(215,114+36*j,210,1,'#41527626')
   for(let i=0;i<5;i++){
    box(215+42*i,114+36*j,1,36,'#41527629');
    if(i&&j){
     box(213+42*i,114+36*j,5,1,'#58799787');box(215+42*i,112+36*j,1,5,'#58799787')
    }
   }
  }
  c=caseFront.getContext('2d');
  for(let s of [-1,1]){
   for(let k=0;k<4;k++){
    line(320+s*(91-k*3),119,320+s*(102-k*2),134+k*10,k===1?'#8cdae42b':'#8cdae417',k===1?4:1);
    line(320+s*(99-k*2),252,320+s*(99-k*3),276+k*2,'#8cdae429',1)
   }
   for(let d=0;d<=103;d++){
    const j=Math.sqrt(1-(d/104)**2);
    box(320+d*s,115,1,6*j,'#8cd6ff0b');
    box(320+d*s,115+6*j,1,1,'#95effb33');
    box(320+d*s,293-6*j,1,1,'#95effb24')
   }
   for(let y=0;y<=5;y++){
    const x=320+s*108;
    box(x-2,114+36*y,6,1,'#f7d89e');
    for(let k=1;k<=4&&y<5;k++)box(x,114+36*y+7*k,3,1,'#9ac2ce')
   }
  }
  for(let [y,w,h] of [[99,188,4],[103,204,8],[111,193,4],[294,204,5],[298,219,9],[307,214,4],[311,230,4]])stamped(320-(w>>1),y,w,h);
  for(let s of [-1,1]){
   for(let j=0;j<8;j++){
    const x=320+(88+j*2)*s;
    line(x,102+j,x+s*19,120+j,ice[j===1||j===5?4:2],2)
   }
   for(let k=0;k<4;k++){
    line(320+(95-k*6)*s,106,320+(106-k*2)*s,124+k*2,gold[3-k%2]);
    line(320+(97-k*6)*s,106,320+(106-k*2)*s,124+k*2,gold[2-k%2])
   }
   for(let k=0;k<2;k++){
    const y=k?304:106,v=k?-1:1;
    const x=320+s*(k?110:99);
    for(let j=0;j<7;j++){
     line(x-s*(j*3+6),y,x+(k?8:14)*s,y+(31-j*4)*v,gold[j%2?2:3])
    }
    line(x+8*s,y,x+(k?8:14)*s,y+v*30,gold[4],2);
    line(x-14*s,y,x+8*s,y+v*30,gold[3]);jewel(x+6*s,y+18*v,4,'#45aacc');
    jewel(x,y,9);star(x,y-4,1,'#fff5bf')
   }
   for(let j=0;j<10;j++){
    let x=320+s*(13+9*j);
    for(let y of [106,302]){
     line(x-4,y-2,x,y+2,gold[2]);line(x,y+2,x+4,y-2,gold[4]);box(x,y-1,2,1,gold[5]);
     if(j%3===1)jewel(x,y,3,'#467e99')
    }
   }
   for(let j=0;j<4;j++){
    line(320+6*s,302+j,320+30*s,300+j,gold[3-j%2])
   }
   line(320+s*7,98,320+s*6,114,ice[4],2);
  }
  jewel(320,304,10);jewel(320,304,7);
  oval(320,105,12,9,gold[1]);ring(320,105,12,9,gold[4]);
  oval(320,105,8,8,'#210e25');ring(320,105,8,8,gold[2]);jewel(320,105,5);
 }
 // Surface of revolution, viewed at a slight elevation. Shaded glass and chased metal.
 function cup(x,y,id,ratio,ready,wet,dir,t,selected){
  const hue=['#f13f50','#98e7ff','#43dacf'][id];
  if(ready||selected)glow(x,y,28,ready?'#d5721c':'#4594d3',.35+.085*sin(t*6));
  if(ready||selected){
   for(let s of [-1,1])for(let k of [-1,1]){
    const b=ready?gold[4]:ice[4];
    line(x+19*s,y+15*k,x+14*s,y+15*k,b);line(x+19*s,y+15*k,x+19*s,y+11*k,b);
   }
  }
  const upper=y-9,H=18,r=id===2?13:16;
  const width=q=>id===0?16-2*q-5*q**5:id===1?16*Math.sqrt(1-.88*q*q):13-5*q**3;
  const liquid=upper+round((1-ratio)*H);
  function metal(Y,w,depth){
   for(let i=-w;i<=w;i++){
    let u=i/w,ny=Y+depth*Math.sqrt(Math.max(0,1-u*u));
    const q=sin(u*12+1)+.41*cos(4*u-.7+t*.6);
    box(x+i,ny,1,3,gold[1]);box(x+i,ny,1,1,gold[q>.72?5:q>0?4:3]);box(x+i,ny+2,1,1,gold[q<0?1:3])
   }
  }
  oval(x,y+13,12,2,'#090918');metal(y+11,10,1);metal(y+9,7,1);
  oval(x,upper,r,4,'#0d0c22');
  ring(x,upper,r,4,gold[4]);ring(x,upper,r-1,3,ice[2]);
  for(let j=0;j<H;j++){
   const q=j/H,w=round(width(q));
   for(let i=-w;i<=w;i++){
    let u=i/w,n=Math.sqrt(Math.max(0,1-u*u)),f=sin(u*8+j*.07)+.34*sin(u*23);
    const yy=upper+j+round(3*n*(1-q)),fill=yy>=liquid;
    let col=fill?['#781134','#bf133c','#ee273d','#ff714c']:['#191531','#2c284e','#416082','#84aaca'];
    box(x+i,yy,1,2,col[f>1.12?3:f>.6?2:f>-.32?1:0]);
    if(Math.abs(i)===w)box(x+i,yy,1,2,ice[4])
   }
  }
  if(ratio>0){
   const w=round(width(1-ratio))-1;
   oval(x,liquid,w,2,'#d81341');ring(x,liquid,w,2,'#ff6949');line(x-w+3,liquid-1,x-1,liquid-1,'#ffb85c');
  }
  metal(upper,r,3);
  for(let s of [-1,1]){
   if(id===0||id===2&&s===dir){
    poly([[x+s*(r-4),upper],[x+s*20,upper-4],[x+s*r,upper+5]],gold[2]);
    line(x+s*(r-4),upper,x+s*20,upper-4,gold[5]);
    line(x+s*r,upper+3,x+s*20,upper-3,gold[3])
   }else{ring(x+s*(r-1),upper+5,4,5,gold[3]);box(x+s*(r+2),upper+2,1,3,gold[5])}
   line(x+s*(r-1),y-4,x+s*6,y+9,gold[2]);line(x+s*(r-2),y-4,x+s*5,y+9,gold[4]);
   line(x+s*(r-4),y-3,x+s*(r-5),y+2,ice[5]);jewel(x+s*(r-1),y-4,2,hue)
  }
  jewel(x,y+1,8,hue);
  if(id===0){
   poly([[x-6,y-6],[x,y-10],[x+6,y-6],[x,y+8]],'#441229');
   poly([[x-3,y-6],[x,y-10],[x+3,y-6],[x,y+6]],'#ef2e42');line(x,y-8,x,y+4,'#ffc098');line(x-5,y-5,x+5,y-5,gold[4]);box(x-1,y-11,3,3,gold[3])
  }else if(id===1){
   poly([[x-6,y-4],[x,y-7],[x+6,y-4],[x+5,y+3],[x,y+8],[x-5,y+3]],'#ffe5a5');
   poly([[x-4,y-3],[x,y-5],[x+4,y-3],[x+3,y+3],[x,y+6],[x-3,y+3]],'#4389a9');
   line(x,y-5,x,y+5,'#cffbf1',2);line(x-4,y-1,x+4,y-1,'#f3ffef')
  }else{
   oval(x,y+2,4,5,'#1f557f');poly([[x,y-6],[x-4,y+2],[x+4,y+2]],'#65ede2');oval(x,y+2,3,3,'#62d9d5');box(x-2,y,2,3,'white')
  }
  if(ready){
   star(x+round(sin(t*2+id)*14),upper+1,2,'#fff4ad');glow(x,upper,12,'#ff6411',.2);
   line(x-9,y+15,x+9,y+15,gold[5]);
  }
  if(wet||ratio>0&&!ready){
   box(x-13,y+14,27,3,'#1d1027');box(x-12,y+15,round(25*ratio),1,wet?'#ffd46e':'#ff454d')
  }
 }
 function tube(points,q,t,guide){
  const thick=q>1?4:2;
  let k=0;
  for(let i=1;i<points.length;i++){
   const [x,y]=points[i-1],[u,v]=points[i],len=Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v)));
   for(let j=0;j<len;j++,k++){
    const a=x+(u-x)*j/len,b=y+(v-y)*j/len;
    if(guide){
     if(((k-round(t*16))%9+9)%9<5)box(a,b,q>1?2:1,1,q>1?'#fb815c':'#df9369')
    }else{
     let w=thick+(sin(k*.31-t*17)>.7?1:0);
     box(a-w/2-1,b,w+2,2,'#5c1035');box(a-w/2,b,w,2,'#d21a3c');
     box(a-w/2,b,1,1,sin(k*.37-t*19)>.42?'#ffbd82':'#ff503d')
    }
   }
  }
  const [u,v]=points.at(-1);
   if(!guide){
   glow(u,v,9,'#fc3222',.5);
   for(let j=0;j<7;j++){
    let f=(t*2.7+.39*j)%1;
    box(u+((j%2)*2-1)*(3+j)*f,v-20*f*(1-f),1+j%2,2,j%2?'#ff9c65':'#ff2744')
   }
  }else{line(u-2,v-3,u,v,'#f99364');line(u,v,u+2,v-3,'#f99364')}
 }
 function path(s,t,pre,water){
  const {lines}=Flow.route(s,pre);
  for(const l of lines){
   const x=l.x<0?214:l.x>4?426:X(l.x);
   const a=l.from?(l.x<l.from.L?X(l.from.L)-16:X(l.from.R)+16):320;
   const start=l.from?Y(l.start-1)-9:91;
   let end=Math.min(water,l.y===5?295:Y(l.y)-12);
   if(end<=start)continue;
   const turn=Math.min(7,(end-start)*.5);
   tube(l.from?[[a,start],[a+(x-a)*.4,start-1],[a+(x-a)*.84,start+turn*.3],[x,start+turn],[x,end]]:[[320,90],[320,108],[320,end]],l.q,t,pre)
  }
 }
 function pool(y,t,sub){
  if(y>=294)return;
  for(let x=211;x<430;x++){
   let b=y+1.1*sin(x*.13+t*3)+.7*sin(x*.23-t*4);
   const d=295-b;
   box(x,b,1,d,'#7a0b31af');box(x,b,1,Math.min(d,12),'#b1133d42');
   box(x,b+1,1,2,'#bb173d');box(x,b,1,1,'#ff6154');
   const r=(x-320)/110;
   box(x,b+Math.min(d,5*Math.sqrt(1-r*r)),1,1,'#ff586352');
   if(Math.abs(r)>.88)box(x,b,1,d,'#e7384227')
   if(sin(x*.16+t)+cos(x*.53-t)>.7)box(x,b,1,1,'#ffe099')
  }
  glow(319,292,Math.min(104,295-y),'#ff193d',.2);
  for(let j=0;j<9;j++){
   const x=232+22*j;
   line(x,292,x+3*sin(t*3+j),294-(294-y)*.67,'#ff486512',2);
   ring(x+3*sin(t+j),293,9+4*sin(t*3+j),3,'#eb47614d')
  }
  for(let i=0;i<60;i++){
   let u=(i*.114+t*.29)%1,x=219+(i*71.4)%202;
   box(x,294-u*(291-y),1+(i%2),1,i%3?'#ed476557':'#fba7689c')
  }
 }
 function fallback(t){
  // Local procedural volume projection for browsers with hardware acceleration off.
  const k=1+.064*sin(5.24*t);
  for(const s of [-1,1]){
   line(320+s*10,45,320+s*17,-4,'#791733',7);
   line(320+s*12,45,320+s*19,-4,'#f44346',2)
  }
  ring(320,31,13,15,'#f54a4a');
  for(let j=-26;j<=29;j++){
   let r=round((j<0?Math.sqrt(1-j*j/730):1-(j/31)**1.5)*25*k);
   for(let i=-r;i<=r;i++){
    let z=Math.sqrt(1-(i/(r||1))**2),l=.6*z-.42*i/r-.38*j/29+.08*sin(.86*j+.04*i*i);
    box(320+i-j*.16,58+j,1,1,['#470d27','#791533','#ad173a','#d12337','#fa493e','#ffa570'][limit(Math.floor(l*5),0,5)])
   }
  }
  for(let j=0;j<5;j++)line(324-j*2,36+j*6,300+j*2,53+j*5,'#7a132f');
 }
 hall();flask();c=ctx;
 let heart=null;
 try{heart=makeHeart()}catch(e){console.error(e)}
 const dust=Array.from({length:90},()=>[rng()*640,rng()*358,3+rng()*9,rng()*9]);
 function render(s,t,pre,selected,drag,bursts){
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(bg,0,0);
  for(let [x,y,k] of candles){
   let n=sin(t*9+k)+sin(t*6+k*7);glow(x,y,19+n*2,'#e85018',.39);
   oval(x,y,2,3,'#ef6221');line(x,y,x+n,y-5-n,'#ffab3a',2);box(x,y-2,1,5,'#fff7aa')
  }
  for(let [x,y,v,f] of dust){
   let a=(y-t*v+3600)%360;box(x+5*sin(t*.58+f),a,1,1,sin(t+f+a)>.32?'#faab5da6':'#d965402d')
  }
  glow(320,51,63,'#ff9825',.36+.07*cos(t*5.24));
  glow(320,55,34,'#f13117',.4);
  if(heart)ctx.drawImage(heart(t),270,0);else fallback(t);
  if(s.shieldUntil>s.time){
   ring(320,52,38,44,ice[4]);ring(320,52,40,45,ice[3]);
   star(320+39*sin(t*4),52+44*cos(t*4),2,'#ecffef')
  }
  ctx.drawImage(caseBack,0,0);
  let level=294-s.pool*3.6;
  pool(level,t);
  if(pre){
   for(let i=0;i<5;i++)for(let j=0;j<5;j++){
    if(drag&&drag.x===i&&drag.y===j)box(X(i)-20,Y(j)-17,41,35,'#ffb36236');
    if(drag){box(X(i)-1,Y(j),3,1,ice[3]);box(X(i),Y(j)-1,1,3,ice[3])}
   }
  }
  if(!s.ended)path(s,t,pre,level);
  if(pre){
   let d=(t*1.38)%1;
   oval(320,91+d*d*35,2,3,'#b31836');box(319,90+d*d*35,1,2,'#ff9761')
  }
  for(const g of s.groups){
   const ratio=g.vol/g.cap,ready=Flow.full(g);
   for(const p of g.cells){
    const x=X(p.x),y=Y(p.y);
    if(g.cells.length>1){
     box(x-21,y-18,42,36,'#c687351f');
     for(let [i,j] of [[0,1],[0,-1],[1,0],[-1,0]]){
      if(g.cells.some(h=>h.x===p.x+i&&h.y===p.y+j))continue;
      box(x+21*i-(i?0:21),y+18*j-(j?0:18),i?1:42,j?1:36,ready?gold[5]:gold[3])
     }
    }
    cup(x,y,p.id,ratio,ready,g.sub,p.dir,t,selected===p.id);
    if(pre&&p.dir){const a=x+p.dir*18;line(a,y-10,a+p.dir*5,y-10,'#9ff5e6');line(a+p.dir*3,y-12,a+p.dir*5,y-10,'#9ff5e6')}
   }
  }
  ctx.drawImage(caseFront,0,0);
  if(!pre&&!s.ended){
   const yy=Math.max(92,Math.min(level,116));
   if(level>114){
    for(let j=90;j<yy;j++){box(318,j,5,1,'#bd143c');box(319,j,1,1,sin(j*.38-t*18)>.45?'#ffac77':'#ff483e')}
    glow(320,104,12,'#ff431f',.32)
   }
  }
  for(const b of bursts){
   const u=(t-b.t)/.68;if(u>=1)continue;
   c.save();c.globalAlpha=1-u;
   ring(b.x,b.y,11+24*u,10+18*u,b.color);
   for(let j=0;j<18;j++){
    const a=j*2.39,d=10+u*(18+j);
    box(b.x+sin(a)*d,b.y+cos(a)*d+11*u*u,2,2,j%2?gold[4]:b.color)
   }
   if(!b.sub){let yy=b.y+(294-b.y)*Math.min(1,3*u);tube([[b.x,b.y],[b.x,yy]],2,t,false)}
   c.restore()
  }
 }
 function icon(target,id,dir){
  c=target.getContext('2d');c.clearRect(0,0,44,40);
  cup(21,20,id,.35,false,false,dir,0,false);c=ctx
 }
 return {render,icon,X,Y,gx,gy,cw,ch,webgl:!!heart}
}
