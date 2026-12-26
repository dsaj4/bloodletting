    const wave=round(3*sin(t*1.16)+tap*3),y=round(2*sin(2.5*t));
    let sx=600+wave,sy=550+y-115*rise-33*lift-86*pull+4*sin(1.7*t);
    let kx=961+5*sin(t*.6)-12*pull,ky=470-lift*110-61*pull+sin(t*1.4)*lift*6;
    const view=Rites.Stag.causeway?.({
      t,tap,red,lift,wave,y,cycle,near,p,sy,kx,ky,stone,claw,glass,knock,drawPrize,ripples
    });
    if(view){
      ({sx,sy,kx,ky}=view)
    }else{
      Rites.Stag.scene(t,tap,red,lift,wave,y);
      Rites.Stag.lamp(wave,y,lift,()=>light(600,420,250,'#ff8d2e',.23+.08*lift+.1*red+.04*sin(t*4)));
      Rites.Stag.lamp(wave,y,lift,()=>layer('housing',Ferry.housing));
      flash(sx,419,188,'#ffcd65',.34+.12*tap+.12*lift);
      if(red)light(sx,425,279,'#f01c18',red*.86);
      Rites.Stag.lamp(wave,y,lift,()=>knock(cycle,tap,lift));

      if(p<=.44)Rites.Stag.content(wave,y,lift,()=>drawPrize(stone,600,sy,208+lift*15,t,0));

      Rites.Stag.lamp(wave,y,lift,()=>{
        glass(t,lift,tap,red)
      });
      if(p<.49)drawPrize(claw,kx,ky,238+lift*30,t,0);

      Rites.Stag.lamp(wave,y,lift,()=>{layer('sill',Ferry.sill);Rites.lantern(t,tap);Rites.Stag.lampDetail(t,tap)});
      flash(sx,423,203,'#ff9642',.083+.08*tap);
      if(lift||near){
        flash(kx,ky,199,'#f99742',.15);
        sparkle(kx-48,ky-64,8+2*sin(t*3));sparkle(sx+5,sy,7+sin(t*5)*2)
      }
      sea(t,red,tap,wave,y);
    }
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
        const x=(view?view.waterX-239:365)+j*29,y=(view?view.line+4:622)+sin(t*5+j*4)*7;
        fade(red*.5,()=>stroke([x,y,x+24,y-3,x+52,y+1],'#f03724',red*3))
      }
      const q=ease(p/.31);
      if(q<1){
        const x=mix(priceX,sx,q)-sin(PI*q)*105,y=mix(792,view?.paneY??478,q);
        flash(x,y,87,'#ff1132',.72);drop(x,y,17)
      }
      if(!view&&p>.23)ripples(604,618,(p-.23)*1.4,622,'#c73928');
      flash(sx,sy,297,'#f9301c',red*.45);
      if(p>.44)drawPrize(stone,sx,sy,view?.stoneSize??223,t,clamp((p-.49)/.28));
      if(p>=.49)drawPrize(claw,kx,ky,view?.clawSize??268,t,clamp((p-.57)/.26))
    }
    motes(t,687,639,649,412,43,'#ffb34a',.36,.52);
    if(!view)Rites.Stag.surface(t,tap,red,wave,y);
    if(paid)return;
    if(h==='gift'||h==='claw'){
      if(view){pointer(view.waterX,view.paneY-26,184,240);pointer(kx,ky,234,240)}
      else{pointer(sx,sy,155,212);pointer(kx,ky,218,202)}
    }
