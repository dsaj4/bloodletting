// Decision function deliberately receives layouts only. Its request to store the
// card for one fight corresponds exactly to the verified disc-stash branch.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { B,makeRunner,seedAt,fmt } from './r1.mjs';
import { advance } from './advance.mjs';

const lower=board=>board.filter(p=>p[2]===1).reduce((s,[n])=>s+B.cards[n].cap,0);
const rise=(a,b)=>lower(a)===8&&lower(b)===12;
export function reserve(oldBoard,trialBoard){
  const [n]=oldBoard.find(v=>v[2]===5);
  return rise(oldBoard,trialBoard)&&(B.cards[n].hit||0)<3;
}
function summarize(q,key,base) {
  const groups=new Map();
  let won=0,saved=0,lost=0;
  for(const r of q) {
    const a=r.all[key].win,b=r.all[base].win;
    won+=Number(a);saved+=Number(a&&!b);lost+=Number(!a&&b);
    groups.set(r.seed,(groups.get(r.seed)||0)+Number(a)-Number(b));
  }
  const n=groups.size;
  const effect=100*(saved-lost)/q.length;
  const std=Math.sqrt([...groups.values()].reduce((t,d)=>t+(100*d*n/q.length-effect)**2,0)/(n*(n-1)));
  return [won,saved,lost,fmt(effect),fmt(1.96*std)];
}
export function report(file){
  const [m,...rows]=readFileSync(file,'utf8').trim().split(/\r?\n/).map(s=>JSON.parse(s));
  let at=0;
  for(let j=0;j<m.n;j++)for(const path of m.paths)for(const tag of m.tags){
    const r=rows[at++];
    assert.deepEqual([r.seed,r.path,r.tag],[seedAt(m.stream,j),path,tag]);
    const {disc:a,'disc-early':b,'disc-stash':c}=r.all;
    r.rise=rise(a.board,b.board);
    r.store=reserve(a.board,b.board);
    r.delta=fmt(b.h-a.h);
    r.all.choice=r.store?c:b;
  }
  assert.equal(at,rows.length);
  const first=rows.filter(r=>r.path===25);
  const bell=new Map(first.filter(r=>r.tag==='bell-free').map(r=>[r.seed,r]));
  const twins=first.filter(r=>r.tag==='thin-free').map(r=>[r,bell.get(r.seed)]);
  assert(twins.every(([a,b])=>a.first===b.first&&a.pick===b.pick));
  const reverse=v=>v.all.disc.gate!==v.all['disc-early'].gate;
  console.log(m.stream,'pairs',twins.length,'HP reversed',twins.filter(([a,b])=>a.delta*b.delta<0).length,
    'elite reversed',twins.filter(([a,b])=>reverse(a)&&reverse(b)&&a.all.disc.gate!==b.all.disc.gate).length);
  for(const t of m.tags) {
    const q=first.filter(r=>r.tag===t),u=q.filter(r=>r.rise),s=q.filter(r=>r.store);
    const early=q.map(r=>r.all['disc-early']);
    const wins=k=>q.filter(r=>r.all[k].gate).length;
    console.log(t,'rise,up,down',u.length,u.filter(r=>r.delta>0).length,u.filter(r=>r.delta<0).length,
      'reserve',s.length,'borrow',early.filter(v=>v.borrowed).length,'gates',...['disc','disc-early','choice','disc-fifty'].map(wins));
    const group=rows.filter(r=>r.tag===t&&r.path<=31);
    for(const label of ['disc-early','choice','disc-fifty'])console.log(label,'vs orig',summarize(group,label,'disc').join('/'),
      'vs early',summarize(group,label,'disc-early').join('/'));
    const other=rows.filter(r=>r.tag===t&&r.path>31);
    console.log('rest',summarize(other,'choice','disc'));
  }
}
export function example() {
  const seed=386106538;
  for(const tag of ['thin-free','bell-free']) for(const name of ['disc','disc-early']){
    let report;
    const play=makeRunner(0,g=>{
      if(!report&&g.foe.max===54){
        const low=g.me.groups.find(a=>a.bottom===0);
        const casts=g.events.filter(e=>e.side===0&&e.type==='fire'&&e.uid===low.id).map(e=>[fmt(e.t),fmt(e.damage)]);
        report={cast:casts,damage:fmt(g.me.ledger.damage),healed:fmt(g.me.ledger.heal),heart:fmt(g.me.ledger.heart),t:fmt(g.t)};
      }
    });
    const a=advance(play,seed,25,tag,name);
    assert.equal(a.first,48);assert.equal(a.pick,51);
    assert.equal(a.gate,(tag==='thin-free')===(name==='disc'));
    console.log(tag,name,lower(a.board),a.h,a.gate,JSON.stringify(report));
  }
}
if(import.meta.main){
  for(const file of process.argv.slice(2)) report(file);
  example();
}
