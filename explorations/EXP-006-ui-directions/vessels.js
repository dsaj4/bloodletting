'use strict';
// The same silhouette, fill fraction and tactile readiness marks travel through all three plates.
const icons={
  shield:sprite(23,23,()=>{
    shape(ink,[1,5,11,0,21,5,20,14,16,19,11,22,5,18,2,13]);
    shape('#96eaff',[2,5,11,1,20,5,19,13,15,18,11,21,6,17,3,12]);
    shape('#29466d',[4,6,11,3,18,6,17,13,11,19,5,13]);
    shape('#408ca6',[5,7,10,5,10,16,6,12]);
    shape('#68bfc7',[6,7,10,5,10,9,6,11]);
    line(cream,[3,9,3,5,11,2,19,5]);line(cream,[9,17,11,19,14,16]);
    diamond(11,10,3,6,cream);ln(7,9,15,9,cream);pt(11,10,'#71c5ca');
  }),
  blade:sprite(23,23,()=>{
    line(ink,[3,19,12,10],6);shape(ink,[4,11,10,6,19,1,22,0,21,6,17,13,11,17,12,20,8,19,2,13]);
    shape(carmine,[6,12,11,7,20,2,18,9,12,15,9,14]);
    shape(scarlet,[7,12,13,7,20,2,15,10,10,14]);
    line(cream,[7,11,12,7,20,2,18,8,13,14]);line(blush,[9,13,17,6]);
    line(brass[2],[2,20,8,14],3);line(brass[4],[2,19,7,14]);
    line(brass[3],[3,10,5,13,10,18,13,19],3);line(cream,[3,9,6,13,10,17,13,18]);
    diamond(8,14,3,3,brass[4]);diamond(8,14,1,1,wine);diamond(3,19,2,2,honey);
  }),
  bell:sprite(23,23,()=>{
    oval(10,4,4,4,ink);oval(10,4,3,3,honey);oval(10,4,1,2,brass[1]);
    oval(12,18,4,4,ink);oval(12,18,2,3,honey);
    shape(ink,[1,16,4,12,5,7,9,4,14,4,17,7,18,12,21,15,21,18,1,19]);
    shape(brass[2],[2,16,5,13,6,7,9,5,14,5,16,8,17,13,20,16,20,17,2,18]);
    shape(honey,[4,15,7,12,7,8,9,6,13,6,14,8,14,12,16,14]);
    line(cream,[7,13,9,7,11,6]);line(brass[1],[13,6,11,10,13,10,11,14]);
    line(brass[3],[6,12,12,12,16,11]);line(cream,[3,16,10,15,18,15]);pt(11,20,cream);
  }),
  maul:sprite(26,48,()=>{
    box(9,9,8,36,ink);box(10,13,6,30,brass[2]);box(11,11,2,31,honey);
    for(let i=21;i<40;i+=4){
      ln(10,i+1,15,i-1,brass[0],2);ln(10,i,15,i-2,brass[3]);pt(11,i,cream);
    }
    diamond(13,42,5,5,ink);diamond(13,42,4,4,brass[3]);diamond(13,42,2,2,brass[1]);
    for(let i=0;i<2;i++){
      c.save(); if(i){c.translate(25,0);c.scale(-1,1)}
      shape(ink,[0,4,4,1,10,5,10,13,3,17,0,15]);
      shape(bone[2],[1,5,4,2,10,6,9,12,3,16,1,14]);shape(bone[4],[1,5,4,3,7,6,6,11,2,13]);
      line(cream,[1,10,1,5,4,3,6,5]);ln(4,5,4,11,bone[3]);c.restore();
    }
    shape(ink,[5,5,9,1,15,1,20,5,20,12,17,14,16,20,10,20,8,15,5,12]);
    shape(bone[3],[6,6,9,2,15,2,19,5,19,12,16,14,15,19,11,19,9,14,6,11]);
    shape(bone[4],[7,5,10,2,15,2,18,5,17,11,13,15,8,11]);line(cream,[7,8,8,5,11,3,14,3]);
    shape(ink,[7,8,11,10,10,12,8,12]);shape(ink,[14,10,18,8,17,12,15,12]);
    pt(9,10,scarlet);pt(16,10,scarlet);pt(13,13,ink);
    for(let i=10;i<16;i+=2)ln(i,15,i,18,bone[5]);
  })
};
function cup(cx,cy,g,type,value,{preview=false,alarm=false,phase=0,enemy=false}={}){
  let h=type==='maul'?g*2:g, cap=type==='maul'?8:4;
  let p=value/cap, full=p===1&&!enemy&&!preview, color=type==='shield'?ice:type==='bell'?plum:blush;
  let w=round(g*.42), r=round(h/2)-2, x=round(cx), y=round(cy), top=y-r, end=y+r, l=x-w,rt=x+w;
  let edge=alarm?scarlet:full?color:glass[3];
  if(preview){edge=glass[4];p=0}
  if(full||alarm){
    glow(x,y,g*1.25,alarm?'#ee1836':color,.45+.10*sin(phase),1.2);
    if(alarm){
      for(let i=0;i<32;i++){
        let a=i*PI/16,f=1+(i%2?0:.1);
        ln(x+cos(a)*(w+5),y+sin(a)*(r+6),x+cos(a)*(w+8)*f,y+sin(a)*(r+9)*f,i%2?wine:'#c12c45');
      }
    } else {
      // Four cold, open corners uniquely mean "left-click here".
      for(let b of [-1,1])for(let d of [-1,1]){
        let u=x+b*(w+3),v=y+d*(r+2);
        line(color,[u-4*b,v,u,v,u,v-4*d]);pt(u,v,cream);
      }
      shine(rt+1,top+2,phase>2?2:1,cream);
    }
  }
  shape(ink,[l-1,top-1,rt+1,top-1,rt+1,end-4,rt-3,end+1,l+3,end+1,l-1,end-4]);
  shape('#25243b',[l,top,rt,top,rt,end-4,rt-4,end,l+4,end,l,end-4]);
  box(l+2,top+2,w*2-3,2*r-5,'#121128');
  line(glass[2],[l+2,end-6,l+2,top+1,rt-2,top+1,rt-2,end-6]);
  if(p>0){
    let v=end-2-round((2*r-4)*p);
    wash(l+2,v,w*2-3,end-2-v,scarlet,wine);
    box(l+3,v+1,2,end-v-3,carmine);box(rt-4,v+1,2,end-v-3,'#951437');
    ln(l+2,v,rt-2,v,blush);pt(rt-4,v,cream);
  }
  line(edge,[l,top,l,end-4,l+4,end,rt-4,end,rt,end-4,rt,top]);
  line(glass[4],[l+1,top+2,l+1,top+5]);ln(l+3,end-2,rt-3,end-2,glass[2]);
  box(l-1,top,2*w+3,2,glass[1]);ln(l-1,top,rt+1,top,edge);
  ln(l,top-1,x-2,top-1,cream);ln(x+2,top-1,rt+1,top-1,edge);
  ln(l+2,end-2,l+5,end-1,glass[4]);ln(rt-1,end-7,rt-1,end-4,edge);
  const ic=icons[type], iw=round(g*(enemy?.70:.63)), ih=round(iw*ic.height/ic.width);
  put(ic,x-iw/2,y-ih/2,iw,ih,preview?.78:1);
  if(h!==g) {ln(l,y,l+2,y,edge);ln(rt-2,y,rt,y,edge)}
}
function flow(x,y,Y,strength=1,preview=false,phase=0,arcFrom=null){
  let width=strength===2?4:strength===1?2:1;
  let stop=y;
  if(arcFrom!==null){
    let sign=Math.sign(x-arcFrom),d=abs(x-arcFrom);
    const p=[arcFrom,y+1,arcFrom+sign*d*.4,y-1,x-sign*2,y+1,x,y+5];
    if(preview)line('#fbbb88',p,1,4);
    else{line('#751535',p,width+2);line(scarlet,p,width);line(blush,p)}
    stop+=5;
  }
  if(preview){
    ln(x,stop,x,Y,'#ffd097',1,5);
    line('#ffce98',[x-2,Y-5,x,Y-3,x+2,Y-5]);return;
  }
  if(Y<=stop)return;
  box(x-floor(width/2)-1,stop,width+2,Y-stop,'#85143695');
  box(x-floor(width/2),stop,width,Y-stop,scarlet);
  for(let v=stop;v<Y-1;v++){
    let u=(v-floor(phase*9)+512)%19;
    if(u<5||u===9)pt(x-floor(width/2),v,blush);
    if(width>2&&u<15)pt(x+1,v,carmine);
    if(u===4||u===5&&strength>1)pt(x+width,v,scarlet);
  }
  for(let i=-1;i<=1;i+=2){pt(x+i*2,Y-2,blush);pt(x+i*3,Y-4,scarlet)}
}
function reservoir(x,top,g,amount=0,preview=false){
  let n=g*2.5, y=top+2*n, l=x-n, r=x+n;
  let v=y-round(g*amount/10);
  if(amount>0){
    wash(l,v,2*n,y-v,'#892340bb','#441c3faa');
    box(l+1,v+2,2*n-1,1,'#4d1733');ln(l,v,r,v,'#fd6470');
    for(let i=l;i<r-2;i+=7){
      let w=1+round((sin(i)*.5+.5)*5);ln(i,v-1,i+w,v-1,'#b03652');pt(i+1,v,blush);
      if(v<y-6)pt(i+4,v+3+floor((y-v-5)*abs(sin(i))),'#c24b5b');
    }
  }
  let col=preview?'#d5966f':glass[4];
  for(let k=0;k<5;k++){
    let j=top+k*g;
    ln(l-1,j,l+3,j,col);ln(r-2,j,r+1,j,glass[2]);
    if(g>=26)label((5-k)*10,l+5,j+1,4.8,'#a69eba','left',500);
    for(let m=1;m<5;m++)pt(l,j+round(m*g/5),glass[2]);
  }
  return v;
}
function bottle(x,top,g,prep=false,pal=glass){
  const n=g*2.5, l=x-n-7,r=x+n+7,b=top+5*g+7, t=top-7, neck=g*1.35;
  const rim=pal[3],light=pal[4],dark=pal[1];
  function outline(q){return [l+q,t+8,l+4+q,t+3,l+10+q,t+q,r-10-q,t+q,r-4-q,t+3,r-q,t+8,r-q,b-6,r-6-q,b-q,l+6+q,b-q,l+q,b-6,l+q,t+8]}
  shape('#111329dd',outline(0));line(ink,outline(-1),2);line(dark,outline(0),2);
  line(rim,outline(1));line(dark,outline(2));line('#211c35',outline(4),2);
  line('#63678f',outline(5));line('#393659',outline(6));
  wash(l+7,top,2*n,5*g,'#25243bc5','#1110237f');
  // Reflected light is broken into broad facets. Keep the cavity quiet.
  shape('#5d638929',[l+7,top,r-12,top,l+7,top+g*1.4]);
  shape('#7e85a71b',[l+7,top+g*1.8,r-7,top+6,r-7,top+12,l+7,top+g*2.2]);
  shape('#30345636',[r-8,b-9,r-8,b-g*.96,l+9,b-10]);
  for(let i=0;i<=5;i++){
    for(let j=0;j<=5;j++){
      let X=round(x-n+i*g),Y=round(top+j*g);
      if(prep){
        if(i<5)ln(X,Y,X+g,Y,'#625573');
        if(j<5)ln(X,Y,X,Y+g,'#625573');
      }
      if(i&&j&&i<5&&j<5){
        ln(X-1,Y,X+1,Y,prep?'#d2af96':'#494661');
        ln(X,Y-1,X,Y+1,prep?'#d2af96':'#494661');
      }
    }
  }
  for(let sign of [-1,1]){
    let k=x+sign*(n+7);
    box(k-2*sign,top+3,1,g*4.7,pal[2]);
    line(light,[k-1*sign,top+g*.9,k-1*sign,top+2,k-5*sign,top-3,k-14*sign,top-6,k-19*sign,top-6]);
    line(cream,[k-3*sign,top+g*.42,k-3*sign,top+4,k-6*sign,top]);
    box(k-3*sign,top+g*.9,1,g*.4,rim);
    line(light,[k-3*sign,b-g*1.4,k-3*sign,b-7,k-8*sign,b-3,k-23*sign,b-3]);
    box(k-5*sign,b-g*.93,1,g*.2,cream);
    ln(k-8*sign,top+4,k-8*sign,top+g*.63,'#9dbedf67',2);
    ln(k-10*sign,top+7,k-10*sign,top+g*.35,'#e5fcff7f');
    ln(k-12*sign,top+7,k-12*sign,top+g*.64,'#bacbf234');
    for(let i=6;i<g*1.7;i+=3)pt(k-1*sign,b-5-i,pal[3]);
    line(rim,[x+sign*(neck+8),t,x+sign*neck,t-4,x+sign*neck,t-8]);
    ln(k-17*sign,b-5,k-25*sign,b-5,cream);
  }
  for(let j=0;j<4;j++){
    let u=x-n+j*n*.48;ln(u,b-2,u+n*.4,b-2,pal[j%2?2:3]);
  }
  oval(x,t-7,neck+3,3,ink);oval(x,t-7,neck+2,2,light);oval(x,t-7,neck-1,1,dark);
}
function lip(x,top,g,pal=glass){
  let w=round(g*1.35),y=top-14;
  box(x-w,y+1,2*w,5,'#363853af');ln(x-w-2,y+1,x+w+2,y+1,pal[3]);
  ln(x-w,y+2,x+w,y+2,pal[4]);ln(x-w-1,y+3,x+w+1,y+3,pal[1]);
  ln(x-w+2,y+5,x+w-2,y+5,pal[2]);
  for(let k of [-1,1]){
    ln(x+k*(w+1),y+1,x+k*(w*.7),y+1,cream);
    box(x+k*(w-3),y,2,4,pal[4]);box(x+k*w*.4,y+1,3,2,cream);
    ln(x+k*(w+2),y-1,x+k*w,y-2,pal[4]);
  }
}
function heart(x,base,h,hp,side,opts={}){
  let {guard=false,preview=false,unit='我方',phase=0}=opts, yc=base-h*.5;
  let blood=round(hp/60*36);
  glow(x,yc,h*.8,'#ac1237',.35);
  if(guard){ring(x,yc,h*.56,ice);ring(x,yc,h*.61,'#458399');glow(x,yc,h*.7,'#98e5e5',.3)}
  put(organ,x-h*.445,base-h,h*.89,h);
  ln(x-2,base,x+2,base,honey);ln(x-2,base+1,x+2,base+1,brass[2]);
  // Keep the health reading anchored to each heart, never to a viewport corner.
  let tx=x+side*(h*.47+32),ty=yc+1;
  label(unit,tx,ty-12,6.5,unit==='敌方'?blush:ice);
  number(hp.toFixed(1),tx,ty,2);
  box(tx-18,ty+9,36,2,wine);box(tx-18,ty+9,blood,2,scarlet);
  for(let i=1;i<6;i++)pt(tx-18+i*6,ty+10,ink);
  label('2 L/s',tx,ty+17,6.3,'#d5b6ba');
}
function board({x,t,g,enemy=false,s,phase=0,pal=glass,compact=false,lens=false}) {
  let preview=s.prep, water=enemy?s.ep:s.pp;
  if(lens)iris(x,t,g,preview);else bottle(x,t,g,preview,pal);
  let bottom=reservoir(x,t,g,water,preview),half=round(.42*g);
  let state={preview,phase,enemy};
  flow(x,t-19,t+g+1,2,preview,phase);
  lip(x,t,g,pal);
  let branch=preview||(enemy?s.maul===8:s.shield===4);
  for(let sign of [-1,1]) {
    let bx=x+sign*g;
    if(branch)flow(bx,t+g+1,enemy?bottom:t+3*g,1,preview,phase,x+sign*half);
    if(enemy)continue;
    if(!branch){
      for(let k of [-1,1])ln(bx-3,t+2.25*g+k*2,bx+3,t+2.25*g+k*2,'#a18182');
    }
    let amount=sign===-1?s.blade:s.bell;
    if(preview||amount===4)for(let k of [-1,1]){
      // The two inner half-streams converge in the middle column.
      if(k!==sign&&!preview&&s.blade===4&&s.bell===4){
        flow(x,t+g*3+1,t+g*3+6,.5,false,phase,bx+k*half);
        if(sign===1)flow(x,t+g*3+6,bottom,1,false,phase);
      }else flow(bx+k*g,t+g*3+1,bottom,.5,preview,phase,bx+k*half);
    }
    cup(bx,t+3.5*g,g,sign===-1?'blade':'bell',amount,state);
    if(!compact){
      let text=preview?(sign===-1?'攻心 5':'震洒 3 L'):amount===4?(sign===-1?'攻心 5':'震洒 3 L'):amount.toFixed(1)+' / 4';
      label(text,bx,t+4*g+(water>=7&&water<=9?12:6),6.4,amount===4?(sign===-1?blush:plum):pearl);
    }
  }
  if(enemy){
    cup(x,t+2*g,g,'maul',s.maul,{...state,alarm:!!s.warn});
    if(!compact) label(s.cut?'防连震 '+s.lock+' s':s.prep?'攻心 14':s.maul.toFixed(1)+' / 8',x,t+g*3+7,6.1,s.cut?plum:pearl);
  }else{
    cup(x,t+1.5*g,g,'shield',s.shield,state);
    if(!compact)label(preview?'护盾 +7':branch?'开盾 +7':s.shield.toFixed(1)+' / 4',x,t+2*g+7,6.8,branch?ice:pearl);
  }
  return bottom;
}
