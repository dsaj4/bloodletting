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
  // INSERT STAG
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
  return {rack,Stag,lantern,reward,windows,breathe,mask,knuckle,incense}
})();
