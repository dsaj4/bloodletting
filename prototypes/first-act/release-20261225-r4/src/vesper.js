  // The visitor and the chalice share a single vertical axis at x=434.
  // These plates use the same local coordinates as the balance study.
  const altarX=434;
  const wicks=[[16,388,28],[62,521,17],[106,619,10],[135,647,7],[50,680,11],
    [770,638,12],[813,497,16],[844,582,10],[797,682,7],[753,665,6]];
  function votiveLamp(x,y,r){
    const h=740-y+round(n(x)*39);
    at(x,y,()=>{
      const wax=grad(-r,0,r,0,'#50222a','#cf793c','#ffcd73','#a45332','#552128');
      box(-r,0,2*r,h,wax);
      box(-r,0,2*r,h,grad(0,0,0,h,'#21091100','#210911a6','#0d0710f8'));
      oval(0,0,r,r*.24,'#ffcc76','#fae9a3',2);
      for(let j=0;j<r/2;j++){
        const u=j*4-r,l=9+.62*h*n(x+j);
        path('M'+u+' 0 l2 '+l+' q3 6 5 -3 L'+(u+5)+' 1',
          grad(u,0,u,l,'#ffcb75','#6b3427'),'#ad5d34',1.4);
        dot(u+2,l,amber)
      }
      for(let i=0;i<12;i++){
        const u=(n(x+i)-.5)*r*3;
        oval(u,h-5*n(i),3+6*n(i+x),4,'#582528','#a9542a',1)
      }
      for(let j=0;j<21;j++){
        const u=n(x+j)*r*2.8-r*1.4;
        dot(u,h+5+j*4,j%4?'#eb642a69':'#ffd68789',4+n(j)*r)
      }
    })
  }
  function hangingVeil(){
    // Shaded folds of the side chapel carry the text without framing it in a panel.
    box(0,0,1600,900,'#09070e');
    c.drawImage(art.back,altarX-800,0,1600,900);
    box(712,0,888,900,grad(712,0,1042,0,'#0a050d00','#0a050dcb','#0a060d'));
    light(1170,360,505,'#43131e',.32,1.25);
    light(1330,585,489,'#03040c',.88,1.23);
    for(let j=0;j<13;j++){
      const x=881+j*63;
      path('M'+x+' 0 q-36 247 17 487 l16 440 h42 q-78 -466 -32 -927',
        grad(x,0,x+72,0,'#02020b38','#62202a10','#03030b30'))
    }
    for(let i=0;i<7;i++){
      const x=910+i*73;
      path('M'+x+' -12 Q1442 76 1610 '+(252+72*i)+' V0Z',
        grad(1550,8,1400,137,'#190910','#420e1b','#120910'),'#190811',5);
      path('M'+x+' -9 Q1442 76 1610 '+(252+72*i),null,i%2?'#542429':'#32141d',3)
    }
    for(let j=0;j<4;j++){
      path('M'+(1097+j*12)+' -12 Q1422 52 1489 181 T1612 605',null,
        ['#a36332','#33141e','#712938','#c58741'][j],j===2?9:2)
    }
    for(let i=0;i<56;i++){
      const u=i/55,x=1112+610*u-220*u*u,y=-12+130*u+64*u*u;
      dot(x,y,i%5?'#ad6c37':'#ffbd74',3,3);
      if(i%5===0)stroke([x,y,x+2,y+7,x-4,y+10,x-5,y+2,x,y],'#8a4f31',2)
    }
    for(let j=0;j<3;j++){
      const x=1557+j*17,y=623+j*63;
      chain(x,164+j*9,x,y,11,'#805134');
      jewel(x,165+j*9,5,'#51101a',1.7);
      jewel(x,y+7,7,'#ae2c25',2.3);
      stroke([x,y+18,x,y+48],'#81412b',2);
      dot(x,y+48,amber,3,5)
    }
    // Staggered sanctuary arches in shadow behind the halo.
    for(let f of [-1,1])at(altarX,0,()=>{
      for(let j=0;j<5;j++){
        const x=326+j*12;
        path('M'+x+' 723 V277 Q'+x+' 89 '+(x-166)+' -10',null,
          ['#06050e','#452429','#120e18','#371822','#080710'][j],12)
      }
      for(let i=0;i<16;i++){
        const y=275+i*27;
        path('M377 '+y+' l-10 -12 10 -10 11 10Z','#130a11','#623222',2);
        dot(375,y-15,'#d87839',3,4)
      }
      for(let j=0;j<23;j++){
        const x=74+j*12,y=718-23*n(j+f);
        path('M'+x+' 729 Q'+(x-63)+' '+(y-33)+' '+(x+30)+' '+(y-229),
          null,j%3?'#3b19205e':'#bc5a273b',j%3?10:3)
      }
    },f,1);
    for(const row of wicks)votiveLamp(...row);
    for(let i=0;i<6800;i++){
      const x=1600*n(i),y=900*n(i+419);
      dot(x,y,i%4?'#03040b29':'#a4493220',2,2+n(i+5)*6)
    }
    light(altarX,119,189,'#637798',.24,1.64);
    for(let i=0;i<45;i++){
      const x=altarX+76*(n(i)-.5),b=x+(x-altarX)*4;
      shape([x,0,x+1+7*n(i+3),0,b+25,500,b,500],'#abdaff07',null)
    }
    light(altarX,714,266,'#dc240c',.23,.7)
  }
  // Positive motion opens the flower. The lower lobes follow the upper
  // pair with a delay, and the soft tips lag behind the base of each petal.
  function fanBeat(sec){
    return -.59*ease(sec/.24)+1.6*ease((sec-.24)/.30)
      -1.14*ease((sec-.54)/.32)+.94*ease((sec-.86)/.27)
      -.92*ease((sec-1.13)/.49)+.11*ease((sec-1.62)/.33)
  }
  let fanCanvas;
  function fanLayer(sec,face,angle,shift){
    if(!fanCanvas){
      fanCanvas=document.createElement('canvas');
      fanCanvas.width=440;fanCanvas.height=364
    }
    const scene=c;
    try{
      c=fanCanvas.getContext('2d');
      c.clearRect(0,0,440,364);
      c.save();c.translate(220,182);c.scale(.5,.5);
      function fold(f){
        let index=0;
        return (root,left,right,palette,id)=>{
          const i=index++,delay=(face?[.055,.10,.12]:[.025,.08,.115,0])[i]+(f===1?.02:0);
          // Local petal space. Keep the base attached and flex both cubic
          // boundaries together so the branching veins remain on the folds.
          const axis=face?[[-28,-47],[21,-35],[-47,-114]][i]:
            [[6,-46],[12,-87],[71,-119],[52,-53]][i];
          const bend=points=>points.map((v,j)=>{
            const joint=floor(j/2);
            const k=fanBeat(sec-delay-joint*.043);
            const curl=joint===1?(i%2?1:-1)*(j%2?17:9):0;
            return v+k*(axis[j%2]*[.22,.77,1][joint]+curl)
          });
          petal(root,bend(left),bend(right),palette,id,true)
        }
      }
      if(face)at(-800,-360+shift,()=>hood(fold(0)));
      else for(const f of [-1,1]){
        at(0,-170,()=>at(0,-190,()=>side(f,fold(f))),f,1,f*angle)
      }
    }finally{c.restore();c=scene}
    c.drawImage(fanCanvas,-440,-364,880,728)
  }
  // A short response to pointing, a deeper bow or opening on commitment.
  // Smooth in game time so drawer pauses and reduced motion behave like the rest of 4A.
  let lastVigil=-1,warm=0,cool=0;
  function vigil(t,glow,answer,idle,accent,spell=0){
    const casting=spell>0&&spell<2.22;
    const fan=casting?fanBeat(spell):0;
    const dt=t-lastVigil;
    const blend=quiet||dt<0||dt>.25?1:1-Math.exp(-7*dt);
    lastVigil=t;
    const depth=idle ? .7 : 1;
    warm=mix(warm,answer<0?depth:0,blend);
    cool=mix(cool,answer>0?depth:0,blend);
    const weight=warm*(1+.35*accent),lift=cool*(1+.35*accent);
    const beat=Math.pow(.5+.5*cos(t*3.9),6);
    prepare();
    if(!art.veil)art.veil=plate(800,450,hangingVeil,false);
    c.drawImage(art.veil,0,0,1600,900);
    for(const [x,y,r] of wicks)at(x,y,()=>{
      const k=sin(t*4+x)+sin(t*6.3+y),v=3*k;
      flash(0,-11,144,'#ff7420',.36+.047*k);
      shape([0,5,-10,-8,-9,-22,v,-43+4*k,10,-16,8,-3],'#ff9124',null);
      shape([0,3,-5,-6,v,-27,6,-10],ivory,null);
      stroke([0,5,1,-6],dark,3)
    },.39+r/40);
    const breath=sin(t*1.16),dy=round(5*breath-17*fan+weight*(16+beat*5)-lift*(17+4*breath)),scale=1.195;
    at(altarX-800,0,()=>{
      at(800,319,()=>c.drawImage(art.halo,-360,-257,720,660),1.28,1.41);
      for(let i=0;i<3;i++){
        const a=t*.16+i*2.094;
        flash(800+329*cos(a),319+223*sin(a),22,'#ffab4c',.44)
      }
      if(cool>.01){
        flash(800,124,267,'#70d3ff',.29*lift,1.62);
        fade(cool*.77,()=>oval(800,319,332,227,null,'#a1ecf7',1.6))
      }
      // Uniform scale in every branch. The hood, outer petals and throat breathe separately.
      at(800,354+dy,()=>{
        const show=img=>c.drawImage(img,-360,-360,720,660);
        show(art.throat);
        light(0,-22,165,'#070410',.68,1.16);
        light(0,55,85,'#05030b',.91,1.04);
        const angle=.032*sin(t*1.16-.73)-.028*glow+weight*(.129+.029*beat)-.136*lift;
        if(casting)fanLayer(spell,false,angle,0);
        else for(let i=0;i<2;i++){
          at(0,-170,()=>c.drawImage(art.wings[i],-360,-190,720,660),1,1,(i?1:-1)*angle)
        }
        // The outer petals sit in shade behind the pale folded hood.
        light(-140,-101,176,'#21091a',.54,.77);
        light(160,-77,176,'#1c0c19',.61,1.05);
        light(18,45,121,'#0c030d',.69,1.02);
        const shift=round(3*sin(t*1.16+.31)+weight*9-lift*17);
        if(casting)fanLayer(spell,true,0,shift);
        else at(0,shift,()=>show(art.hood));
        flash(0,167,234,'#fd3f0c',.19+.047*breath+.42*glow);
        flash(0,-175,173,'#bacaff',.19+.045*sin(t*.91));
        flash(-56,-37,89,'#ffdfb3',.11);
        flash(0,235,59,'#ff5419',.21+.08*breath);
        for(let f of [-1,1])flash(159*f,116,98,'#fb632a',.15+.07*breath);
        if(warm>.01)incarnate(t,weight,beat);
        if(cool>.01)breatheLight(t,lift);
        if(casting){
          const open=ease((spell-.23)/.32)*(1-ease((spell-1.25)/.55));
          light(3,65,141,'#110119',open*.96,1.26);
          for(const f of [-1,1]){
            flash(f*(59+21*fan),64,85,'#bd1941',open*.32,1.71)
          }
          flash(0,58,77,'#fe3040',open*(.51+.22*fan),1.26)
        }
      },scale);
      offering(t,0,354+dy+scale*251);
      const impact=1-clamp(((t*.26+.06)%1)*7);
      flash(800,774,152,'#ffae5a',.26+.44*impact,.035);
      flash(800,795,46,'#ff3517',.43+.31*impact,1.91);
      if(warm>.01){
        const wave=(t*3.9/(2*PI)+.86)%1;
        flash(800,779,264,'#ff300c',weight*(.13+.25*beat),.24);
        fade(warm*.83*sin(PI*wave),()=>oval(800,780,12+201*wave,2+21*wave,null,'#ffb34a',2.5))
      }
      if(cool>.01)flash(800,779,173,'#8bdcfb',.23*lift,.19);
      if(glow)flash(800,772,344,'#ff301a',glow*.85,.49);
      motes(t,800,754,806,698,72,'#f2a44c',.88,.5)
    });
    if(idle)pendants(t);
    return [altarX,354+dy+scale*62]
  }
  // Warmth descends through the folds to the blood collecting at the tip.
  function incarnate(t,weight,beat){
    flash(0,161,203,'#ec280b',weight*(.16+.14*beat),1.12);
    for(const f of [-1,1]){
      flash(f*127,75,132,'#ff621e',weight*(.13+.09*beat));
      flash(f*56,156,57,'#ff4311',.16*weight,1.8);
      for(let i=0;i<24;i++){
        const u=i/24,v=(t*3.9-u*3.8);
        const x=f*(123*(1-u)**1.34+13*sin(u*PI*2)),y=80+162*u;
        const pulse=weight*(.5+.5*cos(v))**5;
        flash(x,y,19,'#ff3409',.16*pulse,1.57);
        fade(pulse*.78,()=>dot(x,y,i%4?'#ff9a46':'#ffeb9b',3,5))
      }
    }
    flash(0,228,43,'#ff592a',weight*(.2+.14*beat),1.62)
  }
  // A cold flame rises in the hollow. Sparks split outward like the winged emblem.
  function breatheLight(t,lift){
    const k=sin(t*2.2);
    flash(0,54,155,'#4ad9f4',lift*(.24+.03*k),1.53);
    at(0,83-12*lift+6*k,()=>{
      const sway=9*sin(t*2.7);
      flash(0,-10,54,'#63e7ee',.58*lift,1.6);
      fade(lift,()=>{
        shape([0,22,-14,5,-16,-7,-5,-29,sway,-52,10,-28,8,-11,17,-16,14,4],
          grad(0,-49,0,22,'#37729933','#5bbfcd','#e2fff2'),null);
        shape([0,20,-7,4,3,-20,3,0,8,-3,6,9], '#effff2',null)
      })
    },lift*.96);
    for(let i=0;i<24;i++){
      const u=(n(i)+t*(.17+.1*n(i+3)))%1;
      const x=(i%2?1:-1)*(u*u*225+8+44*n(i+19))+7*sin(4*u+t+i);
      const y=119-354*u;
      fade(lift*sin(PI*u),()=>{
        flash(x,y,11,'#7be9ff',.56);
        dot(x,y,'#d7fffc',2,i%4?3:7)
      })
    }
    for(const f of [-1,1])flash(f*184,-59,102,'#67cde6',.24*lift,1.29)
  }
  function pendants(t){
    // One waxed cord comes down from the canopy, threaded through both offerings.
    const dx=round(3*sin(.86*t)),x=983+dx,z=1068+2*dx;
    const cord='M893 -4 C862 170 911 287 '+x+' 356 '+
      'C'+x+' 494 '+(z-12)+' 456 '+z+' 546 '+
      'C'+z+' 665 '+(z+57)+' 636 '+(z+57)+' 708';
    path(cord,null,'#1b070c',5);
    path(cord,null,'#732032',2);
    at(-2,0,()=>path(cord,null,'#b879464a',1.3));
    for(const [u,y] of [[x,356],[z,546],[z+57,707]]){
      oval(u,y-9,2,3,amber);
      oval(u,y,3,4,'#ca8949','#3d1920',1.5);
      dot(u-1,y-2,ivory)
    }
    jewel(z+57,718,5,'#90212a',1.84);
    for(const f of [-1,1]){
      const a=f<0?warm:cool,color=f<0?'#ff933b':'#8ce9ef';
      at(f<0?x:z,f<0?410:600,()=>{
        flash(0,0,111,color,.12+.36*a);
        const bob=round(2*sin(t*1.46+f)-9*a);
        fade(.78+.22*a,()=>c.drawImage(f<0?art.body:art.spirit,-54,bob-57,108,111));
        // A sliver of the bronze pan catches the chapel light.
        path('M-65 37 Q0 70 65 37 Q0 84 -65 37','#67332a','#be8051',1.6);
        path('M-63 38 Q-7 66 41 47',null,'#f9c480',2);
        flash(0,55,76,color,.21+.48*a,.12);
        for(let i=0;i<9;i++){
          const u=(n(i)+.22*t)%1;
          fade(sin(PI*u)*(.25+a),()=>dot(n(i+26)*122-61,46-94*u,color,2,3))
        }
      })
    }
  }
