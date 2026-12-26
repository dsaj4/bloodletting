'use strict';
(() => {
  const $ = id=>document.getElementById(id);
  if(typeof FirstDraw==='undefined'||typeof BL==='undefined'||!BL.fight) {
    $('panel').textContent='没有读到首幕脚本。请在 Bloodletting 仓库的原位置打开本页。';
    return;
  }
  const {battle,stops}=FirstDraw;
  const gold='#f4cc86', ink='#f5e9d7', faded='#bda998', blue='#88ded0', red='#ff8672';
  const glyph={
    1:'M4 19L9 11 20 3 15 14Z M4 15L9 20 M6 18L3 21',
    2:'M12 2L21 6 20 13Q19 19 12 22Q5 19 4 13L3 6Z M12 6V17 M8 10H16',
    5:'M4 7L9 2 21 14 16 19Z M11 14L4 21 2 19 9 12',
    6:'M3 5L8 2 12 6 16 2 21 5V14L12 22 3 14Z M7 8V13L12 17 17 13V8',
    7:'M7 3H17L15 7C24 13 19 19 16 21H8C3 17 3 11 9 7Z M7 14H17',
    9:'M10 5H14L16 9 12 21 8 9Z M5 7H19 M12 5V2',
    10:'M12 2L20 9 12 22 4 9Z M4 9H20 M12 2V22',
    11:'M5 5L12 2 19 5 21 12 12 22 3 12Z M12 7L16 12 12 16 8 12Z',
    12:'M3 21Q10 15 7 5Q15 12 3 21 M10 21Q17 14 14 2Q23 13 10 21 M17 21Q21 17 22 10',
    14:'M5 7H19V18H5Z M12 3V11 M8 3H16 M3 21H21 M8 14H16',
    15:'M12 2V22 M2 12H22 M5 5L19 19 M19 5L5 19 M12 4L20 12 12 20 4 12Z',
    16:'M12 3A9 9 0 1 1 11.99 3 M8 9H16 M8 15H16',
    17:'M6 20V6L12 2 18 6V20 M4 21H20 M12 8V16 M9 12H15'
  };
  function icon(n,x,y,c=ink,size=26){
    return '<g transform="translate('+(x-size/2)+' '+(y-size/2)+') scale('+size/24+')"><path d="'+glyph[n]+'" fill="none" stroke="'+c+'" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8"/></g>';
  }
  const text=(x,y,v,c=ink,size=16)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+c+'">'+v+'</text>';
  const path=(d,c,w,more='')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" '+more+'/>';
  const box=(x,y,w,h,c,r=0,border='none',sw=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+border+'" stroke-width="'+sw+'"/>';
  const one=n=>(Math.round(n*10)/10).toFixed(1);
  const short=['','刃','盾','','','锤','坝','罐','','锥','晶','珀','爪','','泵','徽','盘','碑'];
  const groupName=g=>g.parts.map(p=>short[p.n]).join('');
  let game,phase,high,crossed,opponent,hp,started,frame,logSize,flash,tableTime;
  function geom(s){
    const x=s.side?548:153, u=s.w===7?41:48, w=s.w*u, h=s.h*u;
    return {x,u,w,h,left:x-w/2,top:466-h};
  }
  function region(s,g){
    const {left,u}=geom(s);
    return [left+(g.left-1)*u+3,466-g.top*u+3,(g.right-g.left+1)*u-6,(g.top-g.bottom)*u-6];
  }
  function flask(s){
    const {x,u,w,h,left,top}=geom(s), right=left+w, water=s.pool/s.row*u;
    const info=s.side?stops[opponent].split(' · ')[1]:'你的细颈瓶';
    let a=text(x,28,info,gold,19)+text(x,57,'心血 '+one(s.hp)+' / '+s.max,ink,18);
    a+=box(x-75,68,150,5,'#472727',2)+box(x-75,68,150*s.hp/s.max,5,'#df544a',2);
    a+=text(x,96,s.shield?'盾 '+s.shield+' · '+one(s.until-s.t)+' 秒':'↓ '+one(BL.rate(s))+' 升 / 秒',s.shield?blue:faded,15);
    const neck=top-25;
    a+=path('M'+left+' '+top+' Q'+left+' '+(top-12)+' '+(x-17)+' '+(top-15)+' V'+neck+' H'+(x+17)+' V'+(top-15)+' Q'+right+' '+(top-12)+' '+right+' '+top,'#736451',2);
    a+=box(x-25,neck-4,50,7,'#3a3025',2,'#b79460');
    a+=box(left-5,top-3,w+10,h+8,'#162124',8,'#8d7962',2)+box(left,top,w,h,'#142022',4,'#657576');
    for(let j=1;j<s.h;j++)a+=path('M'+(left-5)+' '+(466-j*u)+' h'+(w+10),'#324445',1)+path('M'+(left-5)+' '+(466-j*u)+'h12 M'+(right+5)+' '+(466-j*u)+'h-12','#a89370',2);
    for(let j=1;j<s.w;j++)a+=path('M'+(left+j*u)+' '+top+' v'+h,'#324445',1);
    if(water>0) a+=box(left,466-water,w,water,'#672d32')+path('M'+left+' '+(466-water)+'h'+w,'#f27661',2);
    const flow=phase==='prep'?BL.route(s,true):s.flow;
    for(const p of flow.visible){
      const dest=Math.min(right+1,Math.max(left-1,left+(p.col-.5)*u));
      const src=p.parent?left+(p.from-.5)*u:dest;
      const y=p.parent?466-(p.start+.5)*u:neck+5;
      const d='M'+src+' '+y+'H'+dest+'V'+(466-p.end*u);
      a+=path(d,phase==='prep'?'#c87d6f':'#ee5147',phase==='prep'?2:2+p.q*1.55,phase==='prep'?'stroke-dasharray="4 5"':'');
    }
    for(const g of s.groups){
      const [l,t,width,height]=region(s,g),full=BL.full(g);
      const color=g.at?red:full?gold:g.sub?blue:'#988477';
      a+=box(l,t,width,height,full?'#503622':'#171c20',6,color,full?3:1.5);
      const fill=Math.max(0,(height-6)*g.v/g.cap);
      a+=box(l+3,t+height-3-fill,width-6,fill,full?'#97502d':g.sub?'#226664':'#99343a',3);
      for(const p of g.parts){
        const [cw,ch]=BL.dimensions(p);
        a+=icon(p.n,left+(p.x-1+cw/2)*u,466-(p.y-1+ch/2)*u,full?'#fff4bb':ink,Math.min(27,u*.64));
      }
      if(g.at)a+=box(l+width/2-42,t-25,84,23,'#671f1f',4)+text(l+width/2,t-8,'预警 '+one(g.at-s.t),ink,15);
      if(!s.side){
        const tag=full?(phase==='end'?'蓄满':'可点'):g.sub?'吸 '+one(g.v):phase==='prep'?g.cap+' 升':one(g.v)+' / '+g.cap;
        a+=text(39,t+height/2+6,tag,full?gold:g.sub?blue:faded,15);
      }
    }
    for(const r of s.relics) a+=icon(r.p.n,left+(r.p.x-.5)*u,466-(r.p.y-.5)*u,r.active?gold:'#676362');
    const metric=one(s.pool)+' 升　/　每行 '+s.row+' 升';
    return a+text(x,505,metric,water?ink:faded,16);
  }
  function pipes(){
    const p=game.pipe, left=geom(game.me), right=geom(game.foe);
    const x=left.left+left.w+6, end=right.left-6, mid=(x+end)/2;
    const open=p?.open;
    let a='';
    const d1='M'+x+' 387 Q'+mid+' 387 '+end+' 438';
    const d2='M'+end+' 387 Q'+mid+' 387 '+x+' 438';
    if(open)for(const d of [d1,d2])a+=path(d,'#080c0d',10)+path(d,'#927954',6)+path(d,'#432c24',3)+path(d,'#f2b482',2,'class="dash"');
    else for(const [start,k] of [[x,1],[end,-1]])a+=path('M'+start+' 392h'+k*17+' v40h'+(-k*17),'#89755c',4);
    a+=text(mid,360,open?(phase==='prep'?'交杯两战':'交杯中'):p?'已断开':'各自落底',open?gold:faded,17);
    if(p){
      a+=text(mid,284,'← 收 '+p.sent[1]+' 升',blue,17)+text(mid,313,'送 '+p.sent[0]+' 升 →',gold,17);
    }
    if(flash && phase==='fight' && game.t-flash.t<1.1){
      a+=text(mid,207,flash.word,flash.color,17);
      if(flash.sent)a+=path(flash.side?d2:d1,flash.side?blue:red,5);
    }
    return a;
  }
  function paint(){
    $('drawing').innerHTML=flask(game.me)+flask(game.foe)+pipes();
    $('timer').textContent=game.t.toFixed(2)+' s';
  }
  function targets(){
    $('field').innerHTML='<g id="drawing"></g><g id="hits">'+game.me.groups.map(g=>{
      const [l,t,w,h]=region(game.me,g);
      return '<rect data-uid="'+g.id+'" aria-label="'+groupName(g)+'" tabindex="0" role="button" class="hit" x="'+l+'" y="'+t+'" width="'+w+'" height="'+h+'" fill="transparent"/>';
    }).join('')+'</g>';
  }
  function toggle(id,flag,words){
    return '<div class="options">'+words.map((w,i)=>'<button type="button" data-'+id+'="'+i+'" aria-pressed="'+(!!i===flag)+'">'+w+'</button>').join('')+'</div>';
  }
  const words=['各自落底','交杯两战'];
  const explanation='从开闸起，双方倒出的血流进对面瓶底。你第一次点响满杯后管子断开，<strong>这一杯也算</strong>。';
  function prep(){
    cancelAnimationFrame(frame);phase='prep';logSize=0;flash=null;
    game=battle({opponent,high,crossed,hp});targets();paint();
    $('part').textContent=opponent==='rush'?'第一场　/　整备':'第二场　/　整备';
    $('stage').textContent=stops[opponent];
    $('title').textContent='交杯';
    $('reset').disabled=false;
    const keys=[[2,'盾 7 · 三秒'],[5,'锤 14']];
    if(!high||opponent!=='elite')keys.push([1,'刃 5']);
    if(opponent==='elite')keys.push([9,'锥 3 · 穿盾']);
    $('key').innerHTML=keys.map(([n,s])=>'<span><svg viewBox="0 0 24 24">'+icon(n,12,12,gold,22)+'</svg>'+s+'</span>').join('');
    $('panel').innerHTML=(opponent==='rush'?'<h2>选定后连打两场</h2>'+toggle('pipe',crossed,words):'<strong>沿用上一场 · '+words[+crossed]+'</strong>')+
      '<p>'+(crossed?explanation:'你的满杯出手后，血落入自己瓶底。对面也一样。')+'</p>'+
      '<h2>摆瓶</h2>'+toggle('layout',high,['锤沉底','顶上合炉'])+
      '<p>'+(high?'一炉要喝满 12 升。右下的盾杯等水涨。':'上面留满，水往两侧流。底水淹过锤顶，锤就开始抽水。')+'</p>'+
      '<div class="push"><p class="note">只点左瓶里亮金的杯。水下抽满的杯点完不再倒水。开闸后时间不停。</p><button class="go" id="start">开闸</button></div>';
  }

  function lines(){
    const all=[];
    for(const e of game.events){
      if(!['knock','fire','sub'].includes(e.type))continue;
      const g=(e.side?game.foe:game.me).byId[e.uid];
      if(!g?.parts)continue;
      const who=e.side?'敌':'我',name=groupName(g);
      let what;
      if(e.type==='knock')what='还没满';
      else if(e.type==='sub')what=e.on?'没顶':'退水';
      else {
        const arr=[];
        if(e.damage)arr.push('伤 '+Number(one(e.damage)));
        if(e.blocked)arr.push('被挡 '+e.blocked);
        if(e.shield)arr.push('盾 '+e.shield);
        if(e.flood)arr.push('灌 '+e.flood);
        if(e.sent!=null)arr.push(e.wet?'水下 · 送 0':'送 '+e.sent+' 升');
        what=arr.join('　');
      }
      all.push('<div class="event'+(e.sent!=null?' sent':'')+'"><span>'+e.t.toFixed(2)+'</span>'+who+' · '+name+'　'+what+'</div>');
    }
    return all.slice(-5).reverse().join('');
  }
  function receipts(){
    if(logSize===game.events.length)return;
    for(const e of game.events.slice(logSize)){
      if(e.type==='fire'){
        const word=e.sent!=null?(e.sent?(e.side?'← 来了 ':'送出 ')+e.sent+' 升': '水下 · 送 0 升'):e.shield?(e.side?'敌盾 ':'我盾 ')+'+'+e.shield:(e.side?'我方 ':'敌方 ')+'−'+Number(one(e.damage));
        flash={...e,word,color:e.sent!=null?blue:e.shield?gold:red};
      }
      if(e.type==='knock')flash={t:e.t,word:'还没满',color:faded};
    }
    logSize=game.events.length;
    $('log').innerHTML=lines();
  }
  function finish(){
    phase='end';cancelAnimationFrame(frame);paint();$('reset').disabled=false;
    const p=game.pipe, next=opponent==='rush'&&game.win&&!p?.outside;
    $('part').textContent=next?'第一场　/　选路':'本次结果';
    $('title').textContent=p?.outside?'超出试桌':game.win?'活下来了':'心血流尽';
    const dies=p?.outside?'交杯前出现漫顶，暂不裁决。':game.win?'余下 '+one(game.me.hp)+' 升。':'败因 · '+game.reason+'。';
    const report=p?'接来 '+p.sent[1]+' 升，送出 '+p.sent[0]+' 升。'+(p.closedAt!=null?p.closedAt.toFixed(2)+' 秒断开。':''):'双方各自落底。';
    const first=game.events.find(e=>e.type==='fire'&&!e.side);
    const firstName=first?groupName(game.me.byId[first.uid]):'';
    const firstText=first?first.t.toFixed(2)+' 秒首手 · '+firstName+(first.wet?'从水下出手':p?'送给对面 '+first.sent+' 升':'泄洪入己底'):'未出手';
    const recap='<p>'+dies+' '+report+'</p>'+(p?.outside?'':'<details><summary>'+firstText+'　·　对照</summary>'+
      '<div>同样点击，本战 → '+(p?'各自落底':'交杯')+'<br>'+FirstDraw.compare(game,{high,opponent,hp})+'</div></details>');
    const roads='<strong>下场仍然'+(crossed?'交杯':'各自落底')+'，选谁？</strong>'+
      '<button class="road" data-road="elite">6B　圣坛巨坝<small>高防圣坝 · 会带上暂存的破甲骨锥</small></button>'+
      '<button class="road" data-road="boss">6C　工坊 → 养血亭 → 巨潮兽<small>跳过购物，养血后迎战关底</small></button>';
    $('panel').innerHTML=recap+(next?roads:'<div id="log">'+lines()+'</div>')+
      '<div class="push"><button class="go" id="again">'+(next?'再试一种首手':'从头再来')+'</button></div>';
  }
  function step(){
    if(phase!=='fight')return;
    const now=performance.now();
    game.advance((now-started)/1000);
    receipts();
    if(game.done||game.pipe?.outside)return finish();
    if(now-tableTime>22){paint();tableTime=now}
    frame=requestAnimationFrame(step);
  }
  function start(){
    phase='fight';$('part').textContent='开闸　/　实时';
    $('title').textContent='交锋';$('reset').disabled=true;
    $('panel').innerHTML='<p>点左瓶亮金的杯。留满会继续分流。</p><div id="log"></div><div class="push"><p class="note">'+(crossed?explanation:'两瓶各自落底。')+'</p></div>';
    started=performance.now();tableTime=0;step();
  }
  function fire(e){
    const uid=Number(e.target.dataset.uid);
    if(!uid||phase!=='fight')return;
    game.advance((performance.now()-started)/1000);
    if(!game.done&&!game.pipe?.outside)game.click(uid);
    receipts();paint();
    if(game.done||game.pipe?.outside)finish();
  }
  function reset(){
    opponent='rush';hp=60;high=false;crossed=false;prep();
  }
  $('field').addEventListener('click',fire);
  $('field').addEventListener('keydown',e=>{
    if(!e.repeat&&(e.key==='Enter'||e.key===' ')){e.preventDefault();fire(e)}
  });
  $('panel').addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.id==='start')return start();
    if(b.id==='again')return reset();
    if(b.dataset.pipe!=null&&opponent==='rush')crossed=!!Number(b.dataset.pipe);
    if(b.dataset.layout!=null)high=!!Number(b.dataset.layout);
    if(b.dataset.road){
      opponent=b.dataset.road;
      hp=FirstDraw.restored(game.me.hp,opponent);
      high=opponent==='boss';
    }
    prep();
  });
  $('reset').addEventListener('click',reset);
  reset();
})();
