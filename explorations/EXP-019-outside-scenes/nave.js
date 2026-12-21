    // Low camera at the foot of the stairs. All geometry on the 400 x 225 board.
    function nave(){
      const hall=g,rays=layer(),facade=layer(),light=layer(),frameEdge=layer();
      const black='#09091a',blue='#283253',ash='#59516b',edge='#ad8285',peach='#ffca8a';
      const random=(n)=>floor(rand()*n);
      const point=(x,y,a,w,h)=>[round(x+w*cos(a)),round(y+h*sin(a))];
      function rough(x,y,w,h,n,palette){
        for(let i=0;i<n;i++)px(pick(palette),x+random(w),y+random(h),random(3)+1)
      }
      function rock(x,y,r){
        const h=round(r*.79),u=round(r*.32);
        shape('#121126',x-r,y,x-r+u,y-h+2,x+u,y-h,x+r,y-1,x+r-1,y+1);
        shape('#36304c',x-r,y,x-r+u,y-h+2,x+u,y-h,x,y-3);
        path('#796077',x-r,y-2,x-r+u,y-h+2,x+u,y-h);
        px(black,x-r,y+1,r*2)
      }
      function ivy(x,y,n){
        for(let j=0;j<n;j++){
          const v=y+random(8)-4,u=x+random(10)-5;
          px(pick(['#1c2533','#101725','#3b4852']),u,v,3,2);
          px(pick(['#768271','#646966','#988264','#485865']),u,v,2)
        }
      }
      function arch(x,y,r,h,tone){
        // Gothic archivolt, inlaid ribs catching the light at the spring.
        for(const s of [-1,1]){
          for(let i=0;i<=h;i++){
            const a=1-i/h,q=round(r*Math.sqrt(1-a*a*.76)-r*.49*a);
            const u=x+s*q,v=y-h+i;
            px(black,u-2,v,5);px(tone,u,v,2);px('#68526b',u+s*3,v);
            if(i%6===0)px(ash,u-1,v,4)
          }
        }
      }
      function pillar(x,y,b,w,lit){
        const l=x-w,r=x+w;
        px(black,l,y,2*w+1,b-y);
        for(let i=l+1;i<=r;i+=3){
          px(i<x?'#20213c':'#443851',i,y,2,b-y);
          px(i<x?blue:ash,i,y,1,b-y)
        }
        px(lit?edge:ash,r,y,1,b-y);
        for(let j=y+8;j<b;j+=11+random(9))px('#100f2555',l,j,2*w+1);
        for(const [v,d] of [[y-4,3],[y,2],[y+3,1],[b-8,1],[b-5,2],[b-2,3]]){
          px(black,l-d,v,2*(w+d)+1,3);
          px(ash,l-d,v,2*(w+d)+1);px(lit?peach:edge,x,v,w+d);
          px('#49364e',x,v+1,w+d)
        }
        rough(l,y,2*w,b-y,w*3,['#24203988','#b18c8122'])
      }
      function lancet(x,y,h,w){
        shape('#17172e',x-w,y+h,x-w,y+w,x,y-2,x+w,y+w,x+w,y+h);
        for(let j=0;j<h;j++){
          const r=Math.min(w-1,round(j*.65));
          px('rgb('+blend([43,51,86],[160,99,126],j/h)+')',x-r,y+j,2*r+1)
        }
        px('#13152e',x,y+5,1,h-5);
        path('#191930',x-w,y+6,x,y+11,x+w,y+6)
      }
      // Far gallery, clerestory and a breach in the east wall.
      for(let j=0;j<180;j++)px('rgb('+blend([12,14,35],[51,64,92],j/170)+')',0,j,W);
      halo(251,98,86,'#577eae',.62);
      shape('#12162e',0,0,140,0,192,67,221,103,226,171,0,203);
      for(const [x,y,w] of [[71,11,36],[124,22,27],[170,44,20],[203,60,13],[225,74,8]]){
        lancet(x,y,54,w*.32|0);
        arch(x,y+20,w,49,'#2c2946');
        line('#4d4058',x-w,y+62,x+w,y+53);
        for(let i=x-w;i<x+w;i+=4)px('#100f26',i,y+49+round((x+w-i)*.23),2,10);
        arch(x,y+98,w,40,'#302a46')
      }
      // The moon shows through a collapsed arch, behind its still-standing tracery.
      for(let j=0;j<73;j++){
        const w=round(Math.sqrt(Math.max(0,1-((j-45)/45)**2))*37);
        px('rgb('+blend([35,35,73],[173,93,121],j/72)+')',254-w,j+6,2*w+1)
      }
      halo(251,39,40,'#e66e82',.69);
      for(let i=-14;i<=14;i++){
        const w=round(Math.sqrt(196-i*i));
        px('rgb('+blend([255,194,156],[248,98,110],(i+14)/28)+')',251-w,39+i,2*w+1)
      }
      ringAt(251,39,14,'#ffb99b');
      rough(244,32,14,14,28,['#c6566244','#ffcc9933']);
      for(let j=0;j<26;j++)px('#d8959b77',225+random(36),41+random(9),random(22));
      for(let i=0;i<80;i++){
        const x=214+i,y=round(68-abs(35-i)*.44+rand()*4);
        px('#22213d',x,y,1,102-y);
        if(i%7===0)px('#1b1c33',x,y-5,2,9);
        if(i%3===0)px('#c08994',x,y,2)
      }
      for(let i=0;i<5;i++)lancet(231+i*12,66-i,29,5);
      arch(253,58,35,53,'#493450');
      pillar(221,57,151,3,true);
      pillar(194,72,158,4,true);
      pillar(148,44,166,8,false);
      for(const [x,y,r,h] of [[170,69,23,64],[207,72,13,39],[248,64,29,65],[300,39,12,61],[116,45,29,53]]){
        arch(x,y,r,h,'#40334b')
      }
      for(const [x,y,end] of [[148,43,213],[194,72,269],[221,55,280],[194,72,142],[289,36,322]]){
        for(let i=0;i<4;i++)path(i===1?'#655066':'#28243b',x+i,y,x+i+round((end-x)*.13),round(y*.51),x+i+round((end-x)*.46),round(y*.16),end+i,-7)
      }
      pillar(390,42,162,8,true);
      // The rose is seen obliquely. Missing panes leave dark gaps.
      const cx=345,cy=34;
      const pt=(v,r)=>point(cx,cy,v,r*.81,r);
      disc('#0c0e20',cx,cy,44,55);
      for(const r of [45,47,50,54])ringAt(cx,cy,round(r*.81),r===47?edge:ash,r);
      const glass=['#3e92b3','#d14369','#ed855c','#6557a3','#78d3d8','#ea5974'];
      for(let i=0;i<16;i++){
        const a=i*PI/8;
        const cell=(c,...args)=>{
          const pts=args.map(([v,r])=>pt(a+v,r)).flat();
          shape(c,...pts);path('#16142a',...pts,...pts.slice(0,2))
        };
        if(i!==7&&i!==9){
          cell(glass[i%6],[0,44],[-.19,41],[-.19,24],[0,30],[.19,24],[.19,41]);
          cell(glass[(i+4)%6],[0,43],[-.12,38],[0,31],[.12,38]);
          disc('#ffdd99',...pt(a,39),1)
        }
        cell(i%2?'#e24664':'#965899',[0,4],[-.19,19],[0,34],[.19,19]);
        cell(i%2?'#ff9382':'#9ad9d3',[0,11],[-.12,19],[0,29],[.12,19]);
        line('#ffcb84',...pt(a,4),...pt(a,15));
        disc('#fee095',...pt(a+.196,23),1)
      }
      ringAt(cx,cy,6,peach,8);disc('#ffb879',cx,cy,3,5);
      path(black,307,28,320,35,314,42,324,46,319,51,325,57);
      halo(cx,cy,47,'#f65369',.42);
      for(let i=0;i<350;i++)px('#7daed828',169+rand()*230,99+rand()*54,1+rand()*7);
      for(let i=0;i<68;i++){
        const x=rand()*202+190,y=rand()*102+43;
        px(i%5?'#3444644a':'#90668155',x,y,2+rand()*5)
      }
      // Shafts are cached separately from the altar that occludes them.
      g=rays;
      for(const [x,y,X,Y,w,c,k] of [
        [329,41,144,151,16,'#67caef',.19],[324,42,183,142,6,'#ffe5ac',.38],
        [320,49,213,133,3,'#ffc299',.37],[341,48,226,163,17,'#fd5d91',.25],
        [338,54,237,161,4,'#ff85a2',.47],[354,59,273,163,13,'#5ac7f3',.49],
        [361,50,307,155,9,'#b78bff',.25],[370,50,336,161,6,'#ff5e85',.4],
        [326,52,138,163,2,'#c8f2ff',.18]]){
        for(let j=y;j<=Y;j++){
          const f=(j-y)/(Y-y),u=x+f*(X-x),b=w*(.56+f*1.5);
          g.globalAlpha=k*ease(f*9)*(1-.64*f)*ease((1-f)*4);
          px(c,u-b,j,b*2);px(c,u-b*.47,j,b*.82)
        }
      }
      g.globalAlpha=1;
      // Sloping stair noses and coloured projections share the same perspective.
      g=facade;
      const steps=[151,155,160,166,173,181,190,200,212,225];
      const slope=x=>round((284-x)*.048);
      const run=[];
      const bend=[276,271,244,253,218,222,180,188,128,91];
      function trail(x,y,u,v,r){
        const n=Math.max(1,abs(u-x),abs(y-v));
        for(let j=0;j<n;j++)run.push([round(x+(u-x)*j/n),round(y+(v-y)*j/n),r])
      }
      for(let j=0;j<steps.length-1;j++){
        const y=steps[j],h=steps[j+1]-y,left=201-j*14;
        for(let x=left;x<400;x++){
          const v=y+slope(x),n=round(h*.42);
          px(pick(['#151329','#18152b','#1c182e']),x,v,1,h);
          if(random(6)===0)px('#34314c',x,v+h-2,random(3)+1);
          px(pick(['#35304b','#383149','#322e48']),x,v,1,n);
          px(pick([ash,'#795b71','#473e58']),x,v+n);
          if(x%34===j||random(80)===0)px(black,x,v,1,n+1);
          if(random(18)===0)px('#262239',x,v+n+1,1,2);
          const k=x+j*10+round(1.4*sin(x*.7+y)+2*rand());
          const c=k<259?'#4c8cb1':k<281?'#de4d75':k<298?'#fba65f':k<318?'#9f72bf':k<338?'#4cc3e6':'#dd507b';
          if(k>241&&k<354&&sin(k*.37+j*.45) > -.73&&sin(k*.13-j*.8)>-.82){
            g=light;
            g.globalAlpha=.42+rand()*.54;
            px(c,x,v,1,n);px(k%5?c:ivory,x,v+n);
            g.globalAlpha=.23;px(c,x-2,v,6,n+2);
            g.globalAlpha=1;
            g=facade
          }
        }
        const m=bend[j],u=bend[j+1],r=j<5?1:2;
        trail(m,y+slope(m),u,y+slope(u)+round(h*.42),r);
        trail(u,y+slope(u)+round(h*.42),u,y+h+slope(u),r);
        rock(left,y+slope(left),random(8)+4);
        ivy(left+9,y+slope(left),6)
      }
      for(let j=0;j<65;j++){
        const u=195+random(158),v=153+random(72);
        px('#96849a55',u,v,random(7)+2);
        if(j%4===0)px('#08081788',u,v+1,4)
      }
      const lamps=[];
      function votives(x,y,n){
        for(let i=0;i<n;i++){
          const u=x+i*3,v=y+random(3),h=random(7)+3;
          px('#82444a',u,v-h,2,h);px(peach,u,v-h,1,h);lamps.push([u,v-h-1])
        }
      }
      // Broken baldachin, smaller at the top of the flight.
      for(const [x,y,w] of [[232,128,5],[251,100,4],[259,88,3],[269,86,3],[322,94,3],[329,105,4],[342,113,5],[357,128,4]]){
        pillar(x,y,151,w,true);
        shardCap(x,y,w)
      }
      function shardCap(x,y,w){
        shape('#413950',x-w-1,y-5,x-w,y-10,x+2,y-7,x+w,y-8,x+w+1,y-5);
        path('#d4a295',x-w,y-10,x+2,y-7,x+w,y-8)
      }
      for(const s of [-1,1]){
        const u=295+26*s,v=s<0?85:93;
        for(let j=0;j<7;j++){
          const x=u+s*j;
          path(j===0?peach:j===6?edge:j%2?blue:black,x,v,x-4*s,v-10,x-12*s,v-18)
        }
      }
      for(let i=0;i<6;i++)ivy(258+i*3,89-i*4,10);
      for(let i=0;i<5;i++)ivy(328+i*2,92+i*3,9);
      for(let i=0;i<33;i++)rock(pick([200,334])+random(41),144+random(10),random(6)+2);
      path(ash,202,150,222,119,227,123,210,151);
      shape('#25203a',197,148,215,117,226,121,209,149);
      line('#a48282',215,117,225,121);
      line(ash,220,122,204,148);
      // Carved altar front with a sheared right corner.
      px(black,251,127,68,24);
      for(let i=0;i<7;i++){
        const x=255+9*i;
        px('#453149',x,128,8,21);
        shape('#1a142b',x+1,147,x+1,135,x+4,131,x+6,135,x+6,147);
        px(edge,x,128,1,17)
      }
      px(ash,247,149,74,2);px('#754659',250,147,69);
      shape('#382c47',245,125,257,120,326,120,321,126,308,129,245,130);
      path(edge,246,125,257,120,326,120);px('#ffb990',246,125,72);
      px('#7b5260',245,127,66);
      path(coal,312,122,305,125,307,130,300,136);
      for(let i=0;i<13;i++)ivy(322-i,122+i*2,6);
      ringAt(285,138,7,edge,8);
      for(let i=0;i<8;i++)line(brass,285,138,...point(285,138,i*PI/4,6,7));
      disc(black,285,138,3);
      shape('#802c3a',266,118,305,118,297,124,275,124);
      path(honey,266,118,274,123,297,123,305,118);
      disc(gleam,286,118,20,2);disc('#b11236',286,118,18,1);
      for(const [x,y,n] of [[218,153,4],[235,138,4],[253,122,4],[311,120,3],[336,147,5],[229,151,2],[325,150,3]])votives(x,y,n);
      for(let i=0;i<42;i++){
        const x=245+random(64),y=128+random(19);
        px(i%2?'#a0706b44':'#32243c66',x,y,random(3)+1)
      }
      path('#ffdfab',266,118,274,121,293,121,304,118);
      path('#4b2337',300,127,306,128,302,131,308,136);
      for(const x of [257,264,308,315]){
        px('#b07269',x,129,1,14);px('#f4bf7a',x,129,1,3)
      }
      // Silhouettes of disused pews, torn pennants and slack iron chains.
      g=frameEdge;
      function chain(x,y,u,v,d){
        const n=round(hypot(u-x,v-y)/4);
        for(let j=0;j<n;j++){
          const q=j/n,a=x+(u-x)*q,b=y+(v-y)*q+d*sin(q*PI);
          ringAt(a,b,j%2?2:1,black,2);px('#3a3048',a,b-2)
        }
      }
      chain(-5,2,84,-6,22);chain(-8,16,72,-6,27);
      chain(406,37,377,143,5);
      for(const x of [0,21,49]){
        px('#080b18',x,0,7,178);px('#191c31',x+5,0,2,178)
      }
      shape('#35162d',102,0,127,0,127,55,122,42,116,62,110,41,104,46);
      px('#683043',106,0,1,39);px('#773244',124,0,1,41);
      for(let j=0;j<8;j++)line('#946347',115,16,...point(115,16,j*PI/4,7,10));
      for(const [x,y,s] of [[0,144,1],[400,137,-1]]){
        for(let i=0;i<2;i++){
          const u=x+s*i*47,v=y+i*24;
          shape(black,u,v,u+s*60,v+15,u+s*60,v+55,u,v+72);
          for(const k of [0,3,7])line(k?'#231c34':'#60405a',u,v+k,u+s*60,v+15+k);
          const a=u+s*57;
          pillar(a,v+13,v+57,3,false);
          shape(black,a-5,v+12,a,v+1,a+5,v+12);
          line(ash,a,v+1,a+4,v+11)
        }
      }
      for(let i=0;i<4;i++){
        const a=327+i*20,v=179-i*6;
        path('#271d36',a,v+28,a+1,v+7,a+6,v,a+11,v+3,a+11,v+26);
        line('#181528',a+13,v+4,a+13,v+30)
      }
      for(let i=0;i<11;i++)ivy(348+i*5,172-i*2,8);
      for(let j=0;j<34;j++){
        const x=random(115);
        rock(x,205+random(15),random(11)+3);
        ivy(x,201+random(13),10)
      }
      for(let j=0;j<17;j++){
        const x=284+random(115);
        rock(x,224-round((x-284)*.28)+random(9),random(10)+4)
      }
      for(let j=0;j<40;j++)px('#171528',random(190),214+random(11),random(45));
      // Keep the menu in the shadow of the west gallery.
      for(let x=0;x<247;x++){
        for(let y=0;y<H;y++){
          const v=ease((y-125)/98);
          const shadow=ease((242-x)/66)*(.92-.52*v)*(.62+.38*ease(y/38));
          const titleShade=ease((229-x)/24)*ease((y-35)/21)*ease((110-y)/20);
          g.globalAlpha=Math.max(shadow,.88*titleShade);
          px('#090f23',x,y)
        }
      }
      for(let y=0;y<27;y++){
        for(let x=295;x<W;x++){
          g.globalAlpha=.96*ease((x-299)/29)*(1-ease((y-15)/12));
          px('#101123',x,y)
        }
      }
      for(let y=174;y<211;y++){
        for(let x=54;x<176;x++){
          g.globalAlpha=.88*ease((y-174)/12)*ease((211-y)/12)*ease((x-54)/24)*ease((176-x)/20);
          px('#0a0f23',x,y)
        }
      }
      g.globalAlpha=1;g=hall;
      return (t,p)=>{
        const a=offering(t,p),q=a.phase;
        const bloom=ease((q-.54)/.17)*(p?1:1-ease((q-.8)/.2));
        const strength=.57+.07*sin(t*1.5)+.35*bloom;
        halo(cx,cy,46,'#ff8865',strength*.7);
        g.globalAlpha=strength;g.drawImage(rays.canvas,0,0);
        g.globalAlpha=1;g.drawImage(facade.canvas,0,0);
        g.globalAlpha=.44+.07*sin(t*1.5)+.28*bloom;g.drawImage(light.canvas,0,0);
        g.globalAlpha=1;
        // Shafts also skim the top of the broken canopy.
        g.globalAlpha=.14+.35*bloom;g.drawImage(rays.canvas,0,0);g.globalAlpha=1;
        for(let i=0;i<105;i++){
          const f=(i*.618+t*.06)%1;
          g.globalAlpha=(.3+.29*sin(i*33+t))*sin(PI*f);
          px(i%3?gleam:ice,321-f*125+45*sin(i*78)+sin(t+i)*3,38+f*111)
        }
        g.globalAlpha=1;
        for(const [x,y] of lamps){
          halo(x,y,7,'#ff8029',.8+.19*sin(t*4+x));
          px(glow,x,y-1,1,2);px(gleam,x,y+round(sin(t*3+x)*.65))
        }
        for(let i=0;i<run.length;i++){
          const [x,y,w]=run[i],f=sin(.36*i-t*4);
          const flash=ease((q-.55)*4-i/run.length*.46)*(p?1:1-ease((q-.8)*5));
          px('#580e30',x-w,y,2*w+1,2);
          px('#b5193b',x-w,y,w*2);
          if(f>-.55)px(f>.89?ember:scarlet,x,y);
          if(flash>.3)px('#ff5644',x-1,y);
          if(i%6===0){
            g.globalAlpha=.12+.1*flash;disc('#fb1744',x,y,w*4,2);g.globalAlpha=1
          }
          if(y>185&&f>.57)px('#ee435977',x-3,y+1,4);
          if(f>.9&&i%7===0)px('#d5284c66',x-3,y+2,7)
        }
        for(const [x,y] of [[270,133],[276,151],[293,144],[297,151]]){
          px('#620d31',x-1,119,2,y-119);
          for(let i=119;i<y;i++)px(sin(i*.44-t*6)>0?scarlet:ruby,x,i);
          const v=(t*.8+x*.32)%1;
          px(rose,x,y+round((151-y)*v*v),1,2)
        }
        halo(286,103,22,'#ee1040',.39+.27*bloom);
        for(let i=0;i<8;i++){
          const v=i*tau/8+t*.2;
          g.globalAlpha=.62+.35*a.beat;
          px(i%2?scarlet:peach,...point(286,103,v,10,10))
        }
        g.globalAlpha=1;
        halo(286,117,29,'#ff1635',.55+.43*a.light);
        px(ember,274,118,24);px(gleam,282,118,9);
        const r=q<.55?5:p?0:round(5*ease((q-.59)/.21));
        if(r){
          const y=round(102+sin(t*2)+15*(a.fall**4)*(q<.55));
          jewel(286,y,r,a.light);
          px(ember,286,y-13,1,6)
        }
        for(let i=0;i<13;i++){
          const z=(t*.28+i*.618)%1;
          g.globalAlpha=sin(PI*z);px(i%2?rose:gold,286+sin(i*5+z)*13,117-z*24)
        }
        g.globalAlpha=1;g.drawImage(frameEdge.canvas,0,0)
      }
    }
