'use strict';
const Art=(()=>{
  const canvas=document.getElementById('scene'),ctx=canvas.getContext('2d',{alpha:false});
  let c=ctx, now=0;
  const {cards,cells,dimensions,full,wetCharge,hearts,bottles,direction}=BL;
  const PI=Math.PI, TAU=PI*2, sin=Math.sin,cos=Math.cos;
  const paper='#f6edd9',gold='#e9c082',red='#ff574a',ice='#a1f5f6',purple='#d499ff';
  const font='"Noto Serif SC","STSong","SimSun",serif', nums='Georgia,"Noto Serif SC",serif';
  const imgs={},cache=new Map();
  const ready=Promise.all(['heart','flask','atelier','valley','portraits','ritual','vessels','wide','narrow','relics'].map(name=>{
    const i=imgs[name]=new Image(); i.src='assets/'+name+'.png';return i.decode();
  }));
  const rects=[null,[56,13,196,239],[330,10,189,240],[559,65,306,168],[896,2,160,259],[1097,74,303,149],
    [14,284,272,228],[313,278,240,237],[606,273,186,243],[834,290,282,218],[1192,264,131,250],
    [64,538,173,246],[312,527,208,262],[573,527,211,267],[849,526,218,262],[1111,528,273,261],
    [11,806,273,276],[324,797,169,288],[514,834,346,251],[864,810,258,267],[1140,792,228,293]];
  const heartRects=[[133,0,460,724],[808,0,556,724],[1580,0,454,724]];
  // Source, left trim, width, start/end of straight glass, foot, lip and front edge.
  const glass=[
    ['flask',0,1190,280,1147,1322,119,48],
    ['wide',72,1536,306,754,920,113,69],
    ['narrow',156,570,347,1492,1752,80,40]
  ];
  const twins=[5,6,7,13,14];
  function sprite(id){
    if(typeof id==='string'&&id[0]==='v'){
      const i=twins.indexOf(+id.slice(1));
      return [imgs.relics,[92,433,790,1141,1497][i],267,197,591];
    }
    if(twins.includes(id)){
      const i=twins.indexOf(id);
      return [imgs.relics,[8,366,713,1065,1414][i],36,351,215];
    }
    if(typeof id==='number')return [imgs.vessels,...rects[id]];
    if(id[0]==='h')return [imgs.heart,...heartRects[+id[1]]];
    const n=+id[1];
    return [imgs.portraits,n%3*512,Math.floor(n/3)*512,512,500];
  }
  function graphic(id,x,y,w,h,alpha=1,flip=false,stretch=false){
    const [img,sx,sy,sw,sh]=sprite(id);
    const k=Math.min(w/sw,h/sh),tw=stretch?w:sw*k,th=stretch?h:sh*k;
    c.save();c.translate(x,y);if(flip)c.scale(-1,1);
    c.globalCompositeOperation='screen';c.globalAlpha*=alpha;
    c.drawImage(img,sx,sy,sw,sh,-tw/2,-th/2,tw,th);c.restore();
  }
  function icons(){
    document.querySelectorAll('canvas[data-art]').forEach(el=>{
      if(el.dataset.done)return;
      const id=el.dataset.art,w=el.width,h=el.height;
      c=el.getContext('2d');c.imageSmoothingQuality='high';
      if(id[0]==='b'){
        const [bw,bh]=[[.89,1],[1,.72],[.54,1]][id[1]];
        const [image,sx,sw,,,sh]=glass[id[1]];
        c.drawImage(imgs[image],sx,0,sw,sh,(1-bw)*w/2,(1-bh)*h/2,bw*w,bh*h);
      }else graphic(Number(id)||id,w/2,h/2,w,h);
      el.dataset.done=1;c=ctx;
    });
  }
  function line(x,y,X,Y,col,lw=1){
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=lw;c.stroke();
  }
  function shape(path,fill,stroke,w=1){
    if(fill){c.fillStyle=fill;c.fill(path)}
    if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(path)}
  }
  function oval(x,y,w,h,col,lw=1,fill){
    const p=new Path2D();p.ellipse(x,y,w,h,0,0,TAU);shape(p,fill,col,lw);
  }
  function glow(x,y,r,col,amt=1){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.save();
    c.globalAlpha*=amt;c.globalCompositeOperation='lighter';c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
  }
  function grad(x,y,X,Y,colors){
    const g=c.createLinearGradient(x,y,X,Y);colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g;
  }
  function label(str,x,y,size=18,col=paper,align='center',face=font,max=650){
    c.font='600 '+size+'px '+face;c.textAlign=align;c.fillStyle=col;c.textBaseline='middle';c.fillText(str,x,y,max);
  }
  function diamond(x,y,r,col){
    shape(new Path2D('M'+x+' '+(y-r)+'l'+r+' '+r+' -'+r+' '+r+' -'+r+' -'+r+'Z'),col);
  }
  function halo(x,y,r,t,opaque=1){
    c.save();c.translate(x,y);c.rotate(.025*t);c.globalAlpha*=opaque;
    for(const [d,col] of [[.86,'#b4895855'],[.99,'#deb375b0'],[1.02,'#e6c88c70']])oval(0,0,r*d,r*d,col);
    for(let i=0;i<160;i++){
      c.rotate(TAU/160);
      const len=i%20?i%5?3+sin(i*723)*3:12:27;
      line(0,r-1,0,r+len,i%5?'#cfb8887a':'#edce92',i%5?.8:1.2);
      if(!(i%20)){diamond(0,r,4,gold);diamond(0,r+len,2,paper)}
      if(!(i%5))line(0,r*.8,0,r*.92,'#cca56650');
    }
    c.restore();
  }
  function dust(amount=62) {
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<amount;i++){
      const x=(i*233+sin(i*6+now*.24)*28+20)%1600,y=900-((i*113+now*(6+i%9))%900);
      c.globalAlpha=.21+.2*sin(i*i+now*1.33);
      diamond(x,y,.75+(i%6)*.18,i%5?'#ffdca7':'#ff573d');
    }
    c.restore();
  }
  function background(name,alpha=1){
    c.fillStyle='#070707';c.fillRect(0,0,1600,900);
    c.globalAlpha=alpha;c.drawImage(imgs[name],0,0,1600,900);c.globalAlpha=1;
    if(name==='atelier'){
      for(const [x,y] of [[89,539],[1552,539]])glow(x,y,95,'#ff9130',.14+.02*sin(now*6)+.02*sin(now*9));
    }
    dust();
  }
  function front(){
    background('ritual');
    glow(800,238,330,'#63040c',.28);
    halo(800,247,163,now,.8);halo(800,247,129,-2*now,.4);
    const pulse=beat(now);
    graphic('h0',800,228,202+pulse*9,290+pulse*6,1,false,true);
    for(let i=0;i<2;i++){
      const k=(now*.72+i*.5)%1, y=369+105*k*k;
      oval(800,y,3.2,4+5*k,null,0,'#e41b20');oval(799,y+1,1,2,null,0,'#ffb797');
    }
    glow(800,456,105,'#c40013',.22);
  }
  function beat(t){
    const z=t%1;return Math.exp(-650*(z-.14)**2)+.6*Math.exp(-360*(z-.32)**2);
  }
  function layout(s,side=s.side) {
    const tile=(side?[61,50,48]:[74,67,57])[s.bottle],x=side?1156:470;
    const bottom=side?728:735,w=tile*s.w,h=tile*s.h,left=x-w/2,top=bottom-h;
    const shoulder=side?85:101,lip=top-shoulder*(s.bottle===2?.81:.72),tip=lip-(side?35:39);
    const heartH=side?190:Math.min(224,tip-31);
    return {x,side,w,h,tile,left,top,bottom,lip,tip,heartH,shoulder,
      X:col=>left+(col-.5)*tile,Y:row=>bottom-(row-.5)*tile};
  }
  function bottleBlank(s,l){
    const {x,left,top,w,h,bottom,tile,shoulder,lip,side}=l;
    const border=side?31:38,fx=left-border,fw=w+border*2,base=side?44:53;
    const area=new Path2D();
    area.roundRect(left-16,top-8,w+32,h+20,16);
    oval(x,bottom+base-11,fw*.59,17,null,0,'#000000bb');
    shape(area,grad(left,0,left+w,0,['#1d1f20','#0a0a0e','#151417','#0a0a0d','#1b1c20']));
    c.save();c.clip(area);
    for(let i=-16;i<w+16;i+=3){
      const a=Math.abs(i/w-.5);
      line(left+i,top-12,left+i,bottom+20,'rgba(225,226,251,'+(.008+.09*Math.pow(2*a,9))+')',.75);
    }
    for(let j=0;j<=s.h;j++){
      const y=top+tile*j;
      c.fillStyle=grad(0,y-4,0,y+4,['#e6e4fa00','#cfcfe720','#000000b0']);
      c.fillRect(left-7,y-4,w+14,8);
      line(left-6,y,left+w+6,y,'#c4beb097',.85);
      line(left-3,y+2,left+w+3,y+2,'#414348',.7);
    }
    for(let i=0;i<=s.w;i++){
      const a=left+tile*i;
      line(a,top,a,bottom,'#d3c8b077',.8);
      for(let j=0;j<=s.h;j++)diamond(a,top+j*tile,1.8,'#a9987b');
    }
    c.restore();
    // Three slices keep the foot and the mouth at full thickness across silhouettes.
    const [image,sx,sw,neck,foot,end]=glass[s.bottle];
    const draw=(sy,sh,dy,dh)=>c.drawImage(imgs[image],sx,sy,sw,sh,fx,dy,fw,dh);
    c.save();c.globalCompositeOperation='screen';
    draw(0,neck,top-shoulder,shoulder+1);
    draw(neck,foot-neck,top,h+1);
    draw(foot,end-foot,bottom,base);
    c.restore();
    const off=side?1:-1;
    for(let i=0;i<=s.h;i++){
      const y=bottom-tile*i,a=x+off*(w/2+border-8);
      line(a,y,a+off*14,y,'#edd9b7',1.3);
      if(i)for(let t=1;t<5;t++)line(a+off*3,y+t*tile/5,a+off*9,y+t*tile/5,'#d9b67a99');
      label(i?i*s.row+'L':'0',a+off*20,y,15,'#d3c4a6',side?'left':'right',nums);
    }
    const tint=grad(left,top,left+w,top+h,['#ffeaca00','#ffffff07','#ffffff00','#ffffff04']);
    shape(area,tint);
  }
  function blank(s,l){
    const key=l.side+'/'+s.bottle+'/'+s.row;
    const x=Math.round(l.left-118),y=Math.round(l.top-119);
    if(!cache.has(key)){
      const tmp=document.createElement('canvas');tmp.width=l.w+236;tmp.height=l.h+194;
      c=tmp.getContext('2d');c.translate(-x,-y);c.imageSmoothingQuality='high';
      bottleBlank(s,l);cache.set(key,tmp);c=ctx;
    }
    c.save();
    const inner=new Path2D();inner.roundRect(l.left-17,l.top-11,l.w+34,l.h+26,14);
    shape(inner,'#050404de');
    c.globalCompositeOperation='screen';
    c.drawImage(cache.get(key),x,y);
    c.restore();
  }
  function heart(s,l,anim){
    const {x,tip,heartH:h,side}=l, y=tip-h*.53;
    const low=s.hp<s.max*.24,pulse=s.heart===2&&s.t%6>=4.5;
    const b=s.hp<=0?0:beat(now*(low?1.55:s.heart===1?1.2:s.heart===2?.833:1));
    const r=h*.48;
    glow(x,y,r*1.53,low?'#b3000f':'#8c0b08',.16+b*.12);
    halo(x,y,r,side?-now:now,.74+b*.2);
    if(s.shield>0) {
      const z=new Path2D();z.arc(x,y,r+6,-PI/2,-PI/2+TAU*(s.until-s.t)/3);
      shape(z,null,'#ffdf87',3);
      oval(x,y,r+7,r+7,'#ffe59888',2,'#ffc55a0b');
    }
    if(s.heart===2&&s.t%6>=4)glow(x,y,r*1.2,'#f09020',pulse?.24:.12);
    const hh=h*(1+.028*b),ww=h*(s.heart===1?.86:.77)*(1+.056*b);
    graphic('h'+s.heart,x,tip-hh/2,ww,hh,1,false,true);
    // Register one concise receipt at the heart. A shield impact uses a separate gilded arc.
    const hit=anim.fx.findLast(e=>e.type==='fire'&&e.side!==side&&(e.hit||e.blocked));
    if(hit){
      const age=now-hit.start;
      if(age<.94){
        const k=Math.max(0,1-age/.60),protect=hit.blocked>0,clr=protect?gold:'#ff493e';
        c.save();
        if(k>0){
          glow(x,y,r*1.3,clr,.32*k);
          const ring=new Path2D(),angle=side?PI:0;
          ring.arc(x,y,r*(1.03+age*.55),angle-.86,angle+.86);
          c.globalAlpha=k;
          shape(ring,null,clr,3);
          for(let i=-7;i<=7;i++){
            const a=angle+i*.098,d=r+9+age*(82+cos(i*5)*33);
            line(x+(d-8)*cos(a),y+(d-8)*sin(a),x+d*cos(a),y+d*sin(a),clr,1.2);
          }
        }
        c.globalAlpha=Math.min(1,(.94-age)*3);
        c.shadowColor='#000';c.shadowBlur=5;
        const damage=hit.damage?'−'+Number(hit.damage.toFixed(1)):'';
        label((protect?'盾挡 '+hit.blocked+'  ':'')+damage,x-r-55,y-8-age*22,22,protect?'#ffe5a2':'#ff7666','center',nums);
        c.restore();
      }
    }
    const a=x+r+24, wy=y-39;
    c.save();c.shadowBlur=6;c.shadowColor='#000';
    label(side?anim.enemyName:hearts[s.heart].name,a,wy-7,19,'#edcf99','left',font,184);
    const col=low?'#ff584b':paper;
    label((s.hp<=0?'0':s.hp.toFixed(1))+' / '+s.max+' L',a,wy+23,22,col,'left',nums);
    c.fillStyle='#513332';c.fillRect(a,wy+42,135,5);
    c.fillStyle=grad(a,0,a+135,0,['#aa0d1c','#ff5c4a']);
    c.fillRect(a,wy+42,135*s.hp/s.max,5);
    line(a,wy+41,a+135*s.hp/s.max,wy+41,'#ffada0',.9);
    label(anim.ended?'终局 · 封瓶':'流速  '+s.flow.q.toFixed(1)+' L/s',a,wy+65,16,s.over?red:'#e2cdb8','left');
    const tags=[s.over?'漫顶':'',s.clot?'凝血':'',s.cut?'割裂':'',pulse?'重搏':''].filter(Boolean).join(' ');
    if(s.shield>0)label('盾 '+s.shield+'   '+(s.until-s.t).toFixed(1)+' 秒',a,wy+91,18,'#ffde8f','left');
    if(tags)label(tags,a,wy+(s.shield?116:91),17,red,'left');
    c.restore();
  }

  function water(s,l,anim) {
    const {left,top,w,h,bottom,tile,x}=l, level=bottom-h*s.pool/s.maxV;
    if(s.pool<.01)return level;
    c.save();
    const clip=new Path2D();clip.roundRect(left-13,top-6,w+26,h+21,13);
    c.clip(clip);
    const path=new Path2D();
    const strike=anim.fx.findLast(e=>e.type==='fire'&&(e.side===l.side?!e.wet:e.flood)||e.type==='quake'&&e.side===l.side);
    const age=strike?now-strike.start:2;
    const center=strike?.side===l.side?strike.x-left:w*.5;
    function surface(i){
      const d=Math.abs(i-center);
      // Start at the impact, carry a short diminishing crest towards the walls.
      const crest=d-age*528;
      const wave=age<1.1?Math.exp(-age*2.9-crest*crest/8700)*Math.cos(crest*.066)*14:0;
      return level+(wave+2*sin(i/23+now*3.6)+1.4*sin(i/11-now*2.9)+sin(i/5+now))*Math.min(1,s.pool/3);
    }
    for(let i=-15;i<=w+18;i+=3)path.lineTo(left+i,surface(i));
    const fill=new Path2D(path);fill.lineTo(left+w+17,bottom+18);fill.lineTo(left-17,bottom+18);fill.closePath();
    shape(fill,grad(0,level,0,bottom+18,['#ad1425a9','#810e22a2','#500110c7','#30010fcc']));
    c.save();c.translate(0,3);
    shape(path,null,'#fa38363d',6);shape(path,null,'#641423',1.6);c.restore();
    shape(path,null,'#eb3f4c',3);shape(path,null,'#ffd2ba',.9);
    c.clip(fill);
    for(let j=1;j<=(bottom-level+14)/3;j++){
      const wave=new Path2D(),y=level+j*3;
      for(let i=-15;i<=w+16;i+=6)wave.lineTo(left+i,y+2*sin(now*1.7+j/9+i/38)+sin(i/8+j/12-now));
      shape(wave,null,j%6?'#ff88851a':'#ff84752e',.75);
    }
    // Reflected light on the inside of the glass.
    const margin=grad(left-13,0,left+w+13,0,['#16030a8f','#f17c7c2a','#16030a00','#90071213','#16030a00','#ffaaaa20','#110005af']);
    c.fillStyle=margin;c.fillRect(left-13,top-8,w+26,h+28);
    for(let i=0;i<30;i++){
      const k=((now*.14+i*.131)%1),y=bottom+14-k*(bottom-level+14);
      oval(left+w*(.5+.49*sin(i*193))+sin(k*7)*4,y,.7+i%2,1+i%2,'#ffaca166',.8);
    }
    c.restore();
    if(age<.55){
      const foreign=strike.side!==l.side;
      const color=foreign?'#ce80ff':'#ff685a';
      const cx=left+center;
      c.save();c.globalAlpha=1-age/.55;
      glow(cx,level,110,color,.38);
      for(let i=1;i<21;i++){
        const px=cx+sin(i*133.21)*age*218;
        const py=level-age*(205+117*sin(i*5.13))+age*age*600;
        if(px<left-9||px>left+w+9||py>level+2)continue;
        oval(px,py,i%3+1,i%3+2,'#ffb29c',.5,color);
      }
      c.restore();
    }
    return level;
  }
  function stream(path,q,preview,side) {
    const width=Math.min(12,1.35+q*(side?2.1:2.4));
    c.save();c.lineCap='round';
    if(preview) {
      c.setLineDash([8,9]);c.lineDashOffset=-now*22;
      shape(path,null,'#16080a',width+2.4);
      shape(path,null,side?'#cf6154':'#ff6254',width*.8);
      shape(path,null,'#ffd2a6',.9);
    }else{
      shape(path,null,'#f415251c',width*3);
      shape(path,null,'#62000c',width+2);
      shape(path,null,'#ee1827',width);
      c.translate(-width*.21,0);shape(path,null,'#ff8977',width*.23);
      c.setLineDash([12,13,4,10]);c.lineDashOffset=-now*(170+q*48);
      shape(path,null,'#ffeab1b9',1.1);
    }
    c.restore();
  }
  function streams(s,l,preview,level){
    const {x,lip,tip,tile,top,side,X,Y}=l;
    for(const seg of s.flow.visible){
      const {col,from,start,end,q}=seg,px=col===0?l.left-10:col>s.w?l.left+l.w+10:X(col);
      const sy=from?Y(start+1)-tile*.23:tip-5,ex=from?X(from):x;
      const ey=end?Y(end)-tile*.26:level;
      if(ey<=sy+1)continue;
      const p=new Path2D();
      if(from){
        p.moveTo(ex+Math.sign(px-ex)*tile*.22,sy);
        p.quadraticCurveTo(px,sy-tile*.1,px,Math.min(ey,sy+tile*.33));
      }else{
        p.moveTo(x,sy);p.bezierCurveTo(x,lip-15,px,lip-29,px,lip+2);
      }
      p.lineTo(px,ey);
      stream(p,q,preview,side);
      if(preview && !side && ey-sy>tile*.75){
        const yy=ey-17+sin(now*4)*2;
        shape(new Path2D('M'+(px-6)+' '+(yy-6)+'l6 7 6 -7'),null,'#ffb191',2.2);
      }
      if(!end||!preview){
        const k=(now*1.86+col*.384)%1,r=4+k*(end?10:18);
        oval(px,ey,r,r*.22,'rgba(255,172,144,'+(1-k)+')',1.3);
        if(!preview)for(let i=-2;i<=2;i+=1){
          const t=(k+i*.42+1)%1;
          diamond(px+i*8*t,ey-sin(t*PI)*(i%2?10:6),1.4*(1-t),'#ff947e');
        }
      }
    }
    // Front ellipse occludes the incoming jet. The aperture itself remains open.
    const fw=l.w+(side?62:76),fx=x-fw*.5,dy=top-l.shoulder,dh=l.shoulder+1;
    c.save();
    const fp=new Path2D();
    const [image,sx,sw,neck,,,rim,thickness]=glass[s.bottle];
    const a=s.heart===1?tile+7:10;
    fp.rect(x-a,dy+dh*rim/neck,2*a,dh*thickness/neck);
    c.clip(fp);c.drawImage(imgs[image],sx,0,sw,neck,fx,dy,fw,dh);c.restore();
  }
  function frame(g,l,col,lw=1.5,pad=3){
    const {tile:T,X,Y}=l;
    const p=new Path2D(),inside=(x,y)=>g.grid.some(a=>a[0]===x&&a[1]===y);
    for(const [x,y] of g.grid){
      let dx=0,dy=1;
      for(let i=0;i<4;i++){
        if(!inside(x+dx,y+dy)){
          const u=X(x)+dx*(T/2-pad),v=Y(y)-dy*(T/2-pad);
          const w=T/2-(inside(x-dy,y+dx)?0:pad),z=T/2-(inside(x+dy,y-dx)?0:pad);
          p.moveTo(u-w*dy,v-w*dx);p.lineTo(u+z*dy,v+z*dx);
        }
        [dx,dy]=[dy,-dx];
      }
    }
    c.save();c.lineCap='square';shape(p,null,col,lw);c.restore();
  }
  function vessel(p,l,ratio=0,sub=false,light=0,fade=1,dy=0){
    const {tile:T}=l,[w,h]=dimensions(p);
    const x=l.X(p.x)+(w-1)*T/2,y=l.Y(p.y)-(h-1)*T/2+dy;
    const W=T*w-10,H=T*h-10;
    c.save();c.translate(x,y);c.globalAlpha*=fade;
    const shell=new Path2D();
    const bowl=w===1&&h===1&&!([4,10,12].includes(p.n));
    if(bowl){
      shell.moveTo(-W*.46,-H/2+5);
      shell.bezierCurveTo(-W*.4,H*.26,-W*.135,H*.06,-W*.075,H*.33);
      shell.lineTo(W*.075,H*.33);
      shell.bezierCurveTo(W*.135,H*.06,W*.4,H*.26,W*.46,-H/2+5);
      shell.closePath();
    }else shell.roundRect(-W/2+2,-H/2+4,W-4,H-8,[6,6,13,13]);
    shape(shell,grad(-W/2,0,W/2,0,['#8473654d','#100a09da','#17151ce9','#5a4c444d']),'#d1bea659',.9);
    if(ratio>0) {
      const h0=H/2-4-(H-9)*ratio;
      c.save();c.clip(shell);
      c.fillStyle=grad(0,h0,0,H/2,[sub?'#23707c':'#c81928','#690820','#370315']);
      c.fillRect(-W/2,h0,W,H/2-h0);
      for(let i=h0+3;i<H/2;i+=3)line(-W/2,i,W/2,i,'#ff9a8d31',.8);
      c.restore();
    }
    const stretched=w===2||h===2;
    graphic(h===2?'v'+p.n:p.n,0,0,W-5,H-6,1,direction(p)<0,stretched);
    if(ratio>0){
      const h0=H/2-4-(H-9)*ratio;
      c.save();c.clip(shell);
      c.fillStyle='#f4001c1c';c.fillRect(-W/2,h0,W,H);
      oval(0,h0,W*.47,2.5,sub?ice:'#ffb294',1.3,sub?'#3ba3acaa':'#fa172ca6');
      c.restore();
    }
    const rimY=-H/2+5;
    if(![4,10,12].includes(p.n)&&w!==2){
      oval(0,rimY,W*.445,3.8,'#fbefd6',1,'#090608');
      oval(0,rimY+1,W*.405,2.4,ratio?'#ffd0ab':'#92867b',.6,ratio>=.999?'#ff3a30':ratio?'#96111c':'#161419');
    }
    if(direction(p)){
      const d=direction(p);
      shape(new Path2D('M'+d*W*.31+' '+(rimY-4)+'l'+d*11+' 5 '+(-d*11)+' 5Z'),gold);
    }
    if(light)glow(0,0,W*.66,'#ffaf62',light);
    c.restore();
  }
  function relicPreview(r,l){
    const {X,Y,tile:T}=l;
    const possible=BL.recipients(r);
    const col=r.active?'#ffe49a':r.p.n===17?'#b5d9fa':'#d5b8b4';
    c.save();
    for(const {x,y,dx,dy,g} of r.rays){
      // The end lies at the near edge of the first vessel, or the bottle wall.
      // Leave the column centre clear for the red water path and arrowheads.
      const offset=dy?T*.115:0;
      const u=X(r.p.x)+dx*T*.32+offset,v=Y(r.p.y)-dy*T*.32;
      const a=X(x)-dx*T*.5+offset,b=Y(y)+dy*T*.5;
      const tint=!g||possible.includes(g)?col:'#bbb4aa';
      line(u,v,a,b,'#140e0bbf',4);
      line(u,v,a,b,tint,1.8);
      if(g)diamond(a,b,4,tint);
    }
    if(!r.active)c.setLineDash([5,4]);
    for(const g of possible)frame(g,l,col,2.7,4);
    c.restore();
  }
  function contents(s,l,preview,anim){
    const {X,Y,tile:T,side}=l;
    const highlight=side?null:anim.highlight,hover=side===anim.hover?.side?anim.hover?.uid:null;
    for(const r of s.relics){
      if(r.p.uid===anim.drag&&!side)continue;
      const {p,active,wet}=r,x=X(p.x),y=Y(p.y);
      if(active)glow(x,y,T*.66,p.n===17?'#b63173':'#f5b64c',.18);
      graphic(p.n,x,y,T*.8,T*.8,active?1:.32);
      if(!active&&p.n!==17){
        line(x-T*.31,y+T*.3,x+T*.31,y-T*.3,red,2);
        if(preview&&wet)label('淋血',x,y+T*.32,15,'#ff857e');
      }
      if(hover===p.uid||p.uid===highlight)frame({grid:cells(p)},l,paper,1.6);
    }
    for(const g of s.groups){
      const focus=g.parts.some(p=>p.uid===highlight),over=g.parts.some(p=>p.uid===hover);
      const lit=full(g),warn=g.at>s.t,wet=wetCharge(g),merged=g.parts.length>1;
      const recent=anim.fx.findLast(e=>e.side===side&&e.type==='fire'&&e.uid===g.id);
      const hue=g.shield&&!g.hit?gold:g.flood||g.spill?purple:red;
      const col=focus||over?paper:warn?hue:lit&&!side?'#ffdc84':wet?ice:merged?'#e5b875':'#817469';
      const flash=lit?.45+.35*sin(now*7):0;
      for(const [x,y] of g.grid){
        c.fillStyle=focus?'#ffde8745':warn?'#ff424235':merged?'#9b722420':'#08050750';
        c.fillRect(X(x)-T/2+2,Y(y)-T/2+2,T-4,T-4);
        if(lit&&!side)glow(X(x),Y(y),T*.8,'#ff590e',flash*.37);
      }
      for(const [i,p] of g.parts.entries()){
        const k=recent?(now-recent.start)-i*.047:1;
        const lift=anim.drop?.uid===p.uid?(now-anim.drop.start):1;
        if(anim.drag===p.uid&&!side)continue;
        vessel(p,l,g.v/g.cap,wet,k>=0&&k<.24?(1-k/.24)*.8:0,anim.drag===p.uid&&!side?.47:1,
          (over&&!side?-2:0)+(lift<.25?-5*cos(lift*35)*Math.exp(-lift*14):0));
      }
      if(merged||lit||warn||focus||over||wet){
        if(lit&&!side||warn||focus)frame(g,l,col+'55',5+flash*4,3);
        frame(g,l,col,lit&&!side||warn||focus?2.6:1.35,3);
        if(lit&&!side||warn)for(const [x,y] of g.grid){
          for(const sx of [-1,1])for(const sy of [-1,1]){
            if(g.grid.some(([i,j])=>i===x+sx&&j===y||i===x&&j===y+sy))continue;
            const u=X(x)+sx*(T/2-3),v=Y(y)-sy*(T/2-3);
            diamond(u,v,5,col);diamond(u,v,2.4,'#5e311f');
          }
        }
      }
      if(!preview) for(const [x,y] of g.grid){
        const L=X(x)-T*.39,V=Y(y)+T*.404;
        line(L,V,L+.78*T,V,'#1a0d0b',5);
        line(L,V,L+T*.78*g.v/g.cap,V,wet?ice:lit?'#ffe3a4':'#ff5d46',3.1);
        if(lit&&!side)diamond(X(x),V,4+flash*2,paper);
      }
      if(warn){
        const k=(g.at-s.t)/g.delay;
        line(X(g.left)-T*.46,Y(g.top)-T*.5,X(g.left)-T*.46+T*(g.right-g.left+.92)*k,Y(g.top)-T*.5,hue,4);
      }
      if(g.safe>s.t)label('稳固',X(g.left),Y(g.top)-T*.34,15,ice);
    }
    if(preview){
      const uid=anim.ghost ? (!side&&anim.ghost.valid ? anim.ghost.p.uid : null) : hover;
      const selected=s.byId[uid];
      if(selected?.p)relicPreview(selected,l);
    }
  }

  function sparks(ev,ls){
    const l=ls[ev.side],other=ls[1-ev.side],age=now-ev.start;
    if(age<0||age>1)return;
    const {x,y}=ev, t=Math.min(1,age/.34);
    c.save();
    if(ev.type==='fire'){
      if(!ev.wet&&age<.42){
        const end=l.bottom-l.h*ev.pool/ev.maxV;
        if(end>y){
          c.globalAlpha=1-age/.42;
          const col=grad(0,y,0,end,['#9e001399','#fe1728','#ff9d87']);
          for(let i=-3;i<=3;i++)line(x+i*3,y,x+i*5,y+(end-y)*Math.min(t*2,1),col,3);
          oval(x,end,age*150,age*17,'#ff9287',1.5);
        }
      }
      c.globalAlpha=1;
      if(ev.hit||ev.flow)bolt(x,y,other.x,other.tip-other.heartH*.48,t,false);
      if(ev.flood||ev.quake)bolt(x,y,other.x,other.bottom-36,t,true);
      if(ev.shield||ev.healed){
        glow(l.x,l.tip-90,152,'#ffce61',.24*(1-age));
      }
    }
    if(age<.46&&x!=null){
      const col=ev.type==='ready'?gold:ev.type==='quake'?purple:ev.type==='knock'?'#b09178':'#ff8963';
      c.globalAlpha=1-age/.46;
      for(let i=0;i<15;i++){
        const r=(ev.type==='knock'?8:21)+age*(68+90*sin(i*52)**2);
        diamond(x+r*cos(i*16),y+r*sin(i*16)+age*age*90,1+i%3,col);
      }
    }
    c.restore();
  }
  function bolt(x,y,X,Y,t,wave){
    if(t>=1)return;
    const col=wave?'#ca73ff':'#ed0e1f',p=new Path2D();
    const tails=[new Path2D(),new Path2D(),new Path2D(),new Path2D()];
    let a,b,pa,pb;
    for(let i=0;i<=34;i++){
      const k=Math.max(0,t*1.36-.36+i*.36/34);
      a=x+(X-x)*k;
      b=y+(Y-y)*k+(wave?sin(k*17)*25:-Math.min(171, (y+Y)*.5-124))*sin(PI*k);
      p.lineTo(a,b);
      if(i===30){pa=a;pb=b}
      const z=1-i/34;
      tails.forEach((tail,j)=>tail.lineTo(a,b+z*((j-1.5)*9+(wave?13:4)*sin(k*36+t*9+j))));
      if(i%3===0)diamond(a,b+z*16*cos(i*4.35+t*6),1+z*1.5,col);
    }
    c.globalAlpha*=Math.min(1,(1-t)*6);
    for(const tail of tails)shape(tail,null,col+'a6',1.4);
    shape(p,null,col+'44',15);shape(p,null,col,5);shape(p,null,'#ffddd5',1.8);glow(a,b,36,col,.7);
    c.save();c.translate(a,b);c.rotate(Math.atan2(b-pb,a-pa));
    shape(new Path2D('M 16 0 L-13 -8 L-7 0 L-13 8Z'),paper,col,1.2);c.restore();
  }
  function signals(foe){
    const alerts=foe.groups.filter(g=>g.at>foe.t).sort((a,b)=>a.at-b.at);
    if(alerts.length){
      const y=185;
      graphic(foe.bottle===1?'p1':foe.heart===1?'p0':'p2',820,y,190,170,.66,true);
      line(742,274,898,274,'#ccad7899');diamond(820,274,4,gold);
    }
    for(const [i,g] of alerts.entries()){
      const e=BL.effects(foe,g),Y=322+i*132;
      const defensive=e.shield&&!e.hit;
      const col=defensive?gold:e.hit?'#ff6650':purple;
      const terms=[e.hit?'攻心 '+e.hit:'',e.shield?'护盾 '+e.shield:'',e.flood?'强灌 '+e.flood+' L':'',e.heal?'回心 '+e.heal:'',e.flow?'割裂':''].filter(Boolean);
      const dt=g.at-foe.t;
      glow(820,Y+26,134,col,.08+.05*sin(now*16));
      label(defensive?'敌方筑防':'敌方蓄势',820,Y-14,18,col);
      if(e.hit&&e.flood){
        label('攻心 '+e.hit,758,Y+18,21,'#ff9380');
        diamond(820,Y+18,3.5,paper);
        label('强灌 '+e.flood+' L',881,Y+18,21,'#e1a0ff');
      }else label(terms.join('  ·  '),820,Y+18,22,paper,'center',font,244);
      label(dt.toFixed(1)+' s',820,Y+55,31,col,'center',nums);
      const r=102*dt/g.delay;
      line(718,Y+80,922,Y+80,'#8c695d',2);line(820-r,Y+80,820+r,Y+80,col,4);
      diamond(820-r,Y+80,4,col);diamond(820+r,Y+80,4,col);
    }
  }
  function duel(sides,prep,anim) {
    background('atelier',.59);
    const ls=sides.map((s,i)=>layout(s,i));
    for(const [i,s] of sides.entries()){
      if(!s||anim.single&&i)continue;
      const l=ls[i];
      c.save();
      if(i)c.globalAlpha=prep?.76:.93;
      blank(s,l);heart(s,l,anim);
      const level=water(s,l,anim);
      if(!anim.ended)streams(s,l,prep,level);
      contents(s,l,prep,anim);
      c.restore();
      if(!prep){
        const x=l.x+(i?1:-1)*(l.w/2+81);
        label(s.pool.toFixed(1)+' L',x,l.bottom+28,17,i?'#e5b9ba':'#ffb2a3','center',nums);
      }
    }
    if(prep&&anim.ghost){
      const {x,y,p,valid,inside}=anim.ghost,l=ls[0],T=l.tile;
      if(inside)for(const [a,b] of cells(p)){
        const X=l.X(a),Y=l.Y(b);
        c.fillStyle=valid?'#facc6328':'#ed312845';c.fillRect(X-T/2+2,Y-T/2+2,T-4,T-4);
        frame({grid:[[a,b]]},l,valid?paper:red,2.1,3);
      }
      const [w,h]=dimensions(p);
      const temp={tile:T,X:()=>x-(w-1)*T/2,Y:()=>y+(h-1)*T/2};
      c.save();c.shadowColor='#000';c.shadowBlur=12;c.shadowOffsetY=9;
      if(cards[p.n].relic)graphic(p.n,x,y-5,T*.86,T*.86);else vessel(p,temp,0,false,.16,.93,-5);c.restore();
    }
    for(const e of anim.fx)sparks(e,ls);
    if(!prep&&!anim.ended){
      signals(sides[1]);
      const quake=anim.fx.findLast(e=>e.type==='quake'&&e.cancel&&now-e.start<1.1);
      if(quake){
        const age=now-quake.start;
        c.save();c.globalAlpha=Math.min(1,(1.1-age)*3);
        glow(820,385,165,purple,.14);
        label('预警震断',820,355-age*14,27,paper);
        label('震洒 '+Number(quake.lost.toFixed(1))+' L   ·   敌瓶涨水',820,399-age*14,17,purple);
        c.restore();
      }
    }
  }
  function render(t){now=t}
  return {ready,icons,layout,duel,front,background,dust,halo,graphic,glow,render,ctx,diamond,line,label};
})();
