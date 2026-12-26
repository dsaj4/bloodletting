// VIII. Wax and deep water. Break the symmetry in the distance, retain the sightlines.
// Light the table from two wells outside the jars. Only the surfaces near a flame move.
export default function edit({both,modify,replace,insert}){
  // Playback fix. Canvas interpolation can sample just outside the cropped 3D pass.
  // An old, larger heart pass must leave no colour beside the smaller shield.
  modify(both,'pen.putImageData(layer,0,0,0,0,tw,th);',[
    'pen.clearRect(tw,0,2,th+2);pen.clearRect(0,th,tw,2);',
    'pen.putImageData(layer,0,0,0,0,tw,th);'
  ].join('\n '));
  insert(both,'function backdrop(',choir,oculus,bracken,altarWax,flames);
  replace(both,backdrop);
  modify('opening','g.drawImage(setplate,0,0,512,288);','g.drawImage(setplate,0,0,512,288);flames(t);');
  modify('battle','g.drawImage(setplate,0,0,WIDTH,HEIGHT);\n waitingHand(0);',
    'g.drawImage(setplate,0,0,WIDTH,HEIGHT);flames(life);\n waitingHand(0);');
  modify('battle','g.drawImage(setplate,0,0,WIDTH,HEIGHT);\n flowView(left,t);',
    'g.drawImage(setplate,0,0,WIDTH,HEIGHT);flames(t);\n flowView(left,t);');
  modify(both,"'040306','09060c'", "'040306','08090e','100e15','17191f','242028','0e1016','171620','21232a','252932','383640','190d14','09060c'");
  modify(both,"'da2229','f83928','ff5332','ff7840','ffae69'", "'ce222b','ee352a','fa5b36','ff804b','ffaa6d'");
  modify(both,'q=.947*q-.105+.035*ny', 'q=.936*q-.126+.039*ny');
  // Split the diffuse plate into a black core and hard, chipped monochrome reflections.
  modify(both,'const spec=Math.min(238,Math.max(0,reflected*(.10+soot)))*protect;',[
    'const cove=abs(u)-.37*sin(v*.09)+.1*fleck;',
    'const shard=soft(v,16,26)*soft(v,94,36);',
    'const nick=soft(v,91,113)*soft(v,168,143);',
    'const flake=hilite(v,32,14)+hilite(v,68,22)+.61*hilite(v,130,33);',
    'const strip=abs(nx)-.042*sin(v*.079)-.023*drag;',
    'const reflect=hilite(strip,.338,.049)*shard+hilite(strip,.761,.018)*nick;',
    'reflected*=.8+.27*soft(cove,62,86);',
    'reflected+=cut*reflect*141+165*hilite(cove,80.7,.57)*flake;',
    'reflected+=126*hilite(v,24.6+2.1*drag,.89)*hilite(u,43,23);',
    'reflected+=foot*(166*hilite(v,175.74+.32*drag,.49)+77*hilite(v,172.43,.31))*(.48+flash);',
    'const frost=pow(clamp((reflected-34)/107),1.75);',
    'const spec=Math.min(244,Math.max(0,reflected*(.15+soot)+frost*28))*protect;'
  ].join('\n      '));
  modify(both,'m+=candle*(133*hilite(top,-2.81,.28)+39*hilite(top,-2.05,1.5)+49*hilite(top,5.6,.39))*worn;',
    'm+=candle*(177*hilite(top,-2.81,.43)+57*hilite(top,-2.05,1.5)+57*hilite(top,5.6,.51))*worn;');
  modify(both,'m=(m<51?m*.46:m<112?m*.77:m*1.05)*worn',
    'm=(m<51?m*.38:m<112?m*.68:m*1.27)*worn');
  modify(both,"rect(gradient(0,0,149,0,'#0605097C'",[
    "glow(17,131,43,42,'#944322',.127);glow(123,47,28,51,'#6c5463',.113);",
    "rect(gradient(0,0,149,0,'#0605097C'"
  ].join('\n    '));
}
function choir(){
  rect('#050407',0,0,512,288);
  glow(256,132,224,162,'#242332',.85);
  glow(250,143,93,109,'#36303B',.97);
  glow(257,175,53,37,'#823624',.57);
  // Sagging tracery. Each aperture hides a differently leaning second row of ribs.
  for(const sign of [-1,1])at(256,0,sign,1,()=>{
    for(let i=0;i<4;i++)at(i*12,23-i*13,1.03+i*.035,1,()=>{
      const arch='M0 13Q20 55 17 97L18 167H92V-22H0Z';
      fill('#0C0911',arch);line(i===0?'#493439':'#262332',.96,arch);
      line('#08060A',.64,'M1 13Q15 58 15 89L16 162');
      line('#71402B',.4,'M13 58L17 82V111');
    });
    for(let j=0;j<28;j++){
      const x=1+32*rnd(),y=147+44*rnd(),len=5+rnd()*31;
      fill('#0E0B12','M'+x+' '+(y-len)+'l-2 '+len+'v80h6V'+(y+1)+'Z');
      if(j%5===0)rect('#804028',x-1,y-7,.67,3.4);
    }
    glow(112,45,113,84,sign<0?'#683328':'#36394E',.81);
    glow(120,29,56,43,sign<0?'#974022':'#77312F',.53);
    for(let j=0;j<6;j++)at(122,-26,1+j*.06,1+j*.04,()=>{
      const ribs='M-70 110L-69 85Q-63 36 0 0Q53 23 68 83L69 113';
      line('#08060B',4.6,ribs);
      line(j%2?'#2A1921':'#31212A',.91,ribs);
      line('#110D14',1.1,'M-64 82Q-63 43 -44 36M57 55Q66 66 67 92');
    });
    for(let j=0;j<107;j++){
      const x=rnd()*232,y=rnd()*119,r=rnd()*14;
      line(j%6?'#05050886':'#7F513726',.32+.75*rnd(),'M'+x+' '+y+'l'+r+' '+(-r*.89));
    }
    glow(230,141,53,89,'#85401D',.5);
    glow(214,180,65,80,'#D84414',.38);
    glow(192,94,51,77,sign>0?'#262337':'#4B1A1B',.4);
    // Ink columns fade into smoke instead of crossing a flat horizon.
    for(let i=0;i<17;i++){
      const x=170+rnd()*74;
      fill('#09060A4F','M'+x+' 202l'+(rnd()*4-2)+' -116 4 -12 4 136Z');
    }
  });
  rect(gradient(0,137,0,213,'#05040700','#08040944','#080509EE'),0,137,512,77);
}
function oculus(){
  // A dim, pierced censer with offset ribs. Its empty centre is a slit, not an actor.
  at(256,0,1,1,()=>{
    for(const s of [-1,1])at(0,0,s,1,()=>{
      const r=s>0?14:12;
      for(let j=0;j<8;j++){
        const x=r*(1-j*.09),y=j*4.73;
        ring('#080608',1.48,x,y,j%2===1?.73:1.57,3.45);
        ring('#67422F',.68,x,y,j%2===1?.69:1.59,3.31,2.35,4.34);
      }
      const shadow='M0 0H5L3 20L9 32L18 28L14 39L12 48L5 56L0 76Z';
      fill('#0B070B',shadow);
      line('#543123',1.1,'M3 11L2 24 9 34 15 30 12 42 9 49 5 53 0 70');
      fill('#3F1D1D','M0 26Q14 38 1 55L0 58Z');
      fill('#150B11','M0 32Q8 39 0 54Z');
      line('#99542C',.65,'M2 22L4 29 10 39 13 37M6 47L2 56 1 63');
      line('#613923',.84,'M2 27Q3 36 9 39L13 35 21 23 17 35 12 39M4 50Q9 54 17 38');
      line('#B06C39',.46,'M12 39L16 36 19 31M9 42L8 47 5 49M2 16V21');
      for(let j=0;j<5;j++){
        const y=34+6*j;
        line('#815136',.63,'M'+(7-.87*j)+' '+y+'l2 -1');
      }
      line('#0B090C',1.28,'M18 38Q18 48 14 61L12 66');
    });
    fill('#7C2B19','M0 33L2 42L0 50L-1 43Z');
    rect('#C84D22',-.12,38,.53,4);
    line('#6F4634',.73,'M0 7V25M0 64V76');
    oval('#572421',0,78,1.11,1.67);
  });
}
function bracken(sign){
  at(sign===1?0:512,0,sign,1,()=>{
    const old=seed;seed=sign===1?337:1348;
    // A dry, tapering stroke follows an arc. Never repeat the same branching silhouette.
    const root=(pts,r,side=1)=>{
      const contour=[],lower=[];
      for(let j=0;j<pts.length;j++){
        const [x,y,w]=pts[j],a=pts[Math.max(0,j-1)],b=pts[Math.min(pts.length-1,j+1)];
        const n=Math.hypot(b[1]-a[1],b[0]-a[0])||1;
        const u=-(b[1]-a[1])/n*r*w,v=(b[0]-a[0])/n*r*w;
        contour.push([x+u,y+v]);lower.push([x-u,y-v]);
      }
      const d=path=>'M'+path.map(p=>p.join(' ')).join('L');
      fill('#070508',d(contour.concat([...lower].reverse()))+'Z');
      const lit=side>0?contour:lower;
      line('#29141A',.9,d(lit));
      for(let j=1;j<pts.length;j++){
        const a=lit[j-1],b=lit[j];
        line(j%3===0?'#733721':'#4B2420',.35+rnd()*.43,d([a,[a[0]+.64*(b[0]-a[0]),a[1]+.64*(b[1]-a[1])]]));
      }
    };
    root([[0,12,1],[24,40,.8],[31,71,.58],[22,88,.42],[6,96,.24],[2,109,.12],[12,119,.01]],12);
    root([[35,-9,1],[30,23,.68],[37,47,.55],[47,59,.33],[62,61,.21],[80,45,.045]],10,-1);
    root([[3,94,1],[15,111,.56],[16,128,.36],[9,139,.25],[0,133,.04]],8,-1);
    for(let j=0;j<4;j++){
      const x=29+j*7.4,y=4+rnd()*22;
      root([[x,-3,.9],[x+1,y,.65],[x-6,y+19,.47],[x-3,y+29,.23],[x+7,y+43,.04]],4.7,j%2?1:-1);
    }
    for(let j=0;j<3;j++){
      const x=162+j*8.4,k=rnd()*10;
      root([[x,-4,1],[x+18,14+k,.84],[x+21,29+k,.53],[x+15,39+k,.37],[x+11,38+k,.1]],4.4,-1);
    }
    root([[227,-12,1],[204,18,.78],[197,38,.56],[204,51,.43],[218,58,.26],[221,73,.2],[211,83,.04]],7.7);
    root([[239,93,.99],[237,59,.68],[223,37,.31],[211,27,.21],[202,29,.01]],6.5);
    if(sign<0)root([[18,23,1],[12,44,.54],[21,54,.37],[38,57,.21],[47,65,.12],[45,75,.01]],8);
    for(let j=0;j<19;j++){
      const x=12+rnd()*69,y=10+rnd()*72;
      hatchRun(x,y,2.81,-6.3,4,1,.74,'#050409A6',.75);
    }
    seed=old;
  });
}
function altarWax(){
  for(const sign of [-1,1])at(sign===1?0:512,0,sign,1,()=>{
    // Drips and short shards sit on the nearer ledge. The near hands interrupt this plane.
    glow(29,194,45,13,'#7B2D11',.39);
    fill('#10090D','M0 194L19 189 26 191 36 188 56 190V211H0Z');
    line('#59251B',1,'M7 194L19 192 27 193 37 191 52 193M12 198L39 197');
    for(let j=0;j<12;j++){
      const x=13+rnd()*32,y=187+rnd()*10;
      oval('#45201A',x,y,1+rnd()*5,.62+rnd());
      rect('#7D3E23',x-1,y-.41,rnd()*2.4+.56,.56);
    }
    for(let j=0;j<4;j++){
      const x=4+j*8.3;
      line('#391819',1.34,'M'+x+' 198l1 11 -2 4');
      rect('#60271F',x+1,198,1,rnd()*6);
    }
  });
}
function flames(t){
  const time=Math.floor(t*12)/12;
  for(const [x,y,m] of [[34,162,.95],[24,182,.68],[478,151,.94],[487,183,.62]]){
    const p=x+time*7.16,f=sin(p)+.52*cos(p*2.7);
    at(x,y,m,m,()=>{
      glow(0,-5,21,36,'#E76517',.146+.034*f);
      glow(0,-4,7,16,'#FF8123',.34+.07*f);
      const tip=1.5*sin(p*.74),h=-12.83-1.07*f;
      fill('#B94712','M-1 -1Q-3 -3 -2 -7L'+tip+' '+h+'Q.4 -10 2 -6Q3 -1 -1 -1Z');
      fill('#E79931','M-1 -1Q-2 -3 0 -9L1.4 -4 1 -2Z');
      rect('#FFD883',-.6,-5,.86,2.61);
      for(let i=0;i<4;i++){
        const q=(1+(time*.39+hash(i,x,4)))%1;
        rect(q>.6?'#673422':'#9C5130',3*sin(p*.34+i*1.7)+q*5,-9-q*30,.64,.87);
      }
    });
  }
  for(let j=0;j<43;j++){
    const k=hash(j,1,536),life=(time*(.067+k*.042)+hash(j,7,71))%1;
    const cx=j%3===0?256+(k-.5)*38:j%3===1?137+(k-.5)*178:374+(k-.5)*176;
    const x=Math.round(cx+3*sin(life*7+j)),y=Math.round(126-135*life);
    rect(j%4?'#724328A8':'#B7743BA9',x,y,j%2?.53:.82,.83);
  }
}
function backdrop(){
  const k=[settings.space,settings.wood,settings.ornament,settings.pitch,state.yaw].join('/');
  if(k===sceneryKey)return;
  const prev=g;g=wood;
  g.setTransform(3,0,0,3,0,0);g.lineJoin='round';seed=714;
  choir();
  roots(1);roots(-1);bracken(1);bracken(-1);oculus();
  tallow(34,162,.95);tallow(24,182,.68);tallow(478,151,.94);tallow(487,183,.62);
  altarWax();grainWood();altarLight();
  glow(254,236,37,28,'#FC7419',.16);
  for(const d of [-1,1])at(256,0,d,1,()=>{
    glow(187,241,54,17,'#D95E1D',.27);
    for(let j=0;j<39;j++){
      const x=138+rnd()*94,y=239+rnd()*26;
      rect(j%3?'#5724149D':'#D87129A9',x,y,rnd()*9+1,.61);
    }
    for(let j=0;j<11;j++){
      const y=235+j*2.79,x=4+rnd()*7;
      line(j%3?'#2F1110':'#B2511E',.57,'M'+x+' '+y+'l'+(10+rnd()*29)+' '+(.41-rnd()*.77));
    }
    glow(103,265,78,6,'#C3571E',.23);
  });
  scratchCircle(right);scratchCircle(left);
  rect(gradient(0,202,512,202,'#03020474','#05040703','#09050900','#03020409','#03020458'),0,0,512,288);
  g=prev;sceneryKey=k;
}
