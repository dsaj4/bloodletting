'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const here=__dirname,read=file=>fs.readFileSync(path.resolve(here,file),'utf8');
const sha=file=>crypto.createHash('sha256').update(fs.readFileSync(path.resolve(here,file))).digest('hex');
const {engine}=require('../build.cjs'),captions=require('./names.cjs');
const catalog=require('../catalog.cjs');
const journal=JSON.parse(read('actions.json')),comparisons=JSON.parse(read('comparisons.json'));
const {takes,fps,frames}=journal;
assert.equal(journal.movie,sha('battle-fx.mp4'));
// The movie's source hash and the playable build's hash refer to different
// versions of the wording. Require both plus identical simulation evidence.
const recorded=JSON.parse(read('parity.json')),current=JSON.parse(read('wording-parity.json'));
assert.equal(journal.build,recorded.after);
assert.equal(current.after,sha('../demo.html'));
assert.deepEqual(current,{...recorded,after:current.after});
assert.equal(takes.length,Object.keys(captions).length);
assert.equal(takes.length,60);
const cards=catalog.map(({id,tide,name,pool})=>({id,tide,name,pool}));
const covered=new Set();
const chosen=(v,r)=>r.fired.includes(v.id)||r.used.includes(v.id);
const replayFields=e=>Object.fromEntries(Object.entries(e).filter(([k,v])=>k!=='art'&&v!=null));
const keys=new Set(['fire','intercept','bell','wick','sub','quake','resist','warn','spillEnd']);
function replay(r,load){
  const {BL:B,EbbItems:E}=engine('?'+load);
  const f=B.fight(E.init(),B.enemy(B.nodes[r.node].type));
  for(const {time,uid} of r.clicks){
    f.advance(time);
    assert(f.click(uid),r.key);
  }
  f.advance(r.ticks.at(-1)/120);
  const business=f.events.filter(e=>keys.has(e.type)&&e.t>=r.first-.15);
  assert.deepEqual(JSON.parse(JSON.stringify(business.map(replayFields))),r.events.map(replayFields),r.key);
  const used=new Set(),fired=new Set();
  business.forEach((e,i)=>{
    const proof=B.tideFacts(e);
    const actual=r.events[i].art;
    if(!proof){assert(!actual);return}
    // The browser bridge serializes undefined inner keys as null.
    assert.deepEqual(JSON.parse(JSON.stringify(proof,(_,v)=>v===undefined?null:v)),actual,r.key+' / '+e.type);
    if(e.side)return;
    for(const uid of proof.lit)used.add(B.cards[f.me.byId[uid].p.n].id);
    for(const [uid,code] of proof.parts||[])if(code)fired.add(B.cards[f.me.byId[uid].parts.find(p=>p.uid===uid).n].id)
  });
  assert.deepEqual([...used].sort(),r.used);assert.deepEqual([...fired].sort(),r.fired);
}
function checkEvent(r){
  const own=r.events.filter(e=>!e.side);
  const a=own.filter(e=>e.type==='fire'),e=a.at(-1),z=own.filter(e=>e.type==='bell');
  const yes=condition=>assert(condition,r.key);
  switch(r.key){
    case 'requiem':yes(e.hit===25&&e.threshold===14&&e.damage<25&&e.enemy===0);break;
    case 'whale':yes(e.hit===15&&!e.last);break;
    case 'mirror':yes(e.cutOff&&e.hit===13&&e.art.borrow[0]?.mirror);break;
    case 'second':yes(e.lights[0].second&&e.hit===13&&a[0].hit===7);break;
    case 'moth':yes(own.some(e=>e.type==='wick')&&e.hit===12);break;
    case 'clot':yes(e.flow===-.4&&e.own===0);break;
    case 'knot':yes(e.own===-.4&&e.flow===0);break;
    case 'spike':yes(e.pierce&&e.damage===3&&e.art.theirWard===7);break;
    case 'block':yes(e.damage===0&&e.blocked===2&&e.art.theirWard===7);break;
    case 'siphon':yes(e.flood===12&&e.drain===8&&e.art.ringing===3);break;
    case 'shed':yes(e.shell&&e.shield===0&&e.hit===10&&e.bells===3);break;
    case 'sub':yes(e.art.drawn&&e.wet&&e.hit===3);break;
    case 'ice':yes(e.shell&&e.shield===5&&e.flood===10);break;
    case 'breath':yes(e.art.warning&&e.healed===4);break;
    case 'lung':yes(!e.art.warning&&e.healed===1);break;
    case 'choice':yes(e.choice&&e.healed===4);break;
    case 'pelican':yes(!e.choice&&e.healed===2);break;
    case 'keep':yes(z.some(b=>b.keep&&b.left===2));break;
    case 'thread':yes(e.hit===2&&e.healed===1&&!e.last);break;
    case 'cord':yes(e.hit===2&&e.healed===3&&e.last);break;
    case 'lead':yes(e.hit===2&&!e.wet&&!e.art.drawn);break;
    case 'harpoon':yes(e.hit===3&&!e.notes.includes('猎潜'));break;
    case 'hunt':yes(e.hit===8&&e.notes.includes('猎潜'));break;
    case 'loose':yes(!e.board&&!e.art.warning&&e.shield===5&&!own.some(v=>v.type==='intercept'));break;
    case 'hook':yes(own.some(a=>a.type==='intercept'&&a.litres===8));break;
    case 'ear':yes(z.some(a=>a.pierce));break;
    case 'twice':yes(e.last&&z.length===2&&z[0].hit===2&&z[1].hit===1);break;
    case 'horn':yes(!e.last&&e.bells===2&&z.length===1&&z[0].cause==='cast'&&z[0].t>e.t);break;
    case 'pluck':yes(e.picked===4&&e.hit===10&&z.length===0);break;
    case 'handbell':yes(z.some(a=>a.hit===4&&a.left===3));break;
    case 'pump':yes(e.healed===3&&e.tooth&&e.pool===0);break;
    case 'spur':yes(e.own===.8&&e.hit===9);break;
    case 'pick':yes(e.theft===2&&e.damage===0);break;
    case 'axe':yes(e.hit===14&&e.damage===14);break;
    case 'coffin':yes(e.shield===20&&e.art.gained===20);break;
    case 'lamp':yes(e.hit===11&&e.lights.length===0);break;
    case 'bench':yes(e.art.ringing===4&&e.shield===12);break;
    case 'helm':yes(e.shield===6);break;
    case 'clamp':yes(e.damage===2&&!e.blocked&&e.healed===1);break;
    case 'ram':yes(e.hit===8&&e.flood===12);break;
    case 'fang':yes(!e.cutOff&&e.hit===7&&!e.art.borrow[0].mirror);break;
    case 'dry':yes(e.cutOff&&e.hit===9&&!e.lights.length&&a[0].shield===4);break;
    case 'crab':yes(e.shield===6&&!e.shell&&!e.bells&&e.hit===2);break;
    case 'prow':yes(e.shield===11&&!e.shell&&!e.flood&&e.quake>0);break;
    case 'speed':yes(e.art.compass>0&&e.shield===6&&a[0].own>0);break;
    case 'flag':yes(e.cutOff&&e.pierce&&e.damage===9&&e.art.theirWard===7);break;
    case 'fish':yes(e.art.parts.length===2&&e.hit===22);break;
    case 'gull':yes(e.shield===5);break;
    case 'flower':yes(e.flowers.length===1&&e.shield===11);break;
    case 'petal':yes(e.flowers.length===1&&e.hit===8);break;
    case 'calyx':yes(e.flowers.length===1&&e.art.ringing===3);break;
    case 'quake':yes(z.some(v=>!v.keep&&v.left===1&&v.cause==='quake')&&r.events.some(v=>v.type==='quake'&&v.cancel&&v.lost===3));break;
    case 'mine':yes(!e.cutOff&&e.flood===12);break;
    case 'saw':yes(e.flow===.8&&e.hit===5);break;
    case 'hollow':yes(e.flood===3&&!e.hit);break;
    case 'turn':yes(e.drain>0&&!e.pool);break;
    case 'gaff':yes(e.hit===3&&e.drain===3);break;
    case 'med':yes(e.healed===2);break;
    case 'shadow':yes(e.hit===16&&e.art.parts.length===2);break;
    case 'spoon':yes(e.hit===3&&e.healed===1&&!e.shell);break;
    default:assert.fail('Missing event assertion for '+r.key)
  }
}
let start=0;
const chapters=takes.map(r=>{
  assert.equal(r.start,start);start+=r.frames;
  const [id,title,note,related,offset]=captions[r.key];
  const i=cards.findIndex(c=>c.tide===id),card=cards[i];
  assert(chosen(card,r),r.key+'/'+card.id);
  assert(captions[related]);
  const load=typeof r.loadout==='number'?'item=VSL-'+String(r.loadout).padStart(4,'0'):
    r.loadout.includes('=')?r.loadout:'kit='+r.loadout;
  replay(r,load);checkEvent(r);
  const items=cards.filter(c=>chosen(c,r)).map(c=>c.id);
  items.forEach(id=>covered.add(id));
  const focus=r.action+Math.round(fps*offset);
  assert(focus>=0&&focus<r.frames);
  const url='../demo.html?seed=24&desk=1&'+load+(r.node==='8A'?'&trial=1':'');
  const moves=r.clicks.map(c=>[r.roster.find(p=>p.uid===c.uid).name,Number(c.time.toFixed(2))]);
  return {key:r.key,start:r.start,frames:r.frames,focus,action:r.action,i,title,note,related,url,moves,items,node:r.node}
});
assert.equal(start,frames);
assert.deepEqual([...new Set(chapters.filter(c=>cards[c.i].pool==='D').map(c=>cards[c.i].id))].sort(),cards.filter(c=>c.pool==='D').map(c=>c.id).sort());
assert.deepEqual([...covered].sort(),cards.map(c=>c.id).sort());
const pairs=Object.entries(comparisons).map(([key,r])=>{
  for(const v of Object.values(r.files))assert.equal(sha(v.name),v.hash);
  return {key,clip:key==='shell'?'shed':key,press:r.state.inputs[0],time:r.state.t,offset:r.offset}
});
const contrasts=require('./states.cjs');
assert.equal(new Set(contrasts.map(r=>r[2])).size,contrasts.length);
for(const [title,left,right,at] of contrasts){
  for(const key of [left,right]){
    const c=chapters.find(t=>t.key===key);
    assert(c&&c.action>0&&at+c.action<c.frames,title);
    const r=takes.find(t=>t.key===key);
    assert.equal(r.clicks.at(-1).frame,c.action,title)
  }
}
const data={chapters,pairs,fps,frames,cards,contrasts};
const base=read('review.html').replace('<!--STATES-->',()=>read('states.html'));
const html=base.replace('/*DATA*/null',()=>JSON.stringify(data)).replace('/*STYLE*/',()=>read('review.css')+'\n'+read('states.css')).replace('/*SCRIPT*/',()=>read('review.js').replace('/*DUO*/',()=>read('states.js')));
for(const [,s] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(s);
if(process.argv.includes('--check'))assert.equal(read('index.html'),html);
else fs.writeFileSync(path.join(here,'index.html'),html);
console.log('PASS',chapters.length,'chapters replayed,',covered.size,'cards,',pairs.length,'comparisons,',contrasts.length,'paired scenes,',frames,'frames');
