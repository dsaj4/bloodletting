'use strict';
// Accept only explicitly provided local exports. The project has no
// participant database. No text matching or inference of player intent.
const fs=require('node:fs'),assert=require('node:assert/strict');
const S=require('./first-hit-core.js');
const coord=(x,y)=>{
  const l=470-67*7/2;
  const col=1+Math.floor((x-l)/67),line=1+Math.floor((735-y)/67);
  return line===1?({2:2,3:2,4:1,6:4,7:4})[col]??null:null;
};
function trial(r){
  assert([14,15].includes(r.row));
  assert(Array.isArray(r.presses)&&Array.isArray(r.interruptions)&&Array.isArray(r.view));
  assert(typeof r.forecast==='string'&&typeof r.notes==='string');
  for(const p of r.presses){
    assert(Number.isFinite(p.x)&&Number.isFinite(p.y));
    assert.equal(coord(p.x,p.y),p.uid,'坐标与点选的器物不一致');
    assert(Number.isInteger(p.shown)&&p.shown>=0&&p.shown<=p.tick);
  }
  const a=S.replay(r.row,r.presses);
  if(r.result)assert.deepEqual(r.result,a,'结算与重放不符');
  const p=r.presses.find(p=>p.ok);
  const signal=p?S.open(r.row):null;
  if(signal)signal.advance(p.shown/S.H);
  const v=signal?S.projection(signal.me):null;
  return {row:r.row,manual:r.manual,screen:r.view,interruptions:r.interruptions,
    gapMs:r.maxFrameGap,device:[...new Set(r.presses.map(x=>x.device))],
    misses:r.presses.filter(x=>x.uid==null).length,notReady:r.presses.filter(x=>x.uid!=null&&!x.ok).length,
    firstSeenTick:p?.shown??null,shownVolume:v==null?null:S.snap(v),
    observed:{gold:r.firstGold??null,frame:r.frameAt??null,number:r.numberAt??null,rim:r.rimAt??null,both:r.bothAt??null},
    deltaTicks:a.first==null?null:a.first-r.row*60,...a};
}
function read(s){
  assert.equal(s.format,'T058.1');
  assert(/^[0-9a-f-]{36}$/.test(s.id));
  assert(['A','B'].includes(s.arm)&&['participant','automation'].includes(s.origin));
  assert(['14,15','15,14'].includes(s.order.join(',')));
  assert(['fresh','known','unknown'].includes(s.exposure)&&[true,false,null].includes(s.seen));
  assert(typeof s.done==='boolean'&&s.rounds.length<=2);
  const a=s.rounds.map((r,i)=>{
    assert.equal(r.row,s.order[i]);
    if(s.done)assert(r.result);
    return trial(r);
  });
  const reasons=[];
  if(s.origin==='automation')reasons.push('automation');
  if(s.exposure!=='fresh')reasons.push(s.exposure);
  if(s.seen!==false)reasons.push(s.seen?'repeat':'unknownStorage');
  if(!s.done)reasons.push('partial');
  if(a.some(r=>r.interruptions.length>0))reasons.push('interrupted');
  if(a.some(r=>r.device.some(d=>d!=='mouse')))reasons.push('otherDevice');
  if(a.some(r=>r.screen[2]<800))reasons.push('narrow');
  const res={id:s.id,arm:s.arm,order:s.order,reasons,done:s.done,rounds:a};
  if(!s.done)return res;
  assert.equal(a.length,2);
  assert.deepEqual(s.diagnosis.map(x=>x.id),s.probeOrder);
  assert.deepEqual([...s.probeOrder].sort(),[0,1,2,3]);
  const test=s.diagnosis.map(x=>{
    assert(['yes','no','unsure'].includes(x.answer));
    return {id:x.id,response:x.answer,correct:x.answer===S.test(x.id).answer};
  });
  for(const k of ['self','fixed'])assert(['split','join','unsure'].includes(s.choice[k].plan));
  return {...res,test,twins:test.filter(x=>x.id<2).every(x=>x.correct),
    self:s.choice.self.plan,fixed:s.choice.fixed.plan};
}
function report(items,blind=false){
  const validated=items.map(s=>({s,a:read(s)})),byID=new Map();
  let duplicates=0;
  for(const item of validated){
    const {s}=item,old=byID.get(s.id);
    if(old){
      duplicates++;
      // The same visit may have partial and final exports. Do not count twice.
      for(const k of ['arm','order','origin','exposure','seen'])assert.deepEqual(s[k],old.s[k]);
      if(old.s.done&&s.done)assert.deepEqual(old.s,s,'相同编号下存在冲突的结果');
      if(old.s.done||(!s.done&&s.rounds.length<=old.s.rounds.length))continue;
    }
    byID.set(s.id,item);
  }
  const list=[...byID.values()];
  if(blind)return list.flatMap(({s})=>s.rounds.map((r,i)=>({id:s.id,attempt:i+1,prediction:r.forecast})));
  const rows=list.map(({a})=>a);
  const cells=[];
  for(const arm of ['A','B'])for(const start of [14,15]){
    const all=rows.filter(v=>v.arm===arm&&v.order[0]===start),ok=all.filter(v=>!v.reasons.length);
    const a=ok.map(x=>x.rounds[0]),b=ok.map(x=>x.rounds[1]);
    const stat=x=>({empty:x.filter(z=>z.first==null).length,paired:x.filter(z=>z.paired).length,
      good:x.filter(z=>z.good).length,follow:x.filter(z=>z.reason==='follow').length,
      short:x.filter(z=>z.reason==='short').length,late:x.filter(z=>z.reason==='late').length});
    const filled=list.filter(({s,a})=>ok.includes(a)&&s.rounds[0].forecast.trim()).length;
    cells.push({arm,start,received:all.length,included:ok.length,forecastPresent:filled,
      first:stat(a),second:stat(b),bothPaired:ok.filter(r=>r.rounds.every(t=>t.paired)).length,
      twins:ok.filter(r=>r.twins).length,chooseJoin:ok.filter(r=>r.self==='join').length,
      switchToJoin:ok.filter(r=>r.self==='split'&&r.fixed==='join').length});
  }
  return {duplicates,cells,records:rows};
}
if(require.main===module){
  const args=process.argv.slice(2),files=args.filter(p=>p!=='--blind');
  if(!files.length)throw Error('请指定至少一份试玩导出的 JSON 文件，可加 --blind 单独输出预测');
  const items=files.map(p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'')));
  console.log(JSON.stringify(report(items,args.includes('--blind')),null,2));
}
module.exports={read,report,trial};
