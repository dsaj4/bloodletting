// Replay only voluntarily exported local trials. Human predictions and motives remain self-report.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { B } from '../r1.mjs';
import { labSample } from './sample.mjs';
import { round, formation } from './round.mjs';

const {tag,hero,enemies}=labSample();
const trim=n=>String(Math.round(n*100)/100);

function replay(record,spec,manual) {
  assert(Object.hasOwn(enemies,record.foe));
  const test=round(B,spec,enemies[record.foe],manual);
  const key=record.press?.frame??null;
  if (key!==null) {
    assert(manual&&Number.isSafeInteger(key)&&key>=0);
    while(!test.game.done&&test.tick<key) test.step();
    assert(test.commit(),'input outside the available window');
    const {shown,paused,via,speed}=record.input;
    assert(Number.isInteger(shown)&&shown>=test.offer.frame&&shown<=key);
    assert(typeof paused==='boolean'&&(!paused||shown===key));
    assert(['key','button','scene'].includes(via)&&[1,.5].includes(speed));
  } else assert.equal(record.input,null);
  assert(manual?['','符合预期','出乎意料','没想好'].includes(record.expect):record.expect==='');
  while(!test.game.done) test.step();
  const {game:g}=test;
  const {input,expect,...computed}=record;
  const dry=g.events.filter(e=>e.type==='sub'&&e.side===0&&!e.on&&e.uid===test.lower.id).map(e=>e.t);
  assert.deepEqual(computed,{
    foe:record.foe,win:g.win,ending:trim(g.t),self:trim(g.me.hp),enemy:trim(g.foe.hp),
    press:test.press,first:test.first,dry,shots:test.stamps.filter(s=>s.low),
    water:trim(g.me.ledger.heart),absorbed:trim(g.me.ledger.absorbed)
  });
  return {foe:record.foe,pressed:key,released:test.first?.frame??null,
    visualLag:key===null?null:key-input.shown,won:g.win};
}

export function review(log) {
  assert.equal(log.version,tag);
  assert(Array.isArray(log.fights)&&Array.isArray(log.layouts)&&typeof log.notes==='string');
  assert(log.notes.length<=240);
  const order=log.fights.map(f=>f.foe).filter((k,i)=>!i||k!==log.fights[i-1].foe);
  assert.deepEqual(order.slice().sort(),['elite','rush']);
  const seen=new Set();
  const manual=log.fights.map(f=>{
    const row={repeat:seen.has(f.foe),...replay(f,hero,true)};
    seen.add(f.foe);
    return row;
  });
  const auto=log.layouts.map(({upper,stored,matches})=>{
    const equipped=hero.items.filter(p=>p.x).map(p=>p.uid);
    assert(equipped.includes(upper)&&[0,...equipped].includes(stored));
    const spec=formation(B,hero,upper,stored);
    assert.deepEqual(matches.map(m=>m.foe),['rush','elite']);
    return {upper,stored,unchanged:upper===2&&!stored,wins:matches.map(m=>replay(m,spec,false).won)};
  });
  return {manual,auto};
}

if (process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url) {
  assert(process.argv.length>2,'expected a local JSON file');
  for (const file of process.argv.slice(2)) {
    const log=JSON.parse(readFileSync(file,'utf8').replace(/^\uFEFF/,''));
    const {manual,auto}=review(log);
    console.log(file,JSON.stringify({manual,auto:auto.length,changed:auto.filter(a=>!a.unchanged).length}));
  }
}
