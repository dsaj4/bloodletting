'use strict';
// From repo root or this folder, node build.cjs [--check]. No upstream writes.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const here=__dirname,pack=path.resolve(here,'../2026-12-18-pack'),verify=path.resolve(here,'../2026-12-18-iteration');
const read=name=>fs.readFileSync(path.resolve(here,name),'utf8').replace(/\r/g,'');
const hash=d=>crypto.createHash('sha256').update(d).digest('hex').slice(0,16);
const cards=require('./catalog.cjs');
const display=require('./shared-text.cjs');
// Replay all source builders in the handoff's virtual FS. The packing stage also
// reads those fresh intermediate plates if a shared source is still in progress.
const pre=read(path.join(verify,'verify.cjs')).split('for(const file of expected){')[0];
const {io,outputs}=Function('require','__dirname',pre+'\nreturn {io,outputs}')(require,verify);
for(const [file,data] of outputs)console.log(data.equals(fs.readFileSync(file))?'OK':'DIFF',hash(data),path.basename(path.dirname(file)),path.basename(file));
const src=read(path.join(pack,'build.cjs')).split('const demo=assemble(')[0];
if(!src.includes('const assemble=')||src.includes('fs.writeFileSync'))throw Error('请核对背包组装入口');
const {table,main,stage,game,assemble,once,segment}=Function('require','__dirname',src+
  '\nreturn {table,main,stage,game,assemble,once,segment}')(id=>id==='node:fs'?io:require(id),pack);
const effects=require('./effects/attach.cjs')(read,once);
function player(file,text){
  let s=stage(file,text);
  const sub=(a,b)=>{s=once(s,a,b)};
  if(file==='src/cards.js'){
    sub('  const piece=',"  for(const v of "+JSON.stringify(cards)+")cards.push({...v,n:cards.length});\n  const piece=");
    sub('const dimensions=p=>','const dimensions=p=>cards[p.n].tide?(p.r%2?[cards[p.n].h,cards[p.n].w]:[cards[p.n].w,cards[p.n].h]):');
    sub('const direction=p=>','const direction=p=>cards[p.n].tide&&p.spout?(p.r%2?-p.spout:p.spout):');
    sub('  function turn(p) {','  function turn(p) {\n    if(cards[p.n].tide)return {...p,r:cards[p.n].locked?0:(p.r+1)%2};');
    s+='\n'+read('voyage.js')+'\n'+read('wording.js')
  }
  if(file==='src/engine.js'){
    sub('  function rate(s)',read('combat.js')+'\n  function rate(s)');
    sub('  function recipients(r) {','  function recipients(r) {\n    if(code(r.p))return reaches(r);');
    sub('    for(const r of s.relics)traceRelic(s,r);','    rig(s);\n    for(const r of s.relics)traceRelic(s,r);');
    sub('    let floor=0;', '    let floor=0;\n    if(!preview)for(const g of s.groups)g.beak=0;');
    sub('for(const d of obj.dir?[obj.dir]:[-1,1]){','const exits=selectOutlets(s,obj,y,preview);\n        for(const d of exits){');
    sub('q*(obj.dir?1:.5)','q/exits.length');
    sub('const active=p.n===17?', 'const active=code(p)?shine(s,r):p.n===17?');
    sub('r.active=!r.wet','r.active=code(r.p)?shine(s,r):!r.wet');
    sub('    const bonus=n=>','    if(s.ebb)return forecast(s,g,target);\n    const bonus=n=>');
    sub('function quake(s,n) {','function quake(s,n,chosen) {');
    sub('const g=candidates[0];','const g=chosen||candidates[0];');
    sub('g.v-=lost;g.at=0;','g.v-=lost;g.hooks=0;g.at=0;');
    sub('  function fire(s,g,t) {','  function fire(s,g,t) {\n    if(s.ebb||t.ebb)return release(s,g,t);');
    sub('    let tick=0;', '    if(me.ebb||foe.ebb){\n      Object.defineProperty(me,"other",{value:foe});Object.defineProperty(foe,"other",{value:me});\n      refresh(me);refresh(foe)\n    }\n    let tick=0;');
    sub('apply(me,dt,frac,p);apply(foe,dt,frac,q);','apply(me,dt,frac,p);apply(foe,dt,frac,q);\n          if(me.ebb)for(const r of me.relics)if(code(r.p)===117)r.active=shine(me,r);');
  }
  if(file==='src/engine.js')s=effects.witness(s);
  if(file==='src/run.js'){
    sub('spec:structuredClone(this.hero),inputs:', 'spec:structuredClone(this.hero),catalog:this.hero.items.map(p=>({uid:p.uid,id:cards[p.n].id})),inputs:');
    sub('this.hero=initial();this.uid=3;', 'this.hero=EbbItems.classic?initial():EbbItems.init();this.uid=this.hero.items.length;');
    sub('this.loot=this.draw(', 'this.loot=EbbItems.classic?this.draw(');
    sub('all(1,12),3);','all(1,12),3):EbbItems.loot(this);');
    sub('    stock(){','    stock(){\n      if(!EbbItems.classic){this.shelf=EbbItems.stock(this);return}');
    sub('if(!p.spout)opts.spout=8;', 'if(!p.spout&&!m.tide)opts.spout=8;');
    sub('if(m.hit&&!p.pierce','if(m.hit&&!m.tide&&!p.pierce');
  }
  if(file==='src/rite.js'){
    sub('const size=p=>p.wide?', 'const size=p=>p.n?BL.dimensions(p):p.wide?');
    sub('  function rotation(m,count){','  function rotation(m,count){\n    if(BL.cards[m.n]?.tide)return BL.cards[m.n].locked?0:(m.r+Number(count))%2;')
  }
  if(file==='src/bloodlines.js')sub('return {...v,id:m.id,key,value,[key]:value,bonus,spout:', 'return {...v,id:m.id,key,value,[key]:value,...(v.tide?{hit:(v.hit||0)+(m.hit||0),shield:(v.shield||0)+(m.shield||0)}:{}),bonus,spout:');
  if(file==='pack/refit.js'){
    sub('    return [v.name+(v.bonus?', "    if(v.tide)return [v.name,EbbWords.clauses(v,p).join('')];\n    return [v.name+(v.bonus?");
    sub('      if(s.screen===\'shop\'){', "      if(EbbItems.trial&&s.screen==='map'&&!Voyage.run.path.length){Voyage.run.open=['8A'];s.next=['8A'];Journey.pass(s,'8A');return}\n      if(s.screen==='shop'){");
    sub("    html+=button('details',1300",`    if(p&&s.details&&BL.cards[p.n]?.tide)html+='<button type="button" class="ebbRead" data-ebb-card="'+BL.cards[p.n].id+'" style="'+box(1145,797,138,40)+'">查词条</button>';
    html+=button('details',1300`);
    sub("  function doneMark(ok,hot){","  function doneMark(ok,hot){\n    if(EbbItems.trial&&!Voyage.run.path.length)label(1174,844,'勾印直战重炮',rusty,23);");
    sub('const rot=p=>p&&','const rot=p=>p&&!BL.cards[p.n]?.locked&&');
    sub('},(p.wide?p.r>=2:p.r)?-1:1,1)','},BL.direction(p)||1,1)');
    sub('    const dir=BL.direction(p)||1;', '    const dir=BL.cards[p.n].tide===23?1:BL.direction(p)||1;');
    sub('const cell=large?78:54;', 'if(BL.cards[n].tide){const span=Math.max(...BL.dimensions(p));if(!p.x||large)d=Math.min(d,(large?138:126)/span)}\n    const cell=large?78:54;');
    sub('      if(Flow.active&&!f.byId[r.p.uid]?.active)continue;\n      const [u,v]=cell(r.p.x,r.p.y);\n      for(const {x:i,y:j,target} of r.rays){',`      if(Flow.active&&!f.byId[r.p.uid]?.active)continue;
      const [u,v]=cell(r.p.x,r.p.y);
      const live=f.byId[r.p.uid],k=BL.cards[r.p.n].tide;
      for(const {x:i,y:j,target} of r.rays){
        if((k===105||k===117)&&i===r.p.x)continue;
        if(k===117&&live?.needle&&Math.sign(i-r.p.x)!==-live.needle)continue;
        const eligible=!k||live&&target&&BL.recipients(live).includes(f.byCell[[i,j]]);`);
    sub("dashes([u,v,...pt],t*.45,target?'#e1bd75'","dashes([u,v,...pt],t*.45,target&&eligible?'#e1bd75'");
    sub('    for(const r of f.relics)if(r.wet',`    if(Flow.active){
      for(const r of f.relics)if(BL.cards[r.p.n].tide&&(r.active||r.brine)){
        const [px,py]=b.cell(r.p.x,r.p.y);
        label(px+b.d*.36,py-b.d*.32,r.active?'✦':'◌',r.active?'#fff0ac':mint,22)
      }
      for(const group of f.groups)if(group.beak){
        const edge=group.beak<0?group.left:group.right;
        const lip=Math.max(...group.grid.filter(c=>c[0]===edge).map(c=>c[1]));
        const [px,py]=b.cell(edge,lip);
        label(px+b.d*.32*group.beak,py-b.d*.26,group.beak<0?'◀':'▶','#ff6343',22)
      }
    }
    for(const r of f.relics)if(r.wet`);
    sub('if(r.wet&&r.p.n!==17)', 'if(r.wet&&r.p.n!==17&&!BL.cards[r.p.n].tide)');
    sub("    if(s.details){\n      label(x,y-52", "    if(p&&BL.cards[p.n]?.tide&&!singleHeart&&id!=='shell'&&id!=='core')return ebbLabel(s,p,x,y,name,text,z,list,local);\n    if(s.details){\n      label(x,y-52");
    sub('  function examine(s,t,h,b,z){',read('label.js')+'\n  function examine(s,t,h,b,z){')
  }
  if(file==='src/objects.js'){
    sub("ids:Object.keys(library).filter(k=>k!=='filled')","ids:Object.keys(library).filter(k=>k!=='filled').concat(EbbItems.list.map(v=>v.id))");
    sub('  function get(id,yaw=0,pitch=.245,pulse=0){','  function get(id,yaw=0,pitch=.245,pulse=0){\n    const plate=window.Voyage?.engraved?.(id,yaw,pitch);if(plate)return plate;')
  }
  if(file==='loot/loot.js'){
    sub('if(s.lens)html+=note(758,578,373,','if(s.lens)html+=note(p.tide?741:758,578,p.tide?438:373,');
    sub("'<b>'+p.name+'</b>'+p.desc,'prize reading',141","'<b>'+p.name+(p.tide?' · '+p.id:'')+'</b>'+(p.tide?EbbWords.plaque(p):p.desc),p.tide?'prize reading ebbText':'prize reading',141");
    sub("+' 格，容量 '+m.cap+'。'+m.desc", "+(m.relic?' 格，圣物。':' 格，需水 '+m.cap+' L。')+m.desc");
    sub('  const gifts=s=>','  for(const a of EbbItems.list)foot[a.n]=a.w===3?.144:a.w===2?.214:.405;\n  const gifts=s=>');
    sub('  function specs(v){','  function specs(v){\n    if(v.tide)return EbbItems.stats(v);');
    sub('m.wide?2:1','m.tide?m.w*m.h:m.wide?2:1');
    sub('w=(base.wide?308:', 'w=(base.h===2?222:base.wide?308:');
    sub('for(let j=0;j<(p.wide?2:1);j++){','if(p.tide){c.save();c.fillStyle=iv;c.textAlign="center";c.font="bold 24px KaiTi,serif";c.fillText(p.name+"  ·  "+(p.relic?"圣物":p.w+"×"+p.h),773,549);c.restore()}\n      else for(let j=0;j<(p.wide?2:1);j++){');
    sub('if(p.spout)stroke([791','if(p.spout&&!p.tide)stroke([791')
  }
  if(file==='loot/mesh-shot.js'&&s.includes('0,-430,0,-263'))sub("if(player){\n        stroke([0,-430,0,-263]","if(player&&!Voyage.run.game.me.ebb){\n        stroke([0,-430,0,-263]");
  if(file==='loot/fall.js'){
    sub('          at(x,y,()=>vessel(id,0,0,size*','          if(Voyage.forms.has(n)){Voyage.inRack(c,p,x,y,size,player);continue}\n          at(x,y,()=>vessel(id,0,0,size*')
  }
  if(file==='temple/glass.js')sub('  function piece(p,x,y,d,active=false,rail=true){','  function piece(p,x,y,d,active=false,rail=true){\n    if(p.n&&window.Voyage?.forms?.has(p.n))return Voyage.inRack(c,p,x,y,d);');
  if(file==='workshop/market.js')sub("    let html='';\n    if(!s.dish){",`    let html='';
    if(!s.dish){
      const v=Number.isInteger(s.picked)&&!s.sold.includes(s.picked)&&shelf[s.picked];
      if(v?.tide)html+=note(800,825,953,'<b>'+v.name+'　'+v.id+'　'+v.w+'×'+v.h+'　'+(v.relic?'圣物':v.cap+' L　'+v.port)+'</b>'+EbbWords.plaque(v),'trayText',131);`);
  if(file==='workshop/atelier.js')sub('    if(s.live){\n      if(m.shield)', '    if(s.live){\n      if(m.tide)return EbbItems.stats(m);\n      if(m.shield)');
  return s
}
function forms(s){
  const sub=(a,b)=>{s=once(s,a,b)};
  sub('const n=cell*(wide?2:1)', 'const n=cell*(wide===3?3:wide?2:1)');
  sub('  const order=[3,4,8,12,1,2,5,7];',read('carvings.js')+'\n  const order=[3,4,8,12,1,2,5,7];');
  sub('      const wide=n===5||n===7;', '      const card=BL.cards[n],wide=card.tide?Math.max(card.w,card.h):n===5||n===7;');
  sub('const base=wide&&turn?upright(n):mesh(n,step);','const base=card.tide?tideMesh(n,turn):wide&&turn?upright(n):mesh(n,step);');
  sub('Ornaments.fit(style,n,base,turn),pitch,yaw,cell,wide,style,n','card.tide?base:Ornaments.fit(style,n,base,turn),pitch,yaw,cell,wide===1?false:wide,style,n');
  sub('glaze.drawImage(Cabinet.get(id,yaw,.25),0,0);','glaze.drawImage(Cabinet.get(id,yaw,.25),0,0,118,118);');
  sub('Voyage.prime();',read('casts.js')+'\nVoyage.prime();\n'+once(read('cabinet.js'),"/*STYLE*/''",JSON.stringify(read('cabinet.css'))));
  return s
}
function desk(s){
  const sub=(a,b)=>{s=once(s,a,b)};
  sub('at(0,0,scale*dir,scale,()=>{g.drawImage(stamp,', 'at(0,0,scale*(BL.cards[m.n].tide===23?1:dir),scale,()=>{g.drawImage(stamp,');
  sub('  if(p.h===2){\n    y=p.y+', '  if(BL.cards[n].tide)return [x+side*24*k,y-(side?8:38)*k];\n  if(p.h===2){\n    y=p.y+');
  sub('  function inspect({s,obj:g,p}){',read('signals.js')+'\n  function inspect({s,obj:g,p}){\n    if(cards[p.n].tide||g.parts&&s.ebb)return tideInspect(s,g,p);');
  sub('content+=readout(s,overview)+','content+=tideInk(s)+readout(s,overview)+');
  sub('#ink .focusStrip.tight{gap:17px}', '#ink .focusStrip.tight{gap:17px}\n'+read('signals.css'));
  sub('    for(const ray of r.rays){',`    for(const ray of r.rays){
      if([105,117].includes(BL.cards[r.p.n].tide)&&!ray.dx)continue;
      if(BL.cards[r.p.n].tide===117&&r.needle&&ray.dx!==-r.needle)continue;`);
  sub('  if(prep&&!carried)traceRelics(s,b);','  if(!carried&&(prep||s.ebb))traceRelics(s,b);');
  return effects.table(s)
}
function engine(search=''){
  const source=f=>player('src/'+f+'.js',read('../../../../../../prototypes/first-playable/src/'+f+'.js'));
  return Function('module','location',['cards','engine','run'].map(source).join('\n')+'\nreturn {BL,EbbItems}')(undefined,{search})
}
function build(){
  const sheet=desk(table),extra=forms(main);
  const demo=display(assemble(require,path.join(game,'tools'),sheet,extra,player))
    .replace(/document\.title=([^;\n]+);/g,(_,v)=>'document.title='+v+'+" | 退潮时分 · 器物试用";');
  for(const source of [sheet,demo])for(const [,body] of source.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(body);
  return demo
}
if(require.main===module){
  const data=build(),file=path.join(here,'demo.html');
  if(process.argv.includes('--check')){
    if(!Buffer.from(data).equals(fs.readFileSync(file)))throw Error('器物版需重新组装')
  }else fs.writeFileSync(file,data);
  console.log('demo.html',Buffer.byteLength(data),hash(data))
}
module.exports={engine,build};
