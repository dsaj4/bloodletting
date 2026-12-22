  // Wax lily. Geometry uses the game's 1600 x 900 space, cached on half-size plates.
  const {sin,cos,round,floor,PI}=Math;
  const dark='#08060e',amber='#ffb658',ivory='#fff2bb';
  const grad=(...v)=>Ferry.grad(...v),box=(...v)=>Ferry.rect(...v);
  const dot=(x,y,col,w=2,h=2)=>box(round(x/2)*2,round(y/2)*2,w,h,col);
  const n=i=>noise(37*i+251);
  function path(d,color,edge,width=2){
    const p=new Path2D(d);
    if(color){c.fillStyle=color;c.fill(p)}
    if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(p)}
    return p
  }
  function pair(draw){
    for(const f of [-1,1])at(800,0,()=>draw(f),f,1)
  }
  const candles=[[36,191,1.12],[1537,196,1.04],[1587,151,.93],[77,286,.47]];
  function sanctuary(){
    box(0,0,1600,900,grad(0,0,0,740,'#06060d','#17101a','#06050b'));
    light(800,15,373,'#596580',.44,1.37);
    pair(f=>{
      // Receding tiers of votive niches.
      for(let i=0;i<5;i++){
        const x=267+i*116,y=121-64*i;
        path(`M${x} 450v${y-450}q1 -72 104 -139v590Z`,'#0b0911','#352026',8);
        for(let j=0;j<4;j++){
          const v=y+j*100+42;
          for(let k=0;k<4;k++){
            const u=x+12+22*k;
            path(`M${u} ${v}v-37l8 -15 8 15v37`,'#05050b','#25171c',3);
            if(n(i*57+j*7+k+f)<.54)continue;
            dot(u+8,v-14,'#b77a43',3,14);dot(u+8,v-19,ivory,2,6);
            light(u+8,v-17,26,'#fb8024',.4)
          }
          box(x,v,111,8,'#22131a');box(x,v,101,2,'#6a402a')
        }
        for(let k=0;k<5;k++)box(x-18+k*5,y-39,5,501,['#120e16','#281720','#3d2423','#1c111a','#09070f'][k])
      }
      for(let i=0;i<3;i++){
        const x=408+i*165,y=258-84*i;
        for(let j=0;j<6;j++){
          const u=x+j*8;
          path(`M${u} 450V${y}Q${u} ${y-147} ${u-273} -84`,null,['#07060b','#372425','#191119','#100c13','#53322a','#0b080d'][j],10)
        }
        for(let j=0;j<4;j++)box(x-10,y+6*j,61,6,j%2?'#170f14':'#462820')
      }
      for(let i=0;i<85;i++){
        const x=359+n(i)*424,y=n(i+70)*278;
        dot(x,y,i%3?'#c6703138':'#02020b80',3,3+n(i)*12)
      }
    });
    light(800,234,541,'#05050d',.79);
    for(let i=0;i<45;i++){
      const x=781+n(i)*38;
      shape([x,0,x+4,0,x+(x-800)*7+46,502,x+(x-800)*7,502],'#b1dfff09',null)
    }
    light(800,0,91,'#a0d4ff',.43,3);
    // Velvet sleeves fall away from the palms. Worn damask borders.
    pair(f=>{
      path('M-4 431 Q190 171 389 287 C518 343 618 397 838 326 L845 804 H-4Z',
        grad(10,335,70,758,'#211421','#07060e','#140a10'),dark,6);
      for(let i=0;i<22;i++){
        const x=190+i*27,y=277+sin(i*.14)*90;
        path(`M${x} ${y} q-51 94 -145 442 l68 -24 q8 -192 77 -418`,
          grad(x-66,302,x-110,574,'#36242b55','#03040cd9'),null)
      }
      for(let j=0;j<3;j++){
        const a=j*18;
        path(`M${304+a} 278 Q${252+a} 364 ${203+a} 522 L${158+a} 745`,null,j===1?'#270f18':'#814028',j===1?31:3)
      }
      for(let j=0;j<33;j++){
        const y=289+j*9,x=315-149*(1-(1-j/45)**2);
        stroke([x-6,y,x+3,y-3,x+7,y+6,x-2,y+9,x-5,y+4],j%3?'#79432e':'#c78747',2)
      }
      path('M800 423 Q650 482 597 605 L788 775 H800Z','#100a12',dark,9);
      for(let i=0;i<8;i++){
        const y=467+i*12;
        path(`M804 ${y} Q708 ${y+25} 629 ${711+i*8}`,null,i%2?'#2c1418':'#633024',3)
      }
      for(let j=0;j<8;j++){
        const x=30+j*15;
        path(`M0 ${685-j*21} Q${x} 534 ${x+68} ${442-j*12}`,null,j%2?'#3b1c1e':'#180d15',8)
      }
    });
    // Stem and veins descending below the calyx are lost in shadow at the altar.
    pair(()=>{
      for(let i=0;i<9;i++){
        const x=21+i*11;
        path(`M${x} 730 Q${x-4} 584 ${140+i*10} 472 Q${x} 610 ${x} 730`,
          i%2?'#33151b':'#622a21','#1a0c13',4)
      }
    });
    light(800,687,455,'#07040b',.75);
    light(800,751,245,'#b31c11',.48);
    // Altar with reflections broken by joints and droplets.
    box(0,724,1600,176,grad(0,724,0,900,'#34131a','#0e0910','#05040a'));
    for(let i=0;i<1650;i++){
      const x=n(i)*1600,y=727+n(i+128)*174;
      const near=Math.abs(x-800)<70*n(i+77)||Math.abs(Math.abs(x-800)-425)<163*n(i+44);
      dot(x,y,i%3?'#06050cdc':near?'#cf553493':'#51262a67',2+30*n(i+51),2+i%4)
    }
    for(let i=0;i<5;i++)box(0,727+i*i*10,1600,4,'#04050b');
    for(let i=-5;i<=5;i++)stroke([800+i*136,724,800+i*224,905],dark,4);
    light(800,789,336,'#ad1614',.52,.25);
    for(let j=0;j<4;j++)oval(800,783,302-j*13,39-j*2,null,j%2?'#412026':'#9d4733',2);
    oval(800,782,245,32,'#13060e','#d26c39',4);
    oval(800,780,227,26,'#440611','#8f171a',3);
    for(let j=0;j<134;j++){
      const x=800+255*cos(j*2.4),y=783+35*sin(j*2.4);
      dot(x,y,j%3?'#41101a':amber,4,3)
    }
    for(const [x,y,k] of candles)at(x,y,()=>{
      box(-41,0,82,329,grad(-41,0,42,0,'#472028','#e38c46','#8c4327','#311622'));
      oval(0,1,41,10,'#e88b48',ivory,3);
      for(let i=0;i<14;i++){
        const u=i*7-43,v=34+226*n(i+x);
        path(`M${u} 3 q6 10 11 0 L${u+5} ${v}q-4 17 -6 -3Z`,
          grad(u,3,u,v,'#ffcf75','#ad592b','#702f21'),'#c8733a',2);
        dot(u+1,v,amber,3,5)
      }
      box(-48,28,96,312,grad(0,28,0,340,'#0c061000','#09060eff'))
      box(-49,-15,98,343,grad(0,-15,0,312,'#220a0d29','#0a0711a1','#0b070eef'))
    },k)
  }
  // A petal is bounded by two cubic curves. Veins follow the fold,
  // branching in the same surface coordinates, even on the curled tips.
  function petal(root,left,right,palette,id){
    function curve(p,t){
      const a=1-t;
      return root.map((v,i)=>a*a*a*v+3*a*a*t*p[i]+3*a*t*t*p[i+2]+t*t*t*p[i+4])
    }
    function uv(t,s){
      const a=curve(left,t),b=curve(right,t);
      return [mix(a[0],b[0],s),mix(a[1],b[1],s)]
    }
    const rim=(s,from=0,to=1)=>Array.from({length:38},(_,i)=>uv(mix(from,to,i/37),s));
    const base=rim(0),top=rim(1);
    const [x,y]=root,[u,v]=left.slice(4);
    shape(base.concat(top.slice().reverse()).flat(),grad(x,y,u,v,...palette),'#421b22',4);
    c.save();c.clip();
    for(let j=0;j<8;j++){
      const a=j/8,b=a+.14;
      const line=rim(a).concat(rim(b,1,0)).flat();
      shape(line,['#ffda9a32','#72111515','#44132127','#18101d37','#e19a6020','#fff5c431','#ffffff11','#fffaba26'][j],null)
    }
    for(let j=0;j<84;j++){
      const t=n(j+id*123),s=n(j+id*37+4);
      const [x,y]=uv(t,s);
      dot(x,y,j%3?'#631c292c':'#ffecb05c',2+j%4,3);
      stroke([x,y,...uv(t+.046,s+.035)],j%2?'#60182234':'#fffcd536',1.6)
    }
    function vein(t0,t1,s0,s1,w,key){
      let p=[];
      for(let j=0;j<=12;j++){
        const q=j/12,t=mix(t0,t1,q),s=mix(s0,s1,q*q*.56+.44*q);
        const [x,y]=uv(t,s);
        p.push(x+3*(n(j+key)-.5),y+4*(n(j+key+42)-.5));
        if(w>1.6&&(j===5||j===9))vein(t,t+.13,s,s+(s1-s0)*.63,1.2,key+j)
      }
      stroke(p,'#6910212f',w+1.8);
      stroke(p,w>2?'#731328ba':'#92222778',w);
      if(w>2)stroke(p.map((a,i)=>i%2?a:a+2),'#ffba777e',1.4)
    }
    vein(.05,.97,.38,.53,2.7,id);
    for(let i=1;i<=12;i++){
      const t=.07*i;
      vein(t,t+.09+n(i+id)*.22,.37+.16*t,i%2?.04:.96,1.85,i+id*7)
    }
    c.restore();
    stroke(base.flat(),'#ffb062',2.6);
    // Tiny chips at the tips expose the lighter inner wax.
    for(let i=0;i<4;i++){
      const t=.57+.36*n(id*43+i),s=i%2;
      const [x,y]=uv(t,s);
      const [u,v]=uv(t+.025,s);
      const [a,b]=uv(t+.024,s?.89:.11);
      shape([x,y,a,b,u,v],'#582027',null);
      stroke([x,y,a,b],ivory,1.8)
    }
    stroke(top.flat(),'#febd89',2.1);
    stroke(rim(.94,.65,1).flat(),'#ffeaac',2.5);
    for(let i=0;i<14;i++){
      const [x,y]=base[6+i*2];
      dot(x,y,i%3?'#ffdb90':'#571c24',4,3)
    }
  }
  const low=['#160914','#661929','#c25232','#ffb54f'];
  const mid=['#351422','#874139','#d99462','#fbd094'];
  const pale=['#56404b','#b67b67','#f3c3a0','#fff1c4'];
  function throat(){
    path('M757 251 C834 23 929 100 934 177 Q938 248 1043 276 Q922 290 909 184 Q882 58 818 243Z',
      grad(802,118,900,256,'#967364','#302029','#0f0a11'),dark,5);
    for(let i=0;i<10;i++){
      const x=786+i*4;
      path(`M${x} 207 C${x+43} ${69+i*5} ${913-i*2} ${104+i*2} ${934-i*2} 199 Q${945-i*2} 253 1020 276`,null,i%2?'#94715b':'#291c20',2.8)
    }
    path('M689 320 Q810 192 913 316 L883 495 Q850 555 800 610 Q744 557 702 490Z',
      grad(800,277,800,612,'#150717','#08040c','#5a0916','#ff5426'));
    for(let i=-12;i<=12;i++){
      const x=800+i*6;
      path(`M${x} 425 Q${x+i} 502 800 605`,null,i%2?'#ee451f59':'#380819a1',2)
    }
    pair(()=>{
      petal([0,301],[-31,483,41,495,0,613],[240,255,172,516,0,613],low,5);
      petal([43,280],[5,502,190,464,212,574],[189,338,228,444,212,574],low,4)
    });
    path('M720 354 Q800 250 880 354 C864 456 805 435 800 588 C796 450 726 447 720 354',
      grad(800,300,800,555,'#0b0510','#04040a','#240610','#9f0e1a'));
    for(let k=-4;k<=4;k++)path(`M${800+k*13} 412 Q${800+k*2} 494 800 582`,null,'#ab1a2345',2)
  }
  function side(f){
    const a=f===1?24:-6;
    petal([2,191],[75,248,245,396,212+f*12,223+a],[151,304,164,154,212+f*12,223+a],mid,7+f);
    petal([21,223],[34,411,263,495,282+f*9,331+a],[150,203,200,411,282+f*9,331+a],mid,21+f);
    petal([0,218],[41,471,206,422,227,560-a],[192,312,155,357,227,560-a],
      ['#200b17','#8e4035','#dc8553','#ffcf80'],14+f);
    petal([2,174],[-13,319,77,425,190,431+a],[73,267,142,215,190,431+a],mid,12+f)
  }
  function hood(){
    petal([802,171],[687,316,623,231,599,313],[780,337,617,387,599,313],mid,22);
    petal([801,169],[765,302,891,333,960,273],[855,243,884,275,960,273],pale,35);
    petal([803,158],[799,282,632,320,748,467],[974,393,711,313,748,467],pale,2);
    for(let j=-4;j<=4;j++){
      const x=800+j*4;
      stroke([800+j,164,x,186,x+j*4,209,x+j*8,226],j%2?'#5e3e38':'#d6b38d',2)
    }
  }
  function halo(){
    for(let j=0;j<3;j++)oval(800,257,254+j*3,156+j*2,null,['#944d30','#f5b765','#452124'][j],2);
    for(let i=0;i<115;i++){
      const a=i*PI*2/115,x=800+257*cos(a),y=257+158*sin(a);
      if(i%5)dot(x,y,i%3?'#65312a':ivory,4);
      else at(x,y,()=>{
        shape([-4,0,0,-9,4,0,0,9],dark,amber,2);dot(0,0,ivory)
      },1,1,a+PI/2)
    }
  }
  function wax(x,y,h,w){
    path(`M${x-w} ${y} q${w} 12 ${2*w} 0 l${-w*.8} ${h} q4 18 -5 11 Z`,
      grad(x,y,x,y+h,'#e09960','#945034','#ffae52'),'#4d2020',1.7);
    dot(x-1,y+h+4,ivory,2,5)
  }
  function digit(nodes){
    // Tapered phalanges, creases and a loop of red votive thread.
    for(let j=0;j<nodes.length-1;j++){
      const [x,y,r]=nodes[j],[u,v,z]=nodes[j+1],h=Math.hypot(u-x,v-y);
      at(x,y,()=>{
        const skin=grad(0,-r,0,r,'#fff5bc','#f6b870','#bd6941','#63302c','#230f1a');
        path(`M0 ${-r} L${h} ${-z} Q${h+z*1.7} 0 ${h} ${z} L0 ${r} Q${-r*1.45} 0 0 ${-r}`,skin,'#462026',2);
        stroke([2,-r+1,h*.61,-r*.58-z*.35,h,-z],ivory,2.2);
        if(j===nodes.length-2){
          shape([h*.12,-r*.54,h*.53,-r*.62,h+4,-2,h*.7,1,h*.16,1],'#f8d59a','#975940',1.7)
        }else{
          for(let k=0;k<4;k++){
            const a=h-9+k*3;
            stroke([a,-z*.55,a-4,0,a-2,z*.66],'#63262a91',1.7)
          }
        }
        if(j===1){
          for(let k=-1;k<=1;k++){
            const a=h*.27+k*4;
            stroke([a,-r-2,a-4,-2,a-1,r],dark,4);
            stroke([a,-r-2,a-4,-2,a-1,r],'#ae1220',2.8);
            dot(a-3,-r+4,'#ff6944',3,4)
          }
        }
      },1,1,Math.atan2(v-y,u-x))
    }
  }
  function palm(f){
    path('M55 57 Q209 -58 407 -138 L412 218 Q226 113 47 73Z',
      grad(151,-21,182,117,'#301417','#0b080e','#271114'),dark,6);
    for(let i=0;i<10;i++){
      const x=119+i*11;
      path(`M${x} -3 Q${x+42} 47 ${x+6} 101`,null,i%2?'#10080e':'#65382c',6)
    }
    for(let i=0;i<19;i++){
      const x=182+7*i,y=-22-3*i;
      stroke([x,y,x+15,y+27,x+11,y+38,x+4,y+26,x+24,y+10],i%3?'#5b3127':'#986039',2);
      stroke([x,86+i*2,x+10,68+i*2,x+4,72+i*2,x+15,83+i*2],'#713e27',2)
    }
    for(let i=0;i<11;i++)wax(97+i*6,14,47+n(i+9+f)*65,9);
    digit([[67,21,41],[117,-11,32],[146,-66,22],[187,-91,5]]);
    path('M-152 -1 Q-67 -30 52 -11 Q92 -14 107 -44 Q153 4 127 68 C62 109 -41 102 -116 60Z',
      grad(0,-17,0,91,'#ffed9e','#f29b4e','#ae5936','#4c1f20','#210d18'),'#592522',4);
    path('M-133 0 Q-44 -25 2 -9 Q49 -1 100 -32 Q41 32 -120 23Z',
      grad(0,-24,0,27,'#fff3ad','#ffab50','#c96834'));
    for(let j=0;j<10;j++){
      const x=-81+j*18;
      path(`M${x} 9 q-16 24 25 47`,null,'#71262183',2);
      dot(x,11,ivory,5)
    }
    for(let i=0;i<5;i++)wax(-97+i*39,64+18*sin(i*.75),7+18*n(i+f),5);
    for(let j=0;j<4;j++){
      path(`M${-94+j*8} 1 Q-4 ${13+j*6} 71 -8`,null,'#aa48228a',1.8)
    }
    for(let j=0;j<38;j++){
      const x=n(j)*183-105,y=n(j+45)*22;
      dot(x,y,j%3?'#8d2d211f':'#ffefac8b',3,3)
    }
    flash(0,-14,145,'#ff8e1d',.39,.51)
  }
  function fingers(){
    light(0,54,124,'#2a1017',.34,.34);
    for(let i=3;i>=0;i--){
      const x=-105+i*41,y=40+9*sin(i);
      digit([[x+26,y+22,24],[x-21,y+1,20],[x-41,y-17,14],[x-54,y-45+3*i,3]]);
      const u=x-27,v=y-11;
      if(i===1||i===3){
        path(`M${u} ${v} q-37 14 -5 25 q24 -28 34 -8 q1 22 -29 -12 l7 68`,null,'#770c1e',3);
        dot(u+6,v+68,'#de442a',4,5)
      }
      stroke([u,v,u+27,v+34,u+48,v+41],'#650e17',3)
    }
  }
  let art;
  function prepare(){
    if(art)return;
    const full=fn=>plate(800,450,fn);
    const flower=fn=>plate(360,330,()=>at(-440,0,fn));
    const hand=fn=>plate(300,174,()=>at(212,138,fn));
    art={back:full(sanctuary),halo:flower(halo),throat:flower(throat),
      wings:[-1,1].map(f=>flower(()=>at(800,0,()=>side(f),f,1))),
      hood:flower(hood),palm:[-1,1].map(f=>hand(()=>palm(f))),tips:hand(fingers)}
  }
  function handsAt(f,front,lift=0){
    at(800+433*f,546-lift,()=>c.drawImage(front?art.tips:art.palm[f>0?1:0],-212,-138,600,348),f,1)
  }
  function offering(t,q,tip){
    // The same clock drives the falling bead and the wavefront after impact.
    const phase=(t*.26)%1,fall=q>0?clamp(q*2.2):clamp((phase-.76)/.18);
    const age=q>0?clamp((q-.455)*1.84):((phase+.06)%1)*1.42;
    const pulse=1-clamp(age*4);
    if(fall<1){
      const swell=q?1:clamp(phase/.76);
      const y=mix(tip+12+64*swell,779,fall*fall),r=6+8*swell;
      const tail=mix(tip-20,y-25,clamp(fall*4));
      stroke([800,tail,800,y-6],'#c71c18',3);
      path(`M800 ${tail} Q798 ${y-17} ${800-r} ${y} Q800 ${y+r*2} ${800+r} ${y} Q802 ${y-17} 800 ${tail}`,
        grad(800,y-30,800,y+12,'#700616','#c2051c','#ff4916'),'#fc5025',2);
      oval(800,y,8,7,'#e70016');dot(795,y-6,ivory,4,6);dot(798,y+5,'#ffac62',6);flash(800,y,38,'#ff1320',.51)
    }
    flash(800,778,242,'#ff2417',.34+.4*pulse,.22);
    for(let i=0;i<3;i++){
      const a=(phase*2+i*.33)%1;
      fade(.6*sin(a*PI),()=>oval(800,780,20+a*177,3+a*20,null,'#fc8242',2))
    }
    flash(800,778,37,'#ff6526',.48+.49*pulse,1.6);
    for(let j=0;j<3;j++){
      const v=age-j*.12;
      if(v>0&&v<1)fade((1-v)**.68,()=>oval(800,781,3+v*222,2+v*23,null,j%2?amber:'#ff431c',2.4))
    }
    for(let j=0;j<24;j++){
      const x=800+sin(j+t*2)*n(j)*38;
      dot(x,789+j*4,j%3?'#fb412487':'#ffb64688',3+n(j+4)*21,2)
    }
  }
  function paint(t,glow,q){
    prepare();c.drawImage(art.back,0,0,1600,900);
    for(const [x,y,k] of candles)at(x,y,()=>{
      const dx=4*sin(t*3+x)+3*sin(t*6+y);
      flash(0,0,167,'#ff9626',.37+dx*.012);
      shape([0,4,-13,-7,-10,-22,dx,-49,12,-18,9,-4],'#ff9124',null);
      shape([0,3,-7,-6,dx,-31,7,-10],ivory,null);
      stroke([0,5,1,-6],dark,3)
    },k);
    const breath=sin(t*1.22),dy=2*round(3*breath-29*q),sy=1-.38*q;
    const show=img=>c.drawImage(img,440,0,720,660);
    at(0,-38*q,()=>show(art.halo),1,1-.21*q);
    at(0,dy,()=>{
      show(art.throat);
      art.wings.forEach((wing,j)=>{
        const a=(j?1:-1)*(.021*sin(t*1.22-.56)-.083*q);
        at(800,190,()=>c.drawImage(wing,-360,-190,720,660),1,1,a)
      });
      show(art.hood);
      flash(800,560,210,'#fe530d',.2+.055*breath+glow*.51);
      flash(800,186,134,'#acbdff',.13+.04*sin(t*.91))
    },1,sy);
    for(let f of [-1,1]){
      flash(800+f*427,528,164,'#ff8c23',.1+.028*sin(t*2+f),.43);
      flash(800+f*426,746,173,'#fc6920',(.125+.033*sin(t*1.5+f))*(1-q),.18)
    }
    if(q)light(800,778,342,'#07060d',.91*q,.27);
    fade(1-q,()=>offering(t,q,dy+sy*611));
    if(glow)flash(800,324,341,'#ff5319',glow*.45);
    for(let f of [-1,1]){
      const a=(t*.29+f*.23+1)%1;
      fade(sin(PI*a)*.79,()=>dot(800+f*566,637+80*a*a,amber,3,6))
    }
    motes(t,800,685,1480,642,63,'#f1ae62',1,.37)
  }
