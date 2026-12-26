// node build.cjs. Use the reviewed combat study as a read-only input, so the
// two sides of this comparison share its controller, portrait and event stream.
'use strict';
const path=require('node:path'),fs=require('node:fs');
const read=p=>fs.readFileSync(path.join(__dirname,p),'utf8').replace(/\r\n/g,'\n');
const combat='../2026-12-17-combat-ui/';
const replace=(s,a,b)=>{
  if(!s.includes(a)||s.indexOf(a)!==s.lastIndexOf(a))throw Error('Missing anchor: '+a);
  return s.replace(a,()=>b)
};
const script=src=>'<script>\n'+src.replace(/<\/script/gi,'<\\/script')+'\n</script>';
let page=read(combat+'index.html');
const start=page.match(/^const Sheet=(.+);$/m);
let frame=JSON.parse(start[1]);
frame=replace(frame,'function ware(m,scale,q,wet,foe){',read('mount.js')+'\nfunction priorWare(m,scale,q,wet,foe){');
frame=replace(frame,'if(!known.has(m.n)||m.r%2)standLive','if(!revised(m.n)&&(!known.has(m.n)||m.r%2))standLive');
frame=replace(frame,'const x=Math.min(b.left+b.w+4,Math.max(b.left-4,b.X(col)));','let x=Math.min(b.left+b.w+4,Math.max(b.left-4,b.X(col)));');
frame=replace(frame,'const y=end?b.Y(end)-','let y=end?b.Y(end)-');
frame=replace(frame,'const ox=from?b.X(from)','let ox=from?b.X(from)');
frame=replace(frame,'const oy=from?b.Y(start+1)','let oy=from?b.Y(start+1)');
frame=replace(frame,'  const lip=from?Math.min(y-1,oy+b.b*.39)',[
  '  if(bridge.equipment){',
  '    const source=from&&connection(s,b,from,start+1,sign),sink=end&&connection(s,b,col,end,0);',
  '    if(source)[ox,oy]=source;',
  '    if(sink)[x,y]=sink;',
  '  }',
  '  const lip=from?Math.min(y-1,oy+b.b*.39)'].join('\n'));
frame=replace(frame,'return {layout,icons,duel,enter,intro,skip,','return {atlasOld,layout,icons,duel,enter,intro,skip,');
frame=replace(frame,'host.connect({select,seek,toggle,version});','host.connect({select,seek,toggle,version,prior:Art.atlasOld});');
frame=replace(frame,'    window.spare=simple;', '    host.equipment=simple;simple=true;window.spare=true;');
for(const m of frame.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(m[1]);
page=replace(page,start[0],'const Sheet='+JSON.stringify(frame).replace(/</g,'\\u003c')+';');
page=replace(page,'<title>Bloodletting　·　战中 UI 确认稿与现行对照</title>','<title>Bloodletting　·　器形八件</title>');
page=replace(page,'<iframe id="desk"',read('folio.html')+'\n<iframe id="desk"');
page=replace(page,'<section aria-label="战中 UI 确认稿与现行对照控制">','<section aria-label="瓶内器物对照">');
page=replace(page,'<h1>双瓶实战</h1>','<button id="return">‹ 器物图录</button>');
page=replace(page,'<button id="old" title="完整 Demo 现行 UI">现行</button><button id="new" title="2026-12-17 已确认的战中 UI">确认稿</button>',
  '<button id="old">原器</button><button id="new">新形</button>');
// No fork of any rule or card. The fourth sample is a bench layout, not a run.
const orig=read(combat+'review.js');
let js=replace(orig,'window.Voyage={BL,','window.Voyage={BL,forms:Forms,equipment:true,');
js=replace(js,"  showRecord();view(simple)","  showRecord();view(simple);Folio.start()");
js=replace(js,"  controller=api;","  controller=api;Folio.bench();");
js=replace(js,"  controller.version(b);","  controller.version(b);Folio.compare(b);");
js=replace(js,'按住空格看现行','按住空格看原器');
const all=['surface','forms','folio'].map(n=>read(n+'.js')).join('\n')+'\n'+js;
new Function(all);
page=replace(page,script(orig),script(all));
fs.writeFileSync(path.join(__dirname,'index.html'),page);
console.log('Eight pieces on the reviewed desk · '+Buffer.byteLength(page)+' bytes')
