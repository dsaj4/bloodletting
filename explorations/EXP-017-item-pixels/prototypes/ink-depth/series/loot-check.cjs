'use strict';
const assert=require('node:assert/strict');
module.exports=async function check(page,{url,ready,snap,key,audio}){
  const link=name=>page.getByRole('link',{name,exact:true});
  const groups=[[17,35,21],[34,35,47],[17,34,28],[35,17,18],[35,34,53]];
  async function sample(i,original=false){
    await page.locator('#salvage').waitFor({timeout:10000});
    await ready('state.screen==="loot"&&!anim&&document.fonts.status==="loaded"');
    const values=await page.evaluate(()=>{
      const r=Voyage.run;
      const match=state.victory.gifts.every((id,k)=>BL.cards[r.loot[k]].id===id);
      return [r.report.win,r.stage,r.seed,match,r.loot.map(n=>BL.cards[n].tide),
        r.loot.map(n=>!!Voyage.forms.render(n,54).ink),r.stash.length];
    });
    assert.deepEqual(values,[true,'loot',[4820,487,9957,5764,3221][i],true,groups[i],
      [!original,!original,!original],3]);
    assert.equal(await page.locator('#salvage b').innerText(),String(i+1));
    assert.equal(await page.locator('[data-key^=pick]').count(),3);
    await page.mouse.move(1,1);
  }
  async function exit(tide){
    await ready('state.screen==="map"&&!anim&&!document.getElementById("salvage")');
    const result=await page.evaluate(()=>{
      const r=Voyage.run;
      return [r.stash.length,r.hero.items.length,r.gold,BL.cards[r.stash.at(-1).n].tide,r.path];
    });
    assert.deepEqual(result,tide?[4,9,12,tide,['1A']]:[3,8,17,28,['1A']]);
  }
  const direct=url.replace(/index\.html$/,'loot.html');
  if(!audio){
    await page.goto(direct);await sample(0);await snap('prizes');
    await link('返回标题').click();await page.waitForURL(url);
  }else await page.goto(url);
  await page.getByText('战利品预览',{exact:false}).first().click();
  await sample(0);
  await key('pick2');await ready('state.picked===2&&!anim');
  await key('lens');await ready('state.lens');
  assert.match(await page.locator('.reading').innerText(),/母鹈鹕/);
  await page.mouse.move(1,1);await snap('plaque');
  await page.keyboard.press('Escape');await page.keyboard.press('Escape');
  assert.ok(await page.evaluate(()=>state.picked===null&&!state.lens));
  await link('原画对照').click();await sample(0,true);
  await snap('wood');await link('墨绘对照').click();await sample(0);
  if(!audio){
    for(const i of [1,2,3,4,0]){
      await link('下一组').click();await sample(i);
      await snap('drop-'+(i+1));
    }
    await link('上一组').click();await sample(4);
    await page.keyboard.press('3');await ready('state.picked===2&&!anim');
    await key('claim');await exit(53);
    await page.setViewportSize({width:1024,height:576});
    await page.goto(direct);await sample(0);
    await key('coins');await ready('state.picked==="coins"&&!anim');
    await key('claim');await exit(0);
    await page.setViewportSize({width:1600,height:900});
    await page.goto(direct);await sample(0);
  }
  const pick=await page.locator('[data-key=pick0]').boundingBox();
  await page.mouse.move(pick.x+pick.width/2,pick.y+pick.height/2);
  await page.mouse.down();await page.mouse.move(800,751,{steps:10});
  await snap('carry');await page.mouse.up();await exit(17);
  console.log('Loot preview, seeded offers, comparison, plaque, chest and map passed',audio?'audio':'base');
};
