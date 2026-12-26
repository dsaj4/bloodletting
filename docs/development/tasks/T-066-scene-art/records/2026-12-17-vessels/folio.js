// The contact sheet, silhouettes, close-up and battle all use the same meshes.
const Folio=(()=>{
  const ids=Forms.order,W=1600,H=900,pi=Math.PI;
  let mode='museum',selected=3,yaw=.05,rotated=false,showNew=true,fill=.66,turning=false,filling=false;
  let sheet,g,time=0,drag=null,hover=-1,ready=false,gesture=0;
  const oldCache=new Map(),mats=new Map();
  const titles={
    3:['偏心长喙','长嘴伸出的一端给出流向。喙下留空，收血的偏囊藏在转轴后。'],
    4:['悬铃','三只铜铃共用一道空心横梁。中铃最长，铃口之间留出两道暗缝。'],
    8:['牙间悬胆','两枚长牙向内回钩，细管下的血胆独自垂落，牙尖不碰到囊壁。'],
    12:['指骨托囊','玻璃囊扣在掌心。拇指反扣，最长的一根指骨越过囊口。'],
    1:['双刃分流','两条血槽向左右分开，弧刃下方留空。中轴是一枚窄长的血钉。'],
    2:['分层护盾','盾板合抱中央的竖槽。上下两层甲片之间的缺口在蓄满时仍然可见。'],
    5:['髓腔骨锤','一头厚重，一头细长。锤头与锤柄各有入口，血色沿髓腔显现。'],
    7:['浊潮旋角','大口朝上，腹腔低垂。末端卷回，沿卷曲的内壁留出一孔。']
  };
  const idText=n=>BL.cards[n].id;
  const cell=n=>BL.cards[n].wide?2:1;
  const setColor=(x,y,r,rgba)=>{
    const grad=g.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,rgba);grad.addColorStop(1,'transparent');
    g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r)
  };
  function print(v,x,y,size,c,align='center',serif=false){
    g.fillStyle=c;g.textAlign=align;g.textBaseline='middle';
    g.font=(serif?'':'bold ')+size+'px '+(serif?'Georgia,serif':'KaiTi,STKaiti,SimSun,serif');
    g.fillText(v,x,y)
  }
  function diamond(x,y,s,c){
    g.save();g.translate(x,y);g.rotate(pi/4);g.fillStyle=c;g.fillRect(-s/2,-s/2,s,s);g.restore()
  }
  function rule(x,y,w,c){
    const q=g.createLinearGradient(x,y,x+w,y);
    q.addColorStop(0,'transparent');q.addColorStop(.15,c);q.addColorStop(.85,c);q.addColorStop(1,'transparent');
    g.fillStyle=q;g.fillRect(x,y,w,1)
  }
  function background(paper){
    const h=sheet.height,key=h+'/'+paper;
    if(mats.has(key)){g.drawImage(mats.get(key),0,0);return}
    const c=document.createElement('canvas');c.width=W;c.height=h;
    const ctx=c.getContext('2d'),frame=ctx.createImageData(W,h);
    let seed=26382;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let y=0,i=0;y<h;y++)for(let x=0;x<W;x++){
      const a=(x-W/2)/(W/2),b=(y-h/2)/(h/2),v=(a*a+b*b);
      const tooth=rand()+rand()-.9;
      const r=Math.sin(x/43)*Math.cos(y/69)+Math.sin(y/31+x/110);
      const q=paper?224-24*v+15*tooth+3*r:15-4*v+4.5*tooth+1.12*r;
      const f=frame.data;
      f[i++]=q;f[i++]=paper?q*.841:q*.69;f[i++]=paper?q*.615:q+.5;f[i++]=255;
    }
    ctx.putImageData(frame,0,0);
    for(let j=0;j<9000;j++){
      const x=rand()*W,y=rand()*h,d=rand()*16;
      ctx.strokeStyle=paper?'#4b2a1513':'#06050a33';
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-3-d,y+d*.82);ctx.stroke()
    }
    mats.set(key,c);g.drawImage(c,0,0)
  }
  function header(text,tag,paper=false){
    const a=paper?'#281115':'#c9aa82',b=paper?'#793928':'#b46444';
    rule(26,81,1548,paper?'#5022187d':'#89533380');
    print('B L O O D L E T T I N G',57,46,20,a,'left',true);
    diamond(575,44,6,b);diamond(1025,44,6,b);
    print(text,800,45,31,paper?'#311616':'#eed3ab');
    print(tag,1540,46,22,a,'right')
  }
  function artwork(n,modern,percent,angle=.05,turn=false,detail=108){
    const wide=cell(n)===2;
    if(modern){
      const age=detail===133&&gesture?(performance.now()-gesture)/1000:0;
      const a=Forms.render(n,detail,angle,turn&&wide,.21,age),pic=a.paint(percent);
      return {pic,ratio:a.w/detail}
    }
    const key=[n,percent,turn].join(',');
    if(!oldCache.has(key)){
      if(oldCache.size>55)oldCache.delete(oldCache.keys().next().value);
      oldCache.set(key,controller.prior(n,percent,turn))
    }
    const pic=oldCache.get(key);
    return {pic,ratio:pic.width/108}
  }
  function draw(n,x,y,k,modern=showNew,q=fill,angle=.05,turn=false,paper=false,detail=108){
    const {pic,ratio}=artwork(n,modern,q,angle,turn,detail);
    const w=Math.round(k*ratio),nx=Math.round(x-w/2),ny=Math.round(y-w/2);
    let el=pic;
    if(paper){
      el=document.createElement('canvas');el.width=pic.width;el.height=pic.height;
      const ink=el.getContext('2d');
      ink.drawImage(pic,0,0);ink.globalCompositeOperation='source-in';ink.fillStyle='#1b0e13';ink.fillRect(0,0,el.width,el.height)
    }
    g.save();g.translate(x,y);
    if(!paper){
      g.shadowColor='rgba(2,1,6,.91)';g.shadowOffsetY=7;g.shadowBlur=13;
    }
    if(n===3&&turn&&modern)g.scale(-1,1);
    g.drawImage(el,nx-x,ny-y,w,w);g.restore()
  }
  // The long molds have two real cells. A catalogue label never changes the item name.
  const spots=[[218,240,258],[605,240,258],[994,240,258],[1382,240,254],
    [181,638,255],[500,638,248],[895,638,213],[1350,638,212]];
  function rowName(n,x,y,lit){
    const w=cell(n);
    print(BL.cards[n].name,x,y,28,lit?'#ffdfa2':'#dbba96');
    const left=x-15*(w-1)/2;
    for(let j=0;j<w;j++)diamond(left+j*15,y+32,7,lit?'#f8bf71':'#976545');
    rule(x-77,y+32,57,'#71463498');rule(x+20,y+32,57,'#71463498')
  }
  function museum(){
    header('器  形  八  件',showNew?'新 形   /   '+Math.round(fill*100)+'%':'原 器   /   '+Math.round(fill*100)+'%');
    rule(35,468,W-70,'#7b503362');diamond(800,468,5,'#9f6346');
    ids.forEach((n,i)=>{
      const [x,y,k]=spots[i],lit=hover===i;
      setColor(x-11,y,172,lit?'#7a372257':'#59293450');
      draw(n,x,y,k);
      rowName(n,x,i<4?397:796,lit)
    })
  }
  function comparePage(paper){
    const fg=paper?'#39191a':'#d3ad85',accent=paper?'#7b3623':'#bc7345';
    header(paper?'剪  影  对  照':'同  件  对  照',paper?'去 色   /   等 比':'同 量   /   '+Math.round(fill*100)+'%',paper);
    const xs=[153,317,477,637,798,956,1169,1435];
    rule(37,298,1526,paper?'#63312080':'#926346a3');
    for(const [y,newer] of [[192,false],[408,true]]){
      const label=newer?'新形':'原器';
      print(label[0],43,y-16,23,accent);print(label[1],43,y+16,23,accent);
      ids.forEach((n,i)=>{
        const x=xs[i],k=cell(n)===2?130:143;
        if(!paper)setColor(x,y,104,'#562f324b');
        draw(n,x,y,k,newer,fill,.05,false,paper,96);
        if(newer){
          print(BL.cards[n].name,x,538,23,fg);
          if(hover===i)diamond(x,500,5,accent)
        }
      })
    }
  }
  function closeUp(){
    const n=selected,c=BL.cards[n],d=cell(n),slots=d===2;
    const turned=rotated&&(slots||n===3);
    const scale=slots?350:560;
    header(c.name,showNew?'新 形   /   '+(slots?'双 格':'单 格'):'原 器   /   '+(slots?'双 格':'单 格'));
    setColor(414,431,386,'#622f305d');
    draw(n,420,440,scale,showNew,fill,yaw,turned,false,133);
    print(idText(n),431,816,21,'#9c7557','center',true);
    print(titles[n][0],1180,192,36,'#e8c28f');
    rule(853,246,664,'#8b503393');
    for(let i=0;i<3;i++){
      const x=956+i*224;
      draw(n,x,406,slots?107:159,showNew,i*.5,.05,turned,false,89);
      print(['空','半满','蓄满'][i],x,544,25,'#c29a77')
    }
    rule(852,594,658,'#8b503393');
    const sentence=!showNew?'原器按战斗中的正面投影显示。切到新形后可拖动查看侧面。':
      slots&&turned?'竖放后，侧孔封闭。接血口移至顶部，血面保持水平。':titles[n][1];
    const [first,...others]=sentence.split('。');
    print(first+'。',1180,683,25,'#cfae8e');
    print(others.join('。'),1180,730,25,'#cfae8e');
    print('蓄量  '+Math.round(fill*100)+'%',1180,811,20,'#ad8263')
  }
  function redraw(){
    if(!ready||!document.body.classList.contains('gallery'))return;
    const pair=mode==='inked'||mode==='compare';
    if(sheet.height!==(pair?592:H))sheet.height=pair?592:H;
    g.imageSmoothingEnabled=false;
    background(mode==='inked');
    if(pair)comparePage(mode==='inked');
    else if(mode==='zoom')closeUp();
    else museum()
  }
  function buttons(){
    for(const k of ['museum','compare','inked','zoom'])set($(k),mode===k);
    const pair=mode==='inked'||mode==='compare',zoom=mode==='zoom';
    for(const k of ['original','remade'])$(k).hidden=pair;
    set($('original'),!showNew);set($('remade'),showNew);
    $('which').hidden=!zoom;$('which').value=selected;
    $('rotate').hidden=!zoom||!showNew;$('swap').hidden=!zoom||!(selected===3||cell(selected)===2);
    $('rotate').textContent=turning?'停转':'旋转';
    $('motion').hidden=!zoom||!showNew||![4,12].includes(selected);
    $('motion').textContent=selected===4?'摇铃':'收爪';
    $('swap').textContent=rotated?'复位':'换向';
    $('fillTest').textContent=filling?'停止':'注血';
    $('fillTest').disabled=$('fill').disabled=mode==='inked';
    $('hints').textContent=zoom?(showNew?'横向拖动看侧面　·　空格对照　·　Esc 返回':'原器按正面投影展示　·　Esc 返回'):
      pair?'上下同件　·　点击近看　·　F 全屏':'菱形表示占格　·　点击近看　·　空格对照　·　F 全屏';
    sheet.style.cursor=zoom?'ew-resize':'zoom-in'
  }
  function choose(next,n=selected){
    mode=next;selected=n;rotated=turning=filling=false;hover=-1;yaw=.05;gesture=0;
    buttons();redraw()
  }
  function compare(b){showNew=b;if(ready){buttons();redraw()}}
  function locate(e){
    const b=sheet.getBoundingClientRect();
    const x=(e.clientX-b.left)*W/b.width,y=(e.clientY-b.top)*sheet.height/b.height;
    if(y<84)return -1;
    if(mode==='museum'){
      const j=y<468?0:4;
      return closest(spots.slice(j,j+4).map(p=>p[0]),x)+j
    }
    return closest([153,317,477,637,798,956,1169,1435],x)
  }
  function closest(xs,x){return xs.reduce((k,v,i)=>Math.abs(v-x)<Math.abs(xs[k]-x)?i:k,0)}
  function amount(p){
    fill=p/100;$('quantity').textContent=p+'%';$('fill').value=p;redraw()
  }
  function tick(t){
    if((filling||turning||gesture)&&t-time>31&&document.body.classList.contains('gallery')){
      if(gesture&&t-gesture>970)gesture=0;
      if(turning)yaw=(yaw+.055)%(2*pi);
      if(filling){const q=fill>=1?0:Math.round(fill*100)+2;amount(Math.min(100,q));if(q>=100){filling=false;buttons()}}
      else redraw();
      time=t
    }
    requestAnimationFrame(tick)
  }
  function start(){
    sheet=$('sheet');g=sheet.getContext('2d');ready=true;
    for(const n of ids)$('which').add(new Option(BL.cards[n].name,n));
    for(const k of ['museum','compare','inked','zoom'])$(k).onclick=()=>choose(k);
    $('which').onchange=e=>choose('zoom',+e.target.value);
    $('fill').oninput=e=>{filling=false;amount(+e.target.value);buttons()};
    $('swap').onclick=()=>{rotated=!rotated;buttons();redraw()};
    $('rotate').onclick=()=>{turning=!turning;buttons()};
    $('motion').onclick=()=>{gesture=performance.now()};
    $('fillTest').onclick=()=>{if(!filling)amount(0);filling=!filling;buttons()};
    $('original').onclick=()=>view(simple=false);
    $('remade').onclick=()=>view(simple=true);
    $('mono').onclick=()=>{const gray=sheet.style.filter!=='grayscale(1)';sheet.style.filter=gray?'grayscale(1)':'none';set($('mono'),gray)};
    $('combat').onclick=()=>{
      turning=filling=false;document.body.classList.remove('gallery');
      $('record').value=mode==='zoom'&&[3,7,8].includes(selected)?3:0;
      showRecord();view(simple);$('desk').focus()
    };
    $('return').onclick=()=>{
      controller.select(record);document.body.classList.add('gallery');
      buttons();redraw();sheet.focus()
    };
    sheet.onpointermove=e=>{
      if(mode==='zoom'){
        if(drag&&showNew){
          yaw=drag[1]+(e.clientX-drag[0])*.012;redraw()
        }
      }else if(locate(e)!==hover){hover=locate(e);redraw()}
    };
    sheet.onpointerdown=e=>{
      if(mode!=='zoom')return;
      turning=false;buttons();sheet.setPointerCapture(e.pointerId);drag=[e.clientX,yaw]
    };
    sheet.onpointerup=sheet.onpointercancel=()=>{drag=null};
    sheet.onpointerleave=()=>{if(hover!==-1){hover=-1;redraw()}};
    sheet.onclick=e=>{if(mode!=='zoom'&&locate(e)>=0)choose('zoom',ids[locate(e)])};
    document.addEventListener('keydown',e=>{
      if(!document.body.classList.contains('gallery'))return;
      if(e.code==='Escape'&&mode==='zoom')choose('museum');
      if(e.target===sheet&&mode==='zoom'&&['ArrowLeft','ArrowRight'].includes(e.code)){
        e.preventDefault();choose('zoom',ids[(ids.indexOf(selected)+(e.code==='ArrowRight'?1:7))%8])
      }
    });
    choose('museum');requestAnimationFrame(tick)
  }
  function bench(){
    const spec=BL.loadout(1,0,[[3,2,5],[8,4,5],[7,2,3],[1,5,3],[4,1,1],[12,4,1],[2,3,1]]);
    const run=BL.fight(spec,BL.enemy('rush'));run.advance(55);
    Duels.push({name:'导流试摆',at:5.85,marks:[['空腔',.4],['半满',1.65],['单侧',3.76],['汇流',5.85],['旋角蓄满',8.4]],
      node:'5B',t:run.t,inputs:[],spec,win:run.win,left:run.me.hp,reason:run.reason})
  }
  return {start,bench,compare}
})();
