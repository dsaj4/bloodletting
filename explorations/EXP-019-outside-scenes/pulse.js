  // The title is an emblem, independent of the combat clock.
  const brass='#ab7651',gold='#e9b977', gleam='#fff1ba', black='#101326',
        glass='#7ab1ba',ice='#c1e3d2',rose='#ff805a',wine='#79243d';
  function path(c,...v){
    for(let i=2;i<v.length;i+=2)line(c,v[i-2],v[i-1],v[i],v[i+1])
  }
  function mirror(draw){
    draw();g.save();g.scale(-1,1);g.translate(-1,0);draw();g.restore()
  }
  function chain(){
    for(let i=0;i<11;i++){
      const x=22+round(i*.42),y=49-i*5;
      path(black,x-1,y,x,y-6,x+2,y-6,x+1,y,x-1,y);
      line(brass,x,y-1,x+1,y-5);px(gold,x,y-4)
    }
    path(black,0,76,12,71,21,62,24,53,23,46);
    path(brass,0,75,12,70,20,62,23,52,22,47);
    path(gold,2,75,12,71,20,63,23,56);
    disc(black,22,47,3);disc(brass,22,47,2);px(gleam,21,46,2)
  }
  // Paint once, then pulse with nearest-neighbour sampling to keep the edges hard.
  const muscle=layer();
  function carveHeart(){
    const previous=g;
    g=muscle;
    g.translate(25,-22);
    const shade='#461d35',mid='#a32f43',light='#de4947';
    // Aortic arch and three branches, cut into large planes of colour.
    shape(shade,-16,50,-14,35,-7,28,2,27,12,32,15,45,9,45,7,37,0,34,-6,36,-6,47);
    path(light,-13,40,-12,34,-6,29,2,29,10,34,11,39);
    path(rose,-11,33,-5,29,2,29,7,32);
    shape(mid,-12,39,-11,34,-6,31,1,30,9,34,10,38,2,33,-6,34);
    for(const [x,y,d] of [[-8,26,-2],[-2,23,-1],[5,25,2]]){
      line(shade,x-d,y+5,x,y);line(mid,x-d+1,y+5,x+1,y);
      px(light,x-1,y,4,2);px(shade,x,y,2);px(rose,x+2,y)
    }
    shape(shade,-18,56,-21,35,-15,32,-12,46,4,37,16,38,21,46,19,56,12,65,2,73,-9,70,-17,62);
    shape(wine,-19,40,-15,37,-13,47,-8,41,1,38,10,38,18,44,19,52,10,65,2,71,-7,69,-16,60);
    shape(mid,-17,51,-8,42,4,39,13,41,18,47,9,53,1,52,-9,61,-15,59);
    shape(light,-10,47,-6,42,3,39,0,46,-6,50,-12,51);
    shape(light,4,49,9,42,16,44,18,48,11,49);
    shape(rose,7,46,11,43,15,44,16,46);
    shape('#c83b46',1,69,3,60,10,53,17,51,14,58,9,63);
    shape(shade,-15,57,-5,53,5,51,1,55,-6,59,-7,67);
    shape('#6c203b',-5,50,0,40,7,35,17,34,20,31,21,38,10,40,4,44,2,51);
    path(light,-1,46,4,39,9,36,18,35);
    path(rose,3,40,9,36,16,35);px(gleam,9,36,3);
    line(light,18,32,20,38);line(shade,20,32,22,38);
    px(rose,-19,35,4);px(mid,-18,36,2,6);
    path(shade,18,49,8,52,5,59,-1,65,-1,70);
    path('#f15b47',15,50,8,52,4,55,-6,57,-11,61);
    path(shade,8,53,11,56,10,61);path(light,7,54,6,59,2,63);
    px(rose,-7,44,3);px(rose,-5,43,2);px(gleam,12,44,2);
    g=previous
  }
  carveHeart();
  function heart(beat){
    const w=25+round(beat*1.4),h=27+round(beat*1.6);
    g.imageSmoothingEnabled=false;
    g.drawImage(muscle.canvas,0,0,51,55,-w,49-h,w*2+1,h*2+1);
    mirror(chain);
    shape(black,-5,74,5,74,0,82);
    px(gold,-3,75,7,2);px(brass,-2,77,5);px(rose,-1,78,3,2)
  }

  // Broad shoulders, oval lip and the flat sides of the starting bottle.
  function flask(){
    disc('#0c1222aa',0,195,67,5);
    for(let y=94;y<=193;y++){
      const r=y<104?30+round(Math.sqrt((y-94)/10)*23):
        y>182?42+round(Math.sqrt(121-(y-182)**2)):53;
      px('#0b1a31ea',-r,y,2*r+1)
    }
    mirror(()=>{
      path(ink,26,94,44,96,52,101,55,110,55,183,52,190,46,194,0,195);
      path(glass,27,95,45,97,51,101,54,109,54,182,51,189,45,193,0,194);
      path(ice,33,96,44,97,50,101,52,105);
      path(slate,0,191,42,190,49,186,51,180,51,108,47,102,27,98);
      px('#29465a',48,108,2,72);px('#22394f',45,106,2,74);
      px('#334962',37,101,7);px('#47607a',42,102,4);
      px('#243850',5,100,23);px('#1d3147',21,101,12)
    });
    // A faint flooded skyline shows through the smoky blue glass.
    for(let i=-4;i<=4;i++){
      const x=i*10,y=151+round(10*sin(i*17));
      px('#20364a',x-5,y,10,28);
      shape('#20364a',x-5,y,x,y-13,x+4,y);
      px('#334459',x,y-17,1,10);
      px('#906052',x-2,y+2);px('#906052',x+1,y+2)
    }
    disc(black,0,94,32,6);disc(brass,0,92,31,5);
    disc('#4c4150',0,92,30,4);disc(ink,0,91,28,4);
    mirror(()=>{
      path(gold,0,97,15,96,26,95,30,93,30,91,23,89,9,88);
      path(gleam,15,88,24,89,29,91);
      px(black,21,95,3,4);px(brass,21,95,2,4);px(gold,21,96);
      px(slate,32,97,5);px(ice,31,96,5)
    })
  }
  function tide(t,p){
    const swell=round(6*ease(p));
    for(let x=-49;x<=49;x++){
      const y=round(162+1.4*sin(.15*x+t*2)+sin(x*.34-t*3))-swell;
      const b=189-round(Math.max(abs(x)-39,0)**2*.065);
      px('#511c37',x,y,1,b-y);
      px('#822438',x,y,1,10+sin(x*.25-t)*2);
      px('#b33443',x,y,1,4);
      px('#ef6049',x,y,1,1);
      if(sin(x*.47+t)>.4)px('#ffac69',x,y);
      if(sin(x*.25-t*2)>.08)px('#d94742',x,y+3);
      if(sin(x*.5+t*3)>.56)px('#c33942',x,y+7)
    }
    for(let i=0;i<20;i++){
      const q=(i*.618+t*.22)%1;
      px(i%2?'#af3543':'#eb5745',round(42*sin(41*i)+sin(q*6)),186-q*19-swell)
    }
  }
  function lantern(t,b){
    disc('#f4794520',0,120,20,19);disc('#ff984825',0,120,13,15);
    px(black,-10,111,21,20);
    px('#93403d',-7,112,15,16);px('#e2613d',-5,113,11,13);
    px('#ffb852',-3,114,7,12);px(gleam,-1,115-b*2,3,10+b*2);
    shape(gold,-11,112,-3,106,3,106,11,112);
    px(ink,-10,112,21,2);px(gold,-10,112,21);
    px(ink,-3,104,7,3);px(gold,-2,105,5,2);px(gleam,-2,105,3);
    px('#bf6732',-9,111,19);
    line(gleam,-6,110,-3,108);px(gleam,-3,107,5);
    px(brass,-11,128,23,3);px(gold,-10,128,19);px(black,-10,131,21);
    mirror(()=>{
      px(brass,8,114,2,13);px(gold,8,114,1,7);
      px(black,6,114,1,13);px(gleam,6,112,3);
      line(brass,2,107,6,111);
      px('#f7954c',10,118,2,3)
    });
    g.globalAlpha=.15+b*.45;disc('#ffdb71',0,120,5,6);g.globalAlpha=1
  }
  function stream(t,p){
    // Filled channels stay continuous between the small travelling highlights.
    for(let y=79;y<106;y++){
      const w=sin(t*5-y*.23)>.57?2:1;
      px(wine,-w,y,2*w+1);px(red,0,y,w);px(rose,0,y)
    }
    for(let side of [-1,1]){
      for(let y=0;y<46;y++){
        const x=side*round(11+12*(1-Math.exp(-y*.1))+sin(t*2-y*.16));
        const wave=sin(y*.29-t*6+side);
        px(wine,x-1,119+y,wave>0?4:3);px(red,x,119+y,2);
        px(wave>.42?'#ffae6f':'#ee5743',x,119+y)
      }
      for(let i=0;i<5;i++){
        const q=(t*1.2+i*.2)%1;
        px(rose,side*(22+(i%2?-1:1)*q*8),161-6*ease(p)-sin(Math.PI*q)*(3+i))
      }
    }
  }
  function pulse(t,p){
    g.save();g.translate(301,0);
    const b=Math.pow(.5+.5*sin(t*4),7);
    flask();heart(b);
    stream(t,p);tide(t,p);
    lantern(t,Math.pow(.5+.5*sin(t*4-1.6),4));
    for(let i=0;i<17;i++){
      const q=sin(i*12+t*2);
      px(i%3?'#a13142':'#e65049',sin(i*23)*19+q*2,167+i-round(6*ease(p)),2+q*2)
    }
    mirror(()=>{
      // Refraction on the thick glass and worn corner fittings.
      px('#a1ced457',46,110,2,68);px('#75bec282',51,111,1,61);
      px('#a1ced433',41,108,2,14);px('#a1ced433',41,125,2,4);
      shape('#afdadb1c',37,104,43,107,43,140,37,146);
      shape('#95ded534',47,132,50,129,50,147,47,151);
      px('#ecb8a555',46,162,2,17);px('#e5837055',41,168,1,14);
      px(ice,53,113,1,16);px(ice,53,132,1,3);
      path(glass,12,190,40,189,48,186,50,182);
      path(gold,56,173,56,184,53,190,46,195,35,195);
      path(black,57,173,57,185,54,191,46,196,35,196);
      shape('#463743',49,175,55,171,55,185,47,192,36,193,43,189,49,183);
      path(brass,37,193,47,192,55,185,55,174);
      px(gold,51,179,2,3);px(gleam,51,179);
      for(let j=0;j<7;j++){
        const x=round(12*sin(j*63+t*.4))+70,y=(j*32-t*6+240)%175+18;
        g.globalAlpha=.45+.4*sin(j+t*2);px(gleam,x,y,1,j%2+1)
      }
      g.globalAlpha=1
    });
    for(let i=0;i<29;i++){
      const k=sin(t*1.8+i*2);
      px(i%3?'#4d273d':'#8e4147',sin(i*4)*32+4*k,198+i*.88,7+4*k)
    }
    g.restore()
  }
