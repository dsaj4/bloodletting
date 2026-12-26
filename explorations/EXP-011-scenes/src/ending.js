/* Both paintings leave an area of deep shadow for the lettering and
   three small, portable objects. The ledger is optional. */
const EndPrint=(()=>{
  const {cut,stamp,rect,V,H,grad,path,trace,hatch,dice}=Chapel;
  const black='#07050b',rim='#c88340',edge='#ffe1a1';
  function type(win){
    const text=win?'潮落无声':'心跳止息';
    const high=win?'#fff3c4':'#e3f6e9',mid=win?'#efaf53':'#88afb5',low=win?'#923012':'#263747';
    const col=V(-49,54,high,high,mid);
    c.textBaseline='middle';c.textAlign='center';
    function glyph(ch,x,y,r){
      c.font='bold '+r+'px KaiTi,STKaiti,SimSun,serif';
      c.strokeStyle=black;c.lineWidth=6;c.strokeText(ch,x,y+4);
      c.fillStyle=low;c.fillText(ch,x,y+4);
      c.fillStyle=mid;c.fillText(ch,x,y+1.5);
      c.fillStyle=col;c.fillText(ch,x,y)
    }
    for(let j=0;j<4;j++)glyph(text[j],(j-1.5)*126,0,111);
    for(const f of [-1,1])at(0,0,()=>{
      shape([70,-102,116,-104,229,-102,117,-100],mid,null);
      shape([0,81,124,78,315,81,153,84],mid,null);
      stroke([136,81,169,88,214,88,230,81,264,81],low,2.4);
      stroke([16,79,32,70,46,80,68,80,91,75,105,82],rim,1.8);
      jewel(111,-102,6,low);jewel(213,-102,3,mid);jewel(222,81,6,low);
      for(let j=0;j<3;j++)rect(148+j*12,-95,3,2,rim)
    },f,1);
    jewel(0,81,14,win?'#b71e19':'#406271');jewel(0,81,8,win?'#f68328':'#a7182c');
    glyph(win?'胜':'败',-30,-101,41);glyph(win?'利':'北',30,-101,41);
    // Fine scratches only take pigment out of the lettering.
    c.globalCompositeOperation='source-atop';
    for(let i=0;i<1572;i++){
      const x=dice(-260,260),y=dice(-55,63);
      stroke([x,y,x+dice(0,4),y-dice(1,6)],i%4?'#290d1a40':'#faf9cf7a',1.4)
    }
    c.globalCompositeOperation='source-over'
  }
  function portal(active,win){
    const fire=active||win?'#ffaf40':'#93c0c0';
    const brass=H(-48,48,'#613224','#d68d44','#4a241b','#b67537','#ffda8c');
    shape([-51,39,-41,24,-40,-18,-47,-24,-40,-28,-35,-48,-29,-32,0,-67,29,-32,35,-48,40,-28,47,-24,40,-18,41,24,51,39],brass,black,5);
    path('M-27 32V-3Q-29 -26 0 -43Q29 -26 27 -3V32Z',V(-40,28,'#38101a','#a23921',fire),black,5);
    trace('M-29 28V-6Q-28 -27 0 -46Q29 -25 29 -6V29',edge,2);
    path('M-24 30V-4Q-25 -25 1 -35L-4 20Z','#2a1415',black,3);
    stroke([-16,18,-15,-15,-7,-23,-10,14],rim,3);
    for(let i=0;i<3;i++){
      const a=34+i*8;
      rect(-a,26+i*9,a*2,8,'#422224');rect(-a,26+i*9,a*2,2.8,edge)
    }
    jewel(0,-55,6,'#951727');
    flash(12,19,28,fire,active?.88:.39)
  }
  function token(active,win){
    for(let f of [-1,1])at(0,0,()=>{
      path('M8 19L36 1L47 72L30 57L17 75Z','#6d1021',black,4);
      stroke([22,56,30,45,42,58,39,31],'#bd4935',2.3)
    },f,1);
    const g=V(-62,51,'#f5b866','#78361d','#cd7430','#492217');
    oval(0,0,61,61,'#311516',black,8);
    oval(0,0,61,61,g,rim,2.5);
    for(let j=0;j<32;j++)at(0,0,()=>{
      stroke([0,-60,0,-51],j%2?'#48221b':edge,3.2)
    },1,1,j*PI/16);
    oval(0,0,49,49,V(-42,42,'#3a0915',active?'#d62920':'#8d1421','#420715'),black,6);
    oval(0,0,45,45,null,edge,2);
    const loop='M19 -20A28 28 0 1 0 24 14';
    trace(loop,'#53181b',14);trace(loop,edge,8);
    shape([7,-5,33,-12,29,-39],edge,null);
    jewel(0,2,8,win?'#e5762e':'#94bfc3');
    if(active)flash(0,3,122,'#ff4d16',.59)
  }
  function book(active){
    at(0,0,()=>{
      rect(-41,-44,88,101,black);
      rect(-36,-39,79,89,'#89583c');
      for(let i=0;i<4;i++)rect(-29,40+i*3,69,1.8,i%2?'#edbc75':'#382022');
      path('M9 31H25V67L17 57L9 66Z','#992024',black,3);
      path('M-42 -53H36V38H-42Z',H(-41,41,'#422221','#79402a','#321626','#49222a'),black,4.5);
      rect(-33,-51,4,87,rim);
      stroke([-23,-44,27,-44,27,29,-23,29,-23,-44],rim,2.8);
      for(let i=0;i<5;i++)rect(-45,-47+i*19,19,4,edge);
      for(const x of [-22,26])for(const y of [-42,28])jewel(x,y,5,rim);
      shape([2,-34,18,-9,2,19,-13,-9],'#17101a',rim,2);
      jewel(2,-8,9,active?'#f41719':'#9a1527');rect(30,-6,15,13,rim)
    },1,1,.14)
  }
  function draw(yes,x,y,focus){
    const id=yes?'ebb':'still';
    const plate=(key,fn)=>cut(id+key,()=>at(800,450,fn),8);
    at(x-800,y-450,()=>stamp(plate('type',()=>type(yes))));
    const keys=['toTitle','again','ledger'];
    for(let j=0;j<3;j++)at(x+212*(j-1),y+201,()=>{
      const active=keys[j]===focus;
      blot(0,14,131,106,.92);
      if(active)flash(0,0,131,yes?'#d88236':'#71c7e2',.43);
      at(0,active?-7:0,()=>[portal,token,book][j](active,yes),active?.96:.86)
    })
  }
  function journal(tall){
    const w=tall?388:475,h=tall?362:320;
    const sheet=cut(tall?'slip-long':'slip',()=>at(800,450,()=>{
      blot(0,0,w*1.64,h*1.55,.94);
      const cover='M-'+(w+16)+' -'+(h+10)+'Q-'+w+' -'+(h+25)+' 0 -'+(h+18)+'L'+(w+12)+' -'+(h+20)+'v'+(2*h+44)+'H-'+(w+13)+'Z';
      path(cover,'#441921','#140913',13);trace(cover,'#925834',3);
      for(let i=0;i<4;i++){
        rect(-w+4*i,-h+3*i,w*2-3*i,h*2+5,i%2?'#5b3827':'#c59856')
      }
      const paper=new Path2D();paper.moveTo(-w,-h);
      for(let i=0;i<=90;i++)paper.lineTo(-w+i*w/45,-h+dice(-2,3));
      for(let i=0;i<=66;i++)paper.lineTo(w-dice(0,i%20?4:16),-h+i*h/33);
      for(let i=0;i<=86;i++)paper.lineTo(w-i*w/43,h-dice(0,7));
      paper.lineTo(-w,-h);
      c.save();c.clip(paper);
      rect(-w,-h,w*2,h*2,H(-w,w,'#6a3d25','#d4ac73','#eed096','#e8c789','#87552d'));
      light(0,-38,637,'#fae5ad',.76,.66);
      rect(-w,-h,w*2,h*2,V(-h,h,'#9c4b2069','#fbe7ac0d','#c596411a','#7537197a'));
      fade(.14,()=>hatch(paper,2340,-w,-h,w*2,h*2,'#75412319',-.29));
      for(let j=0;j<207;j++){
        const a=dice(-w,w),y=dice(-h,h);
        light(a,y,dice(8,108),j%3?'#643618':'#fff1b7',dice(.03,.17),dice(.4,1.26))
      }
      for(let j=0;j<180;j++){
        const x=(j%2?-1:1)*(w-dice(9,81)),y=dice(-h,h);
        oval(x,y,dice(.2,3.9),dice(.3,4.8),'#5224104a')
      }
      c.restore();
      for(let f of [1,-1])for(let v of [-1,1])at((w-29)*f,(h-26)*v,()=>{
        stroke([-w+31,0,-31,0,-1,-30,0,-h+25],'#804123',2);
        stroke([-w+31,-5,-54,-5,-43,-14,-30,-14,-14,-30,-14,-45,-6,-54,-6,-h+25],'#9d6336',2.1);
        shape([0,0,-19,-2,0,-21],'#8c4327',null);
        stroke([-61,-9,-32,-8,-9,-31,-9,-60],'#762f23',3.5)
      },f,v);
      for(let j=-3;j<=3;j++){
        const y=j*(h-64)/3;
        oval(-w+17,y,9,11,black,'#7b4626',3);
        stroke([-w-21,y+4,-w-14,y-9,-w+9,y-8,-w+17,y],black,11);
        stroke([-w-21,y+4,-w-14,y-9,-w+9,y-8,-w+17,y],rim,6);
        rect(-w-11,y-12,18,3,edge)
      }
      at(w-98,-h-22,()=>{
        path('M-26 0H26V135L0 112L-26 135Z',H(-26,26,'#48111b','#a2191a','#75141b','#3b0b14'),'#451a13',3);
        stroke([-21,7,-21,123,0,104,21,123,21,7],'#ce6c36',2);
        oval(0,63,21,21,'#410c18','#dc8b3c',2.6);jewel(0,63,11,'#c53c1f')
      })
    }),10);
    at(tall?-387:0,tall?238:0,()=>stamp(sheet))
  }
  return {draw,journal}
})();
const Ending=(()=>{
  const by=id=>document.getElementById(id),root=by('ending'),canvas=by('finale'),words=by('epitaph'),page=by('chronicle');
  const paint=canvas.getContext('2d');
  const keys=['toTitle','again','ledger'];
  const span=3.18;
  let recent=[];
  let won=false,elapsed=0,focus='',narrow=false,x=0,y=0,leaving='',exitTime=0,url;
  const active=()=>!root.hidden;
  function bounds(){
    narrow=innerHeight>1.13*innerWidth;
    const w=narrow?826:1600,h=narrow?1376:900;
    x=narrow?413:won?382:1180;
    y=narrow?954:won?512:393;
    root.classList.toggle('tall',narrow);
    canvas.width=round(w*.6);canvas.height=round(h*.6);
    root.style.width=w+'px';root.style.height=h+'px';
    words.style.left=x+'px';words.style.top=y+'px';
    paintEnd();return [w,h]
  }
  function paintEnd(){
    if(!active())return;
    const prev=c;
    try{
      c=paint;c.save();c.setTransform(.6,0,0,.6,0,0);
      c.imageSmoothingEnabled=false;c.lineJoin='round';
      const t=quiet?span:elapsed;
      by('reprise').disabled=quiet;
      const opacity=ease((t-1.88)/1.04);
      at(narrow?(won?-689:-29):0,0,()=>(won?Ebb:Hush).paint(t));
      if(narrow){
        Chapel.rect(0,610,829,292,Chapel.V(610,900,'#06060d00','#06060d'));
        Chapel.rect(0,900,829,480,'#06060d')
      }
      if(focus==='reprise')flash(narrow?413:won?382:424,narrow?390:won?219:455,242,won?'#ff9429':'#b83734',.16);
      fade(opacity,()=>EndPrint.draw(won,x,y+13*(1-opacity),focus));
      words.style.opacity=page.hidden?opacity:0;
      words.inert=opacity<.7||!page.hidden||!!leaving;
      if(!page.hidden){
        Chapel.rect(0,0,1600,1380,'#05050ce5');
        EndPrint.journal(narrow)
      }
      root.style.opacity=1-ease(exitTime/.43)
    }finally{c.restore();c=prev}
  }
  // Stamp the route in the same order as the export. The ledger records
  // balances on arrival, never a guessed cost or an inferred transaction.
  function itinerary(data){
    const trail=by('trail'),readout=document.createElement('p');
    const marks=document.createElement('div'),buttons=[];
    const names={blade:'试刃',tide:'听潮',rest:'养血庭',temple:'器脏圣所',shop:'调流工坊'};
    const lines=data.path.map((id,i)=>{
      const type=specimen.nodes[id].type,visit=data.visits[i];
      const name=names[type]||specimen.threats[type].name;
      const el=document.createElement('button');
      el.type='button';el.dataset.stop=id;
      const icon=Marks.icon(type);
      icon.setAttribute('aria-hidden','true');
      el.append(icon,id);
      const detail=name+'　入场心血 '+Number(visit.hp.toFixed(2))+' L　凝血 '+visit.gold;
      el.setAttribute('aria-label',id+' '+detail);
      buttons.push(el);marks.append(el);
      return detail
    });
    let current=buttons.length-1;
    function show(n){
      readout.textContent=lines[n];
      buttons.forEach((el,i)=>{
        el.classList.toggle('reading',i===n);
        el.setAttribute('aria-pressed',String(i===current))
      });
      for(const row of by('battles').children)row.classList.toggle('reading',row.dataset.stop===data.path[n])
    }
    buttons.forEach((el,i)=>{
      el.onpointerenter=e=>{if(e.pointerType!=='touch')show(i)};
      el.onfocus=()=>show(i);
      el.onblur=()=>show(current);
      el.onclick=()=>{current=i;show(i)};
      el.onkeydown=e=>{
        if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
        e.preventDefault();
        buttons[(i+(e.key==='ArrowLeft'?-1:1)+buttons.length)%buttons.length].focus()
      }
    });
    marks.onpointerleave=()=>{
      const focused=buttons.indexOf(document.activeElement);
      show(focused>=0&&document.activeElement.matches(':focus-visible')?focused:current)
    };
    trail.replaceChildren(marks,readout);show(current)
  }
  function open(which,previous=[]){
    if(!LastVoyages[which])return;
    recent=previous.filter(p=>performance.now()-p.at<440);
    const sample=LastVoyages[which],data=JSON.parse(sample.json);
    won=data.battles.at(-1).win;
    const name=won?'胜利 · 潮落无声':'败北 · 心跳止息';
    root.classList.toggle('won',won);
    document.title=name+' · Bloodletting';by('lastName').textContent=name;
    root.hidden=false;stage.hidden=true;by('tools').hidden=true;by('place').textContent='';
    elapsed=quiet?span:0;focus=leaving='';exitTime=0;
    page.hidden=true;by('reprise').hidden=false;
    by('seed').textContent='第 '+data.path.length+' 层　◇　种子 '+data.seed;
    by('battles').replaceChildren(...data.battles.map((r,i)=>{
      const row=document.createElement('div');row.dataset.stop=r.node;
      for(const s of [r.node+'　'+sample.foes[i],r.t.toFixed(1)+' 秒',r.win?'余血 '+r.left.toFixed(1)+' L':r.reason]){
        const a=document.createElement('span');a.textContent=s;row.append(a)
      }
      return row
    }));
    itinerary(data);
    if(url)URL.revokeObjectURL(url);
    url=URL.createObjectURL(new Blob([sample.json],{type:'application/json'}));
    by('writeLog').href=url;by('writeLog').download=sample.name+'.json';
    fit();announce(name);
    // Allow for a slow first composite and automatic hover on the new page.
    // Only a pointer still on a just-used combat spot needs this guard.
    for(const point of recent)point.until=performance.now()+1200
  }
  function journal(on){
    recent=[];
    page.hidden=!on;focus='';by('reprise').hidden=on;
    paintEnd();by(on?'fold':'ledger').focus({preventScroll:true})
  }
  function leave(which){
    leaving=which;words.inert=true;by('reprise').hidden=true;
    if(!quiet)return;
    close()
  }
  function close(){
    root.hidden=true;
    URL.revokeObjectURL(url);url=null;
    if(leaving==='toTitle')Front.show(false);
    else{
      stage.hidden=false;by('tools').hidden=false;
      document.title='赤潮圣堂 · Bloodletting';
      fit();reset();
      if(!quiet){start('dawn',.51,{},()=>{});draw()}
    }
  }
  function tick(dt){
    if(leaving){
      exitTime+=dt;
      if(exitTime>=.43||quiet){close();return}
    }else if(quiet||!page.hidden)return;
    elapsed+=dt;paintEnd()
  }
  function skip(){
    elapsed=span;paintEnd()
  }
  function replay(){
    if(quiet||leaving)return;
    focus='';elapsed=0;paintEnd()
  }
  function key(e){
    if(e.repeat||leaving)return;
    const k=e.key.toLowerCase();
    if(!page.hidden){
      if(k==='escape'||k==='i')journal(false);
      return
    }
    if(k==='m'){
      quiet=!quiet;by('still').setAttribute('aria-pressed',quiet);skip()
    }else if(k==='g')by('gray').click();
    else if(k==='f')by('full').click();
    else if(!window.Voyage&&(k==='v'||k==='d'))open(k==='v'?'victory':'defeat');
    else if(k==='r')replay();
    else if(k==='escape')leave('toTitle');
    else if((k===' '||k==='enter')&&elapsed<span)skip();
    else if(k==='i'){skip();journal(true)}
    else if(k==='enter'&&!root.contains(document.activeElement))leave('again');
    else return;
    e.preventDefault()
  }
  for(const id of [...keys,'reprise']){
    const el=by(id);
    el.onpointerenter=e=>{if(e.pointerType!=='touch'){focus=id;paintEnd()}};
    el.onpointerleave=()=>{focus='';paintEnd()};
    el.onfocus=()=>{if(el.matches(':focus-visible')){focus=id;paintEnd()}};
    el.onblur=()=>{focus='';paintEnd()};
    el.onclick=e=>{
      if(leaving)return;
      if(elapsed<span){skip();return}
      // A burst of clicks at the very same spot can span the quiet cut.
      // Moving to an exit, keyboard input and opening the journal stay instant.
      if(e.detail&&['toTitle','again'].includes(id)){
        const hit=recent.find(p=>e.timeStamp<p.until&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<18);
        if(hit){hit.until=Math.max(hit.until,e.timeStamp+440);return}
      }
      if(id==='reprise')replay();else if(id==='ledger')journal(true);else leave(id)
    }
  }
  root.onclick=e=>{if(e.target===canvas&&elapsed<span)skip()};
  by('fold').onclick=()=>journal(false);
  return {open,tick,key,bounds,get active(){return active()}}
})();
