// Separate the offer from the visibility of the final upgrade and from the reconfiguration it induces.
import assert from 'node:assert/strict';
import { readFileSync,writeSync } from 'node:fs';
import { B,makeRunner,place } from './r1.mjs';
import { plan } from './builds.mjs';
import { cannon,prefix,enterRest,choices,fight } from './late.mjs';

function classify(s) {
  const active=new Set(s.pins.map(p=>p[0]));
  const upgrades=s.smith?.filter(v=>active.has(v.id)&&v.w)??[];
  const develop=s.grow.w||upgrades.length>0;
  return {win:s[s.base].w,develop,mustHeal:!!s.heal?.w&&!develop,
    smith:upgrades.map(v=>v.id),grow:s.grow.w};
}
function compare(skip,pick) {
  return {spare:skip.mustHeal&&pick.develop,reverse:skip.develop&&pick.mustHeal,
    fix:pick.win&&!skip.win,hurt:skip.win&&!pick.win};
}
function overlap(before,after) {
  const uid=after.uid;
  const active=after.pins.some(([id])=>id===uid);
  const remove=before.pins.filter(([id])=>!after.pins.some(p=>p[0]===id));
  const add=after.pins.filter(([id])=>!before.pins.some(p=>p[0]===id));
  const lead=before.pins[0][0]!==after.pins[0][0];
  const changes=before.pins.filter(([id,,x,y])=>!after.pins.some(p=>p[0]===id&&p[2]===x&&p[3]===y));
  const open=add.length===1&&add[0][0]===uid&&remove.length===1&&changes.length===1;
  const level=open&&add[0][2]===remove[0][2]&&add[0][3]===remove[0][3]&&B.cards[add[0][1]].cap===B.cards[remove[0][1]].cap;
  const unchanged=JSON.stringify(before.pins)===JSON.stringify(after.pins);
  return {active,level,unchanged,lead,removed:!!remove.length};
}
function arm(play,offer,pick,pol,drop=false) {
  let layout;
  const {rest,uid}=enterRest(offer,pick,pol,(r,id)=>{
    layout=plan(r.hero,'boss',pol);
    const remove=drop&&r.item(id);
    if(remove) layout=layout.filter(([uid])=>uid!==id);
    // Use the map's own placement/recycle actions. No later shop or purchase can spend the proceeds.
    place(r,layout,remove?[id]:[]);
  });
  const opts=choices(rest);
  const values=opts.map(opt=>fight(play,rest,opt,pol,layout,uid));
  const smith=opts.flatMap((opt,i)=>typeof opt==='string'||!values[i].w?[]:[opt.uid]);
  const grow=values[opts.indexOf('grow')].w;
  const develop=!!smith.length||grow;
  return {win:values[0].w,develop,mustHeal:opts[0]==='heal'&&values[0].w&&!develop,smith,grow};
}
const play=makeRunner(40000,cannon);
function measure(r) {
  if(!r.results) return;
  const {seed,path,tag,take}=r;
  const {offer,pol}=prefix(play,seed,path,tag);
  const before=r.results[0],after=r.results.find(v=>v.n===take);
  const a=classify(before),b=classify(after);
  const x=arm(play,offer,0,pol),y=take?arm(play,offer,take,pol):x;
  for(const [orig,aligned] of [[a,x],[b,y]]) {
    assert.equal(orig.win,aligned.win);
    assert.equal(orig.grow,aligned.grow);
    assert(orig.smith.every(id=>aligned.smith.includes(id)));
  }
  const base=compare(a,b),adjusted=compare(x,y),relation=overlap(before,after);
  const out={seed,path,tag,take,base,adjusted,relation,
    exposed:!b.develop&&y.develop,newOnly:!y.grow&&y.smith.length===1&&y.smith[0]===after.uid};
  if(Object.values(adjusted).some(Boolean)) {
    const reduced=arm(play,offer,take,pol,true);
    Object.assign(out,{reduced});
    if(!relation.active) assert.deepEqual(reduced,y);
  }
  return out;
}
if(import.meta.main) {
  const [, ...rows]=readFileSync(process.argv[2]||'.tmp/t084-r1/late.jsonl','utf8').trim().split(/\r?\n/);
  for(const line of rows) {
    const record=measure(JSON.parse(line));
    if(record) writeSync(1,JSON.stringify(record)+'\n');
  }
}
