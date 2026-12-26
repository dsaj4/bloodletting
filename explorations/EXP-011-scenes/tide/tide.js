/* 5C. Only the check on the lifted pair seals the pact. The simulated
   waterline reflects the current light, stele and fingers, frame by frame. */
const Tide=(()=>{
  const {tideCost:cost,gifts:[claw,stone]}=Journey;
  const {layer,rect,grad}=Ferry;
  let entry=0;
  const arrive=t=>{entry=t};
  const reflection=document.createElement('canvas');
  reflection.width=640;reflection.height=161;
  const mirror=reflection.getContext('2d');mirror.imageSmoothingEnabled=false;
  const taps=(t)=>exp(-((t-.32)**2)*120)+exp(-((t-.92)**2)*109);
  const enough=s=>Journey.payment(s,cost,true);
  const priceX=792;
  function buttons(s){
    const ok=enough(s),action=s.armed?'放回两件':'托起两件',denied='心血不足，支付后须保留 1 L';
    const label=id=>packSample[id].name+'。'+packSample[id].desc+(ok?action:denied);
    const price=s.armed
      ?note(priceX-72,695,116,s.heartL.toFixed(2),'blood')+note(priceX+86,695,116,(s.heartL-cost).toFixed(2),'blood')
      :note(priceX+23,737,93,'−'+cost,'blood')+(ok?'':note(priceX+25,793,116,'≥ 1','blood'));
    return '<div class="tideMarks">'+button('gift',600,405,323,386,'',label(stone),'',!ok)+
      button('claw',963,s.armed?357:475,247,250,'',label(claw),'',!ok)+price+
      button('seal',priceX,s.armed?792:738,186,106,'',ok?(s.armed?'让潮水进来，支付 7 L 心血，获得两件器物':'托起两件，需 7 L 心血'):denied,'',!ok)+
      button('leave',1472,802,127,130,'','封住瓶口，无损离开','exit')+'</div>'
  }
  function press(s,key,kbd){
    if(!['gift','claw','seal'].includes(key))return;
    if(!enough(s)){
      update(kbd?'leave':'');start('deny',.32,{},draw);
      announce('心血不足，支付后须保留 1 L。可封住瓶口离开。');return
    }
    if(key==='seal'&&s.armed){
      start('flood',3.42,{},()=>{if(Journey.tide(s))cross(kbd)});
      return
    }
    s.armed=!s.armed;hover='';
    if(s.armed)start('ready',.73,{},draw);
    update(kbd?(s.armed?'seal':'gift'):'');
    announce(s.armed?'深渊骨爪与沉底血祭碑，点印放血 7 L':'两件都已放回')
  }
  function ripples(x,y,t,r,col){
    for(let j=0;j<3;j++){
      const q=t-.15*j;if(q<=0||q>=1)continue;
      fade(sin(PI*sqrt(q)),()=>oval(x,y,5+r*q,2+.12*r*q,null,col,2.4-q))
    }
  }
  // Two taps against the far side of the pane. The hand retreats into
  // the water and only the displaced light continues across the wall.
  function knock(cycle,tap,rise){
    const reach=(ease(cycle/.32)*(1-ease((cycle-1.04)/.94)))*(1-rise);
    if(!reach)return;
    let dy=141*(1-reach)-tap*8;
    fade(reach*.64,()=>at(0,dy,()=>{
      for(let j=0;j<4;j++){
        const x=531+24*j,y=402-j*33+12*j*j-6*tap;
        const d=[516+j*18,524,524+21*j,459-j*13,523+j*23,y-3,x,y-15,x+14,y+2+tap*6];
        stroke(d,'#71271b70',26);stroke(d,'#64221e',13-j*1.4);
        oval(x,y-14,6,7,'#522022');
        stroke([x+12,y+2,x+15,y+21,x+15,y+9],'#702620',4)
      }
      shape([509,574,509,479,540,441,570,426,589,437,611,479,609,529,654,600],'#6b221e',null)
    }));
    for(const j of [.32,.92]){
      const v=cycle-j;
      if(v<0||v>1)continue;
      const x=j>.5?569:542;
      fade(reach*(1-v),()=>{
        oval(x,395,4+v*58,4+v*66,null,'#fffbce',2.3);
        flash(x,395,52,'#ffe9a6',.53)
      })
    }
  }
  function glass(t,rise,pulse,red){
    // Cut the glints and the bubbles at the bevels of the glass.
    c.save();
    c.beginPath();c.moveTo(461,271);c.lineTo(740,271);c.lineTo(698,565);c.lineTo(502,565);c.clip();
    const level=507-rise*30+3*sin(t*1.5)-red*157+4*pulse;
    const surface=x=>level+sin(x*.045+4*t)*(3+pulse*6)+sin(x*.15-2*t)*(1+red*4);
    const path=[444,580];
    for(let x=444;x<=756;x+=4)path.push(x,surface(x));
    path.push(756,580);
    fade(.77,()=>shape(path,grad(600,level,600,557,red>.12?'#f14227':'#d4772a','#641322','#160c1a'),'#ffdf94',3));
    for(let i=0;i<49;i++){
      const x=471+noise(i+3)*257+4*sin(i+t*3),u=(noise(12+i)+t*(.23+noise(13+i)*.16))%1;
      const y=580-u*(578-surface(x)),r=noise(i*2)*3+.8;
      oval(x,y,r,r*1.24,null,i%3?'#e98c49':'#ffdd8b',1.4)
    }
    for(let j=0;j<3;j++){
      const x=509+j*81;
      stroke([x,300,x-4,327,x+10,449,x+6,515],'#ffe8ba37',4)
    }
    c.restore()
  }
  function sea(t,red,tap){
    const line=611;
    mirror.drawImage(c.canvas,0,(line-402)*.75,1200,402*.75,0,0,640,161);
    const shake=1+red*3;
    for(let j=0;j<94;j++){
      let y=j*3,q=y/282,f=nudge(t,j),dx=(f*shake+sin(t*3-j*.7)*10)*(1.45*q+.33);
      let u=clamp(1-q+f*.0008);
      c.globalAlpha=(.64-.52*q)*(.53+noise(j)*.49);
      c.drawImage(reflection,0,round(u*158),640,2,dx,line+y,1600,3)
    }
    c.globalAlpha=1;
    flash(600,626,228,red>.1?'#fe2f21':'#ff9a41',.17+tap*.25,.44);
    for(let i=0;i<522;i++){
      const q=noise(i+140),y=536+345*q,x=noise(i+94)*1640+14*sin(t*1.26+i*3);
      const near=x>445&&x<740&&y>=615;
      if(y<613&&x>454&&x<1300)continue;
      c.globalAlpha=(.24+.31*q)*(.62+.38*sin(i*.38+t*1.6));
      rect(x,y,7+(6+q*83)*noise(i+87),1+q*noise(i+5)*4,i%4?'#04060f':near?(red>.32?'#ff6950':'#ffbb66'):'#829190')
    }
    c.globalAlpha=1;
    for(let i=0;i<17;i++)ripples(noise(i+7)*1600,637+noise(i+3)*192,(noise(i+817)+.44*t)%1,29+i*1.5,'#53515b');
    ripples(602,618,(t*.67)%1,154,red>.4?'#b32d2b':'#b07343');
    ripples(1092,618,(t*.39+.51)%1,141,'#5d4c4b')
  }
  function nudge(t,j){return 18*sin(t*2.28+j*7)+11*sin(t*1.26+j*.36)+18*(noise(j)-.5)}
  function crossing(t,red){
    const breath=round(sin(t*.86)*4+red*7);
    layer('shore',Ferry.shore);
    layer('keeper',Ferry.keeper,-breath,breath);
    for(let i=0;i<55;i++){
      const x=120+noise(i+21)*1220,y=(noise(i)*620+t*265)%620;
      if(x>823&&x<1284)continue;
      stroke([x,y,x-2,y+noise(i+4)*17],'#b8d1c339',1.5)
    }
    // Water runs down the veil, not across the face.
    for(let j=0;j<13;j++){
      const a=(t*.26+noise(j+81))%1,y=230+a*211,x=891+noise(j+83)*223+sin(t+j)*3;
      fade(.52*sin(a*PI),()=>stroke([x,y,x-.7,y+12],j%2?'#8b6047':'#7e5a4b',1.6))
    }
    layer('palm',Ferry.palm,0,0);
    light(747,382,456,'#ff912c',.16+red*.18,.71);
    flash(893,484,248,'#ff913f',.09+red*.12,.63)
  }
  function drawPrize(id,x,y,w,t,u){
    if(u>=1)return;
    const q=ease(u),xx=mix(x,328,q)+sin(PI*q)*(id===claw?-45:108);
    // Keep the spinning rim below the upper edge on the way to the bag.
    const span=w*(1-.91*q);
    const yy=Math.max(span*.5+3,mix(y,52,q)-sin(PI*q)*(id===claw?69:48));
    if(u>0){
      flash(xx,yy,120,'#ed792e',.33);
      for(let j=0;j<18;j++)sparkle(xx+noise(j)*124,yy+noise(j+91)*68,2.6*noise(j+4),straw)
    }
    vessel(id,xx,yy,span,.18*sin(.97*t+(id===claw?2:0))+u*4,.19+.04*sin(.8*t)+u*.42);
  }
  function paint(s,t,h,a){
    const paid=a?.kind==='flood',p=paid?a.p:0;
    const lift=s.armed?(a?.kind==='ready'?ease(a.p):1):0;
    const age=quiet?3.4:Math.max(0,t-entry),cycle=(age+.2)%6.24;
    const tap=quiet?0:taps(cycle);
    const rise=Math.max(ease((age-.36)/2.04),lift),red=ease((p-.15)*4)*(1-ease((p-.54)*3));
    const pull=paid?ease((p-.37)*5):0;
    const near=h==='gift'||h==='claw'||h==='seal';
    const wave=round(3*sin(t*1.16)+tap*3),y=round(2*sin(2.5*t));
    crossing(t,red);
    light(600,396,387,'#ff8d2e',.23+.08*lift+.1*red+.04*sin(t*4));
    layer('housing',Ferry.housing,wave,y);
    const sx=600+wave,sy=550+y-133*rise-33*lift-86*pull+4*sin(1.7*t);
    const kx=961+5*sin(t*.6)-12*pull,ky=470-lift*110-61*pull+sin(t*1.4)*lift*6;
    flash(sx,419,188,'#ffcd65',.34+.12*tap+.12*lift);
    if(red)light(sx,425,279,'#f01c18',red*.86);
    at(wave,y,()=>knock(cycle,tap,lift));
    if(p<=.44)drawPrize(stone,sx,sy,208+lift*15,t,0);
    at(wave,y,()=>{
      glass(t,lift,tap,red)
    });
    if(p<.49)drawPrize(claw,kx,ky,238+lift*30,t,0);
    layer('fingers',Ferry.fingers);
    layer('sill',Ferry.sill,wave,y);
    flash(sx,423,203,'#ff9642',.083+.08*tap);
    if(lift||near){
      flash(kx,ky,199,'#f99742',.15);
      sparkle(kx-48,ky-64,8+2*sin(t*3));sparkle(sx+5,sy,7+sin(t*5)*2)
    }
    sea(t,red,tap);
    if(paid){
      const burst=sin(PI*ease((p-.32)/.24));
      if(burst>0){
        flash(sx,sy,180,'#ffe3a8',burst*.76);
        for(let i=0;i<52;i++){
          const u=i*2.4,v=65+noise(i+34)*(p-.27)*582;
          fade(burst,()=>stroke([sx+cos(u)*v,sy+sin(u)*v,sx+cos(u)*(v+8),sy+sin(u)*(v+8)],straw,2.7))
        }
      }
      for(let j=0;j<21;j++){
        const x=365+j*29,y=622+sin(t*5+j*4)*7;
        fade(red*.5,()=>stroke([x,y,x+24,y-3,x+52,y+1],'#f03724',red*3))
      }
      const q=ease(p/.31);
      if(q<1){
        const x=mix(priceX,sx,q)-sin(PI*q)*105,y=mix(792,478,q);
        flash(x,y,87,'#ff1132',.72);drop(x,y,17)
      }
      if(p>.23)ripples(604,618,(p-.23)*1.4,622,'#c73928');
      flash(sx,sy,297,'#f9301c',red*.45);
      if(p>.44)drawPrize(stone,sx,sy,223,t,clamp((p-.49)/.28));
      if(p>=.49)drawPrize(claw,kx,ky,268,t,clamp((p-.57)/.26))
    }
    motes(t,687,639,649,412,43,'#ffb34a',.36,.52);
    layer('bow',Ferry.bow);
    if(paid)return;
    if(h==='gift'||h==='claw'){
      pointer(sx,sy,155,212);pointer(kx,ky,218,202)
    }
    const ok=enough(s),dx=a?.kind==='deny'?sin(a.p*22)*6:0;
    blot(priceX,745,237,121,.96);
    if(s.armed){
      Sign.press(priceX,792,ok,h==='seal',true);
      Sign.draw('blood',priceX-143,696);
      stroke([priceX,695,priceX+16,695,priceX+10,688,priceX+16,695,priceX+10,702],straw,2.6)
    }else{
      Sign.draw('blood',priceX-31+dx,737,1.18);
      if(!ok){Sign.draw('lock',priceX+86,737,.95);Sign.draw('blood',priceX-37,793,.74)}
      if(near)silverLine(priceX,763,101,'#f98d60')
    }
    Sign.exit(h,t)
  }
  return {arrive,press,paint,buttons}
})();
