// Run from repo root with Node.js 24. Input is the pinned plain r1 build only.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const page=readFileSync(process.argv[2],'utf8');
assert.equal(createHash('sha256').update(page).digest('hex'),
  '04e291ada07c6f33d7626123693f2f120c3d87d92ee7ff7c572558219c77ad5b');
const start=page.indexOf('const BL =');
const end=page.indexOf('</script>',page.indexOf('Object.assign(B,{Run'));
assert(start>0 && end>start);
const source=page.slice(start,end).replace(/<\/script>\s*<script>/g,'');
const B=Function('module','location',"'use strict';\n"+source+'\nreturn BL;')(undefined,{search:''});
function play(choice,delay,invest,threshold=0,gap=.25){
  const r=new B.Run(24);
  const log=[];
  for(const id of ['1A','2B','3C','4B','5B','6C','7A','8A']){
    assert(r.enter(id));
    if(id==='7A'){
      assert(Math.abs(r.hero.hp-46.29)<1e-6&&r.hero.max===66);
      log.push([r.hero.hp,r.hero.max]);
      if(choice==='grow')assert(r.improve(0));
      else if(choice==='heal')assert(r.rest());
      else if(choice==='skip')assert(r.leave());
      else assert(r.refine(choice,choice===1?'shield':'hit'));
      continue;
    }
    if(id==='3C'){assert(r.rest());continue}
    if(id==='4B'){assert(r.improve(0));continue}
    if(id==='6C'&&invest)assert(r.refine(invest,invest===1?'shield':'hit'));
    if(id==='2B'||id==='6C'){assert(r.leave());continue}
    assert(r.start());
    const g=r.game,ready=new Map();
    let released=threshold===0,last=-Infinity;
    for(let i=1;i<=120*B.HZ&&!g.done;i++){
      g.advance(i/B.HZ);
      if(id==='8A'&&g.me.groups.some(a=>a.id===2&&a.v>=a.cap*threshold-1e-8))released=true;
      for(const a of g.me.groups){
        if(id==='8A'&&a.id===1&&!released)continue;
        if(g.done||!B.full(a)){ready.delete(a.id);continue}
        if(!ready.has(a.id))ready.set(a.id,i);
        if(i-ready.get(a.id)>=Math.round((id==='8A'?delay:.3)*B.HZ)&&i-last>=Math.ceil(gap*B.HZ)){
          assert(g.click(a.id));last=i;ready.delete(a.id);break;
        }
      }
    }
    assert(g.done);
    log.push([id,g.win,g.t,g.me.hp,g.foe.hp,g.me.ledger.absorbed,g.inputs.find(a=>a.uid===1)?.t]);
    if(id==='8A')break;
    assert(g.win);
    assert(r.settle());r.after();assert(r.reward(0));
  }
  return log;
}

const score=x=>+(x[3]-x[4]).toFixed(2);
console.log('boss delay ms,shop uid,fraction,control,grow,heal,lamp,shark,hammer,lamp absorbed,lamp first click');
for(const delay of [.3,.45]){
  for(const invest of [0,1,2,3]){
    for(const fraction of [0,.5,.75,1]){
      const results=['skip','grow','heal',1,2,3].map(choice=>play(choice,delay,invest,fraction).at(-1));
      assert(results.every(x=>x[0]==='8A'));
      assert.deepEqual(results[0],results[1]);
      console.log([delay*1000,invest,fraction,...results.map(score),...results[3].slice(5)].join(','));
    }
  }
}

// Local sensitivity check. These ticks are related scenarios, not independent players.
assert.equal(B.HZ,120);
console.log('shop uid,fraction,36..54 ticks (1=heal,2=lamp,3=both,0=neither)');
for(const invest of [0,1]){
  for(const threshold of [0,.5,.75,1]){
    const wins=[];
    for(let tick=36;tick<=54;tick++){
      const [heal,lamp]=['heal',1].map(c=>play(c,tick/B.HZ,invest,threshold).at(-1)[1]);
      wins.push(+heal+2*lamp);
    }
    console.log([invest,threshold,wins.join('')].join(','));
  }
}
