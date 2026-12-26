// 第一幕直战试稿。只读取整合版的组装步骤，不执行上游的文件输出。
'use strict';
const fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.resolve(__dirname,name),'utf8').replace(/\r\n/g,'\n');
const edition=path.resolve(__dirname,'../2026-12-17-demo-edition');
const source=read(path.join(edition,'build.cjs'));
const stop=source.indexOf('const assembled=Function(');
if(stop<0||/^\s*fs\.writeFile/m.test(source.slice(0,stop)))throw Error('请核查整合版的组装与输出边界');
const base=Function('require','__dirname',source.slice(0,stop)+
  '\nreturn {sheet,overlay,game,builder,once,segment}')(require,edition);
const {builder,game,overlay,once,segment}=base;

// 沿用简约战斗页的绘制、命中、战果与查阅。删除整备控制器、模态手册和登桌等待。
let sheet=base.sheet;
const swap=(a,b='')=>{sheet=once(sheet,a,b)};
const between=(a,b,s='')=>swap(segment(sheet,a,b),s);
between('  function previewBoard(', '  function draw(){',read('open.js')+'\n');
swap('    if(run.editable){drawPrep();return}\n');
swap('    if(run.editable)return prepDetails(s,g,p,parts);\n');
between('    if(Art.intro(ms))','if(playing&&ms-lastDraw>=1000/62){','    ');
between('  function modal(body,','  function controls(){');
between("    if(run.editable)tools.insertAdjacentHTML",'\n  }');
for(const line of ["if(id==='help'){resetHand();help()}","if(run.editable){track(e);return}","if(run.editable){beginDrag(e);return}"])
  swap('    '+line+'\n');
between("    if(Art.arriving){\n      if(['Space'", "    if(e.code==='KeyF')host.fullscreen();");
swap('    if(run.editable)focusOn(e)\n');
between('  Art.ready.then(()=>{','  return {get run(){return run}};','  Art.ready.then(warm);\n');

// 在源码输入处衔接旅程。放行非战斗航标原有的航行和转场。
function tune(file,s){
  if(file==='demo/voyage.js'){
    s=once(s,segment(s,'  function battle(){','  function finished(muted){'),read('table.js')+'\n');
    s=once(s,'arena.remove();arena=null;stage.hidden=false;', 'arena.remove();arena=reserve=present=null;stage.hidden=false;prime();');
    s=once(s,'return {BL,get run()', 'return {BL,prime,prepared,get run()');
  }
  if(file==='demo/voyage.css'){
    s=once(s,'#duel{','#reserve{visibility:hidden;pointer-events:none}\n#reserve,#duel{');
  }
  if(file==='src/app.js'){
    s=once(s,"  start('sail',.96,{to:id},()=>{",[
      '  if(BL.enemyInfo[BL.nodes[id].type]){',
      '    if(Voyage.run.over){',
      '      Refit.open(state,kbd);',
      "      announce('暂存仓超过四件，请装瓶或熔解多余器物。航线未改变');return",
      '    }',
      '    Journey.pass(state,id);return',
      '  }',
      "  start('sail',.96,{to:id},()=>{"
    ].join('\n'));
    s=once(s,'  if(!key||anim&&','  if(Voyage.fighting||!key||anim&&');
  }
  if(file==='manual/folio.js'){
    s=once(s,'开闸后，心血流入器物。蓄满后，点亮起的炉施放。','点战斗航标立即开战。器物蓄满后，点亮起的金框施放。');
    s=once(s,'打开背包，在瓶里挪动器物。看准杯口和流向，再放下。','在地图按 B 打开背包。看准杯口和流向，再放下器物。');
  }
  return s
}
const build=once(once(builder,'const read=(f,dir=root)=>','const raw=(f,dir=root)=>'),
  'const combat=f=>read(f,proto);','const read=(f,dir)=>tune(f,raw(f,dir));\nconst combat=f=>read(f,proto);');
const assembled=Function('require','__dirname','adjusted','extra','tune',build+
  "\nreturn patch(html,'\\n</body>','\\n'+script(extra)+'\\n</body>');")(
    require,path.join(game,'tools'),sheet,overlay+'\nVoyage.prime();',tune);
const label=' | 第一幕 · 点击即战';
const html=once(assembled,'<title>赤潮圣堂 · Bloodletting</title>',
  '<title>赤潮圣堂 · Bloodletting'+label+'</title>')
  .replace(/document\.title=([^;\n]+);/g,(_,v)=>'document.title='+v+'+'+JSON.stringify(label)+';');
for(const text of [sheet,html])for(const [,body] of text.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(body);
fs.writeFileSync(path.join(__dirname,'demo.html'),html);
console.log('demo.html',Buffer.byteLength(html),'bytes');
