  // Preview owns two throwaway, isolated sides. The empty second bottle cannot
  // attack. No calls to Run.enter, Run.start, fire, arrange, commit or RNG.
  const Flow=Bench.flow=(()=>{
    const knob=[93,647],play=[287,843],rail={left:342,right:811,y:843};
    let take=null;
    function cast(hero){
      return BL.fight(hero,{...BL.initial(),items:[]})
    }
    function begin(s){
      const hero=structuredClone({...Voyage.run.hero,items:s.units});
      const scout=cast(hero);
      scout.advance(12);
      const marks=scout.events.filter(e=>e.type==='ready'&&e.side===0);
      take={hero,game:cast(hero),duration:scout.t,marks,playing:true,clock:performance.now(),offset:0};
      announce('血流预演，不扣心血。空格暂停或播放，拖动时间线，P 或 Esc 结束')
    }
    function stop(){
      if(!take)return;
      take=null;
      for(const el of ui.querySelectorAll('[data-key="flow-play"],#flow-time'))el.remove();
      const button=ui.querySelector('[data-key="flow"]');
      if(button)button.setAttribute('aria-label','预演血流，P');
      if(quiet&&state.screen==='arrange')draw()
    }
    function position(seconds){
      const x=Math.max(0,Math.min(seconds,take.duration));
      if(x<take.game.t-1e-8)take.game=cast(take.hero);
      // The last tick can end part-way through when the copied heart runs dry.
      take.game.advance(x>=take.duration?12:x);
      if(x>=take.duration)take.playing=false;
      const slider=$('flow-time');
      if(slider){
        slider.value=take.game.t;
        slider.setAttribute('aria-valuetext',take.game.t.toFixed(1)+' 秒')
      }
      const btn=ui.querySelector('[data-key="flow-play"]');
      if(btn){
        const message=take.playing?'暂停预演，空格':take.game.t>=take.duration?'重新预演，空格':'继续预演，空格';
        if(btn.getAttribute('aria-label')!==message)btn.setAttribute('aria-label',message)
      }
    }
    function tick(){
      if(take?.playing)position(take.offset+(performance.now()-take.clock)/1000)
    }
    function pause(){
      if(!take)return;
      if(take.playing){tick();take.playing=false}
      else{
        if(take.game.t>=take.duration-1e-8)position(0);
        take.offset=take.game.t;
        take.clock=performance.now();
        take.playing=true
      }
      position(take.game.t);draw()
    }
    function seek(seconds,snap=false){
      if(!take)return;
      if(snap){
        const tolerance=take.duration*6/(rail.right-rail.left);
        const mark=take.marks.find(e=>abs(e.t-seconds)<=tolerance);
        if(mark)seconds=Math.ceil(mark.t*BL.HZ-1e-8)/BL.HZ;
        if(seconds>=take.duration-tolerance)seconds=take.duration;
        else if(seconds<=tolerance)seconds=0
      }
      take.playing=false;position(seconds);draw()
    }
    function buttons(){
      const a=button('flow',...knob,105,101,'',take?'结束预演，P 或 Esc':'预演血流，不扣心血，P');
      if(!take)return a;
      const width=rail.right-rail.left;
      return a+button('flow-play',...play,86,70,'',take.playing?'暂停预演，空格':'播放预演，空格')+
        '<input id="flow-time" type="range" aria-label="预演时间，秒" min="0" max="'+take.duration+
        '" step="0.01" value="'+take.game.t+'" style="position:absolute;margin:0;cursor:ew-resize;opacity:0;touch-action:none;'+
        box((rail.left+rail.right)/2,rail.y,width+15,63)+'">'
    }
    function handle(s,key,kbd){
      if(key==='flow'&&Bench.near){
        if(drag||!Bench.study)return true;
        if(take){stop();announce('预演已停止，继续整理背包')}
        else begin(s);
        hover='';update(kbd?'flow':'');return true
      }
      if(key==='flow-play'){pause();return true}
      if(take&&key!=='details')stop();
      return false
    }
    function keyboard(e,k){
      if(drag)return false;
      if(k==='p'||take&&k==='escape'){
        e.preventDefault();choose('flow',true);return true
      }
      if(take&&e.code==='Space'){
        e.preventDefault();pause();return true
      }
      if(take&&['ArrowLeft','ArrowRight'].includes(e.key)){
        e.preventDefault();seek(take.game.t+(e.key==='ArrowLeft'?-1:1));return true
      }
      return false
    }
    function controls(h){
      const hot=h==='flow',col=hot?'#ffe1ad':take?'#f6aa89':'#d7b592';
      at(...knob,()=>{
        if(hot||take)flash(0,0,60,'#b32821',hot?.45:.32);
        const outline=[0,-33,9,-15,19,0,21,11,18,21,10,27,0,29,-11,26,-18,20,-21,11,-19,0,-9,-15,0,-33];
        shape(outline,take?'#8b1726':'#451421','#100711',8);
        shape(outline,null,col,2.5);
        stroke([-15,7,-12,0,-6,-9],'#ed7457',2.3);
        shape(take?[-7,2,7,2,7,16,-7,16]:[-5,-2,11,8,-5,18],'#ffebc9',null);
        if(hot||take)label(0,51,take?'停止':'预演 P',col,18)
      });
      if(!take)return;
      const {duration,game,marks,playing}=take,t=game.t;
      const {left,right,y}=rail,atTime=n=>left+(right-left)*n/duration;
      const x=atTime(t);
      light(592,y,488,'#050408',1,.115);
      const bg=c.createLinearGradient(221,y,968,y);
      for(const [u,v] of [[0,'#09060b00'],[.1,'#09060bed'],[.88,'#09060bed'],[1,'#09060b00']])bg.addColorStop(u,v);
      c.fillStyle=bg;c.fillRect(221,y-28,747,58);
      at(...play,()=>{
        const tone=h==='flow-play'?iv:bone;
        if(playing){
          for(const side of [-1,1])stroke([side*6,-11,side*6,11],tone,5.2)
        }else if(t>=duration-1e-8){
          c.beginPath();c.arc(0,0,13,-PI*.86,PI*.84);c.strokeStyle=tone;c.lineWidth=3;c.stroke();
          shape([-17,-5,-6,-4,-11,-15],tone,null)
        }else shape([-7,-13,14,0,-7,13],tone,null)
      });
      stroke([left,y,right,y],'#2c1721',9);
      stroke([left,y,right,y],'#a77961',2);
      stroke([left,y,x,y],'#c42f35',4);
      for(let j=0;j<duration;j++){
        const u=atTime(j);
        stroke([u,y+5,u,y+9],j<=t?'#d37d65':'#765248',1.6)
      }
      for(const m of marks)jewel(atTime(m.t),y,4,m.t<=t?'#ffbe83':'#af886a');
      if(document.activeElement===$('flow-time'))stroke([left,y+16,right,y+16],'#a48260',1.65);
      flash(x,y,29,'#d4271c',.56);jewel(x,y,7,'#ffdfaa');
      label(877,y+2,t.toFixed(1)+' s',bone,25)
    }
    return {buttons,handle,keyboard,seek,stop,tick,controls,
      get active(){return !!take},get running(){return !!take?.playing},
      get me(){return take?.game.me},get marks(){return take?.marks},get length(){return take?.duration}}
  })();
  function fillBars(b){
    const s=Flow.me;
    Voyage.packArt.liquid(c,s,b,Flow.marks,true);
    for(const g of s.groups){
      if(g.v<=0)continue;
      const full=BL.full(g),when=Flow.marks.find(m=>m.uid===g.id)?.t,age=s.t-when;
      const q=clamp(g.v/g.cap);
      // One bar per contiguous exposed lower edge. The cyan joint keeps its
      // meaning. The interactive gold edge belongs solely to real combat.
      const exposed=(i,j)=>s.byCell[[i,j]]===g&&s.byCell[[i,j-1]]!==g;
      for(const [i,j] of g.grid){
        if(!exposed(i,j)||exposed(i-1,j))continue;
        let k=i;while(exposed(k+1,j))k++;
        const [u,v]=b.cell(i,j),x=u-b.d*.38,y=v+b.d*.45,width=(k-i+.76)*b.d;
        stroke([x-2,y,x+width+2,y],ink,8);
        stroke([x,y,x+width,y],'#5f3435',4);
        stroke([x,y,x+width*q,y],g.sub?'#74c7bf':full?'#ff745e':'#dd3340',4);
        stroke([x,y-1,x+width*q,y-1],full?'#ffb398':'#ff7165',1.5);
        if(!full)oval(x+width*q,y,2.1,3.1,'#ffe0ae');
        if(full&&age>=0&&age<.52)flash(x+width*.5,y,width*.72,'#dc352b',.53*(1-age/.52),.26);
      }
    }
  }
