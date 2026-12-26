// In the paired siphon and hook, isolate transfer, charge volume, and access to
// the 16 L sequencing policy. Original positions, offers and amount drained remain fixed
// as input parameters. Realised drain is an outcome and may change with timing.
import assert from 'node:assert/strict';
import { readFileSync,writeSync } from 'node:fs';
import { B,seedAt,routes,source,operate,fmt } from './r1.mjs';
import { player,run } from './bilge.mjs';
import { traits } from './sluice.mjs';

const versions={usual:[7,false,false],dry:[7,true,false],four:[4,false,false],six:[6,false,false],
  eight:[8,false,false],eightPreset:[8,false,true],eightDry:[8,true,false]};
assert.equal(source.split('N(42)').length,2);
assert(source.includes('Math.min(drain,N(42)*12)'));
function changed([volume,silent,adapt]) {
  const play=player((_,foe,g)=>{
    if(silent)for(const f of g.me.groups){
      if(!f.parts.some(p=>p.n===45)||!f.parts.some(p=>p.n===44))continue;
      // In this r1 forecast the count of tide 42 controls only the siphon transfer.
      assert.equal(f.many[42],f.parts.filter(p=>p.n===45).length);
      f.many[42]=0;
    }
    return g;
  });
  return (r,cfg)=>{
    const pair=B.preview(r.hero).groups.find(f=>f.parts.some(p=>p.n===45)&&f.parts.some(p=>p.n===44));
    if(!pair)return play(r,cfg);
    const siphons=pair.parts.filter(p=>p.n===45).map(p=>r.item(p.uid));
    assert(siphons.length&&siphons.every(p=>p.cap===undefined&&B.cards[p.n].cap===7));
    for(const p of siphons)p.cap=volume-7;
    try{
      const after=B.preview(r.hero).groups.find(f=>f.id===pair.id);
      assert.equal(after.cap,pair.cap+siphons.length*(volume-7));
      assert.deepEqual([after.hit,after.shield,after.drain,after.grid],[pair.hit,pair.shield,pair.drain,pair.grid]);
      let mode=cfg;
      if(adapt&&r.node.id==='6B')mode={...cfg,method:traits(B.preview(r.hero))?.cap===16?'supply':'tap'};
      return play(r,mode);
    } finally{
      for(const p of siphons)delete p.cap;
    }
  };
}

const clean=q=>({...q,encounters:q.encounters.map(({off,...f})=>f)});
const out=q=>writeSync(1,JSON.stringify(q)+'\n');
function example(){
  for(const [seed,path] of [[3286461107,13],[871047086,15]]){
    let entry;
    run(player(),seed,path,'bell','base',false,(...a)=>{entry=a});
    const [spec,enemy,cfg]=entry;
    assert.equal(enemy.type,'boss');
    for(const dry of [false,true]){
      const g=B.fight(spec,enemy);
      if(dry)g.me.groups.find(gr=>gr.many[42]).many[42]=0;
      operate(g,cfg);
      assert.equal(g.win,dry);
      const events=g.events.filter(e=>e.type==='fire'&&(e.side===1||e.drain>0))
        .map(e=>[fmt(e.t),e.side,e.uid,fmt(e.hit),fmt(e.damage),fmt(e.flood),fmt(e.drain),fmt(e.pool)]);
      out({seed,path,dry,h:fmt(g.me.hp),e:fmt(g.foe.hp),t:fmt(g.t),events});
    }
  }
}
if(import.meta.main&&process.argv[2]==='show')example();
else if(import.meta.main){
  const [meta,...rows]=readFileSync(process.argv[2]||'.tmp/t084-r1/bilge-confirm.jsonl','utf8').trim().split(/\r?\n/).map(s=>JSON.parse(s));
  const players=Object.fromEntries(Object.entries(versions).map(([k,v])=>[k,changed(v)]));
  const native=player();
  const subset=rows.filter(r=>r.tests.base.encounters[0]?.ready&&r.tests.base.encounters[0].board.some(p=>p[0]===45));
  assert.equal(rows.length,meta.n*routes.length*2);
  assert(rows.every((r,i)=>r.seed===seedAt(meta.stream,Math.floor(i/70))&&r.path===Math.floor(i/2)%35&&r.kit===meta.kits[i%2]));
  out({...meta,versions,eligible:subset.length});
  for(const r of subset){
    const {seed,path,kit}=r,tests={};
    let common;
    for(const [key,play] of Object.entries(players)){
      const {offers,...q}=run(play,seed,path,kit,'base');
      if(key==='usual'){
        assert.deepEqual(q,clean(r.tests.base));
        common=offers;
      }
      const last=Math.min(offers.length,common.length);
      assert.deepEqual(offers.slice(0,last),common.slice(0,last));
      const v=q.encounters[0],u=r.tests.base.encounters[0];
      assert.deepEqual([v.id,v.hp,v.board],[u.id,u.hp,u.board]);
      tests[key]=q;
    }
    const reserve={};
    for(const mode of ['reserve','reserveBoss']){
      const {offers,...q}=run(native,seed,path,kit,mode);
      const last=Math.min(offers.length,common.length);
      assert.deepEqual(offers.slice(0,last),common.slice(0,last));
      assert.equal(q.encounters[0].hp,tests.usual.encounters[0].hp);
      reserve[mode]=q;
    }
    out({seed,path,kit,tests,reserve});
  }
}
