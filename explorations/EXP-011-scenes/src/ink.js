// Page coordinates are 1600 × 900. Pigment is deliberately coarser than type.
let c=document.getElementById('paint').getContext('2d');
c.scale(.75,.75);c.imageSmoothingEnabled=false;
const {cos,sin,PI,abs,sqrt,exp,floor,round}=Math;
const clamp=a=>Math.max(0,Math.min(1,a));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const mix=(x,y,t)=>x+(y-x)*t;
const noise=n=>{const t=sin(n*72.23+2.3)*18364.494;return t-floor(t)};
const ink='#09060e', dark='#2c1920', wine='#901428', copper='#a56039', straw='#edb66e', iv='#fff0bc';
function stroke(points,col,w=1.65,fill){
  c.beginPath(); for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  if(col){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
}
function shape(p,fill,col=ink,w=2.25){stroke(p,col,w,fill)}
function oval(x,y,rx,ry,bg,col,w=1.5){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*PI);
  if(bg){c.fillStyle=bg;c.fill()}
  if(col){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
}
function at(x,y,fn,sx=1,sy=sx,angle=0){
  c.save();c.translate(x,y);if(angle)c.rotate(angle);c.scale(sx,sy);fn();c.restore()
}
function fade(alpha,fn){c.save();c.globalAlpha*=clamp(alpha);fn();c.restore()}
function light(x,y,r,color,strength=.6,ratio=1){
  if(strength<=0||r<=0)return;
  at(x,y,()=>{
    const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');
    c.globalAlpha*=clamp(strength);c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2)
  },1,ratio)
}
function flash(x,y,r,col,a,h=1){c.save();c.globalCompositeOperation='lighter';light(x,y,r,col,a,h);c.restore()}
function blot(x,y,w,h,alpha=.8){
  light(x,y,w,'#030106',alpha,h/w);
  light(x,y,w*.79,'#050409',alpha,h/w)
}
function jewel(x,y,r,color=straw,k=1.38){
  shape([x,y-r*k,x+r,y,x,y+r*k,x-r,y],color,ink,2);
  shape([x,y-r*k,x,y+1,x-r,y],iv,null);shape([x,y+r*k,x,y,x+r,y],'#652b26',null)
}
function chain(x,y,u,v,step=13,col='#895435'){
  const n=Math.max(1,round(Math.hypot(x-u,y-v)/step)), angle=Math.atan2(y-v,x-u)-PI/2;
  for(let i=0;i<n;i++){
    let t=(i+.5)/n;
    at(mix(x,u,t),mix(y,v,t),()=>{
      const a=i%2===0?3.7:1.5;
      oval(0,0,a,step*.58,null,ink,4.8);
      oval(0,0,a,step*.58,null,col,1.9);
      stroke([a,-2,a-.7,-6],'#ca915d',1.4)
    },step/13,1,angle)
  }
}
function vessel(id,x,y,w,angle=0,pitch=.25,pulse=0){
  c.drawImage(Cabinet.get(id,angle,pitch,pulse),Math.round(x-w/2),Math.round(y-w/2),w,w)
}
function sparkle(x,y,r,col='#ffd78f'){
  shape([x,y-r*1.5,x+r*.18,y-r*.2,x+r,y,x+r*.15,y+r*.15,x,y+r*1.6,x-r*.2,y+r*.1,x-r,y,x-r*.12,y-r*.17],col,null)
}
function drop(x,y,r){
  shape([x,y-r*2.4,x+r*.84,y-r*.35,x+r,y+r*.2,x+r*.6,y+r,x-r*.44,y+r,x-r,y+.2*r,x-r*.8,y-r*.51],'#990b24','#43071a',1.6);
  oval(x+.12*r,y+.17*r,r*.62,r*.77,'#de1927');oval(x+.4*r,y,r*.2,r*.44,'#ffb174')
}
function moth(x,y,s,t){
  at(x,y,()=>{
    for(let f of [1,-1])at(0,0,()=>{
      shape([0,0,3,-8,16,-14,14,-4,8,0,12,4,9,9,2,6],ink,ink);
      stroke([2,1,9,-5,13,-9],'#552127',1.3)
    },f*(.19+.89*abs(sin(t*7))),1)
  },s,s,.32*sin(t*2))
}
// Beaded gold rules and a two-sided cast brass grip. Only action surfaces carry the grip.
function silverLine(x,y,w,col='#bf8752'){
  for(const f of [-1,1]) at(x,y,()=>{
    shape([9,0,22,-2,w/2,0,22,1],col,null);
    stroke([14,5,28,3,33,1],copper,1.35);
  },f,1);
  jewel(x,y,4,col)
}
function grip(x,y,w,on=false,blood=false,off=false){
  const a=w/2,hi=off?'#816454':on?'#ffeba5':blood?'#f98b59':'#ce975c',lo=off?'#3b2927':blood?'#8e2028':'#81502e';
  at(x,y,()=>{
    if(on&&!off)light(0,0,a*1.25,blood?'#db2338':'#d68b3a',.34,.37);
    const p=[-a,0,-a+19,-12,-a+26,-26,a-26,-26,a-19,-12,a,0,a-19,12,a-26,26,-a+26,26,-a+19,12];
    shape(p,off?'#190f14':blood?'#480d1a':'#241418',ink,9);
    stroke([...p,-a,0],lo,3);
    for(const f of [-1,1])at(0,0,()=>{
      stroke([0,-25,a-27,-25,a-21,-11,a-7,-1],hi,1.5);
      stroke([0,22,a-34,22,a-26,10,a-18,5],lo,1.7);
      stroke([a-54,-20,a-35,-20,a-29,-11],hi,1.4);
      jewel(a-19,0,5,hi);jewel(a+7,0,2.4,hi)
    },f,1)
  })
}
function pointer(x,y,w,h){
  for(const i of [-1,1])for(const j of [-1,1])at(x+i*w/2,y+j*h/2,()=>{
    stroke([-17,0,-4,0,0,-4,0,-17],ink,5);
    stroke([-17,0,-4,0,0,-4,0,-17],'#ffe1a0',2)
  },i,j)
}
function motes(t,x,y,w,h,n,col,wind=1,speed=1){
  for(let i=1;i<n+1;i++){
    const phase=(noise(i*2)+t*speed*(.08+noise(i)*.15))%1;
    const X=x+(noise(i*5)-.5)*w+sin(t*speed+i)*wind*22;
    const Y=y-phase*h,k=.9+noise(3*i)*1.7;
    fade(sin(phase*PI),()=>{c.fillStyle=col;c.fillRect(X,Y,k,k*1.4);if(i%5===1)flash(X,Y,10,col,.27)})
  }
}
const box=(x,y,w,h=40)=>'left:'+(x-w/2)+'px;top:'+(y-h/2)+'px;width:'+w+'px;height:'+h+'px';
const note=(x,y,w,html,cl='',h=40)=>'<div class="text '+cl+'" style="'+box(x,y,w,h)+'">'+html+'</div>';
const button=(key,x,y,w,h,html,title,cl='',off=false)=>'<button type="button" class="hit '+cl+'" data-key="'+key+'" '+
    'style="'+box(x,y,w,h)+'" aria-label="'+title+'"'+(off?' aria-disabled="true"':'')+'>'+html+'</button>';
