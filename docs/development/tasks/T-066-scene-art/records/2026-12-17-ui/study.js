// Shared by the 2A study and the assembled voyage. Keep the hit areas,
// live prices, payment checks and choreography in the workshop sources.
window.installGlyphStudy = atelierSource => {
  const orig = {paint:Atelier.paint, hud, pointer};
  const replaceOne=(s,a,b,v)=>{
    const x=s.indexOf(a),y=s.indexOf(b,x+a.length);
    if(x<0||y<0||x!==s.lastIndexOf(a)) throw Error(a);
    return s.slice(0,x)+v+s.slice(y);
  };
  // Cut presentation code only, with mounts and live state shared with the game.
  let src=replaceOne(atelierSource,'        for(let side of [-1,1]){','      })\n    }\n    if(Journey.smith','');
  src=replaceOne(src,"      light(231,805","      if(!atPan&&!isForge",'');
  src=replaceOne(src,"    Sign.exit(job?",'  }\n  function stats','');
  src=src.replace('return {buttons,paint,stats,ready}', 'return {paint,mounts,basePad,id}');
  const body=src.slice(src.indexOf('const Atelier=')+'const Atelier='.length);
  const test=(0,eval)(body);
  const sheet=document.createElement('style');
  sheet.textContent=`
  #stage.glyph #ui .text{display:none}
  #stage.glyph #ui .bag,#stage.glyph #ui .bag small{color:transparent;text-shadow:none}
  #glyphs{position:absolute;inset:0;pointer-events:none;color:#f0dbc2;font:bold 25px/1 Cambria,serif;letter-spacing:.15px;font-variant-numeric:tabular-nums}
  #glyphs .cluster{position:absolute;display:flex;align-items:center;justify-content:center;gap:9px;white-space:nowrap;transform:translate(-50%,-50%);filter:drop-shadow(0 2px 2px #04020a) drop-shadow(0 0 5px #06050a)}
  #glyphs svg{display:block;flex:none} #glyphs small{color:#b19b88;font-size:19px}
  #glyphs .sep{display:inline-block;width:9px}
  #glyphs .hud{font-size:26px} #glyphs .price{font-size:25px}
  #glyphs .price:before,#glyphs .hud:before,#glyphs .action:before{content:'';position:absolute;inset:-12px -18px;z-index:-1;background:radial-gradient(ellipse closest-side,#09060cdd 5%,#09060c9c 55%,transparent)}
  #glyphs .action:before{inset:-9px -24px}
  `;
  document.head.append(sheet);
  const layer=document.createElement('div');
  layer.id='glyphs';layer.setAttribute('aria-hidden','true');stage.insertBefore(layer,ui);
  const wheat='#ead6ae', gold='#e8b56a', red='#fa6961', white='#ffefc8', gray='#ad998b';
  const glyph={
   blood:'<path d="M12 0L14 5 20 14V19L16 23H8L4 19V14L10 5Z"/><path fill="#2d0f19" d="M11 9L9 15L9 18L12 21L8 20L6 18V15Z"/>',
   coin:'<path d="M11 0L20 6L22 14L13 24L4 19L2 11Z"/><path fill="#44211b" d="M11 3L9 12L5 13ZM10 14L19 8L13 22Z"/>',
   pack:'<path d="M8 1H16L18 5H21L23 10V21L12 24L1 21V10L3 5H6ZM10 3L9 5H15L14 3ZM5 7L3 11L11 13L12 12L13 13L21 11L19 7ZM3 13V19L12 21L21 19V13L13 15V18H11V15Z" fill-rule="evenodd"/>',
   reroll:'<path d="M2 11V8L7 3H16L20 7V3H22V11H14V9H18L15 6H8L4 10V11ZM22 13V16L17 21H8L4 17V21H2V13H10V15H6L9 18H16L20 14V13Z"/>',
   forge:'<path d="M4 3L8 1L21 11L18 16L12 11L5 22L2 20L10 10L3 6ZM17 17H19V19H22V21H19V24H17V21H14V19H17Z"/>',
   exit:'<path d="M1 2H11V4H3V20H11V22H1ZM7 11H18L14 7L16 5L23 12L16 19L14 17L18 13H7Z"/>',
   check:'<path d="M1 12L4 10L10 15L21 3L23 5L10 21Z"/>',
   lock:'<path fill-rule="evenodd" d="M5 11V6L9 2H15L19 6V11H22V22H2V11ZM8 11H16V7L14 5H10L8 7ZM11 14V19H13V14Z"/>',
   arrow:'<path d="M1 11H18L13 6L15 5L23 12L15 19L13 18L18 13H1Z"/>',
   capacity:'<path fill-rule="evenodd" d="M1 2H23L21 12L13 17V20H18V22H6V20H11V17L3 12ZM4 5L6 11L12 14L18 11L20 5Z"/>',
   hit:'<path d="M1 21L6 16L3 13L5 11L8 14L17 3L23 1L21 7L10 16L13 19L11 21L8 18L3 23Z"/>',
   wave:'<path d="M0 7L6 4L13 8L18 5L24 4V7L19 8L13 11L6 7L0 10ZM0 15L6 12L13 16L18 13L24 12V15L19 16L13 19L6 15L0 18Z"/>',
   pierce:'<path fill-rule="evenodd" d="M2 6L12 2L22 6L21 16L12 23L3 16ZM5 8L6 15L12 20L18 15L19 8L12 5Z"/><path d="M1 21L17 5L14 4L23 1L21 10L19 7L3 23Z"/>',
   pin:'<path d="M2 15L12 5L22 15L12 11Z"/>',
  };
  function mark(name,size=24,color=wheat){
   return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" shape-rendering="crispEdges" style="fill:'+color+'">'+glyph[name]+'</svg>';
  }
  const unit=(blood,size=22)=>mark(blood?'blood':'coin',size,blood?red:gold);
  const text=(s,color)=>'<span style="color:'+color+'">'+s+'</span>';
  function paper(s,h,job){
   const out=[];
   const cluster=(x,y,body,cl='',alpha=1)=>out.push('<div class="cluster '+cl+'" style="left:'+x+'px;top:'+y+'px;opacity:'+alpha+'">'+body+'</div>');
   const hot=(key)=>h===key?white:wheat;
   const buy=Journey.offer(s),selected=s.picked;
   cluster(102,49,unit(true,25)+text(s.heartL.toFixed(2),'#ff9990')+'<small>/ '+s.maxL+'</small>','hud');
   cluster(239,49,unit(false,24)+s.gold,'hud');
   cluster(355,49,mark('pack',24,hot('pack'))+s.stash.length+'<small>/ '+specimen.limit+'</small>','hud');
   if(s.dish)return out.join('');
   cluster(1472,836,mark('exit',33,hot('leave')),'action',job ? .5 : 1);
   if(job)return out.join('');
   for(const [k,x,blood] of [['redrawGold',1342,false],['redrawBlood',1483,true]]){
    cluster(x,49,mark('reroll',24,hot(k))+unit(blood,20)+text(4,blood?'#ff9889':wheat),'action',!Journey.payment(s,4,blood)?.42:buy?.65:1)
   }
   for(const [i,[x,y,w]] of test.mounts.entries()){
     if(s.sold.includes(i))continue;
     const a=specimen.shop.shelf[i],blood=a.unit==='L',on=i===selected,over=h==='pick'+i;
     const under=Math.round(y+w*test.basePad(test.id(i)))+49;
     cluster(x,under,unit(blood,21)+text(a.cost,blood?'#ff928b':on||over?white:'#e4cfab'),'price',buy&&!on&&!over ? .69 : 1);
     if(on||over)cluster(x,under+26,mark('pin',on?23:17,on?gold:white));
   }
   cluster(231,831,mark('forge',29,hot('forge'))+'<b class="sep"></b>'+unit(false,20)+specimen.upgrade.cost,'action',buy ? .66 : 1);
   const smith=selected==='forge',done=s.counter==='forge',tool=specimen.upgrade;
   if(buy){
    const blood=buy.unit==='L',before=blood?s.heartL:s.gold;
    const ok=Journey.payment(s,buy.cost,blood),balance=before-buy.cost;
    if(smith){
      const value=tool.hit+s.plus;
      cluster(483,706,mark(tool.sign||'hit',27)+text(value,wheat)+mark('arrow',25,gray)+text(value+1,white));
      cluster(done?797:231,done?791:774,mark('pin',21,white))
    }else{
      const effects=Atelier.stats(buy.id,s);
      cluster(483,706,effects.map(([k,v])=>mark(k,25,k==='blood'?red:wheat)+text(v,white)).join('<b class="sep"></b>'));
    }
    // A refused blood payment must also leave the minimum playable balance.
    const left=ok?balance:(blood?1:0)-balance;
    cluster(1091,704,unit(blood,24)+text(blood?before.toFixed(2):before,wheat)+mark('arrow',25,gray)+text((!ok?'−':'')+(blood?left.toFixed(2):left),blood||!ok?'#ff8279':white));
   }else if(s.counter!=null){
    const result=done?mark(tool.sign||'hit',24)+text(tool.hit+s.plus,white):mark('pack',23,wheat);
    cluster(797,809,mark('check',26,'#bed3a1')+result+(done&&h==='again'?mark('forge',22,white):''),'action')
   }
   return out.join('');
  }
  let use=true;
  window.glyphMode=value=>{use=value;draw()};
  let show=false;
  Atelier.paint=function(s,t,h,anim,drag){
    show=use;
    if(!show)return orig.paint(s,t,h,anim,drag);
    const job=['buy','forge'].includes(anim?.kind);
    pointer=()=>{};
    try{test.paint(s,t,h,anim,drag)}finally{pointer=orig.pointer}
    if(s.dish)Market.paint(s,t,h);
    const html=paper(s,h,job);
    if(layer._cached!==html){layer.innerHTML=html;layer._cached=html}
  };
  hud=function(t){
    const active=show&&state.screen==='shop';
    stage.classList.toggle('glyph',active&&!state.dish);layer.hidden=!active;
    if(!active)return orig.hud(t);
    blot(220,28,390,96,.97);blot(1414,25,261,90,.88)
  };
  draw();
};
