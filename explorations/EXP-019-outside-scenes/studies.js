  // Three independent title studies. Cache the fixed masonry, sky and furniture.
  const studies=(()=>{
    const {cos,PI,hypot}=Math, tau=2*PI;
    const cache={},night='#0e1223',coal='#090d1a',copper='#93544a',honey='#edac65';
    const modes={'2':workshop,'4':chapel,'5':lamps};
    let mode=new URLSearchParams(location.search).get('title')||'2';
    function select(k){if(Object.hasOwn(modes,k)){mode=k;return true}}
    function paint(t,p){
      if(!Object.hasOwn(modes,mode))return false;
      if(!cache[mode]){
        const old=seed;
        seed=503+Number(mode);g=layer();px(night,0,0,W,H);
        const bg=g.canvas,animate=modes[mode]();
        for(let x=0;x<242;x++){
          g.globalAlpha=.98*ease((242-x)/92);
          px('#0f1528',x,0,1,H)
        }
        g.globalAlpha=1;
        for(let j=0;j<95;j++){
          const x=rand()*215,y=rand()*H;
          if(y<48||y>96)px('#59678677',x,y)
        }
        cache[mode]={bg,animate};g=frame;seed=old
      }
      const {bg,animate}=cache[mode];
      g.drawImage(bg,0,0);animate(t,p);return true
    }
    function halo(x,y,r,c,a=1){
      const prev=g.globalAlpha;
      for(let i=8;i>0;i--){
        g.globalAlpha=prev*a*(9-i)*.017;
        disc(c,x,y,round(r*i/8))
      }
      g.globalAlpha=prev
    }
    function dust(t){
      for(let i=0;i<46;i++){
        g.globalAlpha=.3+.27*sin(t*1.3+i);
        px(gleam,294+85*sin(i*94)+sin(t+i)*3,202-((i*17+t*3)%172))
      }
      g.globalAlpha=1
    }
    function ringAt(x,y,r,c,h=r){
      for(let i=0;i<r*8;i++)px(c,x+r*cos(i*PI/4/r),y+h*sin(i*PI/4/r))
    }
    function flame(x,y,t,s){
      halo(x,y,s*5,'#ff7533',.82);
      disc('#ff8c38',x,y,s,s+1);
      if(s>2){
        const tip=round(x+sin(t*4)*2);
        shape('#ffae3a',x-s,y,tip,y-2*s-2,x+s,y);
        shape(gleam,x-2,y,tip,y-round(1.5*s),x+2,y)
      }
      disc(gleam,x,y+1,Math.max(0,s-1),s)
    }
    function wall(){
      for(let y=0;y<180;y+=10)for(let x=145+(y%20);x<410;x+=24){
        px(pick(['#1b2035','#1d2438','#161c32','#191e32']),x,y,23,9);
        px('#333147',x,y,7+rand()*14)
      }
    }
    function workshop(){
      wall();
      // A recessed arched window looking across the strait.
      for(let y=15;y<=123;y++){
        const w=round(Math.sqrt(Math.max(0,45**2-Math.max(0,60-y)**2)));
        px(coal,284-w-6,y,2*w+13,1);
        const rgb=blend([27,45,78],[107,174,182],(y-16)/104);
        px('rgb('+rgb+')',284-w,y,2*w+1)
      }
      halo(278,57,35,'#bdeadc');disc('#fff0cb',278,57,18);
      for(let i=0;i<36;i++)px('#9dcbd466',242+rand()*63,64+rand()*22,rand()*19);
      for(let x=239;x<=329;x++){
        const y=round(90+sin(x*.16)*4+rand()*3);
        px('#39516c',x,y,1,108-y)
      }
      for(const [x,y,w] of [[287,83,4],[298,74,5],[307,87,3],[315,91,2]]){
        px(deep,x-w,y,2*w,107-y);
        shape(deep,x-w-1,y,x,y-4*w,x+w,y);
        px(ink,x,y-4*w-4,1,6);px(glow,x,y+3,1,4)
      }
      px('#345872',239,107,90,17);
      for(let i=0;i<115;i++)px(i%4?'#7199a2':'#f9d596',240+rand()*80,107+rand()*16,rand()*7);
      for(const x of [256,315])px(night,x,33,4,92);
      for(const y of [44,95])px(night,239,y,90,3);
      px(coal,229,124,112,9);px('#70839a',230,124,110,2);
      shape('#8bbfd524',240,95,300,96,375,166,288,169);
      // Copper feed lines and joints disappear behind a shelf.
      for(const x of [355,371,387]){
        px(coal,x-2,0,10,149);px('#61353b',x,0,6,149);px('#bb7653',x+1,0,1,147);
        for(const y of [34,66,124]){px('#442632',x-2,y,10,6);px(brass,x-2,y,10,2)}
      }
      px('#2a1d29',332,89,68,7);px(brass,332,89,68);
      for(let i=0;i<6;i++){
        const x=341+i*8,h=17+round(rand()*15);
        px(pick(['#603441','#354055','#523230']),x,89-h,7,h);
        for(const y of [91-h,84])px(brass,x,y,7)
      }
      // Desk, brass-bound ledger, loose plans and an open divider.
      for(let i=0;i<6;i++){
        const y=144+9*i;
        px('#48282c',158,y,250,9);px('#754135',158,y,250);
        for(let j=0;j<43;j++)px(pick(['#341e29','#67352d','#93513b']),170+rand()*230,y+rand()*7,rand()*14)
      }
      px('#211420',155,198,250,29);px('#8c4d37',155,198,250,2);
      for(const x of [213,312]){
        px('#44272c',x,203,95,20);px('#63342f',x,203,95);
        disc(ink,x+46,214,6,4);disc(brass,x+46,212,4,2);px(honey,x+44,211,4)
      }
      halo(254,139,77,'#f3662c',.8);
      for(let i=0;i<3;i++){
        const x=330+i*4,y=150-i*10;
        px(coal,x,y,61,11);px('#b47952',x+6,y+2,53,6);
        px('#693039',x,y,15,10);px(brass,x+3,y,2,10);px('#974638',x,y,61,2)
      }
      shape('#854733',253,184,268,156,320,158,345,185,283,193);
      shape('#d6945b',258,181,280,152,327,158,338,185,273,188);
      shape('#f5c47e',263,179,279,153,319,158,328,182);
      for(let i=0;i<7;i++)px('#9c6144',279,160+i*3,5+rand()*10);
      ringAt(306,170,11,copper,8);ringAt(306,170,7,copper,5);
      path(copper,302,175,307,162,313,174,297,168,315,168,302,175);
      path(gold,348,181,356,157,372,176);path(ink,349,182,357,158,373,177);
      disc(brass,356,157,4);disc(gold,355,156,2);
      // Lamp cage, pierced cap and loop.
      disc(coal,246,166,26,4);ringAt(247,103,13,brass);
      shape(coal,227,119,244,101,250,101,267,119);
      px(coal,229,118,37,46);px('#9c462d',234,120,27,36);
      for(const y of [117,157,162]){
        px('#562b2a',226,y,43,4);px(gold,227,y,39);px(gleam,234,y,8)
      }
      path(honey,230,115,244,104,250,104,262,114);
      for(const x of [231,262])px(brass,x,121,2,35);
      for(let y=0;y<40;y++){
        g.globalAlpha=.94*(1-ease((y-18)/22));px(night,330,y,70)
      }
      g.globalAlpha=1;
      return (t,p)=>{
        const power=ease(p*2);
        flame(247,141,t,7+round(sin(t*4)+power*3));
        path('#51252b',233,121,260,155);path('#51252b',260,121,233,155);
        for(let i=0;i<3;i++){
          const q=(t*.22+i*.29)%1;
          px(rose,356+i*16,36+48*q,2,4)
        }
        for(const [x,y,k] of [[306,170,.13],[356,157,.32],[366,116,.47]]){
          const a=ease((p-k)*5);halo(x,y,26,glow,a);
          if(a>.5)disc(gleam,x,y,2)
        }
        dust(t)
      }
    }
    function chapel(){
      wall();
      const cx=302,cy=79;
      for(const s of [-1,1]){
        const x=cx+84*s;
        px(coal,x-14,0,29,177);
        for(let j=-2;j<=2;j++){
          px('#292b46',x+5*j,0,4,171);px('#48435c',x+5*j-s,0,1,168)
        }
        for(const y of [31,37,149,156,163]){
          px('#393349',x-17,y,35,5);px('#776171',x-17,y,35)
        }
        for(let i=0;i<3;i++)path('#49435b',x-s*i*4,66,x-s*(16+i*4),25,x-s*(48+i*4),-2)
      }
      halo(cx,cy,98,'#526dce',.7);
      disc(coal,cx,cy,69);
      for(const r of [68,66,61,57,55])ringAt(cx,cy,r,r===61?brass:'#52506c');
      // Leaded rose. Draw the panes as integer polygons between concentric rings.
      const pt=(a,r)=>[round(cx+r*cos(a)),round(cy+r*sin(a))];
      for(let i=0;i<24;i++){
        const a=i*tau/24,b=a+tau/24,m=(a+b)/2;
        const tone=i%2?'#467894':'#374679';
        shape(tone,...pt(a,32),...pt(m,23),...pt(b,32),...pt(m,53));
        shape(i%2?'#78b6bc':'#b04f57',...pt(a,37),...pt(m,52),...pt(a,53),...pt(a-.11,52));
        shape(i%2?'#9c354f':'#673354',...pt(m,10),...pt(a,30),...pt(m,24),...pt(b,30));
        path(coal,...pt(m,10),...pt(a,32),...pt(m,53),...pt(b,32),...pt(m,10));
        path(coal,...pt(a,32),...pt(m,23),...pt(b,32));
        path('#dfac74',...pt(m,26),...pt(m,34));
        disc(gold,...pt(a,55),1);disc(i%2?gold:ice,...pt(m,40),2);
        if(i%2===0){
          disc('#354d70',...pt(a,63),3);disc(gold,...pt(a,63),1)
        }
      }
      for(let i=0;i<12;i++){
        const a=i*tau/12;
        shape('#ec965c',...pt(a,6),...pt(a-.19,12),...pt(a,20),...pt(a+.19,12))
      }
      disc(wine,cx,cy,9);ringAt(cx,cy,9,gold);disc('#ffcb7e',cx,cy,5);
      px(ivory,cx-1,cy-6,3,13);px(ivory,cx-5,cy,11);
      // Flagstones, stained light and the altar.
      px('#16182e',140,172,270,54);
      for(let i=-6;i<=6;i++)line('#373048',cx+21*i,172,cx+59*i,225);
      for(const y of [177,185,198,217])px('#353047',164,y,248);
      const panes=[];
      for(let i=0;i<320;i++){
        const v=rand()*tau,r=rand()*68;
        const radius=20+abs(r)*.72;
        panes.push([cx+radius*cos(v),207+radius*sin(v)*.23,
          sin(v*12)>.15?'#8cd7ce':radius>35?'#dc5153':'#e4a062'])
      }
      for(let i=0;i<3;i++){
        const w=67-10*i,y=187-6*i;
        px('#26223b',cx-w,y,2*w,6);px('#70607b',cx-w,y,2*w)
      }
      px(coal,267,153,71,22);px('#44394e',271,154,63,18);
      for(let x=274;x<335;x+=9)px('#272339',x,156,6,16);
      px(ink,261,149,83,6);px('#8c6a72',261,149,83,2);
      px(wine,293,151,19,25);shape(wine,293,175,302,183,311,175);
      path(gold,302,157,306,164,302,170,298,164,302,157);
      const candles=[[276,141],[270,136],[328,137],[335,143],[244,164],[250,169],[351,167],[358,162]];
      for(const [x,y] of candles)px('#b68a74',x-1,y,3,y<150?149-y:175-y);
      return (t,p)=>{
        const rise=ease(p*1.65);
        for(const s of [-1,1]){
          g.globalAlpha=.04+.09*rise;
          shape('#96cbfc',cx+s*29,76,cx+s*56,78,cx+s*104,215,cx+s*63,211)
        }
        for(const [x,y,c] of panes){
          g.globalAlpha=.22+.1*sin(x+t)+rise*.38;px(c,x,y,5,2)
        }
        g.globalAlpha=1;
        for(let i=0;i<12;i++){
          const a=tau*i/12;
          const u=p?rise:(t*.19+i%3*.065)%1;
          const r=p?52-50*u:12+37*u;
          for(const s of [-1,1]){
            const at=d=>pt(a+s*.13*ease((d-22)/14),d);
            path('#ca6552',...at(49),...at(34),...at(22),...at(11));
            disc(gleam,...at(r),1)
          }
        }
        halo(cx,cy,31+round(rise*55),glow,.44+rise);
        if(rise>.5)disc(gleam,cx,cy,round((rise-.5)*19));
        for(const [x,y] of candles)flame(x,y-3,t+x,1);
        dust(t)
      }
    }
    function lamps(){
      // An almost empty estuary. Reflections sampled from the far bank.
      for(let y=0;y<120;y++){
        const rgb=blend([15,22,45],[99,148,153],(y/120)**1.6);
        px('rgb('+rgb+')',0,y,W)
      }
      for(let i=0;i<155;i++)px(pick([slate,glass,ice]),rand()*400,rand()*90);
      halo(329,65,58,'#afe1d6');
      disc('#ffedbe',329,65,26);
      for(let i=0;i<55;i++)px('#93b7bd66',238+rand()*152,54+rand()*38,rand()*40);
      ridge([0,65,190,78,241,63,266,85,290,79,333,99,376,72,401,60],'#405977',3);
      ridge([0,74,215,72,260,100,275,95,301,106,340,96,379,87,401,82],'#273958',3);
      bridge(311,101,5,12,stone);
      for(const [x,y,w,h] of [[352,82,4,18],[346,89,3,10],[364,80,5,27],[375,93,3,15]])
        tower(x,y,w,h,118,false);
      ridge([0,95,211,86,244,104,268,116,325,117,348,106,376,101,402,99],deep,3);
      const shore=layer();shore.drawImage(g.canvas,0,0);
      for(let y=118;y<225;y++){
        const d=y-118;
        px('rgb('+blend([52,86,106],[12,19,37],d/98)+')',0,y,W);
        g.globalAlpha=.53*(1-d/108);
        g.drawImage(shore.canvas,0,117-d,W,1,round((rand()-.5)*(6+d*.4)),y,W,1);
        g.globalAlpha=1
      }
      for(let i=0;i<1100;i++){
        const x=rand()*400,y=118+rand()*107;
        px(pick(['#10182b88','#60939b55','#17223799']),x,y,rand()*(y-72)*.13)
      }
      const posts=[[251,177,13],[325,153,8],[286,136,5],[307,125,3],[339,120,2]];
      const links=[];
      for(let i=0;i<posts.length-1;i++){
        const [x,y,r]=posts[i],[X,Y,R]=posts[i+1],points=[];
        for(let j=0;j<=abs(X-x);j++){
          const q=j/abs(X-x),u=x+q*(X-x),v=(y-3*r)*(1-q)+(Y-3*R)*q+sin(q*PI)*r*(i===0?1.42:.88);
          points.push([u,v]);px(coal,u,v,2,2);if(j%3)px('#99735d',u,v)
        }
        links.push(points)
      }
      for(const [x,y,r] of posts.slice().reverse()){
        const v=y-4*r;
        disc(night,x,y,r+4,2);ringAt(x,y,2*r,slate,3);
        px(coal,x-r,v,2*r+1,4*r);
        px('#28334a',x-r+1,v,r,4*r);px(slate,x-r+1,v,1,4*r);
        for(let i=0;i<r*3;i++)px(stone,x-r+rand()*r*1.5,v+rand()*4*r,rand()*r*.5);
        px(coal,x-r-3,v,2*r+7,round(.62*r));px(brass,x-r-3,v,2*r+7);
        px('#553441',x-r,v+r,2*r,2);px(gold,x-r,v+r,r);
        const top=v-2*r;
        ringAt(x,top-r,r*.45,brass);
        px(ink,x-r,top,2*r+1,2*r);
        px('#3b3a48',x-r+2,top,2*r-3,2*r-2);
        shape(coal,x-r-3,top+1,x,top-r,x+r+3,top+1);
        path(brass,x-r-3,top,x,top-r,x+r+3,top);
        px(gold,x-r-3,top,2*r+6)
      }
      return (t,p)=>{
        const step=p?ease(p/.72)*4:(t*.38)%5;
        for(let i=0;i<links.length;i++){
          const q=step-i;
          if(q<0||q>=1)continue;
          const line=links[i],[x,y]=line[floor(q*line.length)];
          halo(x,y,9,red);px(rose,x,y,2,2)
        }
        posts.forEach(([x,y,r],i)=>{
          const power=p?(i?ease((step-i+.8)/.8):1-ease(step)) :
            i===0?.92+.08*sin(t*3)-.3*ease(step):.48*Math.max(0,1-abs(step-i)*2);
          if(power<=0)return;
          const v=y-5*r;
          g.globalAlpha=power;
          halo(x,v,r*5,'#ff6c32');
          px('#db582a',x-r+2,v-r+2,2*r-3,2*r-4);
          flame(x,v,t,Math.max(1,round(r*.52)));
          for(const s of [-1,1])px('#542c31',x+s*round(.65*r),v-r+1,1,r*2-2);
          for(let j=0;j<3*r;j++){
            const z=sin(j*43+t*2);
            g.globalAlpha=power*(1-j/(3*r));
            px(j%4?rose:gleam,x+z*r*.9-r*.36,y+4+j,2+abs(z)*r*.87)
          }
          g.globalAlpha=1
        });
        for(let i=0;i<90;i++){
          g.globalAlpha=.28+.26*sin(i+t*2);px(ice,280+sin(i*53)*111,121+i,2+i%7)
        }
        g.globalAlpha=1
      }
    }
    return {paint,select}
  })();
