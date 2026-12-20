// Node 24 + Playwright. Run from a checkout, with or without the local sound bank.
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const audio=process.argv.includes('--audio');
const series=process.argv.includes('--series');
const base=series?path.join(__dirname,'../series'):__dirname;
const html=path.join(base,audio?'play.html':'index.html');
const url=pathToFileURL(html).href;
const trial=series?url+'?five=1&seed=24':url+'?seed=24';
const digest=s=>createHash('sha256').update(s).digest('hex');
const core='8eab16e22c6a117b99e2ba6ad4c701693945d076b2cf6cc53588b03240138c9e';
const duel=audio?'6b52b29797ef7ebb6385e617083b8aba25239691bc72ed8e47fa1feca8e268f0':
  '5795c280e42a497fc03d416ce798c89672ad87086e1679fd3cc4ace83cc15795';
function verifySource(){
  const raw=fs.readFileSync(html,'utf8').replace(/\r\n/g,'\n');
  const scripts=[...raw.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
  const start=scripts.findIndex(s=>s.includes('const BL = ('));
  assert.equal(digest(scripts.slice(start,start+3).join('\n')),core,'cards / engine / run');
  assert.equal(digest(JSON.parse(raw.match(/const DuelSheet=(.+?);\s*<\/script>/)[1])),duel,'duel scene');
  const live=series?require('../series/build.cjs').code():fs.readFileSync(path.join(__dirname,'live.js'),'utf8').replace(/\r\n/g,'\n');
  assert.ok(raw.includes(live));
  const original=raw.replace('<script>\n'+live+'\n</script>\n','').replace(/InkRelics.install\(.+\);\n/,'');
  // Normalised source page after removing just the two insertions.
  const expected=audio?'cc753694148927804da6bcad81c8dab9cbdf77a9970c486ea529e049924a593c':
    'd3579b37701c028126ffb5722892540c33162911afeeaddb951d5bfc5ad3dba6';
  assert.equal(digest(original),expected,'Only the two insertions are allowed');
}
async function verifyImages(page,count=8){
  const list=await page.evaluate(()=>{
    function pixels(c){
      const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
      let red=0,y=0,sum=0;
      for(let j=0;j<d.length;j+=4){
        if(d[j+3]>80&&d[j]>85&&d[j]>d[j+1]*2&&d[j]>d[j+2]*1.45){
          red++;y+=Math.floor(j/4/c.width);
        }
        sum+=d[j]+2*d[j+1]+d[j+2];
      }
      return [red,red?y/red:0,sum];
    }
    const checks=[];
    for(const p of Voyage.run.hero.items){
      const v=BL.cards[p.n];
      for(const turn of v.wide?[false,true]:[false]){
        const view=Voyage.forms.render(p.n,54,.05,turn,.21);
        if(!view.ink)throw Error('Missing stamp for '+v.name);
        const states=Array.from({length:55},(_,i)=>pixels(view.paint(i/54,false)));
        const wet=pixels(view.paint(.5,true))[2];
        const orbit=[0,1.57].map(a=>pixels(Voyage.engraved(v.id,a))[2]);
        checks.push([v.name,turn,states[0][0],states[27][0],states[54][0],
          states[27][1]>states[54][1],new Set(states.map(x=>x[2])).size,
          wet!==states[27][2],orbit[0]!==orbit[1]]);
      }
    }
    return checks;
  });
  console.log('空、半、满腔红色像素及过渡档数',list.map(a=>[...a.slice(0,5),a[6]]));
  assert.equal(list.length,count);
  for(const [name,turned,a,b,c,lower,count,wet,orbit] of list){
    assert.ok(a<b&&b<c&&lower&&count===55&&wet&&orbit,name+(turned?' 竖转':'')+' 腔体检查');
  }
}
async function test(page){
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('requestfailed',r=>errors.push(r.url().slice(0,120)));
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url());});
  const ready=condition=>page.waitForFunction(condition,null,{timeout:45000});
  const key=(k,button='left')=>page.locator('[data-key="'+k+'"]').first().click({button});
  const snap=async name=>{
    if(process.env.BATTLE_SHOTS)await page.screenshot({
      path:path.join(process.env.BATTLE_SHOTS,(audio?'mix-':'base-')+name+'.png')
    });
  };
  if(series&&process.argv.includes('--loot')){
    await require('../series/loot-check.cjs')(page,{url,ready,snap,key,audio});
    assert.deepEqual(errors,[]);return;
  }
  if(series)await require('../series/battle.cjs')(page,{url,ready,snap,key,verifyImages});
  await page.goto(trial);
  await page.getByText('原画对照',{exact:false}).first().click();
  await page.waitForURL(u=>u.searchParams.has('wood'));
  assert.equal(await page.evaluate(()=>!!Voyage.forms.render(EbbItems.n(34),54).ink),false);
  await page.getByText('墨绘加厚',{exact:false}).first().click();
  await page.waitForURL(u=>!u.searchParams.has('wood'));
  await page.getByText('先行整备').click();
  await page.waitForURL(u=>u.searchParams.has('desk'));
  await ready("state.screen==='arrange'&&!anim");
  await ready('document.fonts.status==="loaded"');
  await ready('Voyage.forms.render(EbbItems.n(34),54).ink');
  const ids=series?[34,47,18,53,28,17,21,35]:[34,47,18,53,28];
  assert.ok(await page.evaluate(ids=>EbbItems.list.every(v=>
    !!Voyage.forms.render(v.n,54).ink===ids.includes(v.tide)),ids));
  await verifyImages(page);
  for(const [id,uid] of [['0053',4],['0028',5],['0018',3]]){
    await key('VSL-'+id+'~'+uid,'right');
    await ready('!anim&&state.units.find(p=>p.uid==='+uid+').r===1');
    if(uid===4)await snap('turned');
    await key('undo');
    await ready('!anim&&state.units.every(p=>!p.r)');
  }
  await key('flow');
  await ready('Bench.flow.me?.t>=2.25');
  await snap('bench');
  await page.goto(url+'?kit=last&seed=24');
  assert.deepEqual(await page.evaluate(()=>Voyage.run.hero.items.map(p=>BL.cards[p.n].tide)),[53,54,118,55]);
  await page.goto(trial);
  await ready('document.fonts.status==="loaded"&&Front.active');
  await page.waitForTimeout(500);
  await snap('title');
  await page.locator('#enter').click();
  await page.waitForSelector('#duel',{timeout:30000});
  await ready('Voyage.run.game?.t>1');
  assert.deepEqual(await page.evaluate(()=>[Voyage.run.node.id,Voyage.run.game.me.groups.length,
    ...Voyage.run.hero.items.map(p=>BL.cards[p.n].tide)]),['1A',5,34,47,18,53,28]);
  const duelFrame=await page.locator('#duel').elementHandle().then(e=>e.contentFrame());
  const pt=(x,y)=>duelFrame.evaluate(([x,y])=>{
    const l=Art.layout(Game.run.game.me,0);return [l.X(x),l.Y(y)];
  },[x,y]);
  await page.mouse.move(...await pt(2,2));
  await page.mouse.down({button:'right'});
  const focus=duelFrame.locator('.focusStrip');
  await focus.waitFor({timeout:5000});
  assert.match(await focus.innerText(),/鲸落/);
  assert.match(await focus.innerText(),/造成 25 点伤害/);
  await snap('inspect');
  await page.mouse.up({button:'right'});
  await page.mouse.move(0,0);
  const positions=await Promise.all([[2,4],[4,4],[3,5],[4,1]].map(([x,y])=>pt(x,y)));
  await ready('Voyage.run.game.t>=11.4');
  const levels=await page.evaluate(()=>Voyage.run.game.me.groups.map(g=>g.v));
  assert.deepEqual(levels.slice(0,3),[4,4,8]);
  assert.ok(levels[3]>5&&levels[4]>1);
  console.log('battle',await page.evaluate(()=>Voyage.run.game.t));
  await snap('battle');
  for(const pos of positions.slice(0,3)){
    await page.mouse.click(...pos);
    await page.waitForTimeout(170);
  }
  assert.ok(await page.evaluate(()=>Voyage.run.game.me.groups.slice(0,3).every(g=>!BL.full(g))));
  await page.mouse.move(0,0);
  await snap('release');
  assert.ok(await page.evaluate(()=>Voyage.run.game.me.byId[5].sub),'axe should be submerged');
  await ready('BL.full(Voyage.run.game.me.byId[5])||Voyage.run.game.done');
  await page.mouse.click(...positions[3]);
  await ready('!Voyage.fighting&&state.screen==="loot"&&!anim');
  const result=await page.evaluate(()=>{
    const r=Voyage.run.report;
    // Replay the same legal mouse inputs in a separate instance of the pinned engine.
    const run=new BL.Run(24);
    run.enter('1A');run.start();
    for(const {t,uid} of Voyage.run.game.inputs){run.game.advance(t);run.game.click(uid);}
    run.game.advance(40);run.settle();
    const hits=r.events.filter(e=>!e.side&&e.type==='fire').map(e=>[e.uid,e.hit]);
    return {win:r.win,left:r.left,hits,match:JSON.stringify(r.events)===JSON.stringify(run.report.events)};
  });
  console.log(path.basename(html),'1A',levels,result);
  assert.ok(result.win&&result.match);
  assert.deepEqual(result.hits,[[2,0],[3,11],[1,3],[5,14]]);
  await snap('loot');
  if(!audio){
    // Enter the actual gallery link with no fixture parameters. Hold the
    // upstream three full so that all overflow goes to the long vessel.
    if(series)await page.goto(url+'?five=1');
    else{
      await page.goto(pathToFileURL(path.join(__dirname,'../index.html')).href);
      await page.getByRole('link',{name:'五器开战'}).click();
    }
    await page.waitForURL(series?url+'?five=1':url);
    await page.locator('#enter').click();
    await ready('Voyage.run.game?.t>1');
    const frame=await page.locator('#duel').elementHandle().then(e=>e.contentFrame());
    const whale=await frame.evaluate(()=>{
      const l=Art.layout(Game.run.game.me,0);return [l.X(2),l.Y(2)];
    });
    await ready('BL.full(Voyage.run.game.me.byId[4])||Voyage.run.game.done');
    await page.mouse.click(...whale);
    await ready('Voyage.run.report&&state.screen==="loot"');
    const hit=await page.evaluate(()=>Voyage.run.report.events.find(e=>!e.side&&e.type==='fire'&&e.uid===4)?.hit);
    assert.equal(hit,25);
    console.log('Gallery → 1A → whale',hit);
  }
  assert.deepEqual(errors,[]);
}
(async()=>{
  verifySource();
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try{
    const page=await browser.newPage({offline:true,viewport:{width:1600,height:900},
      reducedMotion:audio?'no-preference':'reduce'});
    await test(page);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
