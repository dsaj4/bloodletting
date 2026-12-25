// All comparisons in a pair start from the same legal inventory and identical past.
// Trying every smith option is diagnostic. A separate column follows one visible rule.
import assert from 'node:assert/strict';
import {B, seedAt, routes, makeRunner, fmt, planKey} from './r1.mjs';
import {sail, options} from './sail.mjs';

export function restFork(play, seed, index, policy, site, alter) {
  const stop = sail(play, seed, index, policy, {before:(_,id)=>id!==site,alter});
  if (stop.run.stage!=='map') return null;
  assert(stop.run.enter(site));
  const {run}=stop;
  const hp = fmt(run.hero.hp);
  const choices = options(run);
  const full = +run.hero.hp.toFixed(2)>=run.hero.max;
  const choicesAll = [...(full ? [] : ['heal']), 'grow', ...choices];
  const key = planKey(run.hero);
  // Topmost active item is a visible heuristic. No knowledge of survival or upcoming offers.
  const favorite = choices.slice().sort((a,b)=>run.item(b.uid).y - run.item(a.uid).y || a.uid-b.uid)[0];
  const branches=choicesAll.map(choice=>{
    const {rows,win}=sail(play,seed,index,policy,{alter,rest:(s,id)=>{
      if(id!==site) return;
      assert.equal(planKey(s.hero),key);
      return choice;
    }});
    const next=rows.find(r=>+r.id[0]>+site[0]);
    assert(next);
    return {action:typeof choice==='string'?choice:choice.uid+'-'+choice.n+'-'+choice.key,
      pref:choice===favorite,win,next:next.win,post:next.post,pre:next.entry,net:next.hp,
      enemy:next.enemy,time:next.time,node:next.id};
  });
  return {seed,index,site,hp,max:run.hero.max,full,branches};
}

export function assess(list) {
  const report={reached:list.length, full:list.filter(p=>p.full).length, eligible:0,smithOnly:0,healOnly:0,
    neither:0,both:0,preferenceWins:0,preferredOnly:0,preferredMoreHp:0,moreHp:0,
    fasterSafe:0,matchedHealth:0,growOnly:0,growMorePost:0,growBenefit:0,records:{}};
  function record(type, f) {
    report[type]++;
    if(!report.records[type]){
      report.records[type]=[f.seed,f.index,f.hp,f.max,f.branches.map(b=>
        [b.action,b.node,b.net,b.enemy,b.post,b.time,+b.win].join(':')).join(' ')];
    }
  }
  for(const f of list) {
    const heal=f.branches.find(b=>b.action==='heal');
    const grow=f.branches.find(b=>b.action==='grow');
    const pref=f.branches.find(b=>b.pref);
    const smith=f.branches.filter(b=>b!==heal && b!==grow);
    if (!heal || !pref) continue;
    report.eligible++;
    const wins=smith.filter(b=>b.next);
    if (!heal.next && wins.length) record('smithOnly',f);
    if (heal.next && !wins.length) record('healOnly',f);
    if (heal.next && wins.length) record('both',f);
    if (!heal.next && !wins.length) record('neither',f);
    if (pref.next) report.preferenceWins++;
    if (pref.next && !heal.next) record('preferredOnly',f);
    if (pref.next && heal.next && pref.net>heal.net+.001) report.preferredMoreHp++;
    if (heal.next && wins.some(b=>b.net>heal.net+.001)) record('moreHp',f);
    if (heal.next && wins.some(b=>b.net>=heal.net-.001 && b.time<=heal.time-2)) record('fasterSafe',f);
    if (heal.next && wins.some(b=>Math.abs(b.net-heal.net)<.001)) report.matchedHealth++;
    if (grow.next && !heal.next) record('growOnly',f);
    if (grow.next && heal.next && grow.net>heal.net+.001) record('growBenefit',f);
    if (f.site==='3C' && grow.next && heal.next && grow.post>heal.post+.001) record('growMorePost',f);
  }
  assert.equal(report.eligible,report.both+report.neither+report.healOnly+report.smithOnly);
  return report;
}

export function examine(play, seeds, site, policy, alter) {
  const paths=routes.flatMap((r,i)=>r.includes(site)?[i]:[]);
  const list=seeds.flatMap(seed=>paths.map(i=>restFork(play,seed,i,policy,site,alter))).filter(Boolean);
  return assess(list);
}
if(import.meta.main) {
  const [series='explore',n='16',...schools]=process.argv.slice(2);
  const seeds=Array.from({length:+n},(_,i)=>seedAt(series,i));
  const play=makeRunner(26000), result={};
  for(const school of schools.length ? schools : ['split','feed','hand','spare']) {
    result[school]={};
    for(const site of ['3C','7A']){
      const r=examine(play,seeds,site,{school,mode:'zero'});
      result[school][site]=r;
      console.error(school,site,r.reached,r.full,r.eligible,r.smithOnly,r.healOnly,r.moreHp,play.size());
    }
  }
  console.log(JSON.stringify(result));
}
