// Painted in a 1600 x 900 layout on 800 x 450 plates, like the title nave.
const Rites=(()=>{
  const cache=new Map(),black='#0b0916',brass='#bc8050',cream='#ffda93';
  const {sin,cos,PI,round,floor}=Math;
  const n=i=>noise(i*17+63);
  function tile(key,fn){
    if(!cache.has(key)){
      const el=document.createElement('canvas'),old=c;
      el.width=800;el.height=450;
      try{
        c=el.getContext('2d');c.scale(.5,.5);c.lineJoin='round';
        fn();cache.set(key,el)
      }finally{c=old}
    }
    c.drawImage(cache.get(key),0,0,1600,900)
  }
  function dot(x,y,col,w=2,h=2){
    c.fillStyle=col;c.fillRect(round(x/2)*2,round(y/2)*2,w,h)
  }
  function twins(x,y,fn){
    for(const f of [-1,1])at(x,y,()=>fn(f),f,1)
  }
  // The court and the ferry each use the released orbit frames locally.
  const claw=new Image(),stele=new Image();
  claw.src='data:image/webp;base64,@@claw@@';
  stele.src='data:image/webp;base64,@@stele@@';
  function reward(hand,x,y,w,angle){
    const image=hand?claw:stele,row=9+round(sin(round(angle*15)/15)*9);
    at(round(x-w/2),round(y-w/2),()=>{
      const k=w/116;
      c.drawImage(image,0,108*row,108,108,4*k,4*k,108*k,108*k)
    })
  }
  // Empty (upper) half of the paired r3 rack stamp, at the original cell scale.
  const plates=new Map();
  for(const [id,images] of Object.entries(@@rack@@)){
    plates.set(id,images.map(data=>{
      const img=new Image();
      img.src='data:image/webp;base64,'+data;
      return img
    }))
  }
  function rack(p,x,y,d){
    const frames=plates.get(p.id.split('~')[0]);
    if(!frames)return false;
    const img=frames[frames.length===2&&p.r%2?1:0];
    if(!img.naturalWidth)return false;
    const w=img.naturalWidth,h=img.naturalHeight/2;
    at(x,y,()=>{
      const k=d/54;
      c.drawImage(img,0,0,w,h,-w*k/2,-h*k/2,w*k,h*k)
    },BL.direction(p)||1,1);
    return true
  }
  function coast(t){
    tile('estuary',()=>{
      light(278,301,213,'#77bbd4',.34,1.26);
      // A drowned cloister, with a second bank visible through the openings.
      for(let i=0;i<14;i++){
        const x=145+19*i,y=465-72*n(i);
        shape([x,532,x,y,x+6,y-13,x+9,y-38,x+11,y-14,x+16,y,x+17,532],'#1b283b82',null);
        stroke([x+9,y-38,x+11,y-14,x+16,y],'#8ab1bb88',2)
      }
      for(let i=0;i<6;i++){
        const x=162+43*i,y=435-7*i;
        stroke([x,533,x,y+29,x+8,y+9,x+21,y,x+35,y+11,x+43,y+27,x+43,533],'#152233',10);
        stroke([x+6,501,x+6,y+28,x+13,y+13,x+21,y+6],'#475566',2);
        dot(x-7,y+12,'#18202d',15,6);
        stroke([x-4,y+22,x-4,y-7,x+9,y-5,x+32,y-12,x+41,y-8,x+43,y+11],'#1b2937',7);
        for(let j=0;j<6;j++)dot(x+j*7,y-12-j,'#263746',4,5+floor(n(j+i)*10));
        for(let j=0;j<5;j++)dot(x+6,y+31+j*12,'#354151',3)
      }
      for(const [x,y,w] of [[204,361,14],[306,305,22],[345,350,12]]){
        shape([x-w,445,x-w,y,x-w-3,y-4,x-6,y-24,x,y-80,x+5,y-25,x+w+3,y-3,x+w,y,x+w,437],
          '#192331',null);
        for(let j=-1;j<=1;j++){
          const u=x+round(j*w*.61);
          dot(u-2,y+7,'#313444',5,37);dot(u-1,y+11,'#bc796178',2,19);
          dot(u,y-15,'#111a27',2,9)
        }
        stroke([x,y-80,x-6,y-21,x-w-2,y-1],'#7c9398',1.4);
        for(let j=0;j<4;j++)dot(x-w-3,y+43+j*4,'#101927',2*w+6,2);
        dot(x-w-2,y-3,'#3d4855',2*w+4,3)
      }
      light(277,478,201,'#719ba3',.23,.29);
      for(let i=0;i<130;i++){
        const x=141+n(i)*261,y=476+n(i+81)*54;
        dot(x,y,i%7?'#14203193':'#bd7955',2+floor(n(i+16)*7),2)
      }
      for(let i=0;i<36;i++){
        const x=100+n(i+427)*342,y=211+n(i+44)*290;
        stroke([x,y,x+27,y-2,x+73,y],'#9abac51a',2+4*n(i))
      }
      for(let i=0;i<6;i++){
        const x=215+n(i)*132,y=200+n(i+8)*86,k=4+n(i+3)*9;
        stroke([x-k,y-4,x-3,y-2,x,y+1,x+k*.52,y-5,x+k,y-6],'#172333b0',2)
      }
      for(let j=0;j<4;j++){
        const x=184+55*j,y=502+11*sin(j*4);
        light(x,y,16,'#fd9942',.53);dot(x,y,cream,3,4)
      }
    });
    flash(300,283,243,'#75bad4',.09+.035*sin(t*.58));
    for(let i=0;i<80;i++){
      const x=185+n(i)*155+8*sin(t+i),y=539+n(i+4)*113;
      fade(.24+.22*sin(t*1.2+i),()=>dot(x,y,'#85c2cd',3+18*n(3*i),2))
    }
  }
  // Submerged mantle. Keep the middle hollow. Light travels out along the cilia.
  function veil(t,tap,red){
    tile('hood',()=>{
      light(1016,266,144,'#030713',.97,1.12);
      light(1011,211,114,'#28566b',.47,.82);
      for(let i=0;i<25;i++){
        const u=(i-12)/12,x=1014+u*107,y=153+69*u*u+8*sin(i*.89);
        const len=32+81*u*u+32*n(i),dx=-15+u*29;
        shape([x-9,y+3,x,y-6,x+9,y,x+dx*.15+5,y+len*.38,x+dx,y+len,x+dx*.37-6,y+len*.52],
          i%2?'#172532':'#213443','#0c101d',2);
        stroke([x-6,y,x-7,y+23,x+dx*.4-4,y+len*.58,x+dx,y+len],i%3?'#467079':'#b88d62',1.9);
        for(let j=0;j<4;j++)dot(x-4+dx*j*.056,y+10+j*4,'#080910',5);
        oval(x,y,5,6,'#261925','#855943',1.6);
        dot(x-2,y-4,'#ffca87')
      }
      // Weighted seams and strands of pearls follow the fold of the hood.
      for(let k=0;k<3;k++){
        for(let j=0;j<60;j++){
          const q=j/59,x=1098+198*q+13*k,y=58+k*8+222*q+120*sin(q*PI);
          oval(x,y,3.3,3.7,'#120d1b',k===1?'#99704a':'#4e3432',1.4);
          if(j%4===0)dot(x-2,y-3,k===1?'#e3a568':'#916959')
        }
      }
      for(let j=0;j<58;j++){
        const x=900+j*3.95,y=234-106*sin(j*PI/63);
        dot(x,y,j%3?'#976042':'#f7c17e',2,4)
      }
      for(let i=0;i<28;i++){
        const x=1056+118*n(i),y=32+(x-1056)*.53+36*n(i+8);
        stroke([x,y,x+12,y+6,x+35,y+31],'#71607550',1.7)
      }
      // Rows of nacre growing along the far shoulder.
      for(let j=0;j<3;j++)for(let i=0;i<13;i++){
        const x=1255+i*17+j*8,y=352-24*j+37*sin(i*.23)-i*2+n(i+j*11)*15;
        const r=2+9*n(i+j*14);
        oval(x,y,r,r*.79,'#141322','#594448',2);
        stroke([x-r,y,x-r*.6,y-r*.6,x+2,y-r*.78],j?'#73575a':'#ac8062',2);
        oval(x,y,r*.42,r*.34,'#060714','#39515e',1.2)
      }
    });
    const breath=.5+.5*sin(t*1.23);
    flash(1010,250,127,'#247f9c',.16+.12*breath+.17*tap);
    for(let i=0;i<15;i++){
      const u=(i-7)/7,x=1011+u*92,y=196+65*u*u;
      const len=32+54*n(i)+51*Math.abs(u),phase=t*1.15+.43*i;
      const strand=[];
      for(let j=0;j<=16;j++){
        const q=j/16,xx=x+q*(-26+19*sin(phase-4*q)+14*u),yy=y+q*(len+7*sin(phase));
        strand.push(xx,yy)
      }
      stroke(strand,'#090c19',5);
      stroke(strand,i%3?'#386170':'#976752',1.8);
      for(let j=1;j<=16;j+=3){
        const a=.5+.5*sin(phase-j*.42);
        fade(.28+.72*a,()=>dot(strand[j*2],strand[j*2+1],i%3?'#87dfd5':'#f6c787',2,3))
      }
      const a=.5+.5*sin(phase-6),X=strand[32],Y=strand[33];
      oval(X,Y,2.2,4,i%3?'#54abaf':'#d69168');
      flash(X,Y,14,'#4cc9dc',.26*a+.25*tap);
      dot(X-1,Y-2,'#c5f8de')
    }
    // Soft arms are tapered along the centreline. The cups sit on the inner curve.
    for(const f of [-1,1])for(let i=0;i<2;i++){
      const a=t*.94+i*1.83+f*.71;
      // Bend around the dark centre of the hood. The two trailing ends
      // start curling at different depths and never move as a rigid pair.
      const arm=[],L=163+i*31+13*f+9*sin(a);
      for(let j=0;j<=44;j++){
        const q=j/44,hook=Math.max(0,q-.62)*10;
        const x=1010+f*(42+46*i)+q*(f*27-29+sin(a-6*q)*16)
          +f*(i?-1:1)*(1-cos(hook))*(13+4*sin(a));
        const y=163+35*i+Math.min(.62,q)*L+(19+4*sin(a))*sin(hook)+q*13;
        arm.push([x,y,1+12*(1-q)**1.45])
      }
      const left=[],right=[],cups=[];
      for(let j=0;j<arm.length;j++){
        const [x,y,r]=arm[j], [u,v]=arm[Math.max(0,j-1)],[z,w]=arm[Math.min(j+1,44)];
        const h=Math.hypot(z-u,w-v)||1,sx=(w-v)/h,sy=(u-z)/h;
        left.push([x-r*sx,y-r*sy]);right.push([x+r*sx,y+r*sy]);
        if(j%3===2&&r>3)cups.push([x-f*sx*r*.68,y-f*sy*r*.68,r*.39])
      }
      const border=left.concat(right.slice().reverse()).flat();
      shape(border,Ferry.grad(0,165,0,335,'#161521','#352539','#6f4243','#402433'),black,3);
      stroke(left.flat(),'#ab7259',2.3);
      stroke(right.flat(),'#486273',1.8);
      stroke(arm.slice(0,26).map(([x,y,r])=>[x-r*.37,y]).flat(),'#83554d',2.6);
      for(const [x,y,r] of cups){
        oval(x,y,r,r*.74,'#140d20','#b88260',1.4);
        dot(x-2,y-2,'#ffd395')
      }
    }
    tile('brow',()=>{
      // Break the attachment line with overlapping wet folds of the cowl.
      for(let j=0;j<32;j++){
        const u=(j-15.5)/16,x=1012+u*108,y=145+68*u*u;
        const z=y+11+17*n(j);
        shape([x-7,y,x+2,y-6,x+9,y,x-3,z,x-8,z+5],'#17141e','#0c0c16',1.6);
        stroke([x-7,y,x+1,y-4,x+5,y],j%3?'#795240':'#c68750',2);
        dot(x-4,z-7,j%3?'#3c363e':'#ac8869')
      }
    });
    light(1015,159,102,'#080917',.73,.44);
    if(red)flash(1012,257,163,'#e73329',.41*red)
  }
  function wrist(t){
    tile('cuff',()=>{
      for(let j=0;j<3;j++)for(let i=0;i<15;i++){
        const x=1230+i*24+j*8,y=531-23*j-75*(i/15)**2+11*sin(i*.41)+9*n(i+3*j);
        shape([x-13,y-18,x-8,y+4,x,y+12,x+11,y+1,x+13,y-22,x,y-12],
          j%2?'#202132':'#1c1c2a',black,3);
        stroke([x-11,y-14,x-6,y+2,x,y+8,x+6,y+2],i%4?'#514049':'#826450',2)
      }
      for(let i=0;i<9;i++){
        const x=1180+5*i,y=516+i*12;
        oval(x,y,10,8,black,'#8a593f',2);
        oval(x,y,6,5,'#344757','#14121d',2);
        dot(x-4,y-4,'#edbf87',4)
      }
      for(let i=0;i<28;i++){
        const x=1084+4*i,y=541-23*sin(i*.069);
        stroke([x,y,x+8,y+5,x+16,y+6],i%3?'#301725':'#cd8653',2)
      }
      for(const [x,y] of [[866,513],[855,561],[896,595],[1097,494],[1020,562]]){
        for(let j=0;j<5;j++)stroke([x-10+j*4,y-9,x-11+j*4,y-3,x-7+j*4,y+4],'#391c29',1.6);
        stroke([x-11,y-7,x-5,y-12,x+6,y-10],'#ffc57c',2)
      }
    });
    flash(1189,543,56,'#6fbfca',.11+.06*sin(t))
  }
  function lantern(t,tap){
    tile('lattice',()=>twins(600,0,()=>{
      for(let j=0;j<6;j++){
        const x=143-j*4,y=284+j*36;
        shape([x,y-16,x+6,y,x-4,y+17,x-10,y],'#57232b',black,3);
        stroke([x-9,y,x,y-16,x+5,y],'#e5974a',2);
        dot(x-4,y-6,'#ffe597',4,6)
      }
      for(let j=0;j<6;j++){
        const x=18+j*19,y=235+4*sin(j);
        stroke([x-10,y,x,y+14,x+10,y],'#e39958',2);
        dot(x-2,y+11,cream,4,4)
      }
      for(let i=0;i<5;i++){
        const x=106+i*3,y=194+6*sin(i*.4);
        stroke([x,y,x+13,y-11,x+13,y-23],'#be7d4c',1.4)
      }
    }));
    flash(600,338,206,'#ffbb51',.06+.04*sin(t*1.5)+tap*.1)
  }
  // The apse sits behind the priest. Broken lancets let in cool light.
  function windows(){
    twins(800,0,()=>{
      for(const x of [534,658]){
        const y=x===534?9:72;
        at(x,y,()=>{
          const lancet=[-45,455,-45,121,-35,79,-18,48,0,21,19,48,36,79,45,121,45,455];
          shape(lancet,'#242437','#0a0a17',14);
          stroke(lancet,'#91604d',2);
          c.save();shape(lancet,'#15192e',null);c.clip();
          for(let j=0;j<10;j++)for(let i=-2;i<=2;i++){
            const u=i*20,v=j*46+Math.abs(i%2)*23+47;
            const cols=['#2c3854','#433451','#39516a','#5d2841','#865144','#614162'];
            shape([u,v-22,u+10,v,u,v+22,u-10,v],cols[floor(n(j*14+i+7)*6)],'#13111f',2);
            stroke([u-7,v,u,v-17],'#bba39465',1.5)
          }
          for(let j=0;j<4;j++)dot(-44,135+j*84,black,90,5);
          for(let j=0;j<33;j++){
            const v=n(j+floor(y))*363+83,u=n(j+146)*76-38;
            stroke([u,v,u+7,v-10,u+4,v-11,u+13,v-19],black,1.5);
            dot(u,v,'#fcb39486',2,3)
          }
          for(let j=0;j<12;j++){
            const a=j*PI/6;
            at(0,102,()=>shape([0,0,-7,-18,0,-37,7,-18],j%2?'#75414c':'#433354','#130f1e',2),1,1,a)
          }
          oval(0,102,10,10,'#dc814e',black,3);
          light(0,102,47,'#ff985c',.36);
          for(let j=0;j<6;j++)dot(-46,412+j*7,'#10091983',98,8);
          c.restore();
          stroke([0,23,0,456],black,5);
          stroke([-50,456,-50,122,-36,73,0,16,37,73,51,122,51,456],'#3f2930',7);
          light(0,130,114,'#9677b7',.16,1.8)
        })
      }
    })
  }
  function feather(x,y,w,h,angle,lightness){
    at(x,y,()=>{
      const edge=lightness>1?'#ae7950':lightness?'#766064':'#44394b';
      const left=['#1b1b2f','#323047','#50333a'][lightness];
      const right=['#111120','#1a1b2e','#2f2131'][lightness];
      const spine=.23*w;
      shape([0,-8,-w,.3*h,-w*.8,.61*h,spine,h,w*.96,.51*h,w*.8,.23*h],left,black,3);
      shape([0,1,spine,h-3,w*.87,.5*h,w*.75,.28*h],right,null);
      for(let j=0;j<13;j++){
        const k=.21+j*.054,u=spine*k,v=k*h,span=w*(1-k)*1.04;
        for(let f of [-1,1]){
          const q=span*(.72+.39*n(j+51+floor(x)));
          stroke([u,v,u+f*q*.61,v-h*.09,u+f*q,v-h*.18],j%4?'#0e0c1a9f':edge,j%4?1.4:2)
        }
      }
      stroke([-w*.86,h*.35,-w*.7,h*.57,spine,h-1],edge,2);
      stroke([0,0,spine*.3,h*.38,spine,h-5],lightness===2?'#d5a267':edge,2.3);
      if(lightness===2){
        shape([0,h*.28,8,h*.42,3,h*.63,-6,h*.42],'#281622','#8d5836',2);
        dot(0,h*.4,'#c45034',3,6)
      }
    },1,1,angle)
  }
  function mantle(){
    twins(800,0,()=>{
      // Primaries grow out from the scapula in overlapping ranks.
      for(let i=0;i<12;i++){
        const a=i/11;
        feather(139+45*a,312+113*a,32-8*a,210-96*a+11*sin(i*2),
          -2.59+1.32*a,i%3===0?1:0)
      }
      for(let i=0;i<10;i++){
        const a=i/9;
        feather(108+59*a,336+76*a,24,176-81*a,-2.6+1.48*a,i%5===2?2:1)
      }
      for(let i=0;i<11;i++){
        const x=91+i*21,y=310-i*4;
        feather(x,y,28,204+37*sin(i*.59),.37+i*.046,i%3?0:1)
      }
      for(let j=0;j<3;j++)for(let i=0;i<10;i++){
        const x=97+i*19-j*8,y=311+34*j-i*10;
        feather(x,y,23,134+13*sin(i*2+j),.41+i*.076,j===2&&i%3===0?2:1)
      }
    })
  }
  function breathe(t,glow){
    const v=sin(t*1.43)*3-6*glow;
    at(0,round(v),()=>tile('plumage',mantle))
  }
  function mask(){
    // Gold and bone inlays follow the original blind mask, leaving its eyes sealed.
    twins(800,0,()=>{
      for(let i=0;i<6;i++){
        const x=86+12*i,y=266-16*i;
        feather(x,y,15,120-i*5,.26-.14*i,i===0?2:1)
      }
      for(let i=0;i<6;i++){
        const x=29+7*i,y=151-2*i;
        shape([x,y,x+6,y+4,x+3,y+26,7+i*4,266-3*i],
          i%2?'#94603b':'#714133','#291524',1.8);
        stroke([x,y,x+2,y+11,8+i*4,250-3*i],i%2?'#f8c77c':'#c68b52',1.8)
      }
      shape([3,186,17,156,25,147,16,225,1,328],'#70402d','#1b101a',3);
      shape([3,186,15,166,8,225,1,312],'#efb766',null);
      stroke([3,185,9,171,3,250],'#ffdb8e',2);
      for(let j=0;j<18;j++){
        const q=j/17;
        dot(27+q*58,131-6*sin(q*PI)+19*q,'#ddaa68',3,3);
        dot(108+q*36,154-79*q,'#cc8548',2,4)
      }
      oval(91,193,17,22,'#110e19','#a5744d',3);
      oval(91,193,12,16,'#432133','#24101d',4);
      stroke([82,195,85,183,92,178],'#ffcc78',2);
      for(let i=0;i<8;i++){
        const x=91+sin(i*.4)*3,y=210+i*12;
        oval(x,y,3+i%2*2,7,black,i%2?brass:'#754436',1.8)
      }
      jewel(90,309,7,'#8d2436',1.65);
      for(let j=0;j<4;j++){
        const x=18+14*j,y=300-10*j;
        stroke([x,y,x+7,y-8,x+5,362+9*sin(j),x-1,382-13*j,x-3,y+18],'#251622',5);
        stroke([x,y,x+3,y+29,x,377-13*j],'#8f5736',2);
        dot(x-1,y+4,'#ffd588',2,6)
      }
      // A second, inset row of small feathers binds the longer flight feathers.
      for(let j=0;j<11;j++)feather(55+13*j,393-j*9,13,91+12*sin(j*.7),.74+.026*j,j%4===1?2:0);
      for(let j=0;j<9;j++){
        const x=146+j*12,y=250+j*10;
        feather(x,y,16,106-j*5,-.51-.064*j,j%3===1?2:1)
      }
      // Small hollow sections keep the hand and shoulder distinct in silhouette.
      for(let j=0;j<18;j++){
        const a=j*.074,x=140+137*sin(a),y=240+128*(1-cos(a));
        oval(x,y,5,6,'#1f101d',j%3?'#684335':'#c08d57',1.8);
        dot(x-2,y-4,'#e9b072')
      }
    });
    jewel(800,147,12,'#cb1c32',1.59);
    stroke([794,143,800,132,804,142],'#ffe2a3',2)
  }
  function knuckle(x,y,a,b,i){
    at(x,y,()=>{
      const length=Math.hypot(a-x,b-y);
      for(let j=0;j<4;j++){
        const u=length*.28+4*j;
        stroke([u,-10,u+4,-2,u+3,8],j===1?'#eab371':'#3d2229',2)
      }
      oval(0,0,9,10,'#2e1823','#875237',2);
      oval(0,0,5,6,i%2?'#b27647':'#651927',black,1.4);
      dot(-2,-5,cream,3,3)
    },1,1,Math.atan2(b-y,a-x))
  }
  function incense(t,glow){
    fade(.61+.22*sin(t*.59),()=>tile('shafts',()=>{
      twins(800,0,()=>{
        for(let i=0;i<49;i++){
          const x=502+n(i)*202,y=56+n(5*i)*170,k=x-237;
          shape([x,y,x+4+n(i+1)*19,y,k+39,644,k,644],i%4?'#9d99ea09':'#ffae7b0d',null)
        }
        const falloff=c.createLinearGradient(0,416,0,644);
        falloff.addColorStop(0,'transparent');falloff.addColorStop(1,'black');
        c.save();c.globalCompositeOperation='destination-out';
        c.fillStyle=falloff;c.fillRect(0,416,800,228);c.restore();
        for(let j=0;j<80;j++){
          const x=340+n(j+2)*282,y=666+163*n(j);
          dot(x,y,j%3?'#a9574747':'#a289b256',3+n(j+4)*29,2)
        }
      })
    }));
    const pulse=.5+.5*sin(t*1.17);
    flash(800,148,83,'#fa3220',.21+.15*pulse+.31*glow);
    for(let f of [-1,1]){
      flash(800+f*90,309,38,'#ff571a',.11+.23*pulse);
      for(let j=0;j<25;j++){
        const k=(n(j)+t*.063)%1,y=530-361*k,x=800+f*(193+91*n(j+72)+9*sin(t+j));
        fade(sin(PI*k)*.74,()=>dot(x,y,j%3?cream:'#fff0eb',2,j%6?2:5))
      }
      for(let j=0;j<3;j++){
        const x=800+f*(751-j*3);
        for(let i=0;i<32;i++){
          const k=i/32,v=x+22*k*sin(6*k+t*.8+j*.24);
          dot(v,462-k*200,'#b994a213',3+9*k,6)
        }
      }
    }
  }
  return {rack,coast,veil,wrist,lantern,reward,windows,breathe,mask,knuckle,incense}
})();
