'use strict';
const {chromium}=require('playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const sharp=require('sharp');
const poses=require('./plates/positions.json');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../../../.tmp/ink/hearts'));
const source=pathToFileURL(path.join(__dirname,'index.html')).href;
async function check(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try{
    fs.mkdirSync(root,{recursive:true});
    const page=await browser.newPage({offline:true,viewport:{width:1500,height:1230}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>errors.push(r.url()));
    page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url());});
    const decode=()=>page.evaluate(async()=>{
      await document.fonts.ready;
      await Promise.all([...document.querySelectorAll('#board img,dialog[open] img')].map(i=>i.decode()));
    });
    const shot=async file=>{await page.mouse.move(0,0);await decode();await page.screenshot({path:path.join(root,file+'.png'),fullPage:true});};
    await page.goto(source);await shot('heart-proposals');
    const cells=page.locator('.tile');
    for(const mode of ['right','left','face','clay','battle']){
      await page.locator('[data-view='+mode+']').click();await decode();
      const count=mode==='battle'?12:9;
      assert.equal(await cells.count(),count);
      if(mode==='battle')await shot('heart-compare');
      for(let i=0;i<count;i++){
        await cells.nth(i).click();await decode();
        assert.equal(await page.locator('dialog[open]').count(),1);
        const a=await cells.nth(i).locator('img').getAttribute('src');
        assert.equal(await page.locator('#full').getAttribute('src'),a.replace('-'+mode+'.webp','-scene.webp'));
        await page.keyboard.press('Escape');
      }
    }
    await cells.first().click();
    await page.keyboard.press('ArrowDown');await page.keyboard.press('ArrowRight');await page.keyboard.press('ArrowRight');
    await decode();assert.equal(await page.locator('#full').getAttribute('src'),'plates/ivory1-scene.webp');
    await page.locator('.close').click();
    for(const [width,height] of [[1600,900],[1024,576],[390,844]]){
      await page.setViewportSize({width,height});
      for(const mode of ['face','battle']){
        await page.locator('[data-view='+mode+']').click();await decode();
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width+mode);
        await cells.nth(2).click();await decode();
        assert.ok(await page.evaluate(()=>document.querySelector('#full').getBoundingClientRect().width<=innerWidth));
        await page.keyboard.press('Escape');
      }
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
  let ports=0;
  for(const [key,pieces] of Object.entries(poses.rows))for(const [n,spec] of pieces.entries()){
    assert.equal(spec.drains.length,n===1?2:1);
    const {data,info}=await sharp(path.join(__dirname,'plates',key+n+'-scene.webp')).removeAlpha().raw().toBuffer({resolveWithObject:true});
    assert.equal(info.width,1600);assert.equal(info.height,900);
    for(const [i,[x,y]] of spec.drains.entries()){
      assert.ok(Math.abs(x-(n===1?(i?13.3:-13.3):0))<.01&&y===58.5);
      const px=Math.round(453.375+x*4.1125);
      for(let row=237;row<247;row++){
        const reds=[-2,-1,0,1,2].map(o=>data[(row*1600+px+o)*3]);
        assert.ok(Math.max(...reds)>85,key+n+' contact');
      }
      ports++;
    }
  }
  console.log('9 casts, 48 view links, 12 scenes,',ports,'aligned outlets, 3 viewport sizes, offline');
}
check().catch(e=>{console.error(e);process.exitCode=1;});
