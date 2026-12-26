// Isolated forecast interventions. The checked r1 source is compiled in memory,
// never rebuilt on disk. Standard routes outside a merged pump/hook stay native.
import assert from 'node:assert/strict';
import { readFileSync,writeSync } from 'node:fs';
import { B,source,seedAt,routes } from './r1.mjs';
import { player,run } from './bilge.mjs';
import { families } from './builds.mjs';
import { change } from './ablate.mjs';

const paired=g=>g.parts.some(p=>p.n===44)&&g.parts.some(p=>families.pump[0].includes(p.n));
export const methods=['copy','off','cap12','extra','power4','guard4','mend4','empty','power8'];
const zero={hit:0,shield:0,heal:0};
export function reward(mode,g,litres,empty){
  if(!paired(g)||litres<4)return zero;
  switch(mode) {
    case 'copy':return zero;
    case 'cap12':return {...zero,hit:Math.max(0,Math.min(12,litres)-8)*g.parts.filter(p=>p.n===44).length};
    case 'extra':return {...zero,hit:Math.min(litres-3,5)};
    case 'power4':return {...zero,hit:4};
    case 'guard4':return {...zero,shield:4};
    case 'mend4':return {...zero,heal:4};
    case 'empty':return empty?{hit:2,shield:2,heal:0}:zero;
    case 'power8':return {...zero,hit:8};
    default:assert.fail(mode);
  }
}
function compile(mode) {
  let body=source;
  const insert=(a,b)=>{
    assert.equal(body.split(a).length,2,a);
    body=body.replace(a,b);
  };
  insert('const gull=lit(107)', 'const bonus084=effect084(g,floorInt(drain),water-drain<EPS);const gull=lit(107)');
  insert('let shield=g.shield+convert','let shield=bonus084.shield+g.shield+convert');
  insert('let strike=g.hit+','let strike=bonus084.hit+g.hit+');
  insert('const mend=sum(g.parts,p=>cards[p.n].mend','const mend=bonus084.heal+sum(g.parts,p=>cards[p.n].mend');
  const alt=Function('module','location','effect084',"'use strict';\n"+body+'\nreturn BL;')(
    undefined,{search:''},(g,v,empty)=>reward(mode,g,v,empty));
  assert.equal(alt.cards.length,74);
  assert.equal(B.cards.length,78);
  alt.cards.push(...structuredClone(B.cards.slice(74)));
  assert.equal(alt.HZ,B.HZ);
  return alt;
}
function experiment(mode){
  assert(methods.includes(mode));
  const alt=mode==='off'?null:compile(mode);
  return (hero,foe,native)=>{
    if(!native.me.groups.some(paired))return native;
    if(mode==='off')return B.fight(change(hero,'pump','off'),foe);
    const altered=alt.fight(hero,foe);
    if(mode==='copy') {
      // Replaying accepted inputs checks the unmodified engine event by event
      // even though the same specification passed through the extra callback.
      const advance=altered.advance;
      const click=altered.click;
      altered.click=function(id) {
        const ok=click.call(altered,id);
        assert.equal(native.click(id),ok);
        if(altered.done)assert.deepEqual(native.events,altered.events);
        return ok;
      };
      altered.advance=function(t) {
        native.advance(t);
        advance.call(altered,t);
        if(altered.done)assert.deepEqual(native.events,altered.events);
      };
    }
    return altered;
  };
}

const say=o=>writeSync(1,JSON.stringify(o)+'\n');
function clean(q){
  return {...q,encounters:q.encounters.map(({off,...f})=>f)};
}
export function probe(file,choices=methods,plans=['base']){
  const [m,...rows]=readFileSync(file,'utf8').trim().split(/\r?\n/).map(s=>JSON.parse(s));
  const players=Object.fromEntries(choices.map(k=>[k,player(experiment(k))]));
  const plain=player();
  assert(choices.includes('copy'));
  assert.equal(rows.length,m.n*m.kits.length*routes.length);
  const selected=rows.filter(r=>r.tests.base.encounters.length);
  say({...m,choices,plans,eligible:selected.length});
  let index=0;
  for(let i=0;i<m.n;i++)for(let path=0;path<routes.length;path++)for(const kit of m.kits){
    const r=rows[index++],seed=seedAt(m.stream,i);
    assert.deepEqual([r.seed,r.path,r.kit],[seed,path,kit]);
    if(!r.tests.base.encounters.length)continue;
    for(const kind of plans){
      const {offers,...base}=run(plain,seed,path,kit,kind);
      assert.deepEqual(base,clean(r.tests[kind]));
      const tests={};
      for(const [name,play] of Object.entries(players)){
        const {offers:other,...q}=run(play,seed,path,kit,kind);
        const last=Math.min(offers.length,other.length);
        assert.deepEqual(offers.slice(0,last),other.slice(0,last));
        if(name==='copy')assert.deepEqual(q,base);
        const v=q.encounters[0],u=base.encounters[0];
        assert.deepEqual([v.id,v.hp,v.board],[u.id,u.hp,u.board]);
        tests[name]=q;
      }
      say({seed,path,kit,kind,tests});
    }
  }
}
if(import.meta.main)probe(process.argv[2]||'.tmp/t084-r1/bilge.jsonl',process.argv[3]?.split(','),process.argv[4]?.split(','));
