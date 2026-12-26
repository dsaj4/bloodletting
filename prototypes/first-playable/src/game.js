'use strict';
const Game=(()=>{
  const {cards,hearts,bottles,nodes,enemyInfo,dimensions,config,full,wetCharge,effects,direction}=BL;
  const $=id=>document.getElementById(id);
  const stage=$('stage'),page=$('page'),tools=$('tools'),tip=$('tip'),veil=$('veil');
  let run,lastDraw=-1,clock=0,startAt=0,readHead=0,ghost=null,hand=null,hover=null,preview=[],fx=[],dragDrop=null;
  let stockPage=0,selected=0,focus=null,atlas='',axis=-1,forge=false,right=false,muted=false,manual=0;
  const mode=()=>run?.stage||'home';
  const inDuel=()=>['prep','fight','arrange','report'].includes(mode());
  const fmt=n=>Number(n.toFixed(1)).toString();
  const icon=(n,w=92,h=w)=>'<canvas class="art" data-art="'+n+'" width="'+w*2+'" height="'+h*2+'" style="width:'+w+'px;height:'+h+'px"></canvas>';
  const btn=(id,label,cl='',disabled=false)=>'<button type="button" class="'+cl+'" data-do="'+id+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
  const rule=text=>'<div class="rule">'+text+'</div>';
  const row=(html,cl='')=>'<div class="row '+cl+'">'+html+'</div>';
  const title=(sub,h)=>'<div class="topleft"><div class="micro">'+sub+'</div><h2>'+h+'</h2></div>';
  const costs=(n,blood=false)=>run.can(n,blood)?n+(blood?' L 心血':' 凝血'):(blood?'心血不足 · ':'凝血不足 · ')+n+(blood?' L':'');
  const pos=p=>p.x?'瓶中 '+p.x+' · '+p.y:'暂存仓';
  function mark(p){
    const c=cards[p.n];
    return [p.hit?'创击 +'+p.hit:'',p.shield?'盾 +'+p.shield:'',p.pierce?'穿盾':'',p.spout&&!c.spout?'斜嘴':''].filter(Boolean).join(' · ');
  }
  function dots(p){
    const [w,h]=dimensions(p);
    return '<div class="dots" style="grid-template-columns:repeat('+w+',5px)">'+'<i></i>'.repeat(w*h)+'</div>';
  }
  function status(){
    const a=run.hero;
    return row(icon('h'+a.heart,35)+'<b>'+fmt(a.hp)+' / '+a.max+' L</b>　'+icon('b'+a.bottle,39)+bottles[a.bottle].name+'　'+
      '<b>◈ '+run.gold+'</b> 凝血　<span class="'+(run.over?'bad':'')+'">暂存 '+run.stash.length+' / 4</span>','topstatus');
  }
  function toolbar(){
    const svg=p=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+p+'"/></svg>';
    tools.innerHTML=(!['fight','home'].includes(mode())?btn('help','手册','tool'):'')+
      btn('sound',svg('M3 9h4l6-5v16l-6-5H3Z '+(muted?'M17 9l5 6m0-6-5 6':'M16 8q4 4 0 8m3-11q7 7 0 14'))+(muted?'静音':'声音'),'tool')+
      btn('screen',svg('M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6'),'tool');
    tools.lastChild.setAttribute('aria-label','切换全屏');
  }
  function toast(message){
    const el=$('toast');el.textContent=message;el.className='';void el.offsetWidth;el.className='show';
  }
  function hideTip(){tip.style.display='none';tip.innerHTML=''}
  function showTip(content,x,y){
    if(tip.innerHTML!==content)tip.innerHTML=content;
    tip.style.display='block';tip.style.left=Math.min(1300,Math.max(12,x))+'px';
    tip.style.top=Math.min(880-tip.offsetHeight,Math.max(15,y))+'px';
  }
  function modal(body,cls='manual'){
    hideTip();hand=ghost=null;
    veil.innerHTML='<div role="dialog" class="panel '+cls+'">'+body+btn('close','关闭 ×','small close')+'</div>';
    veil.className='open';page.inert=tools.inert=true;Art.icons();
  }
  function close(){
    veil.className='';page.inert=tools.inert=false;veil.innerHTML='';hideTip();
  }
  const guides=[
    ['第一场交锋','心血一旦流尽，这一局就结束。每流出 1 L，心脏也失去 1 L。左边是你的瓶子，右边是敌人的。','① 先看水路','拖动器物，虚线会预演所有杯子留满时的流向。开局试着把护盾杯向上挪一格，让它和骨锤共边，两股水就能一起灌进同一座炉。','② 亮起时再点','开闸后没有暂停。金框亮起，左键点击整炉释放。先让最上面的杯子留满，血会分给下层。提前点掉会让下游断流。','③ 抓住出手时机','敌方蓄势时，看两瓶之间的倒计时。护盾挡住攻心，挡不住强灌。手里有满的碎铃杯，就能震断预警。按住右键查器物，松手收起。'],
    ['器物与水位','每座炉只有一个蓄水池。容量与主效直接相加，词条作用于整座炉。留一格或只碰角，就能让两只杯子分开工作。','分流与改嘴','满杯从左右外沿各分一半，贴墙一侧直接落底。斜嘴只向一侧导流，方向冲突时恢复双劈。整备时按 R 或右键旋转，按 Z 撤回摆放。','红色底水与青色快充','活水器触发会倾入瓶底。水没过整炉顶缘后，按 3 秒一满的速率抽取底水，直到跌破底缘或抽干。浸没触发消耗蓄血。洁净圣物淋湿或沾底水熄灭。悬停圣物查看四向照射，遇炉即停。','漫顶与血沸','漫顶后心流增加 1.5 L/s，每溢出 2 L 再损失 1 L 心血。抽水退潮可解除。40 秒起每 5 秒心流再加 1 L/s，回心减 25 个百分点。'],
    ['沿河而上','依次选路到达第八层。前两层的常规敌情和全幕的精英、关底威胁都会提前标明。走过的路不能回头。','心血与凝血','战后按上限回充 '+Math.round(config.recharge*100)+'%。赢得的凝血可在工坊购买和精修器物。放血交易直接耗费心血，每次至少要留 1 L。','圣所与暂存仓','换心按比例保留心血。换瓶时越界的器物会自动退仓。拖入底栏暂存，点选仓内器物可以熔解。暂存可临时超限，离开整备前须收至 4 件。','攻心与攻瓶','创击先扣盾，穿盾直接扣血。盾在 3 秒后消失，叠盾刷新时间，上限为半管心血。强灌抬升对手水位。震荡让敌人洒出蓄血，受震器物 3 秒内不能再被震。']
  ];
  function help(i=0){
    manual=i;
    const [h,intro,...sections]=guides[i];
    modal('<div class="micro">仪式手册　/　0'+(i+1)+'</div><h2>'+h+'</h2><p>'+intro+'</p>'+
      sections.map((a,j)=>j%2?'<p>'+a+'</p>':'<h3>'+a+'</h3>').join('')+
      rule('✦')+row(guides.map((a,j)=>btn('guide:'+j,a[0],j===i?'on small':'small')).join('')+btn('book:0','图鉴 · 26','small')));
  }
  const tactics=[
    '留在上层导流，或独占心流，每两秒打出一次创击。',
    '和骨锤合炉能同时出击、举盾。想单独把握开盾时机，就在两者之间留缝。',
    '把整座炉的出水口转向想喂的下游。左右斜嘴在同一炉时会恢复双劈。',
    '巨炮亮起倒计时再敲。洒出的血会唤醒敌瓶底部的器物。',
    '让骨锤直接承接心流，或把它与獠牙杯合在一起，靠重击回心。',
    '抽水可以救回洁净圣物。越早开盾，它也越早过期。',
    '在对手的洁净圣物将要沾血时强灌。小心对手的底排也会趁机抽满。',
    '适合与骨锤合炉。遇到厚盾，先给这座炉添一枚破甲骨锥皿。',
    '和骨锤共边，整炉都能穿盾。面对圣坛巨坝时尤其有效。',
    '与重击骨锤合炉，17 点创击还会带来 10 L 强灌。只有创击会被盾挡住。',
    '与圣坝壁垒缸合炉，涨到 12 L 的容量也会算入额外盾量。',
    '在低处留出独立的一格，等水淹没它的顶缘。浅水退去后它还能继续抽。',
    '横放可以降低顶缘，竖放可以让出邻列。与骨爪合炉能同时放大两种攻击。',
    '底水太少时，活水触发会先把 6 L 倒进瓶底，再抽回来。',
    '与盾炉或血泵对齐。照到合炉的一格，整炉受益。避开上游满溢后的分流。',
    '盾杯也会挡住照射。把它与刃杯靠拢合炉，就能增强整炉的创击。',
    '摆在两只骨爪之间。碑能隔开两炉，也能同时照到两边。'
  ];
  const folios=[
    ...cards.slice(1).map((m,i)=>[m.n,m,m.relic?'圣物　·　四向各照第一炉':m.cap+' L　·　'+(m.wide?'双格，可旋转':'单格'),tactics[i]]),
    ...hearts.map((m,i)=>['h'+i,m,m.max+' L　·　'+m.q+' L/s','圣所可以更换心脏。更换后按比例保留当前心血。']),
    ...bottles.map((m,i)=>['b'+i,m,m.w+' × '+m.h+'　·　'+m.w*2+' L / 行','圣所更换瓶身时，越界的器物会退回暂存仓，保留改造。']),
    ...['rush','elite','boss'].map((k,i)=>{const m=BL.enemy(k);return ['p'+i,m,m.tag+'　·　'+m.hp+' L',hearts[m.heart].name+'　·　'+bottles[m.bottle].name+(i?'':'。另有左刃、右盾两种变阵。')]})
  ];
  function book(i){
    if(!$('folio')){
      const tiles=folios.map(([art,m],j)=>btn('book:'+j,icon(art,61)+'<span>'+m.name+'</span>','tile')).join('');
      modal('<div class="micro">仪式手册　/　器物与生灵</div><div class="spread"><div id="folio"></div><div class="leaves">'+tiles+'</div></div>'+
        row(btn('guide:'+manual,'返回手册','small')+'<small>←　翻页　→</small>'),'book');
    }
    const [art,m,stats,idea]=folios[i],leaf=$('folio');
    leaf.dataset.index=i;
    leaf.innerHTML=icon(art,304,251)+'<h2>'+m.name+'</h2>'+rule(stats)+'<p>'+m.desc+'</p><p class="aside">'+idea+'</p>'+
      '<small>'+m.id+'　·　'+String(i+1).padStart(2,'0')+' / 26</small>';
    veil.querySelectorAll('.tile').forEach((el,j)=>el.classList.toggle('on',i===j));
    Art.icons();
  }
  function home(){
    return '<div class="title"><div class="logo"><h1>BLOODLETTING</h1>'+rule('放血仪式')+
      '</div><nav class="col">'+btn('new','开始游戏','red')+btn('help','仪式手册','plain')+
      '</nav><div class="credit">第一幕　·　赤潮圣堂</div></div>';
  }
  // World map, bottom up. Only adjacent nodes are interactive. All have a readable brief.
  const sites={
    shop:['调流工坊','交易 · 精修','购置器物，改造水路。凝血不足时可用心血刷新货架，也能熔解仓里的余件。','p3'],
    blade:['试刃','血契奇遇','用心血换取一件能穿盾的器物，或收刀离开。',9],
    tide:['听潮','血契奇遇','接受深渊的馈赠，或封好瓶口。潮水能让瓶底的器物苏醒。',12],
    rest:['养血亭','回充 · 成长','回充 40% 心血、增加 6 L 上限，或免费淬炼一件器物。',2],
    temple:['器脏圣所','更换 · 强化','选择一颗新心或一只新瓶，也可以只强化现有的心脏或瓶身。',20]
  };
  function intel(n){
    const k=n.type;
    if(sites[k])return sites[k];
    const [num,name,tag]=enemyInfo[k];
    if(num===1&&n.floor>run.path.length+2)return ['常规遭遇','敌情未明','再靠近一些，距离两层时可辨认敌人的战法。',19];
    const txt={left:'左路快刃抢攻，右路持续供血。尽早打出重击，缩短交锋。',right:'小盾掩护血刃，瞄准它的盾消退的瞬间。',rush:'高频创击，兼有强灌和割裂。警惕它在残血时的追击。',elite:'中坝筑盾。圣徽照血泵，戒律盘照顶刃。穿盾能破防，强灌能让圣物熄灭。',boss:'重炮同时攻心、攻瓶，随后双爪苏醒。带一只碎铃杯，留到预警时再敲响。'};
    return [name,tag,txt[k],'p'+(num-1)];
  }
  function mapPos(n){
    return [735+(n.lane-(n.width-1)/2)*238,814-(n.floor-1)*95];
  }
  function mapInfo(id) {
    const n=nodes[id],[name,tag,body,img]=intel(n);
    const state=run.open.includes(id)?'可前往':run.path.includes(id)?'已走过':n.floor<=run.path.length+1?'道路已封':'前方节点';
    const kind=n.type==='elite'?'精英':n.type==='boss'?'关底':enemyInfo[n.type]?'常规遭遇':tag;
    return '<div class="micro">第 '+n.floor+' 层　/　'+state+'</div>'+icon(img,255,238)+'<h2>'+name+'</h2>'+rule(kind+(kind!==tag?' · '+tag:''))+
      '<p>'+body+'</p><div class="mapfoot">'+(run.open.includes(id)?btn('go:'+id,'前往此处','red'):'<small>沿亮起的连线继续前行</small>')+'</div>';
  }
  function mapPage(){
    atlas=run.open[0];forge=false;axis=-1;
    return status()+'<div class="atlasHead"><div class="micro">第一幕　 /　 '+String(run.path.length+1).padStart(2,'0')+'　·　08</div>'+
      '<h1>赤潮圣堂</h1>'+rule('溯流而上')+'<p>选择亮起的地点。<br>沿途心血会带入下一战。</p>'+
      icon('h'+run.hero.heart,170,164)+'<h3>'+hearts[run.hero.heart].name+'</h3><small>'+hearts[run.hero.heart].desc+'</small><br>'+
      btn('arrange','查看瓶阵')+'</div>'+
      Object.values(nodes).map(n=>{
        const id=n.id,k=n.type,[name,tag,desc,img]=intel(n),[x,y]=mapPos(n),boss=k==='boss', hazard=boss||k==='elite',can=run.open.includes(id);
        const label=hazard?(boss?'关底试炼':'强敌精英'):enemyInfo[k]?'常规遭遇':sites[k][0];
        return '<button style="left:'+(x-(boss?97:79))+'px;top:'+(y-(boss?37:30))+'px" class="mapnode '+
          (can?'open ':run.path.includes(id)?'taken ':n.floor<=run.path.length+1?'gone ':'')+(hazard?'hazard ':'')+(boss?'crown':'')+'" data-node="'+id+'" data-do="go:'+id+'" aria-label="'+id+' '+name+
          '" aria-disabled="'+!can+'">'+icon(img,boss?58:46)+'<span>'+label+(enemyInfo[k]?'<em>'+tag+'</em>':'')+'</span></button>';
      }).join('')+'<div id="mapinfo" class="panel mapinfo">'+mapInfo(atlas)+'</div>';
  }
  function paintMap(){
    Art.background('valley',.56);
    const c=Art.ctx;
    const g=c.createLinearGradient(0,0,1600,0);
    ['#050303c9','#05040455','#0a0707ad','#09060777','#07050540'].forEach((a,i)=>g.addColorStop(i/4,a));
    c.fillStyle=g;c.fillRect(0,0,1600,900);
    for(let i=0;i<8;i++){
      const y=814-i*95;
      Art.label(['Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ','Ⅵ','Ⅶ','Ⅷ'][i],383,y,17,i===run.path.length?'#ffd493':'#c8b79f');
      Art.line(405,y,426,y,'#c5b18d88');
    }
    for(const n of Object.values(nodes)){
      const [x,y]=mapPos(n);
      for(const id of n.next){
        const [u,v]=mapPos(nodes[id]);
        const done=run.path.includes(n.id)&&run.path.includes(id);
        const next=run.path.at(-1)===n.id;
        const lit=next||done||atlas===n.id||atlas===id;
        c.save();
        const path=new Path2D();path.moveTo(x,y-15);path.lineTo(u,v+15);
        c.strokeStyle='#080605bb';c.lineWidth=6;c.stroke(path);
        c.lineWidth=lit?2.8:1.8;
        if(!done&&!next)c.setLineDash([5,4]);
        c.strokeStyle=done?'#ea5440':lit?'#ffdb9f':'#b8a685';c.stroke(path);c.restore();
        if(lit)Art.diamond((x+u)/2,(y+v)/2,4,done?'#f95741':'#ffcc84');
      }
    }
  }

  function station(h,sub,img,story,body,extra=''){
    return status()+'<div class="station"><section class="keeper">'+icon(img,360,325)+rule('第 '+run.path.length+' 层 · '+sub)+
      '<h1>'+h+'</h1><p>'+story+'</p>'+extra+'</section><section class="stationBody">'+body+'</section></div>';
  }
  function card(n,action,cap='',off=false,cls=''){
    const m=cards[n],shop=mode()==='shop';
    const item=icon(n,shop?77:132)+(shop?'<span class="badge">'+(m.relic?'圣物':m.cap+' L<br>'+(m.wide?'双格':'单格'))+'</span>':'<div class="meta">'+(m.relic?'圣物 · 被动':m.cap+' L　·　'+(m.wide?'双格':'单格'))+'</div>')+
      '<h3>'+m.name+'</h3><p>'+m.desc+'</p><span class="buy">'+cap+'</span>';
    return btn(action,item,'card '+cls,off);
  }
  const wide=(action,art,h,desc,cost='',off=false)=>btn(action,icon(art,94)+'<div><h3>'+h+'</h3><p>'+desc+'</p></div><span class="cost">'+cost+'</span>','wide',off);
  function loot(){
    const {cash,restore,left}=run.report;
    return station('战利品','胜利余获',18,'余血 '+fmt(left)+' L，回充 <b>+'+fmt(restore)+' L</b>。<br>已收入 <b>'+cash+' 凝血</b>。'+
      (run.node.type==='elite'?'<br>挑选后还可强化一次心脏或瓶身。':''),
      '<h2>取走一件器物</h2>'+row(run.loot.map(n=>card(n,'take:'+n,'收入暂存仓')).join(''))+
      btn('take:0','放弃器物　＋'+config.pass+' 凝血','plain'));
  }
  function improvements(){
    const a=run.hero,b=run.box,v=b.w*2+a.extra;
    return wide('up:0','h'+a.heart,'强化心脏','心血上限 '+a.max+' → '+(a.max+6)+' L，当前心血不变。','+6 L')+
      wide('up:1','b'+a.bottle,'强化瓶身','每行 '+v+' → '+(v+1)+' L，满瓶容量 '+v*b.h+' → '+(v+1)*b.h+' L。','每行 +1 L');
  }
  function temple(){
    const a=run.hero,free=mode()==='bonus';
    if(axis<0||free){
      const swap=free?'':wide('axis:0','h2','更换心脏','按比例保留心血，可选单口、双口或周期重搏。','查看')+
        wide('axis:1','b1','更换瓶身','重排水路，越界器物完整退回暂存仓。','查看');
      return station(free?'精英的馈赠':'器脏圣所',free?'额外奖赏':'器脏仪式','p4',free?'巨坝倾塌。你可以从残存的银箍中，取走一道加固心瓶的祝福。':'只能选择一次。更换时回收旧底座，获得 8 凝血，并失去旧强化。也可保留原装，直接强化。',
        '<div class="col">'+swap+improvements()+'</div>');
    }
    const list=axis?bottles:hearts;
    const body=row(list.map((m,n)=>{
      const same=(axis?a.bottle:a.heart)===n,marked=run.mark[axis]===n;
      const plan=run.replacePlan(axis,n);
      const details=axis?(m.w+' × '+m.h+'　每行 '+(m.w*2+(same?a.extra:plan.extra))+' L'):
        (m.q+' L/s　上限 '+(same?a.max:plan.max)+' L');
      const retreat=axis?plan.items.filter((p,j)=>!p.x&&a.items[j].x):[];
      const change=axis?('退仓 '+retreat.length+' 件'+(retreat.length?' · '+retreat.map(p=>cards[p.n].name).join('、'):'')):('心血 '+fmt(a.hp)+' → '+plan.hp+' L');
      return btn('replace:'+n,icon((axis?'b':'h')+n,112)+'<h3>'+m.name+'</h3><div class="meta">'+details+'</div><p>'+m.desc+'</p>'+
        (same?'':'<small>'+change+'</small>')+'<div class="buy">'+(same?'现役 · 已装备':marked?'换装 · 附赠强化':'换装')+'</div>','card '+(marked?'mark':''),same);
    }).join(''));
    return station(axis?'选择瓶身':'选择心脏','器脏圣所','p4',
      ((axis?a.extra:a.max-hearts[a.heart].max)?'换装将失去旧'+(axis?'瓶每行 +'+a.extra+' L 的强化':'心上限 +'+(a.max-hearts[a.heart].max)+' L 的强化')+'。':'换装时回收旧底座，获得 8 凝血。')+'<br>金色候选额外获得'+(axis?'每行 1 L 容积。':' 6 L 上限。'),
      body+row(btn('axis:-1','返回')+btn('remark','转移强化　'+costs(5,true),'',!run.can(5,true))));
  }
  function pact(){
    const blade=mode()==='blade',cost=blade?6:7;
    return station(blade?'试刃':'听潮','血契奇遇','p5',blade?'渡人把一片骨锥放进你的掌心。刃口细得能划开银盾。':'水面传来指节敲玻璃的声音。渡人的灯里，一块石碑正缓缓升起。',
      '<div class="col">'+wide('pact',blade?9:12,blade?'让刀口再深一些':'让潮水进来',blade?'获得破甲骨锥皿，全炉创击无视护盾。':'获得深渊骨爪与沉底血祭碑，放在瓶底等待浸没。',costs(cost,true),!run.can(cost,true))+
      wide('leave',blade?18:20,blade?'收刀':'封住瓶口','保留心血，继续沿河前行。','无损离开')+'</div>'+
      '<small>献血后'+(run.can(cost,true)?'剩余 '+fmt(run.hero.hp-cost)+' L 心血':'至少要留下 1 L 心血')+'。</small>');
  }
  function rest(){
    const a=run.hero,m=Math.min(a.max,a.hp+a.max*.4),ok=a.items.some(p=>Object.keys(run.options(p)).length);
    const body=forge?forgePage(true):'<div class="col">'+
      wide('rest','h'+a.heart,'回充心血','按上限回复 40%，最多回到满血。',m===a.hp?'已经满血':fmt(a.hp)+' → '+fmt(m)+' L',m===a.hp)+
      wide('up:0',15,'扩容心脏','心血上限增加 6 L，当前心血不变。',a.max+' → '+(a.max+6)+' L')+
      wide('forge',5,'淬炼一件器物','已有的创击或护盾 +1。',ok?'免费挑选':'无适用器物',!ok)+'</div>';
    return station('养血亭','静养一息', 'p4','隔着帘子，你听见自己的心跳慢了下来。天亮前，只够做一件事。',body,btn('arrange','查看瓶阵','small'));
  }
  function forgePage(free){
    const a=run.hero;
    if(!a.items.length)return rule('尚无器物')+btn('forge','返回');
    const p=run.item(selected)||a.items.find(m=>Object.keys(run.options(m)).length)||a.items[0];
    selected=p.uid;
    const opts=run.options(p),m=cards[p.n];
    const list=a.items.map(v=>btn('sel:'+v.uid,icon(v.n,45)+'<span>'+cards[v.n].name+'<br><small>'+pos(v)+'</small></span>',v.uid===selected?'on':'')).join('');
    const texts={hit:'创击 '+(m.hit+(p.hit||0))+' → '+(m.hit+(p.hit||0)+1),
      shield:'护盾 '+(m.shield+(p.shield||0))+' → '+(m.shield+(p.shield||0)+1),spout:'双劈 → 单侧斜嘴',pierce:'附铭 → 全炉穿盾'};
    const choices=Object.entries(opts).map(([key,n])=>btn('refine:'+key,texts[key]+'　'+(free?'免费':costs(n)),'',!free&&!run.can(n))).join('');
    return '<h3>'+ (free?'选择淬炼目标':'精修与熔解')+'</h3><div class="forgeList scroll">'+list+'</div><div class="panel forgeBox"><h3>'+m.name+'　<small>'+pos(p)+'</small></h3><p>'+(mark(p)?'原件 · ':'')+m.desc+
      (mark(p)?'　<b>'+mark(p)+'</b>':'')+'</p>'+
      row((choices||'<small>此件没有可用的改造。</small>')+(!free&&!p.x?btn('recycle:'+p.uid,'熔解 +'+m.price/2+' 凝血'):'') ,'left')+
      '<small>'+(free?'确认一次淬炼即离开养血亭。':'凝血可反复淬炼主效。仅仓内器物可熔解。')+'</small></div>'+btn('forge',free?'返回养血亭':'返回货架');
  }
  function shop(){
    const body=forge?forgePage(false):'<div class="shopGrid">'+run.shelf.map((n,i)=>{
      if(!n)return '<div class="card"><div class="grow"></div>'+rule('已售出')+'<div class="grow"></div></div>';
      const blood=i===4,price=blood?7:cards[n].price;
      return card(n,'buy:'+i,(blood?'禁忌 · ':'')+costs(price,blood),!run.can(price,blood),blood?'blood':'');
    }).join('')+'<div class="card">'+icon(18,81)+'<h3>调换货架</h3>'+btn('reroll:0',costs(4)+' 刷新','small',!run.can(4))+btn('reroll:1',costs(4,true)+' 刷新','small',!run.can(4,true))+'</div></div>'+
      row(btn('forge','精修与熔解')+btn('leave','离开工坊','red'));
    return station('调流工坊','炼金师','p3','“挑好再开价。红签那件，我只收心血。”<br>新器物会放进暂存仓。',body,btn('arrange','调整瓶阵','small'));
  }

  function previewBoard(list=run.hero.items){
    preview=[BL.preview({...run.hero,items:list}),BL.preview(run.opponent||BL.initial())];
    preview[1].side=1;
  }
  const matrices=()=>mode()==='fight'||mode()==='report'?[run.game.me,run.game.foe]:preview;
  function itemTip(p){
    const m=cards[p.n];
    return '<h3>'+m.name+'</h3><b>'+(m.relic?'被动圣物':m.cap+' L　'+(m.wide?'双格':'单格'))+'</b><p>'+(mark(p)?'原件 · ':'')+m.desc+'</p><small>'+mark(p)+'</small>';
  }
  function details(s,obj,p){
    if(obj.p){
      const possible=BL.recipients(obj).length;
      const state=obj.active?'已点亮':p.n===17?'等待涨潮':obj.wet?'活水淋中 · 失效':'沾血 · 失效';
      const scope=!obj.targets.size?'未照到炉':!possible?'前炉挡住照射，无法受益':
        '照到 '+obj.targets.size+' 炉 · '+possible+' 炉可受益';
      return itemTip(p)+'<b class="'+(obj.active?'good':'bad')+'">'+state+'</b><p>'+scope+'</p>'+
        (run.editable?'<small>可穿过空格和圣物。遇炉即停，同炉只算一次。'+(!obj.active&&possible?'虚框表示点亮后可受益。':'')+'</small>':'');
    }
    const g=obj,prep=run.editable,e=effects(s,g,prep?undefined:s.side?run.game.me:run.game.foe);
    const title=g.parts.length>1?cards[p.n].name+' · '+g.parts.length+' 件合炉':cards[p.n].name;
    const tags=[e.hit?'创击 '+e.hit:'',e.shield?'护盾 '+e.shield:'',e.heal?'回心 '+fmt(e.heal):'',e.drain?'抽水 '+fmt(e.drain):'',e.flood?'强灌 '+e.flood:'',e.flow?'流速 '+(e.flow>0?'+':'')+fmt(e.flow):'',e.quake?'震荡 '+e.quake:''].filter(Boolean);
    const hooks=[g.pierce?'全炉穿盾':'',g.vamp?'实伤回心 '+Math.min(100,g.vamp*100)+'%':'',g.ward?'护膜 '+Math.min(150,g.ward*100)+'%':'',g.spill?'倒灌 '+Math.min(100,g.spill*100)+'%':'',g.surge?'潮涌 +'+Math.round(g.surge*100)+'%':''].filter(Boolean);
    const q=s.flow.incoming[g.id]||0;
    const status=prep?(q?'上游留满时 '+fmt(q)+' L/s · 约 '+(g.cap/q).toFixed(1)+' 秒':'无活水 · 没过顶缘后快充'):
      (full(g)?'已蓄满':wetCharge(g)?'浸没抽水':'活水蓄积')+'　'+fmt(g.v)+' / '+g.cap+' L';
    return '<h3>'+title+'</h3><b>'+g.cap+' L · '+(g.dir?(g.dir>0?'向右导流':'向左导流'):'左右双劈')+'</b><p>'+
      tags.join('　')+'</p><small class="gold">'+hooks.join(' · ')+'</small>'+
      (prep?'<p>'+(mark(p)?'原件 · ':'')+cards[p.n].desc+'</p>':'')+'<small>'+status+'</small>'+
      (prep&&s.side===0&&g.parts.length>1?'<small>共边合炉，点击任一成员一起释放。</small>':'');
  }
  function prep(){
    const fight=mode()==='prep',a=run.hero;
    const foe=run.opponent;
    previewBoard();
    const stash=run.stash,count=stash.length,total=Math.max(1,Math.ceil(count/4));
    stockPage=Math.min(total-1,Math.max(0,stockPage));
    const slots=Array.from({length:4},(_,i)=>stash[stockPage*4+i]).map(p=>p?'<div class="slot filled '+(selected===p.uid?'selected':'')+'" data-item="'+p.uid+'">'+icon(p.n,49)+dots(p)+'</div>':'<div class="slot empty"></div>').join('');
    const p=run.item(selected);
    const button=run.over?'请收回 '+run.over+' 件':fight?'开闸迎战':'完成整备';
    const text=run.path.length===1&&fight?'把护盾杯向上挪一格，和骨锤共边试试。也可以让骨锤直接接住心血。':'虚线预演留满后的分流。共边的容器会合炉，留一格就能拆开。';
    const intro=fight?'<div class="enemyinfo">'+icon('p'+(foe.num-1),143,132)+'<div class="micro">'+foe.tag+'</div>'+btn('intel','敌方情报','plain')+'</div>':
      '<div class="panel" style="position:absolute;left:850px;top:192px;width:550px"><div class="micro">瓶阵手记</div><h2>'+hearts[a.heart].name+'</h2><p>'+hearts[a.heart].desc+'</p>'+rule('器脏')+'<h3>'+run.box.name+'</h3><p>'+run.box.w+' 列 × '+run.box.h+' 行　每行 '+preview[0].row+' L<br>'+run.box.desc+'</p>'+rule('暂存')+'<p>拖到仓里可取下器物。仓内器物不参战。<br>点选仓内器物可以熔解，换取凝血。</p></div>';
    const op=p&&!p.x?btn('recycle:'+p.uid,'熔解 +'+cards[p.n].price/2,'small'):btn('undo','撤回 Z','small',!run.history.length);
    return title(fight?'第 '+run.path.length+' 层':'赤潮圣堂',fight?'战前整备':'调整瓶阵')+
      '<div class="sidenote"><h3>试摆水路</h3><p>'+text+'</p>'+btn('help','查看手册','small')+'</div>'+intro+
      '<div class="hintline" id="hint"></div><div class="strip"><div><b>暂存仓　'+count+' / 4</b><br><small>凝血　'+run.gold+'</small></div>'+
      '<div class="stash" id="stash">'+(total>1?btn('prev','‹','small',stockPage===0):'')+slots+(total>1?btn('next','›','small',stockPage>=total-1):'')+'</div>'+
      '<small>拖放器物　·　右键或 <kbd>R</kbd> 旋转<br>拖回仓里取下　·　点选仓内器物熔解</small>'+
      op+btn('start',button,'red',!!run.over)+'</div>';
  }
  function battlePage(){
    return title('第 '+run.path.length+' 层',run.node.type==='boss'?'关底试炼':'交锋')+
      '<div class="scenetitle">'+rule('开闸')+'<div id="time" class="num"></div><small id="heat"></small></div>'+
      '<div class="strip"><div style="width:355px" id="readout"></div><div class="center" style="width:540px"><h3 id="cue">接住心血</h3><small>左键释放金框器物　·　按住右键查阅</small></div><div id="answer" style="width:355px;text-align:right"></div></div>';
  }
  function battleHud(){
    const f=run.game;
    $('time').textContent=f.t.toFixed(1)+' s';
    const heat=BL.stepHeat(f.t);
    $('heat').textContent=heat?'血沸 '+heat+' 阶':f.t>=35?'血沸将至':'';
    const ready=f.me.groups.filter(full);
    const text=f.foe.groups.some(g=>g.at)?'敌方蓄势　·　留意倒计时':
      f.me.over?'瓶口漫顶　·　尽快排涝':!ready.length?'等待器物蓄满':
      f.t<8&&run.path.length===1&&ready[0].top===f.me.h&&ready[0].parts[0].n===1?'上杯留满，下层才有来流':
      ready.length+' 座已满　·　随时可释放';
    if($('cue').textContent!==text)$('cue').textContent=text;
    if(right&&hover){
      const h=hover;
      showTip(details(h.s,h.obj,h.p),h.side?1289:8,119);
    }
    for(const i of [0,1]){
      const node=$(i?'answer':'readout'),s=i?f.foe:f.me;
      const e=fx.findLast(o=>o.side===i&&o.type==='fire'&&clock-o.start<1.6);
      const a=e?[e.damage?'创击 '+fmt(e.damage):'',e.blocked?'盾挡 '+e.blocked:'',e.shield?'护盾 +'+e.shield:'',e.healed?'回心 +'+fmt(e.healed):'',e.flood?'强灌 '+e.flood+' L':'',e.quake?'震荡':'',e.flow?'流速 '+(e.flow>0?'+':'')+fmt(e.flow):''].filter(Boolean).join(' · '):'';
      const z=fx.findLast(o=>o.side===i&&o.type==='quake');
      const info=(z?.cancel?'预警中断　·　震洒 '+fmt(z.lost)+' L':a);
      const value='<b>'+(i?'敌方':'己方')+'底水　'+s.pool.toFixed(1)+' / '+s.maxV+' L</b><br><small>'+info+'</small>';
      if(node.innerHTML!==value)node.innerHTML=value;
    }
  }
  function contribution(g){
    const a=g.stat;
    return a.hit+a.blocked+a.heal+a.shield*.7+a.flood+a.drain*.5+a.quake+a.used;
  }
  function timeline(f){
    const top=Math.max(f.me.max,f.foe.max),x=t=>(t/f.t*480+4).toFixed(1);
    const points=side=>f.trace.map(a=>x(a[0])+','+(65-60*a[side]/top).toFixed(1)).join(' ');
    const beats=f.events.filter(e=>e.type==='fire'&&!e.side).map(e=>
      '<path data-release="'+e.uid+'" d="M'+x(e.t)+' 3v62" stroke="#ffe2a1" opacity=".17"/>').join('');
    return '<div class="trace"><small>心血变化<br><b>己方</b>　<span class="bad">敌方</span></small><svg viewBox="0 0 488 71" aria-label="心血随时间变化，竖线标记己方出手时刻">'+
      '<path d="M4 5h480M4 35h480M4 65h480" stroke="#695338" stroke-dasharray="2 4"/>'+beats+
      '<polyline fill="none" stroke="#ed604f" stroke-width="2.2" points="'+points(2)+'"/>'+
      '<polyline fill="none" stroke="#ffdb98" stroke-width="2.2" points="'+points(1)+'"/></svg></div>';
  }
  function spotlight(id){
    focus=id;
    for(const mark of page.querySelectorAll('[data-release]'))
      mark.setAttribute('opacity',Number(mark.dataset.release)===id?'1':'.17');
  }
  function report(){
    const r=run.report,f=run.game,l=r.me,g=[...f.me.groups].sort((a,b)=>contribution(b)-contribution(a));
    const max=Math.max(1,...g.map(contribution));
    const lines=g.map(o=>{
      const a=o.stat;
      const txt=[a.hit?'实伤 '+fmt(a.hit):'',a.blocked?'抵盾 '+fmt(a.blocked):'',a.shield?'获盾 '+fmt(a.shield):'',a.heal?'回心 '+fmt(a.heal):'',a.drain?'抽水 '+fmt(a.drain):'',a.flood?'强灌 '+fmt(a.flood):'',a.breaks?'打断 '+a.breaks:''].filter(Boolean);
      return '<div class="contrib" data-spot="'+o.id+'">'+icon(o.parts[0].n,45)+'<span>'+cards[o.parts[0].n].name+(o.parts.length>1?' 等 '+o.parts.length+' 件':'')+' × '+a.used+'</span><small>'+(txt.join('　')||'未释放')+'</small><i class="track" style="width:'+contribution(o)/max*100+'%"></i></div>';
    }).join('');
    const score=(t,v)=>'<div><b>'+fmt(v)+'</b>'+t+'</div>';
    const boss=run.node.type==='boss';
    return '<section class="report panel"><div class="micro">第 '+run.path.length+' 层　/　'+run.opponent.name+'　·　'+r.t.toFixed(2)+' 秒</div>'+
      '<h2 class="'+(r.win?'gold':'bad')+'">'+(r.win?'胜利':'败北')+'　<small>'+(f.tie?'双方同时归零，判为败北':r.reason==='攻心击杀'?(r.win?'击穿敌心':'心脏遭到致命一击'):(r.win?'敌方':'己方')+r.reason)+'</small></h2>'+
      row(score('入场',r.start)+score('自流',l.heart)+score('受击',l.damage)+score('漫顶',l.overflow)+score('回心',l.heal)+score('余血',r.left),'score')+timeline(f)+
      '<h3>瓶阵贡献　<small>悬停看位置和出手时刻 · 挡下 '+fmt(l.absorbed)+' 点创击</small></h3>'+
      '<div class="scroll grow">'+(lines||'<p>瓶中没有容器，心血全部落底。</p>')+'</div>'+
      '<p>'+(r.win?'回充 <b>+'+fmt(r.restore)+' L</b>，现有 '+fmt(run.hero.hp)+' L 心血。'+(boss?'深渊已平息。':'获得 <b>'+r.cash+' 凝血</b>。'):
        (l.overflow>0?'把抽水件放在低处，给来流留出余地。':l.damage>0?'试试让骨锤直承心血，或在预警时释放护盾。':'如果下层迟迟不满，先让上游的杯子保留蓄血。'))+'</p>'+
      row(btn('save','导出本局记录','small')+btn('after',r.win&&!boss?'挑选战利品':'查看结局','red'),'between')+'</section>';
  }
  function ending(){
    const win=run.report.win;
    return '<div class="ending">'+icon(win?20:19,153)+rule('赤潮圣堂　·　第 '+run.path.length+' 层')+
      '<h1>'+(win?'潮落无声':'心跳止息')+'</h1><p>'+(win?'巨潮兽沉入河底。圣堂的长钟，又走了一刻。':'玻璃里的最后一道涟漪，渐渐平了。')+'</p>'+
      '<div class="log">'+run.battles.map(r=>'<div><span>'+r.node+'　'+enemyInfo[nodes[r.node].type][1]+'</span><span>'+r.t.toFixed(1)+' 秒　'+(r.win?'余血 '+fmt(r.left)+' L':r.reason)+'</span></div>').join('')+'</div>'+
      '<small>'+run.path.join(' → ')+'　·　种子 '+run.seed+'</small>'+
      row(btn('home','回到标题')+btn('new','重新开始','red'))+btn('save','导出本局记录','plain')+'</div>';
  }

  const renderers={home,map:mapPage,shop,temple,bonus:temple,blade:pact,tide:pact,rest,prep,arrange:prep,fight:battlePage,report,end:ending,loot};
  function rerender(){
    const where=mode();
    page.classList.toggle('still',stage.dataset.place===where);
    const scroll=page.querySelector('.forgeList')?.scrollTop;
    if(stage.dataset.place!==where){
      if(where==='fight'||where==='prep'||where==='shop'||where==='rest'||where==='temple')$('toast').className='';
      stage.dataset.place=where;
    }
    hideTip();close();hover=hand=ghost=focus=null;right=false;
    if(!run?.editable)selected=forge?selected:0;
    stage.style.cursor='';
    toolbar();
    page.innerHTML=renderers[where]();Art.icons();
    if(scroll&&page.querySelector('.forgeList'))page.querySelector('.forgeList').scrollTop=scroll;
    if(run?.editable)setHint();
  }
  function reset(){
    const seed=new URLSearchParams(location.search).get('seed');
    run=new BL.Run(seed&&/^\d{1,10}$/.test(seed)?Number(seed):crypto.getRandomValues(new Uint32Array(1))[0]);
    selected=0;stockPage=0;fx=[];forge=false;axis=-1;
    Sound.play('open');rerender();
  }
  function save(){
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify({relicRange:'first',seed:run.seed,path:run.path,visits:run.receipts,battles:run.battles},null,2)],{type:'application/json'}));
    a.download='Bloodletting-'+run.seed+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  }
  function act(code){
    const [cmd,param]=code.split(':'),n=Number(param);
    Sound.start();
    if(cmd==='sound'){muted=Sound.toggle();toolbar();return}
    if(cmd==='screen'){
      (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('可以使用 F11 进入全屏'));return;
    }
    if(mode()==='fight')return;
    Sound.play('tap');
    if(hand)cancelDrag();
    switch(cmd){
      case 'new':reset();return;
      case 'home':run=null;fx=[];break;
      case 'help':help();return;
      case 'guide':help(n);return;
      case 'book':book(n);return;
      case 'close':close();return;
      case 'save':save();return;
      case 'intel':{
        const e=run.opponent;
        modal(row(icon('p'+(e.num-1),230), '')+rule(e.tag)+'<h2>'+e.name+'</h2><p>'+hearts[e.heart].name+' · '+e.hp+' L　/　'+bottles[e.bottle].name+'</p><p>'+e.desc+'</p>'+btn('close','继续整备'));return;
      }
      case 'go':
        if(!run.enter(param)){if(nodes[param])inspect(param);return}
        fx=[];selected=0;axis=-1;stockPage=0;forge=false;Sound.play('open');break;
      case 'start':
        if(!run.editable||run.over)return;
        if(mode()==='arrange'){
          run.confirm();if(mode()==='refit')run.leave();
        }else if(run.start()){
          startAt=performance.now()/1000;fx=[];readHead=0;
          Sound.play('open');
        }
        break;
      case 'undo':run.undo();Sound.play('drop');break;
      case 'prev':stockPage--;break;
      case 'next':stockPage++;break;
      case 'after':run.after();break;
      case 'take':if(run.reward(n)){Sound.play('coin');toast(n?cards[n].name+' 已入仓':'获得 5 凝血')}break;
      case 'leave':run.leave();break;
      case 'arrange':run.arrange();selected=0;stockPage=0;break;
      case 'axis':axis=n;break;
      case 'replace':
        if(!run.replace(axis,n))return;
        toast('换装完成，回收 8 凝血'+(axis?' · 请检查退仓器物':' · 已按比例换算心血'));
        Sound.play('merge');break;
      case 'remark':if(run.markAgain(axis)){toast('心血 −5 L　·　强化已转移');Sound.play('release')}break;
      case 'up':if(run.improve(n)){toast(n?'每行容积增加 1 L':'心血上限增加 6 L');Sound.play('merge')}break;
      case 'rest':if(run.rest()){toast('静养后心血 '+fmt(run.hero.hp)+' L');Sound.play('shield')}break;
      case 'pact':{
        const k=mode();if(run.pact()){Sound.play('release');toast(k==='blade'?'失去 6 L · 破甲骨锥皿已入仓':'失去 7 L · 骨爪与血祭碑已入仓')}break;
      }
      case 'reroll':if(run.reroll(!!n)){toast('替换了全部货架');Sound.play('drop')}break;
      case 'buy':{
        const id=run.shelf[n];
        if(run.buy(n)){Sound.play('coin');toast(cards[id].name+' 已入仓　·　'+(n===4?'心血 −7 L':'凝血 −'+cards[id].price))}break;
      }
      case 'forge':forge=!forge;selected=0;break;
      case 'sel':selected=n;break;
      case 'refine':if(run.refine(selected,param)){Sound.play('merge');toast('精修完成　·　'+mark(run.item(selected)))}break;
      case 'recycle':{
        const p=run.item(n);
        if(!p||p.x)return;
        modal('<h2>熔解器物</h2>'+row(icon(p.n,150))+'<p>熔解「'+cards[p.n].name+'」可收回 '+cards[p.n].price/2+' 凝血。此操作无法撤回，之前的摆放记录会清空。</p>'+row(btn('close','取消')+btn('melt:'+n,'确认熔解','red')));return;
      }
      case 'melt':if(run.recycle(n)){Sound.play('coin');selected=0;toast('熔解完成　·　现有 '+run.gold+' 凝血')}break;
    }
    rerender();
  }
  function inspect(id){
    if(atlas===id||!$('mapinfo'))return;
    atlas=id;$('mapinfo').innerHTML=mapInfo(id);Art.icons();
  }
  function coord(e){
    const b=stage.getBoundingClientRect();
    return {x:(e.clientX-b.left)*1600/b.width,y:(e.clientY-b.top)*900/b.height};
  }
  function cellAt(pt,s,i){
    const l=Art.layout(s,i),x=1+Math.floor((pt.x-l.left)/l.tile),y=1+Math.floor((l.bottom-pt.y)/l.tile);
    return {x,y,inside:x>=1&&x<=s.w&&y>=1&&y<=s.h};
  }
  function hit(pt){
    if(!inDuel())return;
    for(const [i,s] of matrices().entries()){
      if(i===1&&['arrange','report'].includes(mode()))continue;
      const {x,y,inside}=cellAt(pt,s,i);if(!inside)continue;
      const obj=s.byCell[[x,y]];if(!obj)return;
      const p=obj.p||obj.parts.find(m=>BL.cells(m).some(c=>c[0]===x&&c[1]===y));
      return {p,uid:p.uid,side:i,x,y,s,obj};
    }
  }
  function setHint(){
    const el=$('hint');
    if(!el)return;
    const s=preview[0],wet=s.relics.some(r=>r.p.n!==17&&r.wet);
    const text=wet?'<span class="bad">洁净圣物将被淋湿</span>':!s.flow.paths.some(p=>p.end)?'<span class="bad">全部落底 · 无直接承接</span>':
      ghost?.inside&&!ghost.valid?'<span class="bad">占格重叠或超出瓶壁</span>':ghost?.valid?
      (s.byId[ghost.p.uid]?.parts?.length>1?'共边合炉':cards[ghost.p.n].relic?'四向各照第一炉':'独立摆放')+' · 留缝可泄水':'';
    if(el.innerHTML!==text)el.innerHTML=text;
  }
  function cancelDrag(){
    hand=ghost=null;hideTip();hover=null;stage.style.cursor='';
    if(run?.editable){previewBoard();setHint()}
  }
  function pickup(e,pt,v,stock){
    const p=stock?run.item(+stock.dataset.item):v.p;
    hand={p:{...p},origin:pt,pt,id:e.pointerId,dx:stock?0:v.x-p.x,dy:stock?0:v.y-p.y,moved:false};
    stage.setPointerCapture(e.pointerId);
    hover=null;hideTip();stage.style.cursor='grabbing';Sound.play('pick');dragTo(pt);
  }
  function dragTo(pt){
    const s=preview[0],l=Art.layout(s,0),cell=cellAt(pt,s,0);
    hand.pt=pt;
    if(Math.hypot(pt.x-hand.origin.x,pt.y-hand.origin.y)>5)hand.moved=true;
    const p={...hand.p,x:cell.x-hand.dx,y:cell.y-hand.dy};
    const [w,h]=dimensions(p),valid=cell.inside&&BL.fits(p,run.hero.items,s);
    ghost={p,inside:cell.inside,valid,x:pt.x+((w-1)/2-hand.dx)*l.tile,y:pt.y-((h-1)/2-hand.dy)*l.tile};
    const list=run.hero.items.filter(m=>m.uid!==p.uid);
    if(valid)list.push(p);
    previewBoard(list);setHint();
    if(valid)showTip(details(preview[0],preview[0].byId[p.uid],p),Math.max(691,l.left+l.w+17),321);
    else if(pt.y>=791)showTip(itemTip(p),656,550);
    else if(cell.inside)showTip('<h3 class="bad">不能放在这里</h3><p>器物需完全位于空格内。按 R 可旋转多格器物。</p>',692,396);
    else hideTip();
  }
  function put(e){
    if(!hand)return;
    const pt=coord(e);
    dragTo(pt);const {p,moved,rotated}=hand;
    if(!moved&&!rotated){
      if(!p.x)selected=p.uid;
      cancelDrag();
      if(!p.x)rerender();
      else if(cards[p.n].relic)examine(e,pt);
      return;
    }
    let target=ghost.valid?ghost.p:null;
    if(pt.y>=791&&pt.y<=900&&pt.x>=0&&pt.x<=1600)target={...p,x:0,y:0};
    if(!target||!run.move(target)){
      Sound.play('knock');toast('已放回原位');cancelDrag();return;
    }
    const merge=target.x&&preview[0].byId[p.uid]?.parts?.length>1;
    Sound.play(merge?'merge':'drop');dragDrop={uid:p.uid,start:clock};
    selected=target.x?0:p.uid;
    if(!target.x)stockPage=Math.floor(run.stash.findIndex(m=>m.uid===p.uid)/4);
    rerender();
    if(target.x&&cards[p.n].relic)examine(e,pt);
  }
  function rotate(v){
    if(!run?.editable)return;
    const p=hand?.p||v;
    if(!p)return;
    const turned=BL.turn(p);
    if(p.r===turned.r){toast('此器物无需旋转');return}
    if(hand){
      hand.p=turned;hand.rotated=true;
      const [w,h]=dimensions(turned);
      hand.dx=Math.min(hand.dx,w-1);hand.dy=Math.min(hand.dy,h-1);
      dragTo(hand.pt);
    }else{
      if(!run.move(turned)){toast('旋转空间不足，拖起后再试');return}
      rerender();
      hover={p:turned,uid:p.uid,side:p.x?0:2,obj:preview[0].byId[p.uid],s:preview[0]};
      if(p.x)showTip(details(preview[0],hover.obj,turned),720,328);
    }
    Sound.play('drop');
  }
  function examine(e,pt){
    if(!inDuel()||veil.className)return;
    const stock=e.target.closest('[data-item]');
    if(stock&&run.editable){
      const p=run.item(+stock.dataset.item);
      hover={uid:p.uid,side:2,p};showTip(itemTip(p),pt.x-105,553);return;
    }
    hover=hit(pt);
    stage.style.cursor=hover&&hover.side===0?(run.editable?'grab':mode()==='fight'&&full(hover.obj)?'pointer':''):'';
    if(!hover||!run.editable&&!right){hideTip();return}
    // The center and outer margins keep the live board free of text.
    const h=hover;
    const x=mode()==='fight'?h.side?1289:8:h.side?635:Math.max(698,Art.layout(h.s,0).left+Art.layout(h.s,0).w+18);
    const y=mode()==='fight'?119:328;
    showTip(details(h.s,h.obj,h.p),x,y);
  }
  stage.addEventListener('pointerdown',e=>{
    Sound.start();
    if(e.target.closest('button,#veil,.report'))return;
    const pt=coord(e),v=hit(pt),stock=e.target.closest('[data-item]');
    if(e.button===2){
      if(mode()==='fight'){right=true;examine(e,pt)}
      else if(run?.editable)rotate(stock?run.item(+stock.dataset.item):v?.side===0?v.p:null);
      return;
    }
    if(e.button!==0||hand)return;
    if(mode()==='fight'){
      updateFight(performance.now()/1000);
      if(v?.side===0&&mode()==='fight'){run.game.click(v.uid);readEvents();finish()}
    }else if(run?.editable&&(stock||v?.side===0))pickup(e,pt,v,stock);
  });
  // With multiple mouse buttons held, a second press only generates mousedown.
  stage.addEventListener('mousedown',e=>{
    if(hand&&e.button===2&&(e.buttons&1))rotate(hand.p);
  });
  stage.addEventListener('pointermove',e=>{
    if(hand)dragTo(coord(e));else examine(e,coord(e));
  });
  window.addEventListener('mouseup',e=>{
    if(e.button===2&&right){right=false;hideTip()}
    if(e.button===0&&hand)put(e);
  });
  window.addEventListener('pointerup',e=>{
    if(e.button===2){right=false;hideTip()}
    if(hand&&e.button===0)put(e);
  });
  stage.addEventListener('pointercancel',cancelDrag);
  stage.addEventListener('pointerleave',()=>{if(!hand){hover=null;hideTip()}});
  window.addEventListener('blur',()=>{cancelDrag();right=false});
  document.addEventListener('contextmenu',e=>e.preventDefault());
  document.addEventListener('keydown',e=>{
    if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.code==='Escape'){if(veil.className)close();else cancelDrag();return}
    if(e.code==='KeyM'){act('sound');return}
    if(mode()==='fight')return;
    if($('folio')&&['ArrowLeft','ArrowRight'].includes(e.code)){
      book((Number($('folio').dataset.index)+(e.code==='ArrowLeft'?25:1))%26);return;
    }
    if(!veil.className&&run?.editable){
      if(e.code==='KeyR')rotate(hover&&hover.side!==1?hover.p:run.item(selected));
      if(e.code==='KeyZ'&&!hand)act('undo');
    }
  });
  stage.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b||b.disabled)return;
    if(b.dataset.do)act(b.dataset.do);
  });
  stage.addEventListener('pointerover',e=>{
    const b=e.target.closest('button');
    if(b&&!b.contains(e.relatedTarget)&&!b.disabled){
      if(b.dataset.node)inspect(b.dataset.node);
      Sound.play('hover');
    }
    const hot=e.target.closest('[data-spot]');
    if(hot)spotlight(Number(hot.dataset.spot));
  });
  stage.addEventListener('pointerout',e=>{
    const hot=e.target.closest('[data-spot]');
    if(hot&&!hot.contains(e.relatedTarget))spotlight(null);
  });

  function readEvents(){
    const f=run.game;
    while(readHead<f.events.length){
      const e=f.events[readHead++];
      if(f.t-e.t>1.5)continue;
      const s=e.side?f.foe:f.me, l=Art.layout(s),obj=s.byId[e.uid];
      const p=obj?.parts?.[0]||obj?.p;
      if(['fire','ready','knock','quake','resist'].includes(e.type)){
        fx.push({...e,maxV:s.maxV,start:clock,x:p?l.X(p.x):l.x,y:p?l.Y(p.y):l.top});
      }
      if(e.type==='fire'){
        Sound.play(e.shield&&!e.hit?'shield':'release');
        if(e.damage>=8||e.flood)Sound.play('impact');
      }else if(['warn','quake','knock'].includes(e.type)||e.type==='ready'&&!e.side)Sound.play(e.type);
    }
  }
  function finish(){
    if(mode()==='fight'&&run.game.done){
      right=false;hideTip();Sound.cancel();run.settle();
      Sound.play(run.report.win?'win':'loss');rerender();
    }
  }
  function updateFight(now){
    if(mode()!=='fight')return;
    run.game.advance(Math.max(0,now-startAt));readEvents();finish();
    if(mode()!=='fight')return;
    Sound.pulse(now,run.game.me.hp<run.hero.max*.23);
    battleHud();
  }
  function fit(){
    const k=Math.min(innerWidth/1600,innerHeight/900);
    stage.style.transform='translate(-50%,-50%) scale('+k+')';
  }
  function tick(ms){
    clock=ms/1000;
    // Keep the live fight and drag loop responsive. Cap quiet scenes on high-refresh monitors.
    const period=inDuel()&&mode()!=='report'?1/125:mode()==='home'?1/46:1/31;
    if(clock-lastDraw<period){requestAnimationFrame(tick);return}
    lastDraw=clock;Art.render(clock);
    fx=fx.filter(e=>clock-e.start<1.65);
    updateFight(clock);
    if(inDuel()){
      Art.duel(matrices(),run.editable,{enemyName:run.opponent?.name||'',hover,highlight:focus,drag:hand?.p.uid,ghost,drop:dragDrop,fx,single:mode()==='arrange',ended:mode()==='report'});
    }else if(mode()==='home')Art.front();
    else if(mode()==='map')paintMap();
    else if(mode()==='end')Art.background('ritual',.65);
    else {
      Art.background(['tide','blade','rest','temple','bonus'].includes(mode())?'valley':'atelier',.37);
      const c=Art.ctx;
      const mist=c.createRadialGradient(330,480,117,330,480,438);
      mist.addColorStop(0,'#050304e6');mist.addColorStop(1,'#08060500');
      c.fillStyle=mist;c.fillRect(0,0,790,900);
      if(mode()==='rest'){
        Art.glow(338,280,230,'#f18f45',.052+Math.sin(clock*1.3)*.022);
      }
    }
    requestAnimationFrame(tick);
  }
  window.addEventListener('resize',fit);fit();
  Art.ready.then(()=>{rerender();requestAnimationFrame(tick)}).catch(e=>{
    page.textContent='未能载入图版，请保留 assets 文件夹并重新打开。';console.error(e);
  });
  return {get run(){return run},get mode(){return mode()}};
})();
