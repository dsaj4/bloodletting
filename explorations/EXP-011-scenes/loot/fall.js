/* Post-battle diorama. Orthographic camera orbits a fixed table. Vessel
   points are in the bottle frame, in real units, with y measured upwards.
   The optional shot shares the combat model via the offline source snapshot. */
const Fall=(()=>{
  const {gradient}=Spill;
  const black='#07060c',silver='#d5cec0',steel='#6e6265',umber='#493033';
  const hit=2.46,land=2.70,ready=6.52;
  const mesh=BottleLens.enabled;
  const top=555,half=elite=>mesh?BottleLens.radius(elite):elite?265:225,depth=101;
  const lerp=(t,a,b)=>ease((t-a)/(b-a));
  const tick=(n)=>noise(n*11.78+302);
  const screen=document.createElement('canvas');
  screen.width=800;screen.height=450;
  const layers={};
  function tile(id,w,h,scale,x,y,draw){
    if(layers[id])return layers[id];
    const old=c,v=document.createElement('canvas');
    v.width=w;v.height=h;
    try{
      c=v.getContext('2d');c.scale(scale,scale);c.translate(x,y);
      c.lineJoin='round';c.imageSmoothingEnabled=false;draw()
    }finally{c=old}
    return layers[id]=v
  }
  function polygon(points,fill,edge,width){
    shape(points.flat(),fill,edge,width)
  }
  // Each projected face has its own two independent texture axes.
  function face([x,y],u,v,draw){
    c.save();
    c.transform(u[0]-x,u[1]-y,v[0]-x,v[1]-y,x,y);
    draw();c.restore()
  }
  function wash(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function rock(t){
    const u=clamp((t-1.29)/(hit-1.29));
    const heel=-.053*sin(PI*lerp(t,.89,1.48));
    const rebound=(start,length,h)=>{
      const p=clamp((t-start)/length);return 4*p*(1-p)*h
    };
    return heel+PI*.5*(u*.13+u*u*.23+u*u*u*.64)
      -rebound(hit,.247,.085)-rebound(hit+.247,.121,.018)
  }
  function camera(t,elite){
    const r=half(elite);
    const k=lerp(t,.19,1.61),u=lerp(t,1.30,3.76),a=lerp(t,1.18,2.68);
    const j=Math.max(t-hit,0),impact=sin(j*55)*exp(-j*10)*(1-lerp(j,.35,.61));
    const phi=.027+.137*k+.531*u,tilt=.134+.079*k+.369*u+(mesh?(13.9*PI/180-.134)*(1-k):0);
    const sx=cos(phi),sz=sin(phi),h=cos(tilt),v=sin(tilt);
    const follow=lerp(t,1.42,2.26)*(1-lerp(t,2.25,3.63));
    const start=boards?.[1].cast;
    const scale=(start?mix(start.unit/BottleLens.unit,.948,k):.948)
      +.229*k-.177*u-.11*follow-(mesh?(.068+.059*Number(elite))*follow:0);
    // The framing target travels from the gap to the broken rim, then to the wet wood.
    const endX=461-cos(.695)*(r+top);
    const endY=211+cos(.582)*r-sin(.582)*sin(.695)*(r+top);
    const x=(start?mix(start.x,1157,k):1157)-443*k-410*a+(endX-304)*u+impact*5+62*follow;
    const y=(start?mix(start.y+start.unit*BottleLens.foot*h,766,k):766)
      +29*k-202*a+(endY-593)*u+impact*17+(elite?217:193)*follow;
    const P=(X,H,Z)=>[x+scale*(sx*X-sz*Z),y+scale*(v*(sz*X+sx*Z)-h*H)];
    // Coordinates of the table are authored in its final projection.
    const table=(X,Y,H=0)=>{
      const dx=X-endX,dy=(Y-endY)/sin(.582);
      return P(cos(.695)*dx+sin(.695)*dy,H,cos(.695)*dy-sin(.695)*dx)
    };
    const onTable=draw=>face(table(0,0),table(1,0),table(0,1),draw);
    return {P,table,onTable,scale,phi,tilt,u}
  }
  function chamber(){
    wash(0,0,1600,900,black);
    light(823,283,997,'#4d3444',.48,.6);
    for(let i=0;i<1170;i++){
      const x=tick(i)*1600,y=tick(i+9)*785;
      const n=tick(i+113)*111;
      shape([x,y,x+n,y+n*.88,x+12,y+13],i%5?'#0b071172':'#60455618',null)
    }
    for(let j of [-1,1])at(800,0,()=>{
      shape([804,-4,355,-3,623,139,713,329,756,566,815,653],'#08060e',null);
      stroke([311,-30,438,57,609,136,683,277,701,469],'#3d282f',3);
      chain(495,-10,683,315,24,'#34252d')
    },j,1);
    blot(827,753,1160,305,.94)
  }
  function deck(){
    wash(-2080,-556,4800,1350,'#261620');
    for(let j=0;j<10;j++){
      const y=-556+135*j;
      wash(-2080,y,4800,134,gradient(0,y,0,y+134,'#64402d','#402323','#412422','#1b111b'));
      for(let i=0;i<503;i++){
        const x=-2022+tick(i*5+j*800)*4297,b=y+tick(i+j*519)*124,d=27+253*tick(i*2);
        shape([x,b,x+d*.69,b+2,x+d,b+tick(i)*5,x+d*.46,b+6],i%4?'#160d189f':'#d88a4e5a',null)
      }
      stroke([-1950,y+2,2440,y+2],'#bb8054',4);
      stroke([-1950,y-3,2450,y-3],black,10)
    }
    for(const x of [-750,0]){
      blot(x,33,667,553,.94);
      for(let i=0;i<4;i++)oval(x,0,345+i*9,278+i*7,null,i%2?'#75482f':black,7);
      for(let i=0;i<72;i++){
        const a=i*PI/36;
        stroke([x+352*cos(a),284*sin(a),x+374*cos(a),302*sin(a)],'#a76738',6)
      }
      light(x,51,530,'#9d5236',.43,.82)
    }
    for(const z of [480,532,696,725]){
      stroke([-1970,z,2150,z],black,18);stroke([-1970,z-4,2150,z-4],'#aa7543',4)
    }
    for(let i=-41;i<47;i++){
      const q=i*52;
      stroke([q,539,q+26,654,q+52,539],black,10);
      stroke([q,556,q+26,670,q+52,556],'#835339',4)
    }
    for(let i=-2;i<3;i++)blot(i*869,782,629,309,.82)
  }
  function background(cam,t,elite){
    wash(0,0,1600,900,black);
    if(cam.u<1){
      c.drawImage(tile('room',800,450,.5,0,0,chamber),0,0,1600,900);
      const ground=tile('desk',2400,676,.5,2080,556,deck),P=cam.P;
      face(P(0,0,0),P(1,0,0),P(0,0,1),()=>{
        c.drawImage(ground,-2080,-556,4800,1352)
      });
      const [ex,ey]=P(0,0,772);
      const angle=Math.atan(Math.tan(cam.phi)*sin(cam.tilt));
      at(ex,ey,()=>{
        wash(-3700,0,7400,240,gradient(0,0,0,101,'#49232a','#170f18',black));
        for(let i=-26;i<26;i++){
          const x=i*81;
          stroke([x,8,x+8,24,x+24,21,x+36,40,x+68,18,x+80,18],'#6b4234',4);
          stroke([x,13,x+24,25,x+35,46,x+70,24,x+81,24],black,4);
          if(i%2)jewel(x+36,32,6,'#794a31')
        }
        stroke([-2400,2,2400,2],'#96604a',3);
        blot(0,131,2368,141,.97)
      },1,1,angle);
      motes(t,743,590,1440,585,44,'#c9a783',.43,.44)
    }
    const mat=lerp(t,1.34,2.42);
    if(cam.u<1&&mat>0)wash(0,0,1600,900,'rgba(6,4,10,'+(mat*.55+.45*lerp(t,3.04,3.76))+')');
    if(mat>0)cam.onTable(()=>fade(mat,()=>Spill.wood(elite)))
  }
  function spine(r,h){
    return [[-r+28,0],[r-28,0],[r-6,11],[r,52],[r,h-54],[r-13,h-14],[r-38,h],
      [-r+38,h],[-r+13,h-14],[-r,h-54],[-r,52],[-r+6,11]]
  }
  function star(x,y,scale=1){
    at(x,y,()=>{
      for(let i=0;i<4;i++)at(0,0,()=>{
        shape([-6,-3,-11,-15,-5,-18,0,-29,8,-17,11,-12,6,0],'#926347',black,3);
        shape([-5,-9,0,-27,2,-11,-3,-8],iv,null)
      },1,1,i*PI/2);
      jewel(0,0,7,'#ae2e31')
    },scale)
  }
  function bevel(r,elite){
    const b=r-8;
    for(const f of [-1,1])at(0,0,()=>{
      shape([b-65,-464,b-26,-473,b-4,-449,b,-414,b,-61,b-14,-17,b-115,-13,b-69,-30,b-38,-48,b-27,-187,b-40,-375],gradient(b-44,0,b+9,0,'#77696e38','#090a11','#574c53','#18141e'),null);
      shape([b-157,-448,b-86,-449,b-111,-321,b-127,-308,b-158,-220,b-142,-350,b-178,-288],'#877c8722',null);
      for(let i=0;i<69;i++){
        const x=b-11-tick(i+87)**2*53,y=-408+tick(i+1)*292;
        const h=13+tick(i*10)*62;
        shape([x,y,x+tick(i+22)*5,y+10,x-2,y+h,x-7,y+11],i%4?'#98889217':'#eadbbd46',null)
      }
      for(const [col,w] of [[black,20],['#706870',11],['#cec0a6',5],['#211e2c',2.3]]){
        stroke([b-64,-463,b-40,-463,b-16,-439,b-12,-386,b-13,-56,b-28,-26,b-105,-22,-1,-26],col,w)
      }
      for(let i=0;i<11;i++){
        const y=-396+i*32;
        stroke([b-24,y,b-21,y+13,b-19,y+37],i%3?'#756260':silver,2.2);
        if(i%3===0)stroke([b-12,y+6,b-4,y+19,b-8,y+44],black,6)
      }
      stroke([b-14,-145,b-15,-66,b-33,-30,b-120,-26],'#f1e6cd',3.7);
      stroke([b-80,-450,b-40,-448,b-26,-425],'#f1d6ae',6);
      // Hooked clamps, raised ridges and a ceramic cross on each shoulder.
      const n=125;
      shape([n-19,-484,n+6,-513,n+18,-485,b-48,-470,b-21,-489,b-27,-463,b-8,-434,b,-401,b-26,-384,b-33,-412,b-86,-449,n-32,-464],
        gradient(0,-503,0,-395,'#bba496','#231e29','#514652','#100b14'),black,8);
      stroke([n-20,-485,n+9,-488,b-48,-461,b-19,-475,b-24,-455,b-8,-420],silver,4);
      stroke([n-23,-477,b-61,-457,b-37,-440,b-26,-402],'#100b11',9);
      stroke([n-31,-477,b-53,-454,b-33,-427,b-28,-408],'#947977',2);
      star(b-55,-409,1.03);
      for(const y of [-69,-239,-352]){
        oval(b-14,y,6.4,8,black,'#655861',2);oval(b-14,y-3,3,2,iv)
      }
      shape([b-77,-31,b-35,-37,b-7,-77,b-2,-47,b+12,-11,b-17,-13,b-48,-1],black,steel,4);
      stroke([b-60,-27,b-28,-34,b-8,-59],'#a29588',3);
      if(elite)for(let j=0;j<3;j++)jewel(b-33,-313+j*34,6,'#c3853f');
    },f,1);
    stroke([-r+48,-12,0,-14,r-52,-13],'#90847a',4)
  }
  // A cut plane in gravity coordinates crosses the body. Solve for its
  // height so the same area of wine remains as the rectangular vessel tips.
  function waterline(angle,r,fill){
    const dx=abs(sin(angle))*2*r,dy=abs(cos(angle))*411;
    const a=Math.max(dx,dy),b=Math.min(dx,dy);
    const level=fill<=b/(2*a)?sqrt(2*a*b*fill):a*fill+b/2;
    return level+(r+23)*sin(angle)+239*cos(angle)-(dx+dy)*.5
  }
  function slosh(r,q,t,fill,stamp){
    const w=waterline(q,r-23,fill),a=lerp(t,1.03,2.39);
    const wave=stamp?4:6+11*a+8*sin(t*3)*a;
    c.save();c.translate(r,0);c.rotate(-q);
    const y=x=>-w+wave*(sin(x*.022+t*5.9)+.31*sin(x*.052+t*12.2));
    let rim=[];
    for(let x=-620;x<=707;x+=6)rim.push(x,y(x));
    shape([...rim,710,214,-620,216],gradient(0,-w,0,-w+175,'#e02432','#890922','#510b21','#210613'),null);
    stroke(rim,'#52051a',7);
    stroke(rim.map((v,i)=>i%2?v+4:v),'#f34044',3);
    for(let i=0;i<88;i++){
      const x=-544+tick(i+44)*1176,v=y(x)+tick(i*3)*48;
      stroke([x,v,x+tick(i+17)*39,v+2],i%3?'#780619':'#ff864879',2.5)
    }
    for(let j=0;j<14;j++){
      const x=((tick(j+31)*962+t*51)%962)-472,h=y(x);
      oval(x,h+6,7*tick(j)+1,4,'#750d21','#db353b',1.6)
    }
    c.restore()
  }
  // Snapshot only the two visible loadouts before loot can change the pack.
  let boards=null,lastFrame;
  function mount(data){
    if(!mesh||!data)return;
    const heart=document.createElement('canvas');
    heart.width=data.heart.width;heart.height=data.heart.height;
    heart.getContext('2d').putImageData(data.heart,0,0);
    return {...data,heart}
  }
  function prepare(hero,opponent,cast,last){
    lastFrame=mesh&&last;
    boards=[hero,opponent].map((a,i)=>({
      cast:mount(cast?.[i]),
      heart:Temple.heart(a.heart),box:BL.bottles[a.bottle],
      slots:a.items.filter(p=>p.x).map(p=>{
        const [w,h]=BL.dimensions(p);
        return [p.n,p.x+(w-1)/2,p.y+(h-1)/2,p]
      })
    }));
    if(mesh){
      BottleLens.clear();
      delete layers.fallenfalse;
      delete layers.fallentrue
    }
  }
  function racks(player,elite,r,t,hideGrid=false){
    const board=boards?.[player?0:1];
    const xx=board?.box.w||(elite?7:5),yy=board?.box.h||(elite?4:5);
    const pitch=(r-32)*2/xx,high=388/yy;
    const slots=board?.slots||(player?[[1,1,1],[5,2.5,3],[2,4,2]]:elite?
      [[15,1,4],[16,7,4],[1,4,4],[6,3.5,2],[11,5,2],[14,1.5,1],[1,6,1]]:[[1,2,5],[1,4,5],[1,3,3]]);
    if(!hideGrid)for(let j=0;j<=yy;j++){
      const y=-32-high*j;
      stroke([32-r,y,r-32,y],black,4);stroke([33-r,y+2,r-33,y+2],'#76617269',1.7)
    }
    if(!hideGrid)for(let j=0;j<=xx;j++){
      const x=32-r+j*pitch;
      stroke([x,-426,x,-35],black,4);stroke([x+2,-428,x+2,-33],'#a880753e',1.6)
    }
    if(player||t<1.51)fade(player?1:1-lerp(t,.87,1.51),()=>{
      for(const [n,i,j,p] of slots){
        const x=(i-(xx+1)/2)*pitch,y=-32-(j-.5)*high,wide=n===5||n===6||n===14;
        if(p){
          const size=Math.min(pitch,high),id=BL.cards[n].id;
          oval(x,y+size*.39,size*.51,10,'#140817c9','#50404a',2);
          at(x,y,()=>vessel(id,0,0,size*(BL.cards[n].wide?1.82:1.13),.12,.27),BL.direction(p)||1,1,BL.dimensions(p)[1]===2?PI/2:0);
          continue
        }
        oval(x,y+pitch*.39,pitch*(wide?.84:.53),12,'#140817c9','#50404a',2);
        if(n>14){
          // The two smaller altar fittings are read as silhouettes.
          at(x,y,()=>{
            shape([-18,20,-19,-13,0,-30,19,-13,18,20],'#211322','#84645a',4);
            if(n===15)star(0,-6,.52);else oval(0,-4,10,12,black,copper,3)
          })
        }else vessel('VSL-'+String(n).padStart(4,'0'),x,y,wide?pitch*1.95:pitch*1.13,.12,.27)
      }
    })
  }
  const fracture=[
    [-91,-367,-34,-311,-53,-269,8,-208,31,-214,65,-175,42,-126,125,-89,102,-65,189,-40],
    [8,-208,58,-265,103,-260,86,-317,141,-382,166,-444],
    [8,-208,-25,-198,-62,-157,-128,-161,-153,-91,-220,-54],
    [-34,-311,2,-327,-8,-384,-48,-420,-27,-461],
    [42,-126,17,-136,-44,-73,-21,-35,-34,-9],
    [-53,-269,-113,-263,-153,-318,-200,-324], [103,-260,146,-223,200,-213],
    [-128,-161,-138,-189,-164,-208,-217,-191],
    [86,-317,46,-305,64,-342,59,-378],[125,-89,138,-121,183,-132,177,-151]
  ];
  function crazing(t){
    const step=lerp(t,.16,.99),flashAt=1-lerp(t,.22,.81);
    for(let i=0;i<fracture.length;i++){
      const j=clamp((step*1.53-i*.098))*1.02,list=fracture[i];
      const path=list.slice(0,2*Math.floor(j*list.length*.5));
      if(path.length<4)continue;
      stroke(path,black,6);
      stroke(path.map((v,k)=>k%2?v-2:v),i%2?'#a79691':'#94818d',2.25);
      if(flashAt)fade(flashAt,()=>stroke(path,'#ff6353',3.2))
    }
    if(step>.24)shape([-52,-269,8,-208,-24,-197,-16,-224],black,'#735667',3)
  }
  function windowPane(player,elite,r,q,t){
    const shell=spine(r-5,473).map(([x,h])=>[x,-h]).flat();
    shape(shell,gradient(-r,-301,r,-119,'#171219','#14131e','#0e0b11','#18121c','#09070e'),'#8c7c74',5);
    c.save();c.clip();
    light(-41,-389,337,'#686070',.27,.92);light(0,-45,r,'#9d4c44',.22,.63);
    racks(player,elite,r,t);
    slosh(r,q,t,player?.137:.154+.245*lerp(t,.47,1.82)-.204*lerp(t,hit+.18,4.75),player);
    if(player){
      stroke([0,-520,0,-271],'#5d0b22',10);stroke([-1,-515,-1,-271],'#cd172d',4)
    }
    const gleam=-r+63+56*sin(Math.min(t,4.9)*.56);
    shape([gleam,-480,gleam+79,-488,gleam+33,-357,gleam+5,-372,gleam-62,-127],'#ffecc816',null);
    for(let j=0;j<82;j++){
      const x=tick(j+69)*r*2-r,y=-475+tick(j+12)*452;
      stroke([x,y,x-11,y+7],j%5?'#0907106e':'#c1afa830',1.9)
    }
    if(!player)crazing(t);
    c.restore();
    c.drawImage(tile('bevel'+r,2*r+100,598,1,r+50,559,()=>bevel(r,elite)),-r-50,-559);
    if(!player){
      flash(7,-215,357,'#ff2f21',.61*(1-lerp(t,.12,.77)));
      flash(26,-384,r*1.7,'#fd5437',.47*(1-lerp(t,hit,hit+.25))*lerp(t,2.41,hit))
    }
  }
  function neck(P,t,player,q){
    const strip=(h,b,d,start=0,end=PI*2)=>{
      let out=[];
      for(let i=0;i<=48;i++){
        const a=mix(start,end,i/48);
        out.push(...P(b*cos(a),h,d*sin(a)))
      }
      return out
    };
    const ring=(h,b,d,color,col,lw)=>{
      const p=strip(h,b,d);
      shape(p,color,col,lw)
    };
    const [a,b]=P(0,486,0),[u,v]=P(0,top,0);
    const metal=gradient(a,b,u,v,'#261e2e','#5a5357','#191721','#8a7a74','#14101a');
    const side=(low,hi,r1,r2)=>{
      const path=[...strip(low,r1,r1*.85,0,PI),...strip(hi,r2,r2*.85,PI,0)];
      shape(path,metal,black,7)
    };
    ring(469,128,111,black,black,10);side(469,523,126,117);
    for(let k=0;k<3;k++){
      const h=493+k*21;
      side(h-6,h+10,127,126);
      stroke(strip(h+6,127,111,.08,3.09),k===1?'#aa7958':'#c7b4a6',4);
      stroke(strip(h,126,111,.45,2.92),'#493b42',4);
      if(k===1)for(let j=0;j<9;j++){
        const angle=.24+j*.329,x=126*cos(angle),z=115*sin(angle);
        polygon([P(x,h-7,z),P(x-7,h,z+3),P(x,h+9,z),P(x+7,h,z-1)],'#c19056',black,2)
      }
    }
    ring(top,128,118,gradient(a,b,u,v,'#3f2733','#ba9b87','#9f9084'),black,7);
    ring(top,116,105,'#161320',steel,4);
    ring(top,103,95,'#07060e','#302430',3);
    stroke(strip(top,124,114,2.6,5.74),'#e3dbc6',5.3);
    stroke(strip(top,119,108,.51,2.23),'#77616a',4);
    stroke(strip(top,125,115,2.05,2.65),'#fff2d3',4);
    if(q>1.04){
      const k=lerp(q,1.04,PI/2);
      fade(k,()=>{
        polygon([P(45,top,70),P(15,top,19),P(32,top,-34),P(51,top,-78),P(87,top,-50),P(118,top,-13),P(106,top,40)],'#4b0918',null);
        polygon([P(75,top,92),P(53,top,51),P(46,top,69),P(38,top,41),P(66,top,34),P(92,top,63)],'#694448',black,3);
        stroke([...P(75,top,94),...P(53,top,51),...P(47,top,69)],'#e4b69a',3.1)
      })
    }
    if(player){
      stroke([...P(0,537,0),...P(0,569,0)],'#901128',11);
      stroke([...P(0,537,0),...P(0,569,0)],'#ed273a',4)
    }
  }
  function bottle(cam,t,elite,player=false){
    const q=player?0:rock(t),pivot=half(elite)*(q<0?-1:1),r=abs(pivot);
    const cast=boards?.[player?0:1].cast;
    const follow=cast&&player?1-lerp(t,.19,1.31):0;
    let shift=player?-752:0;
    if(follow)shift=mix(shift,(cast.x-boards[1].cast.x)/(cam.scale*cos(cam.phi)),follow);
    const support=(mesh?BottleLens.support(q,elite):0)+follow*shift*sin(cam.phi)*Math.tan(cam.tilt);
    const P=(x,h,z)=>cam.P(shift+pivot+(x-pivot)*cos(q)+h*sin(q),
      (pivot-x)*sin(q)+h*cos(q)+support,z);
    if(mesh){
      const body=BottleLens.draw(P,t,player,q,elite,racks,star,cast);
      if(!player){
        Fracture.panel(body,t,t-hit);
        const front=body(0,93,39);
        face(front,body(-.334,93,39),body(0,93.33,39),()=>{
          flash(3,7,324,'#ee1d22',.55*(1-lerp(t,.1,.78)));
          flash(54,-21,289,'#f46b46',.36*(1-lerp(t,hit,hit+.28))*lerp(t,2.42,hit))
        })
      }
    }else legacyBottle(P,player,elite,r,q,t);
    if(player&&mesh&&!cast?.fork){
      stroke([...P(0,top+16,0),...P(0,top-26,0)],'#83101b',10);
      stroke([...P(0,top+16,0),...P(0,top-26,0)],'#f43c32',4)
    }
    if(t<1.82){
      const [x,y]=cam.P(shift,top+support*(player?1:0),0);
      const throb=exp(-(((t-.21)*11)**2))+.58*exp(-(((t-.41)*13)**2));
      const scale=cam.scale;
      const up=player?0:lerp(t,.50,1.54);
      const ratio=cast?scale*BottleLens.unit/cast.unit:1;
      const size=cast?cast.heart.height*cast.pixel*ratio*.72:(player?174:186)*scale;
      const lift=cast?(cast.y-cast.centre)*ratio-2.82*scale*BottleLens.unit*cos(cam.tilt):125*scale;
      const hx=x+(!player?sin(t*12)*up*17:0),hy=y-lift-214*up*scale;
      const id=boards?.[player?0:1].heart||(player?'heart':elite?'HRT-0003':'HRT-0002');
      if(!player)blot(hx,hy,244,161,.48);
      if(!cast)for(let s of [-1,1]){
        const bx=hx+s*.302*size;
        chain(x+s*99,-134+up*29,bx,hy-size*.24,16,'#845f48');
        oval(bx,hy-size*.25,7,10,null,'#b78954',4)
      }
      const bright=player?.86:1-lerp(t,.16,.82);
      flash(hx,hy,size*1.58,'#e7181e',(.48+.36*throb)*bright,.8);
      fade(.37+.63*bright,()=>{
        if(!cast)return vessel(id,hx,hy,size,.093*sin(6*t),.14,.116*throb);
        const w=cast.pixel*cast.heart.width*ratio,h=cast.pixel*cast.heart.height*ratio;
        c.drawImage(cast.heart,hx-w/2,hy-(cast.centre-cast.top)*ratio,w,h)
      });
      const fork=cast?cast.fork*ratio:player||elite?0:31;
      const outlet=cast?hy+(cast.outlet-cast.centre)*ratio:hy+size*.335;
      if(!player&&t<.86){
        for(const dx of fork?[-fork,fork]:[0]){
          const fall=lerp(t,.11,.775);
          const a=mix(outlet,y,fall);
          if(fall<.67){
            stroke([hx+dx,a,x+dx*.92,y],'#770721',7);
            stroke([hx+dx,a,x+dx*.92,y],'#e02f36',2.6)
          }
          drop(x+dx,a,8*(1-fall))
        }
      }
      if(player){
        for(const dx of fork?[-fork,fork]:[0]){
          stroke([hx+dx,outlet,x+dx,y+8],'#570716',12);
          stroke([hx+dx,outlet,x+dx,y+7],'#dd1d32',6);
          stroke([hx+dx+1,outlet,x+dx+1,y+6],'#ff6653',1.8)
        }
      }else if(up<1)fade(1-up,()=>{
        for(let j=0;j<28;j++){
          const b=PI*2*tick(66+j),l=52+tick(j+76)*190*lerp(t,.1,1);
          const m=3+tick(j)*8;
          oval(hx+cos(b)*l,hy+sin(b)*l*.54+t*t*116,m*.72,m,j%5?'#7d0a21':'#f8473a')
        }
      })
    }
    return P
  }
  function legacyBottle(P,player,elite,r,q,t){
    const outline=spine(r,478);
    polygon(outline.map(([x,h])=>P(x,h,-depth)),'#100d17',black,10);
    for(let j=0;j<outline.length;j++){
      const [x,y]=outline[j],[u,v]=outline[(j+1)%outline.length];
      const near=P(x,y,depth),far=P(x,y,-depth);
      polygon([near,far,P(u,v,-depth),P(u,v,depth)],gradient(...near,...far,'#1c1a23','#423441','#171520','#42383e','#0b0911'),black,6);
      stroke([...far,...P(u,v,-depth)],'#776971',3.5);
      if(j===5||j===8||j===2)for(let i=-2;i<=2;i++){
        const z=i*37;
        stroke([...P(x,y,z),...P(u,v,z)],i%2?'#27212d':'#75677388',5)
      }
    }
    const front=P(0,0,depth);
    face(front,P(1,0,depth),P(0,-1,depth),()=>windowPane(player,elite,r,q,t));
    neck(P,t,player,q);
  }
  function shadow(cam,t,elite){
    const r=half(elite);
    const k=rock(t)/(PI/2),d=lerp(t,1.96,hit);
    const pin=cam.P(0,0,0);
    if(t<2.46){
      const [x,y]=cam.P(-752,0,0);
      blot(x,y,382,83,.95);flash(x,y-26,285,'#a13227',.21,.29)
    }
    const [x,y]=cam.P((r+128)*k,0,0);
    at(x,y,()=>blot(0,0,362+272*d,85+132*d,.94),1,1,Math.atan(sin(cam.tilt)*Math.tan(cam.phi)));
    if(t<2.46)blot(pin[0]+k*r,pin[1],357*(1-k)+56,57,.77)
  }
  function lake(cam,t,elite,clock){
    const p=clamp((t-land)/1.81);
    if(p<=0)return;
    const y0=450+(mesh?(half(elite)-225)*cos(.582):elite?33:0);
    cam.onTable(()=>{
      if(p>=1){Spill.surface(elite,clock);return}
      const edge=[];
      // Faster across the grain, delayed at the back. A wet rim remains
      // ahead of the reflected wood grain as the tongue of blood spreads.
      const n=236,k=1-(1-p)**1.87;
      const x0=mix(560,781,k),y=mix(y0,456,k);
      const w=Math.min(1,k*1.24)*166+k*688,d=k*327+39*sqrt(k);
      for(let i=0;i<=n;i++){
        const a=PI*2*i/n;
        const r=1+.045*sin(a*7+2*p)+.031*sin(a*13-1.45*p)+.013*cos(a*28+6*p)+.011*tick(i);
        edge.push(x0+cos(a)*r*w,y+sin(a)*r*d+20*k*sin(2*a))
      }
      shape(edge,null,null);
      c.save();c.clip();
      Spill.surface(elite,clock);c.restore();
      // The continuous pool has a finite shoreline. Fade the advancing
      // meniscus into that shore before the last ripples die down.
      if(k>.58){
        const u=lerp(k,.58,.984);
        fade(u,()=>Spill.surface(elite,clock))
      }
      fade(1-lerp(k,.59,.906),()=>{
        stroke(edge,'#901327',6);
        for(let j=0;j<n;j+=3){
          const x=edge[j*2],v=edge[j*2+1];
          if(j%5)stroke(edge.slice(j*2,j*2+6),j%4?'#d02334':'#ed7455',2.7);
          if(j%2){
            const u=(t*1.6+tick(j))%1;
            const b=sin(u*PI)*(tick(j)*8+1);
            oval(x+(x-x0)*.09*u,v+(v-y)*.15*u,b,b*.53,'#800f21','#430b17',1.5)
          }
        }
      })
    })
  }
  function cascade(cam,t,elite,P,clock){
    if(t<hit-.045)return;
    const pressure=lerp(t,3.48,4.96),tail=lerp(t,4.60,5.08);
    const strength=lerp(t,hit-.045,hit+.074)*(1-.82*pressure)*(1-tail);
    const front=clamp((t-hit+.045)/(land-hit+.045));
    const rapid=1-lerp(t,3.27,4.84);
    const r=half(elite);
    if(mesh&&strength>.015)BottleLens.mouth(P,elite,pressure,strength,clock);
    const exit=P(57+49*pressure,top+1,10);
    const target=cam.P(r+top+136-112*pressure,0,12);
    const [ex,ey]=exit,[tx,ty]=target;
    function stream(u,bias){
      const lead=(1-lerp(t,land,land+.075))*lerp(u,front-.28,front);
      const half=(34+rapid*16+8*cos(u*5.7)+8*u**4+3*sin(u*12-clock*9))*strength*(1-.38*lead);
      const x=mix(ex,tx,u)+(18+11*pressure)*u*(1-u)+(4+pressure)*sin(u*9-clock*4)*u;
      const y=mix(ey,ty,u*u*.69+u*.31)+sin(10*u+clock*8)*1.4;
      return [x+bias*half*(.31+.66*u),y-bias*half*(.84-.63*u)]
    }
    const band=(a,b,start=0,end=front)=>{
      const pts=[];
      for(let j=0;j<24;j++)pts.push(...stream(mix(start,end,j/23),a));
      for(let j=23;j>=0;j--)pts.push(...stream(mix(start,end,j/23),b));
      return pts
    };
    // The last trickle pinches off at the low edge of the chipped ring.
    if(pressure>.43){
      const [x,y]=P(105,top+1,10),[dx,dy]=cam.P(r+top+24,0,12);
      const drips=lerp(t,4.12,4.97);
      fade(drips,()=>{
        shape([ex-17,ey-47,x+7,y-56,x+13,y-21,x+1,y+9,x-6,y-3,x-16,y-16],'#5b091e',null);
        stroke([x-11,y-35,x-6,y-14,x+2,y+4],'#b5172a',4);
        stroke([x-10,y-20,x-7,y-15],'#ec5a44',2.4);
        const k=(clock*.91)%1,f=clamp((k-.43)/.39);
        if(k<.83)drop(x+(dx-x)*f,y+5+(dy-y-5)*f*f,3.1+6.2*lerp(k,.05,.46));
        if(k<.30||k>.82){
          const j=((k+.18)%1)/.48;
          fade((1-j)*.94,()=>{
            oval(dx,dy,13+61*j,4+18*j,null,'#ba1326',3);
            oval(dx,dy,6+36*j,3+8*j,null,'#f14033',1.9)
          })
        }
      })
    }
    if(strength<.001)return;
    if(t>land){
      const k=lerp(t,land,land+.13)*strength;
      oval(tx,ty,102*k,31*k,'#500617');
      flash(tx,ty,228,'#e82720',.34*k,.45);
      for(let j=0;j<3;j++){
        const n=(clock*1.22+j*.33)%1;
        fade((1-n)*.89,()=>oval(tx,ty,(68+n*113)*k,(23+n*41)*k,null,j%2?'#e54738':'#a9152a',2.4))
      }
    }
    if(strength>.001){
      oval(ex,ey,(45+4*rapid)*strength,35*strength,'#77091d','#340514',4);
      shape(band(-1,1),'#5e061a','#2d0716',4);
      shape(band(-.67,.94),'#9e0c21',null);
      shape(band(-.43,.38),'#72091d',null);
      shape(band(.32,.77),gradient(ex,ey,tx,ty,'#cd1127','#f32b31','#930c21','#64091c'),null);
      shape(band(-.98,-.58),'#3e0616',null);
      for(let i=0;i<36;i++){
        const u=(tick(i+78)+clock*(1.7+tick(i)*1.5))%1;
        if(u>=front)continue;
        const end=Math.min(front,u+.026+.13*tick(i+10));
        const m=tick(i+8)*1.85-.85;
        fade(.84*sin(PI*u),()=>shape(band(m,m+.026+tick(i+46)*.074,u,end),i%5?i%2?'#541027':'#f73b32':'#ffa878',null))
      }
      const [u,v]=stream(.067,.68);
      stroke([ex-18*strength,ey-18*strength,ex-8*strength,ey-25*strength,u,v],'#e8493a',3.3*strength)
    }
    if(strength>.001){
      const [x,y]=stream(front,0),s=(31+rapid*11)*strength;
      const impact=lerp(t,land-.013,land+.09);
      // Break up the advancing sheet into fingers of different velocities.
      // They merge into one foamy rim when the stream strikes the wood.
      if(impact<1)fade(1-impact,()=>{
        const g=lerp(front,.025,.83);
        for(let j=0;j<8;j++){
          const k=j/7*1.88-.94;
          const [a,b]=stream(front,k),[u,v]=stream(Math.max(0,front-.17),k);
          const dx=(2*k+11+tick(49+j)*16)*g,dy=(5+tick(j+131)*35)*g;
          const w=s*(.144+.124*tick(j+25));
          const col=j%3===2?'#e7282d':j%2?'#7c081c':'#a10d24';
          shape([u-w,v,a-w,b,a+dx-w*.82,b+dy,a+dx+w*.71,b+dy,a+w,b,u+w,v],col,null);
          oval(a+dx,b+dy,w*.89,w*(1+g*.43),col);
          stroke([a+dx*.5,b+dy*.53,a+dx+w*.25,b+dy-w*.16],j%3===2?'#ff9f63':'#dd2832',2);
          if(j%2===0&&g>.14){
            const m=w*.39;
            oval(a+dx*1.74+k*12,b+dy+22*g,m,m*1.32,'#c11326','#5a0a1f',2);
            oval(a+dx*1.74+k*12,b+dy+19*g,m*.65,m*.7,'#ff9b69')
          }
        }
      });
      if(impact>0)fade(impact,()=>at(x,y,()=>{
        const d=s*(1-.71*impact);
        oval(0,0,s*1.13,d,'#740d1d');
        oval(3,0,s*.83,d*.88,'#8b0c20');
        stroke([-s*.68,d*.3,-s*.52,d*.65,0,d*.78,s*.44,d*.75],'#b52128',2.8);
        if(impact>0){
          for(let j=0;j<14;j++){
            const m=(j/14)*2*PI+clock*.61;
            const u=cos(m)*s*(1.1+tick(j)*.72),v=sin(m)*s*.39;
            const r=(.65+sin(clock*6+j)*.27)*impact*(5+tick(j)*9)*strength;
            oval(u,v,r,r*.68,'#8f1027','#480918',1.7);
            stroke([u-r*.5,v-r*.3,u-r*.2,v-r*.52,u+r*.16,v-r*.6],'#f06d4d',2.15)
          }
        }
      },1,1,-(.08+.44*(1-impact))))
    }
    if(t<=land)return;
    for(let i=0;i<47;i++){
      const a=tick(i+38)*2*PI;
      const k=(clock*(1.13+.74*tick(i+22))+tick(i))%1;
      const d=(35+tick(i+268)*93)*(.79+.35*rapid);
      const f=(1-k)*k*4;
      const x=tx+cos(a)*d*k+28*k,y=ty+d*k*sin(a)*.36-f*(14+82*rapid)*tick(i+124);
      const s=(1.4+tick(i*11)*5.4)*f*strength;
      fade(lerp(t,land,land+.12)*(.56+.44*rapid)*strength,()=>{
        oval(x,y,s,s*1.48,'#a41122','#3b0516',1.9);
        oval(x-1,y-s*.53,s*.62,s*.5,'#ff6f51')
      })
    }
  }
  function paint(t,elite,clock){
    const old=c,cam=camera(t,elite),turn=lerp(t,2.31,3.74);
    try{
      c=screen.getContext('2d');c.setTransform(.5,0,0,.5,0,0);
      c.imageSmoothingEnabled=false;c.lineJoin='round';
      paintFrame(cam,t,elite,clock,turn)
    }finally{c=old}
    c.drawImage(screen,0,0,1600,900);
    // The opening camera is registered to the table. Dissolve the lighting
    // while stationary, before the camera moves and the heel pivots.
    if(lastFrame){
      if(t>=.215)lastFrame=null;
      else fade(1-lerp(t,0,.215),()=>c.drawImage(lastFrame,0,0,1600,900))
    }
  }
  function paintFrame(cam,t,elite,clock,turn){
    background(cam,t,elite);
    shadow(cam,t,elite);
    lake(cam,t,elite,clock);
    if(t>hit)cam.onTable(()=>Spill.edge(lerp(t,hit,3.52)));
    if(t<2.46)bottle(cam,t,false,true);
    if(t>1.05&&t<3.5){
      const u=Math.max(0,rock(t));
      const onSide=lerp(t,hit-.079,hit+.025);
      const floor=cam.P(half(elite)+(top*.33)*onSide,0,0);
      at(...floor,()=>blot(0,0,60+onSide*304,111,.96*lerp(u,.01,.47)),1,.64,Math.atan(Math.tan(cam.phi)*sin(cam.tilt)))
    }
    let P;
    if(t<ready)P=bottle(cam,t,elite);
    else{
      const key='fallen'+elite;
      c.drawImage(tile(key,360,220,.5,0,0,()=>bottle(cam,ready,elite)),0,0,720,440);
      const r=half(elite);
      P=(x,h,z)=>cam.P(r+h,r-x,z)
    }
    cascade(cam,t,elite,P,clock);
    if(mesh&&t>hit){
      if(t<ready)Fracture.scatter(cam,t-hit,elite,P);
      else c.drawImage(tile('glass'+elite,800,450,.5,0,0,()=>Fracture.scatter(cam,ready-hit,elite,P)),0,0,1600,900)
    }
    if(turn>0)fade(turn,()=>{Spill.shade();Spill.sparks(clock)});
    if(turn<1)fade(1-turn,()=>{
      blot(800,982,1442,179,.98);blot(-78,455,287,856,.88);
      blot(1678,369,279,765,.91);blot(863,-153,1235,246,.77);
      if(t<1.52)blot(104,401,745,806,.38*lerp(t,.14,1.49));
      if(t<.46)flash(1147,137,434,'#f13824',.26*exp(-6*t),.87)
    })
  }
  return {ready,hit,paint,camera,rock,prepare}
})();
