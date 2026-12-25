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
    // Worn damask borders.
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
    for(let x of [367,1233])light(x,422,259,'#06040b',.8,1.46);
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
  function petal(root,left,right,palette,id,moving=false){
    function uv(t,s){
      const a=1-t,b=3*a*a*t,h=3*a*t*t,k=t*t*t;
      const x=a*a*a*root[0]+k*left[4],y=a*a*a*root[1]+k*left[5];
      return [x+b*mix(left[0],right[0],s)+h*mix(left[2],right[2],s),
              y+b*mix(left[1],right[1],s)+h*mix(left[3],right[3],s)]
    }
    const rim=(s,from=0,to=1)=>Array.from({length:38},(_,i)=>uv(mix(from,to,i/37),s));
    const base=rim(0),top=rim(1);
    const [x,y]=root,[u,v]=left.slice(4);
    shape(base.concat(top.slice().reverse()).flat(),grad(x,y,u,v,...palette),'#421b22',4);
    c.save();c.clip();
    for(let j=0;j<8;j++){
      const a=j/8,b=a+.14;
      const fill=['#ffda9a32','#72111515','#44132127','#18101d37','#e19a6020','#fff5c431','#ffffff11','#fffaba26'][j];
      if(moving){
        // Interpolate the cubic controls directly for the moving folds.
        // Avoid tessellating sixteen extra edges per petal on every frame.
        const p=(i,s)=>mix(left[i],right[i],s);
        c.beginPath();c.moveTo(x,y);
        c.bezierCurveTo(p(0,a),p(1,a),p(2,a),p(3,a),u,v);
        c.bezierCurveTo(p(2,b),p(3,b),p(0,b),p(1,b),x,y);
        c.fillStyle=fill;c.fill()
      }else shape(rim(a).concat(rim(b,1,0)).flat(),fill,null)
    }
    for(let j=0;j<(moving?54:84);j++){
      const t=n(j+id*123),s=n(j+id*37+4);
      const [x,y]=uv(t,s);
      dot(x,y,j%3?'#631c292c':'#ffecb05c',2+j%4,3);
      if(!moving||j%3===0)stroke([x,y,...uv(t+.046,s+.035)],j%2?'#60182234':'#fffcd536',1.6)
    }
    function vein(t0,t1,s0,s1,w,key){
      let p=[];
      const step=moving&&w<1.6?4:1;
      for(let j=0;j<=12;j+=step){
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
  function side(f,draw=petal){
    const a=f===1?24:-6;
    draw([2,191],[75,248,245,396,212+f*12,223+a],[151,304,164,154,212+f*12,223+a],mid,7+f);
    draw([21,223],[34,411,263,495,282+f*9,331+a],[150,203,200,411,282+f*9,331+a],mid,21+f);
    draw([0,218],[41,471,206,422,227,560-a],[192,312,155,357,227,560-a],
      ['#200b17','#8e4035','#dc8553','#ffcf80'],14+f);
    draw([2,174],[-13,319,77,425,190,431+a],[73,267,142,215,190,431+a],mid,12+f)
  }
  function hood(draw=petal){
    draw([802,171],[687,316,623,231,599,313],[780,337,617,387,599,313],mid,22);
    draw([801,169],[765,302,891,333,960,273],[855,243,884,275,960,273],pale,35);
    draw([803,158],[799,282,632,320,748,467],[974,393,711,313,748,467],pale,2);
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
  // The beam rotates about the calyx. Both pans stay level under gravity.
  function beam(){
    pair(()=>{
      path('M0 136 L214 136 Q371 183 469 126 L443 162 Q352 208 218 160 H0Z',
        grad(0,131,0,181,'#f4b968','#583332','#1c101c','#ac693a'),dark,6);
      path('M27 140 L214 140 Q369 188 466 129',null,amber,3);
      path('M195 140 Q365 121 444 146 Q341 69 229 139',null,'#ac693a',5);
      for(let i=0;i<10;i++){
        const x=322+i*12;
        stroke([x,157-i, x+3,150-i, x+7,157-i],'#e5a358',2)
      }
      for(let r of [15,10,5])oval(433,154,r,r,r===5?'#d44322':'#301821',r===10?amber:'#ab683c',3);
      dot(429,150,ivory,4)
    })
  }
  function pan(){
    const bronze=grad(-182,0,175,0,'#4b2421','#fec576','#9c4d29','#41212b','#23101a','#914627','#ffce79','#542523');
    for(let f of [-1,1])at(0,0,()=>{
      chain(0,-364,117,-253,14,'#bc7840');
      chain(117,-253,164,-2,14,'#cf8b49');
      path('M-1 -351 Q67 -240 117 -253 L104 -269 Q98 -225 124 -217',null,'#ae6440',3);
      jewel(117,-253,8,'#b52a26',1.6);
      for(let i=0;i<5;i++){
        const x=121+i*9,y=-247+i*51;
        dot(x-3,y,ivory,3,4);
        oval(x,y+4,5,4,null,'#cc8c4f',2)
      }
      path('M152 14 L177 -26 L184 -7 L195 -41 L197 -5 L153 30Z','#5c2b22','#bc783b',3)
    },f,1);
    oval(0,-362,10,13,null,'#efab52',4);
    path('M-180 0 Q-155 50 -46 53 L0 76 L46 53 Q155 50 180 0Z',bronze,dark,5);
    for(let i=-10;i<=10;i++){
      const u=i*15,v=44-i*i*.19;
      shape([u-7,13,u,v,u+7,13],i%2?'#301521':'#552222','#f2a353',1.6);
      dot(u,v-4,amber,3,4)
    }
    path('M-160 21 Q0 92 160 21',null,'#a05e39',4);
    oval(0,0,181,22,bronze,dark,4);
    oval(0,-4,181,21,'#441d20','#fac57a',4);
    oval(0,-4,170,16,'#190d14','#ba6434',3);
    oval(0,-4,143,12,'#7e2920','#522020',2);
    for(let j=0;j<85;j++){
      const x=168*cos(j*2.4),y=-4+17*sin(j*2.4);
      dot(x,y,j%3?'#58201a':ivory,4)
    }
    jewel(0,46,15,'#a8191f',1.65);
    stroke([-9,43,0,25,4,33],ivory,2)
  }
  // Ivory vertebrae and an open, empty rib cage.
  function body(){
    const bone=grad(-83,0,84,0,'#7d4234','#f7c48a','#ffeeb8','#ac6747','#fbdaa0','#7f4331');
    for(let i=0;i<16;i++){
      const v=-104+i*14,w=10+5*sin(i*.7);
      shape([-w,v-5,0,v-1,w,v-5,w-4,v+5,0,v+11,4-w,v+5],bone,'#482124',2);
      dot(-4,v+3,ivory,6,3)
    }
    for(let f of [-1,1])at(0,0,()=>{
      path('M3 -65 Q27 -91 70 -78 L94 -58 L77 -59 Q44 -77 5 -45Z',bone,'#482124',3);
      stroke([7,-64,38,-80,65,-77,88,-61],ivory,3);
      for(let i=0;i<7;i++){
        const v=-52+i*17,r=65+20*sin(i*.61),u=i<4?7:13+(i-4)*12;
        const d='M4 '+v+' C'+(r-9)+' '+(v-41)+' '+(r+39)+' '+(v+2)+' '+u+' '+(v+19);
        path(d,null,'#3f1a1c',15);
        path(d,null,'#a65d36',11);
        at(-1,-3,()=>path(d,null,bone,7));
        at(0,-5,()=>path(d,null,ivory,2));
        dot(u,v+15,ivory,4,3)
      }
    },f,1);
    shape([-15,-57,0,-48,15,-57,8,8,0,36,-8,7],bone,'#743322',3);
    stroke([-11,-53,-4,-28,0,21],ivory,3);
    for(let i=0;i<85;i++)dot(138*n(i)-69,134*n(i+45)-74,i%4?'#63201855':'#fff1be93',3,3)
  }
  function spirit(){
    for(let f of [-1,1])at(0,0,()=>{
      for(let i=0;i<6;i++){
        const y=i*14-12,u=110-i*10,v=-89+i*30;
        path('M18 '+y+' Q70 '+(y-3)+' '+u+' '+v+' Q'+(u-9)+' '+(v+58)+' 26 '+(y+24)+'Z',
          grad(25,y,u,v,'#221937','#375875','#7cb6b5','#ffe5a9'),'#171023',4);
        stroke([30,y+19,u-17,v+28,u,v],'#9ccdc7',2)
      }
    },f,1);
    path('M0 93 C-92 26 5 -50 -28 -114 Q57 -85 28 8 L49 -17 Q75 35 0 93Z',
      grad(0,-98,0,89,'#215383','#429396','#87ecdc','#fffaca'),'#74b6c7',3);
    path('M0 90 Q-37 44 7 -47 Q0 17 27 6 Q36 52 0 90','#e8fff0','#b9ffef',2);
    path('M-26 84 Q-101 32 -36 -43 Q-63 27 -26 84',null,'#8dd9d4',3);
    shape([0,-15,13,34,0,66,-13,34],'#285376','#fffecc',3);
    oval(0,34,4,10,ivory)
  }
  let art;
  function prepare(){
    if(art)return;
    const full=fn=>plate(800,450,fn);
    const flower=fn=>plate(360,330,()=>at(-440,0,fn));
    const emblem=fn=>plate(132,136,()=>at(132,136,fn));
    art={back:full(sanctuary),halo:flower(halo),throat:flower(throat),
      wings:[-1,1].map(f=>flower(()=>at(800,0,()=>side(f),f,1))),
      hood:flower(hood),beam:full(beam),pan:plate(212,244,()=>at(212,399,pan)),
      body:emblem(body),spirit:emblem(spirit)}
  }
  let lastFrame=0,lean=0;
  function scales(t,bias,q,render){
    // Dampen the beam only. Timing of the selection and payment is unchanged.
    const elapsed=t-lastFrame;
    lean=quiet||elapsed<=0||elapsed>.2?bias:mix(lean,bias,1-Math.exp(-13*elapsed));
    lastFrame=t;
    const tilt=round(4*sin(t*1.21)+lean*13);
    at(800,136,()=>c.drawImage(art.beam,-800,-154,1600,900),1,1,tilt/433);
    for(let f of [-1,1]){
      const x=800+433*f,y=500+f*tilt,hot=f===bias;
      at(x,y,()=>{
        const color=f<0?'#ff862d':'#60ebe9';
        c.drawImage(art.pan,-212,-399,424,488);
        flash(0,-4,183,'#ff8c23',hot?.54:.29,.25);
        fade(1-q,()=>{
          const v=-150+5*sin(t*1.32+f);
          flash(0,v,172,color,(hot?.45:.24)+.04*sin(t*1.8));
          c.drawImage(f<0?art.body:art.spirit,-132,v-136,264,272);
          flash(0,-9,120,color,.31,.19);
          for(let i=0;i<23;i++){
            const a=(t*.24+n(i))%1,u=98*(2*n(i+42)-1);
            fade(sin(PI*a)*.8,()=>dot(u+6*sin(t+i),-14-a*227,i%3?color:ivory,3,4))
          }
        })
      });
      if(q)render(f,x,y)
    }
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
  function paint(t,glow,q,bias,render){
    prepare();c.drawImage(art.back,0,0,1600,900);
    for(const [x,y,k] of candles)at(x,y,()=>{
      const dx=4*sin(t*3+x)+3*sin(t*6+y);
      flash(0,0,167,'#ff9626',.37+dx*.012);
      shape([0,4,-13,-7,-10,-22,dx,-49,12,-18,9,-4],'#ff9124',null);
      shape([0,3,-7,-6,dx,-31,7,-10],ivory,null);
      stroke([0,5,1,-6],dark,3)
    },k);
    scales(t,bias,q,render);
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
    motes(t,800,685,1480,642,63,'#f1ae62',1,.37)
  }
