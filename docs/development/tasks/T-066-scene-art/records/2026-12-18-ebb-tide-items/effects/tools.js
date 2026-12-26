// Ritual desk units, 2 ink pixels per unit. Draw onto the same limited-palette
// plate as the original spells. None of the helpers samples the game's RNG.
const coal='#0b0710',dark='#270f1c',bone='#ffedc5',pale='#fff9ca',wood='#775046',rim='#c4936e';
const rust=['#571523','#b82028','#ff633a','#ffc476','#fff6c4'];
const salt=['#14222c','#3d626b','#73b4b1','#bbf1d6','#f1ffda'];
const gold=['#542522','#995029','#e6a854','#ffdd8b','#fff5ca'];
const ash=['#32202b','#755050','#c49070','#eed3a1','#fff8cb'];
const pearl=['#291a21','#76514d','#bf9488','#eed6b4','#fff9dd'];
const black=['#15151a','#292930','#575358','#b49d85','#fff0c9'];
const tau=2*Math.PI;
const getKey=p=>BL.cards[p.n]?.tide||0;
const ler=(a,b,u)=>a+(b-a)*u;
const windowAt=(t,a,b,c,d)=>soft(t,a,b)*(1-soft(t,c,d));
const bump=(t,c,w)=>Math.max(0,1-Math.abs((t-c)/w))**2;
const easeOut=t=>1-(1-clamp(t))**3;
const waveAt=(a,r)=>[r*cos(a),r*sin(a)];
const mirror=fn=>{fn(1);fn(-1)};
const scatter=(i,k=0)=>{
  let n=(i+1)*33483+(k+12)*9167;
  n=Math.imul(n^(n>>>16),0x7feb352d);
  n=Math.imul(n^(n>>>15),0x846ca68b);
  return ((n^(n>>>16))>>>0)/4294967296
};
function stampAt(x,y,angle,sx,sy,fn){
  g.save();g.translate(x,y);
  if(angle)g.rotate(angle);
  g.scale(sx,sy);fn();g.restore()
}
function face(c,points,edge=coal,w=.96){
  g.beginPath();g.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
  g.closePath();
  if(edge){g.lineJoin='round';g.lineWidth=w*2;g.strokeStyle=edge;g.stroke()}
  g.fillStyle=c;g.fill()
}
function streak(col,w,...v){
  g.beginPath();g.moveTo(v[0],v[1]);
  for(let i=2;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);
  g.strokeStyle=col;g.lineWidth=w;g.stroke()
}
function cutLine(col,w,d,border=coal){
  line(border,w+1.25,d);line(col,w,d)
}
function halo(P,r,strength){
  glow(0,0,r,r,P[1],strength*.66);
  glow(0,0,r*.62,r*.62,P[2],strength*.56)
}
function flare(x,y,r,P=gold){
  if(r<.16)return;
  const w=r*.17;
  face(P[3],[x-r,y,x-w,y-w,x,y-r*1.33,x+w,y-w,x+r,y,x+w,y+w,x,y+r*1.33,x-w,y+w],null);
  rect(P[4],x-w,y-w,w*2,w*2)
}
function stud(x,y,r,P=gold){
  oval(coal,x,y,r+1,r+1);oval(P[2],x,y,r,r);
  oval(P[4],x-.22*r,y-.34*r,.57*r,.54*r);
  if(r>1.6)rect(P[0],x-.37*r,y-.13*r,.81*r,.44*r)
}
// Ballistic, chipped-off fragments. Never form a continuous stream.
function burst(x,y,t,P,n=9,sz=1,angle=-1.58,spread=4.8,grain=0){
  if(t<0||t>.57)return;
  const u=t/.55,fade=1-soft(t,.28,.55);
  faded(fade,()=>{
    for(let i=0;i<n;i++){
      const a=angle+spread*(scatter(i,grain)-.5),v=sz*(13+scatter(i,grain+3)*31);
      const step=2+u*(1-.28*u)*v,px=x+cos(a)*step,py=y+sin(a)*step+sz*26*u*u;
      const k=sz*(.68+scatter(i,grain+2)*1.55)*(1-u*.45);
      if(i%4===0)flare(px,py,k*1.6,P);
      else if(i%2===0)rect(P[3],Math.round(px*2)/2,Math.round(py*2)/2,k,k);
      else stampAt(px,py,a+u*4.8,k,k,()=>{
        face(P[i%3+1],[-.9,-.65,1.83,.15,-.35,.62],P[0],.29);
        streak(P[4],.38,-.8,-.55,1.33,.12)
      })
    }
  })
}
function pulse(P,t,r=20,stretch=1){
  if(t<0||t>.53)return;
  const p=clamp(t/.53),k=easeOut(p);
  faded((1-p)**1.4,()=>{
    for(let i=0;i<5;i++){
      const a=i*tau/5+.36+Math.PI*.14*k;
      ring(P[1],2.4,0,0,r*k,r*stretch*k,a,a+.82);
      ring(P[4],1.12,0,0,r*k,r*stretch*k,a,a+.82)
    }
  })
}
function flame(x,y,r,t,P=gold){
  if(r<=0)return;
  stampAt(x,y,.03*sin(t*15),r,r,()=>{
    const a=1.6*sin(18*t),b=1.4*cos(21*t);
    face(P[1],[0,4,-4,2,-4.4,-1,-2.7,-5,-2.1,-2.7,a,-11,2,-5,2.4,-2,4.3,-4+b,4,1,2.3,3.5],coal,.65);
    face(P[2],[0,3,-3,1.9,-3.5,-2.6,-1.65,-1.3,a*.6,-7+b,1.7,-2.9,2.6,-.9,2,2],null);
    face(P[4],[0,3,-1.64,1.2,.6,-3,.37,-1.45,1.66,1.3],null)
  })
}
function ellipseArc(x,y,r,a,b,th,P,aspect=1){
  if(r<=0||b<=a)return;
  ring(P[0],th+1.2,x,y,r,r*aspect,a,b);
  ring(P[3],th,x,y,r,r*aspect,a,b);
  const tip=b-.1;
  flare(x+r*cos(tip),y+aspect*r*sin(tip),1.6*th,P)
}
function chipped(P,x,y,len,th,a){
  stampAt(x,y,a,len,th,()=>{
    face(P[2],[0,0,.17,-.9,.63,-.58,1,.03,.24,.83],null);
    face(P[4],[0,0,.22,-.6,1,.03,.67,.03,.24,.15],null);
    face(P[1],[.25,.25,1,0,.24,.83],null)
  })
}
const gridLens=(p,b)=>{const {x,y}=placeOf(p,b);return [x,y]};
const heartCentre=s=>[s.side?right.x:left.x,bridge.view.heartY(35.2)];
const surface=(s,b,v=s.pool)=>b.base-b.h*clamp(v/s.maxV);
