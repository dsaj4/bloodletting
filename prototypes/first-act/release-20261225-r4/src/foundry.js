// Surface paint only. Keeper still supplies the original moving outlines,
// including their occlusion, and its own clock drives the fire and lettering.
const Foundry=(()=>{
  if(new URLSearchParams(location.search).get('workshop')==='plain')return null;
  const cache=new Map(),soot='#0b0710';
  const rand=i=>noise(i*71+971);
  let g;
  function gradient(a,colors){
    const v=a.length===4?g.createLinearGradient(...a):g.createRadialGradient(...a);
    colors.forEach((color,i)=>v.addColorStop(i/(colors.length-1),color));
    return v
  }
  function line(pts,col,width=2){
    g.beginPath();for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
    g.lineWidth=width;g.strokeStyle=col;g.stroke()
  }
  function path(d,col,edge,width=2){
    const p=new Path2D(d);
    if(col){g.fillStyle=col;g.fill(p)}
    if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke(p)}
    return p
  }
  function oval(x,y,w,h,fill,edge,width=2){
    g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI);
    if(fill){g.fillStyle=fill;g.fill()}
    if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke()}
  }
  function dot(x,y,col,w=2,h=2){
    g.fillStyle=col;g.fillRect(2*round(x/2),2*round(y/2),w,h)
  }
  function sides(draw){
    for(const s of [-1,1]){g.save();g.scale(s,1);draw(s);g.restore()}
  }
  // Half-size pigment plates, like the sanctuary. Texture follows each piece
  // in local coordinates. Only the live limbs need repainting every frame.
  function plate(ctx,key,x,y,w,h,draw,grain=1){
    if(!cache.has(key)){
      const tile=document.createElement('canvas');
      tile.width=w/2;tile.height=h/2;
      g=tile.getContext('2d');g.scale(.5,.5);g.translate(-x,-y);
      draw();
      const im=g.getImageData(0,0,w/2,h/2),a=im.data;
      for(let i=0;i<a.length;i+=4){
        if(!a[i+3])continue;
        const value=(rand(i+471)-.47)*Math.min(26,(a[i]+a[i+1])*.27)*grain;
        for(let j=0;j<3;j++)a[i+j]=round((a[i+j]+value)/3)*3
      }
      g.putImageData(im,0,0);cache.set(key,tile)
    }
    ctx.drawImage(cache.get(key),x,y,w,h)
  }
  // Each ridge has its own lit edge, chips, dark facing and branching lines.
  // Both bezier boundaries end on the same tip so striations never float.
  function ridge(root,a,b,colors,edge,seed,thin=false){
    function uv(t,s){
      const q=1-t,h=3*q*q*t,k=3*q*t*t;
      return root.map((v,i)=>q*q*q*v+h*mix(a[i],b[i],s)+k*mix(a[i+2],b[i+2],s)+t*t*t*a[i+4])
    }
    function arc(u,start,end,n=16){
      const v=[];
      for(let j=0;j<=n;j++)v.push(...uv(mix(start,end,j/n),u));
      return v
    }
    const p=new Path2D();
    p.moveTo(...root);p.bezierCurveTo(...a);p.bezierCurveTo(b[2],b[3],b[0],b[1],...root);
    g.fillStyle=gradient([...root,...a.slice(4)],colors);g.fill(p);
    g.strokeStyle=soot;g.lineWidth=3.6;g.stroke(p);
    g.save();g.clip(p);
    for(let j=0;j<8;j++){
      const y=j/8;
      line(arc(y,0,1),['#ffbf7539','#e9965624','#14071130','#0e08123b','#1808175b','#09071289','#0f061276','#ffaf6525'][j],thin?3:5)
    }
    for(let j=0;j<(thin?30:89);j++){
      const i=seed*555+j*13,t=.03+.9*rand(i),s=rand(i+1);
      const [x,y]=uv(t,s);
      dot(x,y,j%3?'#19081591':'#ffbd7d4f',2+2*rand(i+8),2);
      if(!(j%4)){
        line([x,y,...uv(t+.038,s-.06),...uv(t+.091,s-.04)],j%8?'#fbb78548':'#100814ac',1.6)
      }
    }
    for(let j=0;j<(thin?5:12);j++){
      const t=.09+.071*j+.035*rand(seed+j);
      line([...uv(t,.02),...uv(t+.02,.12),...uv(t+.017,.23),...uv(t+.052,.31)],'#1b09168a',1.9);
      line([...uv(t+.007,.02),...uv(t+.028,.11),...uv(t+.026,.2)],'#ffd09151',1.4)
    }
    g.restore();
    line(arc(.98,.21,.99),'#0e0811',3);
    line(arc(.035,.05,.998),edge,thin?1.9:2.7);
    for(let i=0;i<7;i++){
      const t=.12+i*.117+rand(i+seed)*.056;
      line(arc(.05,t,t+.017+rand(seed-i)*.039,4),i%3?'#ffce937d':'#43152399',2.2)
    }
  }
  const metal=['#221526','#504052','#261523','#5d2630','#ad4027'];
  const ember=['#160d1d','#351323','#64202a','#ad3725','#fc8037'];
  const coal=['#13101b','#342534','#38202b','#481828','#8a3427'];
  function shell(){
    const ground=gradient([-59,107,3,-5,220,194],
      ['#54435a','#352837','#201628','#100b14','#1e0b14','#591920']);
    g.fillStyle=ground;g.fillRect(-165,30,330,360);
    const under=gradient([0,370,1,0,352,139],['#86221b','#460f18','#210915','#13071300']);
    oval(0,332,164,128,under);
    // Overlapping plates broaden from the skewed crown. Deep unlit recesses
    // between the upper ridges leave space for the original forging script.
    sides(s=>{
      const lean=s*14;
      for(let i=0;i<7;i++){
        const y=90+i*25+4*s;
        ridge([67,y-16],[127,y-14,153,y+10,142-i*2,190+i*23],
          [128,y+26,115,y+12],i<4?coal:ember,i<4?'#7d4643':'#cb5733',96+s*i,true)
      }
      for(let i=0;i<5;i++){
        const y=57+i*42+6*s,x=12-lean*(1-i/5);
        const tip=[123,139,135,120,87][i];
        const bottom=[184,230,260,292,312][i]+4*s;
        ridge([x,y],[69-lean,y-4,135,y+37,tip,bottom],
          [48-lean,y+53,94,y+34],i<2?metal:coal,
          i===0?'#95717a':i>2?'#a64c33':'#754348',49+s*i)
      }
      // Curled lower lip of the mantle just above the coals.
      for(let i=0;i<4;i++){
        const x=131-20*i,y=216+29*i;
        ridge([x,y],[x-5,271+19*i,85-15*i,334+12*i,9+i*10,365-i*5],
          [x-17,275+12*i,37,314+i*7],ember,'#ee773d',88+s*i,true)
      }
      ridge([s*-19,87],[135,95,119,248,40,311],
        [23,188,65,243],metal,'#9c5950',101+s);
      ridge([s*-22,78],[72,133,60,238,14,314],
        [13,159,-3,245],coal,'#a05642',111+s);
    });
    // A raised, weathered keel. The grooves taper into a dark, closed seam
    // at the same height as Maw.pose. There is no second mouth animation.
    ridge([-43,50],[9,64,56,194,0,310],[-79,110,-21,237],
      ['#725562','#524352','#302132','#1a1120','#60202a'],'#936659',148);
    ridge([-44,48],[-2,101,26,213,0,302],[-40,129,-15,235],
      ['#8d7580','#5d4a56','#382837','#211421','#76301f'],'#aa7761',149);
    for(let j=0;j<10;j++){
      const y=102+20*j,x=-33*(1-j/9)**2;
      line([x-8,y-5,x,y+6,x+7,y-5],'#190d1bc4',2.8);
      line([x-6,y-3,x,y+3,x+5,y-4],'#d382565b',1.6)
    }
    sides(s=>{
      ridge([110,255],[105,295,68,320,0,319],
        [68,263,37,300],coal,'#b74b32',36+s,true);
      for(let i=0;i<3;i++){
        const dx=i*16;
        ridge([110-dx,287+i*9],[85-dx,329+i*5,55-dx,363,0,366-i*6],
          [74-dx,311+i*6,23,322+i*8],['#160915','#3c1120','#7c271c','#c05329'],'#ba4325',77+s*i,true)
      }
      ridge([94,299],[68,340,34,344,0,331],
        [54,318,26,322],['#210917','#380d13','#671d18'],'#ac4226',26+s,true);
      path('M0 319 Q60 320 86 304 Q61 326 0 325Z','#0a060e');
      line([0,325,23,324,54,319,71,313],'#832f25',1.8)
    });
    // Sooty pits between the plates and the glints at the edge of worn enamel.
    for(let i=0;i<370;i++){
      const x=rand(i+562)*286-143,y=rand(i+921)*283+64;
      dot(x,y,i%4?'#0b061465':'#ffb17159',i%2?3:2);
      if(!(i%8))dot(x,y+2,'#150611a7')
    }
    // Reflected furnace light picks out the stepped scutes from below.
    sides(()=>{
      const glint=gradient([0,147,0,328],['#414258','#876375','#db7941','#ffbb5c']);
      path('M14 305 C69 245 30 159 7 115 C83 181 59 266 14 305Z',
        gradient([0,141,46,257],['#403443','#78636a','#492332','#180e1c']),soot,3);
      path('M14 305 C54 244 46 195 15 135',null,glint,2.3);
      path('M22 285 Q50 238 38 196',null,'#efb57591',1.8);
      path('M23 298 C75 251 82 219 91 190 C93 220 76 267 23 298Z',
        gradient([84,200,43,291],['#120b15','#4d1b25','#de5626']),'#180913',2.6);
      path('M32 291 Q74 261 84 224',null,'#ffc87396',2.1);
      for(let j=0;j<15;j++){
        const x=36+sin(j*.22)*19,y=166+j*7.6;
        line([x-6,y,x-1,y+3,x+2,y+9],j%3?'#0e0812a0':'#ffc8908c',1.6)
      }
      for(let j=0;j<8;j++){
        const x=9+j*10,y=329-j*j*.38;
        line([x-2,y-3,x,y+3,x+3,y+4],j%2?'#d36a33':'#7c3028',1.8)
      }
      line([1,319,21,318,38,316,60,311],'#0b040f',3.6);
      line([3,324,16,323,22,322],'#ff923e',1.9)
    });
    // Heat catches the flaking edges but the base of each fold stays cold.
    sides(s=>{
      const tint=gradient([0,153,0,325],['#b7b0cb','#db9876','#ff7540','#ffd38a']);
      const light=gradient([31,262,1,33,265,63],['#fb522337','#a33c2610','#7e282000']);
      oval(32,261,65,70,light);
      path('M14 135 Q62 186 30 280 M27 296 Q62 271 77 246',null,tint,1.8);
      path('M11 296 Q25 264 24 240 M33 203 Q32 181 25 175',null,'#ded2bd95',1.6);
      path('M49 289 Q90 269 105 239',null,'#f67b3b',2.4);
      path('M73 317 Q55 340 3 348 M69 306 Q37 317 27 316',null,'#ed6229',2.4);
      for(let j=0;j<29;j++){
        const y=163+rand(j*s+11)*119,x=27+24*sin((y-163)*.027)+rand(j*s+542)*14;
        dot(x,y,j%4?'#260b1896':'#ffe8ae9e',j%3?2:3,3);
        if(!(j%6))line([x-6,y-4,x-1,y-2,x,y+2],tint,1.45)
      }
    });
    const haze=gradient([-21,84,12,-21,84,144],['#969cce48','#68689117','#674e6c00']);
    oval(-21,84,156,161,haze)
  }
  function fin(){
    g.fillStyle=gradient([115,84,165,300],['#210f1d','#341324','#76212a','#341323','#95251b']);
    g.fillRect(55,61,139,294);
    for(let i=0;i<7;i++){
      const x=164-i%3*3,y=70+i*29;
      ridge([80,191+i*22],[133,210+i*17,x-3,y+64,x,y],
        [103,181+i*23,x-3,y+33],i<4?coal:ember,'#c55833',270+i,true)
    }
    g.globalCompositeOperation='destination-in';
    g.fillStyle=gradient([76,0,130,0],['#0000','#0006','#000f']);
    g.fillRect(58,60,126,300)
  }
  function coat(ctx,key){
    ctx.save();ctx.clip();
    if(key==='fin')plate(ctx,key,58,60,126,300,fin);
    else plate(ctx,key,-170,38,340,342,shell);
    ctx.restore()
  }
  function crown(ctx,draw){
    plate(ctx,'crown',-220,0,440,388,()=>{
      const body=g;
      draw(body);
      // Tint the cached paint, keeping the solid silhouette that hides the
      // roots of the arms. Fire catches the chin and the tips of the fins.
      body.globalCompositeOperation='source-atop';
      body.scale(1,1.63);
      const shadow=body.createRadialGradient(0,9,0,0,9,228);
      shadow.addColorStop(0,'#08050cfe');
      shadow.addColorStop(.61,'#08050cf8');
      shadow.addColorStop(.81,'#08050cef');
      shadow.addColorStop(.92,'#0a050bcf');
      shadow.addColorStop(1,'#14060781');
      body.fillStyle=shadow;body.fillRect(-220,0,440,240)
    },0)
  }
  // Work in each arm's moving cross section. The same material points stay
  // on the same joints as the existing spline turns and recoils.
  function limb(ctx,pts,seed){
    g=ctx;
    const end=pts.length-1;
    const rib=pts.map(([x,y,w],i)=>{
      const a=pts[i-1]||pts[i],b=pts[i+1]||pts[i];
      const dx=b[0]-a[0],dy=b[1]-a[1],k=w/(Math.hypot(dx,dy)||1);
      return [x,y,-dy*k,dx*k]
    });
    function point(i,u){
      const [x,y,dx,dy]=rib[i];return [x+u*dx,y+u*dy]
    }
    const low=pts[0][2]<22;
    const dark=gradient([0,140,0,536],['#281325','#1f1322','#170a15','#310d17','#852518']);
    const lit=gradient([0,120,0,536],['#5b3043','#452336','#56212a','#b13720','#fa7830']);
    const gloss=gradient([0,135,0,503],['#27111b','#34121d','#791912','#dd4113','#ff993c']);
    const band=(a,b,col)=>{
      g.beginPath();
      for(let i=0;i<=end;i++)g.lineTo(...point(i,a+.046*sin(.54*i+seed)));
      for(let i=end;i>=0;i--)g.lineTo(...point(i,b+.062*sin(.56*i+seed)));
      g.fillStyle=col;g.fill()
    };
    g.save();g.clip();
    // The moving feelers only catch the thinnest edge of furnace light.
    g.globalAlpha*=low?.09:.16;
    band(-.9,.94,dark);
    band(-.86,-.59,'#54314399');
    band(-.58,-.08,'#0c0812a1');
    band(.22,.86,lit);
    band(.46,.69,'#430c1b8c');
    band(.86,.98,gradient([0,272,0,508],['#61161900','#bb300e88','#ff8f2f','#ffce73']));
    // Batch the small incisions and glints in each material to avoid hundreds
    // of separate strokes against the same moving clip.
    const slash=new Path2D(),cut=new Path2D(),ridge=new Path2D(),spots=new Path2D();
    for(let i=3;i<end-2;i+=2){
      const w=pts[i][2],q=rand(i+seed*101),j=Math.min(i+3,end);
      if(w<3)continue;
      const edge=q>.78?ridge:cut;
      edge.moveTo(...point(i,-.84));edge.lineTo(...point(i+1,-.74));edge.lineTo(...point(j,-.91));
      if(w<7)continue;
      cut.moveTo(...point(i,.1));cut.lineTo(...point(i+1,.25));cut.lineTo(...point(j,.37));
      slash.moveTo(...point(i,.18));slash.lineTo(...point(i+1,.29));slash.lineTo(...point(j,.41));
      if(q>.67){
        ridge.moveTo(...point(i,.87));ridge.lineTo(...point(i+1,.84));
        ridge.moveTo(...point(i,-.66));ridge.lineTo(...point(i+1,-.62))
      }
      if(q>.42){
        slash.moveTo(...point(i,-.59));slash.lineTo(...point(i,-.11));slash.lineTo(...point(i+1,.13))
      }
      if(i%4===1&&w>11){
        const [x,y]=point(i,.68),a=pts[i-1],b=pts[i+1];
        const r=Math.min(w*.25,6.5,.38*Math.hypot(a[0]-b[0],a[1]-b[1]));
        const theta=Math.atan2(b[1]-a[1],b[0]-a[0]);
        spots.moveTo(x+r*1.32*cos(theta),y+r*1.32*sin(theta));
        spots.ellipse(x,y,r*1.32,r*.85,theta,0,2*PI);
        ridge.moveTo(x-.8*r*cos(theta)-.52*r*sin(theta),y-.8*r*sin(theta)+.52*r*cos(theta));
        ridge.lineTo(x+.53*r*cos(theta)-.65*r*sin(theta),y+.53*r*sin(theta)+.65*r*cos(theta))
      }
    }
    g.strokeStyle='#190912bc';g.lineWidth=2.5;g.stroke(cut);
    g.strokeStyle=gloss;g.lineWidth=1.65;g.stroke(slash);
    g.fillStyle='#190611';g.fill(spots);g.strokeStyle='#8a3328';g.stroke(spots);
    g.strokeStyle=gradient([0,190,0,427],['#361322','#7e2519','#ff994e']);g.lineWidth=2;g.stroke(ridge);
    g.restore()
  }
  function grip(ctx,pts,point,front){
    g=ctx;g.save();g.globalAlpha*=.24;
    const end=pts.length-1;
    // The existing grip motion supplies the contour for both sides of the coil.
    // Taper the new material at the same root as the original brush.
    function band(a,b,col){
      g.beginPath();
      const base=front?0:3;
      for(let i=base;i<=end;i++)g.lineTo(...point(i,a));
      for(let i=end;i>=base;i--)g.lineTo(...point(i,mix(a,b,front?1:ease((i-3)/6))));
      g.fillStyle=col;g.fill()
    }
    band(.15,.64,'#0a051670');band(.60,.83,'#a768624d');band(.87,.95,'#f5ad784d');
    const pale=new Path2D(),dark=new Path2D();
    for(let i=front?0:6;i<end;i++){
      const j=i+1,width=pts[i][2];
      if(width<2)continue;
      const edge=rand(i*77+1)>.51?pale:dark,u=.83+.07*sin(i*.6);
      edge.moveTo(...point(i,u));edge.lineTo(...point(j,u-.02));
      if(i%3===0&&width>6){
        const m=Math.min(i+2,end);
        dark.moveTo(...point(i,.17));dark.lineTo(...point(j,.3));dark.lineTo(...point(m,.47));
        pale.moveTo(...point(i,.65));pale.lineTo(...point(j,.74))
      }
    }
    g.strokeStyle='#2c0d1b';g.lineWidth=2.8;g.stroke(dark);
    g.strokeStyle=gradient([0,110,0,670],['#edb9af','#b4747a','#e34e2d','#ffc561']);g.lineWidth=1.95;g.stroke(pale);
    g.restore()
  }
  // Catch a narrow strip of light on the original crown and cheek spines.
  function root(ctx,p){
    const [x,y]=p[0],[u,v]=p.at(-1);
    g=ctx;
    return gradient([x,y,u,v],['#10081300','#180d1b55','#0a0611','#0b0710'])
  }
  function spine(ctx,p){
    g=ctx;
    const [x,y]=p[0],[u,v]=p.at(-1);
    const head=y<165;
    const dark=gradient([x,y,u,v],head?
      ['#23132300','#39283891','#53404c','#201321','#814238']:
      ['#26111b00','#471a24c7','#230d17','#b35332']);
    g.save();g.clip();
    g.fillStyle=dark;g.fillRect(x-44,v-22,156,y-v+53);
    for(let k=0;k<4;k++){
      const pts=[];
      for(let i=0;i<p.length;i++){
        const [a,b,w]=p[i];
        const f=i===0?.16:0;
        pts.push(mix(a,u,f)+w*[-.87,-.58,.12,.58][k],mix(b,v,f)-w*.34)
      }
      line(pts,['#180b18','#f7d5b488','#100c14a3','#ffa36b73'][k],k===2?4:1.8)
    }
    g.restore()
  }
  // Cast ribs and the existing rows of studs on the lip of the furnace.
  function grate(ctx){
    g=ctx;
    const alloy=gradient([0,0,302,0],['#54242a','#a84b2c','#e8823e','#753125','#441c20','#33121d','#762b1d']);
    sides(s=>{
      for(let j=0;j<3;j++){
        const x=263-j*54,y=539+j*17,h=176-j*38;
        g.save();g.translate(x,y);
        const plate=path('M-38 19 L19 -46 L18 '+(-h*.75)+' L-4 '+(-h)+
          ' L36 '+(-h*.66)+' L46 -46 L32 0 Z',
          gradient([10,-h,34,-24],['#9e422a','#391926','#1a0f1b','#5d2b27','#140d18']),soot,3);
        g.save();g.clip(plate);
        line([1,-h+10,29,-h*.67,29,-46,-18,15],'#200e19',6);
        line([5,-h+20,33,-h*.66,35,-46,5,2],'#ab543442',3);
        for(let i=0;i<26;i++){
          const a=18+rand(i*s)*24,b=-h*.7+rand(26-i)*(h*.7-35);
          line([a,b,a+2,b+3+rand(i)*11],i%4?'#0c08166f':'#f5a85363',2)
        }
        g.restore();
        line([-4,-h,18,-h*.75,19,-46,-34,17],'#a9472d',4);
        line([1,-h+9,18,-h*.75,19,-h*.6],'#ffbd62');
        line([18,-61,17,-48,4,-36],'#ff7331',2);
        path('M14 -47 L-15 -103 L31 -50 L27 -39Z','#2a1420','#0a0710',2);
        line([-13,-98,20,-45],'#cc6432',3);
        line([-8,-90,1,-71],'#ffae50');
        oval(26,-41,6,7,'#2c1a20',soot,3);
        line([21,-42,24,-47,28,-47],'#f29240',2);
        g.restore()
      }
      const band=path('M0 578 L134 560 L219 539 L300 501 L256 547 L128 591 L0 615Z',
        gradient([0,556,12,602],['#522127','#341621','#110b14','#402028','#160d15']),soot,3);
      g.save();g.clip(band);
      for(let i=0;i<214;i++){
        const x=rand(i*s)*302,y=572-x*x*.00083+41*rand(i*s+41);
        line([x,y,x+rand(i-82)*13,y-2],i%5?'#0b061073':'#da854253',1.7)
      }
      g.restore();
      line([0,577,136,558,221,538,298,502],alloy,6);
      line([27,572,63,567,105,562,114,560],'#ffad53',2.5);
      line([130,559,161,553,182,547],'#e07331',2.5);
      line([23,606,115,590,218,557,260,535],'#8f4632',3);
      line([0,611,125,593,229,557],'#09060e',4);
      for(let j=0;j<5;j++){
        const x=41+j*41,y=588-x*x*.0008;
        g.save();g.translate(x,y);g.rotate(-x*.0016);
        path('M-10 1 L-7 -6 L1 -9 L9 -4 L9 4 L2 9 L-8 6Z','#3e2426',soot,3);
        path('M-7 -3 L0 -7 L6 -3 L1 1Z','#c6743d');
        line([-7,-4,-1,-8,4,-7],'#f8b468',1.6);
        line([-3,4,5,0,6,-3],'#140c15',3);
        g.restore()
      }
      line([0,552,27,570,0,617],'#a04a30',3);
      line([0,554,19,568,8,582],'#ff9a41',2);
      line([0,561,9,578,0,596],'#ba3615',4);
      line([0,571,2,580,0,584],'#ffdb6e',3);
      // Worn surfaces on the original cowl. Dimmer than the flue below.
      line([0,66,52,27,98,22,179,47,221,82,232,144],'#632b2b',3.6);
      for(let j=0;j<5;j++){
        const x=9+42*j,y=38+abs(j-2)*13;
        line([x-7,y*.56,x,y+6,x+14,y*.35],'#754037',2.3);
        line([x-6,y*.76,x,y+4,x+6,y*.76],'#c66c3a',1.7)
      }
      for(let i=0;i<21;i++){
        const x=45+rand(17*i+s)*160,y=24+Math.max(0,x-107)*.39;
        line([x,y,x+5,y+2],i%3?'#180e19':'#b7512d',2)
      }
    })
  }
  // Hammered metal on the existing dishes. Leave the old highlight, jewel,
  // hanging chain, price and copper hooks on top of the surface.
  function dish(ctx,r,table){
    plate(ctx,'rim'+r,-128,-26,256,64,()=>{
      const z=table?1:.64;
      const burnish=gradient([-r,0,r,0],['#341721','#a45931','#4a2d27','#dfa05b',
        '#6d3924','#a15933','#432020','#bf8048','#271421']);
      const lip=table?17:12;
      g.save();g.scale(r/114,z);
      path('M-112 1 Q-97 14 -72 19 Q0 36 72 19 Q97 14 112 1 Q0 26 -112 1Z',burnish,soot,2.5);
      oval(0,-1,110,16,burnish,soot,2);
      oval(0,0,100,13,gradient([0,-15,0,14],['#6b3924','#28131d','#100914','#422121']),'#d3914d',1.9);
      oval(0,1,75,7.5,'#160f18','#844428',1.5);
      oval(0,2,56,5,null,'#693129',1.45);
      for(let j=0;j<140;j++){
        const u=j*2.4,k=rand(j*2+17),x=(79+k*27)*cos(u),y=(9+6*k)*sin(u);
        dot(x,y,j%3?'#1b0c1695':'#ffcc8363',1+3*k,1.6)
      }
      g.restore();
      for(let j=-11;j<=11;j++){
        const a=j*.12,x=sin(a)*r*.97,y=cos(a)*lip;
        line([x,y,x*.96,y+5],j%3?'#311623':'#100810',2.2);
        dot(x+2,y+1,j%3?'#d3844d':'#ffdfa5',2.5,2)
      }
      if(table){
        line([-79,23,-54,29,-27,31,2,32,46,30,73,25],'#ad623a',2.5);
        line([-67,26,-51,29,-45,29],'#ffdb88',1.8)
      }
    },.66)
  }
  // Match the old iron uprights and three plank seams. The shelf and its
  // reflection are static. All flicker comes from the original Kiln layers.
  function bench(ctx){
    plate(ctx,'room',0,0,1600,900,()=>{
      g.save();g.translate(686,0);
      sides(s=>{
        for(let n=0;n<3;n++){
          g.save();g.translate(315+180*n,0);
          const iron=gradient([0,0,40,0],['#753727','#30141c','#110a14','#2e161e','#0d0811']);
          const dim=n===0?.66:.39;
          for(let j=0;j<9;j++){
            g.globalAlpha=dim*(1-ease((j-5)/3.6));
            const y=176+49*j;
            g.fillStyle=iron;g.fillRect(1,y,38,47);
            line([2,y+4,3,y+41,11,y+45,27,y+43],'#51232b',2.6);
            line([5,y,8,y+2,30,y+1],'#814434',1.6);
            for(let i=0;i<11;i++){
              const a=3+32*rand(i+j*21+s),b=y+rand(s*i+j*17)*31;
              line([a,b,a-2,b+8],i%3?'#09061087':'#88332b76',1.5)
            }
            if(j%3===0)oval(12,y+16,4,5,'#230d12','#6f3020',1.8)
          }
          g.globalAlpha=dim;
          for(let j=0;j<4;j++){
            g.save();g.translate(10*j,0);
            path('M-116 -10 Q-9 13 2 176',null,['#7f372b','#27121b','#1e1019','#5a2c26'][j],j%2?7:3);
            g.restore()
          }
          g.restore()
        }
      });
      g.restore();
      const brass=gradient([0,0,1600,0],['#28141b','#442020','#8e3d21','#6a2b20','#180d15']);
      for(let j=0;j<3;j++){
        const top=632+j*47.5;
        line([0,top,1600,top],soot,5);
        line([0,top+3,1600,top+3],brass,1.65);
        for(let i=0;i<540;i++){
          const k=421*j+i*11,x=1600*rand(k),y=top+6+rand(k+1)*36;
          const length=12+rand(k+5)*123;
          line([x,y,x+length*.63,y+rand(k+6)*3-2,x+length,y],
            ['#06060ca9','#9a393025','#4119207d','#a5623b26','#0a050d9d'][i%5],1+rand(k+11)*1.7)
        }
        for(let i=0;i<215;i++){
          const k=i*8+j*76,x=720+((rand(k+14)-.5)*2)**3*423;
          const y=top+4+40*rand(k+6),w=3+46*rand(k+7);
          const weight=1-abs(720-x)/432;
          g.globalAlpha=weight**2*(.18+.62*rand(k+5))/(1+j*.71);
          line([x,y,x+w*.36,y+1,x+w,y],['#d74519','#7a3022','#ff9d42','#5e1a16'][i%4],1.2+1.7*rand(k));
          if(i%8===0)dot(x,y+2,'#ffb169')
        }
        g.globalAlpha=1;
        for(const x of [70+j*11,346-j*29,1004+j*32,1525-j*9]){
          line([x,top+3,x+(x-730)*.012,top+45],'#0c070e',3);
          oval(x+19,top+11,5,2.8,'#110710','#5a2a26',1.5);
          dot(x+15,top+10,'#ba6a3a92',4)
        }
      }
      line([0,776,1600,776],'#120a0e',6);
      line([0,777,1600,777],brass,2);
      g.fillStyle=gradient([0,0,1600,0],['#0a050c96','#14091000','#0a050c00','#09050b87']);
      g.fillRect(0,632,1600,149)
    },.66)
  }
  return {coat,crown,limb,root,spine,grate,dish,bench,grip}
})();
