/* Projected tabletop, pooled blood and patina. Each plate uses the same
   physical coordinates in the resting view, 1600 by 900. */
const Spill=(()=>{
  const shadow='#08060e',ebony='#100b14',steel='#5d4751',gold='#c08549',fog='#6b737d';
  const maps=new Map();
  let seed=1;
  const roll=()=>noise(++seed),range=(a,b)=>a+(b-a)*roll(),take=a=>a[floor(a.length*roll())];
  const twins=f=>{at(0,0,f);at(0,0,f,-1,1)};
  function gradient(x,y,u,v,...colors){
    const g=c.createLinearGradient(x,y,u,v);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
  }
  function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function clip(path,draw){
    c.save();c.clip(path);draw();c.restore()
  }
  function hatch(x,y,w,h,n,colors,lean=-.54){
    for(let i=0;i<n;i++){
      const a=x+w*roll(),b=y+h*roll(),r=range(5,42);
      shape([a,b,a+r,b+r*lean,a+r*.36,b+r*.36*lean+range(.5,3)],take(colors),null)
    }
  }
  function table(elite){
    rect(0,0,1600,900,'#08060e');
    at(825,432,()=>{
      for(let j=-4;j<=4;j++){
        const y=j*134-90;
        rect(-990,y,2000,132,gradient(0,y,0,y+132,'#4b3029','#24171c','#321d21','#231720','#0f0b13'));
        for(let i=0;i<378;i++){
          let x=range(-1050,965),u=y+range(0,133),d=range(18,325),b=range(-5,5);
          shape([x,u,x+d*.33,u+b,x+d*.75,u+b*.72,x+d,u+b*1.4,x+d*.34,u+b+range(.6,3.6)],take(['#170e1977','#09050e99','#85543e55','#65403142','#130e1777']),null)
        }
        stroke([-961,y+2,910,y+2],'#684333',2.6);stroke([-940,y-3,940,y-3],shadow,8);
        for(let x of [-678,598]){
          oval(x,y+23,10,6,ink,'#53342b',3);stroke([x-8,y+25,x+2,y+27,x+8,y+23],'#976648',2)
        }
      }
      for(let i of [-1,1])at(0,i*338,()=>{
        stroke([-900,0,900,0],shadow,24);stroke([-900,-9,900,-9],'#815738',3);
        stroke([-900,8,900,8],'#48312d',4);
        for(let j=-22;j<22;j++){
          const x=j*48;
          stroke([x,0,x+9,-6,x+24,2,x+38,-6,x+48,0],'#684634',2);
          if(j%3===0)jewel(x,0,5,'#8a5636')
        }
      });
      oval(0,-17,750,377,null,shadow,23);oval(0,-17,748,377,null,'#70472f',10);
      oval(0,-17,748,377,null,dark,5);oval(0,-17,703,348,null,'#6c4533',2.7);
      for(let i=0;i<168;i++){
        const a=i*PI/84,x=728*cos(a),y=-17+363*sin(a);
        at(x,y,()=>{
          stroke([0,-10,0,13],shadow,6);
          stroke([0,-10,0,11],'#965f3d',2.5);
          if(i%4===0)shape([-11,0,0,-13,11,0,0,13],shadow,'#895334',2)
        },1,.65,a-1.57)
      }
    },1,1,-.103);
    // Ragged cloth at the back and the remnants of a silver chain.
    shape([510,-6,1605,-6,1604,417,1532,366,1512,315,1456,297,1422,316,1386,274,1312,269,1176,206,1007,177,892,110,821,127,733,97,631,87],gradient(1160,0,1150,289,'#110e1b','#201925','#0a0811'),shadow,7);
    for(let i=0;i<35;i++){
      const x=645+range(0,930),y=84+(x-645)*.22;
      shape([x,-4,x+range(37,144),-12,x+64,y-24,x+53,y,x+30,y-64],take(['#080810','#19121e','#211622','#29212e','#100b13']),null)
    }
    hatch(1100,47,430,158,217,['#533f3a4d','#110b13'],.33);
    stroke([813,104,888,94,1006,154,1188,180,1314,235,1407,251,1445,282,1520,271,1603,354],'#644532',3.2);
    for(let j=0;j<3;j++){
      const y=34+j*14;
      stroke([870,y,1078,y+90,1190,y+95,1370,y+173,1494,y+173,1592,y+238],j===1?shadow:'#493338',j===1?11:3)
    }
    for(let i=0;i<3;i++){
      const r=range(.8,1.35);
      at(1440+43*i,89-i*40,()=>{oval(0,0,40,26,null,shadow,18);oval(0,1,40,26,null,'#644637',7);oval(0,-3,39,24,null,'#916c47',2.6)},r,r,-.8+i*.4)
    }
    chain(1244,164,1441,103,22,'#564043');
    chain(1245,164,1179,123,20,'#4b3635');
    chain(1018,-14,1142,103,19,'#423236');
    // A severed strip of altar metal, with a much larger crown from the dam.
    at(1160,118,()=>{
      const band=elite?'#b8a89a':'#896341';
      oval(0,6,88,35,null,shadow,17);
      oval(0,4,87,34,null,band,5);
      oval(0,-3,85,36,null,steel,6);
      for(let j=-3;j<=3;j++){
        const x=23*j,y=35-2*j*j;
        const a=elite?(j%2?62:92):29;
        shape([x-12,y,x-10,y-a*.4,x-15,y-a*.65,x-5,y-a*.56,x,y-a,x+6,y-a*.56,x+13,y-a*.64,x+9,y-a*.41,x+10,y],gradient(0,y-a,0,y,band,'#3d2b2b',shadow),shadow,3);
        stroke([x-9,y-4,x,y-a,x+8,y-7],band,2);
        if(elite)jewel(x,y-24,6,'#c58b44')
      }
      stroke([-81,17,-40,31,0,35,49,30,80,21],band,4);
      if(elite){jewel(0,35,12,'#aa2c24');light(0,25,67,'#ff8138',.23)}
    },elite?1.54:.9,elite?1.54:.9,.27);
    blot(760,5,940,275,.79);
    blot(1676,231,482,620,.88);
    light(758,211,562,elite?'#acc4c9':'#99757b',.24,.59)
  }
  // A contiguous pool with small lobes and capillary rivulets. Its outer
  // rim catches more light than the interior. Keep the action centres quiet.
  function shore(){
    const points=[],path=new Path2D();
    for(let i=0;i<460;i++){
      const a=i*PI/230,swell=1+.039*sin(7*a)+.043*sin(11*a+.41)+.021*cos(17*a)+.013*cos(26*a)+.008*sin(39*a)+.006*roll();
      const x=777+cos(a)*647*swell,y=459+sin(a)*269*swell+28*sin(2*a);
      points.push([x,y]);path.lineTo(x,y)
    }
    path.closePath();
    for(let i=0;i<98;i++){
      let [x,y]=take(points),dx=(x-777)*range(.04,.23),dy=(y-459)*range(.02,.28);
      let r=range(2,18);
      if(i%4===0){
        const u=x+dx*.54,v=y+dy*.84;
        shape([x-12,y-7,u,v-5,x+dx,y+dy,u,v+2,x+8,y+3],'#440a18',shadow,1.6)
      }
      for(let j=0;j<3;j++){
        bead(x+dx+range(-29,34),y+dy+range(-16,16),r);r*=.44
      }
    }
    for(const [col,w] of [[shadow,18],['#38111d',11],['#912430',5]]){
      c.lineWidth=w;c.strokeStyle=col;c.stroke(path)
    }
    c.fillStyle=gradient(0,192,90,735,'#240818','#770c23','#42091e','#760d24','#2c0615','#160916');
    c.fill(path);
    clip(path,()=>{
      light(732,253,607,'#f0372d',.54,.42);light(934,548,508,'#bd1631',.39,.36);
      blot(812,408,750,195,.51);
      for(let i=0;i<1130;i++){
        const x=range(134,1473),y=range(177,770),r=range(23,152);
        fade(range(.05,.36),()=>oval(x,y,r,r*range(.04,.12),take(['#2b0716','#821124','#200716','#560416'])))
      }
      for(let j=0;j<5600;j++){
        const x=range(146,1435),y=range(172,765),r=range(3,73),a=range(0,7);
        const k=1-abs(y-321)/570;
        const col=j%7?take(['#230919','#8e1228','#53081c','#170717']):take(['#fc5640','#e12732','#ff7a4a']);
        fade((.03+.34*roll())*k,()=>stroke([x,y,x+r*.48,y+a*.4,x+r,y-1],col,range(1,3.6)))
      }
      for(let i=0;i<365;i++){
        const x=range(310,1287),y=range(242,659);
        if(i%4)bead(x,y,range(1,7));
        else oval(x,y,range(5,27),range(1.5,4),null,'#a92635',1.3)
      }
    });
    for(let i=0;i<460;i++){
      const [x,y]=points[i],[u,v]=points[(i+1)%460];
      if(i%6<4)stroke([x,y,u,v],i>230?'#a32b33':'#5d0b1d',range(1,4));
      if(roll()>.73)stroke([x,y-3,u,v-3],i>230?'#e06c4c':'#ce3636',1.65);
      if(roll()>.87)bead(x-4,y+3,range(2,13))
    }
  }
  function bead(x,y,r){
    oval(x,y,r,r*.54,'#490818','#210614',2);
    stroke([x-r*.69,y,x-r*.42,y-r*.31,x+.05*r,y-r*.36],'#de4b3e',r>9?2.2:1.4)
  }
  function shard(x,y,w,h,a,hot=false){
    at(x,y,()=>{
      const v=range(.27,.77);
      shape([0,0,w*.13,-h,w*v,-h*.46,w,0,w*.12,h*.23],'#08081091',shadow,2.2);
      shape([w*.15,-h,w*.13,-h*.1,w*v,-h*.43],hot?'#95777477':'#6c656a66',null);
      shape([w*.22,-h*.1,w*v,-h*.46,w,0],hot?'#e4c4a575':'#6b758064',null);
      stroke([0,-2,w*.14,-h,w*v,-h*.43,w,0,w*.24,h*.14,0,0],hot?'#b49485':'#746370',hot?2.2:1.6);
      stroke([w*.14,-h,w*.27,-h*.87],hot?iv:'#d0b5a0',2.6);
      stroke([w*.15,-h,w*.24,-h*.12,w,0],'#aea0a866',1.9)
    },1,1,a)
  }
  // Loose splinters echo the cold glass of the upright bottle.
  function litter(){
    for(let k=0;k<48;k++){
      const angle=range(-PI,PI),x=784+696*cos(angle)+range(-71,118),y=449+324*sin(angle)+range(-35,68);
      if(y<211&&x<1210||y<217&&x>1077||x>1268&&y>668||x>620&&x<980&&y>641)continue;
      let d=range(14,76);
      shard(x,y,d,d*range(.16,.72),angle+range(-1.28,1.23),false);
      if(k%3===0)shard(x+15,y+22,d*.36,d*.17,angle+1.42)
    }
    for(let p of [[299,331,135,54,-2.83],[238,342,48,27,2.88],[1375,423,126,38,-.91],[202,721,127,43,.27],[1314,287,110,33,.33],[976,123,62,35,.18]])shard(...p,true);
    // Secondary chains frame the spill without crossing any candidate.
    chain(36,598,117,692,23,'#554044');
    chain(117,692,88,810,22,'#584132');
    chain(82,815,-13,846,22,'#443032');
    chain(1487,601,1501,662,24,'#625148');
    chain(1501,662,1611,730,22,'#644332');
    for(let i=0;i<150;i++){
      let a=range(-PI,PI),x=801+721*cos(a),y=450+324*sin(a);
      stroke([x,y,x+range(2,10),y+range(0,5)],i%2?steel:shadow,3)
    }
  }
  function border(){
    for(let f of [-1,1])at(800,900,()=>{
      shape([825,-147,645,-98,311,-47,71,-53,68,18,850,20],gradient(0,-119,15,-8,'#49262b','#28161f','#100b14','#08050b'),shadow,9);
      for(let i=0;i<6;i++){
        let a=i*13;
        stroke([807,-138+a,607,-93+a,315,-37+a,91,-38+a],i%2?shadow:'#7f4734',i?3:8)
      }
      for(let j=0;j<18;j++){
        const x=242+32*j,y=-31-j*5.9;
        shape([x-14,y,x-8,y+12,x+4,y+19,x+18,y-3,x+5,y+7],steel,ink,2);
        stroke([x+3,y+17,x+15,y+1],copper,1.8)
      }
      blot(776,-64,268,230,.96)
    },f,1);
    blot(801,853,512,180,.74)
  }
  function dust(){
      // Occlusion between the wreck, the table and the edge of the pool.
      blot(787,695,625,133,.46);blot(1256,345,215,174,.41);
      blot(270,382,188,106,.39);
      blot(1066,61,344,164,.39);
      blot(794,513,366,155,.52);
      blot(836,286,297,158,.57);
      light(514,123,388,'#889cbb',.19,.54);
      flash(321,216,222,'#7e879e',.13,.67);
      for(let j=0;j<38;j++){
        const x=748+range(-277,308);
        const w=range(8,155),d=range(190,500);
        fade(.004+.009*roll(),()=>shape([x,0,x+w,0,x+w+88,d,x+26,d],'#abbccc',null))
      }
      blot(35,366,310,781,.81);blot(1595,425,322,871,.78);
      blot(901,-95,1359,212,.88);blot(176,20,340,213,.81);
      blot(794,949,1251,191,.86);
  }
  function plate(name,draw){
    if(maps.has(name))return maps.get(name);
    const old=c,v=document.createElement('canvas');
    v.width=800;v.height=450;seed=178;
    try{
      c=v.getContext('2d');c.scale(.5,.5);c.lineJoin='round';
      draw();
      // Fine grit over broad charcoal facets. Dither to a limited pigment ramp.
      const data=c.getImageData(0,0,v.width,v.height),bits=data.data;
      for(let i=0;i<bits.length;i+=4){
        const x=(i/4)%v.width,y=floor(i/4/v.width);
        const grain=noise(i+5)-.49+.44*(noise(floor(x/3)+floor(y/3)*805)-.5);
        const k=(grain+.11*((x+y)%2?1:-1))*Math.min(32,4+bits[i]*.16);
        for(let j=0;j<3;j++)bits[i+j]=Math.max(3,round((bits[i+j]+k)/3)*3)
      }
      c.putImageData(data,0,0)
    }finally{c=old}
    maps.set(name,v);return v
  }
  function wood(elite){
    c.drawImage(plate('wood'+elite,()=>{
      table(elite);
      // Feather the inset altar into the dark uncarved boards beyond it.
      c.globalCompositeOperation='destination-in';
      for(const [x,y] of [[1600,0],[0,900]]){
        const g=c.createLinearGradient(0,0,x,y);
        for(const [p,a] of [[0,0],[.106,1],[.902,1],[1,0]])g.addColorStop(p,'rgba(0,0,0,'+a+')');
        rect(0,0,1600,900,g)
      }
      c.globalCompositeOperation='source-over'
    }),0,0,1600,900)
  }
  function edge(amount){
    if(amount<.001)return;
    fade(amount,()=>c.drawImage(plate('flints',()=>{litter();border()}),0,0,1600,900))
  }
  function shade(){
    c.drawImage(plate('dust',dust),0,0,1600,900)
  }
  function traces(t,deep){
    // A few threads move below the surface, away from the rings.
    for(let i=0;i<7;i++){
      const u=i*2.18,dx=30*sin(.57*t+i);
      const x=790+487*cos(u)+dx,y=463+168*sin(u);
      const line=[];
      for(let j=0;j<34;j++){
        const a=u+sin(t*.94+i)*.79+j*.093;
        const len=5+j*(2.3+deep*.69);
        line.push(x+len*cos(a)+1.72*j,y+len*.63*sin(a))
      }
      fade(.35,()=>{
        stroke(line,'#250819',4);
        stroke(line.slice(10,48),'#7b1525',1.5)
      })
    }
  }
  function surface(elite,t){
    c.drawImage(plate('water',shore),0,0,1600,900);
    traces(t,elite?1:0);
    for(let i=0;i<101;i++){
      const a=noise(i+9)*PI*2,u=noise(i+67),k=(t*.38+noise(i))%1;
      const x=803+u*582*cos(a)+8*sin(.86*t+i),y=468+u*199*sin(a);
      fade(sin(PI*k)*.78,()=>{
        if(i%5)stroke([x,y,x+5+u*26,y+.7],i%3?'#971123':'#cd2536',2);
        else oval(x,y,5*k+1,k*2+1,null,'#cc3d36',1.6)
      })
    }
  }
  function sparks(t){
    for(const [i,[x,y]] of [[494,139],[257,335],[1211,161],[1048,168],[1315,286],[146,690],[614,666]].entries()){
      const k=Math.max(0,cos(t*1.92+i))**28;
      if(k>.01)fade(k,()=>sparkle(x,y,8+i%4,'#d8c8b5'))
    }
    motes(t,816,562,1242,535,46,'#dbac77',.87,.46)
  }
  return {wood,surface,edge,shade,sparks,gradient,twins}
})();
