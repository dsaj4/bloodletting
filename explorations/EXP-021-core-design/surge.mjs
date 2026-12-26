// Test the pump in a role that a plain attack cannot imitate. Fixed entry and
// visible attacker. A pulse changes flood per cast only, never attack or timing.
import assert from 'node:assert/strict';
import { readFileSync,writeSync } from 'node:fs';
import { B,operate,fmt } from './r1.mjs';
import { finishLower } from './sluice.mjs';
import { run,player,stats } from './bilge.mjs';
import { change } from './ablate.mjs';

const levels=[0,4,8,16];
const say=o=>writeSync(1,JSON.stringify(o)+'\n');
const pack=s=>s.items.map(({x,y,r,...p})=>p);
const compare=g=>g.groups.map(v=>[v.id,v.hit,v.shield,v.cap,v.delay,v.grid]);
function inject(foe,amount) {
  const enemy=structuredClone(foe);
  const blade=enemy.items.find(p=>p.n===1);
  assert(blade);
  const old=B.preview(enemy);
  blade.flood=(blade.flood||0)+amount;
  const now=B.preview(enemy);
  assert.deepEqual(compare(old),compare(now));
  const pick=s=>s.groups.find(g=>g.parts.some(p=>p.uid===blade.uid));
  assert.equal(pick(now).flood,pick(old).flood+amount);
  return {enemy,uid:pick(now).id};
}
function arm(play,seed,path,kit,layout){
  let point;
  const q=run(play,seed,path,kit,layout,false,(s,foe,cfg)=>{point={s,foe,cfg}});
  return {...point,baseline:q.encounters[0]};
}
function fight(a,enemy,uid,off=false,lag=450){
  const spec=off?change(a.s,'pump','off'):a.s;
  const cfg={...a.cfg,lag,gap:lag>=600?500:250};
  const g=operate(B.fight(spec,enemy),cfg,cfg.method==='supply'?finishLower():null);
  const d=stats(g);
  const pulse=g.events.filter(e=>e.type==='fire'&&e.side===1&&e.uid===uid);
  return {w:g.win,h:fmt(g.me.hp),e:fmt(g.foe.hp),t:fmt(g.t),
    casts:pulse.length,spill:d.spill,flood:d.flood,drain:d.drain,extra:d.extra};
}
const opposite=(z,b)=>z.pump.w&&!z.plain.w&&!z.off.w&&!b.pump.w&&b.plain.w;
export function one(play,seed,path,kit,slow=true){
  const pump=arm(play,seed,path,kit,'base'),plain=arm(play,seed,path,kit,'plain');
  assert.equal(pump.baseline.id,plain.baseline.id);
  assert(pump.baseline.ready);
  assert.deepEqual(pack(pump.s),pack(plain.s));
  assert.equal(pump.s.hp,plain.s.hp);
  assert.deepEqual(pump.foe,plain.foe);
  const results={};
  for(const amount of levels){
    const {enemy,uid}=inject(pump.foe,amount);
    const battle=lag=>({pump:fight(pump,enemy,uid,false,lag),plain:fight(plain,enemy,uid,false,lag),
      off:fight(pump,enemy,uid,true,lag)});
    const at=results[amount]=battle(450);
    if(!amount){
      for(const [k,a] of [['pump',pump],['plain',plain]])for(const col of ['w','h','e','spill'])
        assert.equal(at[k][col],a.baseline[col]);
    } else if(slow&&opposite(at,results[0])) {
      const base=inject(pump.foe,0);
      at.check=[100,750].map(lag=>opposite(battle(lag),{pump:fight(pump,base.enemy,base.uid,false,lag),
        plain:fight(plain,base.enemy,base.uid,false,lag)}));
    }
  }
  return {seed,path,kit,id:pump.baseline.id,hp:pump.s.hp,max:pump.s.max,
    pump:pump.baseline.board,plain:plain.baseline.board,results};
}
if(import.meta.main){
  const [m,...rows]=readFileSync(process.argv[2]||'.tmp/t084-r1/bilge-confirm.jsonl','utf8').trim().split(/\r?\n/).map(x=>JSON.parse(x));
  const play=player();
  const owned=rows.filter(r=>r.tests.base.encounters.length);
  const q=owned.filter(r=>r.tests.base.encounters[0].ready);
  say({...m,levels,owned:owned.length,eligible:q.length});
  for(const r of q)say(one(play,r.seed,r.path,r.kit));
}
