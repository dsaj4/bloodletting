/* Three pressure fronts, venting and bursting on either side of the same
   waterline the vessel passes through. Durations are in seconds. */
const Upwell=(()=>{
  const first=3.52,stagger=.443;
  const phase=(t,i)=>t-first-i*stagger;
  const rise=d=>ease((d-.355)/1.288);
  const current=(d,i)=>Math.max(0,sin(PI*clamp((d-1.13)/.74)))*(14+i*2.6);
  // The cap grows from a flat meniscus. Only the upper hemisphere catches
  // the key light. The foot and the wake are elliptical on the table.
  function cap(x,y,r,pressure,pop,angle){
    if(r<1||pop>=1||pressure<=0)return;
    const w=r*(.61+.39*pressure),h=r*pressure*(.42+.69*pressure);
    const u=y-h*.34;
    if(pop>0){
      fade(1-pop,()=>{
        oval(x,y,w*(1.28+pop*1.7),w*(.25+pop*.36),null,'#f24a38',2.05);
        for(let j=0;j<6;j++){
          const a=angle+j*PI/3;
          const X=x+w*cos(a)*(.82+pop*1.36),Y=y+sin(a)*w*.38-h*(1+2.43*pop-3.43*pop*pop);
          const size=Math.max(1.9,r*(.061+.048*noise(j+angle)));
          oval(X,Y,size,size*1.42,'#e52c33','#6b0b17',1.55);
          oval(X-1,Y-2,size*.46,size*.59,'#ffd189')
        }
      });
      return
    }
    oval(x,y+1,w*1.29,w*.35,'#250715',r>16?'#ac1727':'#770e1f',1.8);
    oval(x,y,w*.98,w*.23,'#8b0e22');
    const poly=[x-w,y];
    for(let j=1;j<17;j++){
      const a=PI*j/16;
      poly.push(x-w*cos(a),y-h*sin(a)*(1+.055*sin(3*a+angle)))
    }
    poly.push(x+w,y,x+.6*w,y+w*.112,x,y+w*.17,x-.62*w,y+w*.104);
    shape(poly,Spill.gradient(x,y-h,x,y+w*.2,'#a01b29','#69051b','#36091b','#7d0c21','#bf1f2a'),'#330615',2.75);
    stroke(poly.slice(2,18),'#ec3c37',r>20?3.6:2);
    if(r>8){
      stroke(poly.slice(22,34),'#a42129',2);
      stroke([x-.8*w,y-.43*h,x-.61*w,y-.7*h,x-.36*w,y-.87*h],'#ff8856',r>23?3.7:2.4);
      oval(x-.24*w,y-.74*h,r*.12,r*.071,'#ffe2a2');
      stroke([x+.42*w,u+.26*h,x+.65*w,u+.11*h,x+.76*w,u-.11*h],'#e23832',2.5)
    }else oval(x-.4*w,y-.57*h,1.67,1.05,'#ffd189')
  }
  function foam(m,i,t,d,front){
    const {x,line,w}=m;
    if(d<0||d>2.095)return;
    const heat=ease(d*3.6)*(1-ease((d-1.13)*1.1)),r0=w*.427;
    if(!front){
      flash(x,line,215,'#e2201d',heat*.65,.37);
      for(let j=0;j<3;j++){
        const pulse=clamp((d-j*.32)/.92);
        if(pulse>0&&pulse<1)fade(.82*sin(PI*pulse),()=>{
          const u=(.28+pulse)*r0;
          oval(x,line,u,u*.225,null,'#520518',6);
          oval(x,line-2,u,u*.225,null,j%2?'#f04a35':'#be2630',2.8)
        })
      }
    }
    // Short-lived glassy bubbles break in different directions. A few
    // larger ones boil in the centre before the rim of the object clears it.
    for(let j=0;j<49;j++){
      const n=j+i*151,k=noise(n+633),az=noise(n+25)*PI*2;
      const lead=j<5;
      if((lead?j%2===0:sin(az)>0)!==front)continue;
      const start=lead?.044*j:noise(n+92)*1.24;
      const span=lead?.564+j*.028:.32+.47*noise(n+81);
      const f=(d-start)/span;
      if(f<0||f>=1.43)continue;
      const R=lead?(j===0?43:19+18*k):(6+19*k*k);
      const rad=lead?((j+1)*.138)*r0:r0*(.46+.53*noise(n+119)+.22*f);
      const cx=x+cos(az)*rad+2.5*sin(t*11+j),cy=line+sin(az)*rad*.245;
      cap(cx,cy,R,ease(f*1.341),clamp((f-1)/.43),az)
    }
    if(!front||heat<.01)return;
    fade(heat,()=>{
      // A broken red collar clings to the lower part of the emerging object.
      const k=clamp((d-.48)/.91);
      const a=Math.sin(PI*k);
      if(a>0)for(let j=0;j<14;j++){
        const b=j/13*2-1;
        const px=x+b*r0*.87,py=line+sqrt(1-b*b)*14;
        const len=(12+38*noise(j+i*14))*a;
        const u=4+13*noise(j+23);
        shape([px-u,py,px-u*.25,py-len*.32,px+b*7,py-len,
          px+u*.24,py-len*.26,px+u,py],j%2?'#87081f':'#b31a29',null);
        stroke([px-1,py-len*.74,px+1,py-len*.42,px+u*.63,py-2],'#f04a39',2.3)
      }
    })
  }
  function slow(m,t,i){
    for(let j=0;j<3;j++){
      const k=(t*.32+j*.33+i*.248)%1;
      if(k>.225)continue;
      const az=noise(i*5+j+12)*PI;
      const x=m.x+cos(az)*118,y=m.line+27*sin(az);
      cap(x,y,5+6*noise(i*3+j),ease(k*7),clamp((k-.162)/.063),az)
    }
  }
  return {phase,rise,current,foam,slow}
})();
