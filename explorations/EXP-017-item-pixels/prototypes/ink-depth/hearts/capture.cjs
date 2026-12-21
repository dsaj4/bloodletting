'use strict';
// Take review frames from a private, instrumented copy of the pinned demo.
// The deck, damage, enemy art, HUD, blood jets and original camera stay live.
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const assert=require('node:assert/strict');
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),sharp=require('sharp');
const input=fs.readFileSync(path.join(__dirname,'../series/library/index.html'),'utf8');
const root=path.resolve(__dirname,'../../../../../.tmp/ink/hearts');
const dst=path.join(__dirname,'plates'),poses=require('./plates/positions.json');
assert.equal(createHash('sha256').update(input).digest('hex'),'50bd912b845bf1a5b449deec7f2fc830ac30cf5f0306cd6ee30f10449d8d34b5');
const keep=(s,anchor,replacement)=>{
  const i=s.indexOf(anchor);
  if(i<0||i!==s.lastIndexOf(anchor))throw Error(anchor);
  return s.slice(0,i)+replacement+s.slice(i+anchor.length);
};
function showHeart(g,x,p){
  g.save();g.translate(x,0);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  // Short oval links in alternating orientations. Terminate just inside
  // each suspension eye in the same space as the original desk.
  for(const [u,v] of p.links){
    g.save();g.translate(u,v);g.rotate(Math.sign(u)*.31);
    for(let j=0;j<=7;j++){
      g.beginPath();g.ellipse(0,-1.4-3.36*j,j%2?.48:1.04,2.12,0,0,Math.PI*2);
      g.lineWidth=1.53;g.strokeStyle='#130e14';g.stroke();
      g.lineWidth=.72;g.strokeStyle=j%2?'#624537':'#916446';g.stroke();
      g.beginPath();g.moveTo(-.62,-3.36*j-1.28);g.lineTo(-.68,-3.36*j-2.64);
      g.strokeStyle=j%2?'#906147':'#e3b16b';g.lineWidth=.35;g.stroke();
    }
    g.restore();
  }
  // The ink keyline must overlap the first live jet sample after quantisation.
  for(const [x,y] of p.drains){
    g.fillStyle='#651320';g.fillRect(x-1.37,y-1.4,2.74,1.42);
    g.fillStyle='#ce3840';g.fillRect(x-.87,y-1.1,1.56,1.12);
  }
  g.drawImage(p.img,-p.units/2,32-p.units/2,p.units,p.units);
  for(const [x,y] of p.drains){
    g.fillStyle='#af2333';g.fillRect(x-.85,y-.98,1.7,1);
    g.fillStyle='#fc7758';g.fillRect(x-.6,y-.71,.34,.7);
  }
  g.restore();
}
const source=input.match(/const DuelSheet=(.+?);\s*<\/script>/)[1];
let scene=JSON.parse(source);
const anchor='const img=pressing(pose,0,false),ratio=';
scene=keep(scene,anchor,'if(!s.side&&window.proofHeart){('+showHeart.toString()+')(g,x,window.proofHeart);return;}\n  '+anchor);
scene=keep(scene,'advance(Math.max(run.game.t,(ms-baseMs)/1000));','advance(2.48);playing=false;');
scene=keep(scene,'return {get run(){return run}};','return {draw,get run(){return run}};');
const pageCode=keep(keep(input,source,JSON.stringify(scene).replaceAll('</','<\\/')),'EbbItems.init=()=>BL.loadout(0,0,kit',
  'EbbItems.init=()=>BL.loadout(Number(params.get("heart")),0,kit');
async function main(){
  fs.mkdirSync(root,{recursive:true});
  const file=path.join(root,'camera.html');
  fs.writeFileSync(file,pageCode);
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try{
    const page=await browser.newPage({offline:true,viewport:{width:1600,height:900},reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>{console.error(e.message);errors.push(e.message);});
    page.on('requestfailed',r=>errors.push(r.url().slice(0,80)));
    for(let n=0;n<3;n++){
      await page.goto(pathToFileURL(file).href+'?seed=24&heart='+n);
      await page.locator('#enter').click();await page.mouse.move(1,1);
      await page.waitForFunction('Voyage.run.game?.t>=2.47',{},{timeout:15000});
      const arena=await page.locator('#duel').elementHandle().then(f=>f.contentFrame());
      await arena.evaluate(()=>document.fonts.ready);
      await page.waitForTimeout(510);
      let original;
      const before=await arena.evaluate(()=>[Game.run.game.me.heart,Game.run.game.t,Game.run.game.me.hp]);
      assert.equal(before[0],n);
      for(const k of ['current',...Object.keys(poses.rows)]){
        const src=k==='current'?null:{
          links:poses.rows[k][n].links,drains:poses.rows[k][n].drains,units:poses.units,
          src:'data:image/webp;base64,'+fs.readFileSync(path.join(dst,k+n+'-face.webp')).toString('base64')
        };
        const camera=await arena.evaluate(async v=>{
          if(v){v.img=new Image();v.img.src=v.src;await v.img.decode();}
          window.proofHeart=v;
          Game.draw();
          const me=Game.run.game.me,view=parent.Voyage.view;
          return {x:Art.layout(me,0).x,y:view.offset+view.mouth*3.125*view.zoom,
            unit:view.zoom*3.125*view.factor,state:[me.heart,Game.run.game.t,me.hp]};
        },src);
        assert.deepEqual(camera.state,before);
        const shot=await page.screenshot();
        const raw=await sharp(shot).removeAlpha().raw().toBuffer();
        if(!original)original=raw;
        else{
          let changed=0,outside=0;
          for(let i=0;i<raw.length;i+=3)if(Math.abs(raw[i]-original[i])>6){
            if(Math.abs(i/3%1600-camera.x)>35*camera.unit||Math.floor(i/4800)>camera.y+5)outside++;
            changed++;
          }
          console.log(n,k,changed,'changed, outside',outside);
          assert.ok(changed>7500&&outside<5,k+' changed non-heart pixels');
        }
        if(!n&&k==='current')console.log('camera',camera);
        await sharp(shot).webp({quality:93}).toFile(path.join(dst,k+n+'-scene.webp'));
      }
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
