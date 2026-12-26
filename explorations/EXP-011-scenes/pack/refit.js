/* The same bench can be opened voluntarily, or required by a change of base.
   Only the destination, selection and open scene are suspended. */
const Refit=(()=>{
  const get=(s,id=s.picked)=>s.units.find(m=>m.id===id);
  const rot=p=>p&&(p.spout||p.wide);
  const fixed=s=>['blade','tide','loot','bonus'].includes(s.back?.screen);
  const {card,model}=Bloodlines;
  const bases=['core','shell'];
  const locks=['undo','redo','rotate','dock'];
  const {lever,glass,plaque,clasp}=Trunk;
  const hearth=[94,789],burn=[232,797],ready=[1374,824];
  // The inventory, transfer and hover ghosts all use a single model size.
  // The measuring rail under the hammer belongs to the bottle grid.
  function item(p,x,y,b,active=false,rail=false){
    Glass.piece(p,x,y,b.d,active,rail)
  }
  const {hearts,bottles}=templeSample;
  const readout=(s,id)=>{
    if(id==='core')return [hearts[s.heart].name,hearts[s.heart].desc+' 心血上限 '+s.maxL+' L。'];
    if(id==='shell')return [bottles[s.bottle].name,bottles[s.bottle].desc+' 每行 '+(bottles[s.bottle].w*2+s.extra)+' L。'];
    const p=get(s,id),v=card(s,p);
    const mods=s.live?(p.pierce?' 全炉穿盾。':'')+(p.spout&&!BL.cards[p.n].spout?' 加装斜嘴。':''):'';
    return [v.name+(v.bonus?' +'+v.bonus:''),v.desc.replace(/^(护盾|创击) \d+/,(_,k)=>k+' '+v.value)+mods]
  };
  function frame(s){
    const d=[114,100,84][s.bottle],x=Trunk.cx,y=[482,492,481][s.bottle],b=Glass.ground(s.bottle,d);
    const slots=Trunk.slots(s.stash.length);
    function cell(i,j){
      const [u,v]=b.local(i,j);return [x+u,y+v]
    }
    function where(m){
      const [w,h]=Rite.size(m);
      return m.x?cell(m.x+(w-1)/2,m.y+(h-1)/2):slots[m.slot].slice(0,2)
    }
    const lip=y-b.H/2-d*1.05,heartY=Math.max(lip-44,71);
    return {...b,d,x,y,cell,where,slots,lip,heartY}
  }
  function dest(s,m,x,y,b){
    const [dockX,dockY]=lever(3);
    const edge=b.slots[0][0]-b.slots[0][2]/2;
    if(abs(x-clasp[0])<=clasp[0]-edge+15&&y>=clasp[1]-46&&y<=clasp[1]+390){
      const slot=b.slots.findIndex(([u,v,w,h])=>abs(u-x)<=w/2&&abs(v-y)<=h/2);
      const occupied=s.units.some(p=>!p.x&&p.slot===slot);
      if(slot>=Math.max(4,s.stash.length))return {x:0,y:0,ok:false};
      return {x:0,y:0,slot:slot<0||m.x&&occupied?undefined:slot,ok:true}
    }
    if(Math.hypot(x-dockX,y-dockY)<58)return {x:0,y:0,ok:true};
    const [w,h]=Rite.size(m);
    const a=round((x-b.x)/b.d+(b.w-w)/2+1),k=round((b.y-y)/b.d+(b.h-h)/2+1);
    return {x:a,y:k,ok:Rite.fits({...m,x:a,y:k},s.units,b)}
  }
  function buttons(s){
    const b=frame(s),p=get(s),view=fixed(s),ok=fixed(s)||s.stash.length<=specimen.limit;
    let html=button('core',b.x,b.heartY,140,106,'',readout(s,'core').join('，'))+
      button('shell',b.x,b.y-b.H/2-31,244,60,'',readout(s,'shell').join('，'));
    for(const m of s.units){
      const [w,h]=Rite.size(m),d=m.x?b.d:b.slots[0][2]*.88;
      html+=button(m.id,...b.where(m),m.x?w*d:d,m.x?h*d:b.slots[0][3]*.88,'',readout(s,m.id).join('，')+(m.x?'已装备，第 '+m.x+' 列，第 '+m.y+' 行':'暂存仓'),view?'':'unit')
    }
    if(p&&!view){
      b.slots.forEach(([x,y,d,dy],i)=>{
        if(i<4&&!s.units.some(m=>!m.x&&m.slot===i))html+=button('pocket-'+i,x,y,d*.88,dy*.88,'','移至空袋位 '+(i+1))
      });
      for(let j=b.h;j>0;j--)for(let i=1;i<=b.w;i++){
        if(Rite.fits({...p,x:i,y:j},s.units,b)&&!(p.x===i&&p.y===j)&&!s.units.some(m=>m.x&&
          i>=m.x&&i<m.x+Rite.size(m)[0]&&j>=m.y&&j<m.y+Rite.size(m)[1]))
          html+=button('cell-'+i+'-'+j,...b.cell(i,j),b.d-1,b.d-1,'','移到第 '+i+' 列，第 '+j+' 行')
      }
    }
    html+=button('details',1300,669,513,209,'',s.details?'还原铭牌':'放大铭牌，I')+
      button('ready',...ready,167,130,'',!ok?'暂存仓超额，先收至四件':s.back?'收好背包，返回原处':'确认整备，回到地图','',!ok);
    html+=Handling.control();
    if(view)return html;
    const allow=[s.history.length,s.future.length,rot(p),p?.x];
    const labels=['撤回上次移动，U','重做移动，Y','旋转或调转导流，Q 或 R','移入暂存仓'];
    locks.forEach((k,i)=>{html+=button(k,...lever(i),105,104,'',labels[i],'',!allow[i])});
    if(p?.x)html+=button('store',...clasp,164,84,'','放回背包');
    if(p&&!p.x){
      html+=button('melt',...hearth,135,131,'',s.recycle?'取消熔解':'熔解所选器物，回收 '+p.refund+' 凝血');
      if(s.recycle)html+=button('burn',...burn,133,109,'','确认熔解，无法撤销')
    }
    return html
  }
  function open(s,kbd){
    if(s.screen==='arrange')return press(s,s.back?'ready':'details',kbd);
    if(s.screen==='map')Estuary.move(Estuary.scroll,true);
    Rite.setup(s);
    s.back={screen:s.screen,picked:s.picked};
    s.screen='arrange';s.picked=null;s.history=[];s.future=[];s.recycle=s.details=false;
    motion=null;$('place').textContent='';hover='';drag=null;
    if(!quiet)start('dawn',.24,{},draw);
    update(kbd?(s.stash[0]||s.units[0]?.id||'core'):'');
    announce(fixed(s)?'当前只可查看背包':'背包与瓶身，选取器物后点空格，可用 Q 旋转，I 细看，U 撤回，B 返回')
  }
  function close(s,kbd){
    if(!fixed(s)&&s.stash.length>specimen.limit){announce('暂存仓超过四件，先装入瓶身或熔解');return}
    start('leave',.29,{},()=>{
      s.details=s.recycle=false;s.future=[];motion=null;
      if(!s.back){if(Rite.ready(s))cross(kbd);return}
      if(s.live&&!fixed(s)&&!Voyage.apply(s)){announce('请检查器物的位置');return}
      const back=s.back;delete s.back;Object.assign(s,back);s.history=[];
      if(s.screen==='shop'){
        if(!Journey.smith(s)&&s.picked==='forge')s.picked=null;
        if(s.counter!=null){
          const id=s.counter==='forge'?specimen.upgrade.id:specimen.shop.shelf[s.counter].id;
          if(!s.units.some(m=>model(m)===id))delete s.counter
        }
        failed=false
      }
      if(s.screen==='rest'){
        if(!get(s,s.target))s.target=null;
        if(!s.units.length&&s.picked==='hone')s.picked=null
      }
      if(!quiet)start('dawn',.25,{},draw);
      update(kbd?'pack':'');announce('背包已合上')
    })
  }
  // Click-to-place, keyboard and drag call the same spatial projection.
  function projection(s,b,h,d){
    const moving=d?.refit&&d.moving&&!fixed(s);
    let p=moving?get(s,d.key):get(s),test=null;
    if(moving){
      if(d.turned&&rot(p))p={...p,r:Rite.rotation(p,d.turned)};
      test=dest(s,p,d.x,d.y,b)
    }else if(p&&!fixed(s)){
      const cell=h?.match(/^cell-(\d+)-(\d+)$/);
      if(cell)test={x:+cell[1],y:+cell[2],ok:true};
      if(h?.startsWith('pocket-'))test={x:0,y:0,slot:+h.slice(7),ok:true};
      if((h==='dock'||h==='store')&&p.x)test={x:0,y:0,ok:true};
      if(h==='rotate'&&rot(p)){
        p=s.live?BL.turn(p):{...p,r:1-p.r};
        test={x:p.x,y:p.y,ok:!p.x||Rite.fits(p,s.units,b)}
      }
    }
    const trial=test?.ok?{...p,x:test.x,y:test.y}:null;
    const units=trial?s.units.map(m=>m.id===p.id?trial:m):s.units;
    const id=p?.id||(bases.includes(s.picked)?s.picked:null)||
      (get(s,h)||bases.includes(h)?h:null)||s.stash[0]||s.units[0]?.id||'core';
    const focus=trial||p||get(s,id);
    return {test,moving,p,trial,id,focus,layout:Bloodlines.preview({...s,units})}
  }
  let motion=null;
  function move(s,p,x,y,turn=false,slot,grab){
    const from=grab||Handling.origin(p,frame(s),true);
    const ok=Rite.move(s,p.id,x,y,turn,slot);
    motion=Handling.transit(s,get(s,p.id),from,ok,!!grab,turn&&!grab,frame(s));
    if(!ok)announce('该位置不能放置，保留原位');
    return ok
  }
  function dropAt(s,d,x,y){
    const b=frame(s),{test,p}=projection(s,b,'',{...d,x,y});
    if(!p||!test||fixed(s))return;
    const start=Handling.pose(d,x,y);
    if(test.ok)move(s,get(s,d.key),test.x,test.y,d.turned||0,test.slot,start);
    else{
      announce('放置无效，已退回原位');
      motion=Handling.transit(s,get(s,d.key),start,false,true,false,b)
    }
    s.picked=p.id;s.recycle=false;hover='';update()
  }
  function turn(s,d,key){
    if(fixed(s))return;
    if(d?.moving&&d.refit){
      const m=get(s,d.key);
      if(rot(m)){
        d.turned=((d.turned||0)+1)%(m.wide&&m.spout?4:2);
        Handling.rotated(d)
      }
      draw();return
    }
    if(get(s,key))s.picked=key;
    press(s,'rotate',false)
  }
  function press(s,key,kbd){
    if(key==='pack-bell')return Handling.toggle();
    const p=get(s),target=get(s,key);
    if(key==='ready')return close(s,kbd);
    if(key==='details'){s.details=!s.details}
    else if(target||bases.includes(key)){
      s.picked=s.picked===key?null:key;
      s.recycle=false;
      if(target&&s.picked&&!fixed(s))Handling.select(target,frame(s));
      announce(s.picked?readout(s,key).join('，'):'已放回')
    }else if(key==='cancel'){s.recycle=false;s.picked=null;s.details=false}
    else if(!fixed(s)){
      if(key==='melt'&&p&&!p.x){
        s.recycle=!s.recycle;
        announce(s.recycle?'熔解后无法撤回，再按红勾印确认':'已取消')
      }else{
        if(key==='burn'&&s.recycle&&p&&!p.x){
          if(Rite.recycle(s)){
            if(!quiet)motion={kind:'ash',time};
            announce('熔解，回收 '+p.refund+' 凝血')
          }
        }
        if(key==='undo'||key==='redo')motion=null;
        if(key==='undo')Rite.undo(s);
        if(key==='redo')Rite.redo(s);
        if(key==='rotate'&&rot(p))move(s,p,p.x,p.y,true);
        if((key==='dock'||key==='store')&&p?.x)move(s,p,0,0);
        if(p&&key.startsWith('pocket-'))move(s,p,0,0,false,+key.slice(7));
        if(p&&key.startsWith('cell-')){
          const [,x,y]=key.split('-');move(s,p,+x,+y)
        }
        s.recycle=false
      }
    }
    hover='';update(kbd?(s.recycle?'burn':s.picked||'ready'):'')
  }
  function number(x,y,value,col=iv,size=28){
    c.save();c.font='bold '+size+'px Georgia, "Microsoft YaHei", serif';
    c.textAlign='center';c.textBaseline='middle';c.strokeStyle=ink;c.lineWidth=4;c.lineJoin='round';
    c.strokeText(value,x,y);c.fillStyle=col;c.fillText(value,x,y);c.restore()
  }
  function dashes(points,t,col,r=3){
    c.save();c.setLineDash([10,9]);c.lineDashOffset=-((t*34)%19);stroke(points,col,r);c.restore()
  }
  function drawGrid(s,t,h,b,z){
    const {d,W,H,x,y,cell}=b,{layout:l,focus:p,test,trial}=z;
    for(const f of [-1,1])chain(x+135*f,-26,x+31*f,b.heartY-18,15);
    light(x,b.heartY,162,'#cf182b',.48);
    Glass.draw(s.bottle,x,y,d,t);
    Temple.gemHeart(s.heart,x,b.heartY,128,t);
    if(h==='core'||s.picked==='core')pointer(x,b.heartY,115,95);
    if(h==='shell'||s.picked==='shell')pointer(x,y-H/2-31,214,51);
    if(p&&(s.picked||z.moving)&&!fixed(s))for(let i=1;i<=b.w;i++)for(let j=1;j<=b.h;j++){
      if(Rite.fits({...p,x:i,y:j},s.units,b)){
        const [u,v]=cell(i,j);oval(u,v,2.7,2.7,'#c09262')
      }
    }
    const primary=p&&l.byId[p.id];
    for(const g of l.groups){
      const lit=g===primary&&(s.picked||z.moving),joined=g.members.size>1;
      const tint=lit?'#ffda86':joined?'#e6a657':g.shield?'#83b3b2':'#aa5c45';
      for(const [i,j] of g.cells){
        const [u,v]=cell(i,j);
        c.fillStyle=lit?'#b1612c75':g.shield?'#17525691':'#8428325c';
        c.fillRect(u-d/2,v-d/2,d,d);
        for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
          const a=d*.5,k=l.grid[[i+dx,j+dy]]===g;
          at(u,v,()=>{
            if(k){
              stroke([a,-a+4,a,a-4],'#38242c',8);
              if(joined)stroke([a,-7,a,7],straw,3)
            }else{
              stroke([a-4,-a+1,a-4,a-1],ink,6);
              stroke([a-4,-a+2,a-4,a-2],tint,lit?3.5:2)
            }
          },1,1,Math.atan2(-dy,dx))
        }
      }
    }
    for(const line of l.visible){
      const {from,col,start,end,q}=line;
      const [tx,ty]=cell(col,end),[fx,fy]=cell(from,start+1);
      const u=from?fx:tx,v=from?fy:Math.max(b.lip-8,b.heartY+48);
      const a=Math.min(x+W/2+8,Math.max(x-W/2-8,tx)),w=Math.min(y+H/2,ty);
      const pts=[u,v,a,v+.23*d,a,w],k=2+1.5*q;
      stroke(pts,'#30051c',k+6);stroke(pts,'#a7132f',k+1);
      dashes(pts,t,trial?'#ffce77':'#ff7055',k*.69);
      const f=(t*.86+col*.11)%1;
      if(w-v>d*.5)oval(a,mix(v+.23*d,w,f),k*.68,k*1.16,'#ffd189');
      if(!end){flash(a,w-4,30,'#e62621',.62);oval(a,w-2,6,3,'#fb5c38')}
    }
    for(const r of l.relics){
      const [a,b0]=cell(r.p.x,r.p.y);
      for(const {x:i,y:j,target} of r.rays){
        const [u,v]=cell(Math.max(.5,Math.min(i,b.w+.5)),Math.max(.5,Math.min(j,b.h+.5)));
        dashes([a,b0,u,v],t*.56,target?'#f9d177':'#b3aaa480',2);
        if(target)flash(u,v,d*.67,'#f6b642',.54)
      }
    }
    if(test&&!test.ok&&test.x>=1&&test.y>=1&&test.x<=b.w&&test.y<=b.h){
      const [u,v]=cell(test.x,test.y);
      flash(u,v,d,'#ed142e',.9);
      for(let f of [-1,1])stroke([u-21,v-21*f,u+21,v+21*f],'#ff795c',5)
    }
  }
  function orient(p,x,y,d){
    if(p.spout)at(x,y,()=>{
      stroke([-.21*d,0,.2*d,0,.1*d,-.076*d,.2*d,0,.1*d,.076*d],ink,7);
      stroke([-.21*d,0,.2*d,0,.1*d,-.076*d,.2*d,0,.1*d,.076*d],iv,3)
    },(p.wide?p.r>=2:p.r)?-1:1,1)
  }
  function pieces(s,t,h,b,z){
    const {moving,trial,layout:l}=z;
    if(z.p&&z.test)Handling.footprint(z.p,b,z.test);
    if(z.test?.ok&&z.test.slot!=null){
      const [x,y,d,dy]=b.slots[z.test.slot];
      flash(x,y,d*.65,'#ee9a51',.61);pointer(x,y,d*.83,dy*.83)
    }
    for(const orig of s.units){
      let p=orig;
      const is=p.id===s.picked,hi=p.id===h||is;
      if(moving&&p.id===z.p.id){
        const src=Handling.origin(orig,b,is);
        fade(.24,()=>item(orig,src.x,src.y,b,false,true));
        continue
      }
      if(trial?.id===p.id){
        if(trial.x){
          p=trial;
          // Keep a faint impression on the lining until the drop commits.
          if(!orig.x){
            const [u,v,w,h]=b.slots[orig.slot];
            fade(.34,()=>item(orig,u,v-9,b));
            fade(.52,()=>pointer(u,v,w*.76,h*.76))
          }else if(trial.x!==orig.x||trial.y!==orig.y){
            fade(.23,()=>item(orig,...b.where(orig),b,false,true))
          }
        }
        else if(!trial.x&&!orig.x&&trial.r!==orig.r)p={...trial,slot:orig.slot}
      }
      const [w,v]=Rite.size(p);
      const [x,y]=b.where(p),d=b.slots[0][2],height=b.slots[0][3],k=d/195;
      if(Handling.moving(motion,p.id))continue;
      const preview=trial?.id===p.id,dim=preview&&!trial.x&&(moving||orig.x||z.test.slot!=null)||moving&&!trial&&z.p.id===p.id;
      if(preview&&trial.x)flash(x,y,b.d,'#ffbe58',.42);
      fade(dim?.23:1,()=>{
        if(p.x){
          Handling.settle(p,motion,x,y,()=>item(p,x,y,b,hi||preview,true));
          orient(p,x,y+b.d*.36,b.d);
          if(is||h===p.id||preview)pointer(x,y,b.d*w-6,b.d*v-6);
          if(card(s,p).relic)for(const r of l.relics.find(a=>a.p.id===p.id)?.targets||[]){
            for(const [i,j] of r.cells){const [a,v]=b.cell(i,j);sparkle(a+b.d*.32,v-b.d*.32,5)}
          }
        }else{
          const lift=(hi?9:3)*k+(hi?1.8*sin(t*2.4):0);
          oval(x,y+41*k,58*k,14*k,'#07050c');
          flash(x,y-8,d*.42,hi?'#ffa042':'#ae693c',hi?.47:.24);
          Handling.settle(p,motion,x,y,()=>item(p,x,y-lift-8*k,b,hi));
          if(hi)pointer(x,y,d*.86,height*.86);
          at(x-d*.295,y+height*.323,()=>{
            for(let i=0;i<w;i++)for(let j=0;j<v;j++){
              const a=(i-(w-1)/2)*16,b=(j-(v-1)/2)*14;
              shape([a-6,b-6,a+6,b-6,a+6,b+6,a-6,b+6],ink,ink,5);
              shape([a-5,b-5,a+5,b-5,a+5,b+5,a-5,b+5],dark,straw,2)
            }
          },Math.max(k,.75));
          orient(p,x+d*.27,y+height*.32,63);
          if(p.slot>=specimen.limit)number(x+d*.34,y-height*.34,'!','#ff704c',25)
        }
        if(card(s,p).bonus)jewel(x-(p.x?b.d*w*.34:59*k),y-(p.x?b.d*v*.34:56*k),6);
      })
    }
  }
  // Ease into a pocket on a short ballistic arc. Dragging starts at the
  // release point and never repeats the trip from the original pocket.
  function flight(s,t,b){
    Handling.animation(s,b,motion,item,drag)
  }
  function metric(k,x,y,n,col=straw,size=1){
    if(String(n).length>=3)x-=12;
    Sign.draw(k,x-(n===''?0:20)*size,y,.79*size,col);
    if(n!=='')number(x+(String(n).length>=3?35:18)*size,y+1,n,col,(String(n).length>=4?23:27)*size)
  }
  function lens(s,t,h,z){
    const {id,focus:p,layout}=z;
    const spin=.4*sin(t*.76);
    if(id==='core')Temple.gemHeart(s.heart,...glass,132,t,spin);
    else if(id==='shell')Glass.draw(s.bottle,glass[0],glass[1]+10,14.5,t);
    else at(glass[0],glass[1]-3+2*sin(t*1.61),()=>{
      const d=p.wide?141:154;
      flash(0,0,84,'#b05e31',.44);
      at(0,0,()=>vessel(model(p),0,0,d,spin,.27+.06*cos(.87*t)),p.spout&&(p.wide?p.r>=2:p.r)?-1:1,1,p.r%2&&p.wide?PI/2:0);
      orient(p,0,56,92)
    });
    // A selected piece has its own printed effect. Leave the icons visible.
    const reading=p&&!card(s,p).tide&&(s.picked===p.id||z.moving);
    const hi=h==='details'||s.details;
    at(reading?1526:glass[0],reading?591:glass[1]+84,()=>{
      oval(0,0,26,26,'#24131b',hi?iv:copper,3);
      oval(-3,-3,10,10,ink,hi?iv:straw,3);stroke([5,5,14,14],hi?iv:straw,4);
      if(!s.details)stroke([-8,-3,2,-3,-3,-3,-3,-8,-3,2],straw,2)
    });
    if(reading)number(1334,575,readout(s,id)[0],'#ffe2a1',26);
    at(plaque[0],plaque[1]-(reading?36:0),()=>{
      if(s.details&&!reading){
        const [name,desc]=readout(s,id);
        number(0,-46,name,'#ffe2a1',23);
        let lines=[''];
        for(const char of desc){
          const last=lines.at(-1);
          if([...last].reduce((v,k)=>v+(k.charCodeAt(0)>255?2:1),0)>=26)lines.push(char);
          else lines[lines.length-1]+=char
        }
        lines.forEach((line,i)=>number(0,-16+i*25,line,'#ebd3b3',19));return
      }
      silverLine(0,0,252,'#9a603e');
      if(id==='core'){
        metric('blood',-60,-29,s.heartL,'#ff8b78');number(53,-29,'/ '+s.maxL);
        metric('wave',-7,29,hearts[s.heart].q);return
      }
      if(id==='shell'){
        const {w,h}=bottles[s.bottle];number(0,-31,w+' × '+h);
        metric('capacity',-54,31,w*2+s.extra);number(50,31,'/ '+h*(w*2+s.extra));return
      }
      const v=card(s,p),g=layout.byId[p.id],rel=layout.relics.find(a=>a.p.id===p.id);
      if(v.relic){
        metric(v.n===15?'ward':'hit',-3,-29,v.n===17?'+3':'+2');metric('wave',-60,31,'');number(27,31,rel?.targets.size??'—');return
      }
      metric('capacity',-61,-30,v.cap,iv,1.04);
      if(v.flood)metric('wave',47,-30,v.flood,'#caadb9',1.04);
      else if(v.pump)metric('heal',47,-30,2,'#a3d7d3',1.04);
      else metric(v.shield?'ward':'hit',47,-30,v.value,v.shield?'#a3d7d3':'#ff976e',1.04);
      if(v.bonus)Sign.draw('up',116,-31,.61);
      if(g?.members.size>1){
        const stats=[['capacity',g.cap,iv],['hit',g.hit,'#ff9770'],['ward',g.shield,'#a3d7d3']].filter(a=>a[1]);
        for(let i=0;i<2;i++)oval(-131+12*i,31,10,7,null,straw,2.3);
        stats.forEach(([k,n,col],i)=>metric(k,20+(i-(stats.length-1)/2)*84,32,n,col,.9))
      }else{
        const options=v.quake?['wave',3]:v.vamp?['blood','50%']:v.spill?['wave','60%']:v.flow?['wave',v.flow>0?'+0.8':'−0.4']:v.pierce?['pierce','']:v.ward?['ward','+'+v.cap]:v.pump?['wave','−8']:v.surge?['wave','+40%']:v.drain?['wave','−'+v.drain]:null;
        if(options)metric(options[0],-9,30,options[1]);
        else if(g)metric('blood',-5,31,+g.feed.toFixed(2),g.feed?'#ff927c':'#b39580');
        else metric('pack',0,30,'')
      }
    })
  }
  function tools(s,t,h,z){
    Handling.mark(h);
    const p=get(s),ok=fixed(s)||s.stash.length<=specimen.limit;
    if(!fixed(s)){
      const enabled=[s.history.length,s.future.length,rot(p),p?.x];
      locks.forEach((key,i)=>{
        const [x,y]=lever(i),hot=h===key;
        Trunk.knob(x,y,enabled[i],hot);
        const col=hot?iv:straw;
        fade(enabled[i]?1:.39,()=>at(x,y,()=>{
          if(i<=1)stroke([-5,-22,-21,-7,-5,7,-21,-7,9,-7,18,0,18,11,10,18,-10,18],col,4.4);
          if(i===2){
            stroke([18,5,11,16,-5,20,-17,9,-18,-6,-8,-17,6,-18,19,-8,4,-7,19,-8,18,-22],z.test&&!z.test.ok&&hot?'#ff6f60':col,4);
            jewel(0,1,5)
          }
          if(i===3){Sign.draw('pack',0,6,1.02,col);stroke([0,-28,0,-10,-9,-19,0,-10,9,-19],col,3)}
        },i===1?-1:1,1))
      });
      const hot=p&&!p.x,lit=hot&&(h==='melt'||s.recycle)||!quiet&&motion?.kind==='ash'&&time-motion.time<.8;
      at(...hearth,()=>{
        oval(0,39,56,10,ink,'#774032',4);
        if(lit||hot){
          const color=lit?'#ff450e':'#da5322';
          flash(0,-23,122,color,lit?.79:.36);
          motes(t,0,0,66,107,24,'#ffab3d',.33,2);
          for(let j=-4;j<=4;j++)at(9*j,0,()=>{
            const f=sin(6*t+j*4);
            shape([-12,7,-9,-21,-3+f*7,-40+9*f,2,-26,12,-13,6,8],j%2?color:'#ffc24e',null)
          },1,(lit?1.67:1)*(1.22-abs(j)*.15))
        }
        shape([-58,-9,58,-9,42,21,21,30,34,39,-32,39,-22,28,-46,19],dark,ink,8);
        stroke([-56,-9,56,-9,44,17,18,28,-16,28,-44,16,-56,-9],hot?straw:'#774032',3);
        for(let k=-2;k<=2;k++)stroke([k*20,-6,k*13,22],hot?copper:'#573031',4);
        jewel(0,9,11,hot?'#df2623':dark);
        if(hot)metric('coin',0,65,'+'+p.refund,straw,.9);
        if(s.recycle){
          Glass.piece(p,0,-86+3*sin(t*2),p.wide?63:83,true);
          Sign.press(burn[0]-hearth[0],burn[1]-hearth[1],true,h==='burn',true)
        }
      });
      if(motion?.kind==='ash'&&!quiet){
        const k=clamp((time-motion.time)/.82);
        fade(1-k,()=>{
          flash(hearth[0],hearth[1]-33,128,'#ffc056',.68);
          for(let j=0;j<8;j++)Sign.draw('coin',hearth[0]+sin(j*2.8)*k*80,hearth[1]-29-k*(67+noise(j)*109),.4)
        })
      }
    }else{
      Sign.draw('lock',93,368,1.32);
      for(let f of [-1,1])at(93,368+139*f,()=>silverLine(0,0,147),1,1,PI/2)
    }
    if(!ok)number(1196,824,s.stash.length+' / 4','#ff8862',25);
    if(h==='ready'&&!ok)flash(1301,335,222,'#c81618',.31);
    if(h==='store'||z.test?.ok&&z.test.x===0)flash(...clasp,108,'#e67522',.68);
    at(...ready,()=>Sign.press(0,0,ok,h==='ready'),1.26)
  }
  function paint(s,t,h,a,d){
    const b=frame(s),z=projection(s,b,h,d);
    Trunk.paint(t,s.stash.length);
    drawGrid(s,t,h,b,z);pieces(s,t,h,b,z);
    lens(s,t,h,z);tools(s,t,h,z);flight(s,t,b);
    if(z.moving)Handling.held(z,d,b,item)
  }
  return {open,buttons,paint,dropAt,press,turn,frame,projection,fixed}
})();
