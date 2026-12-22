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
  return {rack,Stag,lantern,reward}
})();
