'use strict';
// T-042. Nothing written to the game. Every warning variant owns a fresh fight.
const assert=require('node:assert/strict');
const B=require('../../../prototypes/first-playable/src/cards.js');
require('../../../prototypes/first-playable/src/engine.js');
require('../../../prototypes/first-playable/src/run.js');
const {fight,setup,standard,plans}=require('./matrix.cjs');
const round=x=>+x.toFixed(3);
const delays=[1.2,1.35,1.5];
const coords=Array.from({length:25},(_,i)=>[1+Math.floor(i/5),1+i%5])
  .filter(([x,y])=>!['23','33','42'].includes(''+x+y));
function layouts(n) {
  const r=new B.Run(n===4?5:0);
  assert(r.enter('1B'));fight(r,setup('original'));
  assert(r.reward(0)&&r.enter('2C'));fight(r,setup('direct'));
  assert(r.reward(n)&&r.enter('3B'));
  assert.equal(round(r.hero.hp),38.5);
  assert.equal(r.opponent.type,'elite');
  const rows=[];
  for(const [x,y] of coords)for(const [u,v] of coords){
    if(x===u&&y===v)continue;
    assert(r.move({...r.item(1),x:u,y:v})&&r.move({...r.item(4),x,y}));
    const spec=structuredClone(r.hero);
    const s=B.preview(spec),g=s.byId[2],q=s.flow.incoming[g.id];
    const supply=s.flow.paths.filter(p=>p.to===g.id);
    const source=!q?'dry':supply.some(p=>p.parent===0)?'direct':'upstream';
    const seconds=q ? +(g.cap/q).toFixed(1):null;
    const parents=[...new Set(supply.map(p=>p.parent).filter(Boolean))];
    rows.push({n,id:[x,y,u,v].join(''),spec,source,seconds,parents});
    r.undo();r.undo();
  }
  assert.equal(rows.length,462);
  return rows;
}
// wait is time since the visible warning started. No lookahead into attacks or outcome.
function play(row,times,delay=1.5,wait=null,hold=false,trace=false,saveBlade=false) {
  const f=B.fight(row.spec,B.enemy('elite')),dam=f.foe.byId[4];
  assert.equal(dam.cap,12);assert.equal(dam.delay,1.5);
  dam.delay=delay;
  for(const t of times){
    f.advance(t);if(f.done)break;
    const respond=wait===null || f.foe.groups.some(g=>g.at && f.t-(g.at-g.delay)>=wait-1e-8);
    const ready=f.me.groups.filter(g=>B.full(g) && (!g.quake||respond) &&
      !(saveBlade && g.id===1 && g.parts.length===1 && f.foe.shield>0) &&
      !(hold&&row.parents.includes(g.id)&&!f.me.byId[2].stat.used));
    ready.sort((a,b)=>b.hit-a.hit||a.id-b.id);
    if(ready.length)assert(f.click(ready[0].id));
    if(f.done)break;
  }
  assert(f.done);
  const breaks=f.events.filter(e=>e.side===1&&e.type==='quake'&&e.cancel);
  const result={win:+f.win,hp:round(f.me.hp),hammer:f.me.byId[2].stat.used,
    broken:+!!breaks.length,damBreak:+breaks.some(e=>e.uid===dam.id),dam:dam.stat.used,
    blocked:round(f.foe.ledger.absorbed),end:round(f.t),firstBreak:breaks[0]?.t??null,stop:f.t};
  if(trace)result.events=f.events.filter(e=>e.type==='warn'||e.type==='fire'||e.type==='quake'||e.type==='unshield')
    .map(e=>[round(e.t),e.side?'enemy':'own',e.type,e.uid,e.damage,e.blocked,e.cancel]);
  return result;
}
function preview(rows,times,base) {
  const out={};
  for(const key of ['direct','upstream','dry']){
    const ids=rows.map((_,i)=>i).filter(i=>rows[i].source===key);
    const predicts=ids.filter(i=>rows[i].seconds!==null&&2*rows[i].seconds<=17.25);
    const held=key==='upstream'?ids.map(i=>play(rows[i],times,1.5,null,true)):[];
    out[key]={total:ids.length,expected:predicts.length,
      short:predicts.filter(i=>base[i].hammer<2).length,
      any:ids.filter(i=>base[i].hammer).length,won:ids.filter(i=>base[i].win).length,
      heldAny:held.filter(b=>b.hammer).length,heldWins:held.filter(b=>b.win).length};
  }
  return out;
}
function pairs(a,b,key='win'){
  const out={unchangedWin:0,gain:0,loss:0,unchangedLoss:0};
  for(let i=0;i<a.length;i++)out[a[i][key]?b[i][key]?'unchangedWin':'loss':b[i][key]?'gain':'unchangedLoss']++;
  return out;
}
function warn(rows,times,wait) {
  const runs=delays.map(d=>rows.map(r=>play(r,times,d,wait)));
  const [short,mid,long]=runs;
  const totals=runs.map(rs=>({wins:rs.filter(x=>x.win).length,
    interrupts:rs.filter(x=>x.broken).length,damInterrupts:rs.filter(x=>x.damBreak).length}));
  const changes=short.map((x,i)=>long[i].win-x.win);
  return {runs,stats:{totals,pair:pairs(short,long),interrupts:pairs(short,long,'broken'),
    damInterrupts:pairs(short,long,'damBreak'),improved:rows[changes.indexOf(1)]?.id,
    regressed:rows[changes.indexOf(-1)]?.id,
    midOnly:mid.filter((v,i)=>short[i].win===long[i].win&&v.win!==short[i].win).length}};
}
function run(){
  const summary={};
  for(const n of [8,9,4]) {
    const rows=layouts(n);
    for(const [gap,times] of [[200,standard],[400,plans[40]]]){
      assert.equal(times[0],gap/1000);
      const data=summary[n+'-'+gap]={};
      const normal=warn(rows,times,null);
      data.ready=normal.stats;
      data.supply=preview(rows,times,normal.runs[2]);
      if(n===4){
        const slow=warn(rows,times,1.1),fast=warn(rows,times,.8);
        data.slow=slow.stats;data.fast=fast.stats;
        data.recognition=delays.map((_,i)=>({
          win:pairs(slow.runs[i],fast.runs[i]),broken:pairs(slow.runs[i],fast.runs[i],'broken')}));
        data.policy=delays.map((_,i)=>pairs(normal.runs[i],slow.runs[i]));
      }
      if(gap===200 && n!==4)assert.equal(normal.stats.totals[2].wins,n===8?172:65);
    }
  }
  return summary;
}
// Additional check after observing the 400 ms reversal. Group results by clock as well as board.
function follow(indices) {
  const rows=layouts(4);
  const clocks=[];
  for(const i of indices) {
    const a=rows.map(r=>play(r,plans[i],1.2,1.1));
    const b=rows.map(r=>play(r,plans[i],1.5,1.1));
    const changes=a.flatMap((s,j)=>{
      const l=b[j];
      if(s.win===l.win && s.broken===l.broken)return [];
      const w=play(rows[j],plans[i],1.5,1.1,false,false,true);
      return [{id:rows[j].id,win:l.win-s.win,interrupt:l.broken-s.broken,
        late:l.firstBreak!==null && l.firstBreak>s.stop,
        saved:!l.win && w.win,blocked:l.blocked-s.blocked}];
    });
    const detail=i===40||i===16;
    const counts=key=>changes.filter(key).length;
    const save=detail?rows.map(r=>play(r,plans[i],1.5,1.1,false,false,true)):[];
    clocks.push({i,ww:pairs(a,b),ib:pairs(a,b,'broken'),
      addedAfter:counts(c=>c.interrupt>0&&c.late),
      lostAndInterrupted:counts(c=>c.win<0&&c.interrupt>0),
      savedAfterLoss:counts(c=>c.win<0&&c.saved),
      ...(detail?{changes,blade:pairs(b,save)}:{})});
  }
  return clocks;
}
if(require.main===module)console.log(JSON.stringify(process.argv[2]==='follow'?follow(plans.map((_,i)=>i)):run()));
module.exports={layouts,play,preview,pairs,warn,run,follow};
