  // Both alternatives draw the same casts and read the projected layout before a drop.
  // Never advance the real fight while looking at the bag.
  const bone='#e7d6b8',mint='#95cdc4',rusty='#f09674';
  let draftKey='',draft;
  function flowOf(s,z){
    const parts=s.units.map(p=>p.id===z.trial?.id?z.trial:p);
    const k=[s.heart,s.bottle,s.heartL,s.maxL,s.extra,...parts.map(p=>[p.uid,p.n,p.x,p.y,p.r,p.hit,p.shield,p.spout,p.pierce].join('/'))].join(':');
    if(k!==draftKey){
      const base={...Voyage.run.hero,items:parts};
      draft=BL.preview(base);draftKey=k
    }
    return draft
  }
  function label(x,y,n,col=bone,size=26,align='center'){
    c.save();c.font='600 '+size+'px Georgia, KaiTi, SimSun, serif';c.textAlign=align;c.textBaseline='middle';
    c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#08060c';c.strokeText(n,x,y);
    c.fillStyle=col;c.fillText(n,x,y);c.restore()
  }
  function printItem(p,x,y,d,active=false,large=false){
    const n=p.n,turned=!!(BL.cards[n].wide&&p.r%2);
    if(!Voyage.forms.has(n)){
      Glass.piece(p,x,y,d,active,false);return
    }
    const cell=large?78:54;
    const activeGroup=!large&&p.x&&Flow.me?.byId[p.uid];
    const fill=activeGroup?.parts?clamp(activeGroup.v/activeGroup.cap):0;
    const src=Voyage.forms.render(n,cell,.05,turned,.21,0).paint(fill,!!activeGroup?.sub);
    const w=d*src.width/cell*(active?1.035:1);
    const dir=BL.direction(p)||1;
    at(round(x),round(y),()=>{
      oval(0,d*.24,(turned?.33:p.wide?.79:.37)*d,d*.17,'#050409a0');
      if(active)flash(0,0,d*.74,'#da9752',.19);
      c.drawImage(src,-w/2,-w/2,w,w)
    },dir,1)
  }
  function living(s,t,x,y,mount){
    const stamp=Voyage.packArt.heart({heart:s.heart,side:0,hp:s.heartL,max:s.maxL,rehearsal:Flow.active},Flow.me?.t??t);
    // Only the archived fixed-sidebar comparison uses a second cast.
    const pixel=mount?.pixel??135/(stamp.height*.75);
    const w=stamp.width*pixel,h=stamp.height*pixel;
    if(mount)light(x,y,182,'#0b050c',.96,.89);
    light(x,y,mount?146:98,'#6e0215',mount ? .32 : .5);
    c.drawImage(stamp,x-w/2,mount?.start??y-h*.475,w,h)
  }
  function undertone(s,b,z,h){
    const f=z.model=Flow.me||flowOf(s,z),p=z.focus;
    const active=s.picked||z.moving||h===p?.id||h==='core'||h==='shell';
    const loaded=f.flow.paths.find(e=>!e.from&&e.to);
    z.inspected=active?f.byId[p?.uid]:f.byId[loaded?.to]||f.byId[p?.uid];
    z.subject=!active&&z.inspected?z.inspected.parts[0]:p;
    if(z.moving&&z.trial&&!z.trial.x)z.inspected=null;
    const g=z.inspected;
    z.stats=null;
    if(g?.parts&&!Flow.active){
      const primary=f.flow.paths.filter(e=>!e.from&&e.to===g.id).reduce((a,e)=>a+e.q,0);
      const through=f.flow.incoming[g.id]||0;
      const seconds=primary&&s.heart!==2&&abs(primary-through)<1e-6?+(g.cap/primary).toFixed(1):null;
      z.stats={cap:g.cap,primary,through,seconds,...BL.effects(f,g)}
    }
    Bench.reading=z.stats;
    c.fillStyle=Bench.near?'#08081039':'#0705101e';c.fillRect(0,0,1600,900);
    if(Bench.near){
      light(1414,668,361,'#08060a',.92,.55);
      light(1306,730,385,'#08060a',.91,.5);
      light(54,351,292,'#07050b',.76,1.62);
    }
  }
  // A pair of worn keeper straps holds the lower glass inside the large leather pack.
  // Their inner tips sit outside the playable cells, even on the widest bottle.
  const jarCasts=new Map();
  function wornGlass(art){
    const src=art.jar();
    if(jarCasts.has(src))return jarCasts.get(src);
    const film=document.createElement('canvas');
    film.width=src.width/2;film.height=src.height/2;
    const pen=film.getContext('2d');
    pen.drawImage(src,0,0,film.width,film.height);
    const plate=pen.getImageData(0,0,film.width,film.height),a=plate.data;
    for(let j=0;j<a.length;j+=4){
      const u=(j/4%film.width)/film.width,v=Math.floor(j/4/film.width)/film.height;
      const bounce=.76+.10*Math.cos(3*u-1.2)-.19*v;
      const f=noise(j)*.07+.95,edge=(Math.abs(u-.5)*2)**3;
      const hue=a[j]*bounce*f;
      a[j]=Math.max(4,round((hue*1.08+6+13*edge)/5)*5);
      a[j+1]=Math.max(4,round((hue+3+5*edge)/5)*5);
      a[j+2]=Math.max(5,round((hue*.99+8+4*edge)/5)*5)
    }
    pen.putImageData(plate,0,0);jarCasts.set(src,film);return film
  }
  function buckle(b){
    const tip=b.W/2+18,outer=371;
    for(const side of [-1,1])at(b.x,b.y,()=>{
      for(const index of [-1,1]){
        const start=index<0?-217:184,y0=index<0?-158:142;
        const pts=[outer,start,outer-33,start+(y0-start)*.21,tip+12,y0,tip,y0];
        stroke(pts,'#0a070bcb',59);stroke(pts,'#713f2f',47);stroke(pts,'#25131a',43);
        stroke(pts,'#542822',35);stroke(pts,'#341a1c',28);
        for(let offset of [-15,15]){
          c.save();c.setLineDash([5,6]);c.translate(0,offset);stroke(pts,'#a57355',1.8);c.restore()
        }
        oval(outer-11,start,6,6,'#160c0e','#965638',2);
        oval(outer-12,start-2,3,3,'#c79664');
        at(tip+12,y0,()=>{
          const tab=[-21,-21,-14,-26,12,-26,20,-19,20,19,12,26,-14,26,-21,21,-21,-21];
          stroke(tab,'#070609',8);stroke(tab,'#946445',4);
          stroke([-20,9,-20,-18,-14,-25,12,-25,16,-20],'#dfb084',2.2);
          stroke([18,0,-8,0,-18,-3],ink,8);
          stroke([18,0,-8,0,-18,-3],'#b78c64',4);
          oval(-8,-1,3,3,'#e8b686')
        },1,1,index*.17);
      }
    },side,1)
  }
  function inkGrid(s,t,h,b,z){
    const {x,y,W,H,w,d,cell}=b,art=Voyage.packArt;
    const {glassWidth:kx,unit:ky,lip}=b;
    const f=z.model;
    // The grid is an independent layer. Its cell centres are also used by all hit regions.
    light(x,y+30,454,'#010105',.91);
    c.drawImage(wornGlass(art),x-112*kx,lip-30*ky,224*kx,232*ky);
    if(Bench.near)buckle(b);
    const x0=x-W/2,y0=y-H/2;
    c.fillStyle='#09070fad';c.fillRect(x0-2,y0-2,W+4,H+4);
    for(let i=0;i<=w;i++){
      const u=x0+i*d;stroke([u,y0,u,y0+H],'#080812e6',4);
      stroke([u+1.7,y0,u+1.7,y0+H],i===0||i===w?'#a8997e60':'#8978804b',1.5)
    }
    for(let j=0;j<=b.h;j++){
      const v=y0+j*d;stroke([x0,v,x0+W,v],'#07050b',4);
      stroke([x0,v+1.6,x0+W,v+1.6],!j||j===b.h?'#98837583':'#806c7057',1.45);
      for(let i=0;i<=w;i++){
        c.fillStyle='#dfccad52';c.fillRect(x0+i*d-1,v-1,3.1,3.1)
      }
    }
    living(s,t,x,b.heartY,b);
    if(h==='core'||s.picked==='core')pointer(x,b.coreY,b.coreW,b.coreH);
    if(h==='shell'||s.picked==='shell')pointer(x,lip,214,54);
    if(!Flow.active&&z.p&&(s.picked||z.moving)&&!fixed(s))for(let i=1;i<=w;i++)for(let j=1;j<=b.h;j++)
      if(Rite.fits({...z.p,x:i,y:j},s.units,b))oval(...cell(i,j),2,2,'#c49e76');
    const links=z.links=[];
    for(const g of f.groups){
      const active=g===z.inspected,joined=g.parts.length>1;
      const shade=joined?active?'#a3ddd0':'#679c99':active?'#e1c59f':'#91796597';
      const owner={};
      for(const piece of g.parts)for(const ij of BL.cells(piece))owner[ij]=piece.uid;
      for(const [i,j] of g.grid){
        const [u,v]=cell(i,j);
        c.fillStyle=joined?(active?'#3060644d':'#273a4531'):active?'#9258322d':'#3d1d2023';
        c.fillRect(u-d/2,v-d/2,d,d);
        for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
          const neighbour=owner[[i+dx,j+dy]];
          if(neighbour){
            if(neighbour!==owner[[i,j]]&&(dx===1||dy===1))links.push([u+dx*d/2,v-dy*d/2,dy,active]);
            continue
          }
          const a=d/2,top=owner[[i-dy,j+dx]],below=owner[[i+dy,j-dx]];
          const edge=[a-4,-a+(top?0:4),a-4,a-(below?0:4)];
          at(u,v,()=>{stroke(edge,'#050409',5.5);stroke(edge,shade,active?2.6:1.8)},1,1,Math.atan2(-dy,dx))
        }
      }
    }
    // Empty bottles show the true first catch. Every downstream segment is conditional.
    if(Flow.active)art.liquid(c,f,b,Flow.marks,false);
    const L=Flow.active?[]:f.flow.visible;
    for(const seg of L){
      const first=!seg.from,weak=Bench.near&&!first;
      const [tu,tv]=cell(seg.col,seg.end),[fu,fv]=cell(seg.from,seg.start+1);
      const ex=Math.max(x0+2,Math.min(x0+W-2,tu)),ey=seg.end?tv-d*.4:y0+H-6;
      const sx=first?x+(s.heart===1?Math.sign(tu-x)*b.fork:0):fu,sy=first?b.inlet:fv+9;
      const path=first?[sx,sy,sx,lip-4,tu,Math.min(lip+31,y0-4),ex,ey]:[sx,sy,ex,sy+d*.23,ex,ey];
      const tone=first?(Bench.near?'#f4d0ae':'#edaa89'):weak?'#b28178d0':'#d98271';
      c.save();c.lineJoin='round';
      c.setLineDash(first?[11,8]:weak?[4,9]:[7,7]);
      c.lineDashOffset=quiet?0:-(t*(first?24:12))%(first?19:weak?13:14);
      stroke(path,'#0b0711',first?6:4.3);stroke(path,tone,first?3.3:weak?2.15:2.7);c.restore();
      if(first&&seg.end){
        const cy=tv-d*.49;
        flash(tu,cy,31,'#c6341e',.38);
        shape([tu-6,cy-6,tu,cy-2,tu+6,cy-6,tu,cy+4],'#ffd89f','#201018',2)
      }
      if(!seg.end)stroke([ex-5,ey-7,ex,ey-2,ex+5,ey-7],tone,2);
    }
    for(const r of z.layout.relics){
      if(Flow.active&&!f.byId[r.p.uid]?.active)continue;
      const [u,v]=cell(r.p.x,r.p.y);
      for(const {x:i,y:j,target} of r.rays){
        const pt=cell(Math.max(.5,Math.min(i,b.w+.5)),Math.max(.5,Math.min(j,b.h+.5)));
        dashes([u,v,...pt],t*.45,target?'#e1bd75':'#9c93835c',2)
      }
    }
    const test=z.test;
    if(test&&!test.ok&&test.x>=1&&test.y>=1&&test.x<=w&&test.y<=b.h){
      const [u,v]=cell(test.x,test.y);
      flash(u,v,d,'#ed142e',.67);
      for(let k of [-1,1])stroke([u-20,v-20*k,u+20,v+20*k],'#f87d6a',5)
    }
  }
  function claspMark(x,y,vertical,active){
    at(x,y,()=>{
      const col=active?'#b7e4d6':'#75a09f';
      for(let q of [-1,1])at(0,0,()=>{
        stroke([2,-4,8,-4,12,0,8,4,2,4],ink,6.3);
        stroke([2,-4,8,-4,12,0,8,4,2,4],col,2.4)
      },q,1);
      stroke([-5,0,5,0],col,2.4)
    },1,1,vertical?PI/2:0)
  }
  function facts(z){
    const a=z.stats;if(!a)return [];
    const list=[];
    if(a.seconds)list.push(['time','≈'+a.seconds+'s',bone]);
    else if(a.primary)list.push(['blood',+a.primary.toFixed(1)+'/s',bone]);
    else list.push(['branch',a.through?'下游':'断流','#c19e86']);
    if(a.hit)list.push(['hit',a.hit,rusty]);
    if(a.shield)list.push(['ward',a.shield,mint]);
    if(a.flood)list.push(['wave',a.flood,'#b7aed6']);
    if(a.heal)list.push(['heal',a.heal,'#b1c48c']);
    return list
  }
  const wideOf=([key,n])=>key==='branch'?100:Math.max(76,50+String(n).length*14);
  function rowAt(list,x,y,k=1){
    let pos=-list.reduce((a,v)=>a+wideOf(v),0)/2;
    at(x,y,()=>{
      for(const [key,n,col] of list){
        const width=wideOf([key,n]);
        if(key==='time'){
          stroke([pos+8,-10,pos+24,-10,pos+8,10,pos+24,10,pos+8,-10],col,2.2);
          stroke([pos+5,-12,pos+27,-12],col,2.1);stroke([pos+5,12,pos+27,12],col,2.1);
        }else if(key!=='branch')Sign.draw(key,pos+18,0,.72,col);
        label(pos+(key==='branch'?width/2:width/2+14),2,n,col,key==='branch'?21:26);
        pos+=width
      }
    },k)
  }
  function nearby(b,z,list){
    const g=z.inspected;
    if(!list.length||!g?.parts||!z.stats.primary||g.bottom<1)return false;
    const line=[['capacity',g.cap+'L',bone],...list];
    const width=line.reduce((w,v)=>w+wideOf(v),0);
    const center=b.cell((g.left+g.right)/2,1)[0],y=b.cell(1,g.bottom+1)[1]+b.d*.5+33;
    let min=b.x-b.W/2+3,max=b.x+b.W/2-3;
    for(let i=1;i<=b.w;i++){
      const u=b.cell(i,1)[0],object=z.model.byCell[[i,g.bottom]];
      const path=z.model.flow.visible.some(seg=>seg.col===i&&seg.start>=g.bottom&&seg.end<=g.bottom);
      if(!object&&!path)continue;
      const gap=object?b.d*.5+6:11;
      if(u<center)min=Math.max(u+gap,min);
      else max=Math.min(u-gap,max)
    }
    const scale=Math.min(.89,(max-min-6)/width);
    if(scale<.73)return false;
    const half=width*scale*.5+3;
    const x=Math.max(min+half,Math.min(max-half,center));
    if(abs(x-center)>b.d*.58)return false;
    light(x,y,half+48,'#07060a',.98,.29);
    rowAt(line,x,y,scale);return true
  }
  function examine(s,t,h,b,z){
    if(Flow.active)fillBars(b);
    for(const args of z.links)claspMark(...args);
    const f=z.model,p=z.subject,id=p?.id||z.id;
    for(const r of f.relics)if(r.wet&&r.p.n!==17){
      const [x,y]=b.cell(r.p.x,r.p.y);
      stroke([x-25,y+25,x+25,y-25],'#25070a',6);stroke([x-25,y+25,x+25,y-25],'#fb6b5a',3)
    }
    if(z.moving&&z.test&&!z.test.ok)z.stats=null;
    const list=facts(z);
    const near=Bench.near,local=near&&nearby(b,z,list);
    Bench.local=local;
    const [name,text]=readout(s,id);
    const reading=!!(p&&!BL.cards[p.n].tide&&(s.picked===id||z.moving));
    const [gx,gy]=near?[1145,reading?618:661]:glass;
    const singleHeart=near&&id==='core';
    if(id==='core'){
      if(!singleHeart)living(s,t,gx,gy)
    }
    else if(id==='shell')Glass.draw(s.bottle,gx,gy+10,14,t);
    else{
      light(gx,gy,122,'#925235',near?.37:.15);
      printItem(p,gx,gy,p.wide?(near?92:78):123,true,true)
    }
    const [x,y]=near?[singleHeart?1301:1380,reading?614:659]:plaque;
    const hi=h==='details'||s.details;
    at(reading?1547:singleHeart?x:gx,reading?583:gy+87,()=>{
      oval(-2,-3,10,10,ink,hi?iv:'#c19365',2.6);stroke([6,5,15,14],hi?iv:'#c19365',3.2);
      if(!s.details)stroke([-8,-3,4,-3,-2,-3,-2,-9,-2,3],bone,1.7)
    });
    if(reading){
      label(x,y-43,name,bone,27);
      silverLine(x,y-15,225,'#99674c')
    }
    if(!reading){
    if(s.details){
      label(x,y-52,name,iv,23);
      const lines=[];let line='';
      for(const a of text){
        if(Array.from(line).reduce((v,c)=>v+(c.charCodeAt(0)>255?2:1),0)>=26){lines.push(line);line=''}
        line+=a
      }
      lines.push(line);lines.forEach((a,i)=>label(x,y-21+23*i,a,bone,19));return
    }
    if(near){
      label(x,y-49,name,bone,29);
      silverLine(x,y-17,230,'#99674c')
    }
    }
    const yy=near?y+(reading?9:14):y-29;
    if(id==='core'){
      if(singleHeart){
        const volume=(+s.heartL.toFixed(2))+' / '+s.maxL;
        rowAt([['blood',volume,rusty],['wave',(Flow.me?.flow.q??BL.hearts[s.heart].q)+'/s',bone]],x,yy);
        return
      }
      rowAt([['blood',s.heartL,rusty],['wave',BL.hearts[s.heart].q+'/s',bone]],x,yy);
      label(x,yy+44,'/ '+s.maxL,bone,22);return
    }
    if(id==='shell'){
      label(x,yy,b.w+' × '+b.h);rowAt([['capacity',(2*b.w+s.extra)*b.h,bone]],x,yy+44);return
    }
    const v=card(s,p),g=z.inspected;
    if(v.relic){
      label(x,yy,g?.wet&&p.n!==17?'淋血失效':g?.active?'生效':p.x?'未激活':'暂存',g?.wet&&p.n!==17?rusty:mint);
      if(g)rowAt([['wave',g.targets.size,bone]],x,yy+43);return
    }
    if(local&&g.parts.length===1){
      const [w,h]=Rite.size(p);
      for(let i=0;i<w;i++)for(let j=0;j<h;j++){
        const u=x-42+(i-(w-1)/2)*22,v=yy+10+(j-(h-1)/2)*22;
        c.fillStyle='#24151b';c.fillRect(u-8,v-8,16,16);
        c.strokeStyle='#c4a579';c.lineWidth=2;c.strokeRect(u-8,v-8,16,16)
      }
      const dir=BL.direction(p);
      for(const sign of dir?[dir]:[-1,1])at(x+37,yy+10,()=>{
        stroke([0,-15,0,-4,19,4,19,13,13,6,19,13,25,6],'#d5ac86',2.6)
      },sign,1);
      return
    }
    if(z.stats&&!local){
      const joined=g.parts.length>1;
      if(joined)claspMark(x-77,yy,false,true);
      rowAt([['capacity',g.cap+' L',bone]],x+(joined?-8:0),yy,1);
      if(joined)label(x+84,yy+1,g.parts.length+' 件',mint,21);
      rowAt(list,x,yy+(near?46:59),Math.min(.95,285/list.reduce((w,v)=>w+wideOf(v),0)));
    }else{
      const stats=[['capacity',v.cap+' L',bone]];
      if(v.hit)stats.push(['hit',v.hit,rusty]);
      if(v.shield)stats.push(['ward',v.shield,mint]);
      if(v.flood)stats.push(['wave',v.flood,'#cdb1b0']);
      rowAt(stats,x,yy+4);
      if(v.quake)rowAt([['wave',v.quake,bone]],x,yy+44);
      else if(v.flow)rowAt([['wave',(v.flow>0?'+':'')+v.flow,bone]],x,yy+44);
      else if(!p.x)Sign.draw('pack',x,yy+43,.8,'#bd9065')
    }
  }
  function doneMark(ok,hot){
    at(...ready,()=>{
      if(ok&&hot)flash(0,0,78,'#f0b269',.24);
      for(const f of [1,-1])at(0,0,()=>stroke([31,0,82,0],ok?'#936e50':'#45323a',2),f,1);
      Sign.draw(ok?'check':'lock',0,0,1.25,hot?iv:ok?'#dbc6a2':'#b26f70')
    })
  }
  Bench.purse=s=>{
    Sign.draw('blood',50,53,.88);label(80,54,+s.heartL.toFixed(2)+' / '+s.maxL,'#ecaf98',23,'left');
    Sign.draw('coin',50,99,.72);label(80,100,s.gold,bone,24,'left')
  };
