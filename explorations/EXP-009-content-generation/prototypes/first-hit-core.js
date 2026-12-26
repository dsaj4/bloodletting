'use strict';
// Local experiment only. The game is authoritative for firing, submersion,
// damage and priority at equal times. Only the presentation uses a projection.
if(typeof module!=='undefined')require('../../../prototypes/first-playable/src/engine.js');
const HitStudy=(B=>{
  const H=B.HZ,claw=1365,hz=t=>Math.round(t*H);
  const snap=x=>Math.round(x*1000)/1000;
  function setup(row,joined=false){
    if(row!==14&&row!==15)throw Error('未知行容量');
    const base=B.loadout(0,1,joined?[[1,0,0],[5,1,1],[2,0,0],[5,3,1]]:
      [[1,4,1],[5,2,1],[2,0,0],[5,6,1]],6);
    return {...base,extra:row-14};
  }
  const open=(row,joined=false)=>B.fight(setup(row,joined),B.enemy('boss'));
  function projection(s){
    const g=s.byId[1];
    if(!g?.parts||!B.full(g)||B.wetCharge(g)||g.stat.used)return null;
    // This particular dry furnace has no drain / pump or overflow.
    return Math.min(s.maxV,s.pool+g.cap);
  }
  function drawLine(art,f){
    const v=projection(f.me);
    if(v==null||frames(f).length)return false;
    const l=art.layout(f.me),c=art.ctx,y=l.bottom-l.tile*v/f.me.row;
    c.save();c.setLineDash([10,6]);c.beginPath();
    c.moveTo(l.left-36,y);c.lineTo(l.left+l.w+18,y);
    c.strokeStyle='#12232b';c.lineWidth=4;c.stroke();
    c.strokeStyle='#98e5ff';c.lineWidth=2;c.stroke();c.restore();
    return true;
  }
  const frames=f=>f.events.filter(e=>e.type==='fire'&&!e.side);
  function outcome(f){
    const events=f.events,shots=frames(f),one=shots[0],k=one?hz(one.t):null;
    const sub=uid=>events.find(e=>e.type==='sub'&&e.uid===uid&&!e.side&&e.on);
    const sub1=sub(1),sub4=sub(4);
    const paired=!!one&&!one.wet&&one.uid===1&&sub1?.t===one.t&&sub4?.t===one.t;
    const ready=uid=>events.find(e=>!e.side&&e.type==='ready'&&e.uid===uid&&e.t>one?.t);
    const a=ready(1),b=ready(4);
    const both=a&&b?Math.max(hz(a.t),hz(b.t)):null;
    const claws=events.filter(e=>e.type==='fire'&&e.side&&[4,6].includes(e.uid));
    const good=f.win&&!claws.length;
    const reason=!one?'none':one.wet||one.uid!==1?'other':!paired?'short':
      good?'clear':k+3*H>=claw?'late':'follow';
    return {win:f.win,end:snap(f.t),left:snap(f.me.hp),first:k,
      pool:one?snap(one.pool):null,shots:shots.map(e=>[hz(e.t),e.uid]),paired,both,
      clawHits:claws.length,good,reason};
  }
  // Each recorded tick is already quantized as in the 120 Hz game.
  function replay(row,presses,joined=false){
    const f=open(row,joined);
    let last=0;
    for(const p of presses){
      if(!Number.isInteger(p.tick)||p.tick<last||p.tick>H*60)throw Error('无效战斗时点');
      last=p.tick;f.advance(p.tick/H);
      if(f.done)throw Error('战后输入');
      if(p.uid!=null&&![1,2,4].includes(p.uid))throw Error('点选位置有误');
      const ok=p.uid!=null&&f.click(p.uid);
      if(ok!==p.ok)throw Error('点击反馈与引擎不符');
    }
    f.advance(60);
    if(!f.done)throw Error('战斗未结束');
    return outcome(f);
  }
  // Clock is an array of opportunities, not user input.
  function pilot(f,ticks,start=0){
    for(const k of ticks){
      if(k<start)continue;
      f.advance(k/H);if(f.done)break;
      const g=f.me.groups.filter(B.full).sort((a,b)=>b.hit-a.hit||a.id-b.id)[0];
      if(g)f.click(g.id);
      if(f.done)break;
    }
    if(!f.done)f.advance(60);
    return outcome(f);
  }
  const probes=[[14,870],[15,870],[14,810],[15,930]];
  function test(id){
    const [row,k]=probes[id],f=open(row);
    f.advance(k/H);const level=projection(f.me);
    if(!f.click(1))throw Error('试题未就绪');
    return {row,k,level,answer:f.me.byId[4].sub?'yes':'no'};
  }
  return {setup,open,projection,drawLine,hz,H,claw,snap,frames,outcome,replay,pilot,test,probes};
})(typeof module==='undefined'?BL:require('../../../prototypes/first-playable/src/cards.js'));
if(typeof module!=='undefined')module.exports=HitStudy;
