// VII. The same little punch is driven through the rear wall and through the impact plane.
// Keep cut-out black gaps at thumbnail size, use real alpha on the transparent sheet.
export default function edit({both,spells,modify,insert,replace}){
  replace(spells,engravedSeal);
  modify(spells,"'140910','37101e','71222b','b73530','ed6e49','f8bc75','ffde9a'",
                "'140714','401025','8a1826','ce2a29','ff6333','ffb65c','fff0ac'");
  modify(spells,"'08141b','132b31','265359','437476','80b8ae','bedcba','f5efc8'",
                "'08131a','17292e','305659','4d9386','8ad8b9','d6ebb3','ffecad'");
  modify(spells,"'150c18','341a25','653130','a14534','d67d43','f1ab51','ffe9a3'",
                "'130811','381422','662021','b35225','ed8c31','ffd46c','fff4ce'");
  modify(spells,"'#09131b','#1b303c','#2d515b','#497c7c','#6caa9d','#96cfb3','#c4e5bf','#fffada'",
                "'#070c15','#122536','#1c4150','#417d74','#74ba9c','#a8e9c5','#daeead','#ffefb7'");
  modify(spells,'const edgeLight=(.59+.47*near)*(.925+.105*face);','const edgeLight=(.71+.41*near)*(.962+.142*face);');
  modify(spells,'const fill=.094+.096*angle*(1-f)+.027*(m===1);',[
    'const scratch=(i*2+j+50)%6<1&&j<0&&i>0;',
    'const fill=.066+.083*angle*(1-f)+.046*(m===1)+.146*scratch;'
  ].join('\n    '));
  modify(spells,' cellContext.putImageData(cellPixels,0,0);',[
    ' // A hollow keystone. The upper edge takes a second, broken impression.',
    ' for(let s of [-1,1]){',
    '  for(let j=0;j<4;j++){',
    '   set(s*j,-h-1+j,6-j%2,.95);',
    '   set(s*j,-h+5-j,5,.66);',
    '  }',
    '  set(s*(w-2),h-6,4,.81);set(s*(w-3),h-5,6,.67);',
    ' }',
    ' if(shock>.18){',
    '  for(let j=-5;j<=5;j++){set(0,j,7,.93);set(j,0,7,.71)}',
    '  for(let j=1;j<5;j++)set(j,-j,6,.72);',
    ' }',
    ' cellContext.putImageData(cellPixels,0,0);'
  ].join('\n'));
  modify('battle','const op=ink[q+3]/255,halo=high*.136+hit*.076+.09;', 'const op=ink[q+3]/255,halo=high*.198+hit*.131+.159;');
  modify('battle','g.imageSmoothingEnabled=true;\n  g.drawImage(emblem','g.imageSmoothingEnabled=false;\n  g.drawImage(emblem');
  modify('battle','if(i===2)flatCreature(time);','if(i===2)flatCreature(time);\n castWake(i,time);');
  insert('battle','function physicalCup(',castWake);
  modify('battle','if(step)line(\'#2D1420\'', [
    "fill('#3B222D','M11 -2L17 -3 22 0 20 1 14 1ZM25 -3L31 -1 27 0Z');",
    "fill('#F7D394','M10 -8L13 -12 15 -6 20 -5 14 -4Z M28 -3L35 -6 33 -2Z M70 0L76 -2 81 -.43Z');",
    "line('#8F5943',.71,'M14 -6L19 -3 M19 -5L24 -2M36 -1.15L45 -.6M67 0L74 -.74');",
    "if(step)line('#2D1420'"
  ].join('\n  '));
  modify('battle',"faded(.55*soft(t,4.856,4.168),()=>brush(pts,['','#424043','#857b74','#b4a495'],.94,1,28));",
    "faded(.84*soft(t,4.856,4.168),()=>brush(pts,['','#492e37','#9f6754','#ebc282'],1.12,1,28));");
  modify('battle',"brush(pts,vellum,1.4,1,6);", "brush(pts,['','#6a2927','#df8846','#ffebaf'],1.65,1,6);");
  // The outer bells sit on short gudgeons. Their roots remain apparent from 39 degrees.
  modify(both,'pin(u,-1.45,d,1.16,j%2?rust:gold);',[
    'tube([[u*.8,-1.07,3,.89],[u*.94,-1.34,d-1,.67],[u,-1.45,d,.54]],.78,rust,7);',
    'pin(u,-1.45,d,1.16,j%2?rust:gold);'
  ].join('\n      '));
  // Prevent a previous render's interpolation mode from affecting a later seek.
  modify('battle',"g=p;g.setTransform(pitch,0,0,pitch,0,0);g.lineJoin='miter';",
     "g=p;g.imageSmoothingEnabled=true;g.setTransform(pitch,0,0,pitch,0,0);g.lineJoin='miter';");
}
function engravedSeal(i){
  const N=sealSize,O=sealRadius,ink=new Uint8Array(N*N),atTime=new Float32Array(N*N);
  const teeth=[],lobes=[3,6,5][i],ray=TAU/lobes;
  const point=(a,u,r)=>[sin(a)*r+cos(a)*u,-cos(a)*r+sin(a)*u];
  function dot(p,c,t){
    const x=O+Math.round(p[0]),y=O+Math.round(p[1]);
    if(x<1||x>=N-1||y<1||y>=N-1)return;
    const n=x+N*y;
    if(c<ink[n])return;
    ink[n]=c;atTime[n]=t;
  }
  function cutLine(path,c,t,l=.14,weight=0){
    for(let j=1;j<path.length;j++){
      const [x,y]=path[j-1],[a,b]=path[j];
      const n=Math.ceil(Math.hypot(b-y,a-x)*2.1);
      for(let k=0;k<=n;k++){
        const f=k/n,h=(j-1+f)/(path.length-1);
        const p=x+f*(a-x),q=y+f*(b-y);
        dot([p,q],c,t+h*l);
        if(weight&&h>.09&&h<.86){
          dot([p+weight,q+.74],Math.max(1,c-2),t+h*l);
        }
      }
    }
  }
  const arc=(a,b,r,c,t,weight=0)=>{
    const path=Array.from({length:48},(_,j)=>{
      const angle=a+(b-a)*j/47;
      return point(angle,0,r+.36*sin(11*angle)+.26*sin(21*angle+.43));
    });
    cutLine(path,c,t,.24,weight);
  };
  for(let s of [-1,1]){
    arc(PI+.09*s,PI+s*(PI-.12),35,3,.026,-.8);
    arc(PI+.23*s,PI+s*(PI-.28),31,2,.12);
  }
  for(let j=0;j<lobes;j++){
    const a=j*ray,b=a+.5*ray;
    const onset=.332+.22*abs(cos(a*.5));
    const strike=(shape,c,dt=0,weight=0,angle=a)=>cutLine(shape.map(([u,r])=>point(angle,u,r)),c,onset+dt,.143,weight);
    arc(a+.19,b-.068,40,3,onset-.14);
    arc(b+.123,a+ray-.19,39,3,onset-.05);
    arc(a+.199,b-.091,36,4,onset-.235,1);
    arc(b+.05,a+ray-.13,29,3,onset-.26);
    for(let s of [-1,1]){
      strike([[s*7,34],[s*4,37],[s*3,42],[0,48]],4,.029,s);
      strike([[0,48],[s*2,39],[0,31]],5,.122);
      strike([[s*6,36],[s*5,30],[0,24]],3,.11);
      strike([[s*6,37],[s*3,40],[0,44]],3,.21,0,b);
    }
    dot(point(b,0,39),6,onset+.19);
    if(i===0){
      cutLine([point(a,0,33),point(a+ray,0,33)],4,onset-.11,.34,.61);
      for(const s of [-1,1]){
        strike([[s*3,36],[s*12,41],[s*11,35],[s*5,30],[s*3,23],[0,16]],5,.045,s);
        strike([[s*3,24],[s*7,26],[s*6,21]],3,.126);
        strike([[s*5,25],[s*4,32],[0,39]],4,.227,s,b);
      }
      arc(b-.44,b+.27,22,3,onset-.08);
    }else if(i===1){
      cutLine([point(a,0,30),point(b,0,21),point(a+ray,0,30)],4,onset-.055,.144,.86);
      strike([[0,23],[-6,30],[-3,35],[0,38],[4,34],[6,30],[0,23]],5,.069);
      strike([[-2,31],[0,28],[2,31],[0,34],[-2,31]],4,.18);
      strike([[0,30],[0,38]],4,.151,1,b);
      arc(b-.114,b+.104,28,3,onset-.11);
    }else{
      cutLine([point(a,0,32),point(b,-3,20),point(a+ray,0,30)],4,onset-.15,.281,.82);
      strike([[-8,29],[-5,40],[2,46],[6,35],[5,28],[2,23],[-1,22]],5,.089,1);
      strike([[-1,25],[2,31],[-3,36],[-5,31]],4,.121);
      strike([[-6,33],[-2,29],[1,25],[4,30],[6,31]],4,.103,.64,b);
    }
    for(let h=0;h<5;h++){
      const angle=a+(.21+h*.133)*ray;
      if(h===2)continue;
      cutLine([point(angle,0,37),point(angle,0,40+h%2)],h%2?3:4,onset+.086*h,.046);
    }
    dot(point(a,0,46),6,onset+.24);
  }
  for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){
    const n=x+N*y;
    if(!ink[n])continue;
    const cut=((x*883+y*311)^(x*y*629))%29;
    if(ink[n]===3&&cut===2)continue;
    if(ink[n]>2&&(cut===1||cut===7))ink[n]--;
    teeth.push([x,y,n]);
  }
  return {ink,atTime,teeth};
}
function castWake(i,t){
  const [x,y]=cupPoint(i);
  const strike=[1.46,2.49,3.77][i];
  const hue=['#FA482B','#80D0B0','#E48432'][i];
  const ignition=hilite(t,.73,.29);
  const flare=hilite(t,strike,.21);
  // A backward gleam, confined to the metal just outside the triggering vessel.
  if(ignition>.01||flare>.01)at(x,y,1,1,()=>{
    const k=ignition+.56*flare;
    for(const s of [-1,1]){
      glow(11*s,-1,8,16,hue,.22*k);
      faded(.84*k,()=>brush([[s*9,-7],[s*11,-4],[s*11,.5]],
        ['','#70373C',hue,'#FDE39B'],.82,1,7,false));
    }
  });
  const xy=i===2?[293,193]:i===0?[right.x-10,39]:[left.x+32,32];
  if(i===2){
    const {tap}=activeClaws(t);
    if(tap>.001){
      const [px,py]=trackAt(t);
      nimbus(px,py,13,27,hue,tap*.37);
      faded(tap,()=>brush([[px-1,py+1],[px+3,py-1],[px+5,py-4]],vellum,.84,1,16));
    }
  }
  const hit=t-strike;
  if(hit<-.045||hit>.344)return;
  const p=clamp((hit+.045)/.389);
  at(...xy,1,1,()=>{
    nimbus(0,0,18,14,hue,.39*flare);
    for(let j=0;j<11;j++){
      const angle=(j*2.399+.84*i),a=cos(angle),b=sin(angle);
      const travel=(6+j%4*3.8)*(.12+1.54*p-.56*p*p);
      const u=a*travel,v=b*travel+8.6*p*p;
      if(j%3===0&&i===2)continue;
      faded((1-p)*(.6+.37*sin(PI*p)),()=>{
        brush([[u,v],[u+a*(3.9-2.6*p),v+b*(3.9-2.6*p)]],['','#A34732',hue,'#FFF0BD'],.95,1,17+j,false);
      });
    }
  });
}
