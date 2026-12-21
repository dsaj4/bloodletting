// Low tide. All marks live on the same 400 x 225 pixel grid.
const LowTide=(()=>{
  const voyage=new URLSearchParams(location.search).get("title")==="voyage";
  const W=400,H=225,sea=144,round=Math.round,{sin,abs,floor}=Math;
  function layer(){
    const a=document.createElement('canvas');a.width=W;a.height=H;
    return a.getContext('2d')
  }
  const land=layer(), water=layer(), frame=layer(), foreground=layer();
  let g=land,seed=4132;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const pick=a=>a[floor(rand()*a.length)];
  function px(c,x,y,w=1,h=1){
    g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))
  }
  function line(c,x,y,X,Y){
    const n=Math.max(1,Math.ceil(Math.max(abs(X-x),abs(Y-y))));
    for(let i=0;i<=n;i++)px(c,x+(X-x)*i/n,y+(Y-y)*i/n)
  }
  function shape(c,...a){
    const ys=a.filter((_,i)=>i%2);
    for(let y=Math.min(...ys);y<=Math.max(...ys);y++){
      const cross=[];
      for(let i=0;i<a.length;i+=2){
        const j=(i+2)%a.length;
        if((a[i+1]>y)!==(a[j+1]>y))cross.push(round(a[i]+(a[j]-a[i])*(y-a[i+1])/(a[j+1]-a[i+1])))
      }
      cross.sort((a,b)=>a-b);
      for(let i=0;i<cross.length;i+=2)px(c,cross[i],y,cross[i+1]-cross[i]+1)
    }
  }
  function disc(c,x,y,r,h=r){
    for(let j=-h;j<=h;j++){
      const d=round(r*Math.sqrt(1-(j/(h+.15))**2));px(c,x-d,y+j,2*d+1)
    }
  }
  const ink='#0c1121',deep='#151d31',stone='#24364a',slate='#415467',
    glow='#ffb766', ivory='#fff0c5',red='#d44743';
  function blend(a,b,u){
    const p=Math.max(0,Math.min(1,u));
    return a.map((v,i)=>round(v+(b[i]-v)*p))
  }
  function sky(){
    for(let y=0;y<sea;y++)for(let x=0;x<W;x++){
      const side=Math.min(1,Math.max(0,(x-94)/158+.055*sin(y*.08)));
      const height=y/sea, halo=voyage?Math.hypot(x-293,y-85):Math.hypot(x-301,y-50);
      let c=blend([14,19,39],[73,140,154],height**1.24);
      c=blend(c,[253,184,132],((height-.75)*4)**3);
      const haze=voyage?(88-halo)/46:(75-halo)/45;
      c=blend(c,[187,211,178],haze);
      if(!voyage)c=blend(c,[19,28,50],(x-307)/25*(1-Math.min(1,y/50)));
      c=blend([15,21,40],c,.11+.89*side);
      if(halo<(voyage?52:36))c=blend([255,241,198],[255,181,125],voyage?(y-43)/91:(y-21)/78);
      const threshold=(x%2?y%2?1:2:y%2?3:0)/4;
      px('rgb('+c.map(v=>8*floor(v/8+threshold*.6+rand()*.32)).join(',')+')',x,y)
    }
    for(let i=0;i<185;i++){
      const x=rand()*400,y=rand()*112;
      if(voyage?Math.hypot(x-293,y-85)>53:Math.hypot(x-301,y-50)>37){
        const c=pick(['#e1d9b6','#8bbabb','#536880','#465874']);
        if(x>209||y<46||y>88)px(c,x,y)
      }
    }
    // Long, frayed cloud edges.
    for(const [x,y,w,c] of [[232,64,32,'#456b8088'],[372,74,54,'#62929599'],[242,92,41,'#7eb1aeaa'],[210,107,40,'#8aadac55'],[348,111,45,'#ffcf9288'],[178,39,37,'#4a647e66'],[397,51,46,'#41678177']]){
      for(let i=0;i<48;i++){
        const dx=(rand()-.5)*w*1.7;
        px(c,x+dx-9,y+rand()*5-7*(1-abs(dx)/w)*rand(),rand()*w*.46,rand()*2+.4)
      }
    }
    for(let i=0;i<5;i++)disc('#efbc8638',pick([266,314]),66+rand()*32,rand()*5+1|0)
  }
  function ridge(points,c,rough){
    for(let i=2;i<points.length;i+=2){
      const a=points[i-2],b=points[i-1],x=points[i],y=points[i+1];
      for(let j=a;j<x;j++){
        const v=round(b+(y-b)*(j-a)/(x-a)+rough*(rand()-.5));
        px(c,j,v,1,sea-v)
      }
    }
  }
  function bridge(x,y,n,w,c){
    px(c,x,y,n*w,4);
    for(let i=0;i<n;i++){
      const a=x+i*w;
      px(c,a-2,y-3,5,sea-y+3);
      for(let j=0;j<w;j++){
        const z=Math.min(1,abs(j*2/w-1));
        px(c,a+j,y+3,1,round(w*.76*(1-Math.sqrt(1-z*z))));
        if(j%4===0)px(c,a+j,y-2,1,3)
      }
    }
    px(c,x,y-2,n*w)
  }
  function tower(x,y,w,spire,base,lit=true){
    const l=x-w,r=x+w;
    px(deep,l,y,w*2+1,base-y);
    px(stone,l,y,w-1,base-y);
    px(slate,l,y,1,base-y);
    px(ink,r-1,y,2,base-y);
    for(let i=0;i<w*3;i++)px('#10182d66',l+rand()*w,y+rand()*(base-y),rand()*3+1);
    shape(ink,l-2,y+1,l+1,y-5,x,y-spire,r-1,y-5,r+2,y+1);
    line(stone,l-1,y-1,x,y-spire);
    px(ink,x,y-spire-5,1,8);
    if(w>=5){
      px(ink,x-2,y-spire-2,5);px(ink,l-1,y+2,w*2+3,2);
      for(const k of [-1,1]){
        const u=x+k*(w-1);
        px(ink,u,y-6,1,9);px(ink,u-1,y-3,3,3)
      }
    }
    for(let j=y+6;j<base-4;j+=13){
      px(ink,l-1,j+8,2*w+3,2);
      for(let u=l+2;u<r-1;u+=4){
        px(ink,u-1,j+1,3,6);
        px(ink,u,j,1,2);
        if(lit&&rand()<.53){px('#ae5140',u,j+1,1,5);px(glow,u,j+2,1,3)}
      }
    }
  }
  function abbey(){
    ridge([0,118,144,108,186,121,214,101,226,114,246,109,270,129,300,92,350,119,370,96,400,112],'#476374',3);
    ridge([0,84,110,117,180,124,198,117,213,126,233,119,269,136,290,131,350,125,400,98],'#32485e',3);
    bridge(202,129,7,13,'#293d53');
    for(const x of [198,213,218,226,373,382,390]){
      const y=100+rand()*26;
      px('#293d53',x,round(y),4,sea-round(y));
      shape('#293d53',x-1,round(y),x+2,round(y)-12,x+4,round(y))
    }
    bridge(339,109,4,19,deep);
    if(!voyage){
      tower(372,127,3,13,144,false);
      tower(383,111,4,22,144,false);
      tower(230,127,3,13,144,false);
      return headland()
    }
    tower(320,84,6,27,124);
    tower(299,82,5,29,119);
    tower(311,65,7,34,119);
    // An open bell chamber against the moon.
    for(const x of [308,313]){
      px('#ffda97',x-1,72,3,8);px(ivory,x,71,1,8)
    }
    px(ink,303,80,17,2);
    tower(291,99,4,20,124);
    tower(334,96,4,19,121);
    shape(ink,288,118,291,107,310,88,328,108,331,123);
    shape(deep,291,120,310,93,326,110,328,122);
    line(slate,292,108,310,91);
    for(let j=-2;j<=2;j++){
      const y=102+abs(j)*3;
      px(ink,308+j*4,y,4,20);px('#a9483f',309+j*4,y+1,2,15);
      px(glow,309+j*4,y+2,1,10)
    }
    tower(297,107,3,15,127);tower(323,105,3,18,125);
    for(let j=0;j<15;j++){
      const x=pick([274,325])+rand()*23|0,y=111+rand()*18|0;
      px(deep,x,y,7,13);shape(ink,x-1,y,x+3,y-6,x+8,y);
      px(pick([stone,glow]),x+2,y+2,1,2)
    }
    ridge([246,144,265,137,276,123,291,124,303,116,316,118,339,125,352,138,367,144],deep,4);
    ridge([251,144,271,138,283,128,297,131,309,121,318,122,344,137,362,144],ink,5);
    for(let i=0;i<75;i++){
      const x=261+rand()*90,y=143-(1-abs(x-306)/48)*rand()*21;
      px(pick([stone,deep,'#354358']),x,y,rand()*4,1)
    }
    for(let i=0;i<11;i++)px(glow,279+rand()*50,120+rand()*9);
    ridge([368,144,379,121,384,115,390,93,400,81],deep,6);
    headland()
  }
  function headland(){
    // The unlit headland behind the menu.
    ridge([0,63,31,89,64,103,114,105,159,110,174,116,196,134,227,144],'#1b283e',3);
    ridge([0,83,22,103,63,119,107,126,148,126,189,144],'#121b30',3)
  }
  sky();abbey();
  // Cool shadows on the near shore keep the distant cliffs behind the type.
  for(let x=0;x<218;x++){
    g.globalAlpha=.66*(1-Math.min(1,Math.max(0,(x-128)/90)));
    px('#101629',x,0,1,sea)
  }
  g.globalAlpha=1;
  g=water;
  for(let y=sea;y<H;y++){
    const d=y-sea;
    for(let x=0;x<W;x++){
      const u=Math.max(0,1-abs(x-280)/144)*Math.max(0,1-d/74);
      const rgb=blend([13,19,36],[65,125,139],u+rand()*.032);
      px('rgb('+rgb.join(',')+')',x,y)
    }
    g.globalAlpha=.62*Math.max(0,1-d/64);
    g.drawImage(land.canvas,0,sea-d-1,W,1,round((rand()-.5)*(d*.57+2)),y,W,1);
    g.globalAlpha=1
  }
  const waves=[];
  for(let i=0;i<1550;i++){
    const d=rand()*76,x=rand()*400;
    const warm=abs(x-271)<(19+d*.5)*rand()&&d<58;
    waves.push([x,sea+d,rand()*(4+d*.15)+1,warm?pick(['#ffca91','#e99375','#ffe2a4']):
      pick(['#0e1528','#1b2e44','#598994','#16263d']),rand()*6.28,warm?1:x<168?.13:.57])
  }
  g=foreground;
  function bank(x,y,w){
    shape(ink,x-w,y+5,x-w+4,y-2,x-2,y-5,x+w,y,x+w+8,H,x-w-5,H);
    for(let j=0;j<w*2;j++){
      const u=x+(rand()-.5)*w*2,v=y+rand()*7;
      px(pick([stone,deep,slate]),u,v,1+rand()*5)
    }
    for(let j=0;j<w;j++){
      const u=x+(rand()-.5)*w*1.6,v=y+rand()*4,h=rand()*19;
      line(ink,u,v,u+3,v-h);line(ink,u+1,v-h*.4,u-3,v-h*.82);
      if(j%5===0)px(stone,u+3,v-h,1,3)
    }
  }
  // Basalt edges and sparse dune grass.
  for(const [x,y,w] of [[28,181,11],[55,186,5],[159,207,8],[183,203,4],[voyage?320:220,189,6],[voyage?349:371,183,9]]){
    shape(ink,x-w,y,x-w+4,y-4,x+2,y-5,x+w,y);
    line(stone,x-w+4,y-4,x+2,y-5);line(slate,x+2,y-5,x+w,y);
    px('#26394b',x-w-3,y+1,2*w+7);px('#364b5d',x-5,y+3,w)
  }
  bank(5,189,24);bank(36,207,24);bank(74,221,27);
  bank(voyage?391:395,voyage?183:186,voyage?27:19);bank(voyage?364:375,voyage?206:210,voyage?29:25);bank(314,220,32);
  // INSERT PULSE
  // INSERT STUDIES
  function boat(t,p){
    const x=243+round(23*ease(p)),y=181+round(sin(t*1.6))-round(8*ease(p));
    g.save();g.translate(x,y);
    for(let i=0;i<22;i++){
      px(i%3?'#10192c':'#719394',-33+i*2+3*sin(t+i),5+i%3,i%4+3)
    }
    for(let i=0;i<14;i++){
      px(i%2?'#e89757':'#fed489',13+sin(i*16+t*2)*4,6+i*2,2+3*sin(i*2+t))
    }
    shape(ink,-24,-5,-13,-2,15,-2,26,-7,21,1,14,5,-14,5);
    line('#95605a',-22,-4,-12,-1);px('#9a5c50',-11,-1,25);line('#dc8e5f',14,-1,24,-5);
    line('#794b44',-13,2,14,2);
    line(ink,-9,6,7,-8);line('#bc805b',-8,5,7,-8);
    px(ink,-13,6,6,2);
    // Hood, cloak and loose end blowing back over the stern.
    for(let i=0;i<20;i++)px(red,-5-i,-11+sin(i*.42+t*2)*(1+i/12)-i*.13,1,2);
    shape('#742b41',-13,-2,-6,-12,-2,-11,2,-2);
    shape(red,-11,-3,-6,-12,-3,-11,-1,-3);
    shape(red,-8,-10,-7,-15,-3,-19,1,-15,2,-11);
    px(ink,-3,-14,5,4);px('#ffcb7a',0,-13);
    line('#ff8656',-3,-18,1,-15);line('#ef6950',-5,-10,-1,-4);
    px(ink,14,-17,1,16);px(ink,14,-16,6);px(ink,18,-16,1,5);
    disc('#ffb74b26',18,-10,8);disc('#ffa73c55',18,-10,5);
    px('#cc6d40',16,-13,5,6);px('#ffb845',17,-12,3,4);px(ivory,18,-12,1,3);
    g.restore()
  }
  const stars=[[29,31],[130,26],[188,104],[219,39],[375,83],[53,102],[348,24]];
  function paint(ctx,t,focus,p){
    g=frame;
    if(!studies.paint(t,p,ctx))legacy(t,p);
    g.globalAlpha=1-ease((p-.12)/.63);
    wordmark(focus);
    g.globalAlpha=1;
    ctx.save();ctx.scale(4,4);ctx.drawImage(frame.canvas,0,0);ctx.restore()
  }
  function legacy(t,p){
    g.drawImage(land.canvas,0,0);g.drawImage(water.canvas,0,0);
    for(const [x,y,w,c,k,a] of waves){
      const f=sin(k+t*1.45+y*.2);
      g.globalAlpha=a*(.52+.48*f);px(c,x+f*3,y,w)
    }
    g.globalAlpha=1;
    for(const [x,y] of stars){
      g.globalAlpha=.65+.3*sin(x+t*2);px('#92bcc3',x-1,y,3);px('#92bcc3',x,y-2,1,5);px(ivory,x,y)
    }
    g.globalAlpha=1;
    if(voyage){
      for(let i=0;i<24;i++)px(i<16?red:'#aa3940',311-i,28+sin(i*.4+t*2)*1.5-i*.15,1,i<15?4:2);
      for(let i=0;i<7;i++){
        const x=234+i*6+round(4*sin(.27*t+i)),y=73-i*4+round(5*sin(i*2+t*.28));
        const wing=round(1.4+sin(t*2+i*5)*.8);
        line(deep,x-2,y-wing,x,y);line(deep,x,y,x+2,y-wing)
      }
      boat(t,p);
    }
    g.drawImage(foreground.canvas,0,0);
    if(!voyage)pulse(t,p);
  }
  // Cut the lettering one row at a time. The lower edge stays flat ivory.
  const letters={
    B:['7c','36','33','33','33','36','3c','36','33','33','33','36','7c'],
    L:['78','30','30','30','30','30','30','30','30','30','31','33','7f'],
    O:['1c','36','63','63','63','63','63','63','63','63','63','36','1c'],
    D:['78','3c','36','33','33','33','33','33','33','33','36','3c','78'],
    E:['7f','33','31','30','32','36','3e','36','32','30','31','33','7f'],
    T:['ff','99','99','18','18','18','18','18','18','18','18','18','3c'],
    I:['f','6','6','6','6','6','6','6','6','6','6','6','f'],
    N:['67','62','72','72','7a','5a','5e','4e','4e','46','46','46','42'],
    G:['1d','37','63','61','60','60','6f','63','63','63','63','37','1d']
  };
  function wordmark(focus){
    for(const offset of [2,0]){
      let x=19;
      for(const ch of 'BLOODLETTING'){
        const w=ch==='T'?8:ch==='I'?4:7;
        for(let j=0;j<13;j++){
          const row=parseInt(letters[ch][j],16);
          for(let i=0;i<w;i++)if(row&(1<<(w-i-1))){
            const big=ch==='B'||ch==='G',y=57+2*j+offset;
            px(offset?'#55334a':focus==='seal'?'#fff6ce':j<10?'#ffe7b6':'#f6d39f',
               x+i*2,big?y-4+floor(j*8/13):y,2,big?3:2)
          }
        }
        x+=2*w+2
      }
    }
    for(const s of [-1,1]){
      px('#8a6b61',s<0?54:146,96,25);
      px('#e6af76',116+s*38,95,2,3)
    }
    // A single red drop between two tide lines.
    shape('#cf4843',115,27,120,36,119,40,115,42,111,40,110,36);
    px('#ff9568',113,35,1,3);px('#ffcc8f',114,38);
    for(const s of [-1,1]){
      px('#c6936a',115+s*10-2,39,5);
      px('#826361',115+s*16-2,37,5);
      px('#725664',115+s*12,34)
    }
  }
  return {paint,select:studies.select}
})();
