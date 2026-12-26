/* Beneath the surface. Both exits from the title's heart cage have parted.
   The broken arc, loose links, glass and air have different terminal speeds. */
const Hush=(()=>{
  const {V,H,rect,path,trace,dice,hatch,cut,stamp}=Chapel;
  const b='#04060e',s='#162337',verdigris='#45737b';
  const cx=442;
  function deep(){
    rect(0,0,1600,900,V(0,900,'#223f50','#0a2137','#081225','#050914','#05060d'));
    light(456,81,711,'#1e6475',.96,1.33);
    light(429,26,471,'#78c6c2',.75,1.14);
    // Foreshortened crests and their reflected underbellies.
    for(let i=0;i<510;i++){
      const x=dice(-170,1529),y=dice(-12,110),w=dice(14,298);
      const points=[x-w,y,x-w*.58,y-7,x,y-4,x+w*.54,y-13,x+w,y-8];
      shape(points.concat([x+w*.2,y+4,x-w*.4,y+9]),i%4?'#04132a50':'#255d6b65',null);
      if(i%4===0)stroke(points,'#77baba49',dice(.8,3.6))
    }
    light(419,41,446,'#a0e7dd',.67,.174);
    flash(482,67,311,'#9ae2d1',.4,.072);
    for(let i=0;i<95;i++){
      const x=dice(56,941),y=dice(11,97),w=dice(15,178);
      shape([x-w*.65,y+7,x-w*.3,y-3,x,y-6,x+w*.3,y-1,x+w,y-3,x+w*.4,y+8,x,y+3],i%3?'#06304b44':'#c1fee352',null)
    }
    for(let j=0;j<74;j++){
      const x=dice(24,892),y=dice(3,110),w=dice(1,j%6?20:117),u=x+(x-511)*1.35-185;
      shape([x,y,x+w,y-9,u+w*1.88,922,u,922],V(y,888,j%3?'#aaf2eb14':'#91dde928','#388f9d08','#070d1900'),null)
    }
    for(let j=0;j<186;j++){
      const x=dice(-66,1392),y=dice(124,837);
      light(x,y,dice(33,218),j%5?'#0c182b':'#607e91',dice(.03,.24),dice(.09,.91))
    }
    // The bridge from above can just be made out among the flooded spires.
    for(let f of [-1,1])at(cx,0,()=>{
      for(let j=0;j<16;j++){
        const x=dice(140,888),y=795-x*.4+dice(-51,103);
        shape([x-42,889,x-17,y,x-8,y-14,x,y-dice(38,157),x+13,y+7,x+24,y+14,x+43,914],'#070d1b65',null)
      }
      at(163,642,()=>{
        for(let j=0;j<12;j++)at(j*83,-j*13,()=>{
          path('M0 0H88V216H78V73Q76 35 40 24Q8 42 8 73V213H0Z','#071326',null);
          rect(-9,-6,107,6,'#12263a')
        })
      });
      const ruin=path('M308 904L328 756L389 717L423 600L440 343L482 298L503 413L533 239L668 538L839 712L1184 900Z',
        H(338,736,'#0c1a29','#070918','#050813'),'#080f1a',6);
      hatch(ruin,550,314,271,494,616,'#193b4933',-.31);
      for(let j=0;j<8;j++)at(333+j*31,787-37*j,()=>{
        trace('M-38 154Q59 91 0 -57Q-9 -81 10 -156',j%3?'#0c1625':'#172436',6);
        trace('M-12 81Q39 32 0 -57Q-9 -81 10 -156','#050610',2)
      })
    },f,1);
    rect(0,0,1600,900,H(562,1510,'#09081300','#07091594','#06050df4','#06050c'));
    rect(0,574,1600,331,V(574,898,'#04071400','#06081076','#03040af4'));
    for(let i=0;i<3;i++)at(1600-i*47,57+i*97,()=>{
      const q='M-412 894Q-173 701 -199 612T-32 363Q10 305 -27 31';
      trace(q,'#1b1d2c',13);trace(q,'#050510',11)
    });
    for(let j=0;j<1540;j++){
      const x=dice(0,1599),y=dice(55,906);
      rect(x,y,dice(.8,3.7),dice(1,4.5),j%7?'#070a1854':'#74b0b154')
    }
    rect(0,0,1600,900,H(0,1600,'#08071176','#02081100','#0a08123a','#03040ace'))
  }
  function arc(start,n,t,part){
    const spread=ease((t-.96)/1.67),pitch=2*PI/60;
    const k=(start+n*.5)*pitch,u=sin(k),v=-cos(k);
    at(u*spread*(23+part%3*23),v*spread*(19+part%2*18)+spread*(12+13*part),()=>{
      for(let i=0;i<n;i++)at(0,0,()=>{
        const j=i+start;
        const bronze=j%3?'#795342':'#986439',cool=j%4?'#6c8b90':'#a7cfc4';
        const top=-(j%5?j%3?219:243:286);
        shape([-9,-174,0,top,9,-177],bronze,b,4);
        stroke([0,top,-5,-185],cool,2);
        shape([-11,-181,0,-202,10,-184,0,-172],'#29212a',b,3);
        for(const [y,w,col] of [[-183,15,b],[-183,8,bronze],[-187,3,cool],[-173,2,'#bd8550'],[-202,4,'#121824'],[-203,1.5,'#b88158']]){
          stroke([-11,y,11,y],col,w)
        }
        if(j%5===0){
          shape([-14,-181,0,-216,14,-181,0,-162],'#482a21','#130a11',4);
          stroke([-13,-181,0,-214,10,-191],cool,3);
          jewel(0,-186,9,'#740b1c')
        }
      },1,1,(i+start)*pitch)
    },1,1,(part%2?1:-1)*spread*(.07+.031*part))
  }
  function links(t){
    const a=ease((t-.9)/.93);
    for(let f of [-1,1]){
      const dx=f===1?74:10,jump=sin(a*PI)*36;
      const end=cx+f*(146+83*a)+dx,base=189-a*51+jump;
      const anchor=cx+f*(339+dx);
      for(let k=0;k<11;k++){
        const q=k/10,x=mix(anchor,end,q)+f*17*sin(q*PI),y=mix(-31,base,q);
        at(x,y,()=>{
          const w=k%2?5:13;
          oval(0,0,w,22,null,b,12);
          oval(0,0,w,22,null,'#253344',7);
          stroke([-w,0,-w,-12,-w*.6,-20,3,-22,w,-9],'#7c9e99',3);
          stroke([w,-5,w,12,3,20],'#443239',3);
          if(!k||k===10)jewel(0,-12,6,'#4c1f27')
        },1,1,f*(.71+a*.23)+a*.09*sin(t*2+k*.34))
      }
      for(let i=0;i<4;i++){
        const v=ease((t-.85)/1.86);
        const x=cx+(144+80*v+i*v*22)*f+dx*.35+v*29*cos(i*3.4+t*.51),y=198+23*i+v*(345+i*95)-90*sin(PI*v)+v*27*sin(i+t*.61);
        at(x,y,()=>{
          oval(0,0,8,19,null,b,10);oval(0,0,8,19,null,'#624333',5);
          trace('M-7 0Q-5 -25 5 -15','#85b0ae',3)
        },.61+.39*cos(i*2+t*.47),1,f*.65+v*(i+1)*2.91)
      }
    }
  }
  function stain(t,fall,x,y){
    // Torn wisps travel upwards. The moving endpoint stays on the socket.
    if(fall<.01)return;
    c.save();
    c.globalAlpha*=fall*.84;
    for(let i=0;i<22;i++){
      const u=noise(i+4),left=i%3,a=t*.83+i*.76;
      const points=[],back=[],len=(215+311*u)*ease(fall*1.5);
      const anchor=x-42+left*36;
      for(let j=0;j<27;j++){
        const q=j/26,b=q*8+a,yy=y-q*len;
        const xx=anchor+(sin(b)*49+cos(2*b+u)*16-66-i*3)*q+sin(a*.51)*86*q*q;
        const r=(i%4?5:18)*(1-q)*(.69+.4*sin(b*2));
        points.push(xx-r,yy);back.unshift(xx+r,yy)
      }
      shape(points.concat(back),i%4?'#600b2682':'#45112a77',null);
      stroke(points,i%3?'#a326392f':'#56142b5c',1.65)
    }
    c.restore()
  }
  function breakage(t,front){
    const p=ease((t-.91)/1.52);
    for(let i=0;i<72;i++){
      if((i%4===0)!==front)continue;
      const u=noise(i+34),a=i*2.4;
      const descent=ease((t-.91)/(.93+noise(i+57)*1.71));
      const x=cx+cos(a)*(179+u*290*p),y=326+sin(a)*(178+p*(110+u*152))+descent*(56+196*noise(i+69))+12*cos(t*(.64+u)+i);
      const sz=front?.39+.76*u:.14+.45*u;
      const spin=a*.8+sin(a+t*.53)*.18+p*(i%3?.69:-2.42),w=cos(a+t*.71)*.87;
      const high=sin(spin*4+.2+t*.4)>.76;
      if(p<.012||x>869)continue;
      fade(ease(p*4)*(1-ease((x-742)/127)),()=>at(x,y,()=>{
        const tip=12+noise(i+20)*84;
        if(i%3===2){
          shape([-23,-11,-13,-51,12,-47,28,4,-4,tip],V(-42,tip,'#baefe952','#21495c88','#0a172950'),b,2);
          stroke([-4,tip,-20,-13,-13,-50,12,-47],high?'#d6f9ef':'#8699a0',2.9);
          shape([-14,-41,20,-5,-4,tip],'#a8d4d218',null);
          return
        }
        shape([-14,-27,19,-48,24,-8,2,tip,-18,8],V(-42,tip,'#baefe94a','#1b4b6099','#11273644'),'#0d1728',2);
        shape([-13,-27,15,-41,1,tip,-5,-5],'#a8d4d21e',null);
        stroke([-11,-26,17,-46,21,-8,2,tip],high?'#c9f3ef':'#6c949b',2.7);
        stroke([1,tip,-16,7,-14,-20],i%3?b:'#9c4852',2);
        stroke([-6,26,8,-21,-1,10],'#dae4d95e',2);
        if(high&&front)sparkle(15,-43,6,'#eafbef')
      },sz*w,sz,spin))
    }
  }
  function air(t){
    for(let i=0;i<161;i++){
      const q=(noise(i+4)+(.038+noise(i+46)*.105)*t)%1;
      const x=31+noise(i+8)*1011+13*cos(i+t*1.4),y=898-q*941;
      const r=(i%7===0?10:3)*noise(i+71);
      fade(sin(q*PI)*.89,()=>{
        if(r>3.6){
          oval(x,y,r,r*.86,'#0a152694','#60979f77',1.8);
          stroke([x-r*.74,y-r*.4,x-r*.13,y-r*.66,x+r*.22,y-r*.59],'#9fd0ca',1.75)
        }else rect(x,y,r,r,'#699fabe0')
      })
    }
  }
  function paint(t){
    const hit=exp(-(((t-.36)*12)**2))+.87*exp(-(((t-.91)*11)**2));
    const fall=ease((t-.92)/1.86),x=cx-21*fall,y=321+159*fall+4.8*sin(t*1.07)*fall;
    stamp(cut('trench',deep,12));
    flash(439,48,472,'#53b8bc',.14+.06*sin(t*1.2),.31);
    links(t);
    breakage(t,false);
    stain(t,fall,x+61,y-111);
    at(cx+18*fall,317+102*fall,()=>{
      if(fall<.3)fade(1-ease(fall/.3),()=>{
        for(const r of [175,183,203])oval(0,0,r,r,null,'#bb7540',3.1);
        oval(0,0,178,178,'#bfdcdd18','#abdfde88',3);
        trace('M-151 -68Q-83 -176 39 -148 M60 -132Q101 -122 139 -49','#bce7db77',6)
      });
      for(const [i,n,k] of [[53,6,0],[2,11,1],[14,11,2],[29,9,3],[40,12,4]])arc(i,n,t,k)
    },1,1,fall*-.24);
    light(x,y,301,'#0b0713',.61);
    flash(x,y,291,'#d8152b',.1+.63*hit);
    at(x,y,()=>Reliquary.sinking(fall),.98+.09*hit,.98+.07*hit,.51*fall-.09);
    flash(x-32,y-5,127,'#ff1411',hit*.85);
    if(t>.89&&t<1.52)flash(x,y,622,'#88c0c2',.34*exp(-(((t-1)*9)**2)));
    breakage(t,true);
    air(t);
    rect(0,0,1600,900,V(595,890,'#02071200','#05070c9c'));
    rect(0,0,1600,900,'rgba(3,7,13,'+(.89*(1-ease(t/.57)))+')')
  }
  return {paint}
})();
