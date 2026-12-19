// Textures and bezels for this sheet only. A stationary dial keeps the pixel silhouette legible.
'use strict';
const Cabinet = (() => {
  function randomSequence(seed) {
    return () => {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return seed/4294967296;
    };
  }

  function dial(canvas,w,h) {
    const random=randomSequence(79);
    canvas.width=w*2;
    canvas.height=h*2;
    const ctx=canvas.getContext('2d');
    ctx.scale(2,2);
    const cx=w/2, cy=(h-110)*.47+60, radius=Math.min(w*.34,(h-110)*.45);
    const aura=ctx.createRadialGradient(cx,cy,0,cx,cy,radius*1.85);
    aura.addColorStop(0,'#453239');
    aura.addColorStop(.43,'#2c2029');
    aura.addColorStop(.72,'#19141c');
    aura.addColorStop(1,'#0e0b11');
    ctx.fillStyle=aura;
    ctx.fillRect(0,0,w,h);
    ctx.save();
    ctx.translate(cx,cy);
    ctx.scale(radius/200,radius/200);
    function stroke(points,color='#c89a592e',weight=1) {
      ctx.beginPath();
      for(const p of points) ctx.lineTo(...p);
      ctx.lineWidth=weight;
      ctx.strokeStyle=color;
      ctx.stroke();
    }
    function circle(r,color,dash=[]) {
      ctx.setLineDash(dash);
      ctx.beginPath(); ctx.arc(0,0,r,0,2*Math.PI);
      ctx.lineWidth=.9; ctx.strokeStyle=color; ctx.stroke();
      ctx.setLineDash([]);
    }
    circle(205,'#e4b16f3d',[.8,5.65]);
    for(const r of [201,197,179,174,130,69]) circle(r,'#e4b17427');
    circle(171,'#c7966033',[2,12.93]);
    for(let i=0;i<120;i++) {
      if(i%5) stroke([[0,196],[0,i%2?191:188]],'#d7aa6b45');
      if(i%5===0) {
        stroke([[-4,188],[0,193],[4,188],[0,183],[-4,188]],'#dba36b55');
        stroke([[0,175],[0,167]],'#e4ae7277');
      }
      if(i%15===0) {
        stroke([[0,164],[112,-62],[-112,-62],[0,164]],'#d0a46319');
        stroke([[-18,43],[0,165],[18,43]],'#d0a46323');
        stroke([[-14,198],[0,213],[14,198]],'#dba16445');
      }
      if(i%30===0) {
        stroke([[0,222],[0,141]],'#dba1646b');
        stroke([[-7,199],[0,184],[7,199],[0,211],[-7,199]],'#dbab68a1',1.3);
      }
      ctx.rotate(Math.PI/60);
    }
    ctx.restore();
    // Low-contrast paper grain and a few interrupted copper flecks.
    for(let i=0;i<w*h*.22;i++) {
      ctx.fillStyle=random()<.5?'#00000019':'#f9deb50b';
      ctx.fillRect(random()*w,random()*h,1,1);
    }
    for(let i=0;i<110;i++) {
      const x=random()*w,y=random()*h;
      ctx.fillStyle=i%9?'#b0764a42':'#f7b66487';
      ctx.fillRect(x,y,i%9?1:2,1.5);
    }
    const shade=ctx.createLinearGradient(0,0,0,h);
    shade.addColorStop(0,'#0e0b11');
    shade.addColorStop(.2,'#0e0b1100');
    shade.addColorStop(.7,'#0e0b1100');
    shade.addColorStop(1,'#0e0b11');
    ctx.fillStyle=shade; ctx.fillRect(0,0,w,h);
  }

  // Occupied cells are one contiguous inset tile. The same tile is used under the baseline.
  function slot(canvas,key,sprite,cell) {
    const w=canvas.width=sprite.width,h=canvas.height=sprite.height;
    const ctx=canvas.getContext('2d'), random=randomSequence(13);
    const [edge,lit,shadow]={
      axe:['#846683','#3a293e','#211a2a'],
      bell:['#987451','#47302c','#231820'],
      whale:['#53727e','#20343f','#151924'],
      lamp:['#8e6b47','#48262b','#281821'],
      crab:['#7685a1','#37334f','#1e192d']
    }[key];
    function bevel(x,c) {
      ctx.beginPath();
      ctx.moveTo(x,x+4); ctx.lineTo(x+4,x); ctx.lineTo(w-x-4,x); ctx.lineTo(w-x,x+4);
      ctx.lineTo(w-x,h-x-4); ctx.lineTo(w-x-4,h-x); ctx.lineTo(x+4,h-x); ctx.lineTo(x,h-x-4);
      ctx.closePath(); ctx.fillStyle=c; ctx.fill();
    }
    const bg=ctx.createLinearGradient(0,0,0,h);
    bg.addColorStop(0,lit); bg.addColorStop(1,shadow);
    bevel(1,edge); bevel(2,'#0e0a13'); bevel(3,bg);
    for(let x=cell;x<w;x+=cell) {
      ctx.fillStyle='#05020b60'; ctx.fillRect(x-1,3,1,h-6);
      ctx.fillStyle='#ffe9ba14'; ctx.fillRect(x,3,1,h-6);
    }
    for(let y=cell;y<h;y+=cell) {
      ctx.fillStyle='#05020b60'; ctx.fillRect(3,y-1,w-6,1);
      ctx.fillStyle='#ffe9ba14'; ctx.fillRect(3,y,w-6,1);
    }
    for(let i=0;i<w*h*.12;i++) {
      ctx.fillStyle=i%2?'#f4ba8c0a':'#02011223';
      ctx.fillRect(5+Math.floor(random()*(w-11)),5+Math.floor(random()*(h-11)),2,2);
    }
    ctx.shadowColor='#06020c'; ctx.shadowBlur=4; ctx.shadowOffsetY=3;
    ctx.drawImage(sprite,0,0);
  }

  function bottle(canvas,jar,cell,sprites,water) {
    const size=canvas.width=canvas.height=4*cell+8, center=size/2;
    const ctx=canvas.getContext('2d');
    const s=cell/99, grid=3*cell, left=center-grid/2;
    ctx.imageSmoothingEnabled=false;
    const glass=()=>ctx.drawImage(jar,Math.round(center-225*s),Math.round(center-237*s),
      Math.round(448*s),Math.round(464*s));
    glass();
    ctx.translate(left,left);
    ctx.fillStyle='#0d0910bd'; ctx.fillRect(0,0,grid,grid);
    ctx.fillStyle='#b2846945';
    for(let i=0;i<=3;i++) {
      ctx.fillRect(i*cell,0,1,grid);
      ctx.fillRect(0,i*cell,grid,1);
    }
    ctx.shadowColor='#09030e'; ctx.shadowBlur=4; ctx.shadowOffsetY=3;
    for(const [id,{x,y}] of Object.entries(Relics)) ctx.drawImage(sprites[id],x*cell,y*cell);
    ctx.shadowColor='transparent';
    if(water!=='dry') {
      // Fixed water levels keep both comparison jars identical when the selection changes.
      const level={low:2.5*cell,half:1.5*cell,full:0}[water], bottom=grid+9;
      ctx.save();
      ctx.beginPath(); ctx.roundRect(-5,-7,grid+10,grid+16,cell*.2); ctx.clip();
      const red=ctx.createLinearGradient(0,level,0,bottom);
      red.addColorStop(0,'#fb4b484f'); red.addColorStop(.21,'#b40c235c');
      red.addColorStop(.81,'#84042382'); red.addColorStop(1,'#470519c0');
      ctx.fillStyle=red; ctx.fillRect(-5,level,grid+10,bottom-level);
      for(let i=-5;i<grid+5;i+=2) {
        const lift=Math.max(0,4-Math.floor(Math.min(i+5,grid+5-i)/2));
        ctx.fillStyle='#a50721ad'; ctx.fillRect(i,level-lift,2,3+lift);
        ctx.fillStyle=(i*7+50)%41<10?'#ffb073df':'#ed524bd4';
        ctx.fillRect(i,level-lift,2,1);
      }
      ctx.restore();
    }
    ctx.resetTransform(); ctx.globalCompositeOperation='screen'; ctx.globalAlpha=.32; glass();
  }
  return {dial,slot,bottle};
})();
