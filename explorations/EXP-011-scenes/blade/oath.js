/* The altar lifts the vessel before payment. The seal starts the flow.
   Blood comes to a neck, separates and strikes the inner lip, behind the awl. */
const Oath=(()=>{
  const {pact,pactCost}=specimen;
  const gift=pact.paid.stash.at(-1),cx=800,cy=500,tx=800;
  function seal(x,y,armed,off,over,t){
    at(x,y,()=>{
      light(0,0,84,'#b11824',armed?.6:.23);
      let pts=[];
      for(let i=0;i<40;i++){
        const a=2*PI*i/40,r=38+noise(i)*5;
        pts.push(cos(a)*r,sin(a)*r)
      }
      shape(pts,off?'#30151c':armed?'#87162b':'#54101d',ink,6);
      stroke(pts,off?'#72423c':'#ae292d',2);
      oval(0,0,33,33,off?'#29161c':'#350916','#e17b42',2);
      oval(0,0,28,28,null,armed?straw:'#732f2e',1.5);
      for(let i=0;i<16;i++)at(0,0,()=>stroke([0,25,0,30],i%4?copper:iv,1.6),1,1,i*PI/8);
      if(armed)drop(0,7,10);
      else{
        shape([0,-20,10,1,7,10,0,15,-8,8,-9,0],off?'#5c3436':wine,'#d99562',1.9);
        sparkle(0,3,6,straw)
      }
      if(!off&&(over||armed))flash(0,0,55,'#d83120',.29+.14*sin(t*6))
    })
  }
  function covenant(x,y,v,t){
    fade(v,()=>at(x,y,()=>{
      for(let a of [82,105,110]){
        oval(0,0,a,a*.37,null,a===105?'#f27243':'#c2232b',2.3)
      }
      for(let i=0;i<20;i++){
        const a=i*PI/10+t*.16;
        stroke([88*sin(a),33*cos(a),102*sin(a),38*cos(a)],straw,1.55);
        if(i%4===0)jewel(114*sin(a),42*cos(a),4)
      }
    }))
  }
  function heart(x,y,v,p,t){
    if(v<=.001)return;
    const h=y-389*(1-v),beat=t*1.12%1;
    const pulse=exp(-(((beat-.24)*17)**2))+.64*exp(-(((beat-.46)*19)**2));
    const hit=sin(clamp(p*2)*PI);
    at(x,h,()=>{
      light(0,-4,130,'#c11918',.27+pulse*.13+hit*.18);
      for(let f of [-1,1])at(0,0,()=>{
        chain(74,-425,44,-28,15,'#ae6341');
        stroke([44,-33,48,-15,41,14,24,28],ink,7);
        stroke([44,-33,48,-15,41,14,24,28],straw,3);
        jewel(44,-29,6)
      },f,1);
      vessel('heart',0,-1,148,.05*sin(t*1.3),.16,.062*pulse+.085*hit);
      flash(-5,43,36,'#f61426',pulse*.45+hit*.3)
    })
  }
  function thread(p,x,y,source){
    const f=clamp((p-.09)*2.92),tip=source;
    if(f<=0)return;
    const end=y-2,reach=end-tip;
    fade(ease(f*5)*(1-ease((p-.54)*8)),()=>{
      const points=[];
      for(let i=0;i<22;i++){
        const s=i/21;points.push(x+sin(6*s+13*p)*2*s,tip+reach*s*f*f)
      }
      if(f<.86)points.splice(-2);
      const fall=points.slice(-2);
      stroke(points,'#590a1f',8);stroke(points,'#c3162a',4.6);
      for(let n=0;n<4;n++){
        const u=(n/4+p*4)%1;
        oval(x+.3,tip+reach*u*f*f,3+u*1.27,7+u*6,'#bd1725');
        stroke([x+2,tip+reach*u*f*f,x+2,tip+reach*u*f*f+6],'#f7513b',1.9)
      }
      if(f<1)drop(...fall,8);
      else for(let i=0;i<7;i++){
        const k=(i*.231+p*5)%1;
        drop(x+(noise(i)-.5)*114*k,end-27*sin(PI*k),3*(1-k))
      }
      light(x,tip,57,'#fa1d17',.39);sparkle(x,tip,9)
    })
  }
  function shrine(t,active,lit){
    // Concentric breaks on the water. The mouldings are part of the plinth.
    for(let i=0;i<8;i++){
      const u=(t*.13+i*.133)%1;
      fade(.42*(1-u),()=>oval(800,624,146+343*u,15+60*u,null,i%2?'#ac3844':'#713148',1.65))
    }
    at(800,618,()=>{
      for(let f of [-1,1])at(0,0,()=>{
        const red=lit?'#ec4e36':'#882533';
        // Exterior tendrils, tapering into the eclipse.
        shape([0,10,105,2,169,-29,225,-87,255,-171,245,-212,228,-253,227,-314,253,-252,289,-198,294,-116,268,-44,212,-11,161,3,85,18],
          '#0e0710','#360e1a',4);
        shape([86,8,202,-53,262,-156,227,-316,258,-252,270,-161,250,-84,212,-43,127,0],'#32101e',null);
        stroke([155,-16,221,-80,255,-169,241,-220,227,-303],red,2.6);
        stroke([276,-92,285,-179,264,-220],'#501322',3);
        shape([210,-40,296,-98,347,-160,360,-221,364,-155,333,-92,265,-28],'#0e0610','#401221',3);
        stroke([242,-57,298,-98,345,-160,360,-221],'#741f29',2);
        shape([60,7,141,-49,176,-142,161,-217,194,-174,208,-84,177,-17],'#100911','#481a27',2.5);
        stroke([128,-34,177,-132,161,-217,189,-166],red,2);
        stroke([145,-20,192,-94,194,-127],'#441527',3);
        for(let i=0;i<5;i++){
          let x=251-4*i*i,y=-168+38*i;
          stroke([x+1,y,x+19,y-18,x+25,y-34],'#6b2530',1.6)
        }
        for(let i=0;i<3;i++){
          const x=245+12*i,y=-182+i*13,l=67+30*i;
          stroke([x,y,x,y+l],'#633040',1.8);
          jewel(x,y+l,2.7,'#a94b39')
        }
      },f,1);
      oval(0,11,172,22,ink,'#6d2433',2.2);
      oval(0,2,150,18,'#391520','#996049',2.1);
      shape([-125,6,-84,-26,-107,-38,107,-38,84,-26,125,6,0,18],'#23101b','#764033',3);
      for(let i=-7;i<8;i++){
        const x=i*13;
        shape([x-2,-27,x*1.24,4,x*1.28+8,4,x+5,-27],'#08060d',null);
        stroke([x,-16,x*1.21,5],i%3?'#72382e':'#ae6750',1.5)
      }
      oval(0,-36,119,16,'#2e111b',copper,3);
      oval(0,-38,99,11,ink,'#964634',1.6);
      jewel(0,7,10,'#ad1934');
      if(active)flash(0,-25,150,'#c22129',.46,.31)
    })
  }
  function paint(s,t,h,anim){
    const ok=Journey.payment(s,pactCost,true),pay=anim?.kind==='oath',p=pay?anim.p:0;
    const dusk=Umbra.pose(s,t,anim),ready=dusk.lift;
    const rise=ready?46*ready:h==='gift'?15:0;
    const van=ease((p-.66)/.27),neck=ease((p-.42)*10)*(1-van);
    const x=mix(cx,328,van),y=mix(cy-rise,52,van)-95*sin(PI*van);
    const w=mix(256+28*ready,31,van);
    const active=s.armed||h==='gift'||h==='seal';
    Night.draw('blade',t);
    Umbra.paint(dusk);
    flash(800,483,397,'#b62424',.075+.035*sin(t*2.5)+neck*.19);
    motes(t,800,636,542,513,49,'#db3a31',.81,.5);
    shrine(t,active,pay);
    if(active||pay)covenant(cx,580,(pay?.92:.62)*(1-van),t);
    if(!ready&&!pay){
      const v=sin(t*2.6);
      fade(.59+.19*v,()=>{
        stroke([775,264,800,288,825,264],copper,2);
        jewel(800,276+3*v,8,'#b21e32')
      })
    }
    light(x,y,181,'#b53223',.49+neck*.48);
    const px=cx+64;
    heart(px,179,ready*(1-ease((p-.65)/.28)),p,t);
    if(pay)thread(p,px-9,y+5,231);
    fade(1-ease((p-.88)/.08),()=>{
      vessel(p>.425?'filled':gift,x,y,w,(s.armed?.31:.12)*sin(t*1.03)*(1-ease(p*5))+van*PI*2,.23+.032*cos(t));
      sparkle(x+2+sin(t)*2,y-w*.448,6+(active?5:1)+sin(t*3)*2,iv);
      if(neck>0){
        flash(x,y+18,164,'#f11d20',neck*.72);
        fade(neck,()=>{
          stroke([x+16,y-3,x+36,y-4,x+51,y-2,x+65,y+2],'#f9382c',5);
          stroke([x-65,y+1,x-44,y-4,x-24,y-2],'#c61e30',4)
        })
      }
    });
    if(h==='gift'&&!pay)pointer(cx,cy-rise,228,255);
    if(pay)return;
    const shake=anim?.kind==='deny'?sin(anim.p*19)*6:0;
    if(s.armed){
      Sign.press(tx+shake,781,true,h==='seal',true);
      Sign.draw('blood',tx-137,693,.99);
      stroke([tx+3,693,tx+18,693,tx+12,686,tx+18,693,tx+12,700],straw,2);
    }else{
      seal(tx-31+shake,749,false,!ok,h==='seal',t);
      if(!ok){Sign.draw('lock',tx+110,746,.91,'#f6967c');Sign.draw('blood',tx-45,821,.72)}
    }
    if(!s.armed){
      Sign.draw('pierce',tx-45,660,.72,'#ca9293');
      Sign.draw('hit',tx+3,660,.72,straw)
    }
    Sign.exit(h,t)
  }
  function buttons(s){
    const ok=Journey.payment(s,pactCost,true);
    const cmd=ok?(s.armed?'落印，放血 6 L':'托起骨锥，需 6 L'):'心血不足，支付后须保留 1 L';
    const price=s.armed?note(730,691,125,s.heartL,'blood')+
      note(884,691,125,(s.heartL-pactCost).toFixed(2),'blood'):
      note(843,749,96,'−'+pactCost,'blood');
    return (ok?'':note(tx+20,821,106,'≥ 1','blood'))+button('gift',cx,468,266,283,'','破甲骨锥皿，创击 3，全炉穿盾。'+(s.armed?'放回':'托起'),'gift',!ok)+
      '<div class="oathMarks">'+price+
      (s.armed?'':note(837,659,32,'3','gold'))+
      button('seal',tx,s.armed?781:749,222,102,'',cmd,'seal',!ok)+'</div>'+
      button('leave',1472,802,127,130,'','收刀，无损离开','exit')
  }
  return {buttons,paint}
})();
