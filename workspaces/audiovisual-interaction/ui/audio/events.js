// An observer of the first act. No changes to the Run, scene clock, hit tests or RNG.
'use strict';
const ActEvents = window.ActEvents = (() => {
  const {fx, cancel, dip, scene, warm} = ActAudio;
  const beds = {
    title:   ['vespers',  'vault',    1,   .78],
    manual:  ['vespers',  'vault',    .57, .53, 2820],
    map:     ['soundings','strait',   .91, 1.1],
    shop:    ['crucible', 'coals',    .88, 1.2],
    temple:  ['palms',    'vault',    .95, .84],
    rest:    ['palms',    'strait',   .88, .62],
    blade:   ['eclipse',  'deep',     .87, .8],
    tide:    ['eclipse',  'strait',   .88, 1.26],
    loot:    ['flotsam',  'vault',    .87, .82],
    bonus:   ['flotsam',  'vault',    .95, .65],
    arrival: [null,       'vault',    0,  1.27],
    report:  [null,       'deep',     0,   .6],
    victory: ['beacon',   'strait',   1,   .87],
    defeat:  ['hollow',   'deep',     .95, .93],
  };
  let place = '', room = 'map', journal = false, remembered, lastTide;
  let action, cueIndex = 0, timeline = [], intro = 0, variation = 0;
  let beat = -1, heavy = -1, preview = null;
  let warned = new Set();
  const pitch = () => [1,.967,1.017,.985,1.035][variation++ % 5];
  function change(id, start) {
    if (place === id && start == null) return;
    // A new upstream screen can run without a score until it gets its own cue.
    if (id !== 'arrange' && !Object.hasOwn(beds,id)) {
      cancel();
      place='';
      remembered=null;
      scene({});
      return;
    }
    if (place === 'arrange') {
      cancel('preview');
      preview = null;
      fx('satchel',{rate:.87,pan:.21});
    }
    if (place === 'tide') cancel('tide');
    place = id;
    remembered = null;
    journal = false;
    if (id === 'arrange') {
      fx('satchel',{pan:.21});
      const music = beds[room]?.[0] || 'soundings';
      scene({music,bed:'vault',score:.59,air:.65,cutoff:3240,fade:.42});
      return;
    }
    const [music,bed,score,air,cutoff] = beds[id];
    scene({music,bed,score,air,cutoff,start,fade:id==='report'?.37:id==='title'?.52:.73});
    if (id==='map') warm('oar','satchel','sleeve','bottle','hook');
    if (id==='loot') warm('topple','spill','rise','chest');
    if (id==='tide') lastTide = -1;
  }

  function title(which) {
    ActAudio.unlock();
    if (which==='bolt') fx('gate',{priority:1});
    else if (which==='paper') fx('page',{pan:.12,rate:pitch()});
  }
  function book(open, won) {
    if (journal===open) return;
    journal = open;
    fx('page',{rate:open?1:.87});
    const [music,bed,score,air] = beds[won?'victory':'defeat'];
    scene({music,bed,score:open?.52:score,air,cutoff:open?3050:16600,fade:.41});
  }
  function stateOf(s) {
    if (s.screen === 'arrange') room = s.back?.screen || 'temple';
    change(s.screen);
    const old = remembered;
    const x = remembered = {
      picked:s.picked, target:s.target, details:s.details, lens:s.lens,
      axis:s.axis, dish:s.dish?.kind, part:s.dish?.uid, armed:s.armed,
      recycle:s.recycle, forge:s.dish?.key, items:s.units?.length
    };
    if (!old) return;
    if (s.screen==='arrange' && x.items<old.items) {
      fx('kiln',{rate:1.31,volume:.86});
      fx('coin',{delay:.24,pan:-.21});
    } else if (old.details!==x.details || old.lens!==x.lens) {
      fx('page',{rate:1.43,volume:.7});
    } else if (s.screen==='arrange' && x.picked!==old.picked) {
      fx(x.picked?'lift':'touch',{pan:.11,rate:pitch()});
    } else if (s.screen==='shop' && x.dish!==old.dish) {
      fx(x.dish?'lift':'touch',{pan:.17,rate:x.dish?.86:1.02});
    } else if (s.screen==='rest' && (old.picked!==x.picked || old.target!==x.target) ||
        s.screen==='temple' && old.picked!==x.picked && x.picked!=null ||
        old.part!==x.part || old.forge!==x.forge || old.recycle!==x.recycle ||
        old.armed && !x.armed || old.axis!=null && x.axis==null) {
      fx('touch',{rate:pitch()});
    }
  }
  function placed(s,id,ok,turn,wasJoined) {
    if (!ok) { fx('deny'); return; }
    const p = s.units.find(m=>m.id===id);
    const joined = p?.x && Bloodlines.preview(s).byId[id]?.members?.size > 1;
    const sound = joined&&!wasJoined?'join':turn?'turn':p?.x?'seat':'satchel';
    fx(sound,{rate:pitch(),pan:p?.x?-.23:.32});
  }
  function tide(age) {
    const i = Math.floor((age+.2)/6.24);
    const time = (age+.2) % 6.24;
    const count = 2*i + (time>=.92?2:time>=.32?1:0);
    if (lastTide !== count && count>0 && (time>=.92?time-.92:time-.32)<.16)
      fx('tap',{rate:count%2?1.05:.91,volume:.66,pan:-.26,tag:'tide'});
    lastTide = count;
  }

  // Timed cues follow the same progress as the canvas. A skipped sequence has no timers to leak.
  const cues = {
    sail: [[0,'oar']],
    leave: [[0,'sleeve',0,.53]],
    lift: [[0,'lift']],
    ready: [[0,'grip']],
    present: [[0,'sleeve'],[.52,'lift']],
    deny: [[0,'deny']],
    bloom: [[0,'rack',0,.59,1.24]],
    buy: [[0,'coin'],[.141,'grip',-.12,.77],[.59,'seat',.07],[.744,'hook',.13,.46,1.25]],
    forge: [[0,'coin'],[.081,'grip',-.1,.68],[.337,'kiln'],[.432,'anvil',-.11,.79],
            [.573,'anvil',.08,.7,1.12],[.642,'drain',.13,.62],[.892,'join',.04]],
    mark: [[0,'oath'],[.52,'chime',.1,.71,1.05]],
    consecrate: [[0,'anoint'],[.5,'join',0,.71,.86]],
    tend: [[0,'grip',0,.61],[.444,'heal']],
    oath: [[0,'oath'],[.428,'bubble',0,.93],[.756,'pierce',-.21,.63]],
    flood: [[0,'oath'],[.26,'flood',.13],[.433,'break',-.22],[.746,'chest',-.31,.78]],
    bless: [[0,'anoint'],[.36,'heal',-.24,.67]],
    claim: [[0,'drain',.17,.68],[.42,'chest',-.11]],
    // Seconds below are measured at the hinge, the first liquid and the three pressure fronts.
    pour: [[.34,'hook',.49,.56,.82],[1.20,'tilt',.43],[2.46,'topple',.28],
           [2.70,'spill',.13],[4.06,'rise',-.43,.83,.97],[4.503,'rise',0,.86,1.047],
           [4.946,'rise',.4,.87,1.15]].map(([time,...v])=>[time/6.52,...v])
  };
  function motion(a,s,quiet) {
    action = a;
    cueIndex = 0;
    timeline = cues[a.kind] || [];
    if (a.kind==='lift' && s.picked==='coins') timeline = [[0,'coin',.42,.66]];
    if (a.kind==='claim' && s.picked==='coins') timeline = [[0,'coin',.24]];
    if (a.kind==='tend' && s.picked==='hone') timeline = [[0,'kiln',0,.57],[.46,'anvil']];
    if (a.kind==='buy' && a.item.unit==='心血') timeline = [[0,'oath'],...timeline.slice(1)];
    if (quiet && timeline.length>1) {
      const single = {buy:timeline[0][1],forge:'anvil',tend:s.picked==='hone'?'anvil':'heal',
        claim:'chest',bless:'anoint',flood:'flood',mark:'chime',oath:'oath'};
      timeline = [[0,single[a.kind]||timeline[0][1]]];
    }
    if (['forge','buy','oath','flood','consecrate'].includes(a.kind)) dip(.7,.27);
    if (a.kind==='pour') change('loot');
    if (!a.lead || quiet) progress(a);
  }
  function progress(a) {
    if (action!==a) return;
    while (cueIndex<timeline.length && a.p>=timeline[cueIndex][0]) {
      const [p,name,pan=0,volume=1,rate=1] = timeline[cueIndex++];
      if ((a.p-p)*a.duration>.25) continue;
      fx(name,{pan,volume,rate,tag:a.kind});
      if (name==='topple') dip(.57,.4);
    }
  }
  function finish(a) {
    if (a.kind==='pour' && a.p<.99) cancel('pour',.065);
    if (action===a) { timeline=[]; action=null; }
  }
  function flow(active, running, t, marks) {
    if (active && !preview) {
      fx('sluice',{pan:-.23,volume:.57,tag:'preview'});
    } else if (preview && (!active || running!==preview.running)) {
      cancel('preview');
      fx('touch',{rate:running?1.15:.86});
    }
    if (active && preview && running && preview.running && t>=preview.t && t-preview.t<.28) {
      if (marks.some(m=>m.t>preview.t && m.t<=t))
        fx('bubble',{pan:-.21,rate:1.23,volume:.77,tag:'preview'});
    }
    preview = active ? {running,t} : null;
  }

  const setup = [
    [.28,'sleeve',-.48,.94,1],[.71,'sleeve',.5,.86,.91],
    [1.16,'bottle',-.47,1.03,1],[1.69,'bottle',.47,1,.88],
    [2.73,'grip',-.41,.91,1.1],[3.16,'grip',.41,.87,.86],
    [3.99,'hook',-.44,1,1],[4.46,'hook',.44,.95,.887],
    [4.84,'heart',-.38,.87,1],[5.07,'sleeve',.42,.52,.87],[5.802,'heart',-.38,.74,1]
  ];
  const battleMusic = run => ({boss:'leviathan',elite:'riptide'}[run.node.type] || 'pulse');
  function arrival(run) {
    change('arrival');
    intro = 0;
    beat = heavy = -1;
    warned.clear();
    warm('sluice','warn','ready','blade','wound','heart','vein',battleMusic(run));
  }
  function placing(t) {
    while (intro<setup.length && t>=setup[intro][0]) {
      const [at,name,pan,volume,rate] = setup[intro++];
      if (t-at<=.22) fx(name,{volume,pan,rate,tag:'arrival'});
    }
  }
  function fight(run) {
    cancel('arrival',.055);
    place='fight';
    const boss = run.node.type==='boss';
    const elite = run.node.type==='elite';
    const offset = boss ? 0 : elite ? (run.battles.length>=2?30:0) : [0,9,36][run.battles.length%3];
    scene({music:battleMusic(run),bed:'vein',score:boss?.93:.84,air:1.03,start:offset,fade:.33});
    fx('sluice',{priority:1});
  }
  function pulse(s) {
    const n = s.heart, t = s.t;
    const phase = t * [1.04,1.29,2/3][n] - [.217,.154,.269][n];
    const cycle = Math.floor(phase);
    const low = s.hp < .23*s.max;
    if (cycle>beat && phase-cycle<.25 && !(n===2 && t%6>=4.08 && t%6<5.31))
      fx(['heart','twins','slow'][n],{volume:low?1.32:.76,pan:-.27,tag:'pulse'});
    beat=cycle;
    const count = Math.floor((t-4.663)/6);
    if (n===2 && count>heavy && t%6<4.98) fx('surge',{pan:-.29,tag:'pulse'});
    heavy=count;
  }
  function cancelWarning(uid) {
    if (uid!=null) {
      cancel('warn'+uid,.026);
      warned.delete(uid);
    } else {
      for (const n of warned) cancel('warn'+n,.026);
      warned.clear();
    }
  }
  function report(won) {
    cancelWarning();
    cancel('pulse');
    change('report');
    fx(won?'win':'loss',{priority:3});
  }
  function combat(e, obj, t) {
    const pan = e.side?.43:-.43;
    const to = -pan;
    const id = e.uid;
    const gap = t-e.t;
    if (e.type==='warn') {
      const left = e.at-t;
      if (left<.14) return;
      warned.add(id);
      dip(.5,Math.min(1,left*.71));
      fx('warn',{pan,rate:1.5/left,volume:1.04,tag:'warn'+id,key:'warn'+id,priority:3});
      return;
    }
    if (e.side && (e.type==='fire'||e.type==='quake' && e.cancel)) cancelWarning(id);
    if (gap>.29) return;
    switch (e.type) {
      case 'ready':
        if (!e.side) {
          fx('ready',{pan,rate:e.sub?.932:1,priority:2,gap:.097});
          dip(.77,.12);
        }
        break;
      case 'knock': fx('empty',{pan,gap:.18,rate:pitch()}); break;
      case 'resist': fx('empty',{pan,rate:.79}); break;
      case 'sub':
        if (e.on) fx('bubble',{pan,volume:.68,rate:pitch(),gap:.25});
        break;
      case 'over': if (e.on) fx('flood',{pan,volume:.79,gap:1.8}); break;
      case 'unshield': fx('unshield',{pan,volume:.71,gap:.22}); break;
      case 'relic':
        if (e.on && e.t>.12) fx('relic',{pan,gap:.33,volume:.77,rate:pitch()});
        break;
      case 'heat': fx('heat',{rate:1+.018*Math.min(8,e.level)}); break;
      case 'quake': fx(e.cancel?'break':'quake',{pan,priority:2}); break;
      case 'bell': fx('chime',{pan:to,rate:.86,priority:2}); break;
      case 'wick': fx('kiln',{pan,rate:1.31,volume:.66}); break;
      case 'intercept': fx('drain',{pan}); break;
      case 'spillEnd': fx('flood',{pan}); break;
      case 'fire': {
        const delay = Math.max(0,.173-gap);
        const impact = e.hit>=8;
        const who = name => name+e.side;
        const weapon = e.quake?'chime':e.hit&&(e.pierce||obj?.pierce)?'pierce':impact?'hammer':
          e.hit?'blade':e.shield?'shield':e.drain?'drain':e.flood?'flood':
          e.healed||e.heal?'heal':e.bells||e.knocks?'chime':e.flow||e.own||e.hook?'current':'touch';
        fx(weapon,{key:who(weapon),pan,rate:e.side?.931:pitch(),priority:2});
        if (e.shield && weapon!=='shield') fx('shield',{pan,volume:.77,delay:.04});
        if (e.blocked) fx('block',{pan:to,key:who('block'),delay,priority:2});
        if (e.damage) fx('wound',{pan:to,key:who('wound'),delay,rate:impact?.89:pitch(),
                                volume:impact?.97:e.side?.94:.78,priority:1});
        if (e.flood && weapon!=='flood') fx('flood',{pan:to,delay,volume:.83});
        if (e.drain && weapon!=='drain') fx('drain',{pan,delay:.064,volume:.64});
        if (e.healed && weapon!=='heal') fx('heal',{pan,delay:.126,volume:.66});
        dip(impact?.55:.69,.195);
        break;
      }
    }
  }
  return {change,title,book,stateOf,placed,tide,motion,progress,finish,flow,
    arrival,placing,fight,pulse,combat,cancelWarning,report};
})();
