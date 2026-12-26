// Print-only contact sheet. Each inset uses the live display surface and
// matching interaction layer at the stated replay tick. No repainted props.
()=>{
  const board=document.createElement('section');
  board.id='detail';
  const style=document.createElement('style');
  style.textContent=`
   #detail{position:fixed;inset:0;z-index:5;background:#0b080c;width:1600px;height:854px;
     display:grid;grid-template-columns:repeat(4,400px);grid-template-rows:80px 193px 44px 196px 44px 232px 65px;
     font:700 25px/1 var(--serif);text-align:center;align-items:center}
   #detail h2{font:700 29px var(--serif);letter-spacing:4px;color:#ead1ac;margin:0}
   #detail h2 b{color:#bc905c;font:normal 27px Georgia;margin-right:14px}
   #detail .box{height:100%;width:400px;position:relative;overflow:hidden}
   #detail .box:after{content:"";position:absolute;inset:0;border-inline:1px solid #ad75522b;
     box-shadow:inset 0 0 25px 3px #050308ad}
   #detail .caption{display:flex;grid-column:1/5;align-items:center;justify-content:center;gap:16px;font-size:21px;color:#c5a888}
   #detail .caption:before,#detail .caption:after{content:"";width:410px;height:1px;background:linear-gradient(90deg,transparent,#845134a6)}
   #detail .caption:after{transform:rotate(180deg)}
   #detail .caption em{font:19px Georgia;color:#ac744f}
  `;
  board.append(style);
  for(const t of tiles)board.append(t.head.cloneNode(true));
  const row=(time,x,y,zoom,height,title)=>{
    controller.seek(time);
    for(const t of tiles){
      const box=document.createElement('div');box.className='box';
      const obj=pane('inside');
      obj.inner.style.transform='translate(200px,'+height/2+'px) scale('+zoom+') translate('+(-x)+'px,'+(-y)+'px)';
      obj.ctx.drawImage(t.view.ctx.canvas,0,0);
      obj.layer.innerHTML=t.view.layer.innerHTML;
      box.append(obj.inner);board.append(box)
    }
    const label=document.createElement('div');label.className='caption';
    label.innerHTML='<em>'+time.toFixed(2)+' s</em> '+title;
    board.append(label)
  };
  row(11.1,431,330,1.79,193,'碎铃蓄满');
  row(14.12,431,502,1.40,196,'血面穿过锤柄与盾片');
  row(14.12,603,665,2.02,232,'骨爪完全浸没');
  document.body.append(board)
}
