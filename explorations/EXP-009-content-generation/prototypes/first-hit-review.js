'use strict';
(()=>{
  const $=id=>document.getElementById(id),S=HitStudy;
  // Seeing the solution makes future attempts reviews for this browser.
  try{localStorage.setItem('bloodletting.hits.v1.entered','yes')}catch{}
  function draw(){
    const row=Number(document.querySelector('[name=row]:checked').value);
    const type=document.querySelector('[name=compare]:checked').value;
    const rim=row*60,{i,ts}=HIT_EXAMPLES[row],real=type==='clock';
    const pair=real?[ts.find(k=>k>=rim-2),ts.find(k=>k>=rim)]:
      [type==='tick'?rim-1:Math.ceil(rim*64/67),rim];
    const record=pair.map((k,j)=>{
      const times=real?ts:Array.from({length:105},(_,m)=>k+24*m);
      const a=S.pilot(S.open(row),times,k);
      const f=S.open(row);f.advance(k/S.H);
      Art.render(2);Art.duel([f.me,f.foe],false,{fx:[],enemyName:'深渊巨潮兽'});
      if($('overlay').checked)S.drawLine(Art,f);
      const c=document.createElement('canvas');c.width=654;c.height=219;c.className='view';
      c.getContext('2d').drawImage($('scene'),102,563,c.width,c.height,0,0,c.width,c.height);
      c.setAttribute('aria-label','首击前底水 '+f.me.pool.toFixed(3)+' 升');
      return {a,c,k,time:f.t.toFixed(1),shown:f.me.pool.toFixed(1),px:(row-a.pool)*67/row};
    });
    $('pair').replaceChildren();
    for(const [j,{a,c,k,time,shown}] of record.entries()){
      const node=document.createElement('section');node.className='block';
      node.innerHTML=`<h3>${j?'稍后释放':'先释放'}</h3>
        <span class="r">显示　${time} 秒　·　底水 ${shown} L</span>
        <div class="details"><p>实际首击　${(k/S.H).toFixed(3)} 秒</p>
        <p>首击后底水　<b>${a.pool.toFixed(3)} / ${row} L</b></p>
        <p class="${a.paired?'good':'bad'}">${a.paired?'两炉同时抽水':'副锤还没开始抽水'}</p>
        <p>第 ${a.end.toFixed(3)} 秒${a.win?'获胜':'结束'}　·　${a.good?'避开双爪':'双爪出手'}</p></div>`;
      node.insertBefore(c,node.querySelector('.details'));$('pair').append(node);
    }
    const [a,b]=record;
    $('result').textContent=type==='tick'?'读数一样，浸没结果相反':type==='frame'?'碰到金框还差约 3 个画布像素':'编号 '+i+'　·　下一次机会也来得及';
    const msg=real?'沿用这局的操作表。第一次看到底水读数加上 12 L 够一行时，实际还差一点。跳过这次机会，下一次才够。':
      '设定从首击开始每隔 0.2 秒检查一次，后续机会也跟着平移。';
    const diff=(b.a.first-a.a.first)/S.H;
    $('reason').textContent=msg+' 第一锤晚了 '+diff.toFixed(3)+' 秒，战斗却早 '+(a.a.end-b.a.end).toFixed(3)+' 秒结束。'+
      (type==='tick'?' 两次水面相差约 '+(67/row/60).toFixed(3)+' 个原画布像素。这种差别很难靠肉眼辨认。':'');
  }
  Art.ready.then(()=>{draw();document.querySelectorAll('input').forEach(el=>el.onchange=draw)});
})();
