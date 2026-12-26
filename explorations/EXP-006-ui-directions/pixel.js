// Draw in 512 × 288 logical pixels. All sprites and textures originate here.
'use strict';
const W=512, H=288, PI=Math.PI, {sin,cos,round,floor,ceil,min,max,abs}=Math;
const ink='#0b0915', wine='#521637', carmine='#b31b3b', scarlet='#ff3943', blush='#ff9b7b',
      cream='#fff4d2', pearl='#dcdcf1', ice='#93f4f5', plum='#d9afff', honey='#efb864', iron='#605a76',
      brass=['#281527','#522434','#905041','#cf7e46','#ffcc76','#fff3ac'],
      glass=['#131329','#343152','#526087','#828ab4','#bbcedd','#f7f4e3'],
      bone=['#24132a','#5b3141','#905650','#c38d6c','#eed1a0','#ffefcc'];
let c, labels, seed;
function surface(w,h) {
  const cv=document.createElement('canvas');
  cv.width=w;cv.height=h;
  cv.getContext('2d').imageSmoothingEnabled=false;
  return cv;
}
function sprite(w,h,paint) {
  const prior=c, cv=surface(w,h);
  c=cv.getContext('2d'); paint(); c=prior;
  return cv;
}
function put(s,x,y,w=s.width,h=s.height,opacity=1) {
  c.save();c.globalAlpha*=opacity;c.drawImage(s,round(x),round(y),round(w),round(h));c.restore();
}
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function ri(a,b){return a+floor(random()*(b-a+1))}
function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))}
function pt(x,y,col){box(x,y,1,1,col)}
function ln(x,y,X,Y,col,n=1,period=0) {
  let steps=max(1,ceil(max(abs(X-x),abs(Y-y))));
  c.fillStyle=col;
  for(let i=0;i<=steps;i++) if(!period||i%period<period/2)
    c.fillRect(round(x+(X-x)*i/steps)-floor(n/2),round(y+(Y-y)*i/steps)-floor(n/2),n,n);
}
function line(col,p,n=1,period=0){
  for(let i=2;i<p.length;i+=2)ln(p[i-2],p[i-1],p[i],p[i+1],col,n,period);
}
function shape(col,p) {
  let a=[], b=[];
  for(let i=1;i<p.length;i+=2)b.push(p[i]);
  for(let y=max(0,ceil(min(...b))); y<=min(c.canvas.height-1,max(...b));y++) {
    a.length=0;
    for(let j=p.length-2,i=0;i<p.length;j=i,i+=2) {
      let y0=p[j+1],y1=p[i+1];
      if((y0<=y&&y1>y)||(y1<=y&&y0>y))a.push(p[j]+(p[i]-p[j])*(y-y0)/(y1-y0));
    }
    a.sort((u,v)=>u-v);
    for(let i=0;i<a.length-1;i+=2)box(round(a[i]),y,round(a[i+1])-round(a[i])+1,1,col);
  }
  line(col,[...p,p[0],p[1]]);
}
function oval(x,y,w,h,col) {
  w=max(0,w);h=max(1,round(h));for(let i=-h;i<=h;i++){
    let d=round(w*Math.sqrt(max(0,1-i*i/(h*h))));box(x-d,y+i,d*2+1,1,col);
  }
}
function arc(x,y,r,s,a,b,col,n=1,period=0) {
  let steps=ceil(max(r,s)*abs(b-a)*1.1);
  c.fillStyle=col;
  for(let i=0;i<=steps;i++) {
    if(period&&i%period>=period/2)continue;
    let t=a+(b-a)*i/steps;
    c.fillRect(round(x+r*cos(t))-floor(n/2),round(y+s*sin(t))-floor(n/2),n,n);
  }
}
function ring(x,y,r,col,n=1,period=0){arc(x,y,r,r,0,2*PI,col,n,period)}
function wash(x,y,w,h,top,bottom){
  let g=c.createLinearGradient(x,y,x,y+h);
  g.addColorStop(0,top);g.addColorStop(1,bottom);box(x,y,w,h,g);
}
function glow(x,y,r,clr,alpha=1,squeeze=1) {
  c.save();c.translate(round(x),round(y));c.scale(1,squeeze);c.globalAlpha*=alpha;
  const g=c.createRadialGradient(0,0,0,0,0,r);
  g.addColorStop(0,clr);g.addColorStop(.4,clr+'77');g.addColorStop(1,clr+'00');
  box(-r,-r,r*2,r*2,g);c.restore();
}
function diamond(x,y,w,h,col){shape(col,[x-w,y,x,y-h,x+w,y,x,y+h])}
function shine(x,y,r,col=cream){ln(x-r,y,x+r,y,col);ln(x,y-r-1,x,y+r+1,col);pt(x,y,'#fff')}
function label(str,x,y,size=7,col=cream,align='center',weight=600){
  labels.push({str,x,y,size,col,align,weight});
}
function finish(cv,art,scale) {
  let ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;
  ctx.drawImage(art,0,0,cv.width,cv.height);ctx.save();ctx.scale(scale,scale);
  ctx.lineJoin='round';ctx.textBaseline='middle';
  for(const {str,x,y,size,col,align,weight} of labels){
    ctx.textAlign=align;ctx.font=weight+' '+size+'px "Microsoft YaHei UI","Microsoft YaHei","PingFang SC",sans-serif';
    ctx.lineWidth=1.45;ctx.strokeStyle='#100d19cf';ctx.strokeText(str,x,y+.4);
    ctx.fillStyle=col;ctx.fillText(str,x,y);
  }
  ctx.restore();
}
const numberFont={
  '0':[14,27,27,27,27,27,14],'1':[4,12,28,12,12,12,30],'2':[14,27,3,6,12,24,31],
  '3':[30,3,3,14,3,3,30],'4':[6,14,22,22,31,6,6],'5':[31,24,30,3,3,27,14],
  '6':[14,24,24,30,27,27,14],'7':[31,27,3,6,6,12,12],'8':[14,27,27,14,27,27,14],
  '9':[14,27,27,15,3,6,12],'.':[0,0,0,0,0,24,24],'+':[0,4,4,31,4,4,0],'-':[0,0,0,31,0,0,0]
};
function number(text,x,y,scale=1,col=cream,align='center'){
  text=String(text);
  let width=([...text].reduce((v,ch)=>v+(ch==='.'?3:6),0)-1)*scale;
  let l=round(x-(align==='right'?width:align==='center'?width/2:0)), t=round(y-3.5*scale);
  for(const shade of [true,false]){
    let dx=0;
    for(const ch of text) {
      numberFont[ch].forEach((row,j)=>{
        for(let i=0;i<5;i++)if(row&(16>>i))
          box(l+dx+i*scale,t+j*scale+(shade?1:0),round(dx+(i+1)*scale)-round(dx+i*scale),round((j+1)*scale)-round(j*scale),shade?ink:col);
      });dx+=(ch==='.'?3:6)*scale;
    }
  }
}
function chain(x,y,Y,pal=brass){
  for(let v=y;v<Y;v+=7){
    box(x-2,v,5,5,ink);box(x-1,v,3,5,pal[2]);box(x,v+1,1,3,ink);
    box(x-1,v,1,3,pal[4]);box(x,v+4,1,4,pal[3]);pt(x,v+6,pal[5]);
  }
}
function bolt(x,y,pal=brass) {
  oval(x,y,3,3,ink);oval(x,y,2,2,pal[2]);line(pal[4],[x-2,y,x-1,y-1,x+1,y-1]);pt(x,y,pal[1]);pt(x-1,y-1,pal[5]);
}
// Anatomical study. The arch is built behind the pulmonary trunk, with branches
// crossing the anterior surface. The apex stays in line with the inlet.
const organ=sprite(64,72,()=>{
  const edge='#200d22', d='#521134', v='#85203d', m='#b7233d', red='#e0333e',
        light='#ff5845', peach='#ff8560', spot='#ffe0a0';
  const patch=(p,...colors)=>{shape(colors[0],p); if(colors[1])line(colors[1],p)};
  function tube(path,a,b){
    line(edge,path,9);line(d,path,7);line(v,path,5);
    line(a,path.map((v,i)=>v-(i%2?0:1)),3);line(b,path.map((v,i)=>v-1));
    let x=path[0],y=path[1];oval(x,y,5,3,edge);oval(x,y,4,2,b);oval(x,y+1,3,1,edge);
  }
  tube([12,11,14,22,18,34],m,peach);
  tube([47,9,43,19,40,27],m,light);
  tube([24,6,27,14,27,22],red,peach);
  tube([35,4,34,12,34,22],red,peach);
  shape(edge,[12,25,17,15,26,10,35,9,44,12,50,19,52,31,46,33,41,25,36,21,29,21,23,27]);
  shape(m,[14,25,19,16,26,12,36,11,43,14,48,20,50,29,44,29,39,22,34,19,28,20,24,24]);
  shape(red,[16,24,22,15,30,12,38,12,43,16,38,16,36,18,26,20]);
  line(light,[20,20,23,16,30,13,36,13],2);line(peach,[24,16,29,14,32,14]);pt(25,15,spot);
  tube([9,21,15,22,20,30],v,light);
  tube([56,23,49,25,43,30],v,m);
  const body=[7,36,9,28,16,23,25,23,31,28,39,22,47,22,56,29,59,38,58,46,54,53,47,60,36,68,31,70,24,66,16,59,10,49];
  shape(edge,body);
  shape(d,[8,36,11,29,18,24,27,25,34,30,43,23,51,26,57,34,57,44,52,54,44,60,32,68,25,65,15,56,10,46]);
  shape(v,[10,34,16,27,24,26,35,34,43,26,50,28,55,35,55,45,50,52,38,62,30,65,17,55,11,45]);
  shape(m,[12,34,18,29,28,30,36,37,47,33,52,36,51,47,44,54,32,62,19,53,13,44]);
  shape(red,[12,37,17,30,25,29,29,32,38,40,40,47,36,54,30,58,18,50,13,44]);
  shape(light,[14,37,18,32,24,31,26,34,21,36,19,42,16,44,14,42]);
  line(peach,[15,39,16,36,20,33,24,33]);line(spot,[16,38,17,36,19,35]);pt(17,40,peach);
  shape(m,[33,34,39,26,47,24,55,29,57,37,53,40,50,38,46,33,38,35]);
  shape(red,[40,28,46,25,52,28,55,32,54,36,50,33,46,30,41,30]);
  line(light,[42,28,46,26,50,28,53,31]);line(peach,[46,26,48,27]);pt(44,28,spot);
  shape(d,[8,39,8,29,14,23,20,22,25,25,26,29,21,31,14,35,12,40]);
  shape(red,[9,35,10,29,16,24,21,24,24,27,18,28,13,34]);
  line(peach,[11,30,16,25,19,25]);pt(14,27,spot);
  // Pulmonary trunk bends out across the front.
  shape(edge,[22,31,25,24,31,18,40,15,52,15,56,23,45,24,39,26,32,34,29,37]);
  shape(v,[24,31,26,25,32,19,41,16,51,16,53,22,42,23,36,26,29,35]);
  shape(m,[25,30,27,24,34,19,43,17,51,17,49,19,40,20,33,24,29,30]);
  line(light,[26,28,29,23,35,19,42,17,49,17]);line(peach,[31,22,35,20,39,19]);pt(34,20,spot);
  oval(53,18,5,6,edge);oval(53,18,4,5,light);oval(54,19,3,4,d);oval(54,18,2,3,edge);
  line(peach,[50,17,51,15,54,14]);pt(55,22,m);
  for(const branch of [
    [12,41,20,37,27,37,33,34,39,34,45,36,49,42,53,44],
    [30,36,35,40,37,45,36,50,39,54,36,61,32,66],
    [36,43,41,40,45,40,48,38],[41,41,43,46,46,48,46,51],
    [29,37,25,42,24,48,20,51],[24,46,29,48,31,52,30,56],
    [28,48,31,46,34,46],[39,54,45,53,49,50],
    [19,39,18,44,20,47],[19,55,25,57,29,60,31,64],
    [16,42,14,45,16,49],[54,36,54,40,52,42]
  ]){line(d,branch,2);line(branch.length>12?peach:light,branch)}
  for(const [x,y] of [[22,40],[22,43],[31,41],[47,44],[27,52],[40,36],[13,37],[31,60],[44,35]]){
    ln(x,y,x-1,y+2,light);pt(x+1,y,peach);
  }
  line('#cb584e',[12,50,15,55,24,63,28,65]);line('#fc865a',[50,54,45,58,40,61]);pt(35,66,peach);
});
