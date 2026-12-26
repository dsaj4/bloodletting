// II. Two nested lofts store the actual optical path through the front shell.
// The high-contrast bands live only in the wedges between the two contours.
export default function edit({both,modify,replace,insert}) {
  insert(both,'function shellMesh(', 'const inner=floats(),innerX=floats(),innerY=floats();');
  modify(both,'   if(kind===0){',[
    '   if(kind===8){',
    '    if(z>inner[n]){inner[n]=z;innerX[n]=a[3]*w+b[3]*s+c[3]*t;innerY[n]=a[4]*w+b[4]*s+c[4]*t}',
    '    continue;',
    '   }',
    '   if(kind===0){'
  ].join('\n'));
  modify(both,'function shellMesh(){','function shellMesh(innerLayer=false){\n const type=innerLayer?8:0;');
  modify(both,'const loops=profile.map(([y,w,d,e],j)=>{',
    'const loops=profile.map(([y,w,d,e],j)=>{\n  if(innerLayer){w-=4.65;d-=3.92;y+=3.05-11.55*soft(y,112,179);e-=.33;}');
  modify(both,'if(last)link(last,row,0,0);','if(last)link(last,row,0,type);');
  modify(both,'const origin=project(0,178.5,0,0,C);','const origin=project(0,innerLayer?170:178.5,0,0,C);');
  modify(both,'last[j],origin,0,0);','last[j],origin,0,type);');
  modify(both,'shellMesh();rear();','inner.fill(-10000);shellMesh();shellMesh(true);rear();');
  modify(both,'if(foe)handMark();','if(foe)faded(.55,()=>at(26,12,.66,.72,handMark));');
  modify(both,"'89827a','ada598','ddd2b9'", "'858583','9c9d9c','b5b5af','d6d6d0','ebece3','ada598','ddd2b9'");
  replace(both,neck,glassPass);
}
function neck(){
  // A deep hollow, a chipped inner bevel, then the narrow metal binding.
  hoops(0,0,[
    [12,44,24.5,0],[9,45.8,25.7,0x282828],[8.5,46.1,26.1,0x080808],
    [7.6,46.1,26.1,0x929292],[6.8,46.3,26.2,0x363636],
    [6.25,46,26,0x111111],[5.85,44.1,25.4,0x626262],
    [3,44.1,25.4,0x202020],[2,46.5,27,0x444444],[1.47,46.8,27.3,0xbcbcbc],
    [.8,46.8,27.4,0x131313],[-1.8,46.5,27.4,0x494949],[-2.6,45.8,26.7,0xe6e6e6],
    [-2.95,44.4,25.5,0x767676],[-2.9,41.7,22.8,0x383838],[-2.43,40,21.5,0xababab],
    [-2.2,39.4,20.45,0x626262],[.33,39.1,20.2,0x1b1b1b],[5.85,39,20,0x181818],
    [6.4,39,20,0x838383],[8.5,38,19,0x161616]
  ],7,96);
  for(let j of [-1,1]){
    for(let i=0;i<3;i++){
      const q=j*(.64+.105*i);
      const on=(t,y,r)=>[r*sin(t),y,(r-18)*cos(t)];
      const pts=[on(q,8.2,46.5),on(q,3.7,47),on(q+.03*j,-2,48.4),
        on(q+.034*j,-3.5,45.6),on(q+.014*j,-3.3,40.5),on(q,3,38.9)];
      cable(pts,.69,0x848484,6,6);
      rivet3(...pts[0],i===1?1.75:1.19,0xaeaeae);
    }
  }
}
function glassPass(){
  const film=patinaMap(enemy),side=sideMap();
  buf.fill(0);
  for(let n=0;n<N;n++){
    const k=tag[n],q=4*n,front=near[n],z=depth[n];
    if(!k && front<-9000)continue;
    const x=(n%W+.5)/S-TX,y=((n/W|0)+.5)/S-TY;
    let r=opaque[q],g1=opaque[q+1],b=opaque[q+2];
    const fleck=hash(Math.floor(x*2),Math.floor(y*2),743)-.5;
    const stroke=(x+y*.663+fleck*.27+3000)%2.91;
    const cross=(x-y*.74+3000)%3.4;
    const bite=(stroke<.57?-.21:0)+(cross<.55?-.107:0);
    if(k===6||k===7){
      // No constant rim around the mouth. The key skips the centre of the lip.
      const edge=z-Math.min(depth[n-3],depth[n+3],depth[n-3*W],depth[n+3*W]);
      const worn=.99+.19*fleck+bite;
      const angle=x+.18*y+.38*fleck;
      const glint=hilite(angle,24,9)+.83*hilite(angle,-39,6.6)+.5*hilite(angle,-18,1.42);
      let m=r;
      if(k===7){
        const top=y*C-z*D;
        const face=soft(y*D+z*C,-1,12);
        const band=hilite(top,2.2,3.2)*face;
        m=(m*(.39+.73*glint+.09*face)+band*(21+121*hilite(angle,23,3)+61*hilite(angle,-34,1.25)))*worn;
        m+=glint*hilite(top,-2.59,.42)*71;
        if(edge>11)m*=.68;
      }else{
        m=(m<51?m*.46:m<112?m*.77:m*1.05)*worn*(.81+.37*hilite(y,14,18));
        if(edge>5.2)m*=.31;
      }
      r=g1=b=Math.round(m/13)*13;
    }else if(k===4||k===5){
      const scale=r>g1*2.3?1.075:1.12;
      r=(r-4)*scale+3;g1=(g1-4)*scale+3;b=(b-4)*scale+3;
      if(k===4&&(z-depth[n+S]>5||z-depth[n-S*W]>5)){r*=.77;g1*=.77;b*=.8}
    }else if(front>-9000&&!state.bare&&z<=front-.04){
      const nx=normalX[n],ny=normalY[n],nz=Math.sqrt(Math.max(0,1-nx*nx-ny*ny));
      const vx=y*D+front*C,u=x*A+vx*B,v=y*C-front*D,w=-x*B+vx*A;
      const iw=inner[n],solid=iw<-9000;
      const width=solid?clamp((front-far[n])/17)*18:Math.max(0,front-iw);
      const path=clamp((width-3.7)/12);
      const zx=abs(u),vertical=soft(v,11,37)*soft(v,174,140);
      const sideplane=zx>66+19*abs(w)/half&&v>17;
      const texel=sideplane?side:film;
      const tx=sideplane?(w*39/half+44)*3:(u+94)*3,ty=(v+(sideplane?0:2))*3;
      const id=((ty|0)*texel.w+(tx|0))*4;
      const pix=texel.d;
      const pigment=(pix[id]+pix[id+1]+pix[id+2])/3||0;
      const drag=noise(u*.085+w*.094,v*.064,311)-.5;
      const soot=.76+.18*fleck+.29*drag+bite;
      const cut=soft(zx,42,80);
      const grime=(pix[id+3]||0)/255*(.19+.58*cut+.18*soft(v,157,174));
      const curvature=1-nz;
      const incidence=Math.min(1,abs(nx)+abs(ny)*.7);
      const protect=k===3?.49:1;
      let reflected=0;
      // The mould seam and the broken caustic at the second, interior contour.
      const innerWall=innerX[n]+.026*drag+.009*fleck;
      const innerEdge=solid?0:hilite(abs(innerWall),.89,.092)+hilite(innerY[n],.847,.102);
      const outerEdge=near[n-3]<-5000||near[n+3]<-5000||near[n-3*W]<-5000||near[n+3*W]<-5000;
      const bevel=nx+.029*drag+.008*fleck;
      const high=hilite(v,37,56),low=hilite(v,139,51);
      const flutes=hilite(bevel,-.65,.12)*(.54+high)+hilite(bevel,.734,.076)*(.5+low);
      const fire=hilite(bevel,.53,.117)*high+hilite(bevel,-.82,.069)*low;
      const ribbon=hilite(bevel,-.617,.031)+hilite(bevel,.53,.024)+hilite(bevel,.84,.033);
      reflected+=(flutes*67+fire*86+ribbon*121+innerEdge*102)*(.34+.53*vertical+.43*high);
      const bevelLight=hilite(zx,83.5,5.6)*(19+28*high+29*low);
      const rail=w/half+.015*drag+.008*sin(.09*v+u*.71);
      if(sideplane)reflected+=bevelLight+hilite(rail,.61,.044)*(83+92*high)+hilite(rail,-.653,.033)*94;
      reflected+=pow(curvature,3.5)*(46+87*high+95*low);
      if(outerEdge)reflected+=42+66*high;
      const foot=soft(v,154,174),upper=soft(v,44,14);
      const ridge=ny+.013*drag+.0035*fleck;
      const shoulder=(.21+.82*hilite(u,37,52)+.64*hilite(u,-53,24));
      reflected+=upper*shoulder*(22+80*hilite(ridge,-.55,.32)+137*hilite(ridge,-.382,.061));
      reflected+=foot*(19+104*hilite(ridge,.51,.152)+87*hilite(ridge,.32,.034)+66*hilite(v,174.6+drag,.69))*
          (.25+.64*hilite(u,33,49)+.74*hilite(u,-57,22));
      // Broad broken reflection of the ribbed arch. It grazes the shoulder and retreats.
      const arc=u+.35*v+.0056*(v-46)**2+drag*1.24;
      const window=hilite(v,49,62)*soft(zx,38,59)*soft(w,11,33);
      reflected+=window*(hilite(arc,82,12)*58+hilite(arc,73,2.6)*74+hilite(arc,69,.88)*115);
      const lake=soft(v,142,175)*hilite(u,-36+2.4*drag,24);
      reflected+=lake*hilite(v,172,.88)*103;
      const spec=Math.min(228,Math.max(0,reflected*soot))*protect;
      // Refract the rear board and the foot. Never offset live cup and blood pixels.
      let power=(.17+.54*path+.37*curvature)*incidence*protect;
      if(power>.032){
        const offset=S*(width*.59+curvature*6+foot*2.5);
        const j=n-Math.round(offset*nx)-Math.round(offset*ny)*W;
        if(j>=0&&j<N&&tag[j]&&tag[j]!==6){
          const a=4*j,light=(opaque[a]*.35+opaque[a+1]*.48+opaque[a+2]*.17);
          r+=power*(light-r);g1+=power*(light-g1);b+=power*(light-b);
        }
      }
      const shadow=(1-path*.52)*(1-.45*curvature)*(1-.39*upper);
      if(k===3){r*=.72;g1*=.72;b*=.72}
      else {
        r=g1=b=(r+g1+b)/3*(.72+.09*fleck+.13*bite)+.7;
      }
      const dye=(1-grime*protect)*(1-spec/271)*shadow;
      const white=spec*(1-grime*.52)+grime*protect*pigment*.777;
      r=r*dye+white;g1=g1*dye+white;b=b*dye+white;
    }
    const delta=(9*fleck+6*bite)*(k===4||k===5?.58:1);
    buf[q]=r+delta;buf[q+1]=g1+delta;buf[q+2]=b+delta;buf[q+3]=255;
  }
  tileG.putImageData(frame,0,0);
}
