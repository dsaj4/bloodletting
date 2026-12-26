// One first-playable Run owns the entire voyage. The paintings receive a view
// of its state. In particular a rounded meter must never be used as a balance.
const Voyage=window.Voyage=(()=>{
  let run,arena=null,settling=false,presses=[];
  const fixedSeed=new URLSearchParams(location.search).get('seed');
  const qty=n=>Number(n.toFixed(2));
  const card=p=>BL.cards[p.n];
  const id=p=>card(p).id+'~'+p.uid;
  for(const v of BL.cards.slice(1))packSample[v.id]=specimen.contents[v.id]=v;
  Estuary.pos['0A']=[813,954];

  function sync(s){
    const a=run.hero;
    Object.assign(s,{
      at:run.path.at(-1)||'0A',route:[...run.path],screen:run.stage,next:[...run.open],
      heartL:qty(a.hp),precise:a.hp,maxL:a.max,gold:run.gold,
      heart:a.heart,bottle:a.bottle,extra:a.extra,marks:[...run.mark||[]],
      units:a.items.map(p=>({...p,id:id(p),wide:card(p).wide,refund:card(p).price/2,slot:s.units?.find(m=>m.uid===p.uid)?.slot}))
    });
    Rite.sync(s);
    return s
  }
  function fresh(){
    return sync({live:true,picked:null,axis:null,target:null,armed:false,plus:0,
      receipt:'',sold:[],log:[],history:[],future:[]})
  }
  function reset(){
    const seed=/^\d{1,10}$/.test(fixedSeed)?Number(fixedSeed):crypto.getRandomValues(new Uint32Array(1))[0];
    run=new BL.Run(seed);
    return fresh()
  }
  function enter(s,node){
    if(!run.enter(node))return false;
    if(run.stage==='prep'){
      battle();
      presses=[];
      if(quiet)watchExit(arena);
      return false
    }
    state=fresh();
    if(run.stage==='shop')Market.stock(state);
    return true
  }
  // Only the quiet cut can put an exit directly under a live combat click.
  // Observe the full-screen frame whether preloaded or still coming online.
  function watchExit(frame){
    const remember=e=>{
      if(e.button!==0)return;
      const now=performance.now();
      presses=presses.filter(p=>now-p.at<440);
      presses.push({x:e.clientX,y:e.clientY,at:now})
    };
    const attach=()=>frame.contentWindow.addEventListener('pointerdown',remember,true);
    frame.addEventListener('load',attach,{once:true});
    attach()
  }
  function battle(){
    settling=false;
    arena=document.createElement('iframe');
    arena.id='duel';arena.title='双瓶整备与战斗';
    arena.srcdoc=DuelSheet;
    stage.hidden=true;
    document.body.append(arena);
    arena.focus()
  }
  function finished(muted){
    if(run.stage!=='report'||settling)return;
    settling=true;
    // Snapshot at the last hit. Keep no canvas or function from the outgoing
    // frame, whose renderer will be replaced by the next fight's preload.
    const cast=run.report.win&&!quiet&&run.node.type!=='boss'?
      structuredClone(Voyage.packArt?.settled?.()):null;
    // Keep the last impact visible before handing off to the spilling flask.
    setTimeout(()=>{
      if(muted===Front.audible)Front.toggleAudio();
      let last;
      if(cast){
        const frame=arena.contentDocument.getElementById('scene');
        last=document.createElement('canvas');
        last.width=frame.width;last.height=frame.height;
        last.getContext('2d').drawImage(frame,0,0)
      }
      arena.remove();arena=null;stage.hidden=false;
      run.after();
      if(run.stage==='end'){
        const which=run.report.win?'victory':'defeat';
        const data={relicRange:'first',seed:run.seed,path:run.path,visits:run.receipts,battles:run.battles};
        LastVoyages[which]={name:'Bloodletting-'+run.seed,json:JSON.stringify(data,null,2),
          foes:run.battles.map(r=>BL.enemyInfo[BL.nodes[r.node].type][1])};
        Ending.open(which,quiet?presses:[]);return
      }
      const {cash,restore,left}=run.report;
      Fall.prepare(run.report.spec,run.opponent,cast,last);
      state=fresh();
      state.victory={elite:run.node.type==='elite',cash,restore:qty(restore),left:qty(left),
        pass:BL.config.pass,gifts:run.loot.map(n=>BL.cards[n].id)};
      cross(false)
    },quiet?0:1080)
  }

  function commit(s,ok,receipt){
    if(!ok)return false;
    sync(s);
    Object.assign(s,{picked:null,target:null,armed:false,lens:false,axis:null,receipt});
    return true
  }
  function take(s){
    const v=Journey.prize(s);
    if(!v)return false;
    return commit(s,run.reward(v.n||0),v.id?v.name+'已入仓':'凝血 +'+v.cash)
  }
  function bestow(s,skip){
    if(skip)return commit(s,run.leave(),'保留战利品');
    const choice=Journey.blessing(s);
    return !!choice&&commit(s,run.improve(Number(s.picked==='bottle')),choice.name+' +'+(choice.to-choice.from))
  }
  function items(s){
    return s.units.filter(m=>{
      const o=run.options(run.item(m.uid));return o.hit||o.shield
    }).map(m=>Bloodlines.card(s,m))
  }
  function tend(s){
    const plan=Journey.treatment(s);if(!plan)return false;
    const m=s.units.find(a=>a.id===s.target);
    const ok=s.picked==='heal'?run.rest():s.picked==='grow'?run.improve(0):
      m&&run.refine(m.uid,plan.key==='ward'?'shield':'hit');
    return commit(s,ok,plan.name+' '+plan.from+' → '+plan.to)
  }
  function remark(s){
    if(!run.markAgain(s.axis))return false;
    sync(s);s.picked=null;return true
  }
  function offer(s){
    const plan=Rite.plan(s,s.picked);
    if(!plan)return false;
    const ok=plan.keep?run.improve(s.axis):run.replace(s.axis,plan.n);
    return commit(s,ok,(plan.keep?'已强化':'已换装')+plan.name)
  }
  // A drag can temporarily exceed the stock limit. Validate the completed
  // layout on a draft Run, emptying the grid before replaying placements so
  // that swaps and rotations do not collide with their own previous layout.
  function apply(s){
    const draft=Object.assign(Object.create(BL.Run.prototype),run,{hero:structuredClone(run.hero),history:[]});
    if(draft.stage!=='arrange'&&!draft.arrange())return false;
    for(const p of draft.hero.items)if(!draft.move({...p,x:0,y:0}))return false;
    for(const p of [...draft.stash]){
      const m=s.units.find(a=>a.uid===p.uid);
      if(m?!draft.move({...p,x:m.x,y:m.y,r:m.r}):!draft.recycle(p.uid))return false
    }
    if(draft.gold!==s.gold||!draft.confirm())return false;
    if(draft.stage==='refit')draft.leave();
    Object.assign(run,{hero:draft.hero,gold:draft.gold,stage:draft.stage,history:[]});
    if(run.stage==='shop')Market.recheck(s);
    return true
  }
  const site=Journey.site;
  Object.assign(Journey,{
    reset,pass:enter,canEnter:(s,n)=>s.screen==='map'&&run.stage==='map'&&run.open.includes(n),
    site(s,n){
      const place=site(s,n);
      if(!place.here&&!place.open&&+n[0]<=s.route.length+1)place.state=s.route.includes(n)?'已走过':'道路已封';
      return place
    },
    payment:(s,n,blood)=>run.can(n,blood),items,tend,take,bestow,
    oath:s=>commit(s,s.armed&&run.pact(),'破甲骨锥皿已入仓'),
    tide:s=>commit(s,run.pact(),'深渊骨爪与沉底血祭碑已入仓'),
    leave:s=>commit(s,run.leave(),'返回地图'),
    offer(s){
      if(s.screen!=='shop')return;
      if(s.picked==='forge'&&Object.hasOwn(run.options(run.item(s.forgeUid)),s.forgeKey))
        return {...specimen.upgrade,unit:'凝血'};
      if(Number.isInteger(s.picked)&&run.shelf[s.picked])return specimen.shop.shelf[s.picked]
    },
    smith:s=>Market.canForge(s),charge:s=>Market.charge(s)
  });
  Object.assign(Rite,{remark,offer,ready:s=>commit(s,apply(s),'整备完成')});
  return {BL,get run(){return run},get fighting(){return !!arena},apply,finished,sync,
    get audible(){return Front.audible},get quiet(){return quiet},
    cast:(id,yaw,pitch)=>Cabinet.get(id,yaw,pitch),mark:id=>Marks.icon(id)}
})();
