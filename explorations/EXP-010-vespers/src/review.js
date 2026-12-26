(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const fps = 24;
  const spellViews = ['整桌','施法特写'];
  const chapters = {
    duel: {
      tab:'整桌', chapter:'I　·　Vespers', title:'双瓶对峙',
      still:'开闸后的整桌　·　护盾段 0.00 秒',
      note:'先看心尖和瓶口之间的红线，再沿左瓶两股血找到下方的盾杯。缩到 384 像素，检查玻璃亮边是否抢眼。',
      links:[['hands','看双手挂心'],['flow','沿血路看分流'],['rack','拆开瓶壳与后架']]
    },
    hands: {
      tab:'开场', chapter:'II　·　Offering', title:'托心上链', start:4.04,
      views:['整桌','左手','右手'],
      points:[[0,'暗桌'],[1.70,'落瓶'],[3.82,'托心'],[4.04,'挂钩'],[4.72,'松手'],[6.40,'待开闸']],
      note:'看手指、心脏下缘和链钩的遮挡。手退开时，心尖和瓶唇之间仍有一段空隙。'
    },
    flow: {
      tab:'分流', chapter:'III　·　Tributaries', title:'杯沿分流', start:6.21,
      views:['两层分流','杯沿特写'], modes:['上淌下滴','汩汩下淌','挂珠滴落'],
      points:[[.94,'杯沿蓄珠'],[1.64,'首次分流'],[4.92,'下层滴落'],[6.21,'两路汇合']],
      note:'先看竖罐的分叉，再辨两股血在盾杯上方的落点。三种流法沿用原稿的演示时序。'
    },
    bone: {
      tab:'骨刺', chapter:'IV　·　Thorn', title:'獠牙穿心', start:1.65, views:spellViews,
      points:[[.71,'杯后起阵'],[1.46,'入心'],[1.65,'刺尖穿出'],[2.58,'碎落']],
      note:'看左瓶獠牙杯后的红阵，再看右心两侧露出的骨刺。心肌应当遮住中段。'
    },
    ward: {
      tab:'护盾', chapter:'V　·　Ward', title:'六角浮盾', start:1.94, views:spellViews,
      points:[[0,'整桌'],[.71,'合阵'],[1.94,'悬浮'],[2.51,'受击'],[3.17,'回稳']],
      note:'盾片之间保留缝隙。受击时亮斑聚在接触处，心肌与链条仍从后面透出。'
    },
    claw: {
      tab:'召唤', chapter:'VI　·　Rift', title:'桌缝来客', start:2.11, views:spellViews,
      points:[[.71,'睁眼'],[1.53,'破开桌缝'],[2.11,'攀出'],[3.77,'爪痕'],[4.87,'退场']],
      note:'看阵纹如何从左瓶骨爪移向桌面，再看右瓶的三道爪痕。召物沿用原稿的示例形象。'
    },
    rack: {
      tab:'装配', chapter:'VII　·　Setting', title:'瓶壁与背架', study:true,
      views:['左瓶','右瓶'], still:'同一装配侧转 35°　·　左为完整瓶体，右为去壳视图',
      note:'找杯底短托与后壁的连接。对照正面占格，检查高罐跨层、横罐跨列的位置。侧转角只用于审画。'
    },
    cups: {
      tab:'器物', chapter:'VIII　·　Vessels', title:'六件法器', study:true,
      still:'上排满杯　·　中排侧转 39° 空杯　·　下排等比例剪影',
      note:'从左到右看喙尖、垂铃、獠牙、罐身倒刺、骨指和盾脊。上两排放大了小件，下排用相同比例对照。',
      links:[['rack','看瓶内装配'],['flow','看血流经过杯口']]
    },
    sheet: {
      tab:'阵纹', chapter:'IX　·　Impressions', title:'阵纹与盾片',
      still:'透明图层　·　方格只用于显示透明度',
      note:'从上到下依次是骨刺、护盾、召唤和两排六角盾片。沿横向检查从起笔到合拢的过程。',
      links:[['bone','骨刺'],['ward','护盾'],['claw','召唤']]
    }
  };
  const sequence = ['hands','flow','bone','ward','claw'];
  let key = 'duel', chapter = chapters.duel, view = 0, mode = 0;
  let time = 0, duration = 0, edition = 'after', looping = false;
  let raf = 0, running = false, start, epoch, prevFrame;
  const pressed = (b, value) => b.setAttribute('aria-pressed',String(!!value));
  const select = (group, n) => Array.from($(group).children).forEach((b,i) => pressed(b,i===n));
  const button = (label,onClick) => {
    const b=document.createElement('button');
    b.textContent=label;
    b.addEventListener('click',onClick);
    return b;
  };
  function menu(id, labels, action) {
    $(id).replaceChildren(...(labels||[]).map((s,i)=>button(s,()=>{
      select(id,i);
      action(i);
      draw();
      rebase();
    })));
    select(id,0);
  }

  // One canvas for each independent source. The time is read once for both sides.
  function makePlayer(lib, host) {
    const holder=$(host), isOld=lib===Original;
    let battle, opening, inspection, sheet, last;
    function model(open=false) {
      const canvas=Object.assign(document.createElement('canvas'),{width:1024,height:576});
      return {canvas, scene:open?lib.createOpening(canvas):lib.createBattleStudy(canvas)};
    }
    function paint(preview) {
      let surface;
      if (key==='sheet') {
        surface = sheet ||= lib.ritualSheet();
      } else if (key==='hands') {
        opening ||= model(true);
        duration=opening.scene.duration;
        opening.scene.render(time,view);
        surface=opening.canvas;
      } else if (chapter.study) {
        inspection ||= model();
        if (key==='rack') inspection.scene.cutaway(view===1);
        else inspection.scene.silversmith();
        surface=inspection.canvas;
      } else {
        inspection=null;
        const name=key==='duel'?'ward':key;
        const framing=key==='flow'?['detail','lip'][view]:['table','detail'][view];
        // The frozen original can retain a column after a larger 3D pass.
        // Recreate the scene for a paused early shield frame to match its independent proof.
        const position = [name,time,framing,mode].join('/');
        if (isOld && name==='ward' && time>.02 && time<1.16 && !running && !preview && last!==position) battle=null;
        battle ||= model();
        duration=key==='duel'?0:battle.scene.lengths[name];
        if (last!==position || running || preview) battle.scene.render(name,time,framing,mode);
        last=running||preview?null:position;
        surface=battle.canvas;
      }
      if (holder.lastElementChild!==surface) {
        holder.querySelector('canvas')?.remove();
        holder.append(surface);
      }
      surface.setAttribute('aria-label',(isOld?'原稿':'第八稿')+' · '+chapter.title);
      return surface;
    }
    return {paint};
  }
  const before=makePlayer(Original,'left'),after=makePlayer(Vespers,'right');

  function draw(preview=false) {
    const current=chapter.study?'after':edition;
    $('left').hidden=current==='after';
    $('right').hidden=current==='before';
    $('canvases').classList.toggle('split',current==='both');
    $('canvases').classList.toggle('sheet',key==='sheet');
    let c;
    if (!$('left').hidden) c=before.paint(preview);
    if (!$('right').hidden) c=after.paint(preview);
    $('res').textContent=c.width+' × '+c.height;
    $('canvases').style.setProperty('--ratio',c.width/c.height);
    $('loading').hidden=true;
    if (!duration) return;
    $('time').max=duration;
    $('time').value=time;
    $('clock').textContent=time.toFixed(2)+' / '+duration.toFixed(2);
    $('time').setAttribute('aria-valuetext',time.toFixed(2)+' 秒');
    select('cues',chapter.points.findIndex(([t])=>Math.abs(t-time)<.5/fps));
  }
  function editionButtons() {
    for (const b of $('editions').children) {
      b.disabled=chapter.study && b.dataset.ed!=='after';
      pressed(b,b.dataset.ed===(chapter.study?'after':edition));
    }
    $('editions').title=chapter.study?'新增的候选装配研究，原稿无此视图':'切换同一时刻的两版';
  }
  function setEdition(to) {
    if (chapter.study) return;
    edition=to;
    editionButtons();
    draw();
    rebase();
  }
  function updateTransport() {
    $('play').querySelector('path').setAttribute('d',running?'M3 1h3v14H3zm7 0h3v14h-3z':'M3 1v14l11-7z');
    $('play').setAttribute('aria-label',running?'暂停':'播放');
    $('all').querySelector('span').textContent=looping?'停止连播':'连播五段';
  }
  function stop() {
    cancelAnimationFrame(raf);
    running=false;
    looping=false;
    updateTransport();
  }
  function seek(t,preview=false) {
    if (!duration) return;
    stop();
    time=Math.max(0,Math.min(t,duration));
    draw(preview);
  }
  function switchTo(id,chain=false) {
    stop();
    key=id; chapter=chapters[id];
    view=mode=duration=0;
    time=chain?0:chapter.start||0;
    for (const b of $('scenes').querySelectorAll('button')) pressed(b,b.dataset.scene===key);
    editionButtons();
    $('chapter').textContent=chapter.chapter;
    $('subject').textContent=chapter.title;
    $('note').textContent=chapter.note;
    $('still').hidden=!chapter.still;
    $('still').textContent=chapter.still||'';
    $('timeline').hidden=!!chapter.still;
    menu('views',chapter.views,n=>{view=n});
    menu('modes',chapter.modes,n=>{mode=n});
    if (chapter.points) {
      $('cues').replaceChildren(...chapter.points.map(([t,label])=>{
        const b=button(label,()=>seek(t)), s=document.createElement('span');
        s.textContent=t.toFixed(2);
        s.className='stamp';
        b.append(s);
        return b;
      }));
    } else {
      $('cues').replaceChildren(...(chapter.links||[]).map(([id,label])=>{
        const b=button(label,()=>switchTo(id));
        const s=document.createElement('span');
        s.className='stamp';
        s.textContent='→';
        b.append(s);
        return b;
      }));
    }
    draw();
    if (chain) play(true);
  }

  function rebase() {
    epoch=performance.now();
    start=time;
    prevFrame=-1;
  }
  function tick(now) {
    if (!running) return;
    const t=start+Math.max(0,now-epoch)*Number($('speed').value)/1000;
    if (t>=duration) {
      const next=sequence[sequence.indexOf(key)+1];
      if (looping && next) { switchTo(next,true); return }
      time=duration;
      stop();
      draw();
      return;
    }
    const frame=Math.floor(t*fps);
    if (frame!==prevFrame) {
      time=Math.max(start,frame/fps);
      prevFrame=frame;
      draw(true);
    }
    raf=requestAnimationFrame(tick);
  }
  function play(all=false) {
    if (!duration) return;
    if (time>=duration-.0001) time=0;
    running=true;
    looping=all;
    updateTransport();
    rebase();
    raf=requestAnimationFrame(tick);
  }
  function toggle() {
    if (running) { stop();draw();return }
    if (key==='duel') switchTo('hands',true);
    else play();
  }
  function step(delta) {
    if (!duration) return;
    const frame=time*fps;
    const n=delta>0?Math.floor(frame+.00001)+1:Math.ceil(frame-.00001)-1;
    seek(n/fps);
  }
  function theater(enable) {
    document.body.classList.toggle('theater',enable);
    $('exit').hidden=!enable;
    $('stage').focus({preventScroll:true});
    for (const e of document.querySelectorAll('header,aside,footer,.transport')) e.inert=enable;
  }
  for (const [id,info] of Object.entries(chapters)) {
    if (id==='rack') {
      const d=document.createElement('span');
      d.className='divider';
      $('scenes').append(d);
    }
    const b=button(info.tab,()=>switchTo(id));
    b.dataset.scene=id;
    $('scenes').append(b);
  }
  for (const b of $('editions').children) b.onclick=()=>setEdition(b.dataset.ed);
  $('mono').onclick=()=>pressed($('mono'),$('canvases').classList.toggle('gray'));
  $('thumb').onclick=()=>pressed($('thumb'),$('canvases').classList.toggle('small'));
  $('large').onclick=()=>{
    $('canvases').classList.remove('small');
    pressed($('thumb'),false);
    theater(true);
  };
  $('exit').onclick=()=>theater(false);
  $('stage').ondblclick=e=>{
    if (e.target.closest('button')) return;
    if (document.body.classList.contains('theater')) theater(false);
    else $('large').click();
  };
  $('all').onclick=()=>{
    if (looping) { stop();draw();return }
    switchTo('hands',true);
  };
  $('time').oninput=()=>seek(+$('time').value,true);
  $('time').onchange=()=>seek(+$('time').value);
  $('play').onclick=toggle;
  $('back').onclick=()=>step(-1);
  $('next').onclick=()=>step(1);
  $('speed').onchange=rebase;
  document.addEventListener('visibilitychange',()=>{if (document.hidden && running) stop()});
  // A pointer click leaves a focused tab. Space should still control playback.
  // Keep the native Space activation when the reader navigates with Tab.
  let navigating=false;
  document.addEventListener('pointerdown',()=>{navigating=false});
  document.addEventListener('keydown',e=>{
    if (e.altKey||e.metaKey||e.ctrlKey) return;
    if (e.key==='Tab') { navigating=true;return }
    if (e.key==='Escape') { theater(false);return }
    if (e.target.matches('select')) return;
    if (navigating && e.code==='Space' && e.target.matches('button')) return;
    const commands={
      Space:toggle, ArrowRight:()=>step(1), ArrowLeft:()=>step(-1),
      KeyG:()=>$('mono').click(),KeyA:()=>setEdition(edition==='before'?'after':'before'),
      KeyF:()=>document.body.classList.contains('theater')?theater(false):$('large').click()
    };
    if (commands[e.code]) {
      e.preventDefault();
      if (!e.repeat || e.code.startsWith('Arrow')) commands[e.code]();
    }
  });
  window.addEventListener('error',event=>{
    $('loading').hidden=false;
    $('loading').textContent='画面载入失败。'+event.message;
    stop();
  });
  const initial=location.hash.slice(1);
  switchTo(Object.hasOwn(chapters,initial)?initial:'duel');
})();
