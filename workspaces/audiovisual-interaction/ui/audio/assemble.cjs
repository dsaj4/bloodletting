// Read only the two finished HTML inputs. No scene code or builder is executed.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const catalog = require('./catalog.js');
const home = path.resolve(__dirname, '../../../../docs/development/tasks/T-066-scene-art/records');
const read = file => fs.readFileSync(path.join(__dirname,file),'utf8').replace(/\r\n/g,'\n');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const encode = x => JSON.stringify(x).replace(/<\/script/gi,'<\\/script');
const script = js => '<script>\n'+js+'\n</script>';
const variants = [
  ['2026-12-18-pack','demo.html'],
  ['2026-12-18-ebb-tide-items','ebb-tide.html']
];

function only(text, anchor) {
  const at = text.indexOf(anchor);
  if (at<0 || text.indexOf(anchor,at+anchor.length)>=0)
    throw Error('找不到唯一接入点，请复核上游变动 '+anchor.slice(0,72));
  return at;
}
function patch(source, edits) {
  for (const [a,b] of edits) {
    const i = only(source,a);
    source = source.slice(0,i)+b+source.slice(i+a.length);
  }
  return source;
}
function span(text,left,right) {
  const i = only(text,left), j = text.indexOf(right,i+left.length);
  if (j<0) throw Error('找不到结束点 '+right);
  return text.slice(i,j);
}
function check(html) {
  for (const [,js] of html.matchAll(/<script>([\s\S]*?)<\/script>/gi)) new Function(js);
}
function bank() {
  const out = {};
  const groups = {music:catalog.music,beds:catalog.beds,fx:Object.assign({},...catalog.groups.map(g=>g[1]))};
  for (const [bus,entries] of Object.entries(groups)) {
    const folder = path.join(__dirname,'assets',bus);
    const files = fs.readdirSync(folder).filter(x=>x.endsWith('.ogg'));
    if (files.length!==Object.keys(entries).length) throw Error('音频清单不一致 '+bus);
    for (const name of Object.keys(entries)) {
      const value = fs.readFileSync(path.join(folder,name+'.ogg'));
      if (name in out || value.toString('ascii',0,4)!=='OggS' || !value.includes('OpusHead'))
        throw Error('音频名称重复或容器有误 '+name);
      out[name] = [bus,value.toString('base64')];
    }
  }
  return out;
}

function combat(html) {
  // The parent owns lifetime, mute state and mix. Never initialize an audio
  // context when the hidden iframe prerenders its first pair of bottles.
  const controller = span(html,'const Sound=(()=>{','</script>');
  const legacy = span(html,"      if(e.type==='fire'){\n        Sound.play(", '\n    }\n  }');
  const adapter = [
    'const Sound={start:parent.ActAudio.unlock, toggle:parent.ActAudio.toggle,',
    '  cancel:()=>parent.ActEvents.cancelWarning()};',
    "document.addEventListener('keydown',e=>parent.ActMixer.key(e),true);",
    "document.addEventListener('pointerdown',e=>{if(!e.target.closest('[data-do=mix]'))parent.ActMixer.close()},true);"
  ].join('\n');
  const result = patch(html,[
    [controller,adapter+'\n'],
    [legacy,'      parent.ActEvents.combat(e,obj,f.t);'],
    ['if(!host.audible)muted=Sound.toggle();',
      "muted=!host.audible;parent.ActMixer.close();parent.ActEvents.arrival(run);"],
    ['  now=t;begin();\n  arrival.bottle(left,t);','  parent.ActEvents.placing(t);\n  now=t;begin();\n  arrival.bottle(left,t);'],
    ["controls();Sound.play('open');","controls();parent.ActEvents.fight(run);"],
    ["Sound.play(run.report.win?'win':'loss');","parent.ActEvents.report(run.report.win);"],
    ['Sound.pulse(ms/1000,run.game.me.hp<run.hero.max*.23)','parent.ActEvents.pulse(run.game.me)'],
    ["      btn('screen',svg(",[
      "      btn('mix',svg('M5 3v8m0 4v6M12 3v3m0 4v11M19 3v12m0 4v2M2 11h6v4H2zM9 6h6v4H9zM16 15h6v4h-6z'),'tool')+",
      "      btn('screen',svg("
    ].join('\n')],
    ["    tools.lastChild.setAttribute('aria-label','切换全屏');",
      "    tools.children[1].setAttribute('aria-label','声音设置');\n    tools.children[1].title='声音设置 (V)';\n    tools.lastChild.setAttribute('aria-label','切换全屏');"],
    ["    if(id==='sound'){muted=Sound.toggle();controls()}",
      "    if(id==='sound')Sound.toggle();\n    if(id==='mix')parent.ActMixer.toggle(tools.children[1]);"],
    ['  function controls(){',[
      '  window.updateSoundButton=()=>{',
      '    muted=!parent.ActAudio.enabled;',
      "    if(run&&!Art.arriving&&mode()==='fight')controls()",
      '  };',
      '  function controls(){'
    ].join('\n')]
  ]);
  if (/Sound\.(play|pulse)\(|new AudioContext/.test(result)) throw Error('旧战斗声仍在运行');
  check(result);
  return result;
}

function attach(source, digest, sounds) {
  const duel = source.match(/<script>\s*const DuelSheet=(.+?);\s*<\/script>/);
  if (!duel) throw Error('没有找到双瓶子页');
  const table = combat(JSON.parse(duel[1]));
  const html = patch(source, [[duel[0],'<!-- AUDIO:TABLE -->']]);
  const title = [
    '  const sound=ActEvents.title;',
    '  ActAudio.subscribe(on=>{',
    '    if(on!==ring)rung=clock;',
    "    ring=on;by('bell').setAttribute('aria-pressed',ring);",
    "    by('bell').querySelector('span').textContent=ring?'声音开':'声音关';",
    '    drawTitle();',
    '  });',
    '  function bell(){',
    '    ActAudio.toggle();',
    "    announce(ActAudio.failed?'声音不可用，可继续游戏':ring?'声音已开启':'声音已关闭');",
    '  }\n'
  ].join('\n');
  const marked = patch(html,[
    [span(html,'  // A short synthesized bell','  function drawTitle(){'),title],
    ["    root.hidden=false;cover.hidden=false;","    ActEvents.change('title');\n    root.hidden=false;cover.hidden=false;"],
    ["    chapter=n;cover.hidden=n>=0;", "    ActEvents.change(n>=0?'manual':'title');\n    chapter=n;cover.hidden=n>=0;"],
    ["      if(muted===Front.audible)Front.toggleAudio();","      ActMixer.close();"],
    ['    won=data.battles.at(-1).win;', "    won=data.battles.at(-1).win;\n    ActEvents.change(won?'victory':'defeat',0);"],
    ['  function journal(on){', '  function journal(on){\n    ActEvents.book(on,won);'],
    ["    focus='';elapsed=0;paintEnd()", "    ActEvents.change(won?'victory':'defeat',0);\n    focus='';elapsed=0;paintEnd()"],
    ['function update(focusKey){','function update(focusKey){\n  ActEvents.stateOf(state);'],
    ['  stage.dataset.motion=kind;', '  stage.dataset.motion=kind;\n  ActEvents.motion(anim,state,quiet);'],
    ['  const a=anim;if(!a)return;', '  const a=anim;if(!a)return;\n  ActEvents.finish(a);'],
    ['      if(anim.p>=1)finish()', '      if(anim.p>0)ActEvents.progress(anim);\n      if(anim.p>=1)finish()'],
    ["  if(restored>0){", "  if(restored>0){\n    ActAudio.fx('return',{pan:-.39,delay:quiet?0:.38});"],
    ["  if(anim?.kind==='pour'){e.stopPropagation();", "  if(anim?.kind==='pour'&&!e.target.closest('#mix-map')){e.stopPropagation();"],
    ["  const arrive=t=>{entry=t};\n  const clock=t=>quiet?4:",
     "  const arrive=t=>{entry=t;if(state.screen==='loot')ActAudio.fx('coin',{pan:-.27,volume:.72})};\n  const clock=t=>quiet?4:"],
    ["    const tap=quiet?0:taps(cycle);", "    if(!quiet)ActEvents.tide(age);\n    const tap=quiet?0:taps(cycle);"],
    ["      if(key==='resupply'&&Voyage.run.reroll(s.dish.blood)){",
      "      if(key==='resupply'&&Voyage.run.reroll(s.dish.blood)){\n        ActAudio.fx('rack');"],
    ['    const ok=Rite.move(s,p.id,x,y,turn,slot);',[
      '    const wasJoined=Bloodlines.preview(s).byId[p.id]?.members?.size>1;',
      '    const ok=Rite.move(s,p.id,x,y,turn,slot);',
      '    ActEvents.placed(s,p.id,ok,turn,wasJoined);'
    ].join('\n')],
    ["      announce('放置无效，已退回原位');", "      ActAudio.fx('deny');announce('放置无效，已退回原位');"],
    ["        if(key==='undo')Rite.undo(s);", "        if(key==='undo'&&Rite.undo(s))ActAudio.fx('turn',{rate:.82});"],
    ["        if(key==='redo')Rite.redo(s);", "        if(key==='redo'&&Rite.redo(s))ActAudio.fx('turn');"],
    ["    Flow.tick();","    Flow.tick();\n    ActEvents.flow(Flow.active,Flow.running,Flow.me?.t,Flow.marks);"]
  ]);
  const runtime = [
    'const ActBank='+encode(sounds)+';',
    'const ActMusic='+encode(catalog.music)+';',
    read('engine.js'),read('events.js')
  ].join('\n');
  const assembled = patch(marked,[
    // Resolve top-document anchors before inserting the iframe's own head and body.
    ['</head>','<meta name="bloodletting-audio-input" content="'+digest+'">\n</head>'],
    ['<body>','<body>\n'+script(runtime)],
    ['</body>',read('panel.html')+'\n</body>'],
    ['<!-- AUDIO:TABLE -->',script('const DuelSheet='+encode(table)+';')]
  ]);
  check(assembled);
  return assembled;
}

// Assemble and validate both pages before writing either one.
const sounds = bank();
const outputs = variants.map(([variant,name])=>{
  const source = fs.readFileSync(path.join(home,variant,'demo.html'));
  const digest = sha(source);
  const html = attach(source.toString('utf8').replace(/\r\n/g,'\n'),digest,sounds);
  return {name,html,digest};
});
for (const {name,html,digest} of outputs) {
  const file = path.join(__dirname,name);
  if (process.argv.includes('--check')) {
    if (sha(fs.readFileSync(file))!==sha(html)) throw Error('请重新组装 '+name);
  } else fs.writeFileSync(file,html);
  console.log(name, Buffer.byteLength(html), 'bytes', digest.slice(0,16),'→',sha(html).slice(0,16));
}
