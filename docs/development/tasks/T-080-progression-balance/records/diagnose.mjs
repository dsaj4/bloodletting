import assert from 'node:assert/strict';
import {B, E, paths, seedFor, round, stats, name, battle, begin} from './battle-lab.mjs';
import {play, versions, opponent, regression} from './act-one.mjs';

const [cmd='tools',version='trial',split='reef1']=process.argv.slice(2);
const seeds=Array.from({length:64},(_,i)=>seedFor(split,i));
const cfg=versions[version];
const tally=(xs,p)=>xs.filter(p).length;
const pair=[44,47];
function inventory(s,n){return s.spec.items.filter(p=>p.n===n)}
function countAct(z,n) {
  const f=z.fights.at(-1), prior=z.steps.slice(0,-1);
  const saw=prior.some(s=>s.offer?.includes(n));
  const can=prior.some(s=>s.offer?.some((m,i)=>m===n&&(!s.can||s.can[i])));
  const took=prior.some(s=>s.pick===n);
  const up=inventory(f,n).filter(p=>p.x);
  const used=up.some(p=>f.f.used.includes(p.uid));
  return [saw,can,took,!!up.length,used,used&&f.f.called,used&&f.f.cut>0];
}
function diagnose() {
  for(const kit of ['bell','guard']) {
    const rows=[];
    for(const route of [0,4,13,16,18,24,25,32]) {
      const a=seeds.map(seed=>play({route,seed,version,kit}));
      const boss=a.filter(z=>z.at==='8A');
      const fold=xs=>xs[0]?.map((_,i)=>tally(xs,x=>x[i]));
      const count=n=>fold(boss.map(z=>countAct(z,n)));
      const slow=boss.filter(z=>countAct(z,46)[3]).map(z=>{
        const f=z.fights.at(-1);
        return battle(f.spec,opponent('8A',cfg),'slow');
      });
      const second=a.map(z=>z.fights[1]);
      const third=a.map(z=>z.fights[2]).filter(Boolean);
      const thirdWin=third.filter(f=>f.f.win);
      const elite=a.flatMap(z=>z.fights.filter(s=>s.type==='elite'));
      const multi=tally(thirdWin,f=>f.f.used.length>=2);
      // 固定同战入口，卸下所有途中新增件，起手复位。重跑这一战，不把对照算成完整路径。
      const original=third.map(s=>battle({...s.spec,items:begin(24,kit).hero.items},opponent(s.id,cfg),'base'));
      const reversals=tally(third.map((s,i)=>s.f.win&&!original[i].win),Boolean);
      const losses=tally(third.map((s,i)=>!s.f.win&&original[i].win),Boolean);
      const reachable=a.filter(z=>z.win||['stop','mix','gear','turn'].some(plan=>play({...z,plan}).win));
      rows.push([route,boss.length,tally(boss,z=>z.win),reachable.length,
        count(25)?.slice(0,5),count(46),tally(slow,f=>f.cut),
        [tally(second,f=>f.f.win),stats(second.map(f=>f.f.left))],
        [third.length,thirdWin.length,multi,reversals,losses],
        [elite.length,tally(elite,f=>f.f.win),stats(elite.map(f=>f.hp))],
        tally(a,z=>z.steps.some(s=>s.id==='2A'&&s.pick))]);
    }
    console.log(JSON.stringify({kit,rows}));
  }
}
function rare(){
  // 在同一套看得见的选择下，按路径 0 正常取货。额外样本只描述成型机会。
  for(const plan of ['zero','chase','turn']) {
    const result=[],examples=[];
    for(let i=0;i<512;i++) {
      const seed=seedFor('pair',i);
      const z=play({seed,route:0,kit:'bell',version,plan});
      const boss=z.fights.at(-1);
      const got=pair.every(n=>z.steps.some(s=>s.pick===n));
      const equipped=got&&z.at==='8A'&&pair.every(n=>inventory(boss,n).some(p=>p.x));
      const linked=equipped&&boss.f.groups.find(g=>pair.every(n=>inventory(boss,n).some(p=>g.slice(1).includes(p.uid))));
      let proc=false;
      if(linked) {
        const f=battle(boss.spec,opponent('8A',cfg),'base',true);
        proc=f.events.some(e=>!e.side&&e.type==='fire'&&e.uid===linked[0]&&e.wet&&e.drain>=1);
        if(proc) examples.push([seed,z.win,round(f.left),f.clicks]);
      }
      result.push([z.win,z.at==='8A',got,equipped,!!linked,proc,proc&&z.win]);
    }
    console.log(JSON.stringify({plan,counts:result[0].map((_,i)=>tally(result,r=>r[i])),examples:examples.slice(0,4)}));
  }
}
function audit() {
  assert.deepEqual(regression('old').map(r=>r[2]),[19.117,28.117,33,13]);
  assert.deepEqual(regression().map(r=>r[2]),[17.8,14,13.5,11]);
  assert.equal(regression('bell',{},25,'hook').at(-1)[2],25.9);
  assert.equal(E.list.length,56);
  let opportunities=0;
  for(const route of paths) {
    for(const seed of [24,...seeds]) {
      const runs=['old','bell','guard'].map(kit=>begin(seed,kit));
      for(const id of route) {
        const offers=runs.map(r=>{
          assert(r.enter(id));
          let options=[];
          if(r.stage==='shop') options=r.shelf;
          if(r.stage==='prep') {
            if(id!=='8A') options=E.loot(r);
            r.stage='map'; // 仅枚举节点机会，不主张这些局能到达。
          } else assert(r.leave());
          return options;
        });
        assert.deepEqual(offers[0],offers[1]);assert.deepEqual(offers[1],offers[2]);
        assert(offers[0].every(n=>E.list.includes(B.cards[n])));
        opportunities+=offers[0].length;
      }
    }
  }
  console.log('抽签位',opportunities);
  for(const kit of ['bell','guard'])for(const hand of ['fast','base','slow','miss','hold']) {
    const out=[0,13,15,18,25,4,17].map(route=>{
      const z=play({seed:24,kit,hand,route,version,plan:'none'});
      return round(z.fights[1].f.left);
    });
    console.log(kit,hand,out.join('/'));
  }
  // 摆位/插入点复跑。同一进场、无回溯修改货架。不同操作只交换点法。
  for(const route of [0,4,25]) {
    const z=play({seed:24,route,version,detail:true});
    for(const s of z.fights.slice(1)) {
      const copy=structuredClone(s.spec), changes=[];
      for(const p of copy.items.filter(p=>p.x)) {
        const f=battle({...copy,items:copy.items.filter(q=>q!==p)},s.enemy,'base');
        changes.push([name(p.n),round(f.left),round(f.t)]);
      }
      const group=copy.items.find(p=>p.n===46&&p.x);
      if(group) {
        group.x=1;group.y=3;
        const f=battle(copy,s.enemy,'base');
        changes.push(['拆钩',round(f.left),f.cut]);
      }
      console.log(route,s.id,round(s.f.left),JSON.stringify(changes));
    }
  }
}
if(cmd==='audit')audit();
if(cmd==='tools')diagnose();
if(cmd==='rare')rare();

function failures(){
  const tally={}, examples={}, wins={}, actions={}, kits=['bell','guard'];
  for(const seed of seeds)for(const kit of kits)for(const [route] of paths.entries()) {
    const opts={seed,kit,route,version};
    const a=play({...opts,plan:'stop'}), b=play({...opts,plan:'zero'});
    const pick=name(a.fights[0].pick);
    wins[pick]??=[0,0,0];
    wins[pick][0]++;wins[pick][1]+=a.win;wins[pick][2]+=b.win;
    if(a.win&&!b.win) {
      const row=tally[b.at]??=[0,0,0,0,0];
      const dead=b.fights.at(-1);
      row[0]++;
      for(const [j,alt] of [{version:{...cfg,width:3}},{hand:'hold'},{hand:'fast'},{plan:'mix'}].entries()) {
        const y=play({...opts,...alt});
        row[j+1]+=y.win;
        if(y.win)examples[b.at]??=[opts,pick,j,dead.f.reason,dead.f.t,dead.f.foe];
      }
    }
    const t=b.fights[2];
    if(!t)continue;
    const c=actions[t.id]??=[0,0,0,0,0,0,0];
    const top=t.spec.items.find(p=>p.y===5);
    const only=battle({...t.spec,items:[top]},opponent(t.id,cfg),'base');
    c[0]++;c[1]+=t.f.win;c[2]+=t.f.win&&t.f.used.length>=2;
    c[3]+=only.win;c[4]+=t.f.win&&!only.win;
    c[5]+=!t.f.win&&only.win;c[6]+=t.f.win&&only.win&&t.f.left-only.left>=5;
  }
  console.log(JSON.stringify({tally,examples,wins,actions}));
}
if(cmd==='failures')failures();
