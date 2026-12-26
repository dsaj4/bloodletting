'use strict';
// Local only. One export per page session, later files supersede earlier ones.
// Count attempts, never grade free text or infer intentions from missing data.
const {readFileSync}=require('node:fs');
const {assert,arms}=require('./lesson.cjs');
function summarize(records){
  const sessions=new Map(),results=new Map();
  for(const r of records){
    assert(r.study==='T-052'&&typeof r.session==='string'&&r.session.length>0);
    assert(Object.hasOwn(arms,r.arm)&&['new','seen','unknown'].includes(r.prior));
    assert(['link','random'].includes(r.assigned)&&Array.isArray(r.attempts)&&Array.isArray(r.decisions));
    sessions.set(r.session,r);
  }
  for(const r of sessions.values()){
    const key=[r.prior,r.assigned,r.arm].join('/');
    if(!results.has(key))results.set(key,{saved:0,stoppedAtOpening:0,willing:0,other:0,
      started:0,finishedFirst:0,usedTwiceFirst:0,wonFirst:0,reviewed:0,practiceAfter:0,
      readout:{},choices:Array.from({length:5},()=>({}))});
    const g=results.get(key);
    g.saved++;
    if(r.intent==='retry')g.willing++;else if(r.intent==='other')g.other++;
    else if(r.stops?.some(s=>s.page==='start'))g.stoppedAtOpening++;
    const first=r.attempts.find(a=>!a.afterReview);
    if(first){
      g.started++;
      if(!first.interrupted&&typeof first.win==='boolean'){
        g.finishedFirst++;g.wonFirst+=+first.win;
        g.usedTwiceFirst+=+(first.presses.filter(x=>x[1]===true).length>=2);
      }
    }
    g.reviewed+=+(r.reviewed===true);
    g.practiceAfter+=+r.attempts.some(a=>a.afterReview);
    const add=(o,k)=>o[k]=(o[k]||0)+1;
    for(const [i,d] of r.decisions.entries()){
      assert(d.case===i&&i<5&&['same','first','second','unsure','fast','change','invest'].includes(d.choice));
      add(g.choices[i],d.choice);
      if(i===1&&['held','fired','unknown',''].includes(d.readout))add(g.readout,d.readout||'skipped');
    }
  }
  return {files:records.length,sessions:sessions.size,groups:Object.fromEntries(results)};
}
if(require.main===module){
  const files=process.argv.slice(2);
  console.log(JSON.stringify(summarize(files.map(p=>JSON.parse(readFileSync(p,'utf8')))),null,2));
}
module.exports={summarize};
