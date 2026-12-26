// Challenge only the presumed exceptions after the first grid search. Move exactly
// one deployed piece anywhere it fits, with optional rotation, keeping the rest in play.
import assert from 'node:assert/strict';
import { readFileSync,writeSync } from 'node:fs';
import { B,makeRunner,operate,fmt,position } from './r1.mjs';
import { repeat,finishLower,cast } from './sluice.mjs';
import { control } from './pairs.mjs';
import { gather } from './deck.mjs';

function* moves(s) {
  const r=new B.Run(1);
  r.hero=structuredClone(s);
  const box=B.bottles[s.bottle];
  assert(r.arrange());
  for(const p of s.items.filter(p=>p.x)) {
    let next=p;
    do {
      for(let y=1;y<=box.h;y++)for(let x=1;x<=box.w;x++){
        if (x===p.x&&y===p.y&&next.r===p.r)continue;
        const placed={...next,x,y};
        if(!B.fits(placed,r.hero.items,box)) continue;
        assert(r.move(placed));
        yield {spec:r.hero,uid:p.uid,x,y,r:next.r};
        r.undo();
      }
      next=B.turn(next);
    } while(next.r!==p.r);
  }
  assert.deepEqual(position(r.hero),position(s));
  assert(r.confirm());
}

const test=(s,enemy,policy=repeat,signal=null)=>operate(B.fight(s,enemy),policy,signal);
const score=g=>[+g.win,fmt(g.me.hp),fmt(g.foe.hp),g.manual.length];
function replay(s,enemy,g) {
  const again=B.fight(s,enemy);
  for(const action of g.inputs){
    again.advance(action.t);
    assert(again.click(action.uid));
  }
  again.advance(120);
  assert.deepEqual(again.events,g.events);
}
function examine(play,r){
  const {seed,path,tag,entry}=r;
  const {spec:s,enemy}=gather(play,seed,path,tag);
  const regular=test(s,enemy);
  const delay=test(s,enemy,repeat,finishLower());
  assert.deepEqual(score(regular),r.base);
  assert.deepEqual(score(delay),r.preset);
  const noRepeat=[100,300,450,600,750].map(lag=>{
    const cfg={...control,lag,gap:lag>=600?500:250};
    return [lag,...score(test(s,enemy,cfg)),...score(test(s,enemy,cfg,finishLower()))];
  });
  const usable=[];
  for(const move of moves(s)) {
    const {uid,x,y,r:rotation}=move;
    const g=test(move.spec,enemy);
    const p=s.items.find(a=>a.uid===uid);
    const changed=p.r!==rotation;
    const plain=test(move.spec,enemy,control);
    if(g.win||plain.win) {
      replay(move.spec,enemy,g);
      replay(move.spec,enemy,plain);
    }
    usable.push([uid,x,y,rotation,+changed,...score(g),...score(plain)]);
  }
  return {seed,path,tag,entry,original:position(s),regular:cast(regular),delay:cast(delay),noRepeat,usable};
}
if(import.meta.main) {
  const rows=readFileSync(process.argv[2]||'.tmp/t084-r1/deck.jsonl','utf8').trim().split(/\r?\n/).slice(1).map(s=>JSON.parse(s));
  const subset=rows.filter(r=>r.preset[0]&&!r.tries.some(a=>a[2]));
  const unique=new Map(subset.map(r=>[r.entry,r]));
  const play=makeRunner(10000);
  for (const r of unique.values())writeSync(1,JSON.stringify(examine(play,r))+'\n');
}
