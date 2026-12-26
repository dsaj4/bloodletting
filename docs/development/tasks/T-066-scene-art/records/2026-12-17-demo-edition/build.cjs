// 第一幕 12.17 整合试玩版，用 Node.js 24 运行，仅写本目录的 demo.html。
'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../../../../../..');
const game=path.join(root,'explorations/EXP-011-scenes');
const read=f=>fs.readFileSync(path.resolve(__dirname,f),'utf8').replace(/\r\n/g,'\n');
const scene=f=>read(path.join(game,f));
const sample=read('../2026-12-17-preparation/index.html');
const guide=read(path.join(root,'prototypes/first-playable/src/game.js'));
const stage=read('../2026-12-17-heart-scale/stage.js');
const forms=Array.from(sample.matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1])
  .find(js=>js.includes('const Forms=(()=>'));
if(!forms)throw Error('找不到器物模型');
function segment(src,a,b){
  const i=src.indexOf(a),j=src.indexOf(b,i+a.length);
  if(i<0||j<0)throw Error('缺少源件边界 '+a+' / '+b);
  return src.slice(i,j)
}
function once(src,a,b){
  if(!src.includes(a)||src.indexOf(a)!==src.lastIndexOf(a))throw Error('源件已变化 '+a);
  return src.replace(a,()=>b)
}

// 取整备稿内的仪式桌和 HUD。外层试打、切换样本和重置不装入。
let sheet=JSON.parse(sample.match(/^const Sheet=(.+);$/m)[1]);
const swap=(a,b)=>{sheet=once(sheet,a,b)};
const span=(a,b,v='')=>swap(segment(sheet,a,b),v);
swap('#stage.placing #page,','#stage.placing #rig,#stage.placing #ink,#stage.placing #page,');
swap('data-id="\'+name+\'"','data-id="\'+name+\'" data-do="\'+(name===\'go\'?\'start\':name)+\'"');
swap('  // Review only. The Run owns placement, history and the live fight.','  // 整备直接修改本次旅程的布置。');
swap('let opening,info=false','let info=false');
swap('let recording,position=0,manualPlay=false,','let ');
swap('  // 开闸后的真实战斗。回放读已留存的输入，试打从同一摆放独立开局。','  // 战斗使用同一 Run，战果交还旅程。');
span('  function load(incoming){','point=hand=ghost=dragDrop=hover=null;',`  function mount(){
    run=host.run;
    playing=right=false;`);
swap('host.closed=true;host.update(null);','host.closed=true;');
span('  function change(){if(run.editable)drawPrep()}','    rig.hidden=true;',`  function launch(){
    if(!run.editable||hand||run.over||!run.start())return;
`);
swap('manualPlay=playing=true','playing=true');
swap('controls();Sound.start();advance(0);',"controls();Sound.start();Sound.play('open');advance(0);");
span('    if(!manualPlay){','    f.advance(t);');
swap('const live=manualPlay&&playing&&!f.done;','const live=playing&&!f.done;');
swap('if(manualPlay&&playing)Sound.pulse','if(playing)Sound.pulse');
swap('if(e.button!==0||!manualPlay||!playing)','if(e.button!==0||!playing)');
swap('  function draw(){\n    if(run.editable)',`  function draw(){
    if(!run||mode()==='report'||Art.arriving||veil.className)return;
    if(run.editable)`);
swap('  function drawPrep(){\n    clock=',`  function drawPrep(){
    if(Art.arriving||veil.className)return;
    clock=`);
span('    host.exhibit(','  }\n  function advance(t)',`    drawInk(layer);
    Art.duel(matrices(),false,{fx,hover,ended:false});
    if(f.done&&run.stage==='fight'){
      playing=right=false; Sound.cancel();
      run.settle();
      Sound.play(run.report.win?'win':'loss');
      host.finished(muted)
    }
`);
swap('  function tick(ms){',`  function tick(ms){
    if(mode()==='report')return;
    if(Art.intro(ms)){requestAnimationFrame(tick);return}`);
swap('    point=coord(e);\n    if(run.editable){track(e);return}',`    if(!run||Art.arriving||veil.className||mode()==='report')return;
    point=coord(e);
    if(run.editable){track(e);return}`);
swap("    if(e.target.closest('button'))return;",`    if(!run||Art.arriving||veil.className||mode()==='report'||e.target.closest('button'))return;`);

// 进场用同一颗心。入扣前画手中器官和空钩，入扣后画随器官投影的链条。
swap('const link=(origin,ceiling,weight)=>{','const link=(origin,ceiling,weight)=>{\n        if(p.carried)return;');
swap('const y=35.2+27*reach','const y=bridge.view.heartY(35.2)+27*reach');
swap('at(x,y,l.d,1,()=>turn(-9*relax','at(x,y+8.2,l.d,1,()=>turn(-9*relax');
swap('  pins=reliquary.suspend(x,y,l.d,t,angle,yaw);',`  const s=liveSides[+foe],f=bridge.view.factor,carried=q<.042;
  const pose=posture(s,t,10);
  if(carried){pose.key+='/held';pose.carried=true}
  const img=pressing(pose,Math.round(yaw*16)/16,false);
  const scale=2*bridge.view.zoom;
  scope(()=>{
   g.translate(x,y);g.rotate(angle);
   g.drawImage(img,-img.width/(2*scale),-35.2*f,img.width/scale,img.height/scale)
  });
  pins=carried?[-1,1].map(i=>{
   const X=i*f*[18,21,23][s.heart],Y=-12.73*f;
   return [i,x+X*cos(angle)-Y*sin(angle),y+Y*cos(angle)+X*sin(angle)]
  }):[];`);

// 复用原手册、翻页和熔解确认。整备层随弹窗一起锁定。
const manual=segment(guide,'  function modal(body,','  function home(')
  .replaceAll('page.inert=tools.inert=', 'rig.inert=page.inert=tools.inert=')
  .replace('看两瓶之间的倒计时','看敌方炉组的倒计时');
const melt=segment(guide,"        modal('<h2>熔解器物</h2>'","      case 'melt':").split(';return;')[0];
swap('  function controls(){',manual+`  function recycle(p){
    const n=p.uid;
`+melt+`;
  }
  veil.addEventListener('click',e=>{
    const action=e.target.closest('[data-do]')?.dataset.do;
    if(!action){if(e.target===veil)close();return}
    const [key,index]=action.split(':');
    if(key==='close')close();
    if(key==='guide')help(+index);
    if(key==='book')book(+index);
    if(key==='melt'&&run.recycle(+index)){
      close(); Sound.play('coin'); commit(); toast('熔解完成　·　现有 '+run.gold+' 凝血')
    }
  });
  function controls(){`);
swap('    if(!hand.moved&&!hand.rotated){resetHand();track(e);return}',`    if(!hand.moved&&!hand.rotated){
      resetHand();
      if(!p.x)recycle(p);else track(e);
      return
    }`);
swap("    tools.firstElementChild.setAttribute('aria-label',muted?'开启声音':'静音');",`    tools.firstElementChild.setAttribute('aria-label',muted?'开启声音':'静音');
    if(run.editable)tools.insertAdjacentHTML('afterbegin','<button class="tool" data-do="help" aria-label="仪式手册" title="仪式手册"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6L7 4H2V18H7L12 20L17 18H22V4H17L12 6V20"/></svg></button>');`);
swap("    if(id==='screen')host.fullscreen();",`    if(id==='help'){resetHand();help()}
    if(id==='screen')host.fullscreen();`);
swap('      const m=vesselModel(+k);',`      if(bridge.forms.has(+k)){
        const art=bridge.forms.render(+k,54,.05,false,.21,0).paint(0,false);
        const size=w*(BL.cards[k].wide?.96:1.43);
        pen.drawImage(art,(d-size)/2,(h-size)/2,size,size);
        el.dataset.ink='1';continue
      }
      const m=vesselModel(+k);`);
swap("      if(k[0]==='h')img=bridge.cast(+k[1]?'HRT-000'+(+k[1]+1):'heart',0,.18);",`      if(k[0]==='h')img=pressing(posture({heart:+k[1],side:0,hp:1,max:1},0,10),0,true);`);
span("  document.addEventListener('keydown',host.keydown);",'\n})();\n</script>',`  document.addEventListener('keydown',e=>{
    if(!run||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
    if(Art.arriving){
      if(['Space','Escape','Enter'].includes(e.code)){e.preventDefault();Art.skip()}
      return
    }
    if(veil.className){
      const leaf=$('folio');
      if(e.code==='Escape')close();
      else if(leaf&&['ArrowLeft','ArrowRight'].includes(e.code)){
        e.preventDefault();
        book((+leaf.dataset.index+(e.code==='ArrowRight'?1:-1)+folios.length)%folios.length)
      }
      return
    }
    if(e.code==='KeyF')host.fullscreen();
    if(run.editable)focusOn(e)
  });
  window.addEventListener('resize',fit);
  Art.ready.then(()=>{
    fit();Art.skip();if(!host.audible)muted=Sound.toggle();
    window.spare=true;stage.classList.add('spare');
    mount();Art.enter(preview);requestAnimationFrame(tick)
  });
  return {get run(){return run}};`);

// 工坊交易页使用原图标稿，沿用真实货架、命中区、收款与交货。
// 在组装阶段执行源件已有的绘制裁剪，页面运行时不再加载源文件。
const study=read('../2026-12-17-ui/study.js');
const decorate=segment(study,'  const replaceOne=','  const body=');
const counter=Function('atelierSource',decorate+'\nreturn src;')(scene('workshop/atelier.js'));
let shop=segment(study,'  const sheet=document','  draw();\n};');
shop=once(shop,'  function mark(name',`  glyph.ward='<path fill-rule="evenodd" d="M2 5L12 1L22 5L21 15L18 19L12 23L6 19L3 15ZM5 7L6 14L8 17L12 20L16 17L18 14L19 7L12 4Z"/>';
  glyph.heal='<path d="M9 2H15V9H22V15H15V22H9V15H2V9H9Z"/>';
  function mark(name`);
shop=once(shop,'   cluster(231,831,','   if(Journey.smith(s))cluster(231,831,');
shop=once(shop,'  window.glyphMode=value=>{use=value;draw()};','');
const overlay=`(()=>{
${forms}
${stage}
Object.assign(Voyage,{view:frameFor(140),forms:{has:Forms.has,render:(...a)=>Forms.render(...a,1)},
  equipment:true,finish:1,recut:true,glass:false,emphasis:true,closed:true,
  fullscreen:()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()});
const orig={paint:Atelier.paint,hud,pointer};
${once(counter,'const Atelier=','const test=')}
${shop}
})();`;

// 仅使用 Demo 构建器的内存组装部分，排除其文件输出，保留原文件。
const source=scene('tools/demo-build.cjs');
const assembly=segment(source,"'use strict';",'fs.writeFileSync(');
const builder=once(assembly,segment(assembly,"const sheet=require('./ritual-build.cjs')",'const engine='),'const sheet=adjusted;\n');
const assembled=Function('require','__dirname','adjusted','extra',builder+
  "\nreturn patch(html,'\\n</body>','\\n'+script(extra)+'\\n</body>');")(require,path.join(game,'tools'),sheet,overlay);
const edition=' | 第一幕整合试玩版 12.17';
const html=once(assembled,'<title>赤潮圣堂 · Bloodletting</title>',
  '<title>赤潮圣堂 · Bloodletting'+edition+'</title>')
  .replace(/document\.title=([^;\n]+);/g,(_,value)=>'document.title='+value+'+'+JSON.stringify(edition)+';');
for(const text of [sheet,html]){
  for(const [,body] of text.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(body);
}
fs.writeFileSync(path.join(__dirname,'demo.html'),html);
console.log('demo.html',Buffer.byteLength(html),'bytes');
