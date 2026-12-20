'use strict';
// Development-only verification. No network or local server is used by the folio.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs');
const sharp=require('sharp');
const ids=['lamp','crab','axe','bell','whale'];
const fills=['empty','half','full'];
const waters=['dry','low','half','full'];
// Compare overall framing across browser resampling and focus/hover changes.
async function framingChange(a,b){
  const project=img=>sharp(img).resize(64,64,{fit:'fill'}).greyscale().raw().toBuffer();
  const [x,y]=await Promise.all([project(a),project(b)]);
  return x.reduce((sum,value,index)=>sum+Math.abs(value-y[index]),0)/x.length;
}
async function verifySources(){
  for(const id of ids){
    assert.ok(fs.statSync(path.join(__dirname,id+'.blend')).size>10000);
    for(const [kind,size] of [['',1344],['-icon',344],['-orbit',2880]]){
      let prev=-1;
      for(const fill of fills){
        const file=path.join(__dirname,'plates',id+'-'+fill+kind+'.webp');
        const {data,info}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true});
        assert.deepEqual([info.width,info.height],[size,size]);
        const n=kind==='-orbit'?6:1,side=size/n,areas=new Array(n*n).fill(0);
        let red=0;
        for(let j=0;j<data.length;j+=4){
          if(data[j+3]<50)continue;
          const x=(j/4)%size,y=Math.floor(j/4/size);
          const slot=Math.floor(y/side)*n+Math.floor(x/side);
          areas[slot]++;
          if(x%side===0||x%side===side-1||y%side===0||y%side===side-1)
            throw Error(file+' cropped at '+x+','+y);
          if(kind==='-icon'&&((id==='lamp'&&(x<86||x>=258))||(id==='axe'&&(y<86||y>=258))||
            (id==='whale'&&(y<114||y>=230))))
            throw Error(file+' outside inventory crop');
          if(!slot&&data[j]>94&&data[j]>data[j+1]*3.2&&data[j]>data[j+2]*1.6)red++;
        }
        assert.ok(areas.every(count=>count>400),file);
        assert.ok(red>prev,file+' expected an increase in red area on the front plate');
        prev=red;
      }
    }
  }
  // Colour sample before glass compositing, not a player recognition score.
  for(const size of [62,86]){
    const counts=[];
    for(const fill of fills){
      const src=path.join(__dirname,'plates','crab-'+fill+'-icon.webp');
      const pixels=await sharp(src).resize(size,size).ensureAlpha().raw().toBuffer();
      let red=0,upper=0;
      for(let i=0;i<pixels.length;i+=4){
        if(pixels[i+3]>200&&pixels[i]>85&&pixels[i]>pixels[i+1]*3&&pixels[i]>pixels[i+2]*1.5){
          red++;
          if(i<size*size*2)upper++;
        }
      }
      counts.push({fill,red,upper});
    }
    assert.ok(counts[0].upper<counts[1].upper&&counts[1].upper<counts[2].upper);
    console.log('蟹壳',size,counts);
  }
}
async function verifyPage(browser){
  const page=await browser.newPage({offline:true,viewport:{width:1366,height:768}});
  const errors=[];
  page.setDefaultTimeout(4000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('requestfailed',r=>errors.push(r.url()));
  page.on('request',r=>{if(!r.url().startsWith('file:'))errors.push(r.url());});
  const click=s=>page.locator(s).click();
  const attr=(s,k='aria-pressed')=>page.locator(s).getAttribute(k);
  const ready=()=>page.waitForFunction(()=>![...document.querySelectorAll('[aria-busy=true]')].some(el=>el.clientWidth));
  const grab=async s=>{await page.mouse.move(0,0);await ready();return page.locator(s).screenshot();};
  const angle=()=>page.locator('output').innerText();
  const drag=async s=>{
    const {x,y,width,height}=await page.locator(s).boundingBox();
    await page.mouse.move(x+width*.4,y+height*.5);
    await page.mouse.down();await page.mouse.move(x+width*.7,y+height*.5,{steps:8});await page.mouse.up();
  };
  await page.goto(pathToFileURL(path.join(__dirname,'index.html')).href);
  const first=await grab('[data-id=lamp] button');
  await drag('[data-id=lamp] button');
  assert.ok(await page.locator('dialog').isHidden());
  assert.ok(await framingChange(await grab('[data-id=lamp] button'),first)>3);
  await click('footer [data-reset]');
  assert.ok(await framingChange(await grab('[data-id=lamp] button'),first)<1);
  await click('[data-id=crab] button');
  await ready();
  assert.ok(await page.locator('dialog').isVisible());
  await page.keyboard.press('ArrowRight');
  assert.equal(await angle(),'10°');
  await drag('#detail');
  assert.notEqual(await angle(),'10°');
  await click('aside [data-reset]');
  for(const id of ids){
    await click('[data-pick='+id+']');
    assert.equal(await attr('#model','href'),id+'.blend');
    await page.locator('#orbit input').press('End');
    assert.equal(await angle(),'350°');
    for(const fill of fills){
      await click('aside [data-fill='+fill+']');await ready();
      assert.equal(await angle(),'350°');
      assert.equal(await attr('header [data-fill='+fill+']'),'true');
    }
    await click('aside [data-reset]');
    const front=await grab('#detail');
    await click('.zoom');
    assert.ok(await framingChange(await grab('#detail'),front)>5);
    await drag('#detail');
    await click('.zoom');
    assert.equal(await attr('.zoom'),'false');
    assert.ok(await framingChange(await grab('#detail'),front)<1);
    await click('aside [data-spin]');
    await page.waitForFunction(()=>document.querySelector('output').value!=='0°');
    await click('aside [data-reset]');
    assert.equal(await angle(),'0°');
  }
  await page.keyboard.press('Escape');
  await click('[data-mode=cuts]');
  assert.equal(await page.locator('.grid img').count(),ids.length*fills.length);
  for(const id of ids){
    for(const [i,fill] of fills.entries()){
      await page.locator('[data-cut='+id+']').nth(i).click();
      assert.equal(await attr('aside [data-fill='+fill+']'),'true');
      assert.equal(await attr('#model','href'),id+'.blend');
      await click('.close');
    }
  }
  await click('[data-mode=jars]');
  const states=new Set();
  for(const size of [86,62]){
    await click('[data-size="'+size+'"]');
    for(const water of waters){
      await click('[data-water='+water+']');
      for(const fill of fills){
        await click('header [data-fill='+fill+']');
        const after=await grab('#after');
        assert.equal(await page.locator('#after').evaluate(c=>c.clientWidth),4*size+8);
        assert.ok(!(await grab('#before')).equals(after));
        states.add(after.toString('base64'));
      }
    }
  }
  assert.equal(states.size,24);
  for(const width of [1366,960,740,390,320]){
    await page.setViewportSize({width,height:760});
    for(const mode of ['gallery','cuts','jars','wood']){
      await click('[data-mode='+mode+']');await ready();
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),mode+' overflow at '+width);
    }
    await click('[data-id=axe] button');
    assert.equal(await attr('#model','href'),'axe.blend');
    assert.ok(await page.locator('dialog').evaluate(d=>d.scrollWidth<=d.clientWidth),'dialog '+width);
    await click('.close');
  }
  assert.deepEqual(errors,[]);
}
(async()=>{
  await verifySources();
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try{await verifyPage(browser);}finally{await browser.close();}
  console.log('通过 · 15 张正面、15 张瓶内专图、540 帧，断网检视、拖转、缩放、十五格跳转、24 组双瓶和五档屏宽。');
})().catch(err=>{console.error(err);process.exitCode=1;});
