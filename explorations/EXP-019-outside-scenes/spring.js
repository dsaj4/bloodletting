  // Cut glass, a gold rim and a small enamel cross above the fountain.
  const glass=document.createElement('canvas');
  glass.width=64;glass.height=80;
  const pen=glass.getContext('2d');
  function springFlask(x,y,t,rise,hot){
    const scale=2+rise*.2;
    pen.clearRect(0,0,64,80);
    const ink='#180f20',bronze='#794535',gold='#d6924d',sun='#ffe6a4';
    const box=(color,u,v,w=1,h=1)=>{
      pen.fillStyle=color;pen.fillRect(u+32,v+44,w,h)
    };
    const band=(v,r,h)=>{
      box(ink,-r-1,v-1,r*2+2,h+2);
      box(bronze,-r,v,r*2,h);
      box(gold,-r+2,v,r*2-5,h-1);
      box(sun,-r+4,v,5,h-1);
      box('#fff6d9',2,v,r-6)
    };
    // Symmetric shoulders taper into a faceted base.
    const level=-7-Math.round(rise*12);
    for(let v=-38;v<=34;v++){
      const r=v<-24?10:v<-11?10+Math.floor((v+24)*1.42):
        v<18?29-Math.floor(Math.abs(v-3)/7):27-Math.ceil((v-17)**2/19);
      box(ink,-r-2,v,2*r+4);
      box('#805b59',-r,v,2*r);
      box('#adc8c4',-r,v,r+2);
      box('#343348',1-r,v,2*r-3);
      box('#524357',4-r,v,r-4);
      box('#231b32',r-7,v,5);
      if(v<-9&&v>=-24){
        const d=-v-9;
        box('#687285',-r+6,v,3);
        box('#a38a84',r-5,v,2);
        box('#302135',-6-d,v,4);
        box('#997273',r-10,v,1)
      }
      if(v>=level){
        const w=r-3;
        box('#671027',-w,v,2*w);
        box('#a71232',2-w,v,Math.floor(w*1.57));
        box('#df1936',5-w,v,Math.max(0,w+5-Math.floor((v-level)*.4)));
        if(v<level+6)box('#ff4550',5-w,v,2*w-10);
        if(v===level)box('#ffb078',2-w,v,2*w-4);
        if(v>10)box('#80112a',2-w,v,Math.min(2*w-4,(v-10)*2));
        if(v>17)box('#400f25',2-w,v,2*w-4);
        if(v>19&&v<26)box('#80102a',5-w,v,w);
        if(v>level+1&&v<16)box('#ff6261',w-3,v,1);
        if(v>level&&v<15)box('#ff6561',4-w,v,2);
        if(v>24&&v<31)box('#b52539',6-w,v,w-3)
      }
      if(v>=-19&&v<9){
        box('#ffe6c0',2-r,v,2);
        if(v<-6)box('#ffffff',5-r,v,2);
        box('#ffb478',r-2,v)
      }
      if(v>11&&v<32){
        box(gold,-r,v,2);
        box(bronze,r-2,v,2)
      }
    }
    band(-42,15,5);box(ink,-11,-43,22,3);box('#faad65',-9,-44,18);
    box('#fff4cf',-8,-36,2,8);box('#99a1ae',5,-36,2,7);
    band(-28,12,4);band(32,14,3);
    for(let f of [-1,1]){
      for(let i=0;i<13;i++){
        const u=f*(26-i),v=16+i;
        box(ink,u-2,v,5,4);box(bronze,u-1,v,3,3);
        box(gold,u,v,2,2);box(sun,u,v)
      }
    }
    for(const [color,w,l] of [[ink,6,13],[bronze,5,12],[gold,4,11],[hot?'#fffce1':sun,3,10]]){
      box(color,-w,6-l,2*w,2*l);box(color,-l,6-w,2*l,2*w)
    }
    box('#fffbea',-3,-4,2,7);box('#fffbea',-10,3,8,2);
    box('#b17546',-2,21,4,8);box(sun,-1,23,2,4);
    box(gold,-4,24,8,2);box(sun,-1,24,2,2);
    box('#ff9575',16,10,2,3);box('#ffcb94',13,14);
    const glint=Math.round(3*Math.sin(t*1.6));
    box('#fff8e1',-24,glint,2,4)
    c.drawImage(glass,x-32*scale,y-44*scale,64*scale,80*scale)
  }
