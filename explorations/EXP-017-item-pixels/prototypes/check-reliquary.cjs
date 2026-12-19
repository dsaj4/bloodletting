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
  const occupied=new Set();
  for(const [name,item] of Object.entries(Relics)) {
    const [yaw,pitch]=item.pose;
    const {points,faces}=item.mesh;
    check(points.every(p=>p.every(Number.isFinite)),name+' 坐标');
    check(faces.every(f=>f.slice(4).every(Number.isFinite)),name+' 法线');
    for(let i=item.x;i<item.x+item.w;i++) for(let j=item.y;j<item.y+item.h;j++) {
      check(i>=0 && j>=0 && i<3 && j<3 && !occupied.has(3*j+i),name+' 占格冲突');
      occupied.add(3*j+i);
    }
    for(const cell of [62,86]) {
      const width=cell*item.w, height=cell*item.h;
      const view=Impression.project(item,width,height,cell,yaw,pitch);
      for(const finish of ['planes','carved']) {
        let last=-1,mask;
        for(const fill of [0,.5,1]) {
          Impression.print(canvas,view,finish,fill);
          const data=ctx.getImageData(0,0,width,height).data;
          let red=0,alpha='';
          for(let i=0;i<data.length;i+=4) {
            const a=data[i+3],x=i/4%width,y=Math.floor(i/4/width);
            check(a===0 || a===255,name+' 半透明边缘');
            check(!a || (x>0 && x<width-1 && y>0 && y<height-1),name+' 占格留边');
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
  check(occupied.size===9,'五件未排满整瓶');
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
  assert.deepEqual(counts,{plates:60,poses:360});
  assert.ok(await page.locator('#bottle').isVisible());
  assert.ok(await page.evaluate(()=>document.querySelector('#extra').naturalWidth===108));
  await press('[data-scene=rack]');
  const hero=page.locator('#hero');
  for(const id of ['lamp','crab','axe','bell','whale']) {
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
    await press('header [data-fill="'+n+'"]');
    fills.add(await image('#hero'));
  }
  assert.equal(fills.size,3);
  for(const width of [1366,390,320]) {
    await page.setViewportSize({width,height:844});
    for(const size of [62,86]) {
      await press('aside [data-size="'+size+'"]');
      await press('[data-scene=rack]');
      for(const group of ['fresh','base']) {
        for(const [id,w,h] of [['whale',3,1],['lamp',1,2],['crab',1,1]]) {
          const box=await page.locator('#'+group+' [data-id='+id+']').boundingBox();
          assert.equal(box.width,w*size);
          assert.equal(box.height,h*size);
        }
      }
      await press('[data-scene=jar]');
      for(const [id,label,x,y] of [['whale','鲸落',0,1],['lamp','鲸油长灯',-1,-.5],['crab','白瓷寄居蟹',0,0]]) {
        const hit='#contents [data-id='+id+']';
        await press(hit);
        assert.equal(await page.locator('#title').textContent(),label);
        const glass=await page.locator('#glass').boundingBox(),target=await page.locator(hit).boundingBox();
        assert.equal(target.x+target.width/2,glass.x+glass.width/2+x*size);
        assert.equal(target.y+target.height/2,glass.y+glass.height/2+y*size);
      }
      const jars=new Set();
      for(const water of ['low','half','full','dry']) {
        await press('aside [data-water='+water+']');
        // file:// glass.png can be displayed but its canvas cannot be read back by page scripts.
        jars.add((await page.locator('#contents').screenshot()).toString('base64'));
      }
      assert.equal(jars.size,4);
      await press('#compare');
      await press('#pair [data-water=half]');
      await press('#pair [data-fill="0.5"]');
      assert.ok(await page.evaluate(()=>{
        const pair=document.querySelector('#pair');
        return pair.scrollWidth<=pair.clientWidth && ['before','after'].every(id=>
          document.getElementById(id).width===document.getElementById('glass').width);
      }));
      if(width===1366) {
        const before=await page.locator('#before').screenshot();
        const after=await page.locator('#after').screenshot();
        assert.ok(!before.equals(after));
        const otherSize=size===62?86:62;
        await press('#pair [data-size="'+otherSize+'"]');
        assert.equal(await page.locator('#after').evaluate(c=>c.width),4*otherSize+8);
      }
      if(size===86) await press('#close');
      else await page.keyboard.press('Escape');
      assert.ok(await page.locator('#pair').isHidden());
      assert.equal(await page.locator('aside [data-water=half]').getAttribute('aria-pressed'),'true');
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
  }
  await press('.old');
  await press('.inspect');
  await hero.waitFor();
  assert.deepEqual(errors,[]);
  console.log('通过 · 60 张实寸图、360 个朝向，五件同瓶、断网检视、复位、双瓶对照、四档水线及窄屏点选。');
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try { await checkTable(browser); } finally { await browser.close(); }
})();
