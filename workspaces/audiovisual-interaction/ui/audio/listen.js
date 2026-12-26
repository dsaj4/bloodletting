// A local cue sheet. The player reads exported clips directly, no server or fetch.
'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const game = '../../../../docs/development/tasks/T-066-scene-art/records/2026-12-18-';
  const art = '../../../../explorations/EXP-011-scenes/';
  const covers = {
    vespers:game+'scene-controls/new-cover.png', soundings:game+'scene-pass/new-route.png',
    pulse:game+'arrival/ready.png', riptide:game+'arrival/3B.png', leviathan:game+'arrival/8A.png',
    crucible:game+'scene-controls/forge-fire.png', palms:art+'temple/proofs/temple.png',
    eclipse:art+'tide/proofs/held.png', flotsam:game+'scene-controls/new-above.png',
    beacon:art+'victory/proofs/victoryreveal.png', hollow:art+'defeat/proofs/defeatreveal.png',
    pack:game+'pack/near.png', altar:game+'arrival/hang.png'
  };
  const {music,groups,beds} = ActCatalog;
  const scenes = ['vespers','pack','altar','pulse','flotsam'];
  const room = {vault:'altar',strait:'soundings',coals:'crucible',vein:'pulse',deep:'eclipse'};
  const entries = {
    music:Object.entries(music).map(([id,[label,scene,,desc]])=>({id,label,scene,desc,image:id})),
    fx:groups.flatMap(([scene,group],i)=>Object.entries(group).map(([id,label])=>(
      {id,label,scene,desc:'单独播放动作原声。游戏中，左右声位、音高和轻重会随动作变化。',image:scenes[i]}))),
    beds:Object.entries(beds).map(([id,label])=>({id,label,scene:'环境循环',
      desc:'试听一层独立的环境声。游戏中可以单独调整环境音量。',image:room[id]}))
  };
  const player = new Audio();
  player.preload = 'metadata';
  const num = k => String(k).padStart(2,'0');
  const stamp = t => Math.floor(t/60)+':'+num(Math.floor(t%60));
  const glyph = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
  const duration = length => length<5 ? length.toFixed(2)+' s' : stamp(length);
  const active = () => entries[tab][idx];
  const icon = (btn,id,aria) => {
    $(btn).innerHTML=glyph(id);
    $(btn).title=aria;
    $(btn).setAttribute('aria-label',aria);
  };
  let tab = 'music', idx = 0, guard = .125, length=0, frame=0, loop=false;
  let lastPlay = 0, completed=false;
  const canvas = $('wave'), paint=canvas.getContext('2d');
  function wave(fraction) {
    const values=ActWaves[active().id][1], w=canvas.width, h=canvas.height;
    paint.clearRect(0,0,w,h);
    paint.fillStyle='#6f5140';
    paint.fillRect(0,h/2,w,1);
    const step=w/values.length;
    for (let i=0;i<values.length;i++) {
      const span=4+values[i]*.97;
      paint.fillStyle=i/values.length<fraction?'#f6bd77':'#876b53';
      paint.fillRect(Math.round(i*step),(h-span)/2,Math.ceil(step*.59),span);
    }
    paint.fillStyle='#f4dfb5';
    paint.fillRect(Math.min(w-3,fraction*w),0,3,h);
  }
  function indicate(t) {
    const progress=Math.max(0,Math.min(1,t/length));
    $('seek').value=progress*1000;
    $('elapsed').textContent=length<5?duration(progress*length):stamp(progress*length);
    $('seek').setAttribute('aria-valuetext',$('elapsed').textContent+' / '+duration(length));
    wave(progress);
  }
  function update() {
    const paused=player.paused;
    icon('play',paused?'triangle':'pause',paused?'播放':'暂停');
    for (const button of $('list').querySelectorAll('button')) {
      const selected=Number(button.dataset.index)===idx;
      if (selected) button.setAttribute('aria-current','true');
      else button.removeAttribute('aria-current');
      const n=button.querySelector('.n');
      if (n) n.innerHTML=selected?glyph(paused?'triangle':'meter'):num(+button.dataset.index+1);
    }
  }
  function progress() {
    cancelAnimationFrame(frame);
    const time=player.currentTime-guard;
    indicate(time);
    if (time>=length-.004 && !player.paused) return finish();
    if (!player.paused) frame=requestAnimationFrame(progress);
  }
  function finish() {
    if (completed) return;
    completed=true;
    if (loop) {
      player.currentTime=guard;
      play();
    } else if (tab==='music' && idx+1<entries[tab].length) {
      choose(idx+1,true);
    } else {
      player.pause();
      indicate(length);
      update();
    }
  }
  function play() {
    if (completed||player.currentTime<guard) player.currentTime=guard;
    completed=false;
    const ticket=++lastPlay;
    player.play().catch(err=>{
      if (ticket===lastPlay && err.name!=='AbortError') $('status').textContent='无法播放，请检查音频目录和浏览器对 Opus 的支持。';
    });
  }
  function toggle() {
    if (player.paused) play(); else player.pause();
  }
  function choose(n, start) {
    lastPlay++;
    player.pause();
    completed=false;
    cancelAnimationFrame(frame);
    idx=(n+entries[tab].length)%entries[tab].length;
    const item=active();
    $('status').textContent='';
    $('number').textContent=num(idx+1);
    $('name').textContent=item.label;
    $('scene').textContent=item.scene;
    $('desc').textContent=item.desc;
    if ($('cover').getAttribute('src')!==covers[item.image]) $('cover').src=covers[item.image];
    $('cover').alt='第一幕画面 · '+item.scene;
    guard=tab==='fx'?0:.125;
    length=ActWaves[item.id][0];
    $('total').textContent=duration(length);
    player.src='assets/'+tab+'/'+item.id+'.ogg';
    indicate(0);
    update();
    if (start) play();
  }
  function show(type) {
    tab=type;
    const list=$('list');
    list.replaceChildren();
    let title='',container=list;
    for (const b of document.querySelectorAll('[data-tab]')) b.setAttribute('aria-pressed',b.dataset.tab===type);
    entries[tab].forEach((item,i)=>{
      const b=document.createElement('button');
      b.dataset.index=i;
      b.dataset.cue=item.id;
      b.setAttribute('aria-label','试听'+item.label);
      if (tab==='fx') {
        if (item.scene!==title) {
          title=item.scene;
          const h=document.createElement('h3');
          h.textContent=title;
          container=document.createElement('div');
          container.className='pads';
          list.append(h,container);
        }
        b.className='pad';
        b.innerHTML=glyph('triangle')+item.label;
      } else {
        b.className='row';
        b.innerHTML='<span class="n"></span><b>'+item.label+'</b><small>'+item.scene+
                    '</small><time>'+duration(ActWaves[item.id][0])+'</time>';
      }
      b.onclick=()=>{
        if (i!==idx||tab==='fx') choose(i,true);
        else toggle();
      };
      container.append(b);
    });
    choose(0,false);
  }
  function volume(v) {
    player.volume=v/100;
    $('vol').style.setProperty('--at',v+'%');
    icon('mute',v?'sound':'quiet',v?'静音':'恢复声音');
  }
  $('mute').onclick=()=>{
    const v=$('vol');
    if (player.volume) { v.dataset.last=v.value; v.value=0; }
    else v.value=v.dataset.last||70;
    volume(+v.value);
  };
  $('vol').oninput=()=>volume(+$('vol').value);
  $('seek').oninput=()=>{
    const t=+$('seek').value/1000*length;
    player.currentTime=t+guard;
    completed=false;
    indicate(t);
  };
  $('play').onclick=toggle;
  $('next').onclick=()=>choose(idx+1,true);
  $('previous').onclick=()=>choose(idx-1,true);
  $('repeat').onclick=()=>{ loop=!loop; $('repeat').setAttribute('aria-pressed',loop); };
  player.onplaying=()=>{ update(); progress(); };
  player.onpause=()=>{ cancelAnimationFrame(frame); update(); };
  player.onended=finish;
  player.onerror=()=>{ $('status').textContent='音频无法加载，请保留声册旁的 assets 目录。'; };
  player.ontimeupdate=()=>{ if (document.hidden && player.currentTime>=length+guard) finish(); };
  window.addEventListener('keydown',e=>{
    if (e.code==='Space'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.matches('button,input')) {
      e.preventDefault();
      if (!e.repeat) toggle();
    }
  });
  for (const b of document.querySelectorAll('[data-tab]')) b.onclick=()=>{ if (tab!==b.dataset.tab) show(b.dataset.tab); };
  for (const b of document.querySelectorAll('[data-tab]'))
    b.querySelector('span').textContent=num(entries[b.dataset.tab].length);
  const seconds=Object.values(music).reduce((sum,entry)=>sum+entry[2],0);
  $('length').textContent=Math.floor(seconds/60)+' 分 '+seconds%60+' 秒';
  volume(+$('vol').value);
  show('music');
})();
