/* The chapel. All coordinates are in the 1600 by 900 scene space.
   Stone, glass, wood and type are engraved once. Living layers are
   re-lit on the title canvas, without resampling the map canvas. */
const Chapel=(()=>{
  const black='#05040a',ochre='#93502d',wheat='#f4c37b';
  const cache=new Map();
  let seed;
  function dice(a=0,b=1){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return a+(b-a)*seed/4294967296
  }
  function grad(x,y,u,v,...colors){
    const g=c.createLinearGradient(x,y,u,v);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g
  }
  const V=(y,v,...s)=>grad(0,y,0,v,...s);
  const H=(x,u,...s)=>grad(x,0,u,0,...s);
  function path(spec,bg,pen=black,width=3){
    const p=new Path2D(spec);
    if(bg){c.fillStyle=bg;c.fill(p,'evenodd')}
    if(pen){c.strokeStyle=pen;c.lineWidth=width;c.stroke(p)}
    return p
  }
  function trace(spec,col,width=2){path(spec,null,col,width)}
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function aisles(fn){at(0,0,()=>fn(false));at(1600,0,()=>fn(true),-1,1)}
  function hatch(p,n,x,y,w,h,strokeColor,slant=-1){
    c.save();c.clip(p);
    for(let j=0;j<n;j++){
      const a=dice(x,x+w),b=dice(y,y+h),k=dice(4,51);
      stroke([a,b,a+k*slant,b+k],j%3?strokeColor:'#08050b74',dice(.8,2.6))
    }
    c.restore()
  }
  function cut(key,fn,rough=0,quality=.6){
    if(cache.has(key))return cache.get(key);
    const old=c,oldseed=seed,el=document.createElement('canvas');
    el.width=1600*quality;el.height=900*quality;seed=1995;
    try{
      c=el.getContext('2d');c.scale(quality,quality);c.lineJoin='round';c.imageSmoothingEnabled=false;fn();
      if(rough){
        const pic=c.getImageData(0,0,el.width,el.height),d=pic.data;
        for(let j=0,i=0;i<d.length;i+=4,j++){
          if(!d[i+3])continue;
          const x=j%el.width,y=j/el.width|0;
          const line=(x+y*1.64+6*sin(.06*y))%7;
          const t=dice(-1,1)*.6+(line<.93?-.7:0)+((x^y)&1?.14:-.14);
          const n=t*rough*Math.min(1,(d[i]+d[i+1]*.5)/68);
          for(let k=0;k<3;k++)d[i+k]=Math.max(0,round((d[i+k]+n)*.5)*2)
        }
        c.putImageData(pic,0,0)
      }
    }finally{c=old;seed=oldseed}
    cache.set(key,el);return el
  }
  const stamp=el=>c.drawImage(el,0,0,1600,900);
  // Only the light gets through the outer wall. Behind it, three distances
  // of slate roofs and a flooded viaduct share the same waterline.
  const tide=314;
  function tower(x,y,w,h,tone,edge,lit){
    at(x,y,()=>{
      const shell=path('M-22 132V8L-28 0L-18 -8L-12 -28L-7 -35L0 -103L7 -31L21 -9L27 -5L22 6V132Z',tone,null);
      path('M0 -101L7 -30L19 -8L22 1L0 -7Z',edge,null);
      stroke([-28,3,-4,-4,26,2],edge,2.4);
      if(lit){
        hatch(shell,55,-25,-50,49,127,'#130e203a',-.32);
        rect(-1,3,17,115,'#7762791e');
        for(const dx of [-16,-6,4,14]){
          rect(dx,16,4,21,'#130f20');
          if(dice()<.55)rect(dx,20,3,dice(4,14),'#bd7153');
          if(dice()<.4)rect(dx,55,3,8,'#cd754f')
        }
        stroke([0,-113,0,-76],tone,1.8);
        stroke([-22,49,-6,43,22,46],tone,6)
      }
    },w/44,h/103)
  }
  const bridge=(i,east)=>[86+39*i,(east?244:270)+(east?-4:7)*sin(i*.42)];
  const lamps=[[3,false],[7,false],[4,true],[6,true]].map(([i,east])=>{
    const [x,y]=bridge(i,east);
    return [east?1601-x:x-1,y-16]
  });
  function farShore(east){
    rect(0,0,630,tide,V(-30,tide,'#110e20','#222937','#4c627c','#ba7871','#584152'));
    light(east?321:269,175,203,'#8ca7c5',.91,.79);
    for(let i=0;i<92;i++){
      const x=dice(85,525),y=dice(64,271);
      light(x,y,dice(46,176),i%4?'#202539':'#c9a49f',dice(.08,.24),dice(.03,.31))
    }
    for(let band=0;band<3;band++){
      const col=['#586079','#303953','#191726'][band],edge=['#8e7183','#69526b','#533e52'][band];
      for(let j=0;j<47;j++){
        const x=dice(94,507),y=198+39*band+dice(-17,18)-abs(x-304)*.27;
        const w=dice(8,48);
        shape([x-w,y+19,x,y-dice(8,40),x+w,y+20,x+w,tide,x-w,tide],col,null);
        if(j%8===0)tower(x,y,dice(9,25),dice(26,75),col,edge,false)
      }
      if(band===1){
        const cluster=east?[[185,194,35,92],[372,208,20,61],[392,197,41,124]]:[[233,207,38,113],[214,203,19,55],[263,212,29,73]];
        for(const dims of cluster)tower(...dims,col,edge,false)
      }
      if(band===2){
        const towers=east?[[220,177,37,98],[240,186,20,66],[194,205,25,55],[317,246,15,51],[355,240,18,35]]:[[346,192,42,99],[325,207,15,50],[364,212,21,71],[386,215,11,34],[187,245,30,76]];
        for(const dims of towers)tower(...dims,col,edge,true)
      }
      light(306,221+band*21,289,band===2?'#6f7892':'#eeb287',.68,.15);
      rect(61,198+band*25,467,118,V(198+band*25,tide,'#79628400','#63749691'))
    }
    // Open gothic arches disappear into the water.
    for(let i=0;i<12;i++)at(...bridge(i,east),()=>{
      path('M-4 0H44V79H36V37Q36 19 19 11Q3 21 3 37V79H-5Z','#1d182a',null);
      rect(-6,-4,49,5,'#21182d');
      rect(-6,-6,49,2,'#957283');
      rect(-5,-13,8,12,'#21182d');
      if(dice()>.7)rect(-2,-15,2,2,'#c37443')
    });
    light(311,303,306,'#828ca1',.37,.144)
  }
  function pier(x,y,scale){
    at(x,y,()=>{
      const line='#50394a';
      for(let j=-2;j<=2;j++){
        const m=j*17;
        rect(m-10,-468,20,674,H(m-10,m+8,'#07070f','#20182b','#312337','#0b0b13'));
        rect(m+4,-470,1.9,694,j<0?'#544250':'#352439');
        for(let n=0;n<12;n++){
          const a=-432+n*52;
          stroke([m-10,a-3,m+5,a,m+10,a-2],'#07060f',3)
        }
      }
      for(const [a,w,h] of [[-51,61,15],[-34,55,6],[-24,54,8],[-8,48,15],[143,49,22],[159,57,8],[172,62,14]]){
        const ring=path('M-'+w+' '+a+' l'+w+' 7 l'+w+' -7 v'+h+' l-'+w+' 9 l-'+w+' -9Z',H(-w,w,'#100d17','#483346','#29182a','#0c0a11'),black,3);
        stroke([-w,a+2,0,a+10,w,a+2],line,2.2);
        hatch(ring,27,-w,a,2*w,h,'#ae79612b')
      }
      for(let i=-2;i<=2;i++){
        const u=i*18;
        stroke([u-7,7,u,25,u+8,7],'#090610',4);
        shape([u,14,u+5,23,u,64-9*abs(i),u-6,23],'#30202b',black,2);
        stroke([u-3,20,u,30,u+4,18],line,1.8)
      }
    },scale)
  }
  function vault(){
    // Fine tracery sits behind the nearer, heavier vault.
    const hole='M100 343V170 Q106 36 287 -53 Q452 38 452 170 V343';
    const wall=path('M-10 -75H541V363H452V170Q452 38 287 -53 Q106 36 100 170V362H-10Z',H(0,558,'#0b0812','#2b1e2a','#140f1b','#251825'),black,7);
    hatch(wall,485,23,-44,527,369,'#ab667627');
    for(const [w,col] of [[59,'#0c0a10'],[49,'#382536'],[38,'#18111f'],[29,'#483243'],[25,'#191426'],[11,'#080810']])trace(hole,col,w);
    for(const x of [197,370])at(x,0,()=>{
      const arch='M-81 353V179Q-77 98 0 50Q69 93 85 179V353';
      trace(arch,'#100e1c',13);
      trace(arch,'#7d5c6871',3);
      trace('M-70 208V167 Q-63 137 -32 138 Q-37 99 0 69 Q37 99 32 138 Q70 136 73 179V224','#211b2b',6);
      for(let j=0;j<3;j++){
        const a=dice(-47,50);
        stroke([a,79,a,106+dice(0,36)],'#120e1b',dice(1,3))
      }
    });
    rect(275,157,16,175,'#151223');
    stroke([276,159,276,321],'#705567',2);
    at(284,57,()=>{
      oval(0,0,61,61,null,'#120d18',15);oval(0,0,53,53,null,'#644659',2.5);
      for(let i=0;i<6;i++)at(0,0,()=>{
        trace('M0 0Q-36 -27 0 -52 Q36 -27 0 0','#181220',6)
      },1,1,i*PI/3);
      oval(0,0,13,13,black,'#785063',3)
    });
    pier(120,144,.92);pier(459,175,.79);
    // Light leaves the window at a shallow inward angle.
    for(const [x,y,w,dx] of [[170,123,44,170],[231,101,9,184],[254,83,16,180],[319,121,45,116],[373,73,14,120]]){
      shape([x,y,x+w,y-29,x+dx+w*1.5,345,x+dx,346],V(y,342,'#c7add200','#ceb8da23','#a89fcb03'),null)
    }
    flash(300,166,175,'#6b7794',.15,.87);
    for(let j=0;j<85;j++){
      const x=dice(110,464),y=dice(238,tide+4);
      light(x,y,dice(32,139),j%4?'#2d233d':'#ad8a93',dice(.12,.48),dice(.026,.15))
    }
  }
  function flood(){
    // Reflect the painted architecture once in uneven strips of still water.
    const px=c.canvas.width/1600,band=round(tide*px);
    const sky=c.getImageData(0,0,c.canvas.width,band),water=c.createImageData(sky.width,band);
    const source=new Uint32Array(sky.data.buffer),target=new Uint32Array(water.data.buffer);
    for(let y=0;y<band;y++){
      const off=round((sin(y*.48)+dice(-1.7,1.7))*(1+y*.081));
      const h=Math.max(0,band-1-round(y*.98+dice(-1,1)*Math.min(4,y)));
      for(let x=0;x<sky.width;x++){
        const u=x+off+round(sin(x*.047+y*.64)*1.5);
        target[y*sky.width+x]=source[h*sky.width+Math.min(sky.width-1,Math.max(0,u))]
      }
    }
    c.putImageData(water,0,band);
    rect(0,tide,1600,312,V(tide,493,'#140e1e2b','#11091aab','#08050df4'));
    for(let j=0;j<860;j++){
      const x=dice(36,1556),y=tide+dice(1,121),l=dice(4,47)*(1+(y-tide)*.005);
      rect(x,y,l,dice(.8,2.9),j%5?'#0c0a1670':'#a786882e')
    }
  }
  function arcade(east){
    // One bay projects in front of the clerestory. Charcoal outline,
    // a chipped underside and copper from the table on the stonework.
    const rib='M52 439V325Q51 71 405 -41';
    path('M-16 426V-32H385Q51 83 54 321V426Z','#0c0911',null);
    for(const [w,tone] of [[142,black],[133,'#352232'],[126,'#19131e'],[105,'#0b0811'],[91,'#4b3140'],[84,'#231725'],[63,'#110f1b'],[29,'#392634'],[23,'#0a0810']])
      trace(rib,tone,w);
    for(let i=0;i<20;i++){
      const t=i/20,y=325*(1-t)**2+142*t*(1-t)-41*t*t,x=52+353*t*t;
      const a=Math.atan2(-508+284*t,706*t);
      at(x,y,()=>{
        stroke([0,68,-3,52,2,38,-1,26,2,13],black,3.4);
        stroke([0,26,4,41,2,56,3,67],'#6f454354',2.8);
        for(let j=0;j<16;j++){
          const x=dice(-18,13),y=dice(4,55);
          stroke([x,y,x-9,y+dice(3,12)],j%2?'#92534b45':'#07040e74',1.5)
        }
      },1,1,a)
    }
    // Recesses along the arris catch the last candlelight.
    for(let i=0;i<17;i++){
      const t=i/20+.063;
      const a=Math.atan2(-508+284*t,706*t);
      at(52+353*t*t,325*(1-t)**2+142*t*(1-t)-41*t*t,()=>{
        shape([-13,9,0,2,12,9,0,17],'#180f19','#08060e',3);
        stroke([-13,9,0,17,10,10],i%3?'#692f29':'#996044',1.8);
        rect(-2,7,3.4,3.4,'#984124')
      },1,1,a)
    }
    pier(31,240,1.58);
    rect(-5,-12,148,519,H(0,146,'#040309e8','#05050dab','#09060e00'));
    light(89,365,174,'#923a24',.36,.66);
    // A few corroded lengths of chain have lost their fittings.
    for(const [x,y,len] of (east?[[118,197,88],[142,164,56],[191,104,40]]:[[125,183,66],[150,147,129],[212,89,39]])){
      fade(.59,()=>metalChain(x,y,x,y+len,11,.49));
      stroke([x-4,y+len+3,x,y+len+20,x+4,y+len+4],black,2.6,'#411c21')
    }
    for(let i=0;i<38;i++){
      const y=dice(165,392),x=dice(4,117);
      rect(x,y,2,dice(4,70),'#01010830')
    }
  }
  function reflections(t,b,p){
    for(let i=0;i<146;i++){
      const side=i%2?1:-1,k=noise(i+301),z=noise(i+201),a=sin(t*(1.6+1.8*k)+i*3.61);
      const y=tide+2+z*64,red=i%3===0;
      const x=red?800+side*(206+k*158):800+side*(388+k*224);
      const glow=(.05+.54*(1-z))*(.5+.5*a)**3*(red?.68+b*.31:.61);
      if(glow>.014)fade(glow,()=>rect(round(x+a*9),round(y),3+17*noise(i+877),1.8,red?'#f4482f':'#e9c5c5'))
    }
    for(const [x,y] of lamps){
      const a=sin(t*2.9+x)+.28*sin(t*5.2+y);
      flash(x,y,16,'#eb6829',.31+.11*a);
      rect(x-1,y-2,3,4,'#f3a55a');
      for(let k=0;k<8;k++){
        const u=sin(1.9*t+x*3+k);
        fade(.28+.25*u,()=>rect(round(x+u*5),319+k*3,3+k*.69,1.67,'#ea804e'))
      }
    }
    if(p>0)rect(0,0,1600,637,'rgba(6,5,12,'+(.77*ease((p-.17)*1.55))+')')
  }
  function nave(){
    rect(0,0,1600,900,'#06050d');
    aisles(east=>{farShore(east);vault()});
    // Radial ribs and stained glass of the oculus.
    at(800,198,()=>{
      oval(0,0,340,340,'#59111c',black,10);
      for(let j=0;j<24;j++)at(0,0,()=>{
        const col=j%2?'#b22921':'#852022';
        path('M-6 -131 L-35 -255 Q-39 -294 0 -333 Q39 -294 35 -255 L6 -131Z',V(-335,-125,'#39111c',col,'#450914'),'#230c14',9);
        trace('M-22 -224Q-15 -278 0 -300 Q21 -276 22 -224 M0 -300V-150','#51121e',3);
        for(let n=0;n<16;n++){
          const x=dice(-18,18),y=dice(-292,-184);
          shape([x,y-5,x+4,y+3,x,y+13,x-3,y+3],n%3?'#5c121e':'#c23b2575',null)
        }
        oval(0,-260,23,29,null,'#2e0f18',4)
      },1,1,PI*j/12);
      for(let r of [346,331,263,219,191,171]){
        oval(0,0,r,r,null,'#0b0710',r===331?17:7);
        oval(0,0,r+4,r+4,null,'#6d3023',2)
      }
      for(let i=0;i<44;i++)at(0,0,()=>{
        path('M-20 -189L0 -243L20 -189L0 -167Z','#240d16','#180810',3);
        stroke([-18,-193,0,-236,1,-185],'#76321f',2);
        jewel(0,-335,4,'#884733')
      },1,1,2*PI*i/44);
      oval(0,0,180,181,'#140810','#582022',8);
      light(0,0,254,'#c01b1b',.88)
    });

    light(802,182,377,'#250412',.37);
    // Shade the corners of the stained glass to separate the heart cage.
    for(const sign of [-1,1])light(800+sign*297,55,277,'#150818',.37,1.68);
    rect(401,0,798,330,H(405,1195,'#0e091500','#1708128c','#10051200','#17081283','#0e091500'));
    flood();
    rect(0,0,1600,650,V(304,463,'#0c071000','#0d081063','#08060ee6'));
    rect(0,0,1600,650,H(0,1600,'#090710ea','#0f081220','#16061200','#0e091420','#08060de3'));
    aisles(arcade);
    rect(0,283,1600,372,V(283,599,'#15081000','#0e081571','#08050d'));
  }
  function metalChain(x,y,u,v,step=22,scale=1){
    const l=Math.hypot(u-x,v-y),n=round(l/step);
    at(x,y,()=>{
      for(let j=0;j<n;j++)at(0,(j+.5)*l/n,()=>{
        const r=j%2?2.8:7;
        const q='M-'+r+' -5 C-'+r+' -14 '+r+' -14 '+r+' -5 V5 C'+r+' 14 -'+r+' 14 -'+r+' 5Z';
        trace(q,black,8);trace(q,'#593829',4);
        stroke([-r,2,-r,-6,1,-11,r,-7],j%3?'#96603a':'#c78651',2.6);
        stroke([1,11,r,7,r,2],'#db9654',1.6);
        if(j%4===0)stroke([-r,-4,-r+2,-8],'#f4c57a',2.5)
      },scale,l/(n*17));
    },1,1,-Math.atan2(u-x,v-y))
  }
  function nimbus(){
    at(800,198,()=>{
      for(let i=0;i<72;i++)at(0,0,()=>{
        const y=-(i%9===0?241:i%3===0?213:171+dice(8,22));
        const w=i%3?3:8;
        shape([-w,-138,0,y,w,-147,0,-128],'#6d361f','#180913',2);
        shape([0,-140,0,y,-w,-148],i%3?'#ae6436':'#f2a454',null);
        if(!(i%3))jewel(0,-172,5,'#dd8133')
      },1,1,i*PI/36);
      for(const r of [142,148,159,180]){
        oval(0,0,r,r,null,black,r===148?11:5);
        oval(0,0,r,r,null,r===148?'#f6ac54':'#ae5829',r===148?3:1.8)
      }
      for(let i=0;i<144;i++)at(0,0,()=>{
        stroke([0,-157,0,i%3?-152:-145],i%4?'#a0592e':'#ffe2a0',1.65);
        if(i%12===0){
          shape([0,-130,14,-147,0,-176,-14,-147],'#170a10','#e79745',2);
          jewel(0,-150,7,'#bd3520')
        }
      },1,1,PI*i/72)
    })
  }
  const candles=[[16,680,87,112],[84,683,56,209],[146,688,51,139],[186,706,38,76],[66,747,68,101],
    [1435,692,47,92],[1484,680,57,162],[1550,687,68,221],[1592,717,43,71],[1516,779,64,122]];
  function wax(x,y,w,h){
    const a=w/2,m=y-h;
    blot(x,y,126,39,.96);
    oval(x,y,w,.29*w,'#563022',black,7);
    oval(x,y-6,w,.26*w,'#160e16',ochre,3);
    oval(x,y-5,a+6,9,'#512b22','#b17141',3);
    const p=path('M'+(x-a)+' '+m+' l'+w+' 0v'+h+' q-'+a+' 12 -'+w+' 0Z',H(x-a,x+a,'#51211b','#946039','#573120','#311922','#0f0b14'),black,5);
    hatch(p,81,x-a,m,w,h,'#d68e4f2e',-.09);
    rect(x-a,m,w,h,V(m,y,'#ffe7a2','#de6b2449','#0b061000','#09061162'));
    for(let i=0;i<9;i++){
      const u=x+dice(-a,a),v=m+h*dice(.06,.86),r=dice(1,6);
      stroke([u,m,u+r*.55,v],i%2?'#48201b':'#723e27',r+3);
      stroke([u-2,m,u-3+r*.55,v],V(m,v,'#fff5ad','#bd7035','#693623'),r);
      oval(u+r*.5-2,v,r*.51,r*.92,'#b86530')
    }
    oval(x,m,a,6,'#ffca64');
    oval(x,m,a*.65,4,'#b84417');stroke([x,m,x-4,m-13],black,3)
  }
  function desk(){
    rect(0,634,1600,270,V(634,880,'#2b1720','#522820','#2b161b','#130c11'));
    for(let i=0;i<2375;i++){
      const x=dice(-260,1600),y=dice(638,906),l=dice(6,367);
      stroke([x,y,x+l*.5,y+dice(-3,3),x+l,y],['#14081585','#81442566','#ad562a44','#0607106e'][i%4],dice(1,3))
    }
    for(let y of [642,687,789,887]){
      stroke([0,y+3,1600,y+3],'#955126',4);stroke([0,y,1600,y],'#08050b',8)
    }
    for(const x of [-155,66,314,554,803,1070,1284,1517,1670]){
      const u=800+(x-800)*1.41;
      stroke([x,634,u,900],black,8);stroke([x+5,635,u+7,900],'#7e4027',3)
    }
    rect(0,610,1600,300,V(610,910,'#07050c','#07050b92','#0c060939','#03030aff'));
    for(const d of [-1,1])light(800+643*d,734,493,'#b34117',.27,.29);
    at(800,741,()=>{
      for(const r of [244,276,281,306,333,342,404]){
        oval(0,0,r,r*.299,null,'#130912',7);oval(0,0,r,r*.299,null,r%2?'#663723':'#8a4b2b',2.3)
      }
      for(let j=0;j<=200;j++){
        const k=PI*j/100,x=cos(k),y=.3*sin(k);
        stroke([282*x,282*y,(j%5?292:307)*x,(j%5?292:307)*y],j%3?'#814124':'#b26432',1.9);
        if(!(j%5))stroke([343*x,343*y,405*cos(k+.072),121*sin(k+.072),343*cos(k+.157),103*sin(k+.157)],'#60331d',2)
      }
      blot(0,-26,366,133,.83)
    });
    for(let j=0;j<109;j++){
      const x=dice(0,1600),y=dice(685,910),r=dice(1,9);
      oval(x,y,2*r,.55*r,'#38071591');stroke([x+r,y,x+2*r,y],'#af492c',1.6)
    }
    for(let item of candles)wax(...item);
    for(const d of [-1,1]){
      at(800,0,()=>{
        const q='M832 826Q543 944 359 855Q310 822 220 842';
        trace(q,black,26);
        for(let j=0;j<29;j++){
          const x=829-j*22,y=844+41*sin(j*.166);
          at(x,y,()=>{
            oval(0,0,16,j%2?8:3,null,black,8);
            oval(0,0,16,j%2?8:3,null,'#73422c',4);
            stroke([-10,-3,-4,j%2?-8:-4,10,j%2?-6:-4],'#b87539',2.1)
          },1,1,-.29*cos(j*.166))
        }
      },d,1)
    }
    rect(0,765,1600,135,V(770,904,'#06030a00','#070409a0'))
  }
  function blaze(t,snuff){
    for(let j=0;j<candles.length;j++){
      const [x,base,w,h]=candles[j],y=base-h-7;
      const a=sin(j*19+t*3.8)*.65+.32*sin(j*33+t*9.6)+.2*sin(j*5+t*16);
      const f=(1-.91*snuff)*(.87+.07*a),u=snuff*(x<800?1:-1);
      light(x,y-26,181,'#bc3512',.27*f);
      flash(x,y-15,72,'#f56018',.54*f);
      at(x,y,()=>{
        const p='M-4 1Q-14 -9 -3 -27Q3 -38 2 -53Q24 -11 4 0Z';
        path(p,V(-49,0,'#db4711','#ffe583','#ffc53f'),null);
        path('M-2 0Q-10 -10 2 -32Q9 -7 2 -1Z','#fffbce',null)
      },.74,f*(.72+.39*noise(j)),.19*a+u*1.26)
    }
  }
  // Revolved bronze, dark cavity and a freely moving clapper. The shell uses
  // the reliquary's palette and rasterizer, once at the title's pixel pitch.
  let bellShell,bellTongue;
  function foundry({spin,tube,gem}){
    spin(0,0,0,[
      [-44,0],[-44,13],[-41,16,'rim'],[-38,15],[-37,12,'ink'],
      [-34,29,'rim'],[-30,39],[-27,43,'rim'],[-24,44],[-22,43,'ink'],
      [-19,47],[-15,49,'rim'],[-8,50],[13,55],[24,63],[27,69,'rim'],
      [30,68,'ink'],[38,77,'brass'],[41,85,'rim'],[45,90],[49,91,'rim'],
      [53,90],[55,86,'rim'],[54,81],[50,79,'ink'],[37,64,'ink'],[-12,33,'ink'],[-13,0,'ink']
    ],'brass',40);
    // Carry the arched tracery of the windows down into the bell's skirt.
    for(let j=0;j<14;j++){
      const a=j*PI/7;
      const point=(off,y,r,w)=>[r*sin(a+off),y,r*cos(a+off),w];
      const arch=[point(-.21,24,63,2),point(-.13,7,54,2),point(-.11,-1,51,2),
        point(0,-13,50,2.3),point(.11,-1,51,2),point(.13,7,54,2),point(.21,24,63,2)];
      tube(arch.map(([x,y,z,w])=>[x,y+2,z,w+1.5]),'ink',6);
      tube(arch.map(([x,y,z,w])=>[x*1.04,y,z*1.04,w]),'rim',6);
      tube([point(0,4,53,2),point(0,15,57,4),point(0,21,61,1)],j?'brass':'red',5);
      tube([point(0,31,70,1),point(0,35,75,2.2),point(0,38,78,1)],'rim',5)
    }
    tube(Array.from({length:25},(_,i)=>[25*sin(i*PI/12),-66+25*cos(i*PI/12),0,6.8]),'brass',9);
    for(const f of [-1,1]){
      tube([[f*7,-45,5,6],[f*22,-56,4,3.2],[f*31,-54,3,2],[f*22,-45,8,3],[f*10,-39,14,5]],'rim');
      tube([[f*13,-41,5,3],[f*29,-34,15,4],[f*39,-29,15,2]],'brass')
    }
    gem(0,-47,10,10,15,7,'rim',4);gem(0,-47,16,6,10,5,'red',5)
  }
  function bell(swing,ring){
    if(!bellShell){
      bellShell=Cast.render(Cast.mold(foundry),{size:132,width:220,pitch:-.24,yaw:.035});
      // Candlelight falls off into the nave. Keep the chased ridges legible.
      const g=bellShell.getContext('2d'),pic=g.getImageData(0,0,132,132),d=pic.data;
      for(let i=0;i<d.length;i+=4){
        const x=i/4%132-66,y=floor(i/528)-66;
        const shadow=.31+.43*exp(-(((x+21)/12)**2))+.31*exp(-(((x-15)/9)**2))+.14*exp(-(((y-17)/3)**2));
        const k=Math.min(1,shadow+(y< -21?.20:0)+(d[i+1]>185?.23:0));
        d[i]*=k;d[i+1]*=k*.96;d[i+2]=d[i+2]*k+7
      }
      g.putImageData(pic,0,0);
      bellTongue=Cast.render(Cast.mold(({spin})=>{
        spin(0,0,0,[[-23,3],[-12,4],[-10,9,'rim'],[-4,13],[6,12],[11,8,'rim'],[14,4],[15,0]],'brass',12)
      }),{size:30,width:50,pitch:-.14})
    }
    at(331,726,()=>{
      blot(-4,68,182,41,.96);blot(-37,68,109,24,.97);
      at(0,0,()=>{
        c.drawImage(bellShell,-110,-110,220,220);
        c.save();
        c.beginPath();c.ellipse(0,52,81,19,0,0,2*PI);c.clip();
        c.drawImage(bellTongue,-28-43*swing,31-12*swing*swing,50,50);c.restore();
        trace('M-87 50Q-86 69 -22 72Q53 77 83 57','#884827',2.5);
        trace('M-84 55Q-78 66 -44 69M32 71L57 68','#df9b59',2);
        if(!ring){
          stroke([-24,-24,26,15],'#160d13',7);
          stroke([-25,-25,25,14],'#f1bf7a',2.8)
        }else flash(-3,2,36,'#ff601b',.31)
      },1,1,-.17+swing*.22)
    })
  }
  // The front edge of the boards is also the vanishing edge of the leaves.
  // Engrave the still image only once, so its wear never crawls on hover.
  function binding(){
    blot(1262,803,248,59,.95);blot(1274,819,211,30,.95);
    at(1265,735,()=>{
      const brass=H(-124,139,'#562b23','#d08b49','#542921','#f3bc70','#733922','#352026','#bc7741');
      // Rear cover and the stack of gilt leaves seen below the near board.
      path('M-165 -17L110 -17L156 82L153 94Q77 98 -46 94L-116 93Q-134 90 -136 77Z',
        V(62,98,'#260e17','#60211c','#190d13'),black,7);
      trace('M-118 89Q-30 92 149 90',brass,2.8);
      const fore=path('M-113 47L153 47L146 84Q39 89 -115 82Z',
        H(-112,151,'#3f1b16','#b27840','#e1aa62','#7e452b','#b57943','#e2bc7c','#784027'),black,3);
      c.save();c.clip(fore);
      for(let j=0;j<18;j++){
        const y=49+j*2;
        trace('M-115 '+y+'Q-58 '+(y+dice(0,4))+' 6 '+(y+2)+'T153 '+(y+dice(0,3)),
          ['#f0ca8c9c','#542516bc','#40212187','#100715a9'][j%4],dice(1,2.2))
      }
      rect(-120,51,285,38,V(52,88,'#130713f0','#300f1840','#35102323','#09070cb3'));c.restore();
      path('M52 70L77 68L79 94L82 122L67 110L54 125L56 98Z',H(52,81,'#481023','#bb1822','#660b1b','#3c101b'),black,3);
      trace('M56 76L59 96L57 116M76 77L79 115','#ec7736',1.8);
      shape([56,85,77,84,78,96,58,96],'#2809179e',null);
      // Rounded leather spine, with five transverse bands.
      path('M-125 49L-94 46L-100 74L-107 89Q-133 94 -141 71L-171 -20Q-173 -49 -152 -53Z',
        H(-174,-101,'#110c13','#721f22','#2c101a','#4a161e','#110a13'),black,6);
      trace('M-154 12L-134 70Q-129 86 -109 86','#a96036',2.3);
      trace('M-142 15L-122 72L-112 79','#3f131c',5);
      path('M-136 43L160 44L156 55L-109 59Q-127 59 -136 43Z',V(40,62,'#44141c','#73251f','#1f1015'),black,4);
      // Tilt just the top face. The type stays on its original DOM baseline.
      c.save();c.transform(1,0,.40,1,0,0);
      const leather=path('M-135 -57Q-114 -61 -71 -58L127 -56L139 -46L139 49L-114 52Q-143 52 -142 39L-146 -43Z',
        V(-61,55,'#8b3529','#521622','#2e0e1b','#421221','#681e1f','#280e17'),black,6);
      hatch(leather,537,-160,-68,313,117,'#e184481b',1);
      trace('M-105 -54L130 -52L135 -47L135 45L-107 48',brass,2.1);
      trace('M-92 -29L-76 -44L101 -42L122 -26L122 19L105 37L-78 39L-92 25Z','#160912',6);
      trace('M-92 -29L-76 -44L101 -42L122 -26L122 19L105 37L-78 39L-92 25Z',brass,2.4);
      trace('M-84 -27L-72 -38H99L114 -23V17L102 30L-73 32L-84 22Z','#96452f',1.6);
      for(const f of [-1,1])for(const g of [-1,1])at(f===1?138:-100,g===1?49:-55,()=>{
        path('M-49 0L-34 -6L-24 -5L-23 -15L-14 -12L-8 -21L-8 -29L0 -43L0 0Z',
          H(-37,0,'#744126','#e7a95f','#49201b','#bd7f42'),'#130a0f',2.7);
        stroke([-31,-2,-12,-4,-4,-10,-3,-30],'#fbd696',2);
        oval(-8,-7,4,4,'#3a1619','#dd9b54',1.7)
      },f,g);
      path('M-144 -51Q-129 -60 -102 -57L-101 50L-127 53Q-141 53 -143 43Z',
        H(-145,-101,'#35141a','#8b3c26','#521623','#210b13','#5e1a21'),black,3);
      for(let j=0;j<5;j++){
        const y=-45+j*21.5;
        at(-122,y,()=>{
          path('M-24 4Q-19 -6 16 -5L21 4Q-21 3 -24 11Z',
            V(-5,9,'#eda451','#a65026','#2c1013','#5e2e1f'),black,3);
          trace('M-20 4Q-15 -2 15 -2','#efbf72',2.5)
        })
      }
      c.restore();
      // A hinged tongue catches the bottom board, over the page block.
      at(21,53,()=>{
        path('M-13 -19L0 -26L13 -19L13 -4L11 24L0 36L-12 26L-15 -5Z',
          H(-15,15,'#5e3024','#d08b44','#512316','#ba723a','#542222'),black,4);
        stroke([-12,-14,0,-21,11,-14,-1,-6,-12,-14],'#e3ae61',2);
        rect(-16,-6,32,9,H(-16,16,'#331925','#eac07c','#7a3b1d','#b7783a','#21121b'));
        stroke([-15,3,14,3],black,2.7);
        jewel(0,15,8,'#ba2421');jewel(0,15,4,'#e74124')
      })
    },1,1,-.093)
  }
  function tome(lit){
    stamp(cut('binding',binding,18));
    if(lit){
      flash(1275,720,166,'#e47727',.32,.48);
      flash(1293,800,42,'#e3340f',.39);
      sparkle(1294,796,6)
    }
  }
  function handle(hot,drag){
    at(800,716,()=>{
      blot(0,21,318,98,.98);
      for(let j of [-1,1]){
        metalChain(126*j,26,126*j,75,15,1);
        oval(j*182,15,44,52,black,ochre,6);
        oval(j*182,15,32,42,null,'#533027',4);
        rect(j*182-9,-14,18,71,black)
      }
      at(0,drag,()=>{
        const contour='M-238 0 L-198 -21L-183 -26L-172 -49L-135 -49L-122 -56L-48 -56L-18 -68L0 -86L18 -68L48 -56L122 -56L135 -49L172 -49L183 -26L198 -21L238 0L189 23L172 45L141 46L119 53L39 53L0 72L-39 53L-119 53L-141 46L-172 45L-189 23Z';
        at(0,10,()=>path(contour,'#29171a',black,11));
        path(contour,V(-57,55,'#d19045','#623327','#321821','#a15b2e','#241219'),black,6);
        trace(contour,hot?'#ffe199':'#ae6b38',2.6);
        const panel=path('M-172 0L-138 -42H138L172 0L138 40H-138Z',
          V(-45,46,'#2a0711',hot?'#a62322':'#741221','#530c18','#260915'),'#180a10',8);
        c.save();c.clip(panel);
        for(let i=0;i<83;i++){
          const x=noise(i+13)*370-188,y=noise(3*i)*93-47;
          stroke([x,y,x-18,y+12],i%2?'#1a040e5c':'#ff755334',1.3)
        }
        flash(0,5,202,'#b7181a',hot?.49:.19,.3);c.restore();
        stroke([-165,0,-135,-38,135,-38,165,0,135,36,-135,36,-165,0],hot?'#ffe9a4':'#c27f3f',2.6);
        for(let f of [-1,1])at(0,0,()=>{
          shape([147,0,171,-38,180,-21,210,0,181,23,170,37],'#331c1b',black,3);
          stroke([146,0,170,-37,181,-18,219,0,184,18],'#dc9045',3.5);
          jewel(175,0,12,hot?'#fa3926':'#b32a22');
          stroke([31,-47,104,-47,136,-58,166,-55,205,-68,177,-41,219,-44,191,-21],ochre,3);
          for(let i=0;i<7;i++)oval(53+11*i,-46,2,2,wheat)
        },f,1);
        jewel(0,-62,17,'#54201d');jewel(0,-61,11,hot?'#ff4c1e':'#a31922');
        jewel(0,55,11,'#803224');jewel(0,55,6,'#e8a343');
        if(hot)flash(0,-62,93,'#f30c06',.53)
      })
    })
  }
  function pulse(t){
    const q=t%1.32;
    return exp(-(((q-.21)*12)**2))+.56*exp(-(((q-.44)*17)**2))
  }
  function paint(t,focus='',p=0,ring=false,swing=0,pull=0){
    const b=pulse(t),lift=ease((p-.04)/.48)*18,pressed=Math.max(ease(p*5),pull)*43;
    const hot=focus==='enter'||focus==='seal'||p>0;
    stamp(cut('nave',nave,11));
    reflections(t,b,p);
    light(800,190,477,'#ba2314',.14+b*.09);
    stamp(cut('nimbus',nimbus,7));
    if(hot)flash(800,192,271,'#ed5a14',.36);
    light(800,191,179,'#f92014',.38+.17*b);
    for(let f of [-1,1]){
      metalChain(800+186*f,-14,800+103*f,150-lift,21,1.1);
      metalChain(800+118*f,-10,800+52*f,106-lift,14,.68)
    }
    Reliquary.draw(t,b,lift);
    flash(796,185,125,'#e51a19',.16+b*.19);
    for(let i=0;i<107;i++){
      const q=(noise(i+99)+t*(.026+.051*noise(i+13)))%1,x=65+noise(7*i)*1480+19*sin(t+i),y=742-q*722;
      const r=1+noise(i)*2.2;
      fade(.61*sin(PI*q),()=>rect(round(x),round(y),r,r*1.36,i%3?'#e38441':'#edc892'))
    }
    stamp(cut('desk',desk,15));
    blaze(t,ease(p*1.54));
    if(p>0){
      const f=ease((p-.17)*2.74);
      if(f>0){
        const y=mix(337-lift,654+pressed,f);
        stroke([800,337-lift,800,y],'#420617',15);
        stroke([798,337-lift,798,y],'#ed1a29',6);
        drop(800,y,13);flash(800,y,131,'#ec2517',.83)
      }
    }
    stamp(cut('title',Inscription.word,9));
    if(focus==='bell')flash(326,755,152,'#e88319',.32,.69);
    bell(swing,ring);tome(focus==='manual');
    handle(hot,pressed);
    if(p>.41)flash(800,665,405,'#ff2a1e',sin(PI*ease((p-.41)/.46))*.76,.58)
  }
  return {paint,cut,stamp,grad,V,H,rect,path,trace,hatch,dice,metalChain}
})();
