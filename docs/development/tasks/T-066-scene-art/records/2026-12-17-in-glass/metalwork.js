// Additional relief sits on the eight approved bodies. Only stationary
// sockets carry trim; bell cups and finger bones still turn on their old pins.
const Ornaments=(()=>{
  const cache=new Map();
  const both=f=>{f(-1);f(1)};
  function carving(style,n){
    return Cast.mold(({tube,sphere,gem,relief,spin})=>{
      const rib=(m,...points)=>tube(points,m,7);
      const sides=(m,points)=>both(s=>rib(m,...points.map(([x,...t])=>[x*s,...t])));
      const nail=(x,y,z,r,m)=>sphere(x,y,z,r,r,r*.76,m,8);
      const cut=(x,y,z,h=9)=>{
        rib('pitch',[x+4,y-h,z,.08],[x,y,z+2,1.8],[x-3,y+h*.6,z,.1]);
        rib('chalk',[x+2,y-h*.34,z+1,.25],[x+1.9,y+3,z+2,1.25],[x-3,y+h,z,.05])
      };
      const socket=(x,y,z,w,h)=>{
        gem(x,y,z,w+2,h+3,3,'binding',4);
        gem(x,y,z+2,w,h,4,'pitch',4);
        gem(x,y,z+4,w-1,h-1,6,'glaze',6);
        nail(x-1,y-1,z+9.2,1.6,'chalk')
      };
      const scale=(x,y,z,w,h,m='glaze')=>{
        relief([[x-w*.2,y-h],[x+w,y-h*.25],[x+w*.73,y+h*.32],[x,y+h],[x-w,y+h*.3],[x-w*.88,y-h*.29]],z,7,m,-1,-1);
      };
      const pulp=(x,y,z,w,h,mat='skin')=>{
        sphere(x,y,z,w,h,4.5,mat,9);
        rib('fibre',[x-w*.6,y+1,z+3,.6],[x-w*.43,y-h*.47,z+4,1.4],[x+w*.41,y-h*.59,z+4,.2])
      };
      const horn=(x,y,z,dx,dy,w=4.8)=>{
        rib('ivory',[x,y,z,w],[x+dx*.27,y+dy*.50,z+2,w*.78],[x+dx,y+dy,z+4,.12]);
      };
      const facet=(x,y,z,w,h)=>{
        gem(x,y,z,w+2,h+2,4,'pitch',5);
        gem(x,y,z+4,w,h,6,'crystal',5);
        rib('silver',[x-w*.72,y-h*.36,z+4,.5],[x,y-h,z+5,1.4],[x+w*.88,y-h*.34,z+4,.2]);
      };
      if(style===1){
        // Broad, chipped ivory planes with deep gouges on their lit side.
        if(n===5){
          for(const s of [-1,1]){
            cut(-60,31*s,34,9);cut(-35,30*s,29,9);
            rib('chalk',[-84,s*22,22,.6],[-67,s*21,36,2.7],[-50,s*18,37,1.1],[-29,s*20,27,.2])
          }
          for(const x of [-7,18,43,68])rib('ivory',[x-5,-10,16,1],[x-7,0,19,2],[x+1,12,15,.15]);
        }
        if(n===2)both(s=>{cut(s*20,-15,17,12);cut(s*20,13,14,7)});
        if(n===8||n===1){
          sides('ivory',n===1?[[6,-6,16,2.1],[29,-19,13,2],[41,-30,12,.1]]:
            [[3,-16,18,3],[24,-17,19,4],[37,-33,15,.15]]);
          both(s=>cut(s*23,n===1?-8:-22,n===1?14:19,6))
        }
        if(n===4)sides('ivory',[[1,-32,8,1.1],[12,-31,9,3.9],[31,-17,7,2.4],[43,-21,0,.12]]);
        if(n===3){cut(-30,-13,12,10);cut(-28,1,12,9);gem(-12,-7,21,6,8,4,'ivory',5)}
        if(n===7)for(const [x,y,z] of [[-63,2,26],[-36,13,24],[-12,26,21]]){
          rib('ivory',[x+10,y-14,z-5,.3],[x+1,y-9,z,3.1],[x,y+4,z,4.4],[x+11,y+12,z-3,.4])
        }
        return
      }
      if(style===2){
        // Enamel occupies recessed, rounded islands held by brass dividers.
        if(n===5){
          for(const s of [-1,1]){
            for(let j=0;j<3;j++){
              const x=-71+21*j;
              scale(x,s*29,34-j*2,10,9);
              rib('binding',[x-11,s*27,36-j*2,1.3],[x,s*39,36-j*2,2.2],[x+11,s*27,36-j*2,1.3])
            }
            nail(-51,s*38,36,2,'gold')
          }
          for(let i=0;i<4;i++){
            const x=-10+22*i;
            rib('binding',[x,-9,17,.9],[x+9,0,21,2],[x+20,-10,16,.8]);
            socket(x+8,7,18,4,5);
          }
          socket(83,0,21,7,11);
        }
        if(n===7){
          for(const [x,y,z] of [[-80,-10,31],[-59,6,30],[-32,19,26],[-8,28,23]])socket(x-3,y,z,6,10);
          rib('binding',[-89,-22,14,2],[-67,-19,33,2.9],[-50,-21,33,2.6],[-31,-26,16,1]);
          for(const a of [0,.7,1.4,2.1,2.8,3.5]){
            const r=34-a*3.25;
            nail(50+r*Math.sin(a),r*Math.cos(a),14-a,3.9,'glaze')
          }
        }
        if(n===12){
          socket(-15,32,20,8,9);
          rib('binding',[-3,-12,15,.1],[9,-10,20,1.7],[19,-12,16,.1]);
          socket(24,5,17,4.5,8)
        }
        if(n===1||n===4||n===8)socket(0,n===1?-5:n===4?-25:-19,n===8?26:19,7,9);
        if(n===1||n===2||n===8)both(s=>{
          const x=s*(n===1?23:n===2?24:25),y=n===1?-7:n===2?-19:-21;
          socket(x,y,n===1?12:19,n===1?4:6,n===2?11:6)
        });
        if(n===2){
          sides('binding',[[12,-10,20,1.5],[23,-2,21,2],[39,-13,19,.5]]);
          sides('binding',[[11,9,21,1.8],[21,17,20,1.5],[31,10,14,.8]])
        }
        if(n===4)sides('glaze',[[2,-29,8,3.9],[14,-28,8,5],[26,-19,7,2.8],[35,-16,6,.1]]);
        if(n===3){
          socket(-12,-7,22,9,11);
          rib('glaze',[4,-16,16,3],[22,-25,14,3.8],[42,-32,7,.1]);
          for(const y of [-23,-9,6])nail(-30,y,14,3.2,'gold')
        }
        return
      }
      if(style===3){
        // Knots and porous spurs track the direction of load along each frame.
        if(n===5){
          for(const s of [-1,1]){
            rib('skin',[-88,s*18,23,2],[-69,s*23,33,8],[-45,s*17,40,6],[-33,s*18,30,6],[-16,s*30,23,2]);
            for(let j=0;j<4;j++){
              const x=-75+16*j,y=19+j%2*3,z=35-3*Math.abs(j-2);
              pulp(x,s*y,z+4,9,6);
              horn(x,y*s,z+8,(j-2)*4,(14-j%2*5)*s,5)
            }
          }
          rib('skin',[-20,4,14,3],[-9,-1,21,5],[9,-8,19,4],[38,-8,16,1],[71,-5,16,3]);
          for(let x=0;x<68;x+=16)horn(x,7,19,7,11,4.3);
          pulp(77,1,14,9,12);
        }
        if(n===7){
          for(let j=0;j<5;j++){
            const x=-76+j*17,y=30-42*(1-j/5)**2,z=32-j*2;
            pulp(x,y,z,7,11);horn(x-4,y-3,z+3,10,-19+j,5)
          }
          rib('skin',[-91,-25,17,3],[-67,-22,32,6],[-43,-24,29,4],[-32,-28,13,.3]);
          for(let i=0;i<6;i++){
            const a=i*.41,r=34-a*3.25;
            pulp(50+r*Math.sin(a),r*Math.cos(a),12-a,4,6)
          }
        }
        if(n===3){
          pulp(-14,-7,20,12,10);horn(-22,-13,21,-6,-19,5);
          for(let j=0;j<4;j++)horn(9+j*7,-13-j*3,14,1,8-j,3.5);
          rib('skin',[-12,-11,20,4],[14,-23,17,4],[31,-30,13,2.2],[44,-32,7,.1])
        }
        if(n===4||n===8||n===1){
          const y=n===4?-29:n===1?-7:-20,z=n===8?23:17;
          both(s=>{
            const dy=n===4?11:n===1?-12:-4;
            rib('skin',[0,y,z,4],[s*15,y+dy*.41,z-4,6.3],[s*29,y+dy,z-6,4],[s*39,y+dy*1.32,z-8,.1]);
            pulp(s*13,y+.47*dy,z,7,5);
            horn(s*14,y+dy*.41,z+4,s*9,n===4?-11:-14,4.5)
          });
          pulp(0,y,z+4,n===4?8:9,n===8?11:8);
        }
        if(n===2)both(s=>{
          for(let j=0;j<3;j++){
            const y=-26+17*j;
            rib('skin',[s*10,y+9,21,1.2],[s*19,y+5,20,6.7],[s*(34-j*3),y,16,3],[s*(36-j*3),y-6,14,.4]);
            horn(s*16,y+7,24,s*12,-8)
          }
        });
        if(n===12){
          pulp(-16,31,17,13,10);
          rib('skin',[-32,-3,9,2],[-23,16,19,4],[-16,31,21,6],[17,28,16,3],[31,16,9,1]);
          for(let j=0;j<3;j++)pulp(-20+7*j,29+j*4,22,5,4)
        }
        return
      }
      // Silver catches only along arrises, leaving the inner voids black.
      if(n===5){
        for(const s of [-1,1]){
          rib('silver',[-84,s*35,34,1],[-62,s*32,38,3],[-46,s*21,40,2],[-20,s*31,31,.6]);
          facet(-52,25*s,39,10,10);
        }
        facet(-76,0,29,6,15);facet(80,0,19,8,13);
        for(const x of [0,29,58])facet(x,7,18,6,8)
      }
      if(n===1||n===8||n===4){
        facet(0,n===1?-4:n===4?-26:-19,n===8?26:18,7,n===1?10:9);
        sides('silver',n===4?[[3,-29,14,1],[22,-27,12,2.6],[36,-17,7,.2]]:
          [[8,-14,19,.2],[23,-20,18,2.3],[38,-31,13,.1]])
      }
      if(n===3){facet(-14,-7,19,11,14);rib('silver',[-4,-12,16,1.4],[18,-18,13,2],[44,-31,7,.1])}
      if(n===2)both(s=>{
        facet(s*21,-15,17,10,16);
        rib('silver',[s*35,-8,17,.5],[s*19,-2,22,2],[s*10,15,21,.4])
      });
      if(n===12)facet(-12,30,21,9,12);
      if(n===7)for(const [x,y,z] of [[-64,4,32],[-33,19,26],[-9,27,22]])facet(x,y,z,6,13);
    })
  }
  function fit(style,n,mesh,turn){
    if(!style)return mesh;
    const key=[style,n,turn].join('.');
    if(!cache.has(key)){
      const trim=carving(style,n),k=mesh.points.length;
      const add=turn?trim.points.map(([x,y,z])=>[-y,x,z]):trim.points;
      cache.set(key,{add,faces:mesh.faces.concat(trim.faces.map(([a,b,c,m])=>[a+k,b+k,c+k,m]))})
    }
    const {add,faces}=cache.get(key);
    return {points:mesh.points.concat(add),faces}
  }
  return {fit}
})();
