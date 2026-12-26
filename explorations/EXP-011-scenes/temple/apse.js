/* An altarpiece in dry pigment. Plates are cached on a 800 x 450 ground.
   The finger tips, candle light and the rotating wheel have independent depths. */
const Apse=(()=>{
  const dusk='#090710',pitch='#05050a',warm='#a77243',old='#65402d',bone='#c29e71';
  const palm=433,level=546,candles=[[49,491,1.05],[100,631,.69],[1543,501,1.1],[1469,588,.54],[20,705,.65],[1574,688,.69]];
  let seed=50;
  const roll=()=>noise(seed++),rng=(x,y)=>mix(x,y,roll());
  const both=fn=>{for(const f of [-1,1])at(0,0,fn,f,1)};
  function path(d,fill,col,w=2){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(col){c.strokeStyle=col;c.lineWidth=w;c.stroke(p)}
  }
  function cut(points,colors,n=56){
    // Short tapered strokes clipped to a recess or a single plane of cloth.
    c.save();shape(points,colors[0],null);c.clip();
    const [x,y,u,v,a,b]=points;
    for(let j=0;j<n;j++){
      const f=roll(),p=mix(x,u,f),q=mix(y,v,f);
      const t=roll(),xx=mix(p,a,t),yy=mix(q,b,t);
      const end=Math.min(1,t+rng(.04,.58));
      stroke([xx,yy,mix(p,a,end)+rng(-3,3),mix(q,b,end)],colors[1+floor(roll()*(colors.length-1))],rng(.8,3))
    }
    c.restore()
  }
  function vault(){
    c.fillStyle='#08070f';c.fillRect(0,0,1600,900);
    light(800,229,787,'#66425c',.74,.88);
    at(800,0,()=>both(()=>{
      for(let i=0;i<7;i++){
        const x=285+82*i;
        shape([x-49,-15,x-22,138+i*34,x,373+i*51,x+32,415,x+58,-26],'#16121c80',null);
        shape([x,70+i*22,x+36,383,x+11,617,x-34,541],'#70404a33',null);
        stroke([x,-12,x-6,62,x+20,199,x+48,281,x+137,377],'#070711',9);
        stroke([x+4,-12,x,64,x+25,199,x+54,281,x+137,363],'#5e3b4175',3)
      }
      for(let i=0;i<29;i++){
        const x=rng(283,803),h=rng(115,404);
        shape([x,-10,x+5,h-42,x+16,h,x+5,444,x-3,h-5],'#070710',null)
      }
      for(let i=0;i<6;i++){
        const x=350+i*100;
        path('M'+x+' -40 q-46 206 -225 264',null,'#090812',12);
        path('M'+x+' -40 q-46 206 -225 264',null,'#4a3039',2)
      }
      for(let [x,y,u,v] of [[755,-10,737,284],[674,-5,667,190],[568,-8,563,136],[342,-10,515,253]]){
        chain(x,y,u,v,19,'#50302c');
        shape([u,v-9,u+7,v+15,u,v+79,u-7,v+15],'#1b131d','#5b3831');
        jewel(u,v+19,4,'#a3422e')
      }
      path('M790 127Q684 287 506 144',null,pitch,8);
      path('M790 127Q684 287 506 144',null,'#5a372e',2.5)
    }));
    for(let i=0;i<65;i++){
      const x=rng(75,1525);
      shape([x,-4,x+rng(3,46),-5,x+(x-800)*.7,520,x+(x-800)*.57,570],'#dda26605',null)
    }
    light(800,247,524,'#854039',.59,.9)
  }
  function nimbus(){
    // Backlit, broken astrolabe with punched iron crescents.
    at(800,224,()=>{
      for(let i=0;i<84;i++){
        at(0,0,()=>{
          const h=300+((i%3)?rng(-9,21):rng(30,118));
          shape([-9,-208,-4,-h+28,0,-h,4,-h+28,9,-208],i%3?'#2c191f':'#351c1d','#100b12',2);
          stroke([-7,-250,0,-h],'#855137',2.4);
          if(!(i%3))shape([-10,-317,0,-h,5,-339,0,-312],'#a46a394f',null)
        },1,1,i*PI/42)
      }
      oval(0,0,276,276,'#130b13',pitch,12);
      for(const [r,w,k] of [[282,3,old],[274,2,'#ac7241'],[258,3,'#925335'],[243,6,'#3a2324'],[238,2,'#b17543'],[212,2,'#965232'],[181,7,'#2c1a1f']])oval(0,0,r,r,null,k,w);
      for(let i=0;i<36;i++)at(0,0,()=>{
        const k=i%3?'#865234':'#c08848';
        stroke([-19,-238,0,-256,19,-238],k,2.3);
        stroke([-16,-208,0,-236,17,-207],old,2);
        oval(0,-220,5,9,null,'#825034',2);
        if(i%3===0){
          shape([-17,-223,-9,-270,0,-307,9,-270,17,-222,0,-193],'#21111b',k,3);
          jewel(0,-266,7,'#991d27');stroke([0,-251,0,-213],old,3)
        }else oval(0,-265,3,3,warm);
        for(let j=0;j<6;j++)stroke([j*7-20,-270,j*7-21,-261],old,2)
      },1,1,PI*i/18);
      light(0,18,256,'#c36b32',.42);
      for(let i=0;i<300;i++){
        const a=rng(0,2*PI),r=rng(188,280);
        stroke([r*cos(a),r*sin(a),r*cos(a+.02),r*sin(a+.02)],'#0e061075',rng(1,6))
      }
    })
  }
  function robes(){
    at(800,0,()=>both(()=>{
      // Split shoulders, great pleats and narrow bands of tarnished metal.
      path('M-1 204 Q225 91 367 252 Q482 236 628 443 L774 902 H-4Z','#0c0911','#05040a',14);
      for(let i=0;i<13;i++){
        const x=156+i*38,y=216+4*i+1.04*i*i;
        cut([x,y,x+90,y+54,x+183-i*18,828,x+12,y+132],['#14111d','#1e1823','#29202a','#100d18'],62);
        stroke([x+8,y+21,x+36,y+85,x+54,652],'#33202b',3)
      }
      for(let i=6;i>=0;i--){
        const x=171+i*26,y=180+i*23;
        shape([x-32,y+51,x+106,y-8,x+138,y-78,x+137,y+13,x+82,y+112,x+12,y+151],'#100d15',pitch,8);
        cut([x-27,y+42,x+101,y-16,x+138,y-78,x+129,y+8,x+30,y+85],['#211923','#3c2930','#624032','#19121b']);
        stroke([x-9,y+35,x+101,y-16,x+138,y-78],'#79503d',2.4);
        stroke([x+111,y-2,x+78,y+46,x+18,y+99],'#412932',3)
      }
      path('M-4 217 Q168 75 356 375 L203 868 H-6Z','#0e0a12');
      for(let k=0;k<4;k++){
        const t=194+k*22;
        const d='M-7 '+(445+88*k)+' Q'+(t-52)+' '+(394+k*64)+' '+t+' '+(203+25*k);
        path(d,null,'#06050b',19);path(d,null,k%2?'#5f372e':'#36202a',5);
        path(d,null,'#9970477d',1.7)
      }
      for(let j=0;j<7;j++){
        const x=179+j*11;
        cut([x,273+j*27,x+44,268+j*21,x-36,777,x-86,899],['#100e18','#1f1623','#2c1a23','#0d0b12'],56)
      }
    }));
    at(800,0,()=>both(()=>{
      for(let j=0;j<3;j++){
        const x=136+j*27;
        chain(19,471+j*53,x,319+j*20,13,'#52312c');
        jewel(x,321+j*20,7,'#863226')
      }
      for(let j=0;j<6;j++){
        const x=205+j*38;
        stroke([x,293+j*27,x+42,270+j*28,x+96,203+j*20],'#613336',2);
        stroke([x+12,303+j*27,x+62,266+j*29,x+78,246+j*26],'#34212a',4)
      }
    }));
    light(800,647,336,'#08050e',.84,1.4)
  }
  function head(){
    at(800,0,()=>both(()=>{
      // Cowl drawn forward over a long, bound funerary mask.
      path('M-3 16 Q111 48 161 131 C180 183 154 237 218 344 L90 445 L-6 382Z','#0b0911',pitch,12);
      for(let i=0;i<6;i++){
        const x=112+i*9,y=137+i*9;
        cut([-5,22+i*8,x-25,y-64,x,y+8,x+53,342,x-19,267,x-42,y+16],['#19151f','#2d222a','#0e0a15','#36272c'],75);
        stroke([x-11,y+1,x+4,243,x+36,333],'#513034',3)
      }
      cut([99,115,121,142,131,270,171,329,102,379,56,426,78,305],['#14111a','#2e1e27','#251923','#07070e'],85);
      path('M-4 65 Q69 100 100 155 L91 276 L-4 382Z','#050409');
      path('M0 50 Q92 85 114 161 Q103 286 36 377',null,'#47302a',6);
      path('M0 52 Q92 86 114 161 Q103 286 36 377',null,'#a17548',2);
      // Massive pierced crown. Its horns open out into the wheel.
      shape([68,175,97,95,140,48,144,12,158,57,142,122,91,202],'#2c1920','#110b11',6);
      shape([90,156,117,95,147,59,144,114,103,168],'#50332d','#815039',3);
      stroke([148,44,143,90,101,169],'#b07e49',2.6);
      for(let i=0;i<4;i++)stroke([106+i*9,131-14*i,128+i*7,106-13*i],'#25141b',3.4);
      // A blind, deliberately featureless gold face with seams like a shrine.
      shape([-2,90,60,115,81,160,64,257,22,302,0,348,-2,348],'#372327','#0c090e',6);
      cut([0,92,65,129,3,312],['#795239','#876247','#49312e','#b08450'],108);
      cut([0,316,63,130,76,168,38,246],['#432b2a','#654132','#936340','#2b1e25'],82);
      shape([0,337,50,182,27,215,17,272],'#301d22',null);
      stroke([5,327,29,256,56,223,75,155],'#b07e4c',3);
      stroke([18,268,38,241,59,172,32,190,14,253],'#2b1b21',5);
      stroke([22,260,37,231,46,195],'#c08b53',2.2);
      for(let j=0;j<5;j++)stroke([15+j*7,234-6*j,17+j*7,219-10*j],'#170f1a',3.6);
      shape([-1,62,45,85,99,140,81,148,46,137,0,180],'#302023','#8a5939',3);
      stroke([2,108,24,129,65,131,98,152],'#bc8447',2.5);
      shape([0,60,38,103,1,156],'#714329',null);
      stroke([0,24,12,66,68,114],'#a0683c',2.4);
      shape([0,49,9,108,3,176,0,327],'#b67d48',null);
      oval(91,193,19,24,dusk,'#6f452f',5);
      chain(92,193,89,310,11,'#95613c');
      jewel(89,313,6,'#8e1e1f');
      for(let j=0;j<9;j++){
        const x=48+5*j,y=289-6*j;
        shape([x,y,x+6,y-5,x+1,333+33*sin(j),x-4,y+15],'#342028',null)
      }
    }));
    at(800,141,()=>{
      shape([-22,5,0,-27,22,5,0,56],'#21121c','#b17645',3);
      jewel(0,6,11,'#910e25',1.67);
      stroke([0,32,0,170],'#bf8450',2);
      sparkle(0,167,6,'#ce9354')
    });
    for(let i=-2;i<=2;i++){
      const x=800+i*14;
      stroke([x,340-abs(i)*18,x,404+15*sin(i*3)],'#7a472f',2)
    }
  }
  function forearm(){
    shape([53,39,188,30,346,253,325,389,83,369,23,289,67,147],'#090810',pitch,7);
    for(let i=0;i<6;i++){
      const x=59+26*i;
      cut([x,85,x+32,65,x+81,171+i*10,x+35,361,x-10,361],['#131019','#231721','#110e16','#2b1a23'],54)
    }
    for(let i=2;i>=0;i--)at(135,106+i*31,()=>{
      shape([-118,22,-49,10,42,-32,87,-69,125,-42,100,7,1,51,-81,81],'#241820',pitch,6);
      stroke([-102,28,-32,19,50,-19,92,-55],'#885536',4);
      stroke([-82,62,-2,37,83,-3,113,-33],old,3);
      for(let j=0;j<8;j++){
        const x=j*22-74,y=41-j*9;
        stroke([x-4,y-5,x+4,y+6,x+6,y-11],'#996637',2)
      }
    })
  }
  function joint(x,y,r,angle){
    at(x,y,()=>{
      shape([-r,1,-.7*r,-.82*r,.4*r,-r,r,-3,.72*r,.68*r,-.2*r,r],'#32222a',pitch,3);
      shape([-r,0,-.68*r,-.7*r,.4*r,-r,.71*r,-.49*r,0,-.31*r],'#986449',null);
      stroke([-.8*r,-1,.1*r,-.67*r,.47*r,-.57*r],bone,2);
      stroke([-.74*r,5,.56*r,1],'#65382f',3)
    },1,1,angle)
  }
  function finger(x,y,z,h,r,ring=false){
    const l=Math.hypot(z-x,h-y);
    at(x,y,()=>{
      const w=r*.73;
      shape([0,-r,l*.3,-w,l-2,-r,l+3,0,l,w,.61*l,w,0,r],'#281d27',pitch,4);
      cut([1,-r,l-1,-r,l,0,0,w*.6],['#704a3b','#936349','#493238','#b5895e'],23);
      stroke([0,-r,l*.39,-w,l*.95,-r],'#dbab74',2);
      stroke([8,w*.45,l-6,w*.15],'#522f2d',2.5);
      if(ring)for(let i=-1;i<=1;i++){
        const a=l*.46+5*i;
        stroke([a,-r-2,a+2,0,a-1,r+2],i?'#65412a':'#efb65e',4)
      }
    },1,z<x?-1:1,Math.atan2(h-y,z-x))
  }
  function hands(front){
    if(!front){
      // Palm, knuckle bridge and the lateral thumb, behind the glass.
      path('M-102 14Q-6 -28 86 -12 L154 -52 Q214 27 148 82 L78 110 Q-34 100 -102 14Z','#30202a',pitch,6);
      for(let i=0;i<4;i++)finger(-89+i*27,16+i*7,102+i*17,80-5*i,25);
      cut([66,33,161,-47,172,30,82,83,-52,54],['#271d25','#4e3433','#7e5142','#38232a']);
      finger(175,-61,161,31,26,true);
      finger(160,-118,177,-61,19);
      joint(175,-61,20,.49);
      shape([140,-174,175,-143,178,-110,164,-84,142,-104,151,-130],'#251c24',pitch,4);
      stroke([140,-174,174,-141,176,-118],bone,3);
      stroke([144,-164,158,-138,154,-121],warm,3);
      return
    }
    // Individual folded phalanges come back in front of the taper.
    for(let i=0;i<4;i++){
      const x=-148+i*54,y=11+11*i;
      const a=x+42,b=35+i*18,u=79+i*21,v=51+i*11;
      const m=x+7*i-24,n=y-16-9*abs(i-2);
      finger(a,b,u,v,18-i*.7,i===2||i===0);
      finger(x,y,a,b,14,i===1);joint(a,b,15,.16);
      finger(m,n,x,y,12);joint(x,y,13,.61);
      at(m,n,()=>{
        shape([-10,4,-12,-18,-2,-36,11,-48,3,-22,10,4,0,13],'#38242a',pitch,3);
        stroke([-9,0,-7,-19,11,-48],bone,2.3);
        stroke([-4,1,5,-32],warm,3.6)
      },1,1-i*.088,-.23+i*.25)
    }
  }
  function table(){
    shape([0,708,232,661,1357,661,1600,716,1600,900,0,900],'#100c14','#07050d',6);
    for(let i=0;i<219;i++){
      const x=rng(-36,1578),y=rng(703,901);
      stroke([x,y,x+rng(29,291),y],i%2?'#24141c':'#07070e',rng(1,3))
    }
    for(let j=0;j<5;j++)oval(800,781,275+j*33,56+j*8,null,j%2?'#2e1b21':'#462725',j===2?4:2);
    for(let j=0;j<64;j++){
      const a=j*PI/32,x=cos(a),y=sin(a);
      stroke([800+x*309,781+y*64,800+x*(j%4?331:401),781+y*(j%4?70:86)],'#5b372b',2)
    }
    light(800,782,453,'#07050c',.86,.29);
    for(const [x,y,r] of candles)at(x,y,()=>{
      const h=297;
      oval(0,h+12,79,18,'#050409');
      shape([-27,h,-25,14,-19,3,-9,7,7,8,19,3,25,10,27,h],'#26171c',pitch,7);
      cut([-22,9,7,11,17,224,-19,297],['#653b32','#59372f','#875440','#40252a'],76);
      for(let i=0;i<13;i++){
        const x=rng(-23,19),h=rng(28,136);
        shape([x,11,x+7,8,x+11,27,x+5,h,x+2,h+5,x-2,36],['#694034','#9f6642','#845241'][i%3],null)
      }
      oval(0,h,56,13,'#322126','#0a070a',5);
      oval(0,h-5,51,12,'#291a1f','#735037',3);
      oval(0,h-8,45,10,'#573528');
      for(let i=0;i<10;i++)oval(rng(-39,36),h-6,9,rng(2,6),'#74472e');
      stroke([-28,h-8,-22,h-21,-17,h-70,-10,h-39,-5,h-17],'#613725',4);
      stroke([14,h-8,17,h-94,23,h-8],'#75402e',4);
      oval(0,10,23,9,'#d59b56');oval(-1,9,15,5,'#623425')
    },r)
  }
  function plate(w,h,fn,grain=true){
    const before=c,el=document.createElement('canvas');el.width=w;el.height=h;
    try{
      c=el.getContext('2d');c.scale(.5,.5);fn();
      if(grain){
        const bits=c.getImageData(0,0,w,h),d=bits.data;
        for(let i=0;i<d.length;i+=4){
          if(!d[i+3])continue;
          const z=round((roll()-.55)*Math.min(25,(d[i]+d[i+1])*.22));
          for(let j=0;j<3;j++)d[i+j]=Math.max(3,round((d[i+j]+z)/4)*4)
        }
        c.putImageData(bits,0,0)
      }
    }finally{c=before}
    return el
  }
  let back,base,tips;
  function prepare(){
    if(back)return;
    seed=719;
    back=plate(800,450,()=>{
      vault();nimbus();robes();head();
      at(800,level,()=>both(()=>at(palm,0,forearm)));
      table()
    });
    base=plate(240,206,()=>at(204,222,()=>hands(false)));
    tips=plate(240,206,()=>at(204,222,()=>hands(true)))
  }
  function handsAt(f,front,lift=0){
    at(800+f*palm,level-lift,()=>c.drawImage(front?tips:base,-204,-222,480,412),f,1)
  }
  function paint(t,glow=0){
    prepare();c.drawImage(back,0,0,1600,900);
    for(const [x,y,r] of candles)at(x,y,()=>{
      const k=sin(t*4+x)+sin(t*9+y),a=k*3;
      flash(0,-14,132,'#f1772f',.31+.035*k,1.25);
      shape([0,8,-9,-3,-8,-18,a,-36+k*4,9,-13,7,0],'#f7903d',null);
      shape([0,7,-6,-5,a,-24,7,-3],'#fff3bf',null);
      stroke([0,8,1,-3],pitch,2.2)
    },r);
    if(glow){
      flash(800,215,345,'#f4651b',glow*.21);
      fade(glow,()=>{
        for(let i=0;i<18;i++)at(800,224,()=>{
          const r=259+sin(3*t+i)*8;
          if(sin(i*PI/9+t*.54)<.1) {
            stroke([-12,-r+13,0,-r-5,11,-r+14],straw,2);
            sparkle(0,-r,6)
          }
        },1,1,i*PI/9+t*.54)
      });
      flash(800,147,100,'#fa481e',glow*.78);
      sparkle(800,148,glow*12)
    }
    motes(t,800,672,1476,658,98,'#e4a158',1.2,.44)
  }
  return {paint,handsAt,plate}
})();
