'use strict';
// Shared by the isolated exercise and the Node reproduction. Reads only the current combat.
((B)=>{
  function tap(f,policy){
    const warned=f.foe.groups.filter(g=>g.at).sort((a,b)=>a.at-b.at)[0];
    const canBreak=warned&&(!policy.includes('wait')||f.t>=warned.at-.5-1e-8);
    const ready=f.me.groups.filter(g=>B.full(g)&&
      !(policy.includes('feed')&&g===f.me.byId[1]&&!f.me.byId[2].stat.used)&&
      !(policy.includes('clear')&&g.hit&&!g.pierce&&f.foe.shield>0)&&
      !(policy.includes('cue')&&g.quake&&!canBreak));
    ready.sort((a,b)=>(policy.includes('cue')&&canBreak?b.quake-a.quake:0)||b.hit-a.hit||a.id-b.id);
    if(ready.length)f.click(ready[0].id);
  }
  function result(f){
    const foe=f.events.filter(e=>e.side&&e.type==='fire'),hits=foe.filter(e=>e.uid===f.foe.byId[2].id);
    return {win:f.win,left:+f.me.hp.toFixed(3),time:+f.t.toFixed(3),taps:f.inputs.length,
      shots:hits.length,first:hits.length?+hits[0].t.toFixed(3):null,attacks:foe.length,
      breaks:f.events.filter(e=>e.side&&e.type==='quake'&&e.cancel).length,
      blocked:+f.me.ledger.absorbed.toFixed(3)};
  }
  function match(hero,enemy,times,policy){
    const f=B.fight(hero,enemy);
    for(const t of times){
      f.advance(t);if(f.done)break;
      tap(f,policy);if(f.done)break;
    }
    if(!f.done)throw Error('schedule ended');
    return f;
  }
  B.practice={tap,result,match};
  if(typeof module!=='undefined')module.exports=B.practice;
})(typeof module==='undefined'?BL:require('../../../prototypes/first-playable/src/cards.js'));
