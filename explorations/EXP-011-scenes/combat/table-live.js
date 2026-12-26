// This file lives in the study's drawing scope. Simulation time is never
// advanced here; game.js owns the exact input timestamps and consequences.
let now=0,liveSides=[],liveAnim={fx:[]},startPose=null,arriving=false;
const root=document.getElementById('stage'),pass=document.getElementById('passage');
const lifeSheets=new Map();
function inkText(str,x,y,size,colour,align='center'){
  scope(()=>{
    g.textAlign=align;g.textBaseline='middle';
    g.font='bold '+size+'px Georgia, KaiTi, SimSun, serif';
    g.strokeStyle='#100811';g.lineWidth=1.9;g.strokeText(str,x,y);
    g.fillStyle=colour;g.fillText(str,x,y)
  })
}
function sigils(s,b){
  for(const e of liveAnim.fx){
    const a=now-e.start;
    if(e.type!=='fire'||e.side!==s.side||a<0||a>1.05)continue;
    const o=s.byId[e.uid];if(!o?.parts)continue;
    for(const [j,m] of o.parts.entries()){
      const u=a-.024*j;
      if(u<=0)continue;
      const {x,y}=placeOf(m,b);
      const i=m.n===12||e.flood&&!e.damage?2:BL.cards[m.n].shield||m.n===14?1:0;
      const r=Math.min(b.a,b.b)*(.53+.23*soft(u,0,.25)+.079*sin(u*8));
      glow(x,y,r*1.55,r*1.56,i===1?'#65e8e3':'#fa4a23',.49*(1-u));
      stampOnPlane(i,x,y,r,r,0,soft(u,0,.26),1-soft(u,.52,.99),hilite(u,.25,.16))
    }
  }
}
function paintRack(s,prep,carried=false){
  const b=rack(s),i=s.side,foe=i===1,t=bridge.quiet&&prep?0:now;
  at(b.x,72,(foe?-1:1)*b.stretch,1,()=>g.drawImage(bellJar(i),-TX,-TY,W/S,H/S));
  backGrid(b);
  if(!prep){reservoir(s,b,t,false);sigils(s,b)}
  if(!carried)channels(s,b,prep,t);
  if(prep&&!carried)traceRelics(s,b);
  for(const obj of s.groups)for(const m of obj.parts){
    const hot=liveAnim.ghost?.valid&&liveAnim.drag===m.uid&&!foe;
    drawPiece(s,m,obj,b,prep,hot)
  }
  for(const r of s.relics)drawPiece(s,r.p,r,b,prep,false);
  if(!prep)reservoir(s,b,t,true);
  if(!carried){
    for(const obj of s.groups)gauges(s,b,obj,prep,t);
    for(const e of liveAnim.fx){
      const dt=now-e.start;
      if(dt<0||dt>.56||e.side!==i||!['knock','quake','resist'].includes(e.type))continue;
      const x=e.x/pxScale,y=e.y/pxScale;
      faded(1-dt/.56,()=>at(x,y,1,1,()=>{
        const r=8+18*dt;
        line(e.type==='knock'?'#f88960':'#d39bea',1.08,'M-'+r+' -4L-5 -6 1 2 5 -2 '+r+' 4')
      }))
    }
  }
}
function bolts(s){
  const i=s.side,d=i?-1:1;
  for(const e of liveAnim.fx){
    const age=now-e.start;
    if(e.side!==i||e.type!=='fire'||age<.045||age>.81)continue;
    const h=liveSides[1-i];
    const j=rack(h);
    for(const mid of [false,true]){
      if(mid?!(e.flood||e.quake):!e.hit)continue;
      const u=clamp((age-.045)/.46),accent=mid?'#e1a4ff':'#ff936c';
      const startX=e.x/pxScale,startY=e.y/pxScale;
      const endX=j.x-32*d,endY=mid?j.base-j.h*h.pool/h.maxV-3:37;
      const point=v=>{
        const x=startX+(endX-startX)*v;
        const y=mid?startY+(endY-startY)*v+sin(PI*v)*(sin(28*v)*3.9+26):
          32*(1-v)*v+(1-v)**2*startY+endY*v*v;
        return [x,y]
      };
      faded(1-soft(age,.45,.69),()=>{
        for(let k=0;k<19;k++){
          const [x,y]=point(Math.max(0,u-k*.012));
          oval(mid?'#813c91':'#9f1a29',x,y,1.81-.074*k,1.81-.074*k);
          if(k<11)oval(accent,x,y,.71,.71)
        }
        const [x,y]=point(u);glow(x,y,16,16,mid?'#ad5ada':'#fa3424',.7);
        oval('#ffeac9',x,y,1.5,1.5)
      })
    }
  }
}
function core(s,t){
  const side=s.side?-1:1,x=s.side?right.x:left.x;
  const passed=liveAnim.fx.filter(e=>e.type==='fire'&&e.side!==s.side&&e.hit);
  const wound=passed.findLast(e=>e.damage>0);
  const damage=wound?now-wound.start:10;
  const absorbed=passed.findLast(e=>e.blocked>0);
  const shock=absorbed?now-absorbed.start:10;
  const k=bridge.quiet?0:Math.max(0,1-damage)*sin(23*damage)*1.17;
  const blink=(!bridge.quiet&&s.shield)?now*.3:0;
  const pierce=damage<1.21&&!bridge.quiet;
  const phase=1.007+damage*1.78;
  function surround(front){
    at(x,35.2,-side,1,()=>{
      if(pierce)flatThorn(phase,front);
      if(s.shield>0||shock<.44){
        const life=s.until-s.t;
        // Only a recorded block may bring in the test shard.
        const tau=shock<.44?2.42+shock:3.08+blink;
        faded(s.shield>0?clamp(.42+life*2):1-shock/.44,()=>at(0,0,-1,1,()=>hexes(tau,front)))
      }
    })
  }
  const barrier=liveAnim.fx.findLast(e=>e.type==='fire'&&e.side===s.side&&(e.shield||e.healed));
  const raised=barrier?now-barrier.start:10;
  if(raised<.82){
    at(x,35.2,side,1,()=>stampOnPlane(1,0,.5,33.4,33.4,0,soft(raised,0,.29),
      .8*(1-soft(raised,.24,.82)),hilite(raised,.29,.14)))
  }
  if(damage<.76)glow(x,33,59,48,'#ff2433',.47*hilite(damage,.31,.24));
  surround(false);
  // Cache actual 3D contractions by phase. Each phase is freshly lit and
  // projected by the myocardial mesh, including the metal rings and links.
  const beat=s.heart===1?1.23:s.heart===2?.78:1;
  const cycle=side>0?1.04:.89,step=Math.floor(((t*beat*cycle)%1)*22);
  const key=side+'/'+step;
  if(!lifeSheets.has(key)){
    const img=plate(176,148),old=g;
    g=img.getContext('2d');g.setTransform(2,0,0,2,88,0);
    state.spell=-1;reliquary.heart(0,side,step/22/cycle);
    g=old;lifeSheets.set(key,img)
  }
  g.drawImage(lifeSheets.get(key),x-44+k,0,88,74);
  surround(true);
  if(s.heart===1)for(const f of [-1,1])line('#d5a278',.83,'M'+x+' 56l'+(f*3.6)+' 4');
  if(s.heart===2)for(const f of [-1,1])line('#a88765',1.1,'M'+(x+f*21)+' 25l'+f+' 12 '+(-f*6)+' 8');
  for(const e of liveAnim.fx){
    const dt=now-e.start;
    if(dt<0||dt>1.24||e.type!=='fire')continue;
    const value=e.side===s.side?e.healed:-e.damage;
    if(!value)continue;
    faded(1-soft(dt,.68,1.19),()=>inkText((value>0?'+':'−')+Number(abs(value).toFixed(1)),x+side*46,36-15*dt,10.8,value<0?'#ff7153':'#94e4b5'))
  }
}
function info(s,prep){
  const d=s.side?-1:1,x=s.side?right.x:left.x;
  const b=rack(s),n=v=>Number(v.toFixed(1)).toString();
  const ratio=clamp(s.hp/s.max),m=x-d*67;
  at(m,35,d,1,()=>{
    rect('#0b070c',-32,-.8,64,3.6);
    rect('#513036',-31,0,62,1.9);
    rect(ratio<.23?'#fc563d':'#a82932',-31,0,62*ratio,1.9);
    rect('#ef7654',-31,0,62*ratio,.58);
    for(let f of [-1,1])at(f*32,.8,f,1,()=>fill('#bc8a59','M-1 0L2 -2 4 0 2 2Z'))
  });
  inkText(n(Math.max(0,s.hp))+' / '+s.max+' L',m,27,9.45,ratio<.23?'#ff8256':'#ecc497');
  inkText(n(s.flow.q)+' L/s',m,44.6,6.75,s.cut?'#ff7762':s.clot?'#addde6':'#c19775');
  if(s.shield)inkText('◇ '+n(s.shield),m,55,8.36,'#a2dfd4');
  if(!prep){
    const x0=b.x-d*85*b.stretch;
    for(let v=0;v<=s.h;v++){
      const y=b.base-b.b*v;
      rect('#050509',x0-4,y-1,8,2.35);
      rect(s.pool>=v*s.row?'#ff6646':'#b4a292',x0-2,y,4,.71)
    }
  }
}
function topLayer(prep){
  const {ghost}=liveAnim;
  if(prep&&ghost&&!ghost.valid){
    at(ghost.x/pxScale,ghost.y/pxScale,1,1,()=>{
      glow(0,0,21,21,'#be383a',.69);
      faded(.84,()=>ware(ghost.p,1,0,false,false));
      if(ghost.inside)line('#fa7953',1.4,'M-11 -11L11 11M-11 11L11 -11')
    })
  }
  if(!prep){
    for(const s of liveSides)bolts(s);
    if(!bridge.quiet)for(const e of liveAnim.fx){
      if(e.type!=='fire'||!liveSides[e.side].byId[e.uid]?.claw)continue;
      at(e.side?512:0,0,e.side?-1:1,1,()=>flatCreature(.94+3.04*(now-e.start)))
    }
  }
}
function begin(){
  setup(inkG);g.imageSmoothingEnabled=true;
  g.drawImage(setplate,0,0,WIDTH,HEIGHT)
}
function present(){
  impression();
  ctx.imageSmoothingEnabled=false;ctx.drawImage(study,0,0)
}
function duel(sides,prep,anim){
  liveSides=sides;liveAnim=anim;
  const t=bridge.quiet?0:now;
  begin();waitingHand(0);handOnTable(0);
  for(const s of sides)paintRack(s,prep);
  topLayer(prep);
  for(const s of sides){core(s,t);info(s,prep)}
  present()
}
function skip(){
  arriving=false;pass.hidden=true;
  root.classList.remove('placing');
  document.getElementById('page').inert=false;
  document.getElementById('tools').inert=false
}
function enter(sides){
  liveSides=sides;
  for(const s of sides){
    bellJar(s.side);
    for(const obj of s.groups)for(const m of obj.parts)vesselModel(m.n);
    for(const r of s.relics)vesselModel(r.p.n)
  }
  if(bridge.quiet)return skip();
  root.classList.add('placing');pass.hidden=false;arriving=true;
  document.getElementById('page').inert=true;
  document.getElementById('tools').inert=true
}
function intro(ms){
  if(!arriving)return false;
  if(startPose===null)startPose=ms;
  const t=(ms-startPose)/1000;
  if(t>=arrival.seconds){skip();return false}
  now=t;begin();
  arrival.bottle(left,t);arrival.bottle(right,t);
  arrival.install(left,t);arrival.install(right,t);
  for(const f of [-1,1])at(f<0?512:0,0,f,1,()=>rect(gradient(0,0,53,0,'#050309BE','#07040A3B','#07040900'),0,0,53,287));
  present();return true
}
pass.onclick=skip;
return {layout,icons,duel,enter,intro,skip,get arriving(){return arriving},
  render(t){now=t},ready:Promise.resolve()};
