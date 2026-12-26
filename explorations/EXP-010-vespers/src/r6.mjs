// VI. Inlays run in the shell's own coordinates, along each enamel profile.
// Ink shadows and narrower bone ridges have different radii AND different depths.
export default function edit({both,insert,modify}) {
  insert(both,'function forge(',inlay);
  modify(both,'  adorn(id,tube,pin,spin,x,y);','  inlay(id,profile,tube,pin);\n  adorn(id,tube,pin,spin,x,y);');
  modify(both,'if(prev)link(prev,row,f?wanted:dry,4);',[
    'if(prev)for(let i=1;i<=sides;i++){',
    '  const c=cos((i-.5)*TAU/sides);',
    '  const wet=f&&c>-.08&&j<profile.length-(id===1||id===2?2:1);',
    '  const col=wet?wanted:c<-.1?0x341c2b:dry;',
    '  quad(prev[i-1],prev[i],row[i],row[i-1],col,4);',
    '}'
  ].join('\n    '));
  modify(both,'const k=light*groove*(1.14-.37*f0)*(enemy?.93:1);',
    'const k=(.085+Math.round(light*groove*(1.13-.40*f0)*4)*.252)*(enemy?.97:1);');
  modify(both,'const scale=r>g1*2.3?1.075:1.12;',[
    'const sep=n+S*W, groove=z-depth[n-3]>2.54||z-depth[sep]>3.6;',
    'const hatch=(r<143&&cross<.67&&stroke<1.85);',
    'const scale=(r>g1*2.3?1.12:1.19)*(groove?.81:hatch?.71:1);'
  ].join('\n      '));
  modify(both,'rib(path,dark,1.53);','rib(path,dark,1.29);');
  modify(both,'[i,v,d+.88,r]),j<1||j>2?0xc19b7d:pearl,.94,5);',
    '[i,v,d+1.57,r]),j<1||j>2?0xc59570:pearl,.99,6);');
  modify(both,'rib([[i-.96,v+.5,d+2,.22],[i,v,d+2.63,.38],[i+1.23,v-.1,d+1.81,.1]],0x673536);',[
    'pin(i,v,d+2.18,1.32,j===0||j===3?0xae8268:0xe4b479);',
    'rib([[i-1.26,v+.21,d+2.92,.27],[i,v+.42,d+3.38,.35],[i+1.2,v+.35,d+2.69,.13]],0x462035);'
  ].join('\n        '));
  modify(both,'[-6,7,5,.3],[-9,2,7,1.5],[-8,-3.68,7,1.42],[-5,-5.54,7,.17]',
    '[-7,6.7,5,.16],[-10.7,1.36,6,1.37],[-9.7,-3.68,6,1.15],[-10.5,-7.54,5,.07]');
  modify(both,'[-2,7.68,7,.26],[-4.82,1.58,9.43,1.91],[-3.31,-3.15,9.72,1.57],[.76,-5.35,8.86,.18]',
    '[-2.8,7.68,7,.12],[-5.42,1.98,9.43,1.85],[-3.8,-3.15,9.72,1.64],[1.27,-5.35,8.86,.21]');
  modify(both,'[2.11,6,9,.24],[.78,1.4,10.19,1.79],[3.17,-1.71,10.4,1.53],[6.6,-1.41,9.68,.07]',
    '[2.63,7,8.6,.12],[.98,2.15,10.19,1.74],[3.45,-1.4,10.4,1.53],[6.6,-.81,9.68,.12]');
  modify(both,'rib([[4.64,16.45,7,.2]', 'rib([[4.64,16.45,7,.31]');
  modify(both,'[-12.36,y-7.16,4.22,.04]','[-13.42,y-8.02,4.22,.04]');
  modify(both,'[-12.5,y-7,5,.09]','[-13.49,y-7.86,5,.09]');
  modify(both,'0xc38036);', '0xf0ab43);');
  modify(both,'0x4f837e);pin(3,-2.7,8.66,.63,0xc0f6df);','0x5caaa8);pin(3,-2.7,8.83,.85,0xeefee3);');
  modify(both,'[s*6.4,-6.35,9.08,1.91],[s*5.51,-3.81,10.58,1.74],[s*4.39,-.95,10.41,1.14]',
    '[s*6.4,-6.35,9.74,1.83],[s*5.51,-3.81,11.03,1.65],[s*4.39,-.95,10.74,1.17]');
  modify(both,'const h=s>0?3.62:1.34;', 'const h=s>0?4.65:.72;');
  modify(both,'s*2.7,h-.31,9.32','s*2.7,h-.31,10.17');
  modify(both,'const u=j*4.91,h=4.13-1.96*abs(j),d=9.62-j*j*.53;',
    'const u=j*5.14,h=4.31-2.11*abs(j),d=9.62-j*j*.53;');
  modify(both,'const w=j===0?1.13:abs(j)===1?.89:.76;', 'const w=j===0?1.06:abs(j)===1?.82:.75;');
  modify(both,'0xd89545','0xf0b957');
  modify(both,'0xa15b24','0xc4712a');
  modify(both,'0xffcf69','0xffde84');
  modify(both,'j<=2||j>=8?0x77908d:j<5?0xf2edbf:0xc3d5b6','j<=2||j>=8?0x778c80:j<5?0xf8dab1:0xc3bc98');
  // Eliminate false glints that read as repeated cup handles or arrows.
  modify(both,'#514039', '#322733');
  modify(both,'#493A35', '#372F34');
  modify(both,'0x955d31,3);','0x674533,3);');
  modify(both,'0x765034,3);','0x55322a,3);');

  // A hard rank of white catches opposite the absorbed, dark mid-wall.
  modify(both,'const spec=Math.min(238,Math.max(0,reflected*(.10+soot)))*protect;',[
    'const notch=.58+.36*hilite(v,70,26)+.23*hilite(v,125,16)+.17*fleck;',
    'reflected+=124*short*notch*hilite(bevel,-.493,.03)*cut;',
    'reflected+=foot*(23*hilite(v,171,4)+75*hilite(v,176.13+.48*drag,.35))*(.3+flash);',
    'const spec=Math.min(238,Math.max(0,reflected*(.10+soot)))*protect;'
  ].join('\n      '));
  modify('battle','const lum=.84+.14*hot+.095*shine;',[
    'const ridge=hilite(x,1.24+.08*y,3.7);',
    'const lum=.87+.135*hot+.125*shine+.071*ridge;',
  ].join('\n  '));
  modify('battle','buf[p]=r*lum+stripe*94+42*shine;', 'buf[p]=r*lum+stripe*119+46*shine;');
  modify('battle','buf[p+1]=a*lum+stripe*37+8*shine;', 'buf[p+1]=a*lum+stripe*50+13*shine;');
}
function inlay(id,profile,tube,pin){
  const on=([x,y,r],lift=0)=>{
    const j=Math.max(1,profile.findLastIndex(p=>y>=p[0])+1);
    const a=profile[j-1],b=profile[j]||a;
    const t=clamp((y-a[0])/(b[0]-a[0]||1));
    const k=i=>(a[i]||0)*(1-t)+(b[i]||0)*t;
    const u=clamp(abs(x-k(3))/k(1));
    const z=Math.sqrt(1-u*u)*k(2);
    return [x,y,z+lift,r];
  };
  const draw=(line,c,lift=.17,width=1)=>{
    tube(line.map(([x,y,r])=>on([x,y,r*width],lift)),1,c,4);
  };
  const leaf=(pts,c)=>{
    draw(pts,0x110914,.27,1.64);
    draw(pts.map(([x,y,r])=>[x+.28,y-.19,r]),c,1.25);
  };
  const gold=0xe4994b,ivory=0xffde96,ash=0x523c4a,dark=0x150918;
  const [y,w,z,x=0]=profile[0];
  // A ragged break in the rubbed gold lip recurs on each corresponding spout.
  for(const [a,b] of [[-.83,-.5],[.28,.73]]){
    const n=8;
    tube(Array.from({length:n+1},(_,i)=>{
      const k=a+(b-a)*i/n;
      return [x+w*k,y-.11,z*Math.sqrt(1-k*k)+.63,.21+.32*sin(i*PI/n)];
    }),.52,a<0?0xb37a42:0xffecac,5);
  }
  if(id===0){
    draw([[-7,-3,.01],[-4,-.4,.72],[-1,.17,.6],[1,-1,.1]],0x906481);
    draw([[-5,2,.29],[-3,3.3,.94],[.41,3,.12]],0x533551);
    leaf([[-9,-3.6,.11],[-7,1.8,.61],[-3,3.91,.49],[-.51,4.87,.01]],0xad6943);
  }else if(id===1){
    draw([[-6.6,-5,.09],[-8,-3.9,1],[-8.74,-2.6,.33]],0x916579);
    draw([[3.82,-5.1,.13],[5.4,-4.47,.86],[6.61,-2.65,.58]],0xff9452);
    for(let j=-1;j<=1;j++){
      leaf([[4.17*j-1.5,-2,.12],[4.17*j,-.67,.88],[4.17*j+1.6,-2.15,.07]],0xb57c3b);
    }
  }else if(id===2){
    for(const s of [-1,1]){
      leaf([[s*7.3,-2.61,.07],[s*6.2,1.14,.64],[s*1.1,4.66,.09]],s>0?0xf2945a:0x902b42);
    }
    draw([[-4,-4.1,.21],[-.4,-2.1,.76],[3.9,-4.24,.16]],dark);
  }else if(id===3){
    // A broken diagonal ridge with two rising flukes, pulled around the belly.
    draw([[-7.5,-12,.1],[-2.6,-9.6,1.54],[1,-9.43,1.21],[5.52,-10.54,.31]],0x1e0b1e,.54);
    leaf([[-6.8,-11.9,.14],[-4,-11.8,.8],[1.92,-10.74,.46],[5.89,-12.31,.11]],gold);
    draw([[1.9,-9,.22],[5,-7.74,.95],[7.67,-4.1,.02]],0xd16847);
    draw([[-5.1,-6.43,.33],[-.21,-6.49,1.5],[4.62,-7.06,.42]],dark,.35);
    leaf([[-6.4,-1.73,.12],[-1.9,-1.1,1.33],[3.44,-4.2,1.21],[5.11,-7.81,.02]],0x8b1f32);
    draw([[1.06,-1.12,.15],[3.86,-2.57,.79],[5.51,-5.3,.1]],0xf46640,1.56);
    draw([[-6.11,1.46,.12],[-2.14,2.41,1.56],[2.72,1.7,1.37],[6,-2.82,.13]],dark,.62);
    draw([[6.8,-3.3,.08],[8.43,-1.08,.58],[9.76,1.67,.16]],ivory,.41);
    draw([[8.56,.3,.48],[6.49,3.2,1.3],[3.91,9.08,.02]],0xe4894e,.63);
    draw([[-5,8.4,.34],[-2.22,8.1,1.26],[4.1,6.44,.05]],0x6c132b,1.13);
    leaf([[-6.3,16,.1],[-1.4,14.8,.91],[.62,13.66,1.07],[4.56,9.08,.07]],0x9f2736);
    draw([[2.61,9.51,.19],[5.76,11,.92],[4.16,15,.08]],0xfb9858,.8);
    draw([[-4,17,.3],[.46,17.75,.62],[3.6,17.21,.08]],gold);
  }else if(id===4){
    leaf([[5,-5.4,.1],[8.23,-4.36,.69],[9,-.2,.24]],0xbc8054);
    draw([[3.95,-4.4,.36],[6,-3.11,.63],[7,-2.31,.01]],0xf3b877);
    draw([[-1,6,.1],[2.46,4.6,1.52],[4,.72,.08]],dark);
  }else if(id===5){
    for(const s of [-1,1]){
      leaf([[s*8.7,-6,.31],[s*7.4,-3.95,.87],[s*7.34,2.74,.51],[s*4.4,6.15,.14]],s===1?ivory:0xa37b63);
      draw([[s*8.97,-1.19,.11],[s*8.27,3,.67],[s*6.63,4.77,.02]],0xc2d5b9);
    }
  }else {
    for(const s of [-1,1]){
      leaf([[s*19,-6,.14],[s*14,-5.12,1.1],[s*9,-5.66,.74],[s*5,-6,.12]],gold);
      draw([[s*17,4,.03],[s*14.5,1.61,1.08],[s*14.51,-2.5,.12]],0xff9557);
      draw([[s*2.44,.18,.21],[s*6.33,-2,.64],[s*8.77,-1.8,.09]],0xc33d32);
      draw([[s*3.11,6.49,.12],[s*7,7.71,.65],[s*10,6.38,.04]],gold);
    }
  }
}
