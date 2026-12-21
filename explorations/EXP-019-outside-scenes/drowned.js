    // Two cached exposures share a waterline. The second contains only emitted light.
    function drowned(){
      const skyline=g,lit=layer(),near=layer(),reflection=layer();
      const x=319,y=80,lake=119,altar=246;
      const trim='#74546a',edge='#c47770',blue='#334265',shadow='#0c1021';
      function band(c,r,h){px(c,x-r,h,r*2+1)}
      for(let v=0;v<lake;v++){
        px('rgb('+blend([12,17,37],[74,105,144],(v/lake)**1.7)+')',0,v,W)
      }
      for(let i=0;i<193;i++)px(pick([slate,glass,'#415578']),rand()*W,rand()*92);
      // The lower half of the moon is veiled by layers of mist.
      halo(260,57,83,'#b82849',.94);
      for(let j=-36;j<=36;j++){
        const r=round(Math.sqrt(36*36-j*j));
        const rgb=blend([254,125,94],[140,34,69],(j+36)/72);
        px('rgb('+rgb+')',260-r,j+57,2*r+1)
      }
      for(let i=0;i<50;i++){
        const a=rand()*tau,r=rand()*28;
        disc('#9c2b471f',260+cos(a)*r,57+sin(a)*r,round(rand()*6),round(rand()*4))
      }
      ringAt(260,57,36,'#ff9b78');ringAt(260,57,40,'#a35467');
      for(let i=0;i<32;i++){
        const a=i*tau/32,r=i%4?42:45;
        line(i%4?'#d56c68':'#ffc386',260+cos(a)*40,57+sin(a)*40,260+cos(a)*r,57+sin(a)*r)
      }
      for(const [u,v,w] of [[206,46,34],[284,65,24],[239,77,41],[362,54,40],[376,84,60]]){
        for(let i=0;i<52;i++){
          const dx=(rand()-.5)*w*2;
          px(i%7?'#30345288':'#a4768766',u+dx-8,v+rand()*4-9*rand()*(1-abs(dx)/w),rand()*22,1+rand())
        }
      }
      ridge([0,95,190,70,225,88,234,83,260,98,298,87,370,90,401,65],'#444161',3);
      ridge([0,91,197,79,232,98,247,93,281,108,355,102,401,84],'#282d50',3);
      for(let i=0;i<175;i++)px('#77859a44',168+rand()*236,97+rand()*22,rand()*43);
      // Broken arcades vanish below the surface, leaving only the tops of their arches.
      for(let u=200;u<414;u+=16){
        const h=round(108+3*sin(u*3));
        px('#171e38',u,h,16,3);
        for(let j=0;j<16;j++){
          const rise=round(8-Math.sqrt(64-(j-8)**2));
          px('#171e38',u+j,h+2,1,rise+1)
        }
        px('#141a32',u-2,h-4,5,22);px(blue,u-2,h-4,1,22);px(trim,u-2,h-4,5)
      }
      const windows=[];
      function lancet(u,v,w,h){
        shape(coal,u-w-1,v+h,u-w-1,v+w,u,v-3,u+w+1,v+w,u+w+1,v+h);
        for(let i=-w;i<=w;i++){
          const a=v+abs(i)*2;
          px(i===0?'#b04e50':'#752b48',u+i,a,1,v+h-a)
        }
        windows.push([u,v,w,h])
      }
      function spire(u,v,w,h){
        px(shadow,u-w,v,2*w+1,lake-v);
        px('#222942',u-w,v,w,lake-v);
        px(trim,u-w,v,1,lake-v);
        shape(coal,u-w-2,v,u-3,v-h+15,u,v-h,u+3,v-h+15,u+w+2,v);
        path(edge,u-w-2,v-1,u-3,v-h+15,u,v-h);
        line(blue,u,v-h,u+1,v-2);
        px(shadow,u,v-h-6,1,9);px(trim,u-2,v-h-3,5);px(gold,u,v-h-6);
        for(const s of [-1,1]){
          const a=u+s*w;
          shape(coal,a-2,v+2,a,v-13,a+2,v+2);
          px(ink,a-1,v,3,lake-v);px(s<0?trim:blue,a-1,v,1,lake-v);
          px(blue,a-2,v+3,5,2);px(edge,a-2,v+3,3)
        }
        for(let j=v;j<lake;j+=22){
          px(coal,u-w-2,j,2*w+5,3);px(trim,u-w-2,j,2*w+4);
          if(j+7<lake)for(const i of w>=8?[-3,3]:[0])lancet(u+i,j+6,1,13)
        }
      }
      spire(262,92,5,25);spire(379,88,5,27);
      spire(319,61,6,39);
      for(const s of [-1,1]){
        const u=x+s*34;
        shape(shadow,u,75,u+s*21,96,u+s*21,lake,u,lake);
        line(trim,u,75,u+s*21,96);
        for(let i=0;i<3;i++)lancet(u+s*(10+i*5),95+i*3,1,21);
        spire(u,57,8,s<0?35:29);
        spire(u+s*13,83,4,24)
      }
      shape(coal,x-31,70,x,31,x+31,70,x+31,lake,x-31,lake);
      shape('#20243e',x-26,70,x,39,x+26,70,x+26,lake,x-26,lake);
      for(let i=0;i<110;i++){
        const u=rand()*44-22,v=48+abs(u)*1.2+rand()*44;
        px(pick(['#29304b','#171b33']),x+u,v,1+rand()*4)
      }
      for(const s of [-1,1]){
        for(let j=0;j<3;j++)line([edge,trim,blue][j],x,31+j*4,x+31*s,70+j*4);
        for(let i=0;i<8;i++)px(trim,x+s*(2+3*i),32+i*4,1,4);
        const u=x+s*25;
        px(ink,u-2,65,5,54);px(s<0?edge:slate,u-2,64,1,53);
        shape(coal,u-3,68,u,48,u+3,68);
        px(brass,u-3,68,7);
        lancet(x+s*19,99,2,28)
      }
      band(trim,24,103);
      for(const i of [-2,-1,0,1,2])lancet(x+i*6,105+abs(i)*3,2,28);
      // Shade the joints where the flying buttresses meet the nave.
      for(const s of [-1,1]){
        for(let j=0;j<3;j++){
          const u=x+s*(26+j*12);
          path(coal,u,83,u+s*5,98,u+s*9,102,u+s*9,lake);
          path(trim,u,83,u+s*6,97,u+s*10,101,u+s*10,lake);
          px(coal,u+s*10,100,2,19)
        }
      }
      // Rose window. Dark radial ribs survive even at full illumination.
      disc(coal,x,y,24);ringAt(x,y,23,trim);ringAt(x,y,21,gold);
      const polar=(a,r)=>[round(x+cos(a)*r),round(y+sin(a)*r)];
      for(let i=0;i<16;i++){
        const a=i*tau/16;
        const pane=[...polar(a,4),...polar(a-.16,12),...polar(a,20),...polar(a+.16,12)];
        const c=i%2?'#4b7799':'#ba3047';
        shape(c,...pane);disc(honey,...polar(a,16),1);
        g=lit;
        shape(i%2?'#91e3ed':'#ff9051',...pane);
        line(gleam,...polar(a,7),...polar(a,14));
        g=skyline
      }
      disc(ruby,x,y,6);ringAt(x,y,6,gold);disc(gleam,x,y,3);
      for(const [u,v,w,h] of windows){
        g=lit;
        for(let j=-w;j<=w;j++)px(j?'#ff8848':gleam,u+j,v+abs(j)*2,1,h-abs(j)*2);
        halo(u,v+7,8,'#ff623b',.53)
      }
      halo(x,y,39,'#ff6834',.86);disc(gleam,x,y,4);
      // Coloured shafts fan out across the fog in front of the nave.
      for(const [u,v,w,c] of [[245,119,23,'#fd8b6044'],[266,119,7,'#ffbf8844'],[283,119,17,'#ec556344'],[346,119,14,'#ffac6344'],[373,119,26,'#83c5f23d']]){
        shape(c,x-6,y-3,x+6,y+3,u+w,v,u,v)
      }
      g=skyline;
      for(let v=lake;v<H;v++){
        const col=blend([49,72,102],[10,18,35],(v-lake)/98);
        px('rgb('+col+')',0,v,W)
      }
      const ripples=[];
      for(let i=0;i<560;i++){
        const v=lake+rand()*105;
        ripples.push([176+rand()*226,v,1+rand()*(v-lake+21)*.13,rand()*tau,
          pick(['#11203a','#1e324f','#678a9b','#3f597a'])])
      }
      // Foreground steps and altar are drawn after the reflections.
      g=near;
      for(let j=0;j<4;j++){
        const w=56+j*12,v=197+j*8;
        px(coal,altar-w,v,w*2,10);px('#36314b',altar-w,v,2*w,3);
        px('#68516a',altar-w,v,2*w);
        for(let i=0;i<8;i++)px(ink,altar-w+rand()*w*2,v,2,4)
      }
      px(shadow,212,174,68,24);
      for(let i=0;i<7;i++){
        const u=215+i*9;
        px('#302943',u,178,7,18);px(trim,u,179,1,14);px('#463249',u-1,181,9,2)
      }
      px('#51182f',235,174,23,26);
      shape('#721d37',235,178,257,178,257,198,246,209,235,198);
      path(brass,237,178,237,197,246,206,255,197,255,178);
      path(gold,246,183,250,191,246,197,242,191,246,183);
      px(coal,204,170,85,8);px(trim,204,173,85);px(brass,207,175,79);
      shape('#573040',204,171,215,163,279,163,288,171);
      px(edge,204,171,85);
      disc(coal,altar,166,20,4);
      shape('#844338',226,165,266,165,256,172,236,172);
      disc(gold,altar,164,20,4);disc(blood,altar,164,18,3);
      path(honey,227,166,237,172,255,172,265,166);
      const candles=[[212,155],[219,161],[273,159],[281,151],[290,188],[297,182],[194,185],[201,191]];
      for(const [u,v] of candles){
        const h=(v<170?169:198)-v;
        px(coal,u-2,v,5,h);px('#a56251',u-1,v,3,h);px('#ffd085',u-1,v,1,h-2);
        px(honey,u+2,v,1,4)
      }
      for(let i=0;i<90;i++){
        const u=361+rand()*42,v=212+rand()*18-(u-360)*.6;
        px(coal,u,v,5,44);line(coal,u,v,u+6,v-rand()*24);
        if(i%4===0)px(slate,u+5,v-14,1,4)
      }
      g=skyline;
      return (t,p)=>{
        const a=offering(t,p),q=a.phase;
        const arrival=ease((q-.6)/.18),fade=p?1:1-ease((q-.82)/.18);
        const light=.12+.06*sin(t*1.8)+.81*arrival*fade;
        const echo=ease((q-.7)/.2)*fade;
        g.globalAlpha=light;g.drawImage(lit.canvas,0,0);g.globalAlpha=1;
        halo(x,y,24+round(15*light),'#ff7136',light*.77);
        // Light grazes the columns and breaks into strips on the low lake mist.
        for(const [u,w,c] of [[237,12,'#f7b69d'],[256,4,'#ffc690'],[275,19,'#fc9068'],[347,10,'#96d8ff'],[368,24,'#9dd9ff']]){
          for(let j=0;j<39;j++){
            const f=j/39;
            g.globalAlpha=(.06+.19*light)*sin(f*PI*.86);
            px(c,x+(u-x)*f,y+j,2+w*f)
          }
        }
        g.globalAlpha=1;
        // Reflect the actual lit facade, varying horizontal displacement by depth.
        reflection.drawImage(g.canvas,0,0);
        for(let j=0;j<105;j++){
          const shift=round((0.65+j*.056)*(sin(j*1.52+t*1.6)+.67*sin(j*.44-t*1.15)));
          g.globalAlpha=(.72-.005*j)*(.91+.08*sin(j*4+t));
          g.drawImage(reflection.canvas,0,lake-j-1,W,1,shift,lake+j,W,1)
        }
        for(const [u,v,w,k,c] of ripples){
          const wave=sin(k+t*1.7);
          g.globalAlpha=.33+.27*wave;px(c,u+wave*3,v,w)
        }
        g.globalAlpha=1;
        for(let i=0;i<66;i++){
          const j=i%33,k=sin(i*35+t*1.8);
          g.globalAlpha=(.26+.66*echo)*(1-j/38);
          px(i%5?rose:gleam,x+sin(43*i)*12+k*4,lake+1+j*2,2+k*2)
        }
        g.globalAlpha=1;
        for(let i=0;i<80;i++){
          const v=lake+sin(i*15+t*.3)*3;
          px(i%3?'#6c859b88':'#a8ccd688',215+i*2.4+sin(t+i)*4,v,2+i%7)
        }
        // The offering crosses the lake before the rose answers.
        const reach=ease((q-.55)/.15);
        if(q>.55&&q<.72){
          for(let j=0;j<18;j++){
            const u=reach-j*.018;
            if(u<0)break;
            const cx=altar+u*(x-altar)+4*sin(u*PI),cy=164-45*u;
            if(!j)halo(cx,cy,9,glow,.96);
            g.globalAlpha=1-j/18;
            px(j?rose:gleam,cx+sin(j*2)*1.8,cy,2+j%4);
            g.globalAlpha=1
          }
        }
        g.drawImage(near.canvas,0,0);
        for(const [u,v] of candles)flame(u,v-3,t+u,1);
        halo(altar,164,36,'#f3213e',.58+.42*a.light);
        ringAt(altar,164,15,scarlet,2);
        const k=q<.55?1:0;
        // A thin seal hangs over the bowl and opens as the offering falls.
        for(let i=0;i<12;i++){
          const b=i*tau/12+t*.22,r=13+round(3*a.beat);
          const u=altar+cos(b)*r,v=139+sin(b)*r;
          g.globalAlpha=.76-.33*a.fall;
          line(i%3?scarlet:gold,u,v,altar+cos(b+.33)*r,139+sin(b+.33)*r);
          if(i%3===0)px(gleam,u,v,1,2)
        }
        g.globalAlpha=1;
        if(k||q>.64){
          const r=k?6:round(6*ease((q-.64)/.25));
          if(r&&(!p||k))jewel(altar,round(140+sin(t*2)*1.4+22*(a.fall**3)*k),r,a.light)
        }
        for(let i=0;i<18;i++){
          const v=(i*.618+t*.23)%1;
          g.globalAlpha=sin(PI*v);px(i%2?rose:gold,altar+sin(35*i+v)*19,164-34*v)
        }
        g.globalAlpha=1
      }
    }
