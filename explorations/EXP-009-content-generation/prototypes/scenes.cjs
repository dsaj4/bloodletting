'use strict';
// Compact results for the offline reading exercise. No executable game dependency on the page.
const assert=require('node:assert/strict');
const {B,player,opponent,play,plans,standard,round}=require('./trial.cjs');
function scenes(){
  const data={};
  for(const [place,pos] of Object.entries({low:[1,1],join:[3,2],out:[]}))
    for(const k of ['single','wall']) for(const [gap,times] of [[200,standard],[400,plans[40]]]){
      const h=player(1,1,[2,5],[3,3],pos), base=B.fight(h,opponent(k));
      base.advance(4);
      assert.deepEqual([1,2].map(i=>round(base.me.byId[i].v)),[4,5.2]);
      assert.equal(round(base.foe.groups[0].at),5.2);
      const key=[place,k,gap].join('-');
      data[key]={};
      for(const policy of k==='wall'?['warn','hold','warn+clear','hold+clear']:['warn','hold']){
        const {report:r,f}=play(h,1,k,policy,times);
        const start=B.fight(h,opponent(k));
        start.advance(4);
        if(policy.startsWith('warn'))assert(start.click(1));
        start.advance(5.2);
        const levels=[1,2].map(i=>round(start.me.byId[i].v));
        const steps=f.events.filter(e=>['fire','quake'].includes(e.type)).map(e=>[
          round(e.t),e.type==='quake'?'q'+e.uid:e.side?'e':'p'+e.uid,round(e.lost??e.damage),e.blocked||0]);
        assert.equal(r.target,policy.startsWith('warn')?'hammer':'cup');
        data[key][policy]={levels,steps,hp:r.hp,enemy:r.enemy,end:r.end,hammer:r.hammer};
      }
    }
  return data;
}
if(require.main===module)console.log(JSON.stringify(scenes()));
module.exports=scenes;
