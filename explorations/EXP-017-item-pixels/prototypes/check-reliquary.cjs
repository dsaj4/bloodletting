'use strict';
// Authoring check only. The offline table itself doesn't depend on Playwright.
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');

function checkGeometry() {
  let plates=0, poses=0;
  function check(ok,msg) { if(!ok) throw new Error(msg); }
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  for(const [name,item] of Object.entries(Relics)) {
    const [yaw,pitch]=item.pose;
    const {points,faces}=item.mesh;
    check(points.every(p=>p.every(Number.isFinite)),name+' 坐标');
    check(faces.every(f=>f.slice(4).every(Number.isFinite)),name+' 法线');
    for(const cell of [62,86]) {
      const width=cell*item.cells;
      const view=Impression.project(item,width,cell,cell,yaw,pitch);
      for(const finish of ['planes','carved']) {
        let last=-1,mask;
        for(const fill of [0,.5,1]) {
          Impression.print(canvas,view,finish,fill);
          const data=ctx.getImageData(0,0,width,cell).data;
          let red=0,alpha='';
          for(let i=0;i<data.length;i+=4) {
            const a=data[i+3],x=i/4%width,y=Math.floor(i/4/width);
            check(a===0 || a===255,name+' 半透明边缘');
            check(!a || (x>0 && x<width-1 && y>0 && y<cell-1),name+' 占格留边');
            alpha+=a?'1':'0';
            if(data[i]>84 && data[i]>data[i+1]*3 && data[i]>data[i+2]*1.5) red++;
          }
          mask??=alpha;
          check(mask===alpha && red>last,name+' 各档腔体面积与外形');
          last=red; plates++;
        }
      }
    }
    for(const tilt of [pitch,-65,65]) {
      let scale;
      const views=[];
      for(let angle=0;angle<360;angle+=15) {
        const view=Impression.project(item,220,104,88,yaw+angle,tilt,true);
        scale??=view.scale;
        check(scale===view.scale,name+' 旋转缩放');
        const {mat,depth}=view;
        check(mat.some(Boolean) && mat.every((m,k)=>!m || Number.isFinite(depth[k])),name+' 可见面');
        views.push(mat.join(','));
        poses++;
      }
      // Opposite views can match under the symmetric bell if the enamel is occluded.
      check(views.every((v,i)=>v!==views[(i+1)%views.length]),name+' 相邻角度');
      if(tilt===pitch) check(views[0]!==views[12],name+' 正背面');
    }
  }
  return {plates,poses};
}

async function checkTable(browser) {
  const page=await browser.newPage({offline:true,viewport:{width:1366,height:768}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('requestfailed',req=>errors.push(req.url()));
  page.on('request',req=>{ if(!req.url().startsWith('file:')) errors.push(req.url()); });
  const press=sel=>page.locator(sel).click({timeout:3000});
  const image=sel=>page.locator(sel).evaluate(c=>c.toDataURL());
  const angle=()=>page.locator('#degrees').textContent();
  await page.goto(pathToFileURL(path.join(__dirname,'reliquary.html')).href);
  const counts=await page.evaluate(checkGeometry);
  assert.deepEqual(counts,{plates:36,poses:216});
  const hero=page.locator('#hero');
  for(const id of ['axe','bell','whale']) {
    await press('#picks [data-id='+id+']');
    const front=await image('#hero');
    const rack=await image('#fresh [data-id='+id+'] canvas');
    const box=await hero.boundingBox();
    await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
    await page.mouse.down();
    await page.mouse.move(box.x+box.width*.77,box.y+box.height*.65,{steps:5});
    await page.mouse.up();
    const turned=await image('#hero'),yaw=await angle();
    assert.notEqual(yaw,'0°');
    assert.ok(turned!==front);
    assert.ok(rack===await image('#fresh [data-id='+id+'] canvas'));
    await press('[data-finish=planes]');
    assert.equal(await angle(),yaw);
    assert.ok(turned!==await image('#hero'));
    await press('[data-finish=carved]');
    assert.ok(turned===await image('#hero'));
    await hero.dblclick();
    assert.ok(front===await image('#hero'));
    await hero.press('ArrowRight');
    assert.equal(await angle(),'10°');
    await press('#home');
    assert.equal(await angle(),'0°');
    assert.ok(front===await image('#hero'));
  }
  await press('#spin');
  await page.waitForFunction(()=>document.querySelector('#degrees').textContent!=='0°',null,{timeout:3000});
  await press('#spin');
  assert.equal(await page.locator('#spin').getAttribute('aria-pressed'),'false');
  await press('#base [data-id=axe]');
  assert.ok(await page.locator('#spin').isDisabled());
  await press('#fresh [data-id=bell]');
  assert.ok(await page.locator('#spin').isEnabled());
  const fills=new Set();
  for(const n of [0,.5,1]) {
    await press('[data-fill="'+n+'"]');
    fills.add(await image('#hero'));
  }
  assert.equal(fills.size,3);
  for(const width of [1366,390,320]) {
    await page.setViewportSize({width,height:844});
    for(const size of [62,86]) {
      await press('[data-size="'+size+'"]');
      await press('[data-scene=rack]');
      for(const group of ['fresh','base']) {
        const box=await page.locator('#'+group+' [data-id=whale]').boundingBox();
        assert.equal(box.width,3*size);
        assert.equal(box.height,size);
      }
      await press('[data-scene=jar]');
      await press('#contents [data-id=whale]');
      assert.equal(await page.locator('#title').textContent(),'鲸落');
      const glass=await page.locator('#glass').boundingBox();
      const target=await page.locator('#contents [data-id=whale]').boundingBox();
      assert.equal(target.x+target.width/2,glass.x+glass.width/2);
      assert.equal(target.y,glass.y+glass.height/2);
      const jars=new Set();
      for(const water of ['half','full','dry']) {
        await press('[data-water='+water+']');
        // file:// glass.png can be displayed but its canvas cannot be read back by page scripts.
        jars.add((await page.locator('#contents').screenshot()).toString('base64'));
      }
      assert.equal(jars.size,3);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
  }
  await press('.old');
  await press('.inspect');
  await hero.waitFor();
  assert.deepEqual(errors,[]);
  console.log('通过 · 36 张实寸图、216 个朝向，断网检视、复位、两档格宽、瓶内水线及窄屏点选。');
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try { await checkTable(browser); } finally { await browser.close(); }
})();
