// III. The heart is worked with tapered channels, a broken vermilion edge and a crown.
// All cuts are attached to the contracting surface. Glints are evaluated from its depth.
export default function edit({both,modify,insert}) {
  modify(both,"'0c0614 26091b 51102a 89152d b82134 dd3336 f7593f ff9b65 fff1bd'",
    "'0e0512 23091b 490e25 7c1022 ac1123 d32427 ff4930 ff9360 ffe99b'");
  modify(both,"'090612 190919 310d21 56102a 86172d ad243a d83c40 f47855 ffcca2'",
    "'080411 160519 30091c 560b25 941129 cf282d ec4930 ff924e ffe48a'");
  modify(both,"'130914','230c19'", "'130914','24081b','400c22','690b20','931128','ba1523','da2229','f83928','ff5332','ff7840','ffae69','230c19'");
  modify(both,'q=.919*q-.186+.06*ny+.033*Math.max(0,back);',[
    'const dx=(i-ox)/scale,dy=(j-oy)/scale;',
    'const amber=clamp(.753*nx-.53*ny+.379*nz);',
    'const reflected=clamp(-.87*nx-.427*ny+.186*nz);',
    'const tendril=sin(i*.211+j*.125)+sin(j*.46-i*.19);',
    'q=.947*q-.105+.035*ny+.172*pow(reflected,4)+.087*pow(amber,5);',
    'q+=.076*hilite(dy,-7,13)*hilite(dx,4.7,19)-.069*soft(dy,4,20);',
    'q+=.151*pow(clamp(.19*nx-.61*ny+.77*nz),53)+.024*tendril;',
    'if(q<.48&&(i+Math.floor(j*.66)+Math.round(tendril))%7<2)q-=.101;',
    'if(crease>1.2) q-=.11;'
  ].join('\n     '));
  modify(both,'grid(42,26,(a,v)=>muscle(v,TAU*a),blood);',
    'grid(42,26,(a,v)=>muscle(v,TAU*a),blood);\n engravedMuscle(muscle,b,side);');
  insert(both,'function myocardium(',engravedMuscle,locket);
  modify(both,'  for(let j of [3,5]){','  locket(bracket,s,enemy);\n  for(let j of [3,5]){');
  modify(both,'disk([0,23.45,0],[1,0,0],[0,0,1],2.16,.59,brass,14,5);',
    'disk([0,23.45,0],[1,0,0],[0,0,1],2.33,.74,brass,14,5);');
  modify('battle','mul(v,1.28),mul(dir,2.91),1,.51','mul(v,1.47),mul(dir,2.97),1,.72');
  modify('battle','const end=hinge([s*17.8,-14,2]);', 'const end=hinge([s*17.8,-14.8,2.3]);\n  disk(end,[1,0,0],[0,1,0],2.49,.65,k,12,5);');
  // Grazing illumination breaks up across real glass boundaries, never across the board.
  modify(both,'if(edge>11)m*=.68;',[
    'if(edge>11)m*=.68;',
    'const candle=(.92*hilite(angle,-27,20)+.68*hilite(angle,36,10)+.29*hilite(angle,3,35));',
    'm+=candle*(133*hilite(top,-2.81,.28)+39*hilite(top,-2.05,1.5)+49*hilite(top,5.6,.39))*worn;'
  ].join('\n        '));
  modify(both,'const spec=Math.min(228,Math.max(0,reflected*soot))*protect;',[
    'const short=hilite(v,38,50)+hilite(v,134,31)+.37*hilite(v,89,35);',
    'const flash=hilite(u,-49,25)+.69*hilite(u,31,46);',
    'const slant=u+4.9*drag+1.5*sin(v*.117);',
    'reflected+=cut*short*(hilite(slant,-77,1.19)*116+hilite(slant,81,1.24)*135);',
    'reflected+=foot*flash*(58*hilite(v,172.5,.93)+139*hilite(v,176.5+drag*.8,.85)+76*hilite(v,166,.47));',
    'reflected+=upper*hilite(v,20.8+drag*2,.84)*112*flash;',
    'reflected+=.72*window*(53*hilite(arc,82,9)+72*hilite(arc,70,2.7));',
    'const spec=Math.min(238,Math.max(0,reflected*(.10+soot)))*protect;'
  ].join('\n      '));
  // A dark contact strip, a ruby mid-plane and intermittent light on moving beads.
  modify('battle','const scale=(r.lower?.81:.98)*settings.mass*.01;','const scale=(r.lower?1.03:1.08)*settings.mass*.01;');
  modify('battle','const base=belt?.935:k===3?.885:k===4?.54:1;','const base=belt?1.09:k===3?1.09:k===4?.81:1.145;');
  modify('battle','const trail=(isRun?.61:.281)','const trail=(isRun?.71:.368)');
  modify('battle','buf[q]=red+shine*196+(k===3?87*stained:0);','buf[q]=red+shine*196+(k===3?95*stained+16:k===4?7:14);');
  modify('battle','buf[q+1]=2+9*tint+13*transmitted+2*inward+shine*(75+138*shine);','buf[q+1]=4+12*tint+16*transmitted+2*inward+shine*(103+129*shine);');
  modify('battle','const h=.78;\n  buf[a]*=h;', 'const h=.56;\n  buf[a]*=h;');
}
function engravedMuscle(muscle,beat,side){
  // Tapered ribbons, with paired dark channels widening in the trough of the beat.
  const chisel=(p,q,r,s,w,m,height=1.03)=>{
    const point=t=>{
      const v=1-t,b=v*v*v,c=3*t*v*v,d=3*t*t*v,e=t*t*t;
      const at=n=>b*p[n]+c*q[n]+d*r[n]+e*s[n];
      return muscle(at(0),at(1),height);
    };
    vein(18,point,t=>.045+w*pow(sin(PI*t),.72)*(1-.23*beat),m,5,.83);
  };
  chisel([.21,-1.37],[.32,-.85],[.4,-.6],[.77,-.18],1.13,black,1.044);
  chisel([.285,-1.06],[.31,-.73],[.43,-.62],[.58,-.42],.63,sinew,1.067);
  chisel([.4,-.65],[.51,-.77],[.56,-.83],[.62,-1.07],.57,plum,1.058);
  chisel([.305,-.84],[.3,-.63],[.31,-.47],[.43,-.26],.56,black,1.046);
  chisel([.162,.16],[.23,.24],[.27,.46],[.32,.69],.92,sinew);
  chisel([.245,.36],[.3,.53],[.31,.67],[.39,.91],.38,blood,1.079);
  chisel([.27,.68],[.375,.71],[.56,.29],[.73,.37],1.13,plum,1.051);
  chisel([.28,.77],[.36,.83],[.45,.59],[.57,.5],.59,sinew,1.056);
  if(side===1)chisel([.39,.596],[.434,.47],[.43,.27],[.56,.217],.62,black,1.044);
}
function locket(nodes,s,foe){
  // A recurved half-cage. A dark slot divides each hook into root and barb.
  const p=nodes[3],k=foe?iron:brass;
  const shift=(x,y,z)=>add(p,[s*x,y,z]);
  pipe([shift(-.2,-3,0),shift(1.1,.5,1),shift(2.2,3.6,.2),shift(-.2,8,-.9),shift(-4,10,-1.3)],
       [.49,1.81,1.06,.74,.027],k,7);
  spike(shift(1,2,0),shift(4,1.1,-1.6),shift(6,-1,-2.6),1.12,foe?horn:brass);
  spike(shift(1,1,.4),shift(-2,6,3),shift(-6.1,7.1,4.3),1.45,k);
  spike(shift(-.5,-.6,2),shift(-2,3,4.3),shift(-5,6,4.9),.66,foe?brass:gold);
  const base=nodes[5],tip=add(base,[s*(foe?3.5:3),foe?-4:-6,.2]);
  spike(base,add(base,[s*3.2,-3,1]),tip,1.09,k);
  const foot=nodes[1];
  pipe([add(foot,[s*2,-1,0]),foot,add(foot,[-s*1.8,3.87,.8]),add(foot,[-s*5.6,5.8,-1.5])],[.33,.87,.62,.02],k,5);
}
