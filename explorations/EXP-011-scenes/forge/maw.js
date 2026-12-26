// The opening follows the mantle. Its upper and lower edges also occlude
// the moving vessel, so it enters the furnace through the actual mouth.
const Maw=(()=>{
  const ramp=(p,a,b)=>ease((p-a)/(b-a));
  function pose(q,t){
    const p=q.p;
    const open=ramp(p,.191,.273)*(1-ramp(p,.326,.399))+
      ramp(p,.586,.645)*(1-ramp(p,.691,.765));
    const hot=Math.max(q.heat*.33,open);
    const w=61+57*open;
    const y=319+3*sin(t*1.13)-5*q.heat+6*open;
    function jaw(u,f){
      const k=Math.max(0,1-u*u);
      const arc=4*abs(u)+1.7*sin(17*u+.4)+1.3*cos(31*u);
      const aperture=(f<0?63:57)*k**.84*(.95+.06*cos(6*u));
      return y+arc+f*(1.3+aperture*open)
    }
    return {open,hot,w,y,jaw}
  }
  function edge(m,f){
    const pts=[];
    for(let i=-24;i<=24;i++)pts.push(i/24*m.w,m.jaw(i/24,f));
    return pts
  }
  function teeth(m,f){
    const {jaw,open,w}=m;
    const side=f<0?1:-1;
    fade(ease(open*4),()=>{
      for(let i=-8;i<=8;i++){
        const u=(i+(f<0?0:.45))/9.4,s=Math.sign(u),k=1-u*u;
        const fang=abs(i)===5||abs(i)===7;
        const a=u-(fang?.075:.057),b=u+(fang?.077:.055);
        const x=u*w,y=jaw(u,f),v=jaw(a,f),z=jaw(b,f);
        const length=open*(fang?39:12+noise(i*77+side)*15)*(.35+.65*k);
        const tx=x-u*length*.48,ty=y+side*length;
        shape([a*w,v-side*3,x,y-side*4,b*w,z-side*3,tx+1,ty], '#200817','#080510',2);
        shape([a*w+.8,v-side*2,x,y-side*3,b*w-2,z,tx,ty-2*side],
          fang?'#8c3122':'#571725',null);
        shape([a*w+1,v,x,y+3*side,tx,ty-side],fang?'#e77639':'#af4627',null);
        stroke([x,y+4*side,tx,ty],fang?'#ffce72':'#ed8547',1.6);
        if(fang)stroke([x+4*s,y-3*side,x,y+side*8,tx,ty],'#ff994d',1.45)
      }
    })
  }
  function paint(q,t){
    const m=pose(q,t),{w,y,open,hot,jaw}=m;
    if(hot<.002)return;
    at(Keeper.seat,0,()=>{
      c.globalAlpha*=ease(hot*4);
      const upper=edge(m,-1),bottom=edge(m,1),outline=upper.slice();
      for(let i=bottom.length-2;i>=0;i-=2)outline.push(bottom[i],bottom[i+1]);
      flash(0,y,190,'#d5250c',hot*.55,.53);
      shape(outline,'#0d030a','#58101c',6);
      c.save();c.clip();
      // A recessed, second ring of teeth catches the fire at the very back.
      light(0,y,111,'#a40b0e',open*.95,.68);
      for(let f of [-1,1])for(let i=-10;i<=10;i++){
        const u=i/11,x=u*w,v=jaw(u,f);
        const a=mix(v,y,.30),b=mix(v,y,.46+noise(i+9*f)*.27);
        shape([x-8,v,x+10,v,x*.78+5,a,x*.72,b,x*.81-6,a],'#5b0c15','#1d050e',2);
        stroke([x*.78+4,a,x*.72,b],'#bc2515',1.9)
      }
      flash(0,y+6,66,'#ff4915',.75*open,.56);
      for(let i=0;i<26;i++){
        const p=(noise(i+3)+t*(1.2+noise(i)))%1;
        const x=(noise(i*23)-.5)*124*(1-p);
        fade(open*sin(PI*p),()=>stroke([x,y+35-51*p,x-3,y+30-51*p],'#ff9c42',1.8))
      }
      c.restore();
      for(const f of [-1,1]){
        const line=f<0?upper:bottom;
        // Raised lips like cracked clinker. The same asymmetry remains as
        // the jaws close. Slightly longer hooks frame the corners.
        for(let i=0;i<24;i++){
          const a=i/12-1,b=a+1/12;
          const v=jaw(a,f),z=jaw(b,f),h=(12+9*noise(i+3*f))*open;
          shape([a*w,v,a*w*.99,v+f*h,b*w,z+f*h*.76,b*w,z],'#250811',null);
          stroke([a*w,v+f*h,a*w,v,b*w,z],i%3?'#551322':'#772029',2.6)
        }
        stroke(line,'#b53825',3.3);
        fade(open,()=>stroke(line,'#f97932',1.7));
        teeth(m,f);
        for(let s of [-1,1])at(0,y,()=>{
          const v=f*open;
          shape([w*.72,6*v,w*.89,-24*v,w*1.18,-49*v,w*1.08,-13*v,w*.89,15*v,w*.62,35*v,w*.85,10*v],
            '#180917','#4c1521',2.3);
          stroke([w*1.17,-47*v,w*1.04,-13*v,w*.87,12*v,w*.62,35*v],'#bf4529',2);
          stroke([w*.88,12*v,w*.62,35*v],'#ff9e40',1.5)
        },s,1)
      }
    })
  }
  function clip(q,t){
    const m=pose(q,t),d=q.dip;
    c.beginPath();c.moveTo(0,0);
    const start=Keeper.seat-159;
    for(let i=-24;i<=24;i++){
      const u=i/24;
      const atLip=m.jaw(u,-1)+6*m.open;
      const exit=m.jaw(u,1)+3;
      const y=mix(atLip,exit,ease((d-.26)/.70));
      c.lineTo(start+159*(1+u),y)
    }
    c.lineTo(1600,0);c.lineTo(1600,900);c.lineTo(0,900);c.closePath();c.clip()
  }
  function cover(q,t){
    const m=pose(q,t);
    if(m.open<.02)return;
    at(Keeper.seat,0,()=>{
      fade(ramp(q.dip,.02,.33),()=>teeth(m,-1));
      fade(ramp(q.dip,.36,.64),()=>teeth(m,1))
    })
  }
  return {paint,clip,cover,pose}
})();
