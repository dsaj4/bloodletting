/* The suspended reliquary. Its chambers, vessels, sockets and brass cage
   share the scene cabinet's actual triangle rasterizer and pigment ramps. */
const Reliquary=(()=>{
  let mesh;
  const plates=new Map();
  function castHeart({spin,sphere,tube,gem}){
    spin(0,0,-6,[[-22,4],[-16,19],[-9,28],[3,26],[16,22],[29,15],[39,5],[43,2]],'red',24,1.09);
    sphere(8,1,1,21,35,24,'red',24,8);
    sphere(-12,5,5,16,28,18,'red',22,-6);
    sphere(-18,-10,10,12,14,11,'vein',16,3);
    sphere(18,-12,5,15,14,17,'red',18,2);
    for(let i=0;i<4;i++){
      const x=[-23,-12,2,20][i],y=[-35,-42,-45,-37][i],z=[-3,8,-7,-4][i];
      tube([[x*.61,-10,z,7],[x*.73,-24,z+2,6],[x,y,z,5]],i%2?'red':'vein',13);
      spin(x,y,z,[[3,5],[2,6,'brass'],[0,6.4,'rim'],[-1,4.8],[-.7,0,'ink']],'brass',14)
    }
    tube([[-5,-10,15,8],[-8,-24,12,7],[-2,-32,13,7],[9,-31,11,6],[15,-21,7,6],[11,-13,3,6]],'red',15);
    tube([[-13,-15,14,5],[-7,-18,17,6],[0,-15,22,5],[11,-21,19,4],[20,-23,15,4],[27,-26,7,3]],'vein',12);
    for(let j=0;j<3;j++)sphere(-24+j*2,-10-j*3,16,5,5,5,'red');
    const veins=[
      [[-25,-16,15,2],[-18,-10,21,2],[-10,-7,24,2],[1,-9,28,2],[18,-16,21,2],[28,-9,12,1]],
      [[6,-12,27,2.4],[2,-5,26,2.3],[-3,0,26,2],[-7,10,25,1.9],[-6,17,20,1.6],[-1,26,16,1],[0,36,6,.55]],
      [[3,-10,25,1.5],[10,-4,27,1.3],[18,2,23,1.2],[19,13,18,.6],[12,24,13,.3]],
      [[13,-12,23,1.3],[23,-7,23,1.4],[26,4,19,.8],[23,13,13,.36]],
      [[-4,3,25,1.2],[-14,7,25,1],[-20,15,19,.6],[-17,22,14,.3]],
      [[-7,-8,23,1.3],[-21,1,22,1.5],[-23,9,22,.6],[-21,12,21,.3]],
      [[1,0,25,1.4],[6,8,25,1.1],[5,17,21,1.3],[7,20,19,.3]],
      [[-6,14,21,1.2],[-12,20,21,.6],[-9,27,14,.3]]
    ];
    for(const a of veins){
      tube(a,'vein',6);
      tube(a.map(([x,y,z,r])=>[x+.76*r,y-.44*r,z+.9*r,.35*r]),'hide',5)
    }
    for(const f of [-1,1]){
      tube([[f*32,-22,3,1],[f*35,-14,4,2],[f*34,1,7,1.7],[f*28,16,11,1.4],[f*12,32,9,1],[0,41,6,1.5]],'rim');
      tube([[f*31,-17,8,1],[f*29,-2,15,1],[f*24,8,19,.76],[f*21,21,13,.48]],'brass');
      gem(f*33,-15,7,4,5,4,'rim');gem(f*33,-15,11,2,3,1,'red')
    }
    spin(0,36,0,[[-3,7],[-2,8,'rim'],[0,8,'brass'],[2,5,'rim'],[6,3,'brass'],[10,1,'rim']],'brass',16);
    gem(0,36,8,3.6,5,3,'rim',4);gem(0,36,11,2.7,3.6,1,'red',4)
  }
  function draw(t,pulse,lift){
    mesh??=Cast.mold(castHeart);
    const yaw=round(2*sin(t*1.24)),beat=round(pulse*9);
    const key=yaw+'-'+beat;
    if(!plates.has(key))plates.set(key,Cast.render(mesh,{yaw:yaw*.027,pitch:.155,pulse:beat*.011,width:108,size:202}));
    const size=340;
    c.drawImage(plates.get(key),800-size/2,193-size/2-lift,size,size)
  }
  // The same casting slowly pitches away from the light once its chains part.
  function sinking(p){
    mesh??=Cast.mold(castHeart);
    const i=round(p*24),key='sink'+i;
    if(!plates.has(key)){
      const t=i/24,plate=Cast.render(mesh,{yaw:.14-.77*t,pitch:.1+.32*t,width:114,size:280,pulse:.076*(1-t)});
      const g=plate.getContext('2d'),pic=g.getImageData(0,0,280,280);
      for(let j=0;j<pic.data.length;j+=4){
        const d=pic.data,y=(j/1120|0)/280;
        const lit=d[j+1];
        d[j]*=1-.68*t*y;
        d[j+1]+=t*(4+(1-y)*14);
        d[j+2]+=t*(12+(1-y)*17+lit*.36)
      }
      g.putImageData(pic,0,0);plates.set(key,plate)
    }
    c.drawImage(plates.get(key),-238,-238,476,476)
  }
  return {draw,sinking}
})();
