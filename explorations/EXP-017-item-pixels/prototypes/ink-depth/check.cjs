// Node 24, sharp, Playwright. Set INK_SHOTS to an output directory for review plates.
'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const {createHash}=require('node:crypto');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const sharp=require('sharp');
const series=process.argv.includes('--series');
const models=global.InkModels=series?require('./series/build.cjs').fitted():require('./mesh.js');
const ink=require('./render.js');
const file=name=>path.join(__dirname,name);
const hash=data=>createHash('sha256').update(data).digest('hex');
const keys=series?Object.keys(models):['bell','axe','crab','lamp','whale'];
const red=(r,g,b)=>r>110&&r>g*2&&r>b*1.5;

async function geometry(){
  for(const key of keys){
    const model=models[key],{cols,rows}=model,span=Math.max(cols,rows),n=span>1?324:216;
    const mx=n*(1-cols/span)/2,my=n*(1-rows/span)/2;
    const dir=Object.hasOwn(require('./mesh.js'),key)?'art/':'series/art/';
    const src=await sharp(file(dir+key+'.png')).ensureAlpha().raw().toBuffer({resolveWithObject:true});
    const texture={data:src.data,...src.info};
    const poses=new Set();
    for(let t=-27;t<=27;t++){
      const mesh=ink.project(key,'ink',t,n);
      for(const [a,b,c] of mesh)for(const [x,y,z] of [a,b,c]){
        assert.ok(x>mx&&x<n-mx-1&&y>my&&y<n-my-1&&Number.isFinite(z),key+' clipped at '+t);
      }
      const pixels=[0,.5,1].map(level=>{
        const data=ink.render(key,texture,'ink',t,level,n);
        if(level===1)poses.add(hash(data));
        let count=0,sum=0;
        for(let i=0;i<data.length;i+=4){
          if(data[i+3]>100&&red(data[i],data[i+1],data[i+2])){
            count++;sum+=Math.floor(i/4/n);
          }
        }
        return {count,y:sum/count};
      });
      const [a,b,c]=pixels;
      assert.ok(a.count<b.count&&b.count<c.count&&b.y>c.y,key+' glass at '+t);
    }
    assert.equal(poses.size,55);
    const thick=ink.project(key,'ink',0,n),flat=ink.project(key,'flat',0,n);
    const depth=faces=>faces.flatMap(([a,b,c])=>[a[2],b[2],c[2]]);
    assert.ok(Math.max(...depth(thick))-Math.min(...depth(thick))>n*.15);
    assert.ok(depth(flat).every(z=>z===0));
    console.log(key,model.parts.length,'parts',thick.length,'triangles',poses.size,'views × 3 fills');
  }
}

async function plates(){
  const {data,info}=await sharp(file('art/bottles.webp')).removeAlpha().raw().toBuffer({resolveWithObject:true});
  assert.deepEqual([info.width,info.height,info.channels],[1152,8064,3]);
  const regions={bell:[174,80,40,40],crab:[124,130,40,40],axe:[222,282,92,42],
    lamp:[224,129,40,88],whale:[68,231,130,42]};
  function patch(region,mode,water,q){
    const [x,y,w,h]=regions[region];
    const rows=[];
    let count=0;
    for(let i=0;i<h;i++){
      const off=3*((y+(3*water+q)*384+i)*info.width+x+384*mode);
      const row=data.subarray(off,off+w*3);
      rows.push(row);
      for(let j=0;j<row.length;j+=3)if(red(row[j],row[j+1],row[j+2]))count++;
    }
    return {id:hash(Buffer.concat(rows)),count};
  }
  for(let water=0;water<=6;water++){
    for(const key of keys){
      for(let mode=0;mode<3;mode++){
        const counts=[0,1,2].map(q=>patch(key,mode,water,q).count);
        assert.ok(counts[0]<counts[1]&&counts[1]<counts[2],key+' '+water+' '+mode+' '+counts);
        if(mode===2&&(water===0||water===6))console.log('ink',water?'submerged':'dry',key,counts);
      }
      for(let q=0;q<3;q++)assert.equal(new Set([0,1,2].map(m=>patch(key,m,water,q).id)).size,3);
    }
  }
  console.log('63 bottle plates',hash(fs.readFileSync(file('art/bottles.webp'))));
}

async function browserCheck(browser){
  const page=await browser.newPage({offline:true,viewport:{width:1600,height:900},deviceScaleFactor:1});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('requestfailed',r=>errors.push(r.url().slice(0,100)));
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url());});
  const choose=(name,value)=>page.locator('[data-'+name+'="'+value+'"]').click();
  const shot=async(name,type='jpeg')=>{
    if(!process.env.INK_SHOTS)return;
    await page.mouse.move(2,2);
    await page.evaluate(()=>document.fonts.ready);
    await page.waitForTimeout(270);
    await page.screenshot({type,quality:type==='jpeg'?94:undefined,fullPage:true,
      path:path.join(process.env.INK_SHOTS,'ink-five-'+name+(type==='jpeg'?'.jpg':'.png'))});
  };
  const fits=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.goto(pathToFileURL(file('index.html')).href);
  await page.waitForSelector('body[data-ready]');
  assert.equal(await page.locator('.display').count(),2);
  await shot('pair');
  await choose('mode','clay');
  assert.ok(await page.locator('#charge button').first().isDisabled());
  await shot('mesh');
  await choose('mode','flat');await choose('q',0);
  await choose('mode','ink');await choose('q',1);
  await shot('half');
  for(const key of ['lamp','whale']){
    await page.locator('.display[data-id='+key+']').click();
    await page.locator('#show.focus .display').click();
    assert.equal(await page.locator('.enlarged').count(),1);
    await page.keyboard.press('Escape');
  }
  await choose('page','gallery');await choose('q',2);
  assert.equal(await page.locator('.display').count(),5);
  await shot('group');
  const box=await page.locator('.display[data-id=axe]').boundingBox();
  await page.mouse.move(box.x+100,box.y+100);await page.mouse.down();
  await page.mouse.move(box.x+200,box.y+100,{steps:4});await page.mouse.up();
  assert.equal(await page.locator('#turn').inputValue(),'22');
  await page.locator('#zero').click();await page.locator('#swing').click();
  await page.waitForFunction(()=>Number(document.querySelector('#turn').value)>1);
  await page.locator('#swing').click();await page.locator('#zero').click();
  await page.locator('.display[data-id=bell]').click();
  await page.locator('#show.focus .display').click();
  assert.equal(await page.locator('.enlarged').count(),1);
  await page.keyboard.press('Escape');
  await choose('page','compare');
  for(const key of keys){
    await choose('key',key);
    for(let q=0;q<3;q++){
      await choose('q',q);
      await page.locator('#turn').press('Home');
      await page.locator('#turn').press('End');
      await page.locator('#zero').click();
    }
  }
  await choose('q',1);
  await page.locator('#turn').press('ArrowRight');
  await page.keyboard.press('End');
  await page.waitForFunction(()=>document.querySelector('[data-style="old"] canvas').width===480);
  await shot('turn');
  await choose('page','bottle');
  await page.setViewportSize({width:1840,height:948});
  await page.waitForFunction(()=>[...document.images].every(im=>im.complete&&im.naturalHeight===8064));
  for(let water=0;water<=6;water++){
    await choose('water',water);
    for(let q=0;q<3;q++){
      await choose('q',q);
      const views=await page.locator('.crop img').evaluateAll(els=>els.map(im=>
        [im.offsetLeft,im.offsetTop,im.width,im.height]));
      assert.deepEqual(views,[0,1,2].map(i=>[-600*i||0,-600*(water*3+q)||0,1800,12600]));
      assert.equal(await page.locator('.marks svg').count(),3);
    }
  }
  await page.locator('#hud').click();
  assert.equal(await page.locator('.marks svg').count(),0);
  await shot('wet','png');
  await choose('water',0);
  if(process.env.INK_SHOTS){
    await page.mouse.move(2,2);
    await page.locator('#rack article:last-child .frame').screenshot({
      path:path.join(process.env.INK_SHOTS,'ink-five-jar.png')});
  }
  await page.locator('#hud').click();
  await choose('q',1);await choose('water',2);
  await shot('battle','png');
  for(const key of keys){
    await page.locator('#rack article:last-child [data-id='+key+']').click();
    assert.equal(await page.locator('.lens:visible').count(),3);
    await choose('q',2);await choose('q',1);
    if(key==='whale')await shot('pixel','png');
    if(key==='lamp'){
      await choose('water',3);await shot('lamp','png');await choose('water',2);
    }
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.lens').count(),0);
  }
  for(const width of [1920,1366,1024,768,390,360]){
    await page.setViewportSize({width,height:860});
    await choose('page','bottle');await fits();
    assert.equal(await page.locator('.frame:visible').count(),width>1250?3:1);
    if(width<=1250)for(const mode of ['old','flat','ink']){
      await choose('jar',mode);assert.ok(await page.locator('#rack.'+mode).isVisible());
    }
    if(width<=480)for(const key of ['lamp','whale','axe']){
      await page.locator('#rack article:last-child [data-id='+key+']').click();
      const box=await page.locator('.lens:visible').boundingBox();
      assert.ok(box.x>=0&&box.x+box.width<=width, key+' lens clipped');
      await page.keyboard.press('Escape');
    }
    await choose('page','pair');await fits();
    await choose('page','gallery');await fits();
    await choose('page','compare');await fits();
  }
  assert.deepEqual(errors,[]);
  console.log('Offline interaction, charge, orbit, zoom, 21 bottle settings, 6 widths OK');
}

(async()=>{
  assert.equal(hash(fs.readFileSync(file('../battle/index.html'))),
    'aeb16bf57f6960a24163fd52138d44f082bad02139150b46ae512eb30c3c20af');
  await geometry();
  if(series)return;
  await plates();
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try{await browserCheck(browser);}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
