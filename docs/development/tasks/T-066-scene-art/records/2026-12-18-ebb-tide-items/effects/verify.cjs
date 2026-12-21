'use strict';
// Compare the actual two offline builds. Use the same loadout in the five
// extra trials too. No assumptions about another checkout's prototype sources.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const assert=require('node:assert/strict');
const {inflateRawSync}=require('node:zlib');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const src=path.join(__dirname,'..');
function reference(){
  // The captured archive uses short UTF-8 names and known-size DEFLATE entries.
  const bytes=fs.readFileSync(path.join(__dirname,'before-effects.zip'));
  for(let p=0;bytes.readUInt32LE(p)===0x04034b50;){
    const z=bytes.readUInt32LE(p+18),n=bytes.readUInt16LE(p+26),k=bytes.readUInt16LE(p+28);
    const start=p+30+n+k,name=bytes.toString('utf8',p+30,p+30+n);
    if(name==='demo.html'){
      assert.equal(bytes.readUInt16LE(p+8),8);
      return inflateRawSync(bytes.subarray(start,start+z))
    }
    p=start+z
  }
  throw Error('Missing demo.html in checkpoint')
}
const before=reference();
const now=fs.readFileSync(path.join(src,'demo.html'));
assert.equal(hash(before).slice(0,16),'23f6f3a94bccb577');
function runtime(buffer){
  const scripts=Array.from(buffer.toString().matchAll(/<script>([\s\S]*?)<\/script>/g)).slice(0,3);
  const source=scripts.map(m=>m[1]).join('\n');
  assert(source.includes('const EbbItems=')&&source.includes('Object.assign(B,{Run,nodes,config})'));
  return Function('module','location',source+'\nreturn {B:BL,E:EbbItems}')(undefined,{search:''})
}
const {B:old,E:first}=runtime(before),{B,E}=runtime(now);
// Keep the original archive, including the first 17 cards, as the full model
// oracle. Check current text separately, including tips and trial labels.
const display=require('../shared-text.cjs');
const written=new Map(require('../catalog.cjs').map(v=>[v.id,v]));
const expected=old.cards.map(v=>{
  if(!v?.tide)return v?.desc?{...v,desc:display(v.desc)}:v;
  const {desc,lines,note,terms,idea,use,port}=written.get(v.id);
  assert(written.delete(v.id));
  // Relic activation captions changed. Vessel exits must match byte for byte.
  if(!v.relic)assert.equal(port,v.port);
  return {...v,desc,lines,note,terms,idea,use,port}
});
assert.equal(written.size,0);
assert.deepEqual(B.cards,expected);
for(const item of B.cards.filter(Boolean)){
  assert(!/炉|创击|实伤回心|灯芯|含卤|浸没抽满|取火|传灯|剥壳|断流/.test(item.desc),item.id);
  if(!item.tide)assert(!/^(伤害|护盾) [0-9]/.test(item.desc),item.id);
}
assert.deepEqual(first.init(),E.init());
for(const [key,oldKit] of Object.entries(first.kits)){
  // Title and tip can change. All loadout coordinates and rotations must match.
  assert.deepEqual(E.kits[key].slice(2),oldKit.slice(2),key);
  assert(E.kits[key][0]&&E.kits[key][1]);
}
const spec=rows=>B.loadout(0,0,rows.map(([k,...args])=>[k<0?-k:E.n(k),...args]));
const samples=new Map([['old',B.initial()]]);
for(const [key,[,,rows]] of Object.entries(E.kits))samples.set(key,spec(rows));
for(const item of E.list){
  samples.set(item.id,item.relic?spec([[15,3,5],[16,2,3],[item.tide,3,3]]):spec([[item.tide,item.w===3?2:3,6-item.h]]));
}
const compare=crypto.createHash('sha256');
let fights=0,events=0,clicks=0,casts=0;
const activated=new Set(),seen=new Set();
function play(engine,hero,type,strategy){
  const f=engine.fight(structuredClone(hero),engine.enemy(type));
  for(let i=0;!f.done&&i<175;i++){
    f.advance(i*.31);
    if(f.done)break;
    if(strategy===1&&i%5)continue;
    const list=f.me.groups.filter(engine.full);
    if(strategy===1)list.reverse();
    for(const g of list){
      f.click(g.id);if(f.done)break
    }
  }
  assert(f.done);
  if(engine===B){
    assert(!f.events.some(e=>'proof' in e||'art' in e));
    for(const e of f.events){
      const proof=B.tideFacts(e);
      if(!proof)continue;
      const s=e.side?f.foe:f.me;
      for(const id of proof.lit){
        const relic=B.cards[s.byId[id].p.n];
        assert(relic.relic);activated.add(relic.id)
      }
      if(e.type==='fire'){
        casts++;
        const g=s.byId[e.uid];
        for(const [id,code] of proof.parts){
          const c=B.cards[g.parts.find(p=>p.uid===id).n];
          assert.equal(c.tide||0,code);
          if(code)seen.add(c.id)
        }
        assert(proof.impact>0&&proof.impact<.5);
        assert(proof.ringing>=0&&proof.ringing<=5);
        if(e.wet)assert(!e.cutOff)
      }
    }
    events+=f.events.length;clicks+=f.inputs.length
  }
  return {inputs:f.inputs,events:f.events,trace:f.trace,t:f.t,win:f.win,reason:f.reason,
    mine:f.me.ledger,theirs:f.foe.ledger,me:f.me.hp,foe:f.foe.hp}
}
for(const [key,hero] of samples){
  for(const type of ['left','right','boss'])for(const strategy of [0,1]){
    const a=play(old,hero,type,strategy),b=play(B,hero,type,strategy);
    assert.deepEqual(b,a,key+' / '+type+' / '+strategy);
    compare.update(JSON.stringify(b));fights++
  }
}
assert.equal(seen.size,41);
const checks={before:hash(before),after:hash(now),schedule:'0.31 s, first to last / 1.55 s, reverse order',
 enemies:['1A','1B','8A'],samples:samples.size,fights,events,clicks,casts,vessels:[...seen].sort(),relicsInTheseRuns:[...activated].sort(),matched:compare.digest('hex')};
// The recorded movie belongs to the earlier build. Keep its report intact,
// and require the same complete simulation digest, counts and schedule today.
const recorded=JSON.parse(fs.readFileSync(path.join(__dirname,'parity.json'),'utf8'));
assert.deepEqual(checks,{...recorded,after:hash(now)});
const out=JSON.stringify(checks,null,2)+'\n',file=path.join(__dirname,'wording-parity.json');
if(process.argv.includes('--check'))assert.equal(out,fs.readFileSync(file,'utf8'));
else fs.writeFileSync(file,out);
console.log(fights,'full simulations matched;',events,'events;',clicks,'inputs;',seen.size,'vessels;',checks.matched.slice(0,16));
