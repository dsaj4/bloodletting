// Counts stay conditional on the sampling design. One seed's five paths and seven policies overlap.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { B,seedAt } from './r1.mjs';
import { lags,policies,forks } from './reach.mjs';

export const count=(rows,p)=>rows.filter(p).length;
const all=v=>v.every(n=>n>0);
const both=([,,a,b])=>a>0&&b>0;
const pass2=p=>r=>r.tries.some(v=>both(v)&&p(v,r));
const flags=keys=>Object.fromEntries(keys.map(k=>[k,r=>r[k]]));
const early=r=>all(r.early);
const holdWins=(r,i)=>r.hold[i][1][0]>0;
const rescued=(r,i)=>r.early[1]<=0&&holdWins(r,i)&&r.hold[i][1][1]!==null;
const opposed=(r,i)=>rescued(r,i)&&r.early[0]>0&&r.hold[i][0][0]<=0&&r.hold[i][0][1]!==null;
const stable=r=>lags.map((v,i)=>!v||opposed(r,i)).every(Boolean);
const form=r=>r.board.map(v=>v[1]).join('/')==='77/39/49/25'&&r.board[0][3]===-1;
const distinct=(rows,key='group')=>[...new Map(rows.map(r=>[r[key],r])).values()];
const metrics=(rows,tests)=>[rows.length,...Object.values(tests).map(p=>count(rows,p))];

// Two visible heuristics are fixed without inspecting any fight result. If a placement
// is impossible, retain the prior one, with no substitution from outside the board.
export function quick(r,slim=false) {
  const list=r.board.map(([id,n,dmg,guard])=>({id,cap:B.cards[n].cap,
    hit:(B.cards[n].hit||0)+dmg,shield:(B.cards[n].shield||0)+guard}));
  const high=list.filter(p=>p.cap===4).sort((a,b)=>b.hit-a.hit||b.shield-a.shield||a.id-b.id)[0]||list[0];
  const base=list.filter(p=>p!==high).sort((a,b)=>b.cap-a.cap||a.hit-b.hit||a.id-b.id);
  const away=slim&&base.reduce((s,p)=>s+p.cap,0)>=16?base[0].id:0;
  const match=id=>r.tries.find(([u,a])=>u===high.id&&a===id);
  return (match(away)||match(0)||r.tries[0]).slice(2);
}
export function load(file) {
  const [m,...rows]=readFileSync(file,'utf8').trim().split(/\r?\n/).map(s=>JSON.parse(s));
  assert.deepEqual(m.lags,lags); assert.deepEqual(m.policies,policies);assert.deepEqual(m.forks,forks);
  assert.equal(rows.length,m.n*forks.length*policies.length);
  let i=0;
  for(let j=m.start;j<m.n+m.start;j++)for(const path of forks)for(const tag of policies){
    const r=rows[i++];
    assert.deepEqual([r.seed,r.path,r.tag],[seedAt(m.stream,j),path,tag]);
    if (r.stopped) continue;
    assert.deepEqual(r.early,r.tries[0].slice(2));
    assert.equal(r.hold.length,r.eligible?lags.length:0);
    assert(r.tries.every(t=>t.slice(2).every(Number.isFinite)));
    assert(r.hold.every(t=>t.every(([v])=>Number.isFinite(v))));
  }
  return rows;
}
export function summaries(rows) {
  const sets=policies.map(tag=>[tag,rows.filter(r=>r.tag===tag)]);
  function table(name,filter,tests) {
    console.log(name,'N',...Object.keys(tests));
    for(const [tag,set] of sets) console.log(tag,...metrics(set.filter(filter),tests));
    const part=rows.filter(filter);
    console.log('all',...metrics(part,tests));
    if(part.every(r=>!r.stopped)) console.log('unique',...metrics(distinct(part),tests));
  }
  table('funnel',()=>true,{reach:r=>!r.stopped,...flags(['offered','got','owned','deployed','eligible','same']),
    eligibleSame:r=>r.same&&r.eligible,exact:r=>!r.stopped&&form(r),
    cross:r=>r.eligible&&stable(r)});
  table('pack',r=>!r.stopped,{
    original:early,hasEither:r=>r.early.some(v=>v>0),any:pass2(()=>true),full:pass2(([,away])=>!away),
    removed:pass2(([up],r)=>r.board[0][0]===up),
    bothChange:r=>r.tries.some(both)&&!r.tries.some(t=>both(t)&&(!t[1]||t[0]===r.board[0][0])),
    margin:pass2(([,,a,b])=>a>=6&&b>=6),
    fast:r=>all(quick(r)),slim:r=>all(quick(r,true)),recovered:r=>!early(r)&&all(quick(r,true)),
    lost:r=>early(r)&&!all(quick(r,true)),routeChange:r=>r.natural[0]!== (r.early[0]>0)||r.same&&r.natural[1]!== (r.early[1]>0)
  });
  table('timing',r=>r.eligible,{
    immediate:early,bothReachable:pass2(()=>true),new:r=>!early(r)&&r.tries.some(both),
    miss:r=>r.hold[3][0][1]===null,save:r=>rescued(r,3),flip:r=>opposed(r,3),cross:stable,
    noPair:r=>stable(r)&&!r.tries.some(both),
    bothChange:r=>stable(r)&&r.tries.some(both)&&!r.tries.some(t=>both(t)&&(!t[1]||t[0]===r.board[0][0])),
    zero:r=>opposed(r,0),general:r=>stable(r)&&opposed(r,0),exact:form
  });
  const eligible=rows.filter(r=>r.eligible);
  const full=eligible.filter(r=>r.hold[3].every(([,t])=>t!==null));
  const reached=rows.filter(r=>r.board);
  const exact=ids=>reached.filter(r=>r.board.map(v=>v[1]).sort().join()===ids);
  console.log('real at 450',full.length,count(full,r=>rescued(r,3)),count(full,r=>opposed(r,3)));
  console.log('deployed trial sets',exact('25,39,49,77').length,exact('37,39,49,77').length,
    'arrangements',reached.reduce((sum,r)=>sum+r.tries.length,0));
  console.log('different answers only',count(reached,r=>!r.tries.some(both)&&
    r.tries.some(t=>t[2]>0)&&r.tries.some(t=>t[3]>0)));
  for(const [k,part] of [['all',eligible],['unique',distinct(eligible)]]) {
    for (let i=0;i<lags.length;i++) console.log(k,lags[i],...metrics(part,{
      noRush:r=>r.hold[i][0][1]===null,noDam:r=>r.hold[i][1][1]===null,
      rushSave:r=>r.early[0]<=0&&r.hold[i][0][0]>0,rushLoss:r=>r.early[0]>0&&r.hold[i][0][0]<=0,
      damSave:r=>rescued(r,i),damLoss:r=>r.early[1]>0&&!holdWins(r,i),
      cross:r=>opposed(r,i),crossRearrange:r=>opposed(r,i)&&r.tries.some(both)
    }));
  }
  for(const [tag,set] of sets) {
    const seen=p=>distinct(set.filter(p),'seed').length;
    console.log(tag,'seeds',seen(()=>true),seen(r=>r.eligible),seen(r=>r.eligible&&rescued(r,3)),
      seen(r=>r.eligible&&stable(r)),seen(r=>r.board&&form(r)),seen(r=>r.board&&!early(r)&&r.tries.some(both)));
  }
  for(const [desc,p] of Object.entries({both:r=>stable(r)&&r.tries.some(both),
    hard:r=>stable(r)&&!r.tries.some(both),auto:r=>!stable(r)&&!early(r)&&all(quick(r,true)),
    cost:r=>early(r)&&!all(quick(r,true))})) {
    const r=eligible.find(p);
    if(r) console.log(desc,r.seed,r.path,r.tag,r.board.map(v=>v[1]).join('/'),r.early,quick(r,true));
  }
}
if(import.meta.main) summaries(load(process.argv[2]||'.tmp/t084-r1/reach.jsonl'));
