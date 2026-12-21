// T-082, long stair and heartbeat. One title with no study selector.
const LowTide=(()=>{
  const W=400,H=225,sea=144,round=Math.round,{sin,abs,floor}=Math;
  function layer(){
    const a=document.createElement('canvas');a.width=W;a.height=H;
    return a.getContext('2d')
  }
  const frame=layer();
  let g=frame,seed=512;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const pick=a=>a[floor(rand()*a.length)];
  function px(c,x,y,w=1,h=1){
    g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))
  }
  function line(c,x,y,X,Y){
    const n=Math.max(1,Math.ceil(Math.max(abs(X-x),abs(Y-y))));
    for(let i=0;i<=n;i++)px(c,x+(X-x)*i/n,y+(Y-y)*i/n)
  }
  function shape(c,...a){
    const ys=a.filter((_,i)=>i%2);
    for(let y=Math.min(...ys);y<=Math.max(...ys);y++){
      const cross=[];
      for(let i=0;i<a.length;i+=2){
        const j=(i+2)%a.length;
        if((a[i+1]>y)!==(a[j+1]>y))cross.push(round(a[i]+(a[j]-a[i])*(y-a[i+1])/(a[j+1]-a[i+1])))
      }
      cross.sort((a,b)=>a-b);
      for(let i=0;i<cross.length;i+=2)px(c,cross[i],y,cross[i+1]-cross[i]+1)
    }
  }
  function disc(c,x,y,r,h=r){
    for(let j=-h;j<=h;j++){
      const d=round(r*Math.sqrt(1-(j/(h+.15))**2));px(c,x-d,y+j,2*d+1)
    }
  }
  const ink='#0c1121',deep='#151d31',stone='#24364a',slate='#415467',
    glow='#ffb766', ivory='#fff0c5',red='#d44743';
  function blend(a,b,u){
    const p=Math.max(0,Math.min(1,u));
    return a.map((v,i)=>round(v+(b[i]-v)*p))
  }
  const brass='#ab7651',gold='#e9b977', gleam='#fff1ba', black='#101326',
        glass='#7ab1ba',ice='#c1e3d2',rose='#ff805a',wine='#79243d';
  function path(c,...v){
    for(let i=2;i<v.length;i+=2)line(c,v[i-2],v[i-1],v[i],v[i+1])
  }
  const {cos,PI,hypot}=Math, tau=2*PI, ruby='#c92842',scarlet='#f44346';
    function ringAt(x,y,r,c,h=r){
      for(let i=0;i<r*8;i++)px(c,x+r*cos(i*PI/4/r),y+h*sin(i*PI/4/r))
    }
    function offering(t,p){
      const phase=p?Math.min(1,.27+p*1.06):((t+1.69)%3.6)/3.6;
      const throb=(delay,width)=>Math.exp(-(((phase-delay)/width)**2));
      const beat=throb(.59,.036)+.65*throb(.695,.039);
      return {phase,beat,light:Math.max(beat,p?ease((phase-.53)*3):0),
        fall:Math.min(1,Math.max(0,(phase-.27)/.28))**2}
    }
    // High-resolution native pixel pass. Title type stays on its own 400 x 225 layer.
    function highNave(){
      const sheet=()=>{
        const c=document.createElement('canvas');
        c.width=800;c.height=450;
        return c.getContext('2d')
      };
      const back=sheet(),rays=sheet(),altar=sheet(),prism=sheet(),front=sheet(),canvas=sheet();
      const dark='#0c0c20',violet='#28233e',stone='#49405a',rim='#967786',sun='#ffce90';
      const R=n=>floor(rand()*n);
      const pt=(x,y,a,w,h)=>[round(x+w*cos(a)),round(y+h*sin(a))];
      const rgb=(a,b,f)=>'rgb('+blend(a,b,f)+')';
      function bloom(x,y,w,h,c,a=1){
        const old=g.globalAlpha;
        for(let i=16;i>0;i--){
          g.globalAlpha=old*a*(17-i)*.009;
          disc(c,x,y,round(w*i/16),round(h*i/16))
        }
        g.globalAlpha=old
      }
      function grain(x,y,w,h,n,pal,size=3){
        for(let i=0;i<n;i++)px(pick(pal),x+R(w),y+R(h),1+R(size))
      }
      function rock(x,y,w){
        const h=round(w*(.39+rand()*.54)),m=round(.4*w),k=round(h*.63);
        disc('#0b0b1c99',x,y,w+4,3);
        shape('#15142a',x-w,y,x-m,y-h,x+2,y-h-2,x+w,y-3,x+w-3,y+2);
        shape('#34314c',x-w,y,x-m,y-h,x+2,y-h-2,x+4,y-k,x-m,y-3);
        path('#75627c',x-w,y,x-m,y-h,x+2,y-h-2,x+w,y-3);
        path('#514156',x+2,y-h-1,x+4,y-k,x+1,y-2);
        grain(x-m,y-k,m*2,k,w,['#97809844','#18172a99'])
      }
      function leaves(x,y,n,s=1){
        for(let i=0;i<n;i++){
          const a=x+R(16)-8,b=y+R(12)-6,u=pick([-1,1])*(2+R(4)),v=2+R(4);
          const c=pick(['#33404b','#40535c','#474957','#354047']);
          shape(c,a,b,a+u,b-1,a+u,b-v,a,b-2);
          line(s>0?pick(['#a29a69','#84815e','#c0ad69']):'#52687b',a+u,b-v,a,b-2);
          px('#131426',a,b,2,2)
        }
      }
      // Pointed arches built from paired circular segments.
      function vault(x,y,w,h,c,lit){
        for(let j=0;j<=h;j++){
          const t=j/h,span=round(w*(Math.sqrt(4-3*t*t)-1));
          for(const s of [-1,1]){
            const u=x+s*span;
            px(dark,u-4,y-j,9);
            px(c,u-2,y-j,5);
            px(lit,u-s*3,y-j,2);px('#66506577',u+s*4,y-j,2);
            if(j%11===3)px('#0c10218a',u-3,y-j,6)
          }
        }
      }
      function column(x,y,b,w,light){
        const l=x-w,h=b-y;
        px(dark,l-1,y,2*w+3,h);
        for(let j=-w;j<=w;j++){
          const z=.5+.5*cos(j*PI*2/round(w*.59+1));
          px(rgb([18,17,37],[91,68,86],(.15+z*.66)*(.3+.7*(j+w)/(2*w))),x+j,y,1,h)
        }
        grain(l,y,w*2,h,h*2,['#e9a89916','#05051553','#52577544'],2);
        px(light,x+w,y,1,h);px('#b37f7855',x+w-2,y,1,h);
        for(let j=y+17;j<b-12;j+=21+R(18)){
          px('#090d1c99',l,j,2*w+1);px('#765571',x,j+1,w);
          path('#161223',l+2,j,l+6,j+4,l+3,j+8)
        }
        for(const [v,d] of [[y-8,6],[y-5,4],[y,2],[y+6,1],[b-14,2],[b-9,4],[b-4,6]]){
          px(dark,l-d,v,2*(w+d)+1,4);px(stone,l-d,v,w*2+d*2,2);
          px(light,x+1,v,w+d);px('#6f5264',x,v+2,w+d)
        }
        for(let i=-w;i<=w;i+=4){
          path(i>0?rim:stone,x+i,y+4,x+i-1,y-3,x+i+1,y-5);
          px(i>0?light:stone,x+i,y-5,2,2)
        }
      }
      function lancet(x,y,w,h){
        for(let i=0;i<h;i++){
          const r=round(w*Math.min(1,Math.sqrt(i*.5/w)));
          px(rgb([31,33,64],[130,83,118],i/h),x-r,y+i,2*r);
          if(i%6===0)px('#3f355988',x-r,y+i,r*2)
        }
        px('#18172f',x-1,y+12,2,h-12);
        for(const s of [-1,1])path('#18172f',x,y+24,x+s*4,y+13,x+s*w,y+11);
        vault(x,y+w*2,w+1,w*2,blueStone,'#5a4660')
      }
      const blueStone='#272844';
      g=back;
      for(let y=0;y<450;y++)px(rgb([10,13,35],[60,64,99],y/330),0,y,800);
      for(let i=0;i<3;i++)bloom(450+i*130,247,188,160,'#5075a1',.34);
      // An upper gallery recedes into the cold haze on the left.
      for(const [x,y,w,h] of [[75,95,60,144],[205,125,43,119],[342,148,20,86],[420,136,12,62]]){
        vault(x,y+26,w,h,blueStone,'#4b3d5a');
        lancet(x,y,w*.46|0,h);
        const base=y+h;
        for(let i=-w;i<w;i+=6)px('#14152c',x+i,base-13+round(i*.2),3,22);
        for(const j of [-14,4,8])line('#413653',x-w,base+j-round(w*.2),x+w,base+j+round(w*.2));
        vault(x,base+81,w-3,65,blueStone,'#474560');
        for(const side of [-1,1]){
          const u=x+side*(w-3);
          px('#111127',u-4,base+81,9,91);px('#2d2841',u,base+81,2,91)
        }
      }
      // Sunset through the breach.
      for(let j=0;j<135;j++){
        const span=round(89*Math.sqrt(1-((j-85)/90)**2));
        px(rgb([37,34,66],[195,95,122],j/139),512-span,j+10,span*2)
      }
      bloom(517,81,100,85,'#e96285',.77);
      for(let j=-26;j<=26;j++){
        const w=round(Math.sqrt(26*26-j*j));
        px(rgb([255,180,151],[246,102,115],(j+26)/52),517-w,81+j,2*w+1)
      }
      ringAt(517,81,26,'#ffb395');
      for(let i=0;i<36;i++){
        const a=rand()*tau,r=rand()*21;
        disc('#b942601c',517+r*cos(a),81+r*sin(a),1+R(5),1+R(3))
      }
      grain(451,83,61,11,41,['#ce879a66','#f19a9b66'],34);
      for(let i=0;i<165;i++){
        const x=437+i,v=round(136-abs(i-53)*.65+5*sin(.21*i)+rand()*5);
        px('#292642',x,v,1,260-v);
        if(i%13===0){px(dark,x,v-9,3,17);px(rim,x,v-9,2)}
        if(i%3)px('#bd7e84',x,v)
      }
      for(let j=0;j<5;j++)lancet(463+j*22,129-j*6,8,53);
      vault(506,136,66,108,stone,'#825a71');
      for(const [x,y,w,h] of [[177,80,110,191],[343,147,53,147],[419,146,25,97],[471,72,82,101],[592,25,45,100]]){
        vault(x,y,w,h,'#201e37','#624a61');
        vault(x,y,w-7,h-16,'#181a32','#38314b')
      }
      for(const [x,y,X] of [[393,144,511],[393,144,305],[299,82,225],[299,82,370],[548,28,476],[548,28,650]]){
        for(let i=0;i<6;i++){
          for(let j=0;j<y;j++){
            const f=j/y;
            px(i===0?'#745466':i===3?stone:'#17162c',x+i+(X-x)*f*f,y-j,2)
          }
        }
      }
      column(443,135,282,4,'#8b6878');column(393,145,310,7,'#815f70');
      column(289,87,343,13,'#b47972');
      column(554,31,150,6,'#ac6b68');
      bloom(420,253,152,130,'#355379',.51);
      // Shadow the back of the choir below the windows.
      for(let i=0;i<137;i++){
        g.globalAlpha=.78*ease((i+5)/48);
        px('#171c37',436,159+i,170)
      }
      g.globalAlpha=1;
      for(const u of [465,488,511,534,557,580,603,626,649,672,695,718,741,764]){
        px('#1c2038',u,195,3,113);px('#34334f',u,195,1,99);
        path('#2c2e48',u,217,u+3,207,u+11,199,u+19,207,u+23,217)
      }
      for(let v=0;v<60;v++){
        g.globalAlpha=ease(v/60);px('#18162d',434,249+v,346)
      }
      g.globalAlpha=1;
      bloom(580,212,135,133,'#542947',.49);
      // Fine leadwork and paired facets on each petal.
      const cx=693,cy=61;
      const polar=(v,r)=>pt(cx,cy,v,r*.76,r);
      disc(dark,cx,cy,87,113);
      for(const r of [93,97,100,105,109,113])ringAt(cx,cy,round(r*.76),r===97?rim:stone,r);
      const enamel=['#c02e58','#428eb0','#f27766','#6d5b96','#44bdc9','#cc416e'];
      for(let i=0;i<16;i++){
        const v=i*PI/8;
        function cell(c,...points){
          const a=points.map(([d,r])=>polar(v+d,r)).flat();
          shape(c,...a);path('#271630',...a,...a.slice(0,2))
        }
        for(const s of [-1,1]){
          if(i!==8&&i!==10){
            cell(enamel[(i+3)%6],[0,90],[.19*s,85],[.19*s,53],[0,61]);
            cell(enamel[(i+1)%6],[0,64],[.13*s,73],[0,88]);
            cell('#ffcd87',[.15*s,59],[.19*s,51],[.08*s,53]);
            line('#f6bd8666',...polar(v,70),...polar(v+.18*s,85))
          }
          cell(enamel[i%6],[0,9],[.18*s,34],[.19*s,48],[0,65]);
          cell(i%2?'#ff945f':'#76cbda',[0,15],[.1*s,32],[0,53]);
          cell('#ffd192',[0,12],[.13*s,19],[0,31])
        }
        for(const r of [24,42,57,77])line('#271733',...polar(v-.14,r),...polar(v+.14,r+3));
        disc('#ffd289',...polar(v+.196,39),2);
        disc(rim,...polar(v,102),2);
        line('#ffd78d',...polar(v,5),...polar(v,19))
      }
      disc('#ff9c54',cx,cy,10,13);disc('#ffdd97',cx,cy,4,6);
      bloom(cx,cy,91,107,'#ff705e',.58);
      column(784,92,320,15,'#ffc990');
      // Narrow lead ribs and jewel facets cross the reflected bands.
      for(let i=0;i<16;i++){
        const a=i*PI/8;
        path('#1b1134',...polar(a+.19,21),...polar(a+.19,58),...polar(a+.09,75),...polar(a+.16,91));
        path('#ffe8ad',...polar(a,8),...polar(a+.06,21),...polar(a,33));
        disc('#fbba83',...polar(a+.19,52),2);
        if(i===8||i===10)continue;
        const fin=[...polar(a,67),...polar(a+.09,77),...polar(a,88),...polar(a-.1,77)];
        shape(i%2?'#68d5d9':'#ec7580',...fin);
        path('#262142',...fin,...polar(a,67))
      }
      disc('#ffc674',cx,cy,5,8);
      // Highlights split into narrow pencils as they pass the leading.
      g=rays;
      for(const [x,y,u,v,w,c,k] of [
        [677,65,260,303,29,'#74ccf4',.18],[667,64,330,255,8,'#ffcf71',.55],
        [676,69,411,233,4,'#ffe393',.45],[664,89,380,316,14,'#70cfea',.29],
        [689,83,468,307,22,'#ee6487',.34],[674,102,485,307,5,'#f8987a',.46],
        [701,103,566,307,17,'#6acdef',.53],[713,107,622,307,8,'#669cff',.37],
        [725,87,687,312,14,'#ff557d',.39],[649,101,320,282,3,'#cef1ff',.23]]){
        for(let i=0;i<13;i++){
          const d=(rand()-.5)*w*2,lw=1+rand()*w*.54;
          for(let j=y;j<v;j++){
            const f=(j-y)/(v-y);
            g.globalAlpha=k*(.16+.18*(i%3))*(1-.73*f)*ease(f*12)*ease((1-f)*4);
            px(c,x+(u-x)*f+d*(1+f),j,lw*(1+2*f))
          }
        }
      }
      g.globalAlpha=1;
      // Wet stair treads. A coloured reflection is broken at every riser.
      g=altar;
      const Y=[306,311,317,324,332,341,351,362,375,390,407,425,450];
      const bend=[552,529,541,490,499,452,472,411,417,354,375,286,179];
      const slope=x=>round((580-x)*.05),flow=[],falls=[];
      function strand(x,y,X,Y){
        const n=Math.max(abs(X-x),abs(Y-y));
        for(let j=0;j<n;j++)flow.push([round(x+(X-x)*j/n),round(y+(Y-y)*j/n)])
      }
      for(let i=0;i<Y.length-1;i++){
        const y=Y[i],h=Y[i+1]-y,n=round(h*.35),l=386-25*i;
        for(let x=l;x<800;x++){
          const v=y+slope(x);
          px(pick(['#151326','#17152c','#1f1b30']),x,v,1,h);
          px(pick(['#38314a','#43374e','#332c46']),x,v,1,n);
          px(pick(['#796072','#564559','#896463']),x,v+n);
          if(R(9)===0)px('#89748744',x,v+R(h),1,2);
          if(x%54===i||!R(103))px(dark,x,v,1,n+1);
          const u=x+i*17+R(4),k=sin(u*.094+i*.83)+.52*sin(u*.17-i*.25);
          const pane=cos((u-573)*.084-i*.96)+.38*sin(u*.16+i*.35);
          if(abs(pane)<.18)continue;
          if(u<437||u>704||k<-.78||u<504&&k<.64)continue;
          const c=u<501?'#60b8ea':u<544?'#fd386d':u<583?'#ffd67a':u<614?'#bd76a0':u<665?'#59deef':'#fa5174';
          g=prism;
          g.globalAlpha=(.46+.51*rand())*(pane>0?1:.35);
          const inset=round((1-k)*.26*n);
          px(c,x,v+inset,1,n-inset);px(!R(7)?sun:c,x,v+n);
          if(k>.82)px('#ffebc285',x,v+1,1,n);
          g.globalAlpha=pane>0?.1:.025;px(c,x-3,v,7,n+1);px(c,x,v+n,1,2);
          g.globalAlpha=1;g=altar
        }
        const x=bend[i],u=bend[i+1],v=y+slope(u)+n;
        strand(x,y+slope(x),u,v);strand(u,v,u,v+h-n);
        falls.push([u,v,h-n]);
        for(let j=0;j<9;j++){
          const a=l+R(420),b=y+slope(a)+n;
          px(pick([rim,stone,dark]),a,b,1+R(8));
          path('#0c0a1988',a,b,a+3,b+2,a+2,b+round(h*.6))
        }
        rock(l,y+slope(l),6+R(10));leaves(l+13,y+slope(l),7,-1)
      }
      // Grazing candlelight on the upper stair nosings.
      for(let i=0;i<10;i++){
        const y=Y[i],h=round((Y[i+1]-y)*.35);
        for(let x=348-i*13;x<700;x++){
          const v=y+slope(x);
          const beam=Math.max(0,1-abs(x-565+i*7)/158);
          g.globalAlpha=.3*beam;
          px('#eba078',x,v+h,1,1);
          g.globalAlpha=.34*beam*rand();px('#b6687b',x,v,1,h)
        }
      }
      g.globalAlpha=1;
      // Broken stair edges and a shallow pool on the lowest landing.
      for(let j=0;j<11;j++){
        for(let i=0;i<47;i++){
          const x=400-j*17+R(322),y=Y[j]+slope(x)+round(.35*(Y[j+1]-Y[j]));
          px(pick(['#1b142eaa','#130e2699','#cb979583','#c4877480']),x,y,1+R(11));
          if(i%7===0)path('#0e0c23',x,y,x-4,y+1,x-2,y+4)
        }
      }
      for(let y=414;y<450;y++){
        const w=(y-414)*22;
        px(rgb([20,18,37],[39,35,54],(y-414)/36),330-w,y,2*w);
        for(let i=0;i<45;i++){
          const u=330+R(2*w)-w;
          px(pick(['#090e22aa','#6977a133','#70668444']),u,y,3+R(17))
        }
      }
      for(let i=0;i<170;i++){
        const u=353+R(174),v=415+R(36);
        g=prism;px(pick(['#739bcd55','#99c7dc55','#d4678d55']),u,v,1+R(12));g=altar
      }
      const lamps=[];
      function candles(x,y,n){
        for(let j=0;j<n;j++){
          const u=x+5*j+R(3),v=y+R(4),h=4+R(11);
          px('#5c2b34',u,v-h,4,h);px('#d47843',u,v-h,2,h);px(sun,u,v-h,1,h-2);
          px('#f5ae61',u+2,v-h,1,4);lamps.push([u,v-h-2])
        }
      }
      // Ruined altar and canopy, back-lit by the rose.
      for(const [x,y,w] of [[463,261,7],[504,216,7],[518,184,6],[542,177,5],[627,183,5],[643,194,6],[674,214,10],[711,258,7]]){
        column(x,y,306,w,'#faca9a');
        rock(x,y-7,w+4)
      }
      for(const [x,y,s] of [[542,171,1],[627,177,-1],[518,180,1],[643,189,-1]]){
        for(let j=0;j<8;j++){
          const u=x-s*j;
          path(j===0?sun:j===2?rim:j===6?rim:violet,u,y,u+s*5,y-13,u+s*17,y-25,u+s*28,y-31)
        }
        rock(x+s*25,y-32,6)
      }
      for(let i=0;i<11;i++)leaves(501+i*6,190-i*6,14);
      for(let i=0;i<9;i++)leaves(657+i*3,195+i*2,10);
      for(let j=0;j<52;j++)rock(pick([380,662])+R(80),289+R(20),3+R(9));
      shape(violet,376,307,420,259,435,271,401,308);
      for(let j=0;j<7;j++)line(pick([stone,rim,violet]),378+j*3,307,417+j*3,259+j*2);
      path(rim,413,259,419,256,437,267,434,272);
      px(dark,501,252,150,55);
      for(let i=0;i<9;i++){
        const x=506+i*16;
        px('#47354c',x,255,14,43);
        shape('#20192f',x+2,296,x+2,272,x+7,265,x+12,272,x+12,296);
        px('#8f6b71',x,257,2,37);
        path('#69516c',x+1,274,x+7,264,x+13,274)
      }
      for(const y of [251,255,296,301,305]){
        px('#191325',497,y,157,4);px(stone,499,y,154,2);px('#9d6c69',500,y,149)
      }
      shape('#5f4353',492,249,508,242,652,242,660,248,645,255,491,255);
      path(sun,493,249,508,242,650,242);px('#f2a376',492,249,160);
      px('#aa6e65',494,252,155);
      grain(499,251,146,48,396,['#dd986433','#1e172d66']);
      path(dark,638,242,626,249,630,252,619,258,622,265);
      for(let j=0;j<15;j++)leaves(647-j*3,247+j*3,8);
      for(const r of [9,14,17])ringAt(574,275,r,r===14?rim:stone,r+2);
      for(let j=0;j<8;j++){
        const a=j*PI/4;
        const X=r=>pt(574,275,a,r,r+2);
        line('#bc856e',...X(4),...X(15));
        disc(rim,...X(12),2)
      }
      disc(dark,574,275,6);ringAt(574,275,6,'#ae776e');
      shape('#5b273b',542,237,618,237,603,247,556,247);
      path('#eb9368',542,237,557,247,603,247,618,237);
      disc('#f4c795',580,237,38,4);disc('#821332',580,237,36,3);
      px('#fa3950',551,237,58);px('#ffbd9c',557,236,41);
      for(const args of [[445,288,6],[477,265,4],[502,245,6],[627,243,6],[684,279,6],[465,303,5],[641,300,5]])candles(...args);
      // A loose hanging garland and an empty bay behind the altar.
      for(const [x,y,w] of [[667,199,7],[504,187,5],[631,225,4]]){
        for(let i=0;i<w;i++){
          const u=x+R(24)-12,l=12+R(28);
          for(let j=0;j<l;j++){
            const v=round(u+sin(j*.28)*2-j*.2);
            px('#22263a',v,y+j,1,2);
            if(!R(4))px(pick(['#93935f','#464e49','#69735b']),v-R(3),y+j,3,2)
          }
        }
      }
      // Stone relief and fine ornaments at the basin rim.
      for(const u of [501,510,616,635,649]){
        px('#664056',u,257,2,39);px('#cb8a70',u,258,1,17);
        for(const v of [260,290]){px('#95606a',u-2,v,6);px('#e4a477',u,v,2)}
      }
      for(let j=0;j<19;j++){
        const u=546+4*j,v=239+round(3*sin(PI*j/18));
        px('#f7b484',u,v);px('#501933',u,v+1)
      }
      // West gallery in shadow, loose chains, pew ends and frayed cloth.
      g=front;
      function chain(x,y,u,v,sag){
        const n=round(hypot(u-x,v-y)/7);
        for(let i=0;i<=n;i++){
          const k=i/n,a=x+k*(u-x),b=y+k*(v-y)+sag*sin(k*PI);
          ringAt(a,b,i%2?4:2,blackChain,4);px('#3a3045',a,b-4,2)
        }
      }
      const blackChain='#060719';
      for(const [x,y] of [[-4,45],[3,5]])chain(x,y,154,-10,47);
      chain(811,26,783,119,16);
      for(let i=0;i<2;i++){
        const x=i?47:206,y=i?306:-18;
        shape('#35142e',x,y,x+46,y,x+43,y+108,x+35,y+84,x+29,y+139,x+18,y+85,x+11,y+115,x,y+72);
        px('#7b3943',x+3,y,1,77);px('#8b3e49',x+40,y,1,84);
        for(let j=0;j<8;j++)line('#945049',x+22,y+42,...pt(x+22,y+42,j*PI/4,16,j%2?14:35));
        grain(x,y+8,41,65,85,['#7c27343c','#15132644'])
      }
      for(const [x,y,s] of [[0,278,1],[800,288,-1]]){
        for(let j=1;j>=0;j--){
          const u=x+s*j*83,v=y+j*46;
          shape('#0a0919',u,v,u+114*s,v+33,u+114*s,v+121,u,v+154);
          for(let k=0;k<8;k++)line(!k?'#695069':k===5?'#41334c':'#1c172b',u,v+k,u+s*114,v+33+k);
          for(let i=0;i<4;i++)vault(u+s*(14+i*27),v+58+i*8,12,34,'#18142a','#362a45');
          const end=u+113*s;
          column(end,v+32,v+129,8,'#785367');
          shape('#131126',end-11,v+27,end,v+3,end+11,v+27);
          path('#49344d',end-11,v+27,end,v+3,end+11,v+27)
        }
      }
      // Velvet caught on the end of the nearest pew.
      shape('#341528',18,285,93,305,91,355,79,336,64,391,52,352,43,371,31,312);
      path('#82444d',19,285,92,305,90,340);
      path('#602339',27,288,46,315,59,336,74,325,87,305);
      line('#511a32',66,324,63,376);
      for(let i=0;i<5;i++){
        path('#25162a',46+i*7,316,51+i*7,352,50+i*7,366-i*4)
      }
      for(let j=0;j<45;j++){
        const x=R(235);
        rock(x,412+R(34),5+R(19));
        leaves(x,398+R(38),13,-1)
      }
      shape(dark,507,450,643,416,725,399,800,386,800,450);
      for(let i=0;i<32;i++){
        const x=532+R(274);
        rock(x,451-round((x-530)*.24)+R(14),4+R(22))
      }
      for(let j=0;j<21;j++)leaves(625+j*9,378-j*3,9,-1);
      // Keep the shadow continuous behind the lettering.
      for(let x=0;x<475;x++){
        const k=ease((471-x)/100);
        for(let y=0;y<440;y++){
          const shade=.92-.64*ease((y-288)/138)-.4*ease((92-y)/68);
          const controls=.86*ease((y-343)/32)*ease((415-y)/24)*ease((371-x)/55);
          g.globalAlpha=Math.max(k*shade,controls);px('#0b1023',x,y)
        }
      }
      for(let y=0;y<56;y++)for(let x=598;x<800;x++){
        g.globalAlpha=.94*ease((x-598)/57)*ease((56-y)/25);px('#0b1023',x,y)
      }
      g.globalAlpha=1;
      // The aortic arch stays anchored as the ventricles contract below it.
      const heart=[
        '          12 12',
        '     12   46 45 12',
        '     64  155555543',
        '     54 15665445541',
        '     43146421112441',
        '  12 231552  12521  12',
        '  164223451 2554112451',
        '   354315522654126651',
        '   12441354643234421',
        '  133321245521123331',
        ' 13554421122133443221',
        '146654432111455444321',
        '1565443213456654443221',
        '1454432154355544443221',
        '1443221544324444333221',
        '1332155444432433333221',
        ' 122543444432233332211',
        '  1422444443322333221',
        '   124444433332332221',
        '    12344333333232221',
        '     123333333223221',
        '      12233333222221',
        '        12233222221',
        '          12222221',
        '            11111'
      ];
      function relic(t,fall,beat){
        const y=196+round(sin(t*1.36)+42*fall);
        const colors=['','#350e26','#67112b','#a31632','#d12238','#f55048','#ffbd87'];
        const gleam='rgba(255,162,93,'+beat*.32+')';
        bloom(580,Math.min(235,y+13),32,34,'#ff1537',.38+.28*beat);
        for(let j=0;j<heart.length;j++){
          const row=heart[j],muscle=ease((j-8)/9)*beat;
          const v=y+j-round(2*muscle);
          if(v>=236)break;
          for(let i=0;i<row.length;i++){
            const tone=+row[i];
            if(!tone)continue;
            const x=569+i+round((11-i)*.13*muscle);
            px(colors[tone],x,v);
            if(tone>=3)px(gleam,x,v)
          }
        }
        bloom(580,235,19,4,'#ff4932',.18+.4*beat)
      }
      return (t,p,alive)=>{
        const a=offering(t,p),q=alive&&!p?0:a.phase;
        // Keep the idle light independent of the short offering cue.
        const wave=t*tau/10;
        const daylight=alive?sin(wave)+.23*sin(wave*1.6):0;
        const cycle=t%1.36;
        const beatAt=s=>Math.exp(-(((cycle-s)/.095)**2));
        const beat=alive?beatAt(.28)+.52*beatAt(.54):0;
        const light=alive&&!p ? .22*beat : a.light;
        const response=ease((q-.53)/.15)*(p?1:1-ease((q-.79)/.21));
        const f=.55+(alive ? .19*daylight : .07*sin(t*1.25))+.37*response;
        g=canvas;
        g.drawImage(back.canvas,0,0);
        bloom(cx,cy,99,116,'#ff9454',.25+.5*response);
        g.globalAlpha=Math.min(1,f);g.drawImage(rays.canvas,0,0);
        g.globalAlpha=1;g.drawImage(altar.canvas,0,0);
        g.globalAlpha=.58+.31*response+(alive ? .095*sin(wave-.42) : 0);g.drawImage(prism.canvas,0,0);
        g.globalAlpha=.17+.34*response+.085*daylight;g.drawImage(rays.canvas,0,0);
        g.globalAlpha=1;
        for(let j=0;j<150;j++){
          const k=(j*.618+t*.048)%1;
          g.globalAlpha=sin(k*PI)*(.43+.38*sin(j*7+t));
          px(j%2?ivory:ice,672-291*k+sin(j*54)*110+sin(t+j)*4,90+k*192,1,j%9?1:2)
        }
        g.globalAlpha=1;
        for(const [x,y] of lamps){
          const pulse=sin(t*4+x)+.5*sin(t*6+y);
          bloom(x,y,11,15,'#ff7123',.43+pulse*.09);
          px('#fe8e37',x-1,y-2,3,5);px(sun,x,y-4+round(pulse),1,6-round(pulse));
          px('#fff7c3',x,y-1,2,3)
        }
        // Flow highlights follow the length of the steps, never the straight chord.
        for(let j=0;j<flow.length;j++){
          const [x,y]=flow[j],r=y<363?1:y<410?2:3;
          const z=sin(j*.15-t*5),glow=ease((q-.54)*4-j/flow.length*.62)*(p?1:1-ease((q-.85)/.15));
          px('#510c2a',x-r,y-1,r*2+1,3);
          px('#a21134',x-r,y,r+1,2);
          if(j%3===0)px('#e7234366',x-r,y-1,r+1);
          px(z>.74?'#fa3d53':'#c91936',x,y);
          if(z>.65||glow>.52)px(z>.91?'#ffb38c':'#ff4352',x,y);
          if(y>345&&z>.3)px('#e91943',x-1,y+1,2);
          if(y>412){
            const v=sin(j*17+t*2);
            px('#ba20426b',x-4+v*7,y+3,5+v*4);
            if(z>.55)px(rose,x-1,y,2)
          }
          if(j%4===0)px('#fd245527',x-r*3,y+1,r*5,2)
        }
        for(let j=0;j<26;j++){
          const u=sin(t*2+j*41);
          px(j%5?'#bc183a77':'#fa596489',356+u*14,421+j,3+6*abs(u));
          px('#da204566',284+u*9,433+j,4)
        }
        for(const [x,y,h] of falls){
          if(y>412)continue;
          const w=round(3+h*.48);
          bloom(x,y,2*w,5,'#ff1840',.37+.41*light);
          px('#e01a3c',x-w,y,w*2);px('#ff9877',x-2,y,4);
          px('#ed1738',x,y,1,h);px('#fd6251',x,y+round((t*1.7+x)%1*h));
          const v=(t*1.3+x*.27)%1;
          px('#a61438',x+w-1,y,1,h*.42);px('#ff5146',x+w-1,y+v*v*h,1,2);
          px('#ee5d6955',x-5,y+h,11,1)
        }
        for(const [x,y] of [[546,291],[552,308],[559,298],[585,306],[593,281]]){
          px('#650d31',x-1,238,3,y-238);
          px('#ff9247',x-2,237,5);
          bloom(x,239,6,5,'#ff292b',.65);
          for(let i=238;i<y;i++)px(sin(i*.22-t*6+x)>0?scarlet:ruby,x,i);
          px('#ff7970',x,y+round((308-y)*((t*.89+x*.47)%1)**2),1,3)
        }
        bloom(580,236,66,22,'#ff0b37',.4+light*.54);
        bloom(578,256,34,46,'#ff2940',.11+light*.27);
        px('#fff6c7',569,236,21);
        if(q<.55)relic(t,p?a.fall**2:0,beat)
        for(let i=0;i<23;i++){
          const u=(t*.25+i*.618)%1;
          g.globalAlpha=sin(PI*u);px(i%2?rose:gold,580+sin(i*5+u)*22,234-u*43,1,2)
        }
        g.globalAlpha=1;g.drawImage(front.canvas,0,0);
        return canvas.canvas
      }
    }

  let detailed;
  function paint(ctx,t,focus,p){
    if(!detailed)detailed=highNave();
    ctx.drawImage(detailed(t,p,true),0,0,1600,900);
    g=frame;
    g.clearRect(0,0,W,H);
    g.globalAlpha=1-ease((p-.12)/.63);
    wordmark(focus);
    g.globalAlpha=1;
    ctx.save();ctx.scale(4,4);ctx.drawImage(frame.canvas,0,0);ctx.restore()
  }
  // Cut the lettering one row at a time. The lower edge stays flat ivory.
  const letters={
    B:['7c','36','33','33','33','36','3c','36','33','33','33','36','7c'],
    L:['78','30','30','30','30','30','30','30','30','30','31','33','7f'],
    O:['1c','36','63','63','63','63','63','63','63','63','63','36','1c'],
    D:['78','3c','36','33','33','33','33','33','33','33','36','3c','78'],
    E:['7f','33','31','30','32','36','3e','36','32','30','31','33','7f'],
    T:['ff','99','99','18','18','18','18','18','18','18','18','18','3c'],
    I:['f','6','6','6','6','6','6','6','6','6','6','6','f'],
    N:['67','62','72','72','7a','5a','5e','4e','4e','46','46','46','42'],
    G:['1d','37','63','61','60','60','6f','63','63','63','63','37','1d']
  };
  function wordmark(focus){
    for(const offset of [2,0]){
      let x=19;
      for(const ch of 'BLOODLETTING'){
        const w=ch==='T'?8:ch==='I'?4:7;
        for(let j=0;j<13;j++){
          const row=parseInt(letters[ch][j],16);
          for(let i=0;i<w;i++)if(row&(1<<(w-i-1))){
            const big=ch==='B'||ch==='G',y=57+2*j+offset;
            px(offset?'#55334a':focus==='seal'?'#fff6ce':j<10?'#ffe7b6':'#f6d39f',
               x+i*2,big?y-4+floor(j*8/13):y,2,big?3:2)
          }
        }
        x+=2*w+2
      }
    }
    for(const s of [-1,1]){
      px('#8a6b61',s<0?54:146,96,25);
      px('#e6af76',116+s*38,95,2,3)
    }
    // A single red drop between two tide lines.
    shape('#cf4843',115,27,120,36,119,40,115,42,111,40,110,36);
    px('#ff9568',113,35,1,3);px('#ffcc8f',114,38);
    for(const s of [-1,1]){
      px('#c6936a',115+s*10-2,39,5);
      px('#826361',115+s*16-2,37,5);
      px('#725664',115+s*12,34)
    }
  }
  return {paint}
})();
