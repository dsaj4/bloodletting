'use strict';
// node check.cjs <read-only source checkout> [--audio] [--sweep]
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const {code,digest,read,entries,inputs}=require('./build.cjs');
const groups=require('./drops.json');
const audio=process.argv.includes('--audio'),sweep=process.argv.includes('--sweep');
const [file,source,sha]=inputs[+audio],html=read(file);
const url=pathToFileURL(path.join(__dirname,file)).href;
const full={width:1600,height:900},small={width:1024,height:576};
const sourceBytes=fs.readFileSync(path.resolve(process.argv[2],source));
assert.equal(digest(sourceBytes),sha);
const clean=html.replace('<script>\n'+code()+'\n</script>\n','').replace(/InkRelics\.install\(.+\);\n/,'');
assert.ok(clean===sourceBytes.toString().replace(/^ +$/gm,''),'Unexpected changes outside the two insertions');
const cards=entries(clean);
assert.deepEqual([...new Set(groups.flatMap(row=>row.slice(1)))].sort((a,b)=>a-b),cards.map(c=>c.tide));

async function test(page){
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
  page.on('requestfailed',r=>errors.push(r.url().slice(0,120)));
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url());});
  const ready=condition=>page.waitForFunction(condition,null,{timeout:22000});
  const key=(k,button='left')=>page.locator('[data-key="'+k+'"]').first().click({button});
  const snap=async name=>{
    if(process.env.BATTLE_SHOTS&&!audio){
      if(name!=='inspect')await page.mouse.move(1,1);
      await page.screenshot({path:path.join(process.env.BATTLE_SHOTS,'ink-library-'+name+'.png')});
    }
  };
  const nav=name=>page.getByRole('link',{name,exact:true}).click();
  const front=()=>ready('document.querySelector("#folio .casting")?.dataset.mode==="detail"');
  const arrange=()=>ready('typeof state!=="undefined"&&state.screen==="arrange"&&!anim&&Voyage.forms.render(EbbItems.n(15),54).ink');
  const list=page.locator('#folio section button');

  await page.goto(audio?url+'?gallery=20':url.replace('index.html','catalog.html'));
  await front();
  await snap('catalog');
  const verified=await page.evaluate(groups=>{
    const seen=[];
    for(const v of EbbItems.list){
      const p=Voyage.forms.render(v.n,54,.05,false);
      if(!p.ink||p.cell!==54||!Voyage.forms.render(v.n,88,.067,v.wide).ink)throw Error(v.name);
      const a=p.paint(0).toDataURL(),b=p.paint(1).toDataURL(),w=p.paint(1,true).toDataURL();
      if((a===b)!==v.relic||w===b)throw Error('progress '+v.name);
      const award=groups.find(row=>row.slice(1).includes(v.tide));
      if(!award)throw Error('no reward '+v.name);
      seen.push(v.tide);
    }
    return seen;
  },groups);
  assert.deepEqual(verified,cards.map(c=>c.tide));
  await page.setViewportSize(small);
  await snap('small');
  for(const v of cards){
    await page.locator('[data-item="'+v.id+'"]').click();
    await front();
    const info=await page.evaluate(()=>{
      const q=s=>document.querySelector('#folio '+s);
      const can=q('.gauge'),box=can.getBoundingClientRect();
      const left=(can.width-box.width)/2,top=(can.height-box.height)/2;
      const data=can.getContext('2d').getImageData(0,0,can.width,can.height).data;
      let cut=0;
      for(let i=3;i<data.length;i+=4){
        const x=(i>>2)%can.width,y=Math.floor((i>>2)/can.width);
        if(data[i]>100&&(x<left||y<top||x>=can.width-left||y>=can.height-top))cut++;
      }
      return [q('h2').textContent,q('[data-go=bag]').search,q('[data-go=reward]').search,
        cut,q('footer').getBoundingClientRect().bottom<=innerHeight];
    });
    const seed=groups.find(row=>row.slice(1).includes(v.tide))[0];
    assert.deepEqual(info,[v.name,'?seed=24&desk=1&item='+v.id,'?loot=1&seed='+seed,0,true],v.name+JSON.stringify(info));
  }
  console.log('56 bottle, wet, zoom, both navigation paths and 1024 × 576 passed');
  await page.setViewportSize(full);
  for(const [kind,n] of [['new',48],['relic',15],['vessel',41],['all',56]]){
    await page.locator('[data-kind='+kind+']').click();assert.equal(await list.count(),n);
    if(kind==='relic'){await front();await snap('relics');}
  }
  const search=page.locator('#folio input[type=search]');
  await search.fill('哑水雷');assert.equal(await list.count(),1);
  await front();await page.locator('#turn').fill('24');await page.locator('#immerse').check();
  await page.locator('#charge').fill('50');
  assert.equal(await page.locator('#folio .angle').innerText(),'+24°');
  await page.locator('#folio .angle').click();await front();
  await nav('放进整备');await arrange();
  assert.ok(await page.evaluate(()=>Voyage.run.hero.items.some(p=>BL.cards[p.n].tide===20)));
  await snap('desk');
  await page.goto(url+'?shelf=1');
  await ready('document.getElementById("ebbShelf")?.open&&Voyage.forms.render(EbbItems.n(20),54).ink');
  for(const [type,n] of [['V',41],['R',15]]){
    await page.locator('#ebbShelf [data-type='+type+']').click();
    assert.equal(await page.locator('#ebbList button').count(),n);
  }
  await page.locator('#ebbClose').click();
  await page.getByText('水退花开  ·  新作试摆',{exact:false}).first().click();
  await arrange();await snap('bloom');
  await key('flow');await ready('Bench.flow.me?.t>=3');await snap('flow');
  await page.goto(url+'?kit=bloom&desk=1&seed=24');await arrange();
  await key('ready');await ready('state.screen==="map"&&!anim');await key('1A');
  await ready('Voyage.run.game?.t>1.2');
  const frame=await page.locator('#duel').elementHandle().then(e=>e.contentFrame());
  const positions=await frame.evaluate(()=>{
    const l=Art.layout(Game.run.game.me,0);
    return [[2.5,5],[4,1],[1,1]].map(([x,y])=>[l.X(x),l.Y(y)]);
  });
  await snap('filling');
  await page.mouse.move(...positions[2]);await page.mouse.down({button:'right'});
  const strip=frame.locator('.focusStrip');
  await strip.waitFor({timeout:5000});
  assert.match(await strip.innerText(),/白蟹兰/);
  await snap('inspect');await page.mouse.up({button:'right'});await page.mouse.move(0,0);
  await ready('Voyage.run.game.t>11.4&&Voyage.run.game.me.groups.every(g=>BL.full(g))');
  await snap('fight');
  for(const pos of positions.slice(0,2)){
    await page.mouse.click(...pos);await page.waitForTimeout(220);
  }
  assert.deepEqual(await page.evaluate(()=>Voyage.run.game.inputs.map(e=>e.uid)),[1,2]);
  await snap('release');
  console.log('Bloom kit, flow, inspection, fill and release passed');

  async function offer(i,original=false){
    await ready('document.getElementById("salvage")&&state.screen==="loot"&&!anim');
    const row=await page.evaluate(()=>{
      const r=Voyage.run;
      return [r.report.win,r.seed,r.loot.map(n=>BL.cards[n].tide),r.loot.map(n=>!!Voyage.forms.render(n,54).ink),
        state.victory.gifts.every((id,k)=>BL.cards[r.loot[k]].id===id)];
    });
    assert.deepEqual(row,[true,groups[i][0],groups[i].slice(1),Array(3).fill(!original),true]);
    assert.equal(await page.locator('#salvage b').innerText(),String(i+1));
  }
  async function exit(id){
    await ready('state.screen==="map"&&!anim&&!document.getElementById("salvage")');
    const result=await page.evaluate(()=>{
      const r=Voyage.run;
      return [r.stash.length,r.hero.items.length,r.gold,BL.cards[r.stash.at(-1).n].tide,r.path];
    });
    assert.deepEqual(result,id?[4,9,12,id,['1A']]:[3,8,17,28,['1A']]);
  }
  await page.goto(url+'?gallery=20');await front();
  await nav('查看战利品');await offer(0);
  await snap('loot');await key('pick2');await ready('state.picked===2&&!anim');
  await key('lens');await ready('state.lens');
  assert.match(await page.locator('.reading').innerText(),/刀叶盐菊/);
  await snap('plaque');
  await page.keyboard.press('Escape');await page.keyboard.press('Escape');
  await nav('原画对照');await offer(0,true);
  await nav('墨绘对照');await offer(0);
  if(sweep){
    for(let i=1;i<groups.length;i++){await nav('下一组');await offer(i);}
    await nav('下一组');await offer(0);
  }
  await nav('上一组');await offer(31);
  await key('coins');await ready('state.picked==="coins"&&!anim');await key('claim');await exit(0);
  await page.goto(audio?url+'?loot=1&seed='+groups[0][0]:url.replace('index.html','loot.html'));
  await offer(0);
  const pick=await page.locator('[data-key=pick0]').boundingBox();
  await page.mouse.move(pick.x+pick.width/2,pick.y+pick.height/2);await page.mouse.down();
  await page.mouse.move(800,751,{steps:10});await page.mouse.up();await exit(20);
  console.log(file,'loot, comparison, gold, drag and map passed',sweep?'all 32 groups':'first/last');
  if(process.argv.includes('--replay')){
    const verifyImages=async(p,count)=>{
      const views=await p.evaluate(()=>Voyage.run.hero.items.flatMap(({n})=>
        (BL.cards[n].wide?[false,true]:[false]).map(turn=>{
          const plate=Voyage.forms.render(n,54,.05,turn);
          return plate.ink&&plate.paint(.5).toDataURL()!==plate.paint(1).toDataURL();
        })));
      assert.deepEqual(views,Array(count).fill(true));
    };
    await require('../battle.cjs')(page,{url,ready,snap,key,verifyImages});
  }
  assert.deepEqual(errors,[]);
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try{
    const page=await browser.newPage({offline:true,viewport:full,reducedMotion:audio?'no-preference':'reduce'});
    await test(page);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
