// The kiln is built at the same pitch as the old stonework (2.5 stage
// units per cell). The base fire, the grate and the upper flue share an axis.
const Kiln=(()=>{
  function sheet(){
    const tile=document.createElement('canvas');tile.width=640;tile.height=253;
    const g=tile.getContext('2d');g.scale(.4,.4);g.translate(686,0);
    return {tile,g}
  }
  const wall=sheet(),iron=sheet();
  let built=false;
  const lay=tile=>c.drawImage(tile,0,0,1600,632.5);
  function pen(g){
    const poly=(col,...p)=>{
      g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
      g.fillStyle=col;g.fill()
    };
    const line=(w,col,...p)=>{
      g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
      g.strokeStyle=col;g.lineWidth=w;g.stroke()
    };
    const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
    const side=fn=>{
      for(const s of [-1,1]){g.save();g.scale(s,1);fn(s);g.restore()}
    };
    return {poly,line,rect,side}
  }
  function masonry(){
    const {g}=wall,{poly,line,side,rect}=pen(g);
    // Soot high in the flue. The only reflected light comes from below.
    const soot=g.createLinearGradient(0,0,0,522);
    ['#09060d','#100911','#21101a','#3c1119','#67151b','#340d16'].forEach((v,i)=>soot.addColorStop(i/5,v));
    rect(-301,0,602,570,soot);
    for(let j=0;j<18;j++){
      const y=530-j*32;
      for(let i=-3;i<3;i++){
        const x=113*i+(j%2?-30:18),col=noise(i+j*7);
        poly(col>.5?'#08061323':'#a24a3311',x+2,y,x+111,y,x+107,y-27,x+9,y-28);
        line(2,'#17071065',x,y,x+92,y,x+109,y-4)
      }
    }
    const heat=g.createRadialGradient(0,458,4,0,457,360);
    ['#ed602966','#af361f91','#88261a66','#a0221800'].forEach((v,i)=>heat.addColorStop(i/3,v));
    rect(-345,6,690,551,heat);
    side(s=>{
      poly('#0c080f',234,606,263,220,238,126,145,30,99,0,330,0,330,606);
      poly('#1c0f19',285,550,286,117,203,0,291,0,310,102,335,309,312,577);
      for(let i=0;i<26;i++){
        const y=560-i*21,x=270-.004*Math.max(0,193-y)**2;
        poly(i%2?'#31131b':'#27111b',x,y-18,x+37,y-20,x+51,y-2,x-1,y);
        line(2,'#532228',x+1,y-18,x,y,x+17,y)
      }
      poly('#0a0710',236,531,246,202,224,130,174,66,86,0,124,0,205,60,257,134,268,201,264,542);
      line(5,'#562126',239,445,247,205,225,131,175,63,108,14);
      line(2,'#963c27',240,323,245,211,236,173);
      line(3,'#391620',254,179,229,109,192,72,129,21);
      for(let i=0;i<7;i++){
        const x=73+26*i,y=32+3*i;
        poly('#0d0711',x,0,x+32,0,x+27,y+76*noise(i+15*s),x+19,y-7,x+9,y+38*noise(i*s+12))
      }
    });
    // Close the top into a chimney, with a few deformed bands of rivets.
    const fall=g.createLinearGradient(0,0,0,265);
    fall.addColorStop(0,'#07050afe');fall.addColorStop(.34,'#090610cb');fall.addColorStop(1,'#0a060e00');
    rect(-323,0,646,266,fall)
  }
  // Small periodic noise lattice, advected upwards through a changing
  // horizontal displacement. Taper the flame roots at the two ends.
  const size=128,grid=Float32Array.from({length:size*size},(_,i)=>noise(713+i*39));
  function wind(x,y){
    const u=floor(x),v=floor(y),a=ease(x-u),b=ease(y-v);
    const p=(v&127)*size,q=((v+1)&127)*size,i=u&127,j=(u+1)&127;
    return mix(mix(grid[p+i],grid[p+j],a),mix(grid[q+i],grid[q+j],a),b)
  }
  function blaze(w,h,pitch,palette,seed){
    const tile=document.createElement('canvas');
    tile.width=w;tile.height=h;
    const ctx=tile.getContext('2d'),im=ctx.createImageData(w,h);
    const ink=new Uint32Array(im.data.buffer);
    const cols=palette.map(([r,g,b,a])=>((a<<24)|(b<<16)|(g<<8)|r)>>>0);
    const foot=Float32Array.from({length:w},(_,i)=>{
      const s=abs(2*i/w-1);
      return (1-ease((s-.77)*4))*(.67+.30*s+.14*sin(i*.071+seed))
    });
    let last=-1;
    return (t,v,force)=>{
      const step=floor(t*22);
      if(step!==last){
        last=step;
        const u=step/22;
        for(let y=0;y<h;y++){
          const k=1-y/h,drift=sin(k*9-u*3.7+seed)*4.9+sin(k*21-u*6.4)*2;
          for(let x=0;x<w;x++){
            const at=y*w+x;
            if(foot[x]<.03){ink[at]=0;continue}
            const wave=wind(x*.052+seed,y*.039+u*1.48);
            const f=x+k*(drift+37*(wave-.5));
            const fuel=.54*wind(f*.115+seed,y*.048+u*2.1)+.32*wind(f*.22,y*.089+u*3.1)+.14*wave;
            const h1=(fuel*.91+.12)*foot[x]*(1+.18*force);
            const index=floor(1+cols.length*(h1-k)*1.49);
            ink[at]=index<0?0:cols[Math.min(cols.length-1,index)]
          }
        }
        ctx.putImageData(im,0,0)
      }
      c.drawImage(tile,round(686-pitch*w/2),v-h*pitch,w*pitch,h*pitch)
    }
  }
  const tongues=blaze(238,184,2.5,[[88,18,23,35],[128,22,15,92],[158,26,18,158],
    [182,32,14,203],[204,42,16,225],[227,63,16,240],[255,92,20,245],[255,136,36,255],[255,192,63,255]],72);
  const lick=blaze(198,63,2.5,[[97,20,14,26],[127,20,10,61],[147,19,9,105],[192,29,10,155],
    [236,46,12,208],[244,72,19,230],[255,126,18,250],[255,167,45,255],[255,214,92,255]],31);
  function grate(){
    const {g}=iron,{poly,line,side,rect}=pen(g);
    // The bowl of the hearth is below the mantle. A pair of cast ribs
    // curves around the fire, leaving the centre clear when the jaws open.
    const ash='#0c0710',edge='#52202a',face='#26121b',ironRed='#81301d';
    poly(ash,-374,606,-285,483,-191,552,-100,567,0,570,100,567,191,552,285,483,374,606,326,633,-326,633);
    side(s=>{
      for(let j=0;j<50;j++){
        const x=noise(j*72+s)*293,y=570-x*x*.00083;
        const h=round(noise(j*114+s)*14);
        poly(ash,x-12,y+8,x-8,y-h,x+8,y-h*.76,x+18,y+3);
        if(h>6)line(3,ironRed,x-8,y-h,x+1,y-h*.76)
      }
      // Canted cheek plates, each with a glowing seam on the inside.
      for(let i=0;i<3;i++){
        const x=263-i*54,y=539+i*17,h=176-i*38;
        const p=[x-48,y+24,x+18,y-46,x+17,y-h*.74,x-5,y-h,x+38,y-h*.66,x+48,y-47,x+36,y+3];
        poly(ash,...p);
        poly(face,x-31,y+19,x+24,y-41,x+23,y-h*.67,x+34,y-h*.55,x+40,y-46,x+23,y+5);
        line(4,ironRed,x-40,y+17,x+19,y-45,x+18,y-h*.75,x-4,y-h);
        line(2,'#e36d34',x+2,y-h+10,x+19,y-h*.74,x+18,y-h*.61);
        line(3,edge,x+27,y-50,x-5,y,x+26,y-31);
        poly(ash,x+13,y-47,x-16,y-105,x+32,y-51);
        line(2,'#ad4923',x+13,y-47,x-15,y-102)
      }
      poly(ash,0,578,137,557,226,534,288,498,329,486,228,596,0,630);
      poly(face,0,585,140,564,225,541,302,505,254,543,116,589,0,607);
      line(5,'#703126',0,576,110,563,207,540,293,501);
      line(2,'#cf5826',25,573,91,565,110,563,144,554);
      line(3,edge,12,604,118,588,217,556);
      for(let j=0;j<5;j++){
        const x=41+j*41,y=588-x*x*.0008;
        poly(ash,x-7,y,x,y-7,x+7,y,x,y+7);
        line(3,'#824128',x-5,y,x,y-6,x+5,y)
      }
      // A soot-dark hood cuts across the crown. The outer ridges grow
      // down into hooks, continuing into the material of the tentacles.
      poly('#0a060e',0,0,326,0,304,75,259,115,232,180,218,94,180,64,104,23,36,32,0,81);
      poly('#1f0f19',0,0,237,0,265,34,242,72,226,110,204,65,116,25,48,25,0,53);
      poly('#0a070f',0,0,214,0,224,41,220,70,165,30,75,12,0,42);
      line(4,'#481721',0,64,58,24,99,21,180,46,223,83,231,144);
      line(2,'#792327',112,27,174,44,206,72);
      for(let i=0;i<5;i++){
        const x=9+i*42,y=38+abs(i-2)*13;
        poly('#0a060f',x-16,0,x+20,0,x+19,y*.4,x,y+12,x-10,y-17);
        line(2,edge,x-7,y*.58,x,y+6,x+16,y*.33)
      }
      for(let i=0;i<17;i++){
        const x=124+noise(i*121+s)*115,y=34+(x-124)*.48;
        rect(x,y,2,3+noise(i*7+s)*21,'#160b11')
      }
    });
    poly('#210c11',-29,570,0,551,29,570,0,621);
    line(4,ironRed,-28,569,0,554,28,569,0,614,-28,569);
    poly('#b03617',-7,578,0,564,8,577,0,597);
    poly('#ffb03a',-3,578,0,568,3,577,0,586)
  }
  function back(t,heat){
    if(!built){masonry();grate();built=true}
    lay(wall.tile);
    light(686,380,371,'#c73613',.56+.1*sin(t*2.6)+.17*heat,1.12);
    for(const s of [-1,1])light(686+s*180,311,139,'#f95a1a',.38+.06*sin(t*2.7+s),1.37);
    tongues(t,558,heat)
  }
  function fore(t,heat){
    flash(686,494,266,'#db1a08',.18+.05*sin(t*3.4),.66);
    lick(t,568,heat);
    lay(iron.tile);
    motes(t,686,574,492,316,51,'#ff872b',.63,1.78)
  }
  return {back,fore}
})();
