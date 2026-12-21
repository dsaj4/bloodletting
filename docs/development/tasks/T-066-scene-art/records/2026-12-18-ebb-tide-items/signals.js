// All stamps live on the glass, never on a path segment. No particle sim
// is allowed to add a second apparent stream. No additional hit surface.
const animateTide=new URLSearchParams(parent.location.search).get('fx')!=='off';
// Keep recorded tokens unchanged. Map the same event in live and held readouts.
const tideNote=(t,used=false)=>t.replace(/^借火(\d+)$/,'传递 ×$1').replace(/^接舷$/,'挂钩').replace(/^摘花$/,used?'花已凋谢':'开花加成')
  .replace(/^断流$/,'活水已停').replace(/^剥壳$/,'破壳');
function tideInk(s){
  if(!run.game.me.ebb&&!run.game.foe.ebb)return '';
  const l=Art.layout(s),other=s.side?run.game.me:run.game.foe;
  const bell='<svg width="23" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M10 1h4v3q5 2 5 9l3 5H2l3-5q0-7 5-9ZM9 20h6l-2 3h-2Z"/></svg>';
  const ember='<svg width="18" height="23" viewBox="0 0 18 24"><path fill="#f49b4b" stroke="#210d0e" stroke-width="2" d="M8 1Q10 6 3 12Q-1 22 9 23Q19 22 14 9L12 12Z"/><path fill="#fff4ad" d="M8 11Q3 21 9 21Q14 21 8 11"/></svg>';
  let out='';
  if(s.bells){
    // The rack itself moves. A second string of bells would look countable.
    let row=bell.repeat(s.bells);
    if(animateTide&&!parent.Voyage.quiet){
      const recent=run.game.events.slice(-24).filter(e=>e.side!==s.side&&clock-e.t<=.8);
      const grant=recent.findLast(e=>e.type==='fire'&&BL.tideFacts(e)?.ringing);
      const toll=recent.findLast(e=>e.type==='bell');
      const add=grant?BL.tideFacts(grant).ringing:0;
      row=Array.from({length:s.bells},(_,i)=>{
        const age=grant?clock-grant.t:3;
        const newBell=i>=s.bells-add;
        const swing=toll?clock-toll.t:2;
        const lift=newBell?Math.max(0,1-Math.max(0,age-i*.041)/.28)**2:0;
        const angle=swing<.61?Math.sin(swing*23-i*.5)*31*(1-swing/.61):lift*21;
        const y=-lift*13;
        return '<span style="display:flex;transform-origin:50% 0;transform:translateY('+y+'px) rotate('+angle+'deg);color:'+(lift>.04?'#fffadc':'inherit')+'">'+bell+'</span>'
      }).join('')
    }
    out+=at(l.x+124,l.top-66,'toll shade',row)
  }
  for(const g of s.groups){
    const [i,j]=span(g,true),x=l.X(i),y=l.Y(j)-l.tileY*.5;
    if(g.hooks&&g.at>s.t)out+=at(x+l.tile*.52,y+13,'tideTag hook','钩 '+Math.min(g.hooks,g.cap));
    if(s.side||!full(g))continue;
    const e=effects(s,g,other);
    if(g.beak)out+=at(x+g.beak*22,y+13,'mouth',g.beak<0?'◀':'▶');
    let tag=e.excess>0?'漫顶 −'+fmt(e.excess*.5):e.notes.filter(n=>!n.startsWith('借火')&&!n.startsWith('择食')).slice(0,2).map(t=>tideNote(t)).join(' ');
    if(e.lights.length||tag)out+=at(x,y-18,'tideTag'+(e.excess?' hook':''),(e.lights.length?ember:'')+tag);
  }
  for(const r of s.relics){
    const v=cards[r.p.n];if(!v.tide)continue;
    const x=l.X(r.p.x),y=l.Y(r.p.y);
    if(v.tide===117)out+=at(x,y,'needle','<i style="transform:rotate('+(-80*r.needle)+'deg)"></i>');
    else if(r.active||r.brine)out+=at(x+l.tile*.33,y-l.tileY*.30,'sealLight',r.active?'✦':'◌')
  }
  const recent=run.game.events.slice(-28).filter(e=>e.side===s.side&&clock-e.t<1.35);
  const message=[];
  for(const event of recent){
    if(event.type==='wick')message.push('重置传递');
    if(event.type==='intercept')message.push('截水 '+fmt(event.litres)+' L');
    if(event.type==='fire'){
      if(event.picked)message.push('摘钟 '+event.picked+' 口');
      const hung=BL.tideFacts(event)?.ringing??event.bells;
      if(hung)message.push('悬钟 '+hung+' 口');
      if(event.theft)message.push('获得护盾 '+event.theft+' 点');
      if(event.own)message.push('己方流速 '+(event.own>0?'+':'')+fmt(event.own)+' L/s');
      if(event.drain)message.push('实抽 '+fmt(event.drain)+' L');
      for(const tag of event.notes||[])message.push(tideNote(tag,true));
    }
    if(event.type==='bell')message.push('钟声 '+event.hit+' 点'+(event.pierce?' 穿盾':'')+' · 剩 '+event.left+' 口');
  }
  if(!s.side&&message.length)out+=at(800,254,'tideReport shade',message.slice(-4).join('<br>'));
  const tolls=run.game.events.slice(-28).filter(e=>e.side!==s.side&&e.type==='bell'&&clock-e.t<.95);
  if(tolls.length){
    const loss=tolls.reduce((v,e)=>v+e.damage,0),stop=tolls.reduce((v,e)=>v+e.blocked,0);
    out+=at(s.side?1432:168,191,'toll shade',bell+(loss?'−'+fmt(loss):'')+(stop?' 盾'+fmt(stop):''))
  }
  return out
}
function tideInspect(s,g,p){
  const v=cards[p.n],id=v.id+'　'+v.name;
  let detail='';
  const flower=v.tide&&v.port==='开花';
  if(flower){
    detail=(g.active?'已开花':g.brine?'含苞':'未开花')+'　照射 '+BL.recipients(g).length+' 件';
  }else if(g.p){
    const state=v.tide===117?(g.needle>0?'指左':g.needle<0?'指右':'等速'):g.active?'生效':g.wet?'淋水':'未生效';
    detail=state+'　'+v.port+'　'+BL.recipients(g).length+' 件';
  }else{
    const e=effects(s,g,s.side?run.game.me:run.game.foe),a=[];
    const d=g.beak||g.dir;
    a.push((g.parts.length>1?g.parts.length+' 件合并  ':'')+fmt(g.v)+' / '+g.cap+' L '+(d?(d<0?'←':'→'):'↔'));
    if(e.wet)a.push('浸没');
    if(e.notes.length)a.push(...e.notes.map(t=>tideNote(t)));
    for(const [key,text] of [['hit','伤害'],['shield','护盾'],['heal','回心'],['drain','实抽'],['flood','强灌'],['quake','震荡'],['bells','悬钟'],['knocks','敲钟'],['theft','命中后获盾']])if(e[key])a.push(text+' '+fmt(e[key])+({hit:' 点',shield:' 点',theft:' 点',heal:' L',drain:' L',flood:' L',quake:' L',bells:' 口',knocks:' 次'}[key]||''));
    if(e.excess>0)a.push('漫顶 −'+fmt(e.excess*.5));
    detail='本次预估　'+a.join('　');
  }
  const words=parent.EbbWords;
  const note=v.tide?words.rich(v,words.clauses(v,p).join('')):v.desc;
  const cue=flower?words.primary(v).short:v.tide?words.hint(v):'';
  return '<div class="focusStrip ebbFocus"><b>'+id+'</b><span>'+detail+'</span><small>'+note+(cue?'<i>'+cue+'</i>':'')+'</small></div>'
}
