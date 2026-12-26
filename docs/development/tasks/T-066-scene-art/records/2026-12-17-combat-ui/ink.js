  const bone='#eed4ab',red='#ef6552',aqua='#9de2da',gold='#ffdb80';
  Object.assign(glyph,{
    shield:'<path fill-rule="evenodd" d="M2 5L12 1L22 5L21 15L18 19L12 23L6 19L3 15ZM5 7L6 14L8 17L12 20L16 17L18 14L19 7L12 4Z"/><path d="M12 6L7 8L8 14L12 18Z"/>',
    sand:'<path fill-rule="evenodd" d="M3 1H21V3H19V7L14 12L19 17V21H21V23H3V21H5V17L10 12L5 7V3H3ZM7 3V6L12 11L17 6V3ZM7 21V18L12 13L17 18V21L12 17Z"/>',
    blade:'<path d="M10 0H14V5L21 4V7L15 8V17L12 24L9 17V8L3 7V4L10 5Z"/>',
    break:'<path d="M10 1H14V5L21 4V7L15 8V10L9 13V8L3 7V4L10 5ZM9 17L15 14V18L12 24L9 19ZM1 18L22 8V10L1 20Z"/>',
    link:'<path d="M14 11L16 9L12 5L8 5L1 12V17L6 22H11L16 17L14 15L10 19H7L4 16V13L9 8H11ZM10 13L8 15L12 19H16L23 12V7L18 2H13L8 7L10 9L14 5H17L20 8V11L15 16H13Z"/>',
    left:'<path d="M16 2H19V13H8L12 17L10 19L2 11L10 3L12 5L8 10H16Z"/>',
    right:'<path d="M8 2H5V13H16L12 17L14 19L22 11L14 3L12 5L16 10H8Z"/>',
    split:'<path d="M11 1H13V10H19L16 7L18 5L24 12L18 19L16 17L19 13H5L8 17L6 19L0 12L6 5L8 7L5 10H11Z"/>',
    heal:'<path d="M9 2H15V9H22V15H15V22H9V15H2V9H9Z"/>',
    quake:'<path d="M0 12H5L10 1L14 16L17 8L19 12H24V15H18L17 14L13 24L9 9L7 15H0Z"/>',
    drain:'<path d="M1 4L7 1L13 5L19 2H23V5L19 5L13 8L7 4L1 7ZM10 10H14V16H20L12 24L4 16H10Z"/>'
  });
  const pic=(id,c=bone,size=24)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="'+c+'" shape-rendering="crispEdges">'+glyph[id]+'</svg>';
  const at=(x,y,cls,v,opacity=1)=>'<div class="at '+cls+'" style="left:'+x+'px;top:'+y+'px;opacity:'+opacity+'">'+v+'</div>';
  const pair=(id,c,v,title)=>'<span class="pair" title="'+title+'">'+pic(id,c,25)+v+'</span>';
  const minor=v=>'<small>/ '+fmt(v)+'</small>';
  const txt=s=>'<span class="txt">'+s+'</span>';
  const fade=(a,start,end)=>Math.max(0,Math.min(1,(end-a)/(end-start)));
  function readout(s,overview){
    const x=s.side?1340:260,hp=Math.max(0,s.hp),k=hp/s.max;
    const rate=s.cut?red:s.clot?aqua:'#c6a58d';
    const numbers='<div class="rowline">'+hp.toFixed(1)+(overview?minor(s.max):'')+'</div>';
    const line='<div class="hp '+(s.side?'rev':'')+'"><em style="width:'+100*Math.min(1,k)+'%"></em></div>';
    const flow='<span class="rate" style="color:'+rate+'">'+pic('blood',s.cut?red:s.clot?aqua:'#bc5a50',17)+fmt(s.flow.q)+'<small>/s</small></span>';
    const shield=s.shield?'<span class="rate cyan">'+pic('shield',aqua,20)+fmt(s.shield)+'</span>':'';
    return at(x,88,'heart'+(k<.23?' low':''),numbers+line)+at(x,133,'rates',flow+shield)
  }
  function water(s,overview){
    const l=Art.layout(s);
    const gap=s.side?1600-l.left-l.w:l.left;
    const margin=Math.max(78,Math.min(134,Math.round((gap-42)/2)));
    const x=s.side?1600-margin:margin;
    const y=l.bottom-Math.min(1,s.pool/s.maxV)*l.h;
    const danger=s.pool>=s.maxV-s.row;
    const icon=pic('wave',danger?red:'#c29376',23);
    const value=overview?s.pool.toFixed(1)+minor(s.maxV):fmt(s.pool);
    const pos=overview?(s.side?1521:79):x;
    const content=icon+value;
    let result=at(pos,y,'pool shade'+(danger?' low':''),content);
    const incoming=new Map();
    for(const e of fx){
      if(e.type!=='fire'||e.side===s.side||!e.flood)continue;
      incoming.set(e.start,(incoming.get(e.start)||0)+e.flood);
    }
    let line=0;
    for(const [time,value] of [...incoming].reverse()){
      const age=clock-time;
      if(age<.91)result+=at(pos,y-30-20*age-25*line++,'pool shade low','+'+fmt(value),fade(age,.52,.91));
    }
    return result
  }
  // 沿整体走一圈。相邻格子的共边直接消掉，内凹转角也只画一次。
  function outline(s,l,o){
    const edges=[];
    for(const [x,y] of o.grid){
      const a=x-1,b=s.h-y;
      if(s.byCell[[x,y+1]]!==o)edges.push([a,b,1,0]);
      if(s.byCell[[x+1,y]]!==o)edges.push([a+1,b,0,1]);
      if(s.byCell[[x,y-1]]!==o)edges.push([a+1,b+1,-1,0]);
      if(s.byCell[[x-1,y]]!==o)edges.push([a,b+1,0,-1])
    }
    const turns=[];
    while(edges.length){
      const loop=[edges.pop()];
      for(;;){
        const [x,y,u,v]=loop.at(-1);
        if(x+u===loop[0][0]&&y+v===loop[0][1])break;
        const j=edges.findIndex(e=>e[0]===x+u&&e[1]===y+v);
        if(j<0)throw Error('炉组外沿断开');
        loop.push(...edges.splice(j,1))
      }
      const points=[];
      loop.forEach(([x,y,dx,dy],i)=>{
        const [,,a,b]=loop.at(i-1);
        if(a===dx&&b===dy)return;
        const X=Math.round(l.left+x*l.tile)-(b+dy)*3;
        const Y=Math.round(l.top+y*l.tileY)+(a+dx)*3;
        points.push([X-a*7,Y-b*7],[X+dx*7,Y+dy*7])
      });
      turns.push('M'+points.join('L')+'Z')
    }
    return turns.join('')
  }
  // 一个相通的炉腔只有一条进度线，取连续的最低一段。空、满两端不画空轨。
  function span(o,top){
    const ys=o.grid.map(p=>p[1]),y=top?Math.max(...ys):Math.min(...ys);
    const xs=o.grid.filter(p=>p[1]===y).map(p=>p[0]).sort((a,b)=>a-b);
    let first=xs[0],best=first,count=1;
    for(let i=1;i<xs.length;i++){
      if(xs[i]!==xs[i-1]+1)first=xs[i];
      if(xs[i]-first+1>count){best=first;count=xs[i]-first+1}
    }
    return [best+(count-1)/2,y,count]
  }
  function indicators(s){
    const l=Art.layout(s),t=s.t;
    let marks='',type='';
    for(const o of s.groups){
      const ready=full(o)&&!s.side,warn=o.at>t;
      const focus=hover?.obj===o;
      const pulse=(1+Math.sin(t*(warn?13:6)))/2;
      if(focus||ready||warn||o.parts.length>1){
        const col=warn?'#ff6750':ready?gold:focus?'#e7d5ad':'#af8963';
        const d=outline(s,l,o);
        if(warn||ready)marks+='<path d="'+d+'" stroke="'+(warn?'#d82716':'#de8614')+'" stroke-width="6.5" opacity="'+(.10+.19*pulse)+'"/>';
        const width=ready||warn?2.35:focus?2:1.6;
        const opacity=focus?1:(ready||warn ? .82+.18*pulse : .62);
        marks+='<path d="'+d+'" stroke="'+col+'" stroke-width="'+width+'" opacity="'+opacity+'"/>';
      }
      if(ready||warn){
        const [u,v]=span(o,true),x=l.X(u),y=l.Y(v)-l.tileY/2+3;
        if(warn){
          const left=Math.max(.1,o.at-t);
          type+=at(x,y-22,'danger shade',pic('blade','#ff624c',27)+left.toFixed(1));
        }else{
          marks+='<path transform="translate('+x+' '+y+')" fill="'+gold+'" d="M-10 -11L0 -6L10 -11L0 1Z"/>';
        }
      }else if(o.v>0&&!full(o)){
        const [u,v,n]=span(o,false),w=Math.min(146,n*l.tile-21),x=l.X(u)-w/2,y=l.Y(v)+l.tileY/2-9;
        const tint=o.sub?'#78f6ef':s.side?'#d95d51':'#f6614e';
        marks+='<rect x="'+(x-1)+'" y="'+(y-2)+'" width="'+(w+2)+'" height="7" fill="#100910"/><rect x="'+x+'" y="'+y+'" width="'+w+'" height="3" fill="#54262b"/><rect x="'+x+'" y="'+y+'" width="'+(w*o.v/o.cap)+'" height="3.5" fill="'+tint+'"/>';
      }
    }
    for(const e of fx){
      if(e.side!==s.side||e.type!=='quake'||!e.cancel)continue;
      const d=t-e.start;if(d>.87)continue;
      const [u,v]=span(s.byId[e.uid],true);
      type+=at(l.X(u),l.Y(v)-l.tileY/2-17-8*d,'interrupt shade',pic('break','#edbcff',29)+'−'+fmt(e.lost)+pic('capacity','#d493be',20),fade(d,.52,.87));
    }
    return '<svg class="plates" width="1600" height="900" fill="none" stroke-linejoin="bevel">'+marks+'</svg>'+type
  }
  // 同时命中按同一帧及目标汇总。伤、回、盾互相独立，保留不同语义。
  function impacts(s){
    const x=s.side?1009:591,rows=new Map();
    for(const e of fx){
      if(e.type!=='fire'||clock-e.start>1.16)continue;
      const row=rows.get(e.start)||{hurt:0,heal:0,guard:0};
      if(e.side===s.side)row.heal+=e.healed;
      else {row.hurt+=e.damage;row.guard+=e.blocked}
      rows.set(e.start,row)
    }
    let str='',slot=0;
    for(const [time,r] of [...rows].reverse()){
      const d=clock-time,alpha=fade(d,.65,1.16);
      for(const [k,v] of Object.entries(r)){
        if(!v)continue;
        const value=k==='guard'?pic('shield',aqua,21)+fmt(v):(k==='hurt'?'−':'+')+fmt(v);
        str+=at(x,82-39*d+33*slot++,'damage '+k,value,alpha)
      }
    }
    return str
  }
  function inspect({s,obj:g,p}){
    const parts=['<span class="name">'+cards[p.n].name+'</span>'];
    if(g.p){
      const active=g.active?'已点亮':p.n===17?'等待涨潮':g.wet?'活水淋中 · 失效':'沾血 · 失效';
      const bonus=cards[p.n].desc.match(/(?:加|创击)\s+(\d+)/)?.[1];
      parts.push(txt(active),txt('照到 '+g.targets.size+' 炉 · '+BL.recipients(g).length+' 炉可受益'));
      if(bonus&&[15,16,17].includes(p.n)){
        parts.push('<span class="separator"></span>',txt(p.n===17?'浸没抽满':'仅增强已有'));
        if(p.n===15)parts.push(pair('shield',aqua,'+'+bonus,'护盾'),pair('heal','#a3e7b4','+'+bonus,'回心'));
        else parts.push(pair('hit',red,'+'+bonus,'创击'))
      }else parts.push(txt(cards[p.n].desc))
    }else{
      const e=effects(s,g,s.side?run.game.me:run.game.foe);
      if(g.parts.length>1)parts.push(pair('link','#ceb388',g.parts.length,'合炉件数'));
      parts.push(pair('capacity',full(g)?gold:g.sub?aqua:bone,fmt(g.v)+minor(g.cap)+pic(g.dir?(g.dir>0?'right':'left'):'split','#bda486',22),'蓄量与流向'));
      const stats=[['hit',g.pierce?'pierce':'hit',red,'创击'],['shield','shield',aqua,'护盾'],['heal','heal','#a3e7b4','回心'],['drain','drain',aqua,'抽水'],['flood','wave',red,'强灌'],['quake','quake','#e6b5ff','震荡'],['flow','blood',red,'流速']];
      parts.push('<span class="separator"></span>');
      for(const [key,id,c,label] of stats)if(e[key])parts.push(pair(id,c,(key==='flow'&&e[key]>0?'+':'')+fmt(e[key])+(key==='flow'?'<small>/s</small>':''),label));
      const mods=[['vamp','实伤回心',1],['ward','护膜',1.5],['spill','倒灌',1],['surge','潮涌',Infinity]];
      const notes=mods.filter(([key])=>g[key]).map(([key,label,max])=>label+' '+Math.round(Math.min(max,g[key])*100)+'%');
      if(wetCharge(g))notes.unshift('浸没');
      if(notes.length)parts.push(txt(notes.join('　')))
    }
    return '<div class="focusStrip'+(parts.length>=8?' tight':'')+'">'+parts.join('')+'</div>'
  }
  function drawInk(layer){
    const heat=BL.stepHeat(clock);
    const checking=right&&hover,overview=right&&!hover;
    let content=overview||clock>=35?at(800,77,'clock',pic('sand','#997d62',17)+clock.toFixed(1)):'';
    if(clock>=35)content+=at(800,111,'low',txt(heat?'血沸 '+heat+' 阶':'血沸将至'));
    for(const s of matrices()){
      content+=readout(s,overview)+indicators(s)+impacts(s)+water(s,overview);
    }
    if(checking)content+=inspect(hover);
    if(content!==layer.lastInk){layer.innerHTML=content;layer.lastInk=content}
  }
