'use strict';
if(typeof module!=='undefined')require('../../../prototypes/first-playable/src/engine.js');
const TimingPlay=(B=>{
  // G = starter shield, B = starter blade, H = the original hammer.
  // No shop, rewards or upgrades are needed.
  const kits={
    pair:{1:[3,1],3:[4,1],2:[6,1]},
    guard:{1:[1,1],3:[4,1],2:[6,1]},
    all:{1:[3,1],3:[4,1],2:[5,1]},
    arm:{2:[3,1],3:[5,1],1:[7,1]},
    blade:{2:[3,1],1:[5,1],3:[7,1]},
    lone:{2:[3,1],1:[5,1]},
    hshield:{2:[3,1],3:[5,1]},
    bare:{2:[3,1],1:[1,1],3:[6,1]}
  };
  const H=B.HZ,round=t=>+t.toFixed(3);
  const order=(wait,prefer='hit')=>(f,g,used,available)=>{
    if(!used){
      const row=f.me.row,pool=f.me.pool;
      const canFill=pool+(B.wetCharge(g)?0:g.cap)>=row-1e-8;
      if(wait==='line'&&!canFill)return false;
      if(wait==='read'&&+pool.toFixed(1)+g.cap<=row&&!B.wetCharge(g))return false;
      // Only the incoming hit that the player has already taken matters.
      if(wait==='seen'&&!canFill&&!f.events.some(e=>e.side&&e.type==='fire'&&e.damage>0))return false;
      if(typeof wait==='number'&&f.t<wait)return false;
    }
    return prefer==='shield'?available.find(k=>k.shield)||g:g;
  };
  function specAt(spec,where){
    const s=structuredClone(spec);
    for(const p of s.items)[p.x,p.y,p.r=0]=where[p.uid]||[0,0];
    return s;
  }
  function replay(b,kit,wait,prefer='hit',stop=60){
    const f=B.fight(specAt(b.spec,kits[kit]),B.enemy(b.type)),choose=order(wait,prefer);
    for(const k of b.ticks){
      if(k/H>stop)break;
      f.advance(k/H);if(f.done)break;
      const avail=f.me.groups.filter(B.full).sort((a,b)=>b.hit-a.hit||a.id-b.id);
      if(!avail.length)continue;
      const g=choose(f,avail[0],!!f.inputs.length,avail);
      if(g)f.click(g.id);
      if(f.done)break;
    }
    if(!f.done)f.advance(stop);
    return f;
  }
  const data=b=>({type:b.type,spec:b.spec,ticks:b.ticks});
  function digest(f){
    const cast=f.events.filter(e=>e.type==='fire'),own=cast.filter(e=>!e.side),foe=cast.filter(e=>e.side);
    return {win:f.win,time:round(f.t),left:round(f.me.hp),blocked:round(foe.reduce((s,e)=>s+e.blocked,0)),
      damage:round(foe.reduce((s,e)=>s+e.damage,0)),taps:own.map(e=>[round(e.t),e.uid])};
  }
  return {kits,order,specAt,replay,digest,data};
})(typeof module==='undefined'?BL:require('../../../prototypes/first-playable/src/cards.js'));
if(typeof module!=='undefined')module.exports=TimingPlay;
