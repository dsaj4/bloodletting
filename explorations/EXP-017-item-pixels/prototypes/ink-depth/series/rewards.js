// Open an isolated, reproducible first victory using the real run and draw.
// Only the review navigation lives here. All item, gold and drag actions
// belong to the source game's Loot screen, including leaving for the map.
function rewards(cover,ready){
  const seeds=[4820,487,9957,5764,3221];
  const home=location.pathname.endsWith('/play.html')?'play.html':'index.html';
  const url=(i,original=wood)=>'?loot=1&seed='+seeds[(i+seeds.length)%seeds.length]+(original?'&wood=1':'');
  const link=document.createElement('a');
  link.className='five';link.href=url(0);link.textContent='战利品预览　↗';
  link.style.cssText='top:24px;left:238px;width:232px;font-size:22px';
  cover.append(link);
  if(!params.has('loot')||params.has('five'))return false;
  const i=seeds.indexOf(Voyage.run.seed);
  if(i<0){location.replace(url(0));return true;}
  const front=document.getElementById('front');
  front.style.visibility='hidden';
  ready.then(()=>{
    // Skip the title transition only. Preserve the player's motion choice
    // for bobbing, inspecting, dragging and the rest of the journey.
    const motion=quiet;
    try{quiet=true;document.getElementById('enter').click();}
    finally{quiet=motion;front.style.visibility='';}
    const run=Voyage.run;
    run.enter('1A');run.start();
    for(const [t,uid] of [[11.1,4],[11.45,3],[11.9,1],[12.3,2],[15.1,1]]){
      run.game.advance(t);
      run.game.click(uid);
    }
    run.game.advance(40);
    if(!run.settle()||!run.report.win)throw Error('首战重放未获胜');
    run.after();
    Voyage.sync(state);
    const {cash,restore,left}=run.report;
    state.victory={elite:false,cash,restore:+restore.toFixed(2),left:+left.toFixed(2),
      pass:BL.config.pass,gifts:run.loot.map(n=>BL.cards[n].id)};
    if(state.screen!=='loot'||state.victory.gifts.length!==3)throw Error('首战结算未生成三件器物');
    document.title='战利品 · Bloodletting';
    const style=document.createElement('style');
    style.textContent=[
      '#salvage{position:absolute;inset:0;pointer-events:none;text-shadow:0 2px 4px #000,0 1px 8px #000}',
      '#salvage h2{position:absolute;top:44px;left:499px;width:602px;margin:0;color:#ffebc6;display:flex;align-items:center;justify-content:center;font:44px var(--serif);letter-spacing:14px}',
      '#salvage h2:before,#salvage h2:after{content:"";width:96px;height:1px;margin:0 24px 0 10px;background:linear-gradient(90deg,transparent,#efb779)}',
      '#salvage h2:after{transform:rotate(180deg);margin:0 10px}',
      '#salvage nav{pointer-events:auto;display:flex;align-items:center;position:absolute;right:25px;top:26px;color:#f3d4a7;background:radial-gradient(ellipse,#100b13ef,transparent 74%);font:23px var(--serif)}',
      '#salvage a{display:grid;place-items:center;height:56px;min-width:55px;color:inherit;text-decoration:none}',
      '#salvage a:hover,#salvage a:focus-visible{color:#fff0c0;text-shadow:0 0 12px #fc893f}',
      '#salvage svg{width:17px;height:26px;stroke:#e6b46e;stroke-width:2.3;fill:none}',
      '#salvage span{font:22px Georgia;color:#daac76;letter-spacing:2px}',
      '#salvage b{color:#ffebc6;font-size:26px}',
      '#salvage i{display:block;width:1px;height:18px;background:#986c4f;margin:0 17px}',
      '#stage:not(.loot) #salvage,#stage[data-motion=claim] #salvage,#stage.dragging #salvage{display:none}'
    ].join('\n');
    document.head.append(style);
    const bar=document.createElement('div');
    bar.id='salvage';
    const arrow=d=>'<svg viewBox="0 0 18 28" aria-hidden="true"><path d="'+d+'"/></svg>';
    bar.innerHTML='<h2>战利品</h2><nav aria-label="战利品预览">'+
      '<a href="'+url(i-1)+'" aria-label="上一组">'+arrow('M15 3L4 14l11 11')+'</a>'+
      '<span><b>'+(i+1)+'</b> / '+seeds.length+'</span>'+
      '<a href="'+url(i+1)+'" aria-label="下一组">'+arrow('M3 3l11 11L3 25')+'</a><i></i>'+
      '<a href="'+url(i,!wood)+'">'+(wood?'墨绘对照':'原画对照')+'</a><i></i>'+
      '<a href="'+home+'">返回标题</a></nav>';
    stage.append(bar);
    // Drop the preview bar on the first exit. Later rewards follow the game.
    const leave=new MutationObserver(()=>{
      if(state.screen==='loot')return;
      leave.disconnect();bar.remove();style.remove();
      document.title='Bloodletting · 放血仪式';
    });
    leave.observe(stage,{attributes:true,attributeFilter:['class']});
    document.getElementById('place').textContent='';
    Loot.arrive(time-3);update();
    announce('战利品。点选查看，拖入箱内收下，或选择凝血。');
  }).catch(error=>{
    front.style.visibility='';
    console.error(error);
    location.replace(home);
  });
  return true;
}
