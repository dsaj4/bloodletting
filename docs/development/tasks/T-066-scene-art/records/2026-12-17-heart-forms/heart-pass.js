// One pose drives both the small live desk and the larger turntable. The
// phase is cosmetic. Pulse windows come straight from the encounter clock.
const anatomy={fork:13.3,mouth:58.5},cuts=new Map();
function posture(s,t,damage=10){
  const side=s.side?-1:1,n=s.heart;
  const tick=t%6,phase=t*(n===1?1.29:n===2?2/3:1.04)+(side<0?.17:0);
  const cycle=Math.floor(phase%1*36)/36,round=(v,k=16)=>Math.round(v*k)/k;
  const impact=round(hilite(damage,.285,.242)+.30*hilite(damage,.55,.13),8);
  const recoil=round(-1.35*hilite(damage,.23,.16)+.72*hilite(damage,.44,.12)-.26*hilite(damage,.63,.105),7);
  const low=round(1-soft(s.hp/s.max,.03,.38),5);
  const tide=n===2&&tick>=4?Math.floor((tick-4)*30+1e-7):-1;
  const glass=n===1&&bridge.glass;
  const beat=(d,at,w)=>hilite((cycle+1-d)%1,at,w);
  const ordinary=n===0?round(beat(0,.225,.176)+.38*beat(0,.472,.105)):0;
  const first=n===1?round(beat(0,.16,.142)+.26*beat(0,.425,.123)):0;
  const second=n===1?round(beat(.19,.16,.142)+.29*beat(.19,.425,.123)):0;
  const slowBeat=n===2?round(.74*beat(0,.28,.256)+.14*beat(0,.57,.15)):0;
  // Equal contractions share a cast. Only blown glass has bubbles that
  // continue to rise while the muscle is relaxed.
  const key=[n,side,ordinary,first,second,slowBeat,low,tide,glass?cycle:-1,impact,recoil].join(':');
  return {n,side,cycle,tide,ordinary,first,second,slowBeat,glass,low,impact,recoil,key};
}
function pressing(pose,angle,large){
  const key=pose.key+'/'+angle+'/'+large;
  if(cuts.has(key))return cuts.get(key);
  const img=large?plate(294,232):plate(176,148),old=g;
  g=img.getContext('2d');
  const density=large?3.5:2;
  g.setTransform(density,0,0,density,img.width/2,0);
  reliquary.specimen(pose,angle,density,anatomy);
  g=old;
  if(cuts.size>=248)cuts.delete(cuts.keys().next().value);
  cuts.set(key,img);
  return img
}
function newHeart(s,t,damage,x){
  const pose=posture(s,t,damage);
  // Preserve clearances to both the floating ward and the upper bottle hoop.
  const heat=pose.tide>0?Math.min(1,pose.tide/15)*(1-soft(pose.tide,23,59)):0;
  nimbus(x,33,39,36,heat?'#de5522':'#ad1923',.079+heat*.18+.045*hilite(pose.cycle,.19,.16));
  g.drawImage(pressing(pose,0,false),x-44,0,88,74)
}
function portrait(s,t,damage,angle){
  return pressing(posture(s,t,damage),Math.round(angle*72)/72,true)
}
function upperRack(sides,anim,t){
  liveSides=sides;liveAnim=anim;now=t;
  const s=sides[0],b=rack(s);
  // No items above row three in the inspection loadout. Skip the concealed
  // section. Use the same image, depth occlusion, effects and ink as at play.
  setup(inkG);g.imageSmoothingEnabled=true;
  g.drawImage(setplate,0,0,WIDTH,HEIGHT);
  at(b.x,72,b.stretch,1,()=>g.drawImage(bellJar(0),-TX,-TY,W/S,H/S));
  lipOnly=true;
  try{channels(s,b,false,t)}finally{lipOnly=false}
  topLayer(false);
  core(s,t);
  return impression(true)
}
let lipOnly=false;
// Use idle slices to cover the first breath and the first heavy beat. Do
// not delay first paint or calculate hidden combat outcomes.
function temper(){
  if(typeof requestIdleCallback!=='function')return;
  const poses=new Map();
  for(let i=0;i<=270;i++){
    const t=i/30;
    for(const n of [0,1,2]){
      const pose=posture({heart:n,hp:1,max:1,side:0},t);
      if(n===2&&t>=6)continue;
      poses.set(pose.key,pose)
    }
  }
  const queue=Array.from(poses.values()).flatMap(p=>[[p,false],[p,true]]);
  const next=deadline=>{
    if(bridge.inspecting&&!bridge.active){
      while(queue.length&&deadline.timeRemaining()>11){
        const [p,big]=queue.shift();
        pressing(p,0,big)
      }
      if(queue.length)requestIdleCallback(next)
    }
  };
  requestIdleCallback(next)
}
