'use strict';
const assert=require('node:assert/strict');
const {mixed}=require('./start.cjs');
module.exports=async function battle(page,{url,ready,snap,key,verifyImages}){
  await page.goto(url);
  await page.getByText('修订五器',{exact:false}).first().click();
  await page.waitForURL(u=>u.searchParams.has('five'));
  await page.getByText('新器同瓶',{exact:false}).first().click();
  await page.waitForURL(u=>!u.searchParams.has('five'));
  await page.getByText('先行整备').click();
  await page.waitForURL(u=>u.searchParams.has('desk'));
  await ready("typeof state!=='undefined'&&state.screen==='arrange'&&!anim&&Voyage.forms.render(EbbItems.n(21),54).ink");
  assert.deepEqual(await page.evaluate(()=>Voyage.run.hero.items.map(p=>[BL.cards[p.n].tide,p.x,p.y])),mixed);
  await verifyImages(page,12);
  await snap('family-desk');
  await key('VSL-0021~1','right');
  await ready('!anim&&state.units.find(p=>p.uid===1).r===1');
  await snap('family-turn');
  await key('undo');
  await ready('!anim&&state.units.every(p=>!p.r)');
  await key('flow');
  await ready('Bench.flow.me?.t>=4');
  await snap('family-flow');
  for(const side of [-1,1]){
    await page.goto(url+'?seed=24');
    await page.locator('#enter').click();
    await ready('Voyage.run.game?.t>.3');
    const frame=await page.locator('#duel').elementHandle().then(e=>e.contentFrame());
    const positions=await frame.evaluate(()=>{
      const l=Art.layout(Game.run.game.me,0);
      return [[3,4.5],[2,3],[4,3],[3,2],[5,1.5]].map(([x,y])=>[l.X(x),l.Y(y)]);
    });
    const click=async uid=>{
      const before=await page.evaluate(()=>Voyage.run.game.inputs.length);
      await page.mouse.click(...positions[uid-1]);
      await ready('Voyage.run.game.inputs.length>'+before);
      assert.equal(await page.evaluate(()=>Voyage.run.game.inputs.at(-1).uid),uid);
      await page.mouse.move(0,0);
    };
    assert.equal(await page.evaluate(()=>Voyage.run.game.me.groups.length),5);
    if(side<0){
      await ready('Voyage.run.game.t>1.3');
      await snap('family-half');
      await ready('Voyage.run.game.t>7.2');
      await click(2);
    }else{
      await ready('Voyage.run.game.t>9');
      await snap('family-live');
      await ready('BL.full(Voyage.run.game.me.byId[4])');
      await click(4);
      await page.waitForTimeout(160);
      await click(3);
    }
    await ready('Voyage.run.game.me.byId[1].beak==='+side);
    const arrow=frame.locator('#ink .mouth');
    await arrow.waitFor({timeout:2500});
    assert.equal(await arrow.first().textContent(),side<0?'◀':'▶');
    assert.equal(await page.evaluate(()=>Voyage.run.game.me.flow.rates[Voyage.run.game.me.byId[1].beak<0?2:3]),2);
    await snap(side<0?'family-left':'family-right');
    await click(1);
    assert.equal(await page.evaluate(()=>Voyage.run.game.me.byId[1].beak),0);
    await arrow.first().waitFor({state:'hidden',timeout:2000});
    if(side<0)continue;
    await page.waitForTimeout(180);
    await click(2);
    await ready('BL.full(Voyage.run.game.me.byId[1])||Voyage.run.game.done');
    await click(1);
    await ready('!Voyage.fighting&&state.screen==="loot"&&!anim');
    const result=await page.evaluate(()=>{
      const r=Voyage.run.report,copy=new BL.Run(24);
      copy.enter('1A');copy.start();
      for(const {t,uid} of Voyage.run.game.inputs){copy.game.advance(t);copy.game.click(uid);}
      copy.game.advance(40);copy.settle();
      const fires=r.events.filter(e=>!e.side&&e.type==='fire');
      return {win:r.win,match:JSON.stringify(r.events)===JSON.stringify(copy.report.events),
        sequence:fires.map(e=>e.uid),chosen:fires.find(e=>e.uid===1)?.notes};
    });
    console.log('family',result);
    assert.ok(result.win&&result.match);
    assert.deepEqual(result.sequence,[4,3,1,2,1]);
    assert.ok(result.chosen.includes('择食右'));
    await snap('family-loot');
  }
};
