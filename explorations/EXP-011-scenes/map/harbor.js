// A long, unbroken sheet of water. Coordinates and all silhouettes are
// native to the route's 400 × 225 grid. Only whole cells move when panning.
const Harbor=(()=>{
  const W=400,H=225,travel=140,deepTravel=100;
  const board=Pixels.field(W,H);
  let bottom,edge;
  // Window light caught between the piers. Draw the tracery once in reflection,
  // then break it into horizontal cuts. Keep the central channel in shadow.
  function undercroft(g,side){
    const f=Pixels.field(120,H+deepTravel);
    const {px,cut,line,at,stamp}=f;
    const stone='#0e0c19',soot='#080812',lead='#151726';
    function windowBay(x,y,w,h){
      at(x,y,()=>{
        stamp(Pixels.lamp('#42566b',36,63),0,32);
        cut('#273449',-w,0,w,0,w,h*.44,w*.71,h*.69,0,h,-w*.71,h*.69,-w,h*.44);
        for(const d of [-1,1]){
          const k=d*w;
          cut('#38465a',k*.12,5,k*.8,5,k*.82,h*.47,k*.5,h*.71,k*.18,h*.6);
          line('#526076',k*.8,6,k*.83,h*.41,k*.55,h*.6,k*.32,h*.66);
          line(lead,k*.49,0,k*.51,h*.32,k*.33,h*.48,0,h*.58,-k*.4,h*.7);
          line('#37445e',k*1.22,1,k*1.22,h*.46,k*.93,h*.69,k*.3,h*.96);
          cut(stone,k,0,k*.96,h*.5,k*.73,h*.68,k*1.28,h*.49,k*1.58,6);
          line('#292239',k,2,k,h*.5,k*.67,h*.7,0,h);
        }
        px(-1,0,lead,3,h*.55);px(-w,h*.22,lead,2*w);
        px(-w*1.4,0,soot,2.8*w,4);
        px(-w*1.5,4,'#4a3a46',3*w);
        px(-1,h*.66,'#4e5166',3,4)
      })
    }
    for(let j=0;j<3;j++){
      const y=j*133+(side===1?15:-21),x=(j%2?47:53)+side*6;
      windowBay(x+19,y+8,8,61);
      windowBay(x-22,y+3,9,66);
      windowBay(x,y,12,93);
      for(let i=0;i<32;i++){
        const u=x+noise(j*59+23*i)*73-35,v=y+noise(i*7)*11;
        px(u,v,soot,1+noise(i)*5,2+noise(i*59)*26);
        if(i%5===0)px(u,v,'#945343',2,4)
      }
    }
    g.save();
    if(side<0){g.translate(W,0);g.scale(-1,1)}
    for(let y=0;y<f.tile.height;y++){
      const n=noise(y*13+side),wave=3*sin(y*.16)+sin(y*.56)*2;
      const drift=round(wave*.68+(n-.5)*6);
      g.globalAlpha=.26+.31*n;
      g.drawImage(f.tile,0,y,120,1,drift,y,120,1);
      if(n<.66){
        g.globalAlpha=.06+.09*n;
        g.fillStyle=y%3?'#74859b':'#c58e78';
        const x=round(29+noise(y*7+side)*57+wave);
        g.fillRect(x,y,1+round(13*noise(y*33)),1)
      }
    }
    g.restore()
  }
  function tide(){
    const {tile,px,g}=Pixels.field(W,H+deepTravel);
    const img=g.createImageData(W,tile.height),p=img.data;
    // Loose interleaving bands of ink. There is no value ramp on the y axis.
    for(let y=0;y<tile.height;y++)for(let x=0;x<W;x++){
      const i=(y*W+x)*4;
      const side=ease((abs(x-200)-88)/73);
      const bend=sin(y*.037+x*.031)*3+cos(x*.062-y*.01)*2;
      const a=y+bend+sin(x*.016+y*.082)*2;
      const bank=sin(x*.08+sin(y*.03)*2)*side;
      const ripple=sin(.27*a)*.42+sin(a*.73-x*.04)*.20+sin(.095*a+x*.013)*.55;
      const dye=sin(x*.021-y*.027+cos(a*.15)*.82);
      const grain=noise(i*.431)+((x+y)&1)*.74-.87;
      const light=round((ripple*2+grain*1.65+side*2+bank*2)/2)*2;
      const swell=ease((ripple+.6)*.79)*(.56+.44*cos(x*.045+y*.091));
      p[i]=13+light+dye*2.3+side*3+swell*3;
      p[i+1]=13+light+swell*8+side*4;
      p[i+2]=24+light*1.5-dye*2+side*8+swell*10;
      p[i+3]=255
    }
    g.putImageData(img,0,0);
    undercroft(g,1);undercroft(g,-1);
    for(let i=1;i<2400;i++){
      const x=noise(i*19)*W,y=noise(i*77)*tile.height;
      const col=['#06051048','#73658614','#57557517','#07040a35'][i%4];
      const w=round(1+10*noise(i*8)**2);
      px(x,y,col,w);
      if(w>6)px(x+noise(i*3)*4,y+1,col,round(w/3))
    }
    return tile
  }
  // The resting shadows are cast separately from the inked edges.
  function depths(f,key){
    const {cut,px,line}=f;
    for(let i=0;i<36;i++){
      const v=noise(i*51+key)*395-12,x=18+noise(i*61+key)*49;
      const w=4+noise(i+key)*16,h=7+noise(15*i+key)*45;
      const u=x-w,lean=noise(43*i+key)*20-8;
      cut('#0d09196b',u-8,v+9,u,v-5,x+lean-3,v-h,x-2,v-4,x+9,v,x-7,v+1);
      if(i%3===1){
        line('#38304a78',x+lean-1,v-h+3,x-1,v-5,x+6,v-3);
        px(x,v-1,'#49334881',7);
        px(x-6,v+1,'#5646654a',6)
      }
      for(let j=0;j<5;j++)px(x-11+noise(i*10+j)*24,v+noise(j*34+key+i)*6,'#4e426334',noise(j*3+i)*14)
    }
  }
  // A tapered pen, following hand-placed control points. Interpolate the
  // radius separately to get broad joints and needle tips in the same stroke.
  function horn(f,points,cols,seed){
    const {cut,line,px}=f,[black,face,edge,glint]=cols;
    const l=[],r=[],mid=[],ridge=[];
    for(let i=0;i<points.length-1;i++){
      const a=points[i-1]||points[i],b=points[i],c=points[i+1],d=points[i+2]||c;
      const n=1+floor(Math.hypot(c[0]-b[0],c[1]-b[1])/2);
      const get=(k,t)=>b[k]+.5*t*((c[k]-a[k])+t*(2*a[k]-5*b[k]+4*c[k]-d[k]+t*(3*(b[k]-c[k])+d[k]-a[k])));
      for(let j=0;j<n+(i===points.length-2?1:0);j++){
        const t=j/n,x=get(0,t),y=get(1,t),w=Math.max(0,get(2,t));
        const dx=get(0,t+.01)-get(0,t-.01),dy=get(1,t+.01)-get(1,t-.01);
        const k=w/(Math.hypot(dx,dy)||1),u=-dy*k,v=dx*k;
        l.push([x+u,y+v]);r.push([x-u,y-v]);mid.push([x,y]);
        const e=.64+.23*sin(j*.8+seed);
        ridge.push([x+u*e,y+v*e])
      }
    }
    cut(black,...l.flat(),...r.slice().reverse().flat());
    cut(face,...l.flat(),...mid.reverse().flat());
    line(edge,...ridge.flat());
    for(let j=1;j<ridge.length;j++){
      const a=noise(seed+j*11);
      if(a>.62)line(a>.91?glint:edge,...l[j-1],...l[j]);
      if(a<.36)px(...ridge[j],black)
    }
  }
  const rib=['#080610','#181323','#302339','#64404b'],
    vine=['#080710','#211221','#442137','#794042'],
    shadow=['#0a0813','#100d1c','#20182d','#423044'];
  function briars(f,side){
    const {cut,px,line,at}=f;
    const briar=(path,col=rib)=>horn(f,path,col,path[0][1]*side);
    const leaf=(x,y,w,h,dir=1)=>at(x,y,()=>{
      for(let k=0;k<5;k++){
        const u=dir*(w-k*2),v=h*(.7+sin(2+k+side)*.24);
        const offset=k*3-8;
        cut(k%2?'#14101f':'#0a0712',offset,2,offset+3,-v*.39,u+offset,-v,offset+6,-v*.24,offset+2,0);
        if(k%2)line('#30213c',offset+2,-v*.38,u+offset,-v)
      }
      line('#322238',-8,2,3,1,12,1);px(8,3,'#503040',5)
    });
    // Submerged ribs and long, curling tips. Keep open gaps between the fans.
    for(let i=0;i<7;i++){
      const y=i*61+9+(side===1?6:24),u=14+noise(10*side+i)*31;
      briar([[-7,y+9,11],[u*.56,y+4,6],[u,y-10,3],[u+6,y-31,1],[u+3,y-45,0]],shadow);
      if(i%2)leaf(u-3,y-7,15,21,1)
    }
    function fan(x,y,n,d){
      for(let i=n-1;i>=0;i--){
        const u=x+i*7,v=y+i*5,r=d*(1-.12*i);
        briar([[u-40,v+8,7],[u-8,v,5],[u+12,v-r*.42,3],[u+15,v-r*.83,1],[u+8,v-r,0]],i%2?shadow:rib);
        if(i%2===0)briar([[u+10,v-r*.4,1.8],[u+20,v-r*.57,.8],[u+26,v-r*.81,0]],shadow);
        px(u-4,v+3,'#392035',13);
        px(u+5,v+5,'#61303c',3);
        px(u+11,v+4,'#32243b',8)
      }
      briar([[-10,y+51,24],[x-14,y+14,17],[x+13,y+3,7],[x+30,y+9,4],[x+47,y+5,1],[x+54,y-5,0]]);
      briar([[0,y+22,6],[x+6,y+13,3],[x+29,y+14,2],[x+34,y+7,0]],vine);
      leaf(x+23,y+16,15,20)
    };
    const hook=(x,y)=>{
      briar([[0,y+22,18],[x-24,y+2,10],[x+2,y-16,6],[x+11,y-40,4],[x+1,y-53,2],[x-5,y-47,1],[x-2,y-42,0]]);
      briar([[x+9,y-27,3],[x+20,y-39,1],[x+24,y-53,0]],shadow);
      briar([[x+9,y-26,2],[x+20,y-25,1],[x+25,y-30,0]],vine);
      briar([[x-23,y+8,8],[x+1,y-8,4],[x+8,y-20,1],[x+5,y-27,0]],vine);
      leaf(x-3,y+3,12,39,-1)
    };
    return {fan,hook,leaf,briar}
  }
  // Cut stone ribs and the eyelets of half-submerged chain.
  function masonry(f){
    const {at,px,oval,line,cut}=f;
    const ink='#090712',core='#100c19',slate='#20192b',rim='#352639',lip='#583543',fleck='#77505a';
    const seam='#352033';
    const stone=(x,y,w,h)=>{
      px(x,y,ink,w,h);
      px(x+1,y,slate,w-2,h-1);px(x+1,y,core,w*.66,h-1);
      px(x+1,y,rim,w-2);px(x+w-5,y,lip,3);
      px(x+w-2,y+1,rim,1,h-2)
    };
    const link=(x,y,n)=>{
      for(let j=0;j<n;j++)at(x,y+j*3,()=>{
        if(j%2){
          px(-1,-2,ink,3,5);px(0,-2,'#3b2434',1,4);px(0,-1,'#67404a')
        }else{
          oval(0,0,2,2,ink);
          px(1,-1,'#563542',1,3);px(-1,-1,'#322132',1,3);
          px(-1,-2,seam,3);px(1,-1,'#6d4446');px(-1,2,rim,3)
        }
      })
    };
    const pillar=(x,y,h)=>at(x,y,()=>{
      // Fluted shaft, two blind lancets below the collar.
      cut(ink,-14,0,-9,-h-2,8,-h,11,-2,14,1);
      px(-8,-h,core,17,h);px(4,-h,slate,5,h);px(8,-h,rim,1,h);
      for(let k of [-5,1,6]){
        line(slate,k-3,-h+23,k-3,-h+13,k,-h+4,k+2,-h+13,k+2,-6);
        line(ink,k-2,-7,k-2,-h+14,k,-h+9,k+1,-h+15,k+1,-8);
        px(k,-h+14,ink,1,h-23);
        px(k+1,-h+14,k<2?slate:lip,1,5);
        px(k+1,-h+22,rim,1,8)
      }
      for(let i=0;i<35;i++){
        const u=noise(i*x+32)*16-8,v=-h+noise(i*y+61)*(h-10);
        px(u,v,i%4?'#06051088':'#5a333c77',1,noise(i)*5)
      }
      cut(slate,8,-h+45,13,-h+26,10,-h+68);
      line(rim,8,-h+56,11,-h+44,13,-h+26);
      stone(-10,-h+3,22,4);stone(-14,-h,29,4);
      px(-12,-h+2,'#2a1827',17);
      for(let j=-10;j<14;j+=5)px(j,-h+1,lip,1,2);
      stone(-10,-12,22,3);stone(-12,-9,26,6);stone(-15,-4,31,4);
      cut(ink,-25,1,-15,-7,-10,-7,-5,-3,11,-2,14,-6,16,-5,18,-2,22,0);
      line(slate,7,-2,13,-6,16,-5,18,-2,22,0);
      for(let j=0;j<18;j++){
        const u=noise(j*3+y)*49-22,v=noise(x+4*j)*5;
        px(u,v,j%3?slate:rim,1+noise(27*j)*8)
      }
      px(8,1,lip,4);px(-1,4,rim,5);px(4,8,rim,6);
      px(10,6,slate,9)
    });
    // The upper lip and inner moulding end at different fractures.
    const span=(x,y)=>at(x,y,()=>{
      cut(ink,-9,1,2,-26,15,-46,28,-57,43,-63,40,-59,52,-59,45,-55,47,-48,32,-44,23,-37,16,-26,10,-11,8,-1);
      cut(slate,5,-27,14,-43,27,-55,40,-61,35,-56,24,-50,15,-39);
      cut(slate,6,-5,11,-25,20,-40,29,-47,45,-54,45,-50,33,-46,23,-39,13,-24);
      line(lip,7,-4,13,-23,22,-39,32,-46,40,-49);
      line(rim,12,-31,23,-46,35,-54,43,-56);
      line(core,19,-50,22,-47,23,-44,27,-41);
      line(ink,7,-37,12,-29,18,-28);px(15,-28,lip,2);
      line(slate,10,-4,18,-22,23,-33,31,-41,40,-44);
      line(rim,14,-14,20,-29,26,-37);
      line(slate,18,-26,25,-26,26,-37,29,-33,32,-43,37,-41,42,-46);
      line(rim,18,-25,22,-26,26,-33,29,-33,33,-42);
      cut(ink,1,-12,-1,-37,3,-32,5,-56,9,-34,13,-42,9,-19);
      line(slate,5,-51,8,-28,6,-21);
      line(seam,6,-34,6,-30,3,-33,5,-26);
      px(11,-20,fleck,1,2);px(27,-43,lip);px(39,-55,rim,4);
      // Flakes of rust on the lower lip, well below the route's copper.
      line('#4c293a',11,-22,15,-31,23,-42,30,-47);
      px(15,-31,'#824244',1,2);px(24,-42,'#683940',2);
      px(32,-46,lip,2);px(29,-39,lip,1,3);
      px(19,-25,lip,2);px(25,-32,rim)
    });
    const stumps=(x,y,n)=>at(x,y,()=>{
      for(let i=0;i<n;i++){
        const u=i*6,v=-11-round(noise(i*135+y)*38);
        cut(ink,u-6,2,u-3,v+7,u-1,v+10,u,v,u+4,v+18,u+6,-1);
        line(slate,u,v+4,u+2,v+21,u+1,-5);
        px(u,v+11,rim,1,7);px(u,-1,core,7);
        px(u-2,2,rim,4);px(u+3,3,slate,5)
      }
    });
    return {span,link,pillar,stumps}
  }
  function surround(f,side){
    const {px,line,cut}=f;
    const {span,link,pillar,stumps}=masonry(f);
    const {fan,hook,leaf,briar}=briars(f,side);
    if(side===1){
      fan(13,65,4,63);
      stumps(15,78,4);
      leaf(13,137,21,29);
      // One pier, cracked where the roots push through.
      span(22,239);link(61,192,14);link(53,196,7);pillar(22,301,62);
      line('#140e1c',31,254,26,257,27,260,21,263);
      briar([[4,287,7],[26,282,4],[41,270,2],[50,253,1],[48,247,0]],vine);
      briar([[0,299,10],[20,289,5],[31,288,4],[45,280,2],[48,271,0]]);
      stumps(3,307,4);
      leaf(34,305,19,42);
      hook(42,396)
    }else{
      span(13,75);link(54,28,9);pillar(13,149,74);
      briar([[0,136,10],[31,119,5],[44,102,2],[45,86,1],[41,80,0]]);
      briar([[4,138,9],[20,124,4],[24,103,3],[19,97,1],[11,86,0]],vine);
      stumps(22,151,4);leaf(42,156,11,24);
      hook(43,230);
      fan(17,334,5,69);
      leaf(28,357,8,32,-1)
    }
    // Foreground fragments cut off the bases. The lit planes face inwards.
    for(let i=0;i<7;i++){
      const y=i*69+side*20+round(17*noise(i*5+side)),u=8+noise(i*47+side)*18;
      cut('#080610',-1,y-74,9,y-55,u-7,y-26,u,y-14,u+10,y-14,u,y-7,9,y+20,-1,y+29);
      briar([[-4,y+24,10],[u,y-9,5],[u-8,y-31,3],[u-21,y-48,0]],shadow)
    }
    // The copper slider sits over a quiet strip even during a drag.
    const w=side===1?20:42;
    for(let i=0;i<w;i++)f.alpha(.85*ease((w-i)/(.67*w)),()=>px(i,0,'#07050d',1,H+travel))
  }
  function fringe(){
    const f=Pixels.field(W,H+travel);
    for(const side of [1,-1]){
      f.g.save();
      if(side<0){f.g.translate(W,0);f.g.scale(-1,1)}
      depths(f,side*95);
      surround(f,side);
      f.g.restore()
    }
    return f.tile
  }
  function water(t,q){
    if(!bottom){bottom=tide();edge=fringe()}
    board.g.drawImage(bottom,0,round((q-1)*deepTravel));
    const shift=round((q-1)*travel);
    board.g.drawImage(edge,0,shift);
    // Each broken chain drips once in a long while. Drop and ripple use
    // the same shift as the last link, including when a drag reverses.
    for(const [x,y,fall,offset] of [[61,234,32,0],[345,55,23,.59]]){
      const phase=(t*.176+offset)%1;
      const v=y+shift;
      if(v>H||v+fall<0)continue;
      if(phase<.16){
        const u=phase/.16;
        board.px(x,v+u*u*fall,'#654350',1,1+u)
      }else if(phase<.37){
        const u=(phase-.16)/.21,r=round(8*sqrt(u));
        board.alpha(.63*(1-u),()=>{
          board.px(x-r,v+fall,'#85505d',1+r*.66);
          board.px(x+r*.5,v+fall,'#644259',1+r*.58);
          board.px(x-2,v+fall+1,'#573348',1+r*.8)
        })
      }
    }
    // The wet ledges catch the same light as the windows. Group the marks
    // into short wave crests instead of scattering pinpoints over the water.
    for(let i=1;i<=110;i++){
      const x=38+noise(i*17)*52,y=(noise(i*37)*325+deepTravel*q)%325;
      const v=sin(i+t*1.31),l=round(2+noise(i*5)*6);
      if(v<=0||y>H)continue;
      board.alpha(v*.34,()=>{
        const u=(i%2?x:W-x)+2*sin(i+t*.9);
        board.px(u,y,'#607489',l);
        board.px(u+l+1,y-1,'#4f5e73',l/2);
        board.px(u+1,y+1,'#070812',l+1)
      })
    }
    // Damp highlights drift just off the edges, away from the two forks.
    for(let i=1;i<86;i++){
      const k=noise(i*33),p=i*.51+t*(.4+.3*k);
      const x=39+k*44+3*sin(p),y=(noise(i*29)*365+travel*q)%365;
      if(sin(p)>.26)board.px(i%2?x:W-x,y,i%3?'#96597459':'#92809d44',1+noise(i*5)*3)
    }
  }
  function transfer(){c.drawImage(board.tile,0,0,1600,900)}
  function landscape(t,q){water(t,q);transfer()}
  return {board,water,landscape,transfer}
})();
