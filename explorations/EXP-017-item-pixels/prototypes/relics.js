// Solids for the inspection table. One rack cell = 100 units. +Y down, +Z towards the viewer.
'use strict';
const Relics = (() => {
  const TAU = 2 * Math.PI;
  const { sin, cos, PI } = Math;
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit = v => v.map(c => c / (Math.hypot(...v) || 1));
  const both = fn => { fn(1); fn(-1); };

  function cast(build) {
    const points = [], faces = [];
    function vertex(p) { return points.push(p) - 1; }
    function face(a,b,c,material) {
      const p = points[a], u = points[b].map((v,i)=>v-p[i]), v = points[c].map((v,i)=>v-p[i]);
      const n = cross(u,v);
      if (Math.hypot(...n) > .0001) faces.push([a,b,c,material,...unit(n)]);
    }
    function strip(a,b,mat) {
      a.forEach((v,i) => {
        const j = (i+1) % a.length;
        face(v,a[j],b[j],mat);
        face(v,b[j],b[i],mat);
      });
    }
    // Join closed cross sections. A material on a row coats the span to the next row.
    function loft(rows,mat,cap=true) {
      const loops = rows.map(([ps]) => ps.map(vertex));
      for (let i=1; i<loops.length; i++) strip(loops[i-1],loops[i],rows[i-1][1] || mat);
      if (cap) for (const ring of [loops[0], loops.at(-1)]) {
        for (let i=2; i<ring.length; i++) face(ring[0],ring[i-1],ring[i],mat);
      }
    }
    function ring(n,f) { return Array.from({length:n},(_,i) => f(i*TAU/n)); }
    function turn(mat,x,y,z,profile,n=16,axis='y',cap=true) {
      loft(profile.map(([h,r,m])=>[ring(n,t=>{
        const a = r*cos(t), b = r*sin(t);
        if (axis === 'x') return [x+h,y+a,z+b];
        if (axis === 'z') return [x+a,y+b,z+h];
        return [x+a,y+h,z+b];
      }),m]),mat,cap);
    }
    function pearl(mat,x,y,z,w,h=w,d=w,n=10) {
      const steps = Math.max(4,Math.floor(n/2));
      loft(Array.from({length:steps+1},(_,i)=>{
        const a = PI*(i/steps-.5);
        return [ring(n,t=>[x+cos(a)*w*cos(t),y+sin(a)*h,z+cos(a)*d*sin(t)])];
      }),mat,false);
    }
    // Parallel-transport the frame along a bent rod, including at the pole of a rib.
    function cord(mat,path,n=8) {
      let side;
      loft(path.map(([x,y,z,r,m],i) => {
        const next = path[Math.min(path.length-1,i+1)], prev = path[Math.max(0,i-1)];
        const dir = unit([next[0]-prev[0],next[1]-prev[1],next[2]-prev[2]]);
        side ??= Math.abs(dir[2]) < .88 ? [0,0,1] : [0,1,0];
        const up = unit(cross(dir,side));
        side = cross(up,dir);
        return [ring(n,t => [x,y,z].map((v,k)=>v+r*(cos(t)*side[k]+sin(t)*up[k]))),m];
      }),mat);
    }
    // Sweep each blade, bone or vane as a solid with two bevels. The rows can taper to a point.
    function leaf(mat,rows,edge=mat,back=mat) {
      const loops = rows.map(([x,top,bottom,d,z=0,b=.22]) => {
        const h=(bottom-top)*b;
        return [[top,0],[top+h,d],[bottom-h,d],[bottom,0],[bottom-h,-d],[top+h,-d]]
          .map(([y,k])=>vertex([x,y,z+k]));
      });
      for(let i=1;i<loops.length;i++) {
        const a=loops[i-1], b=loops[i];
        [back,mat,edge,edge,mat,back].forEach((m,j)=>{
          const k=(j+1)%6;
          face(a[j],a[k],b[k],m); face(a[j],b[k],b[j],m);
        });
      }
      for(const loop of [loops[0],loops.at(-1)])
        for(let j=2;j<loop.length;j++) face(loop[0],loop[j-1],loop[j],back);
    }
    // Jewel with a raised, stepped bezel. The back can carry a different setting.
    function seal(x,y,z,w,h,side,stone='ruby') {
      loft([[0,1,'ink'],[1,.98,'gold'],[3,.8,'bronze'],[3,.66,'ink'],[3.8,.57,stone],[6,.29,stone]]
        .map(([k,r,m])=>[ring(4,t=>[x+cos(t)*r*w,y+sin(t)*r*h,z+k*side]),m]),stone);
    }
    function socket(x,y,z,end,r=7) {
      turn('gold',x,y,z,[[0,r+2,'gold'],[2,r+3,'bronze'],[4,r+2,'iron'],[5,r,'neck'],
        [end-3,r,'bronze'],[end-2,r+1,'gold'],[end,r+2]],12);
      turn('ink',x,y,z,[[-.4,r-1.5],[.2,r-1.5]],12);
      for(const s of [-1,1]) cord('bronze',[[x+s*r,y+4,z,1.4],[x+s*r,y+end-2,z,1.4]],6);
      if (end>22) {
        turn('iron',x,y+end-8,z,[[-3,r+.3,'gold'],[-2,r+1,'bronze'],[1,r+1,'iron'],[2,r+.3]],12);
        if (end>32) turn('bronze',x,y+10,z,[[-1,r+.6,'gold'],[1,r+.6]],12);
      }
    }
    build({turn,pearl,cord,leaf,seal,socket});
    const chamber = faces.filter(t=>t[3]==='glass').flatMap(t=>t.slice(0,3).map(i=>points[i][1]));
    return {points,faces,top:Math.min(...chamber),bottom:Math.max(...chamber)};
  }

  function axe({turn,pearl,cord,leaf,seal,socket}) {
    // A broken mast inside the haft. Two open straps expose a narrow glass channel.
    turn('wood',0,-7,0,[[-51,8],[-17,10],[-2,7.3],[46,7.7],[76,9],[85,8]],12,'x');
    for (const s of [1,-1]) {
      cord('glass',[[-20,-7,6*s,4],[12,-7,7*s,4],[43,-7,7*s,4]],10);
      for(const y of [-11,-3]) cord('gold',[[-25,y,7*s,1],[46,y,7*s,1]],6);
    }
    turn('leather',0,-7,0,[[40,9],[46,9.5],[71,10],[76,9]],12,'x');
    for(let x=42;x<72;x+=6) {
      const wrap = [];
      for(let i=0;i<=14;i++) {
        const a = i*TAU/14;
        wrap.push([x+6*i/14,-7+9.5*cos(a),9.5*sin(a),1.4]);
      }
      cord('wood',wrap,5);
    }
    for (const [x,r,w] of [[-20,14,7],[-10,12,4],[35,10.5,5],[75,11,4]]) {
      turn('bronze',x,-7,0,[[-w/2-1,r-1,'gold'],[-w/2,r+1,'bronze'],[w/2,r+1,'gold'],[w/2+1,r-1]],12,'x');
    }
    turn('bone',83,-7,0,[[-5,8,'iron'],[-2,12,'bone'],[2,14,'bone'],[9,8,'gold'],[12,2]],8,'x');
    both(s=>pearl('gold',85,-7,12*s,2.8));
    // Broad crescent with an undercut beard. The narrow polished edge is a separate facet.
    leaf('steel',[[-94,29,29,0],[-89,14,36,3],[-82,-7,40,6],[-73,-25,43,8],
      [-60,-19,44,10],[-46,-16,42,11],[-33,-16,37,10],[-22,3,31,7],
      [-11,14,22,4],[-3,10,10,0]],'silver','iron');
    leaf('bone',[[-94,29,29,0],[-89,25,36,3.7],[-82,26,40,6.7],[-73,27,43,8.8],
      [-60,28,44,10.8],[-46,26,42,11.8],[-33,23,37,10.8],[-22,18,31,8],
      [-11,14,22,4.5],[-3,10,10,0]],'silver','gold');
    leaf('iron',[[-83,-9,-9,0],[-76,-32,11,6],[-63,-25,19,11],[-47,-25,19,14],
      [-29,-26,13,14],[-23,-21,6,12],[-16,-15,1,9]],'bronze','steel');
    // The fullers converge on the eye of the axe.
    both(s=>{
      const line = (m,r,...pts)=>cord(m,pts.map(([x,y,z,k=r])=>[x,y,z*s,k]));
      line('gold',1.5,[-79,-25,6,.2],[-67,-16,11],[-52,-14,14],[-34,-20,14],[-26,-25,11,.2]);
      line('bone',3.2,[-84,17,5,.5],[-71,10,10],[-59,9,13],[-49,14,14],[-35,8,14,1]);
      line('bronze',2,[-83,20,5,.4],[-66,15,11],[-52,17,13],[-43,21,12,.6]);
      line('bronze',1,[-81,24,6.5,.25],[-64,25,10.4],[-44,24,11.4],[-22,16,7,.4]);
      for(let i=0;i<3;i++) {
        line('iron',1,[-79+i*8,39+i*1.3,3+i,0],[-74+i*8,32,9+i*1.2,1]);
        line('steel',.75,[-80+i*8,39+i*1.3,3+i,0],[-76+i*8,33,9+i*1.2,.7]);
      }
      for(const [x,y,z] of [[-69,-7,11],[-34,-7,14],[-19,-7,14],[37,-7,11]])
        pearl('gold',x,y,z*s,2.7);
      if(s>0) seal(-51,-4,14,17,22,s,'glass');
      else {
        turn('gold',-51,-4,-16,[[-1,11],[2,12]],8,'z');
        seal(-51,-4,-17,10,14,s,'iron');
      }
    });
    socket(-50,-44,0,26,7);
    socket(50,-44,0,30,6);
    leaf('bone',[[30,-10,-10,0],[41,-19,-9,5],[50,-23,-7,8],[59,-20,-9,5],[67,-12,-12,0]],'bronze');
  }

  function bell({turn,cord,pearl,seal,socket}) {
    // Hollow turned skirt, including its inner wall and the underside of the lip.
    turn('iron',0,0,0,[[-29,11,'bronze'],[-26,18,'bone'],[-22,23,'bone'],[-14,26,'gold'],
      [-12,26,'iron'],[-10,23,'glass'],[7,26,'glass'],[16,31,'bronze'],
      [18,34,'bone'],[22,39,'bone'],[23,41,'gold'],[26,41,'iron'],[27,38,'bronze'],
      [27.5,34,'ink'],[23,33,'iron'],[13,26,'iron'],[-7,19,'ink'],[-12,0]],24,false);
    socket(0,-43,0,17,7);
    turn('gold',0,0,0,[[-31,9,'bronze'],[-29,13,'gold'],[-27,15,'iron'],[-25,14]],16);
    for (let i=0; i<8; i++) {
      const a = TAU*(i+.5)/8;
      const rod = (m,...p)=>cord(m,p.map(([r,y,b])=>[sin(a)*r,y,cos(a)*r,b]));
      rod('iron',[14,-25,2],[24,-12,5],[26,5,4],[33,17,6],[39,24,2]);
      rod('bone',[15,-25,1],[25,-13,4.5],[27,4,3.3],[34,17,4.5],[39,22,2]);
      pearl('gold',sin(a)*28,-11,cos(a)*28,2.8);
    }
    for(const s of [1,-1]) {
      seal(0,-12,25*s,7,11,s,s===1?'ruby':'iron');
      cord('gold',[[25*s,-12,0,3],[32*s,-13,0,3],[39*s,-7,0,2],[41*s,2,0,2],[36*s,10,0,1]]);
      pearl('gold',36*s,10,0,3);
    }
    turn('bronze',0,0,0,[[-12,3],[26,3],[30,5]],10);
    pearl('gold',0,34,0,8,9.5,8,12);
    turn('bronze',0,34,0,[[-1,8],[1,8.5]],12);
  }

  function whale({leaf,pearl,cord,turn,socket}) {
    // Bone snout, open jaw and the dark gap behind the teeth.
    leaf('bone',[[-144,-2,2,2],[-138,-12,6,9],[-125,-21,4,14],[-101,-28,0,19],
      [-79,-31,1,22],[-62,-29,10,21],[-47,-15,6,14],[-43,-5,-5,1]],'bronze','bone');
    leaf('bone',[[-142,8,10,2],[-135,13,19,6],[-116,16,25,12],[-92,15,27,14],
      [-73,8,25,15],[-60,-3,16,17],[-54,4,5,7]],'steel','bone');
    for(let x=-133;x<-84;x+=10) {
      const y = -((x+103)/9);
      leaf('bone',[[x-3,y-3,y,5],[x+2,y-2,y+7,5],[x+3,y-2,y,4]],'bone');
    }
    // Branching flukes, spine and glass ampulla.
    cord('glass',[[-81,1,0,11],[-53,-2,0,18],[-15,-3,0,19],[32,2,0,16],[74,9,0,9],[100,5,0,5]],14);
    cord('bone',[[-71,-17,0,12],[-40,-24,0,8],[-13,-25,0,7],[21,-20,0,7],
      [50,-9,0,6],[80,1,0,6],[105,3,0,7]]);
    leaf('bone',[[90,4,7,4],[104,-6,14,7],[116,-20,11,9],[129,-25,6,7],
      [138,-26,-8,5],[145,-32,-32,0]],'bronze');
    leaf('bone',[[99,5,8,5],[114,9,25,8],[128,14,29,7],[141,24,30,3],[145,33,33,0]],'steel');
    for(const s of [1,-1]) {
      leaf('steel',[[-130,-7,-7,0,12*s],[-114,-14,-5,2,17*s],[-90,-17,-9,2,20*s],
        [-80,-19,-19,0,20*s]],'gold');
      pearl('ink',-68,-12,21*s,10,10,4);
      pearl('gold',-69,-12,25*s,4,4,1.8);
      pearl('ruby',-69,-12,27*s,2);
      cord('bone',[[-83,-18,20*s,1],[-74,-23,21*s,3],[-64,-23,21*s,3],[-55,-15,20*s,1]]);
      leaf('steel',[[-44,40,40,0,20*s],[-32,24,40,4,20*s],[-18,12,34,5,15*s],
        [-4,9,20,4,12*s],[7,13,13,0,11*s]],'bone');
      for(let i=0;i<5;i++) {
        const x=-43+i*22, y=[-23,-25,-23,-19,-11][i], base=36-i*3;
        const z=(24-i*1.25)*s;
        cord('bone',[[x,y,0,6],[x+4,y+3,z*.63,6],[x+9,y+13,z,6],
          [x+11,6,z,5.4],[x+6,base-10,z*.95,4.1],[x-5,base,z*.66,.65]],9);
        pearl('bronze',x+3,y+3,z*.72,5,5,4);
        pearl('gold',x+3,y+2,z*.72+3*s,2.6);
      }
    }
    for (const x of [73,85,101]) turn('bronze',x,6,0,[[-3,10,'gold'],[-2,12,'bronze'],[2,12,'gold'],[3,10]],10,'x');
    socket(-100,-43,0,19,6);
    socket(0,-43,0,21,6);
    socket(100,-43,0,47,6);
  }
  return {
    axe:   {name:'断桅斧',id:'0028',cells:2,atlasX:54, pose:[-12,10], mesh:cast(axe)},
    bell:  {name:'小丧钟',id:'0034',cells:1,atlasX:0,  pose:[13,-14], mesh:cast(bell)},
    whale: {name:'鲸落',  id:'0053',cells:3,atlasX:216,pose:[-9,9], mesh:cast(whale)}
  };
})();
