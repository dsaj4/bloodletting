  function prep(){
    previewBoard();
    const stash=run.stash,count=stash.length,total=Math.max(1,Math.ceil(count/4));
    stockPage=Math.min(total-1,Math.max(0,stockPage));
    const slots=Array.from({length:4},(_,i)=>stash[stockPage*4+i]).map(p=>p?
      '<div class="slot filled '+(selected===p.uid?'selected':'')+'" data-item="'+p.uid+'" aria-label="'+cards[p.n].name+'">'+icon(p.n,64)+dots(p)+'</div>':
      '<div class="slot empty"></div>').join('');
    const p=run.item(selected);
    const button=run.over?'收回 '+run.over+' 件':'开　闸';
    const op=p&&!p.x?btn('recycle:'+p.uid,'熔解 +'+cards[p.n].price/2,'reclaim'):btn('undo','↶','backstep',!run.history.length);
    const first=run.path.length===1;
    const msg=first?'拖动器物，让骨锤接住心血':'相邻器物共边合炉';
    return '<div class="opponent">'+btn('intel',run.opponent.name,'plain')+'<small>'+run.opponent.tag+'</small></div>'+
      '<div id="hint"></div><div class="tray"><div class="clasp"><b>'+count+' / 4</b><span>♦ '+run.gold+'</span></div>'+
      '<div class="stash" id="stash">'+(total>1?btn('prev','‹','small',stockPage===0):'')+slots+(total>1?btn('next','›','small',stockPage>=total-1):'')+'</div>'+op+'</div>'+
      '<div class="release">'+btn('start',button,'sluice',!!run.over)+'</div>'+
      '<div class="guidance">'+msg+'<small>右键旋转　·　Z 撤回　·　拖至桌沿收起</small></div>';
  }
  function battlePage(){
    return '<div class="hour"><div id="time" class="num"></div><small id="heat"></small></div>'+
      '<div class="basin" id="readout"></div><div class="basin" id="answer"></div>'+
      '<div class="pulseCue"><b id="cue">接住心血</b><small>左键释放　·　按住右键查看</small></div>'
  }
