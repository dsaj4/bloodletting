// This script runs only inside the review iframe. Its owner replaces that
// iframe on every jump, even if a duel or post-hit transition is running.
(async () => {
  const desk = parent.desk, cue = reviewStart, {id} = cue;
  const cardInfo = BL.cards.slice(1).map(({id,name,relic}) => ({id,name,relic}));
  const kits = Object.entries(EbbItems.kits).map(([id,[name]]) => ({id,name}));
  const run = Voyage.run;
  const need = (ok, reason) => { if (!ok) throw Error(reason); };
  const visit = node => need(run.enter(node), '未能进入 ' + node);
  const paths = {
    '1A':[], '1B':[], '2A':['1A'], '2B':['1A'], '2C':['1B'],
    '3A':['1A','2A'], '3B':['1A','2A'], '3C':['1A','2B'],
    '4A':['1A','2A','3A'], '4B':['1A','2B','3C']
  };
  for (const [node, prev] of Object.entries({
    '5A':'4A','5B':'4B','5C':'4B','6A':'5A','6B':'5C','6C':'5B','7A':'6B','8A':'7A'
  })) paths[node] = [...paths[prev],prev];

  // Take actual in-engine outcomes for preceding stops. This gives the
  // map, inventory, rewards and journals a consistent history on return.
  function settle(lose = false) {
    need(run.start(), '未能开战');
    const g = run.game;
    if (lose) g.advance(120);
    else {
      const order = run.node.type === 'elite' ? [2,3] : [1,2,3];
      for (let i=1; !g.done && i<=1200; i++) {
        g.advance(i/10);
        for (const uid of order) if (!g.done && BL.full(g.me.byId[uid])) g.click(uid);
      }
    }
    need(g.done && g.win !== lose, '复现失败 ' + run.node.id);
    run.settle();
    run.after();
  }
  function approach(node) {
    for (const prev of paths[node]) {
      visit(prev);
      if (run.stage === 'prep') {
        settle();
        run.reward(0);
        if (run.stage === 'bonus') run.improve(0);
      } else if (run.stage === 'temple') run.improve(0);
      else if (run.stage === 'rest') { if (!run.rest()) run.leave(); }
      else run.leave();
    }
    Voyage.sync(state);
    need(run.open.includes(node), '航线不通 ' + node);
  }
  function loot(elite, bonus) {
    const node = elite ? '3B' : '1A';
    approach(node);
    visit(node);
    settle();
    const {cash,restore,left,spec} = run.report;
    Fall.prepare(spec,run.opponent,null,null);
    if (bonus) run.reward(0);
    Voyage.sync(state);
    state.victory = {elite,cash,restore:+restore.toFixed(2),left:+left.toFixed(2),
      pass:BL.config.pass,gifts:run.loot.map(n=>BL.cards[n].id)};
    Loot.arrive(time);
    placeName();
    update();
  }
  function end(which) {
    let log = cue.log;
    if (which === 'defeat') {
      visit('1A');
      settle(true);
      log = {relicRange:'first',seed:run.seed,path:run.path,visits:run.receipts,battles:run.battles};
    }
    LastVoyages[which] = {name:'Review-'+document.querySelector('meta[name=bloodletting-version]').content+'-'+which,json:JSON.stringify(log,null,2),
      foes:log.battles.map(b=>BL.enemyInfo[BL.nodes[b.node].type][1])};
    Ending.open(which);
    if (id === 'journal') Ending.key(new KeyboardEvent('keydown',{key:'i'}));
  }
  function pack() {
    const v = BL.cards.find(c=>c?.id===cue.item);
    if (v && !v.tide) {
      run.hero=BL.loadout(0,0,v.relic ? [[18,3,5],[19,2,3],[v.n,3,1]] : [[v.n,3,5],[18,2,3],[19,4,3]]);
      run.uid=run.hero.items.length;
      Voyage.sync(state);
    }
    Refit.open(state,false);
    if (anim) finish();
    if (id==='flow') choose('flow');
    if (v) {
      const item=state.units.find(p=>p.n===v.n);
      need(item,'未放入 '+v.name);
      state.picked=item.id;
      state.details=true;
      update();
    }
  }
  function open() {
    // The front gate normally calls reset(), which would replace our Run.
    // Keep the same seeded Run by continuing from the initial map.
    if (id==='title') return;
    if (id.startsWith('manual')) {
      $('manual').click();
      for(let n=1;n<Number(id.slice(-1));n++) $('next').click();
      return;
    }
    if (id==='shelf') return $('ebbOpen').click();
    if (id==='sound') return $('mix-pendant').click();
    if (id==='gate') return $('enter').click();
    const motion = quiet;
    quiet=true;
    Estuary.home(state);
    Front.show(true);
    Front.enterMap();
    quiet=motion;
    $('motion').setAttribute('aria-pressed',quiet);
    if (id==='map'||id==='classicMap') return;
    if (id==='pack'||id==='flow'||cue.item||cue.kit) return pack();
    if (id==='victory'||id==='journal'||id==='defeat') return end(id==='defeat'?'defeat':'victory');
    if (id==='loot'||id==='eliteLoot'||id==='bonus') return loot(id!=='loot',id==='bonus');
    if (id==='sail') return choose('1A');
    const node = {forge:'2A',intro:'1A',warden:'3B',break:'1A',charged:'1A',
      blade:'2B',tide:'5C',classic:'2A'}[id] || id;
    approach(node);
    if (id==='break') {
      const inputs=cue.log.battles[0].inputs;
      cue.finish=inputs.at(-1);
      cue.inputs=inputs.slice(0,-1);
      cue.offset=cue.inputs.at(-1).t;
    }
    if (id==='charged') cue.offset=6;
    cue.skip=!['intro','warden'].includes(id);
    if (Journey.pass(state,node)) {
      cross(false);
      if (anim) finish();
      if (id==='forge') choose('forge');
      if (id==='blade'||id==='tide') {
        choose('gift');
        if (anim) finish();
        choose('seal');
      }
    }
  }
  document.addEventListener('click', e=>{
    const a=e.target.closest('#ebbShelf a');
    if (!a) return;
    e.preventDefault();
    const params=new URLSearchParams(a.getAttribute('href'));
    const key=params.get('item')||params.get('kit');
    desk.go(key ? (params.has('trial')?'trial-':'')+key : params.has('classic')?'classicMap':'map');
  },true);
  window.reviewInfo = () => ({
    screen: Front.active ? ($('ebbShelf').open?'shelf':$('codex').hidden?'title':'manual') :
      Ending.active ? 'ending' : Voyage.fighting ? run.stage : state.screen,
    node:run.node?.id, t:Voyage.fighting ? run.game?.t : null, animation:anim?.kind,
    picked:state.picked, path:run.path.join(' → ')
  });
  // Let keyboard shortcuts work while a modal or the combat document has focus.
  const limit=performance.now()+15000;
  while (!Voyage.packArt || !Voyage.forms.legacy(17)) {
    if (performance.now()>limit) throw Error('器物或战桌载入超时');
    await new Promise(resolve=>requestAnimationFrame(resolve));
  }
  await document.fonts.ready;
  // Redraw only the tide scene. Never seek the Run or restart its transaction.
  if (Rites.Stag.causeway) {
    const causeway=Rites.Stag.causeway;
    if (cue.parallel) Rites.Stag.causeway=null;
    window.reviewTide = parallel => {
      if (state.screen!=='tide' || Front.active || Ending.active || Voyage.fighting) return false;
      Rites.Stag.causeway=parallel?null:causeway;
      draw();
      return true;
    };
  }
  open();
  desk.ready(window,cardInfo,kits);
})().catch(err=>parent.desk.error(window,err.message));
