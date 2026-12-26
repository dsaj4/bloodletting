// Evidence only. Assemble the original browser canvases without adding any
// ornaments or retouching highlights. Every sample uses the same live clock.
name=>{
  const glass=name==='glass',n=glass?1:2;
  const panel=document.createElement('section');
  panel.id='print';
  const style=document.createElement('style');
  style.textContent=`
    #print{position:fixed;left:0;top:0;z-index:30;background:#0c080b;display:grid;align-items:center;
      grid-template-columns:repeat(${glass?2:3},${glass?550:464}px);color:#ead1ab;text-align:center}
    #print h2{font:700 28px/67px var(--serif);letter-spacing:4px;margin:0;background:#150e10}
    #print em{font:22px Georgia;color:#c09b75;letter-spacing:.05em}
    #print canvas{width:100%;image-rendering:pixelated;display:block}
    #print .up{background:radial-gradient(ellipse,#291217,#09070b 74%)}
    #print output{font:24px/60px Georgia;color:#d2ac82;letter-spacing:.02em}
    #print small{font-size:18px}
    #print div{position:relative;box-shadow:inset 0 0 0 1px #5b342d38}
    #print .band{font-size:20px;letter-spacing:.13em;height:51px}
    #print .band:before,#print .band:after{width:21%;margin:0 12px}
  `;
  document.head.append(style);
  const col=glass?[['血肉',4.35],['玻璃',4.35]]:[['平时',2.5],['蓄力',4.35],['重搏',4.7]];
  const samples=[];
  for(const [i,[label,time]] of col.entries()){
    const title=document.createElement('h2');
    title.innerHTML=glass?'双瓣裂心　·　'+label:label+'　<em>'+time.toFixed(2)+' s</em>';
    panel.append(title);
    Voyage.glass=glass&&i===1;
    angle=glass?.36:0;
    compare(time);
    const capture=src=>{
      const canvas=document.createElement('canvas');
      canvas.width=src.width;canvas.height=src.height;
      canvas.getContext('2d').drawImage(src,0,0);
      return canvas;
    };
    samples.push({piece:capture(tiles[n].upper.canvas),frame:capture(tiles[n].lower.canvas),label:tiles[n].label.cloneNode(true)})
  }
  if(glass){
    for(const {piece} of samples){piece.className='up';panel.append(piece)}
    const line=document.createElement('div');line.className='band';line.textContent='己方瓶口　·　4.35 s';
    panel.append(line)
  }
  for(const {frame} of samples)panel.append(frame);
  if(!glass)for(const {label} of samples)panel.append(label);
  document.body.append(panel)
}
