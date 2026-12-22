// T-079 modelling coordinates, y down, z towards the viewer.
function bakeFlask(){
  const m=InkModels.spring=InkModels.model(240,240,-13,13);
  const turn=(label,rows)=>m.lathe(label,120,rows,32,0);
  turn('Blown glass',[
    [19,10],[19,52,'back'],[26,52,'ink'],[27,57,'ink'],[45,69,'ink'],
    [65,83,'ink'],[76,100,'ink'],[81,122,'ink'],[80,146,'ink'],
    [74,163,'ink'],[62,182,'ink'],[43,197,'ink'],[29,202,'ink']
  ]);
  turn('Hollow rim',[
    [17,30],[17,10,'back'],[20,6,'steel'],[33,6,'ink'],[37,10,'shell'],
    [37,16,'ink'],[34,20,'brass'],[26,21,'back'],[25,43,'ink'],
    [31,45,'brass'],[32,49,'ink'],[30,54,'iron'],[28,56,'brass']
  ]);
  turn('Foot',[[24,197],[36,199,'brass'],[35,206,'iron'],[49,212,'ink'],
    [51,216,'shell'],[51,221,'ink'],[48,225,'iron']]);
  // Bronze bail and two pins stand clear of the glass.
  for(const side of [-1,1]){
    const arm=[[45,27,5],[56,47,7],[57,69,6],[47,88,5],[30,95,6],
      [7,96,6],[-21,89,6],[-53,70,6],[-75,43,7],[-83,10,5]];
    m.sweep('Handle',arm.map(([h,r,w])=>[122-h,120+side*r-w-2,120+side*r+w+2,1,w]),
      12,true,'bronze',null,'iron');
    m.sweep('Handle inlay',arm.map(([h,r])=>[122-h,118+side*r,122+side*r,6,2]),
      8,true,'iron',null,'brass');
    m.lens('Rivet',120+side*90,93,[[14,1],[14,8,'iron'],[11,11,'brass'],[6,14,'steel'],[3,15,'shell']],16);
  }
  m.lens('Seal',120,126,[[32,69],[32,80,'bronze'],[29,85,'shell'],[25,85,'brass'],
    [23,83,'iron'],[20,83,'back'],[1,84,'slate']],28);
  m.slab('Inlaid cross','114,108 126,108 126,120 138,120 138,132 126,132 126,144 114,144 114,132 102,132 102,120 114,120',90,82,'bronze',2);

  // Use a separate patch of the texture for the raised enamel, so the
  // surrounding glass never picks up the cross as the model rotates.
  for(const face of m.parts.at(-1).faces){
    if(face[3]==='ink')for(const v of face.slice(0,3))v[3]=v[0]-100
  }
  // Paint both sides of a curved meniscus instead of a flat fill mask.
  m.relic=true;
  // Painted front projection. Warm reflected light on the bottom edge,
  // broken hatch marks across the shaded side, cool glints on the shoulder.
  const tex=new ImageData(240,240);
  function paintGlass(level){
    for(let y=0;y<240;y++)for(let x=0;x<240;x++){
      const u=x-120,v=y-128,r=Math.hypot(u,v);
      const noise=Math.sin(x*15.3+y*4.7)*Math.cos(y*13.7+x*3.2);
      const cut=(x+2*y+Math.floor(noise*2))%11<2;
      let col;
      if(y<56||y>=198){
        const lip=y<11||y===15||y===46||y===215;
        const shine=Math.abs(u+13)<6||Math.abs(u-19)<3;
        col=lip?[231,193,140]:y>21&&y<44?[76,78,94]:
          shine?[205,160,107]:cut?[65,40,37]:[143,98,68];
      }else if(x<39){
        col=x<16?[255,233,183]:[227,183,121];
      }else{
        const f=1-.42*(u/82)-.35*(v/80);
        const top=125-level*5,dy=y-top;
        const ellipse=(u/Math.min(78,68+level*2))**2+(dy/13)**2;
        col=dy<0?[47*f,64*f,80*f]:[168*f,22*f,46*f];
        if(ellipse<1)col=ellipse>.78?[235,77,67]:[181,40,48];
        if(ellipse<1&&ellipse>.88&&u<0)col=[255,168,118];
        if(r>70)col=[60,57,75];
        if(r>75)col=[140,139,148];
        if(r>79)col=[38,28,45];
        if(y<88&&r<75&&ellipse>=1)col=y<67?[39,33,47]:[65*f,72*f,84*f];
        if(y<75&&u<0&&u>-32&&u<-15)col=[146,143,147];
        if(y>155&&r<68&&u>0)col=[93,14,33];
        const line=Math.abs(u+.55*v+35);
        if(u<0&&v<0&&v>-44&&r<75&&(line<3||line>7&&line<9))col=[221,217,200];
        if(u>55&&r>66&&r<71)col=[225,143,93];
        if(v>37&&r>59&&r<64)col=[236,75,46];
      }
      const grain=1+noise*.076-(cut&&u>12?.17:0);
      tex.data.set([...col.map(a=>a*grain),255],4*(240*y+x))
    }
  }
  const out=document.createElement('canvas');
  out.width=108*13;out.height=108*9;
  const g=out.getContext('2d');
  for(let j=0;j<9;j++){
    paintGlass(j);
    for(let i=0;i<13;i++){
      const rgba=Ink.render('spring',tex,'ink',2*(i-6),0,108);
      g.putImageData(new ImageData(rgba,108,108),108*i,108*j)
    }
  }
  return out.toDataURL()
}
