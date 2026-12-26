// 从同一份直战版源件组装 B 稿整局与含对照、样本的独立审阅页。
'use strict';
const path=require('node:path'),fs=require('node:fs');
const read=f=>fs.readFileSync(path.resolve(__dirname,f),'utf8').replace(/\r\n/g,'\n');
const src=path.resolve(__dirname,'../2026-12-18-direct');
const code=read(path.join(src,'build.cjs')),end=code.indexOf("\nconst assembled=Function(");
if(end<0||/^\s*fs\.writeFile/m.test(code.slice(0,end)))throw Error('请检查直战版的组装边界');
const {sheet,overlay,game,build,tune,once,segment}=Function('require','__dirname',code.slice(0,end)+
  '\nreturn {sheet,overlay,game,build,tune,once,segment}')(require,src);
let table=once(sheet,'const tide=!bridge.closed&&n===2','const tide=(!bridge.closed||s.rehearsal)&&n===2');
// 旅程已经按地图上的摆放建好双方。只让入场镜头走时，首次供血仍从实战第零帧算起。
const fight="    host.closed=false;stage.dataset.place='fight';";
table=once(table,fight,`    host.closed=true;stage.dataset.place='arrival';
    fit();Sound.start();
    if(!host.quiet)Art.enter(matrices());
    arrive(performance.now())
  }
  function arrive(ms){
    if(Art.intro(ms)){requestAnimationFrame(arrive);return}
${fight}`);
table=once(table,"    fit();controls();Sound.start();Sound.play('open');","    controls();Sound.play('open');");
table=once(table,"    if(id==='screen')host.fullscreen();","    if(id==='sound')host.sceneAudio.sync(muted);\n    if(id==='screen')host.fullscreen();");
table=once(table,"    if(e.code==='KeyF')host.fullscreen();",`    if(Art.arriving&&['Space','Enter','Escape'].includes(e.code)){
      e.preventDefault();Art.skip();return
    }
    if(e.code==='KeyF')host.fullscreen();`);
table=once(table,'sign*anatomy.fork*bridge.view.factor:0;oy=anatomy.mouth','sign*(b.fork??anatomy.fork*bridge.view.factor):0;oy=b.inlet??anatomy.mouth');
table=once(table,'const active=Math.min(y,oy+s.t*328);','const active=Math.min(y,oy+(b.age?b.age(seg):s.t)*328);');
// The table plate contains a second, stationary cast shadow. Reuse the same wood
// and incised rings without that imprint until each foot has actually landed.
table=once(table,'function scratchCircle(l){','function scratchCircle(l,bare){');
table=once(table,'function backdrop(){','function backdrop(bare=false){');
table=once(table,'state.yaw,bridge.view.percent].join','state.yaw,bridge.view.percent,bare].join');
table=once(table,'if([100,120,140,160].includes(bridge.view.percent)){','if(!bare&&[100,120,140,160].includes(bridge.view.percent)){');
table=once(table,'scratchCircle(right);scratchCircle(left);','scratchCircle(right,bare);scratchCircle(left,bare);');
table=once(table,`if(j%6===0)oval('#754224',u*(radius-5),v*(radius-5),1.88,.67);
  }`,`if(j%6===0)oval('#754224',u*(radius-5),v*(radius-5),1.88,.67);
  }
  if(bare)return;`);
table=once(table,' contact(l,x-175*sin(tilt)*l.d,height,clang);',
  ' faded(shade(q)**2,()=>contact(l,x-175*sin(tilt)*l.d,height,clang));');
table=once(table,'return {bottle,install,seconds};',`
const shade=q=>soft(q,.032,.187);
let previous=null;
function listen(t){
  const cue=(time,name,x,gain,pitch=1)=>{
    if(previous!==null&&previous<time&&t>=time&&t-time<.19)
      bridge.sceneAudio.play(name,x,gain,pitch)
  };
  if(t<0){
    cue(.09-Warden.duration,'mail',1180,.63);
    cue(.65-Warden.duration,'touch',1310,.68);
    cue(1.4-Warden.duration,'mail',1325,.44,1.3)
  }else{
    for(let i=0;i<2;i++){
      const x=i?1170:430;
      cue(cues[i].hit,'heel',x,.83,i?.83:.98);
      cue(cues[i].catch,'hook',x,.65,i?.88:1.1)
    }
  }
  previous=t
}
let clean,topRow;
function prepare(){
  backdrop(true);
  const {zoom,dy}=bridge.view;
  topRow=Math.floor((left.foot+dy-21)*zoom);
  clean=plate(setplate.width,3*Math.ceil(44*zoom));
  clean.getContext('2d').drawImage(setplate,0,-3*topRow);
  backdrop()
}
function unmask(t){
  if(!clean)return;
  if(t>=cues[1].hit+.187){clean=null;return}
  for(let i=0;i<2;i++){
    const w=clean.width/2;
    faded(1-shade(t-cues[i].hit),()=>g.drawImage(clean,i*w,0,w,clean.height,i*WIDTH/2,topRow,WIDTH/2,clean.height/3))
  }
}
return {bottle,install,seconds,prepare,unmask,clasp,listen};`);
table=once(table,'  g.drawImage(setplate,0,0,WIDTH,HEIGHT);',
  '  g.drawImage(setplate,0,0,WIDTH,HEIGHT);\n  if(arriving)arrival.unmask(now);');
table=once(table,'  root.classList.add(\'placing\');','  arrival.prepare();\n  root.classList.add(\'placing\');');
table=once(table,'function intro(ms){',read('elite.js')+'\nfunction intro(ms){');
table=once(table,'  const t=(ms-startPose)/1000;',`  const elapsed=ms-startPose;
  const t=(elapsed-(bridge.run.node.type==='elite'?Warden.duration*1000:0))/1000;
  arrival.listen(t);
  if(t<0){now=t;begin();Warden.draw(elapsed/1000);present();return true}`);
table=once(table,'return {atlasOld,layout,icons,duel,enter,intro,skip,',[
  read('liquid.js'),
  read('impact.js'),
  'bridge.packArt={jar:()=>bellJar(0),frame:packFrame,liquid:packLiquid,',
  '  heart:(s,t)=>pressing(posture(s,t),0,false),atlasOld,settled};',
  'return {atlasOld,layout,icons,duel,enter,intro,skip,breach,'
].join('\n'));
table=once(table,'      host.finished(muted)',`      if(run.report.win&&!host.quiet)Art.breach(muted);
      host.finished(muted)`);
// T-078. Reuse the table's projected inlets, depth buffer and draw order.
// Keep the placement arrows. The live table, preview and victory texture
// share one liquid renderer local to this table, never a global on Voyage.
{
  const edit=(before,after)=>{table=once(table,before,after)};
  const head='function channel(s,b,seg,prep,t){';
  edit(head,read('flow-3d.js')+'\n'+[
    'const streams=createLiquid((seg,s)=>{',
    '  const events=bridge.run?.game?.events;',
    "  return events?.findLast(e=>e.type==='ready'&&e.side===s.side&&e.uid===seg.parent&&e.t<=s.t)?.t??0",
    '},bridge.forms,atlasOld);',
    'function beginStreams(s,b,t,fx){',
    '  streams.start(s,b,t,{g,S,W,H,TX,TY,B,A,C,D,placeOf,fx,collar:collars.get(s.side)});',
    '  for(const seg of s.flow.visible)channel(s,b,seg,false,t)',
    '}',
    'function endStreams(s,b,t){',
    '  streams.coat();reservoir(s,b,t,true,streams);streams.front(s,b,t,g)',
    '}',
    head
  ].join('\n'));
  edit('  if(y<=oy+1)return;\n  const curve=v=>{',
       '  if(y<=oy+1&&(!from||prep))return;\n  const curve=v=>{');
  edit('  const lip=from?Math.min(y-1,oy+b.b*.39)',
       '  if(!prep&&!end)y=b.base-b.h*streams.level/s.maxV+2;\n  const lip=from?Math.min(y-1,oy+b.b*.39)');
  edit('  const speed=.72+.23*q,rad=bridge.recut&&!from','  const rad=bridge.recut&&!from');
  edit(segment(table,'  const tau=t*speed,phase=tau*2.4+col*.37;','function reservoir(s,b,t,front){'),
       '  streams.jet({s,b,seg,t,x,y,ox,oy,lip,curve,active,rad})\n}\n');
  edit('function reservoir(s,b,t,front){\n  if(!s.pool)return;\n  const y=b.base-b.h*s.pool/s.maxV;',
       'function reservoir(s,b,t,front,pass){\n  const level=pass?.level??s.pool;\n  if(!level)return;\n  const y=b.base-b.h*level/s.maxV;');
  edit('    p.lineTo(b.x+j,v)','    p.lineTo(b.x+j,v+(pass?.wave(b.x+j)??0))');
  edit('  if(!prep){reservoir(s,b,t,false);sigils(s,b)}\n  if(!carried)channels(s,b,prep,t);',[
    '  if(!prep){',
    '    if(!carried)beginStreams(s,b,t,liveAnim.fx);',
    '    reservoir(s,b,t,false,carried?null:streams);sigils(s,b);',
    '    if(!carried)streams.finish()',
    '  }else if(!carried)for(const seg of s.flow.visible)channel(s,b,seg,true,t);'
  ].join('\n'));
  edit('  if(!prep){reservoir(s,b,t,true);if(s.pool)',
       '  if(!prep){if(carried||bridge.reuse)reservoir(s,b,t,true);else endStreams(s,b,t);if(s.pool)');
  edit('    if(front)reservoir(s,b,s.t,true);\n    else{\n      reservoir(s,b,s.t,false);\n      channels(s,b,false,s.t)',
       '    if(front)endStreams(s,b,s.t);\n    else{\n      beginStreams(s,b,s.t,[]);\n      reservoir(s,b,s.t,false,streams);\n      streams.finish()');
  edit('      if(!s.side)channels(s,b,false,now);',
       '      if(!s.side){beginStreams(s,b,now,liveAnim.fx);streams.finish()}');
  edit('      const texture={w:336,h:336,','      if(!s.side)streams.coat();\n      const texture={w:336,h:336,');
}
function stage(file,s){
  s=tune(file,s);
  const patch=(a,b)=>{s=once(s,a,b)};
  if(file==='pack/trunk.js'){
    patch('    // Tooled strip','    if(Bench.near)return;\n    // Tooled strip');
    patch('boards();harness();lens();','boards();harness();if(!Bench.near)lens();');
    patch('    const k=Math.max(4,count);','    const k=Math.max(4,count)+(Bench.near?1000:0);');
    patch("plates.set(k,engrave(k))","plates.set(k,engrave(Math.max(4,count)))");
    patch('    at(...glass,()=>{sparkle','    if(!Bench.near)at(...glass,()=>{sparkle');
    patch('  function knob(x,y,enabled,hi){','  function knob(x,y,enabled,hi){\n    if(Bench.near){if(hi&&enabled)flash(x,y,46,"#ce9058",.21);return}');
    s='const Bench={mode:2,get near(){return this.mode===2},get study(){return this.mode!==0&&!!window.Voyage?.packArt}};\n'+s;
  }
  if(file==='pack/refit.js'){
    patch('  function item(p,x,y,b,active=false,rail=false){',read('bench.js')+'\n'+read('flow.js')+
      '\n  function item(p,x,y,b,active=false,rail=false){\n    if(Bench.study)return printItem(p,x,y,b.d,active);');
    patch('    if(view)return html;', '    if(Bench.near)html+=Flow.buttons();\n    if(view)return html;');
    patch('    }else if(p&&!fixed(s)){','    }else if(p&&!fixed(s)&&!Flow.active){');
    patch('  function press(s,key,kbd){', '  function press(s,key,kbd){\n    if(Flow.handle(s,key,kbd))return;');
    patch('    Trunk.paint(t,s.stash.length);','    Flow.tick();\n    Trunk.paint(t,s.stash.length);');
    patch('    lens(s,t,h,z);tools(s,t,h,z);flight(s,t,b);', '    if(Bench.study)examine(s,t,h,b,z);else lens(s,t,h,z);\n    tools(s,t,h,z);flight(s,t,b);\n    if(Bench.near)Flow.controls(h);');
    patch('const d=[114,100,84][s.bottle],x=Trunk.cx,y=[482,492,481][s.bottle]',
      'const mount=Bench.study?Voyage.packArt.frame(s):null,\n      d=mount?.d??[114,100,84][s.bottle],x=Trunk.cx,y=mount?.y??[482,492,481][s.bottle]');
    patch('return {...b,d,x,y,cell,where,slots,lip,heartY}', 'return {...b,d,x,y,cell,where,slots,lip,heartY,...mount}');
    patch("button('core',b.x,b.heartY,140,106,", "button('core',b.x,b.coreY??b.heartY,b.coreW??140,b.coreH??106,");
    patch("button('shell',b.x,b.y-b.H/2-31,244,60,", "button('shell',b.x,Bench.study?b.lip:b.y-b.H/2-31,244,60,");
    patch('    for(const f of [-1,1])chain(x+135*f,','    if(Bench.study){inkGrid(s,t,h,b,z);return}\n    for(const f of [-1,1])chain(x+135*f,');
    patch('if(is||h===p.id||preview)pointer(x,y,b.d*w-6,b.d*v-6);','if(!Bench.study&&(is||h===p.id||preview))pointer(x,y,b.d*w-6,b.d*v-6);');
    patch('fade(.23,()=>item(orig,...b.where(orig)', 'fade(Bench.near?.09:.23,()=>item(orig,...b.where(orig)');
    patch('    at(...ready,()=>Sign.press(0,0,ok,h===\'ready\'),1.26)',"    if(Bench.near)doneMark(ok,h==='ready');else at(...ready,()=>Sign.press(0,0,ok,h==='ready'),1.26)");
    patch('Glass.piece(p,0,-86+3*sin(t*2),p.wide?63:83,true);','if(Bench.study)printItem(p,0,-86+3*sin(t*2),p.wide?63:83,true);else Glass.piece(p,0,-86+3*sin(t*2),p.wide?63:83,true);');
    patch('    Trunk.paint(t,s.stash.length);','    Trunk.paint(t,s.stash.length);\n    if(Bench.study)undertone(s,b,z,h);');
  }
  if(file==='src/app.js'){
    patch("  if(!drawer.open&&!quiet){","  if(quiet&&state.screen==='arrange'&&Bench.flow.running)draw();\n  if(!drawer.open&&!quiet){");
    patch("  if(k==='b'&&!drag){choose('pack',true);return}", "  if(state.screen==='arrange'&&Bench.near&&Bench.flow.keyboard(e,k))return;\n  if(k==='b'&&!drag){choose('pack',true);return}");
    patch("    drag={refit:true,key,start:point(e),moving:false};","    if(Bench.flow.active)Bench.flow.stop();\n    drag={refit:true,key,start:point(e),moving:false};");
    patch("ui.addEventListener('input',e=>{if(e.target.id==='depth')","ui.addEventListener('input',e=>{if(e.target.id==='flow-time')Bench.flow.seek(+e.target.value,true);if(e.target.id==='depth')");
    patch('function meters(){',"function meters(){\n  if(Bench.near&&state.screen==='arrange')return '';");
    patch('function hud(t){',"function hud(t){\n  if(Bench.near&&state.screen==='arrange')return Bench.purse(state);");
  }
  if(file==='demo/voyage.css')s+='\n#ui [data-key="flow"]:focus-visible,#ui [data-key="flow-play"]:focus-visible{border-radius:50%;outline:1px dashed #daab7b;outline-offset:-6px}';
  if(file==='manual/folio.js'){
    patch('在地图按 B 打开背包。看准杯口和流向，再放下器物。','地图按 B 打开背包。点血滴或按 P 预演，心血不会扣除。');
    patch('点战斗航标立即开战。器物蓄满后，点亮起的金框施放。','落瓶挂心后自动开战。空格跳过入场，点亮起的金框施放。');
  }
  return s
}
const assemble=Function('require','__dirname','adjusted','extra','tune',build+
  "\nreturn patch(html,'\\n</body>','\\n'+script(extra)+'\\n</body>');");
const main=overlay+'\nVoyage.paneBreak=Fracture;\nVoyage.sceneAudio=Foley;\nVoyage.prime();';
const demo=assemble(require,path.join(game,'tools'),table,main,stage)
  .replace(/document\.title=([^;\n]+);/g,(_,v)=>'document.title='+v+'+" | 第一幕 · 背包预演";');
const studyTable=once(table,'bridge.packArt={', "document.addEventListener('keydown',e=>{if(e.code==='KeyH'&&!e.repeat)parent.parent.toggleStrip()});\nbridge.packArt={");
const app=assemble(require,path.join(game,'tools'),studyTable,main+'\n'+read('session.js'),(file,s)=>{
  const source=stage(file,s);
  return file==='title/front.js'?once(source,'  function enterMap(){','  Bench.map=enterMap;\n  function enterMap(){'):source
});
const html=once(read('review.html'),'/*DESK*/""',JSON.stringify(app).replace(/<\/script/gi,'<\\/script'));
if(demo.includes('specimenChoice')||demo.includes('toggleStrip')||demo.includes('Bench.map='))throw Error('审阅脚本进入整局');
for(const page of [table,studyTable,app,html,demo])for(const [,text] of page.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(text);
for(const [name,page] of [['index.html',html],['demo.html',demo]]){
  fs.writeFileSync(path.join(__dirname,name),page);
  console.log(name,Buffer.byteLength(page),'bytes')
}
