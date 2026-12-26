/* Shared editable solids. Dimensions are local to the workbench, not game stats. */
const Cabinet = (() => {
  const library={}, cache=new Map();
  const both=f=>{f(1);f(-1)};
  const {sin,cos}=Math;
  function sculpt(id,make,span=120){
    library[id]={model:Cast.mold(api=>{
      const {spin,tube,gem}=api;
      function foot(y,r=21,w=1){
        spin(0,y,0,[[-9,7],[-5,r*.8,'glass'],[-4,r,'rim'],[-1,r,'brass'],[0,r*.92,'ink'],[1,0]],'iron',14,w)
      }
      function lip(y,r,m='rim',w=1){
        spin(0,y,0,[[6,r-2],[3,r+1,'brass'],[1,r+2,m],[-1,r+1,m],[-2,r-1,m],[-2,r-3,'bone'],[1,r-4,m],[8,r-7,'ink'],[10,0,'ink']],m,24,w)
      }
      function wire(x,y,z,r,m='rim',h=1){
        tube(Array.from({length:17},(_,i)=>[x+r*sin(i*Math.PI/8),y+r*cos(i*Math.PI/8)*h,z,1.35]),m);
      }
      function boss(x,y,z,r,m='red'){
        gem(x,y,z,r*1.4,r*1.6,2,'brass',4);gem(x,y,z+1,r,r*1.2,r*.72,m,5);
      }
      make({...api,lip,foot,wire,boss})
    }),span}
  }
  sculpt('VSL-0004',({spin,tube,sphere,foot,lip,boss})=>{
    // Narrow pedestal fits behind the front clappers and meets the weighing pan.
    spin(0,0,0,[[16,11],[28,10],[30,12,'rim'],[35,10],[37,16,'brass'],[39,17,'rim'],[40,0,'ink']],'glass');
    spin(0,0,0,[[-28,20],[-13,31],[-3,35,'vein'],[9,32,'glass'],[22,23],[28,12,'brass']],'glass');
    lip(-29,22);
    spin(0,0,0,[[-8,34],[-7,36,'rim'],[-2,36,'brass'],[0,35,'rim']],'brass');
    for(let i=-5;i<=5;i++){
      const a=i*.57,x=37*sin(a),z=37*cos(a),y=i===0?26:(i%2?20:14);
      boss(x,-5,z,3,'amber');
      tube([[x,-4,z,1.4],[x,y-11,z+3,1]],'rim');
      spin(x,y,z+3,[[-12,1],[-9,5],[-1,6],[3,9,'brass'],[5,9,'rim'],[6,0,'ink']],'rim',10);
      sphere(x,y+7,z+3,2,3,2,'amber');
    }
    both(s=>tube([[s*23,-1,23,2],[s*33,-17,8,2.8],[s*34,-29,2,2],[s*29,-40,0,.25]],'brass'))
  },104);
  // The three heavy pieces from the 1A and 3B victory samples. A broad
  // footprint, visible mouths and a separate mechanism identify each one.
  sculpt('VSL-0006',({spin,lip,tube,gem,relief,boss})=>{
    const wall=[[-57,-26],[57,-26],[49,23],[34,32],[-34,32],[-49,23]];
    spin(0,0,0,[[-24,31],[-21,32],[18,27,'iron'],[28,23,'silver'],[32,0,'iron']],'glass',18,1.82);
    lip(-25,30,'silver',1.85);
    relief(wall,29,8,'iron');
    relief(wall.map(([x,y])=>[x*.92,y*.77]),32,4,'glass');
    both(s=>{
      tube([[s*56,-25,21,5],[s*52,14,23,5],[s*44,24,29,5],[s*14,26,33,4]],'silver');
      tube([[s*36,-19,29,4],[s*32,14,34,5],[s*24,24,35,7]],'silver');
      tube([[s*41,-18,33,1],[s*38,13,34,2],[s*33,19,34,1]],'rim');
      for(let j=0;j<3;j++){
        const x=s*(11+j*17);
        relief([[x-6,-17],[x-6,-26],[x+6,-26],[x+6,-17]],36,5,'silver');
      }
      gem(s*23,0,36,4,9,3,'blue');
      tube([[0,19,36,2],[s*21,18,35,2],[s*36,14,35,2]],'brass')
    });
    tube([[-55,-19,33,3.2],[0,-16,38,3.6],[55,-19,33,3.2]],'rim');
    relief([[-16,-14],[0,-19],[16,-14],[13,6],[0,18],[-13,6]],39,6,'silver');
    relief([[-10,-10],[0,-14],[10,-10],[8,4],[0,12],[-8,4]],43,4,'iron');
    boss(0,-2,46,5,'blue');
    spin(0,29,22,[[-9,12],[-5,14,'rim'],[4,10,'brass'],[6,14,'rim'],[9,14,'brass'],[10,8,'ink']],'brass');
    for(let i=-2;i<=2;i++)tube([[i*4,34,35,1],[i*4,40,34,1]],'rim')
  },146);
  sculpt('VSL-0013',({spin,tube,gem,lip,foot,wire})=>{
    foot(35,25,1.56);
    spin(0,0,0,[[-15,30],[-4,30,'glass'],[17,27,'vein'],[29,20,'iron']],'glass',16,1.82);
    lip(-18,29,'iron',1.8);
    both(s=>{
      tube([[s*50,-12,18,2.6],[s*48,10,17,3],[s*35,23,24,3],[s*7,28,27,3]],'brass');
      gem(36*s,3,21,7,18,5,'red',5,s*.33)
    });
    // Cast iron eye and flukes. A thin vein shows through the iron.
    for(let j=0;j<4;j++)wire(0,-38,32,9+j,'iron');
    wire(0,-38,34,7,'rim');wire(0,-38,35,12,'silver');
    tube([[0,-27,33,6],[0,26,40,7],[0,40,43,1]],'iron',10);
    tube([[-26,-21,34,2],[-17,-22,35,4],[0,-19,38,6],[17,-22,35,4],[26,-21,34,2]],'silver');
    both(s=>{
      tube([[0,34,40,5],[s*18,29,39,6],[s*30,20,38,6],[s*37,8,35,4]],'iron',9);
      tube([[s*38,17,36,10],[s*43,-4,34,.2]],'silver',4);
      tube([[0,31,47,1],[s*17,26,46,2],[s*35,12,44,1]],'rim');
      gem(s*23,-22,36,4,6,4,'brass')
    });
    tube([[0,-24,41,2],[0,29,48,1.3]],'hide');gem(0,1,45,6,12,4,'red',4)
  },143);
  sculpt('VSL-0014',({spin,tube,gem,sphere,foot,lip,boss})=>{
    foot(35,26,1.61);
    spin(-7,0,0,[[-21,24],[-12,28,'iron'],[15,27,'glass'],[25,25,'vein'],[30,20,'brass']],'glass',20,1.59);
    lip(-22,25,'rim',1.57);
    spin(-10,-33,0,[[11,10],[1,10,'silver'],[0,18,'brass'],[-5,17,'rim'],[-6,0,'iron']],'iron',15);
    for(let i of [-1,1]){
      const x=-7+i*35;
      tube([[x,-24,15,4],[x,16,18,4],[x-i*6,27,18,5]],'rim');
      tube([[x,-21,19,1.4],[x,17,22,1.2]],'silver');
      for(let j=0;j<4;j++)tube([[x-i*5,-9+7*j,25,1.1],[x-i*(j%2?10:14),-9+7*j,26,1.2]],'blue')
    }
    tube([[-38,21,19,3],[-6,26,28,4],[27,20,21,3]],'brass');
    tube([[-8,-19,28,3],[-8,21,29,3]],'iron');
    sphere(-8,3,32,16,16,14,'amber',16);
    sphere(-13,-3,43,4,5,2,'bone');
    tube([[21,13,21,4],[38,20,15,6],[50,15,12,6],[53,-21,5,5],[47,-35,0,6],[21,-36,0,5],[14,-27,4,4]],'brass',9);
    tube([[42,17,17,1.5],[48,12,17,1],[51,-24,10,1],[44,-32,5,1.4],[24,-33,6,1]],'rim');
    spin(53,-1,7,[[-13,8],[-11,8,'rim'],[8,7,'blue'],[12,9,'rim']],'iron');
    boss(-8,26,32,4,'blue')
  },144);
  sculpt('VSL-0008',({spin,tube,lip,foot,boss})=>{
    foot(37,24);
    spin(0,0,0,[[-28,36],[-17,34],[7,28],[21,14],[28,6,'brass']],'red',16);
    lip(-29,37,'hide');
    both(s=>{
      tube([[s*36,-26,9,5],[s*32,-1,11,3],[s*24,13,15,4],[0,29,10,2]],'brass');
      tube([[s*27,-24,24,4],[s*21,-16,28,7],[s*15,-4,30,5],[s*6,6,30,.15]],'bone',9);
      tube([[s*10,-21,35,3],[s*6,-13,37,.1]],'bone');
      tube([[s*31,-21,20,5],[s*20,-26,30,4],[0,-20,38,4]],'hide');
    });
    boss(0,-20,40,4,'amber');
    tube([[0,28,0,3],[-24,24,12,3],[-36,23,13,2.8],[-41,28,14,2.4],[-39,37,15,2.4],[-22,38,17,2.4],[-12,33,18,2]],'hide')
  },104);
  sculpt('VSL-0011',({spin,tube,gem,foot,lip})=>{
    foot(36,24);
    spin(0,0,0,[[-29,32],[-17,33],[10,31],[22,26,'amber'],[30,12,'brass']],'amber',12);
    lip(-30,32);
    for(let i=-1;i<=1;i++){
      let x=i*13,y=i===0?13:-9,z=i===0?31:32;
      gem(x,y,z,15,16,5,'rim',6);gem(x,y,z+2,12,13,7,'amber',6)
    }
    both(s=>tube([[s*30,-27,15,3],[s*30,7,15,3],[s*26,21,14,4],[s*11,28,18,2]],'brass'));
    both(s=>tube([[s*31,10,8,3],[s*39,1,5,4],[s*35,-13,3,.1]],'rim'))
  },101);
  sculpt('VSL-0005',({spin,lip,tube,foot,sphere,boss})=>{
    foot(30,16,2.6);
    spin(0,0,0,[[-21,24],[5,22],[18,19,'hide'],[23,14,'iron']],'iron',18,2.4);
    lip(-22,23,'rim',2.44);
    both(s=>{
      tube([[s*52,-10,10,3],[s*41,10,17,3],[s*21,19,15,3],[0,22,13,2]],'brass');
      tube([[s*46,-12,11,3],[s*56,-11,9,5],[s*69,-30,6,.4]],'bone');
    });
    for(let j of [-1,1])sphere(-30,-22,7+j*8,15,15,10,'bone',10,-4*j);
    tube([[-36,-17,0,12],[-14,-13,0,8],[29,-20,0,6],[41,-29,0,9]],'bone');
    for(let i of [-1,0,1])tube([[i*14,-22,24,5],[i*13,2,26,4],[i*13,18,19,5]],'iron');
    boss(0,0,31,6,'red')
  },156);
  // The curled finger cage sits clear of the black lip. Each pale phalanx
  // has a dark joint so that the spiral survives a 64 px inventory cell.
  sculpt('VSL-0012',({spin,tube,lip,boss,foot})=>{
    foot(38,28);
    spin(0,0,0,[[-27,27],[-20,32],[-5,39,'glass'],[15,36,'vein'],[25,29,'glass'],[32,18,'iron']],'glass',18);
    lip(-29,27,'silver');
    tube([[-30,13,19,3],[-12,25,26,4],[0,31,19,3],[23,24,21,3],[35,11,18,2]],'brass');
    function claw(points){
      tube(points.map(([x,y,z,r])=>[x,y,z-1,r+.15]),'hide',7);
      for(let i=1;i<points.length;i++){
        const a=points[i-1],b=points[i],v=k=>a.map((n,j)=>j===2?n+(b[j]-n)*k+3.2:n+(b[j]-n)*k);
        tube([v(.09),v(.23),v(.85),v(.97)].map(([x,y,z,r],j)=>[x,y,z,j===0||j===3?r*.77:r]),'bone',7)
      }
    }
    claw([[-9,25,28,5],[-22,8,31,7],[-25,-8,32,6],[-15,-21,32,5],[0,-26,32,4],[14,-17,33,.2]]);
    claw([[0,25,26,5],[-6,8,39,7],[-2,-6,41,6],[9,-13,37,4],[22,-5,34,.1]]);
    claw([[8,26,27,4],[22,14,31,6],[25,3,34,4],[16,-1,39,3],[9,4,42,.3]]);
    claw([[23,22,23,4],[35,7,23,6],[34,-10,22,5],[26,-22,22,4],[21,-25,25,.15]]);
    boss(0,30,27,4,'amber')
  },105);
  sculpt('RLC-0003',({relief,tube,foot,gem})=>{
    foot(40,18,1.6);
    const shape=[[-26,32],[-23,-21],[0,-44],[23,-21],[26,32]];
    for(let i of [0,1,2])relief(shape.map(([x,y])=>[x*(1-.105*i),y*(1-.104*i)]),i*3,7,['iron','brass','ink'][i]);
    for(let s of [-1,1])tube([[15*s,-16,11,2.4],[0,-1,12,2],[-14*s,12,12,2]],'hide');
    tube([[0,-22,12,1.5],[0,24,12,2]],'hide');
    gem(0,-1,15,4,6,3,'red',4)
  },101);
  sculpt('VSL-0003',({spin,lip,tube,boss,foot,relief})=>{
    spin(-5,0,0,[[-18,30],[-9,29],[16,18],[24,9,'brass']],'glass');
    lip(-20,30,'brass');
    foot(35,21);
    tube([[-31,-6,9,3],[-41,-29,3,5],[-40,-43,0,.4]],'iron');
    tube([[-38,-15,0,4],[-51,-28,0,0]],'brass');
    relief([[13,-23],[42,-35],[58,-35],[31,-13],[16,-9]],12,11,'rim',7,-2);
    tube([[11,-19,16,3],[39,-30,12,3],[58,-36,8,.5]],'bone');
    tube([[-35,-14,18,1.3],[-26,4,22,3],[-11,13,21,3],[17,-6,27,3],[29,-18,16,2]],'brass');
    boss(19,-9,28,6,'blue');
    tube([[-6,16,7,4],[-1,30,6,5]],'rim')
  },132);
  sculpt('VSL-0009',({spin,lip,foot,tube,gem,boss})=>{
    foot(41,24);
    spin(0,0,0,[[-1,35],[10,31],[19,26,'hide'],[27,12],[34,9,'rim']],'glass',16);
    lip(-2,35,'silver');
    spin(0,0,0,[[-60,.15],[-24,7],[-17,9],[2,7,'iron'],[7,10,'brass']],'bone',6,1,.4);
    tube([[0,-53,1,.1],[2,-18,9,1],[2,-10,8,.3]],'silver');
    both(s=>{
      tube([[s*6,26,16,3],[s*26,12,23,3],[s*42,-20,10,.1]],'silver');
      tube([[s*9,1,32,2],[s*21,-5,31,2.6],[s*27,-19,28,.1]],'bone');
      tube([[s*7,-16,0,2],[s*16,-25,0,2],[s*19,-37,0,.1]],'bone');
    });boss(0,9,35,7);gem(0,24,25,3,8,2,'rim',4)
  },130);
  sculpt('VSL-0001',({spin,lip,tube,relief,foot,boss})=>{
    foot(37,22);lip(-14,31);
    spin(0,0,0,[[-12,32],[0,30],[12,23],[18,10,'brass'],[29,6]],'glass',16);
    both(f=>{
      relief([[20*f,-12],[37*f,-24],[52*f,-24],[27*f,-1],[19*f,1]],6,13,'brass');
      tube([[19*f,-11,17,3],[37*f,-22,10,3],[54*f,-25,4,.4]],'rim');
      tube([[28*f,-10,18,3],[15*f,4,25,3],[0,15,22,1.8]],'rim')
    });
    spin(0,0,0,[[-42,.2],[-15,9,'red'],[2,8,'hide']],'red',5,1,.44);
    boss(0,0,31,7)
  },122);
  sculpt('VSL-0002',({spin,lip,relief,foot,boss,tube})=>{
    spin(0,0,0,[[-21,33],[-4,32],[15,22],[29,8,'brass']],'glass',16);
    lip(-23,34,'rim');
    foot(37,23);
    both(f=>tube([[18*f,18,13,2],[34*f,0,10,5],[40*f,-27,0,2],[35*f,-36,0,.25]],'rim'));
    const crest=[[-21,-24],[0,-34],[21,-24],[18,3],[0,24],[-18,3]];
    for(let i=0;i<3;i++)relief(crest.map(([x,y])=>[x*(1-.107*i),y*(1-.107*i)]),30+i*5,6,['brass','bone','glass'][i]);
    tube([[0,-25,46,2.5],[0,15,46,2.5]],'bone');
    tube([[-14,-9,46,2.4],[14,-9,46,2.4]],'bone');
    boss(0,-9,47,5,'amber')
  },117);
  sculpt('spring',({spin,tube,relief,boss,foot})=>{
    spin(0,0,0,[[-28,12],[-19,13],[-8,27,'glass'],[7,34,'red'],[25,31,'red'],[37,18,'hide'],[40,8,'rim']],'glass',24);
    spin(0,0,0,[[-33,14],[-32,17,'rim'],[-26,16,'brass'],[-23,12,'rim']],'brass');
    spin(0,0,0,[[-39,10],[-33,10,'brass'],[-32,0,'rim']],'iron');
    foot(46,17);
    both(f=>{
      tube([[0,39,11,4],[f*24,29,20,3],[f*35,5,9,1],[f*28,-8,6,1.4],[f*23,-16,0,.1]],'rim');
      tube([[f*9,-19,3,2],[f*21,-26,1,1],[f*24,-37,1,.5]],'rim')
    });
    relief([[-4,-61],[4,-61],[4,-51],[13,-51],[13,-45],[4,-45],[4,-34],[-4,-34],[-4,-45],[-13,-45],[-13,-51],[-4,-51]],0,5,'rim');
    tube([[-19,-4,21,1],[-26,5,23,2.8],[-26,17,24,.6]],'silver');
    boss(0,30,26,5,'red')
  },133);
  sculpt('heart',({sphere,tube,spin})=>{
    sphere(2,0,0,25,27,22,'red',16,6);
    sphere(-13,-6,4,17,19,14,'vein',12,-2);
    spin(0,0,0,[[4,23,'red',1],[17,17,'red',-3],[30,8,'vein',-7],[39,2,'red',-6]],'red',15);
    tube([[-10,-10,5,6],[-13,-27,6,7],[0,-35,6,6],[12,-30,5,5],[18,-16,3,6]],'red');
    tube([[-5,-17,-2,5],[-4,-36,-2,5],[-1,-42,0,6]],'vein');
    tube([[-20,-10,0,6],[-25,-22,0,4],[-24,-33,0,5]],'vein');
    tube([[8,-10,12,6],[20,-25,0,5],[27,-27,-3,5]],'red');
    tube([[19,-12,18,2],[6,-5,23,3],[3,5,23,2],[4,13,19,2],[-5,30,11,.5]],'vein');
    tube([[6,-4,22,2],[-6,-8,23,1.6],[-17,-5,20,.4]],'vein');
    both(s=>tube([[s*26,-26,0,1.6],[s*32,-11,3,2],[s*24,10,16,2],[-6,33,8,1]],'rim'))
  },98);
  sculpt('HRT-0002',({spin,sphere,tube,boss})=>{
    sphere(1,-2,-2,28,28,19,'vein',16);
    sphere(-3,1,7,21,23,15,'red',13,-6);
    both(f=>{
      // Separate valves and two distinct outlets, each with its own cage.
      sphere(f*16,-7,0,19,22,20,'red',13,3);
      spin(13*f,0,0,[[0,18],[12,16,'red'],[24,11,'red'],[31,5,'vein'],[38,3,'rim']],'red',13);
      tube([[f*5,-6,17,4],[f*14,-22,11,6],[f*18,-31,4,5],[f*14,-41,3,6]],'vein');
      tube([[f*33,-26,0,1],[f*37,-5,7,3],[f*29,16,13,2],[f*15,40,3,.7]],'rim');
      tube([[f*2,-9,12,2],[f*8,0,17,2],[f*14,14,14,1.6],[f*15,28,9,.4]],'vein');
      tube([[f*3,-12,15,1],[f*11,1,21,2],[f*25,-9,18,1.8],[f*33,-25,2,1]],'brass')
    });
    tube([[-10,-18,9,5],[0,-31,9,6],[10,-17,10,6]],'red');
    boss(0,-10,22,5,'amber')
  },104);
  sculpt('HRT-0003',({spin,sphere,tube,boss})=>{
    spin(0,0,0,[[-39,4],[-35,18,'brass'],[-28,23,'vein'],[-10,29,'red'],[7,31,'red'],[19,35,'hide'],[25,32,'brass'],[28,23,'rim'],[28,2,'iron']],'red',16);
    sphere(-9,-5,9,21,25,20,'red',17,-7);
    sphere(11,-9,9,20,21,17,'vein',14);
    tube([[-14,-19,12,7],[-13,-32,4,7],[-3,-39,7,6],[6,-36,12,6],[12,-23,15,5]],'red');
    tube([[-2,-17,19,2],[-17,-7,26,2],[-13,1,30,1],[-24,11,26,.4]],'vein');
    tube([[17,-19,23,1],[8,-9,27,2],[15,-2,29,1],[19,4,25,.5]],'hide');
    sphere(0,37,0,8,9,8,'red');tube([[0,23,0,4],[0,36,0,3]],'rim');
    both(f=>{
      tube([[f*10,-11,23,2],[f*24,-11,17,3],[f*32,-26,0,2],[f*29,-41,0,.6]],'rim');
      tube([[f*2,14,32,2],[f*18,4,27,3],[f*26,-23,9,2]],'brass');
      tube([[f*16,-39,3,6],[f*11,-27,3,6],[f*14,-16,16,3],[f*4,-11,28,1]],'vein')
    });
    spin(0,0,0,[[17,35],[20,38,'rim'],[25,37,'iron'],[26,34,'brass']],'brass',18);
    boss(0,6,32,6,'red')
  },110);
  // A second mesh for the liquid meniscus. Use the original bowl's depth
  // buffer so the awl, prongs and metal front lip all occlude the blood.
  const wet=Cast.mold(({spin})=>{
    spin(0,0,0,[[6,30],[.4,30],[.85,26,'red'],[1.3,0,'red']],'red',24)
  });
  const dry=library['VSL-0009'],n=dry.model.points.length;
  library.filled={span:dry.span,model:{
    points:dry.model.points.concat(wet.points),
    faces:dry.model.faces.concat(wet.faces.map(([a,b,c,m])=>[a+n,b+n,c+n,m]))
  }};
  function get(id,yaw=0,pitch=.245,pulse=0){
    const j=Math.round(yaw*36),k=Math.round(pitch*48),l=Math.round(pulse*100);
    const key=[id,j,k,l].join('/');
    if(!cache.has(key)){
      const {model,span}=library[id];
      if(cache.size>210)cache.delete(cache.keys().next().value);
      cache.set(key,Cast.render(model,{yaw:j/36,pitch:k/48,pulse:l/100,width:span,size:id==='heart'?66:118}));
    }
    return cache.get(key)
  }
  return {get,ids:Object.keys(library).filter(k=>k!=='filled')}
})();
