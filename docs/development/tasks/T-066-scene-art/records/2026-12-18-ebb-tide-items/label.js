// Bottle-side notes stay right of the artwork and above the confirmation mark.
// Fit measured phrases, keeping values and units together. Cache static lines
// so hovering over a full furnace does not rebuild text on every animation frame.
const ebbLines=new Map();
function ebbRows(v,phrases,size,width){
  const key=size+';'+width+';'+phrases.join('|');
  if(ebbLines.has(key))return ebbLines.get(key);
  c.save();
  c.font='600 '+size+'px Georgia, KaiTi, SimSun, serif';
  const words=v.terms.map(t=>t.key).sort((a,b)=>b.length-a.length);
  const token=new RegExp(words.join('|')+'|器物|[0-9]+(?:\\.[0-9]+)?(?:%| (?:点|口|次|秒|L(?:/s)?))?|.','gu');
  const rows=[];
  for(const phrase of phrases){
    let row=[],w=0;
    for(const s of phrase.match(token)){
      const n=c.measureText(s).width;
      if(w+n>width&&!/^[。，、！]/.test(s)){
        if(row.length)rows.push([row,w]);
        row=[];w=0
      }
      if(!w&&!s.trim())continue;
      row.push([s,n,words.includes(s)?mint:/^\d/.test(s)?'#ffda8b':bone]);w+=n
    }
    if(row.length)rows.push([row,w])
  }
  c.restore();
  if(ebbLines.size>384)ebbLines.clear();
  ebbLines.set(key,rows);
  return rows
}
function ebbLabel(s,p,x,y,name,text,z,list,local){
  const v=BL.cards[p.n],g=z.inspected,[w,h]=BL.dimensions(p);
  const dir=BL.direction(p),way=v.relic?'圣物':dir?(dir<0?'左斜':'右斜'):v.port;
  const active=!p.x?'暂存':!g?'':g.active?(g.brine?'开花':'生效'):g.brine?'含苞':g.wet?'淋水':'未生效';
  const state=v.relic?active+(g?' · '+BL.recipients(g).length+' 件':''):v.cap+' L';
  const bonus=p.hit||p.shield;
  const cx=1380,wide=310;
  const phrases=EbbWords.clauses(v,p);
  const tip=s.details?EbbWords.hint(v):'';
  const info=tip?ebbRows(v,[tip],19,wide):[];
  const stats=!s.details&&!v.relic&&z.stats&&!local&&list.length;
  const moving=!s.details&&!v.relic&&Flow.active&&g?.parts;
  let size=23,rows;
  while(size>=18){
    rows=ebbRows(v,phrases,size,wide);
    if(rows.length*(size+3)+info.length*22+(tip?13:0)+(stats||moving?36:0)<=162)break;
    size--;
  }
  label(cx,566,name+(bonus?'  +'+bonus:''),iv,26);
  label(cx,596,(s.details?v.id+'  ':'')+w+'×'+h+'  '+way+'  '+state,'#cdb38e',18);
  let yy=627;
  for(const [parts,len] of rows){
    let left=cx-len/2;
    for(const [str,n,col] of parts){label(left,yy,str,col,size,'left');left+=n}
    yy+=size+3
  }
  if(tip){
    silverLine(cx,yy-7,188,'#865d3b');
    yy+=12;
    for(const [parts] of info){
      label(cx,yy,parts.map(t=>t[0]).join(''),'#e2bf91',19);yy+=22
    }
  }else if(moving)label(cx,yy+11,(g.parts.length>1?'合并  ':'')+Number(g.v.toFixed(1))+' / '+g.cap+' L',mint,23);
  else if(stats)rowAt(list,cx,yy+11,Math.min(.93,284/list.reduce((w,v)=>w+wideOf(v),0)))
}
