// Each piece has its own receiving surface, liquid passage and mount.
// Coordinates: 100 units per cell, y down. Functions return actual closed solids,
// ribs and hollow fittings; no plate, shadow or outer silhouette is shared.
'use strict';
const Forms=(()=>{
  const {cos,sin,PI}=Math;
  const shapes=new Map(),geometry=new Map(),views=new Map(),pivots=new Map();
  const both=fn=>{fn(-1);fn(1)};
  const flip=(s,a)=>a.map(([x,...r])=>[x*s,...r]);
  function tools({spin,tube,gem,sphere,relief}){
    const cord=(m,r,...p)=>tube(p.map(([x,y,z,r0=r])=>[x,y,z,r0]),m,7);
    const dot=(x,y,z,r,m='gold')=>sphere(x,y,z,r,r,r,m,8);
    const join=(x,y,z,r,m='brass')=>{
      sphere(x,y,z,r,r,r*.7,'pitch');
      sphere(x,y,z+r*.45,r*.88,r*.88,r*.46,m);
      gem(x,y,z+r*.74,r*.39,r*.38,r*.52,'iron',5)
    };
    function ring(x,y,z,rx,ry,m,r=2,lean=0){
      const p=[];
      for(let j=-1;j<=25;j++){
        const a=j*PI/12;
        p.push([x+rx*sin(a),y+ry*cos(a),z+lean*cos(a),r])
      }
      tube(p,m)
    }
    // Empty interior, sloped wall and a beveled lip. Only the channel fills.
    function intake(x,y,z,r,w=1,m='gold'){
      spin(x,y,z,[[8,0],[1.7,r*.69,'fluid'],[0,r*.76,'pitch'],[-1,r*.84,'brass'],[-1,r*.97,m],[0,r,m],[2,r,'brass'],[4,r*.89,'pitch'],[5,r*.76,'copper']],'pitch',16,w)
    }
    function collar(x,y,z,r,m='brass',width=1,h=4){
      spin(x,y,z,[[-h*.5,r-1],[-h*.38,r,m],[h*.23,r,m],[h*.5,r-1,'iron']],m,14,width)
    }
    function plate(s,shape,z,h,m,dx=0,dy=0){relief(flip(s,shape),z,h,m,s*dx,dy)}
    const band=(s,m,r,...p)=>cord(m,r,...flip(s,p));
    return {spin,tube,gem,sphere,relief,cord,dot,join,ring,intake,collar,plate,band}
  }
  function add(n,fn){shapes.set(n,fn)}
  function hinge(n,pivot,build){
    if(!pivots.has(n))pivots.set(n,[]);
    const part=Cast.mold(api=>build(tools(api)));
    pivots.get(n).push({pivot,part})
  }

  // VSL-0003. A single, long, undercut heron's bill pivots on a hollow cheek.
  add(3,({sphere,spin,gem,relief,cord,dot,join,ring,intake})=>{
    // An offset crescent of blackened metal, open below the long outfall.
    cord('iron',5,[-34,-37,-7,1],[-35,-27,-7,6],[-33,-17,-8,9],[-30,6,-9,12],[-24,23,-9,10],[-13,32,-8,7],[3,35,-7,3],[13,29,-5,.4]);
    cord('gold',1.7,[-35,-37,1,.3],[-38,-23,0,2],[-36,0,0,2.5],[-30,20,1,2.2],[-18,31,0,2],[6,34,0,.3]);
    sphere(-15,5,-2,20,24,15,'fluid',13,5);
    // Lead flutes folded across the back, with deep gaps between them.
    for(let i=0;i<3;i++){
      const x=-26-i*3,y=-33+i*15;
      relief([[x+9,y+22],[x-9,y+11],[x-14,y-10+i*4],[x-1,y],[x+14,y+7]],3-i,8,'pewter',2,1);
      cord(i===0?'gold':'brass',1.35,[x-13,y-9+i*4,6,.05],[x-7,y+8,9,1.25],[x+10,y+17,11,.7])
    }
    // Feed throat runs diagonally into the side chamber.
    cord('fluid',10,[0,-28,-3,13],[-4,-19,-1,14],[-11,-5,1,12],[-20,7,3,7]);
    intake(-1,-29,-3,12,1.25,'brass');
    cord('brass',3.1,[-24,-20,3],[-9,-19,13],[8,-21,13],[21,-28,9],[35,-33,5],[45,-32,0,1]);
    relief([[0,-15],[22,-30],[38,-33],[47,-29],[35,-21],[5,-6]],4,11,'gold',5,1);
    cord('iron',3,[-6,-9,11],[16,-18,11],[37,-27,7],[46,-29,3,.6]);
    cord('fluid',2.1,[-2,-16,17],[17,-23,11],[33,-29,8],[46,-30,4,.4]);
    cord('gold',1.2,[8,-11,11],[29,-21,7],[42,-27,5,.1]);
    // Cheek pivot and hanging counterweight. A long dark slot separates bill and neck.
    ring(-12,-7,14,10,10,'brass',2.7);
    gem(-12,-7,16,7,8,6,'jade',6);dot(-14,-10,21,1.6,'steel');
    cord('brass',3,[-21,-13,11],[-28,0,13],[-26,18,12],[-17,25,11],[-6,22,11],[1,8,9],[4,-6,10]);
    cord('gold',1.2,[-26,8,16],[-22,16,17],[-9,21,14,.75]);
    cord('copper',2.8,[-12,23,6],[-11,35,8],[-4,40,10,1],[0,39,8,.2]);
    join(-11,32,9,4.1);
    gem(-23,-10,14,2.1,3,2,'gold')
  });

  // VSL-0004. A hollow yoke distributes the charge across three hanging bells.
  add(4,({spin,gem,cord,dot,join,ring,intake,collar,band,plate})=>{
    intake(0,-41,0,10,1.15);
    spin(0,-36,0,[[0,9],[8,6,'fluid'],[12,5,'fluid'],[14,8,'brass']],'gold');
    both(s=>{
      band(s,'iron',3.6,[0,-29,-3],[12,-29,-4,5],[20,-24,-4,5],[31,-17,-4,4],[42,-17,-5,2],[46,-23,-6,.4]);
      band(s,'gold',1.7,[0,-32,3],[14,-30,2],[25,-23,2],[33,-19,1],[44,-20,-1,.2]);
      band(s,'fluid',3.4,[0,-26,5],[11,-23,5],[20,-18,4],[30,-14,3],[31,-7,2]);
      plate(s,[[11,-27],[21,-27],[23,-41],[16,-33]],0,4,'brass');
      join(s*30,-15,4,4.8);
    });
    gem(0,-27,9,7,9,6,'gold',4);
    gem(0,-27,12,4,6,5,'ember',4);
    function bell(x,y,z,k,hero){
      hinge(4,[x,y-4,z],({spin,collar,cord,dot,gem})=>{
      const c=(v)=>v*k;
      const a=hero?'gold':'brass';
      const path=[[-6,3],[0,4,'brass'],[2,8,a],[5,10,'brass'],[11,11,'fluid'],[17,11.8,'fluid'],
        [21,12,'gold'],[24,13,'copper'],[29,17,a],[31,18.5,a],[33,18,'brass'],[34,16,'iron'],[29,12,'pitch'],[27,0,'pitch']];
      spin(x,y,z,path.map(([h,r,m])=>[c(h),c(r),m]),a,16);
      collar(x,y+c(4),z,c(10),a,1,c(2.7));
      collar(x,y+c(20),z,c(12.2),'brass',1,c(3));
      for(let s of [-1,1]){
        cord(a,1.1,[x+s*c(5),y+c(3),z+c(8)],[x+s*c(6),y+c(17),z+c(10)],[x+s*c(10),y+c(29),z+c(13),c(.6)]);
        dot(x+s*c(7),y+c(21),z+c(10),c(1.8),a)
      }
      cord('pitch',c(2),[x,y+c(28),z],[x,y+c(39),z]);
      dot(x,y+c(38),z,c(4.35),a);
      if(hero){
        gem(x,y+c(13),z+c(12),4,7,3,'copper',4);
        cord('pitch',1.2,[x-3,y+33,z+19,2],[x-1,y+28,z+17],[x-4,y+24,z+14],[x+1,y+18,z+13,.1])
      }
      })
    }
    for(let f of [-1,1]){
      let x=f*31,y=f<0?-6:-11;
      bell(x,y,-3,.70,false);
      cord('brass',1.5,[x,-14,0],[x,y,0]);
    }
    cord('fluid',4,[0,-22,-2],[0,-11,-3],[0,-6,-2]);
    ring(0,-15,0,5,7,'brass',1.7);join(0,-8,3,3.5);
    bell(0,-1,1,1.04,true)
  });

  // VSL-0008. Two fangs grow down from the throat; the glass return hangs free.
  add(8,({spin,tube,gem,cord,dot,join,band,plate,intake})=>{
    intake(0,-34,-2,12,1.18,'copper');
    cord('sinew',8,[-37,-29,-1,2],[-27,-24,-2,10],[-11,-22,1,12],[0,-24,0,11],[15,-23,1,13],[28,-25,-2,10],[36,-32,-4,1]);
    both(s=>{
      plate(s,[[3,-25],[17,-31],[41,-40],[36,-17],[25,-8],[9,-14]],5,12,'sinew');
      band(s,'gold',2.4,[1,-18,15],[17,-24,17],[28,-27,14],[39,-37,8,.5]);
      band(s,'iron',3,[11,-12,10],[24,-7,10],[34,-11,7],[39,-20,4,1]);
      // An inner reversed tooth is much smaller than the outward tusk.
      band(s,'bone',4,[12,-16,1,6],[15,-9,3,5],[17,2,4,1.9],[14,8,6,.15]);
      const dy=s<0?0:5;
      band(s,'ivory',9,[25,-17,3,8],[28,-10,4,9.7],[30,1,7,8.3],[28,13+dy,9,6.1],[21,25+dy,12,3.8],[12,32+dy,14,.1]);
      band(s,'bone',1.1,[35,-9,10,1.8],[37,2,11],[31,16+dy,14],[24,23+dy,16,.1]);
      band(s,'copper',2.5,[17,-14,11],[26,-11,16],[35,-14,10],[38,-20,4,.5]);
      join(s*27,-16,16,3.5)
    });
    gem(0,-20,17,9,10,6,'brass',4);
    gem(0,-20,20,5,6.8,5,'ember',4);
    spin(0,0,0,[[-20,5],[-8,3,'sinew'],[1,4,'fluid'],[14,10,'fluid'],[22,10,'fluid'],[30,6,'fluid'],[33,0,'fluid']],'fluid',11);
    cord('copper',1.4,[-2,-12,3],[-3,0,4],[-10,15,3],[-8,24,6],[-1,32,2],[4,35,1,.2]);
    cord('pewter',1.1,[3,-14,3],[4,1,5],[10,13,4],[10,18,5,.2]);
    dot(-4,14,10,1.5,'ivory');
    ringVein();
    function ringVein(){
      for(let j=0;j<3;j++)spin(0,-10+j*4,0,[[0,4.2],[2.5,4.5,'brass'],[3,3.2,'iron']],'copper',8)
    }
  });

  // VSL-0002. A vaulted shield in two tiers. The cut between the rows of
  // armour distinguishes it from the circular, solid relic.
  add(2,({plate,band,gem,relief,intake,cord,join,dot})=>{
    both(s=>{
      const shoulder=[[4,-27],[13,-27],[22,-35],[25,-44],[37,-38],[42,-16],[43,-9],[29,-5],[20,-3],[8,3]];
      const keel=[[4,0],[20,5],[36,1],[33,15],[22,29],[12,33],[0,44]];
      plate(s,[[0,-31],[19,-32],[27,-17],[24,17],[0,43]],0,10,'iron');
      for(const row of [shoulder,keel]){
        plate(s,row,2,12,'iron');
        const path=row.map(([x,y])=>[x,y,6]);
        band(s,'brass',2,...path,path[0]);
        band(s,'gold',.9,...path.slice(0,4).map(([x,y])=>[x,y-1,9]))
      }
      plate(s,[[7,-21],[25,-35],[33,-29],[36,-13],[27,-9],[10,-4]],10,12,'pearl',1,-3);
      plate(s,[[10,4],[30,7],[27,15],[6,32]],8,11,'pearl',-1,-1);
      plate(s,[[30,-34],[35,-31],[39,-12],[33,-10],[28,-14]],14,5,'pewter');
      band(s,'steel',2.2,[3,-26,10],[12,-17,14],[14,2,17],[12,10,16],[0,38,7,.2]);
      band(s,'gold',1.4,[0,37,12,.2],[9,6,21],[8,-14,19],[2,-26,17,.4]);
      for(const [x,y] of [[29,-36],[36,-22],[38,-13],[29,15],[18,27]])dot(s*x,y,15,1.65,'gold');
      join(s*21,-7,12,3.5,'pewter')
    });
    intake(0,-33,-1,8.5,1.42,'brass');
    relief([[-9,-27],[9,-27],[8,1],[0,32],[-8,1]],14,9,'fluid',0,-6);
    both(s=>band(s,'gold',1.45,[1,34,19,.25],[10,2,21],[9,-19,20],[15,-27,11],[17,-30,4,.5]));
    cord('brass',2,[-9,-17,18],[0,-23,20],[9,-17,18]);
    gem(0,37,14,7,9,6,'brass',4);
    join(0,32,20,3.8)
  });
  // VSL-0012. Four articulated digits clasp the reservoir. The high knuckles
  // are independent, leaving holes between the bones at the size of one cell.
  add(12,({sphere,tube,spin,gem,cord,join,ring,dot,intake})=>{
    const finger=(pts,k=1)=>{
      hinge(12,pts[0],({tube,cord,dot})=>{
      for(let j=1;j<pts.length;j++){
        const [a,b,c]=pts[j-1],[d,e,f]=pts[j];
        const mix=(t,r)=>[a+(d-a)*t,b+(e-b)*t,c+(f-c)*t,r*k];
        const tip=j===pts.length-1;
        tube([mix(0,3.6),mix(.15,5.1),mix(.53,3.35),mix(.81,tip?1.7:4.35),mix(1,tip?.11:4)],tip?'ivory':'bone',7);
        cord('ivory',1.5,...[.16,.44,.72].map(t=>{const [x,y,z]=mix(t,1);return [x-1.5*k,y-1.5*k,z+2.7*k,(tip?1-t:1)*1.67*k]}));
        if(j>1){
          dot(a,b,c,5*k,'pitch');
          dot(a-.4,b-1,c+2,4.25*k,'ivory');
          dot(a-1.2,b-1,c+5.1*k,1.48*k,'brass')
        }
      }
      })
    };
    // Ossified back and a tall crooked digit.
    cord('sinew',9,[-12,34,-6,12],[-28,16,-7,10],[-37,2,-5,4],[-38,-15,-5,.5]);
    finger([[-21,28,-6],[-40,7,-4],[-39,-14,-8],[-35,-28,-3],[-29,-32,4]],.92);
    finger([[-26,18,-8],[-30,-7,-9],[-26,-33,-6],[-15,-42,0],[-12,-32,8]],1.12);
    finger([[-15,27,-12],[-16,-4,-16],[-8,-30,-13],[6,-38,-5],[9,-24,4]],.87);
    // A black bladder, tethered in the palm. Inlet is flush with the glass.
    sphere(7,6,0,21,24,18,'pitch',13,-3);
    sphere(8,6,3,19,22,17,'fluid',12,-2);
    intake(5,-17,0,8,1.45,'pewter');
    cord('pewter',1.1,[5,-14,11],[17,-11,13],[23,-1,14],[25,10,13,.35]);
    cord('copper',2.4,[-10,9,14],[-1,24,15],[10,28,10],[24,18,3],[28,4,1,.8]);
    dot(0,-3,19,2,'steel');
    // Opposed thumb and the front phalanx both cross the lip of the socket.
    finger([[-7,34,1],[20,30,5],[37,14,1],[40,-3,4],[28,-16,11]],1.12);
    finger([[-14,35,7],[-29,8,13],[-22,-12,16],[-12,-19,17],[-2,-6,23]],1.06);
    finger([[-16,27,12],[-2,24,17],[13,14,20],[10,2,24]],.82);
    cord('sinew',2.2,[-31,-4,10],[-22,17,15],[-9,30,17],[5,34,11,.1]);
    cord('iron',8,[-20,39,3,11],[-7,33,5,12],[3,31,7,8]);
    cord('brass',3,[-26,30,7],[-17,40,13],[-3,42,10],[3,35,6]);
    join(-14,34,16,4)
  });

  // VSL-0001. The fork is the blade. The two channels run in the backs
  // of the edges and end at opposite, sharply extended points.
  add(1,({plate,band,cord,join,gem,spin,dot,ring,intake})=>{
    both(s=>{
      plate(s,[[0,-9],[21,-24],[46,-36],[35,-9],[18,6],[5,11]],-3,10,'iron');
      plate(s,[[10,-7],[45,-36],[38,-12],[21,6],[8,12]],2,7,'steel');
      plate(s,[[46,-36],[41,-9],[30,5],[15,12],[29,-5]],6,7,'steel');
      band(s,'ivory',2,[46,-37,7,.1],[40,-9,9],[29,5,10],[14,12,7,.2]);
      band(s,'brass',3.6,[0,-6,6],[14,-12,5],[29,-21,3],[46,-34,1,.2]);
      band(s,'fluid',3,[1,-9,10],[14,-13,10],[31,-25,7],[46,-34,5,.4]);
      band(s,'gold',1.45,[0,-9,14],[14,-10,13],[29,-19,12],[43,-33,8,.2]);
      band(s,'pewter',1.2,[15,2,12],[28,-8,12],[37,-19,11,.2]);
      dot(s*23,-10,13,2,'gold')
    });
    spin(0,-21,-5,[[0,9],[4,7,'copper'],[17,7,'fluid'],[24,6,'fluid']],'iron',9);
    intake(0,-22,-5,9,1.22);
    gem(0,12,4,12,32,7,'iron',4);
    gem(0,11,8,8,29,6,'fluid',4);
    both(s=>band(s,'pewter',1.8,[0,42,8,.05],[10,11,12],[7,-1,15],[5,-8,15,.3]));
    join(0,-6,13,7,'brass');
    dot(0,-6,18,2.7,'ember');
    gem(0,17,16,2,5,2,'gold',4)
  });
  // VSL-0005. An exposed marrow shaft passes through a massive knuckle of
  // bone. The shaft and the striking head both catch the vertical stream.
  add(5,({spin,gem,plate,cord,join,dot,relief,collar,intake})=>{
    cord('iron',13,[-59,2,0],[-3,0,0],[45,0,0,11],[77,0,0,12],[91,-2,0,7]);
    cord('fluid',7,[-35,-1,10,13],[-16,0,14,10],[13,0,12,9],[50,0,10,8],[74,0,9,6]);
    intake(49,-20,-3,9,1.9,'brass');
    cord('fluid',8,[49,-18,-3],[49,-5,-2],[49,0,9]);
    cord('ivory',2.5,[23,-8,-1],[34,-11,11],[38,-17,10],[36,-25,5,.25]);
    cord('bone',2.5,[60,-7,5],[61,-16,7],[70,-23,3,.3]);
    for(let i=0;i<3;i++){
      const x=i*21-3;
      cord('bone',1.95,[x,11,8],[x+4,15,9],[x+12,18,6],[x+16,15,3],[x+15,11,0,.1]);
    }
    for(const x of [-9,12,37,61,74]){
      cord('brass',2.4,[x,-12,-6],[x-1,-13,6],[x-3,-7,14],[x-4,0,19],[x-2,8,15],[x+2,13,5],[x+2,9,-6]);
      cord('pitch',1.5,[x+3,-9,9],[x+1,-4,18],[x+1,5,17],[x+4,10,10])
    }
    for(let s of [-1,1])cord('bone',3,[-24,12*s,11],[4,s*11,9],[38,s*10,10,2],[75,s*9,8,.7]);
    gem(82,0,0,14,17,14,'brass',6);
    gem(84,0,8,8,11,12,'bone',5);join(85,0,17,4);
    // Transverse impact planes. The central split leaves the charge visible.
    spin(-49,0,0,[[-36,27],[-31,34,'bone'],[-18,32,'iron'],[-11,30,'pewter'],[11,30,'iron'],[23,29,'copper'],[32,35,'bone'],[35,34,'ivory'],[37,0,'pitch']],'bone',11,1.08);
    intake(-50,-40,-4,13,1.56,'brass');
    collar(-50,-36,-4,14,'iron',1.5,3);
    for(const f of [-1,1]){
      const sh=(a,z,h,m)=>relief(a.map(([x,y])=>[x,y*f]),z,h,m);
      sh([[-88,20],[-70,18],[-53,22],[-48,33],[-62,43],[-86,40],[-93,32]],17,22,'bone');
      sh([[-48,23],[-28,15],[-14,25],[-18,39],[-35,42],[-48,33]],13,23,'ivory');
      cord('ivory',4.6,[-91,28*f,17,1],[-83,34*f,27,5],[-72,34*f,30,6.5],[-61,32*f,31,2],[-50,25*f,28,.3]);
      cord('brass',3.8,[-85,19*f,3],[-71,20*f,26],[-50,18*f,32],[-29,19*f,24],[-16,18*f,8]);
      cord('pitch',1.6,[-77,39*f,27],[-73,32*f,34],[-75,29*f,34],[-70,23*f,31,.1]);
      for(let x of [-71,-51,-32])dot(x,18*f,x===-51?36:29,2.8,'gold')
    }
    gem(-50,0,31,21,16,6,'pitch',7);
    gem(-50,0,34,17,12,7,'fluid',6);
    cord('gold',1.9,[-66,2,35],[-56,-11,37],[-42,-11,38],[-34,1,37],[-43,11,37],[-56,11,37],[-66,2,35]);
    cord('iron',5,[-73,-24,13],[-80,-13,18],[-80,7,20],[-76,22,16]);
    join(-78,-2,22,5);
    cord('steel',2.3,[-26,-26,20],[-27,-3,29],[-22,17,20]);
  });

  // VSL-0007. The horn curls back upon itself. The large rolled rim and
  // the small inlet feed a single chamber through the lower bend.
  add(7,({spin,tube,gem,sphere,relief,cord,join,ring,intake,dot})=>{
    const q=[[-68,-21,-4,25],[-65,-3,-2,24],[-51,12,0,23],[-32,23,1,19],[-7,30,0,15],[20,34,0,13]];
    const whorl=(a,z=0,r=0,off=0)=>{
      const h=34-a*3.25+off;return [50+h*sin(a),h*cos(a),z,r]
    };
    for(let i=0;i<41;i++)q.push(whorl(i*.23,0,12-i*.278));
    tube(q,'fluid',15);
    // A flaring tilted jaw, an exposed interior and upper rim.
    spin(-56,0,0,[[-28,0],[-34,18,'fluid',-3],[-36,22,'pitch',-4],[-36,26,'brass',-4],[-31,30,'pewter',-5],[-25,31,'iron',-6],[-10,27,'fluid',-8],[0,23,'fluid',-7]],'iron',15,1.08);
    ring(-60,-35,0,33,5,'brass',3,25);
    cord('ivory',2.1,[-92,-39,-4,.1],[-90,-30,17],[-73,-26,27],[-54,-27,27],[-33,-31,20,.3]);
    for(let k=0;k<4;k++){
      const x=[-79,-57,-29,-6][k],y=[-11,4,18,25][k],w=23-2.5*k;
      const rib=[[x+7,y-w+1,-13],[x+4,y-w+2,7],[x-3,y-w*.6,w],[x-3,y+1,w+3],[x+4,y+w*.7,w*.75],[x+10,y+w-1,0]];
      tube(rib.map(v=>[...v,5]),'iron');
      tube(rib.map(([x,y,z])=>[x-2,y,z+4,2.1]),k%2?'pewter':'copper');
      if(k)cord('pewter',4,[x+5,y-w+4,-1,8],[x+8,y-w-8,-3,6],[x+19,y-w-23,-2,.12]);
      join(x-3,y+1,w+8,3.1)
    }
    // A separate outer spine draws the spiral even when the body is full.
    const ridge=[],dark=[];
    for(let j=-2;j<75;j++){
      const a=j*.12,t=Math.max(1,12-a*1.21);
      dark.push(whorl(a,t*.61,t*.39,t*.61));
      ridge.push(whorl(a,t*.88,t*.19+.4,t*.59));
    }
    tube(dark,'pitch');tube(ridge,'pewter');
    for(let i=0;i<12;i++){
      const a=i*.35,t=12-1.21*a;
      const arr=[-1.5,-1,-.55,.2,1,1.7].map(v=>whorl(a+v*.07,t*cos(v),2,t*sin(v)));
      tube(arr,'brass',6)
    }
    intake(49,-33,-1,9,1.32,'brass');
    cord('fluid',8,[49,-30,-3],[49,-19,-3]);
    cord('brass',2.2,[38,-32,2],[43,-25,7],[40,-19,8]);
    cord('brass',2.2,[60,-32,2],[55,-26,7],[56,-18,9]);
    cord('iron',4,[72,-8,-1],[79,-17,0],[90,-19,2,.1]);
    cord('iron',3,[29,-7,0],[22,-15,1],[17,-25,1,.1]);
    cord('brass',2.1,[-93,-6,1],[-89,10,8],[-67,29,16],[-36,41,10],[-10,44,0,.4]);
    cord('pewter',1.6,[-13,16,19],[2,14,17],[29,20,8,.3])
  });
  const order=[3,4,8,12,1,2,5,7];
  function mesh(n,step=0){
    if(!geometry.has(n)){
      const fixed=Cast.mold(api=>shapes.get(n)(tools(api)));
      const parts=pivots.get(n)||[];
      let offset=fixed.points.length;
      for(const {part} of parts){
        for(const [a,b,c,m] of part.faces)fixed.faces.push([a+offset,b+offset,c+offset,m]);
        offset+=part.points.length
      }
      geometry.set(n,fixed)
    }
    const fixed=geometry.get(n);
    if(!pivots.has(n))return fixed;
    const t=step/30,points=fixed.points.slice();
    // Ring from the pins, with the short side bells leading the central weight.
    // Digits close around the glass and then release at the wrist.
    for(const [j,{pivot:[x,y,z],part}] of pivots.get(n).entries()){
      let roll=0,swing=0;
      if(n===4){
        const lag=[0,.045,.02][j],u=Math.max(0,t-lag);
        const a=Math.sin(u*[26,28,19][j])*Math.exp(-4.5*u);
        swing=a*[.65,-.60,.52][j];roll=a*[-.115,-.1,-.088][j]
      }else{
        const u=Math.max(0,t-.016*j);
        const grip=Math.sin(Math.PI/2*Math.min(1,u/.145))**2*Math.exp(-7*Math.max(0,u-.18));
        roll=grip*[.09,.17,.085,-.19,.075,-.09][j];swing=grip*[-.12,-.11,-.13,-.09,-.06,-.05][j]
      }
      const a=cos(swing),b=sin(swing),c=cos(roll),d=sin(roll);
      for(const [px,py,pz] of part.points){
        const dx=px-x,dy=(py-y)*a-(pz-z)*b,dz=(py-y)*b+(pz-z)*a;
        points.push([x+c*dx-d*dy,y+d*dx+c*dy,z+dz])
      }
    }
    return {points,faces:fixed.faces}
  }
  // A quarter turn locks the lateral mouths with metal covers. A separate
  // receiving collar on the end of the head now points up along the gravity axis.
  function upright(n){
    const id='v'+n;
    if(geometry.has(id))return geometry.get(id);
    const rest=mesh(n),head=Cast.mold(api=>{
      const {cord,gem,spin,intake,join}=tools(api);
      if(n===5){
        // Mounted over the socket at the side of the heavy knuckle.
        cord('fluid',8,[0,-91,-6],[0,-77,-3],[0,-70,4]);
        intake(0,-94,-4,13,1.45,'gold');
        for(const s of [-1,1])cord('bone',3.5,[s*17,-90,0],[s*17,-76,-3],[s*12,-68,7]);
        gem(39,-50,-1,5,22,15,'iron',9);
        join(40,-49,14,6);
        gem(18,49,-2,4,17,9,'brass',8)
      }else{
        cord('fluid',11,[0,-92,-8],[0,-84,-7],[2,-74,-4]);
        intake(0,-95,-5,11,1.55,'brass');
        for(const s of [-1,1])cord('pewter',2.5,[s*14,-91,1],[s*16,-85,7],[s*12,-76,11]);
        gem(34,-59,-1,8,30,23,'iron',10);
        gem(34,-61,19,3,24,6,'brass',8);
        gem(30,49,-4,5,13,10,'brass',8)
      }
    });
    const base=rest.points.length;
    const result={points:rest.points.map(([x,y,z])=>[-y,x,z]).concat(head.points),
      faces:rest.faces.concat(head.faces.map(([i,j,k,m])=>[i+base,j+base,k+base,m]))};
    geometry.set(id,result);return result
  }
  function render(n,cell=100,yaw=.05,turn=false,pitch=.21,age=0){
    const step=(n===4||n===12)&&age>=0&&age<.96?Math.round(age*30):0;
    const k=[n,cell,yaw,turn,pitch,step].join('/');
    if(!views.has(k)){
      const wide=n===5||n===7;
      const view=Engraving.prepare(wide&&turn?upright(n):mesh(n,step),pitch,yaw,cell,wide);
      if(views.size>84)views.delete(views.keys().next().value);
      views.set(k,view)
    }
    return views.get(k)
  }
  return {render,order,has:n=>shapes.has(n)}
})();
