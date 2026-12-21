    // The broken rose. Draw the masonry and its two light sources only once.
    function ruins(){
      const room=g,shafts=layer(),glints=layer(),altar=layer();
      const cx=320,cy=56,lead='#100f24',slab='#38354f',rim='#757198';
      const polar=(a,r)=>[round(cx+cos(a)*r),round(cy+sin(a)*r)];
      const paint=(c,points)=>shape(c,...points.flat());
      function shard(x,y,w,h,c){
        shape(c,x-w,y,x-1,y-h,x+w,y-2,x+w-2,y+1);
        line(rim,x-w,y,x-1,y-h)
      }
      function debris(x,y,w,n){
        for(let i=0;i<n;i++){
          const u=round(x+(rand()-.5)*w),v=round(y+rand()*10);
          const r=round(rand()*6)+1;
          px(ink,u-r,v+2,r*3,2);
          shard(u,v,r,round(rand()*r)+2,pick([slab,'#222039','#191932']))
        }
      }
      wall();
      for(let j=0;j<10;j++){
        const v=13*j+8;
        path('#3c3852',207,v,223,v-13,232,v-32,234,v-50);
        path('#343048',381,v,394,v-17,402,v-26)
      }
      // Tall ribs lean in towards the former vault.
      for(const [x,s] of [[231,1],[398,-1]]){
        for(let j=0;j<4;j++){
          const u=x+j*3*s;
          path('#504865',u,93,u+3*s,60,u+10*s,31,u+28*s,0)
        }
      }
      for(const [r,c] of [[72,ink],[70,slab],[68,lead],[65,'#494965'],[62,ink],[59,'#364268']]){
        disc(c,cx,cy,r)
      }
      for(let i=0;i<48;i++){
        const a=tau*i/48;
        line(ink,...polar(a,63),...polar(a,71));
        disc(i%3?rim:gold,...polar(a,65),i%3?0:1)
      }
      const panes=[];
      function pane(c,...pts){
        paint(c,pts);
        path(lead,...pts.flat(),...pts[0]);
        panes.push([c,pts])
      }
      // A twelve-petal rosette with a split ring of lancets.
      for(let i=0;i<12;i++){
        const a=i*tau/12,pt=(d,r)=>polar(a+d,r);
        for(const s of [-1,1]){
          const cold=(i%3===0)===(s===1);
          pane(cold?'#4fabc0':'#92609c',pt(0,28),pt(.23*s,36),pt(.22*s,52),pt(.05*s,58),pt(0,48));
          pane(cold?'#306297':'#4d3878',pt(0,30),pt(.17*s,39),pt(.14*s,49),pt(0,54));
          pane(i%2?'#ca395d':'#912d60',pt(0,9),pt(.22*s,23),pt(0,39));
          pane(i%2?'#ff986a':'#ec5f58',pt(0,13),pt(.1*s,23),pt(0,32))
        }
        pane('#f7c17a',pt(.26,17),pt(.17,31),pt(.26,38),pt(.35,31));
        disc(lead,...pt(.26,46),5);disc('#76c5ce',...pt(.26,46),4);
        disc('#e7dd9d',...pt(.26,46),2);
        line('#d89b71',...pt(.26,38),...pt(.26,41));
        disc(honey,...pt(0,41),1)
      }
      ringAt(cx,cy,59,ice);
      disc(lead,cx,cy,13);ringAt(cx,cy,12,gold);ringAt(cx,cy,9,ruby);
      jewel(cx,cy,5,.5);
      // A rent through the lead and the surrounding stone reveals a copper moon.
      const hole=[247,11,254,11,254,0,300,0,295,10,306,16,299,20,309,28,305,39,297,36,300,46,310,51,303,60,291,59,288,70,281,65,269,81,267,71,259,76,261,60,249,54,255,39,246,34];
      shape('#465382',...hole);
      halo(278,34,42,'#f68392',.88);
      for(let j=-19;j<=19;j++){
        const r=round(Math.sqrt(361-j*j));
        px('rgb('+blend([255,231,187],[255,107,106],(j+19)/38)+')',278-r,34+j,r*2+1)
      }
      ringAt(278,34,19,'#fff3ca');
      for(let i=0;i<31;i++)px('#e16c7666',268+rand()*18,24+rand()*19,rand()*5);
      for(let j=0;j<36;j++)px('#72638999',251+rand()*36,42+rand()*11,2+rand()*13);
      path(lead,...hole,247,11);
      path('#ffceaa',309,28,305,39,297,36,300,46,310,51);
      path('#e8b5af',269,81,267,71,259,76,261,60,249,54);
      for(const [x,y,u,v] of [[304,60,314,73],[289,69,287,93],[270,81,256,103],[309,28,335,8],[346,89,366,106]]){
        path(lead,x,y,u,y+4,u-5,y+8,u,v);
        line(ice,x,y+1,u,y+5)
      }
      for(const [x,y] of [[313,26],[285,78],[359,70],[333,94],[314,102],[350,34]]){
        shape('#242644',x,y,x+5,y-4,x+4,y+7,x-5,y+10);
        line(ice,x-5,y+10,x+4,y+7)
      }
      // Tracery below the sill and ruined columns.
      for(let x=248;x<=381;x+=13){
        shape(lead,x,157,x,131,x+6,122,x+12,131,x+12,157);
        path('#676383',x,153,x,132,x+6,122,x+12,132,x+12,153);
        px('#414062',x+5,132,2,22)
      }
      function column(x,top,bottom,w){
        px(coal,x-w,top,w*2+1,bottom-top);
        for(let i=-w+2;i<w;i+=4){
          px('#25243d',x+i,top,3,bottom-top);
          px(i<0?'#373553':'#4d4b70',x+i+2,top,1,bottom-top)
        }
        for(const y of [bottom-12,bottom-8,bottom-4]){
          const r=w+round((y-bottom+16)*.44);
          px(ink,x-r,y,r*2,5);px('#534965',x-r,y,r*2);px('#38354f',x-r,y+1,r*2,2)
        }
        if(top>0){
          shape('#37344b',x-w,top+1,x-w,top-9,x-4,top-4,x+1,top-7,x+w,top+1);
          path('#9d8f99',x-w,top-9,x-4,top-4,x+1,top-7,x+w,top);
          path(ink,x-4,top-4,x+1,top+5,x-5,top+12,x-3,top+18)
        }
      }
      column(241,91,157,11);column(382,0,158,12);
      for(let i=0;i<4;i++){
        const u=219+i*6;
        px(coal,u,0,5,49+i*6);px(slab,u,0,2,47+i*6);
        line(rim,u,47+i*6,u+4,49+i*6)
      }
      // Floor receives the same panes, foreshortened and offset down the nave.
      for(let v=155;v<H;v++)px('rgb('+blend([43,40,68],[13,15,33],(v-155)/65)+')',145,v,260);
      for(let i=0;i<380;i++)px('#63608344',155+rand()*250,155+rand()*70,rand()*9);
      for(const [c,pts] of panes){
        const project=([u,v])=>[round(269+(u-cx)*1.88-(v-cy)*.48),round(197+(v-cy)*.48)];
        const patch=pts.map(project);
        g.globalAlpha=.49;paint(c,patch);
        g.globalAlpha=.85;line(c,...patch[0],...patch[1]);
        g=glints;paint(c,patch);g=room
      }
      g.globalAlpha=1;
      for(let i=-6;i<=7;i++){
        line(ink,300+i*20,155,300+i*52,225)
      }
      for(const v of [157,163,172,187,211]){
        px('#15162a',130,v,270);px('#62587d88',130,v+1,270)
      }
      debris(373,151,60,35);debris(232,149,49,27);
      // Dust catches clear and filtered light on different slants.
      g=shafts;
      for(const [x,y,w,dx,c,a] of [
        [267,42,25,-76,'#b0dcff',.28],[270,44,9,-89,'#fff6d4',.35],
        [288,45,4,-95,'#b6eaff',.37],[278,40,14,-31,'#ffe3c4',.28],[282,42,3,-32,'#ffe8c9',.46],
        [298,52,2,-87,'#eac9ff',.36],
        [299,82,16,-74,'#6be5ff',.18],[323,61,11,-65,'#fa6487',.39],
        [345,73,12,-59,'#ec89ff',.37],[362,61,9,-57,'#73cfff',.52],
        [350,78,3,-52,'#ffe594',.24]]){
        for(let v=y;v<200;v++){
          const f=(v-y)/(200-y);
          g.globalAlpha=a*(1-.6*f)*ease((v-y)/14)*ease((200-v)/38);
          px(c,x+dx*f,v,w*(1+f*.72))
        }
      }
      g.globalAlpha=1;
      g=altar;
      // Split altar. The right-hand corner has collapsed onto its side.
      shape('#090919ba',210,185,281,163,399,181,399,194,298,200);
      px(ink,238,150,70,34);
      for(let i=0;i<5;i++){
        const x=241+i*13;
        px('#40344e',x,153,11,27);px('#816275',x,155,2,21);
        shape('#191832',x+2,179,x+2,165,x+6,159,x+9,165,x+9,179)
      }
      px('#211a30',232,179,78,8);px('#805164',232,179,74);px('#533447',229,184,78,2);
      shape('#352738',227,144,318,144,306,150,311,154,298,159,227,157);
      shape('#746073',227,144,243,135,317,135,310,139,319,143,303,148,227,148);
      path('#e4be9e',227,144,243,135,316,135);px('#e8a07e',227,148,76);
      px('#995968',229,153,68);
      path(ink,304,136,292,141,300,144,289,150,291,157,282,164);
      shape('#151528',310,163,322,144,356,166,348,181);
      shape('#54445b',310,158,322,144,356,166,349,174,341,171,335,173);
      path('#aa8391',311,157,322,144,356,166);
      line('#907088',319,157,345,173);
      debris(328,176,57,33);debris(217,176,32,16);
      // Facets facing the window take different bands of transmitted light.
      shape('#ffdfac77',245,136,267,136,260,148,237,148);
      shape('#f8839944',272,136,285,136,277,148,265,148);
      shape('#949cfc88',293,136,301,136,295,148,286,148);
      shape('#8fd1f666',322,145,329,150,325,160,313,157);
      for(let i=0;i<68;i++){
        const u=rand()*65+235,v=139+rand()*9;
        px(pick(['#47324c66','#ffbc9a55']),u,v,rand()*3)
      }
      path('#38273d',310,158,321,155,319,163,326,161,330,168);
      path('#2b2037',228,149,238,150,235,153,244,157,245,169);
      path('#ada0bf',304,136,292,141,300,144);
      path('#342639',285,151,302,143,297,140,304,135);
      for(let i=0;i<7;i++){
        const x=245+i*8;
        px('#977082',x,154,3);px('#5e4256',x+2,155)
      }
      // Fractured bronze basin and a hanging offering.
      px('#7f4141',263,136,17,7);px(gold,258,142,27);
      shape('#512139',247,132,294,132,281,140,259,140);
      path(brass,247,132,259,140,281,140,294,132);
      disc(gold,271,131,24,4);disc(blood,271,131,22,3);
      px(ruby,255,131,32,2);
      const candles=[[235,123,143],[242,131,142],[303,126,138],[224,163,185],[218,155,183],[353,166,187],[360,176,187]];
      for(const [x,y,b] of candles){
        px('#7c4044',x-1,y,4,b-y);px('#ffe59c',x-1,y,2,b-y);px(honey,x+2,y,2,4)
      }
      column(393,120,204,15);debris(386,198,50,22);
      column(204,0,191,11);debris(200,190,50,25);
      // Recess the left aisle behind the wordmark, shade the upper vault.
      for(let x=145;x<233;x++){
        for(let v=0;v<H;v++){
          g.globalAlpha=.98*ease((232-x)/32)*(1-ease((v-104)/107));
          px('#0f1528',x,v)
        }
      }
      for(let y=0;y<37;y++){
        for(let x=300;x<W;x++){
          g.globalAlpha=.96*(1-ease((y-17)/20))*ease((x-303)/28);
          px('#101127',x,y)
        }
      }
      g.globalAlpha=1;
      g=room;
      // Broken glass on the flagstones and creeping black roots.
      for(let j=0;j<32;j++){
        const x=round(210+rand()*166),y=round(192+rand()*32);
        shape(pick(['#e3a98b','#4f89aa','#834560']),x,y,x+3,y-2,x+7,y+1)
      }
      for(const [u,v] of [[219,0],[241,0],[370,0],[383,24],[399,78],[247,65],[369,90]]){
        let x=u;
        for(let j=0;j<39;j++){
          x+=round(rand()*2-1);
          px(coal,x,v+j,1+(j<14?1:0),2);
          if(j%7===3)path(coal,x,v+j,x-4,v+j+4,x-6,v+j+11)
        }
      }
      // Each stream has a continuous dark body and a moving meniscus.
      const rivulets=[
        [[266,132,3],[265,140,3],[261,144,6],[262,149,4],[262,157,3],[260,159,2],[260,178,2],[256,183,4],[257,188,6],[236,196,4],[240,199,5],[241,203,4],[223,206,5],[220,211,4],[194,220,7],[197,225,8]],
        [[271,132,2],[272,140,2],[277,144,4],[278,149,2],[279,154,2],[279,179,1],[283,184,2],[283,187,5],[302,193,4],[298,195,3],[306,198,3],[307,202,2],[321,205,3],[321,211,2],[341,216,5],[344,225,4]],
        [[277,145,2],[288,146,1],[291,149,1],[290,157,1],[290,171,1]]
      ].map(points=>{
        const route=[];
        for(let i=1;i<points.length;i++){
          const [x,y,r]=points[i-1],[u,v,w]=points[i],n=Math.max(abs(x-u),abs(y-v));
          for(let j=0;j<n;j++)route.push([round(x+(u-x)*j/n),round(y+(v-y)*j/n),round(r+(w-r)*j/n)])
        }
        return route
      });
      return (t,p)=>{
        const a=offering(t,p);
        const echo=ease((a.phase-.54)/.15)*(p?1:1-ease((a.phase-.8)/.2));
        const lit=.21+.08*sin(t*1.8)+.46*echo+.25*a.light;
        g.globalAlpha=.58+.41*lit;g.drawImage(shafts.canvas,0,0);
        g.globalAlpha=.83*lit;g.drawImage(glints.canvas,0,0);g.globalAlpha=1;
        halo(278,34,40,'#ffd2b8',.32+.15*sin(t));
        halo(cx,cy,48,'#f23a50',lit);
        if(echo>0){
          g.globalAlpha=echo*.29;
          g.drawImage(shafts.canvas,2,0);
          g.globalAlpha=1;
          halo(cx,cy,29,'#ffbe76',echo);
          for(let i=0;i<12;i++){
            const v=i*tau/12;
            if(i>=6&&i<=8)continue;
            g.globalAlpha=echo;
            path('#ffcea0',...polar(v,9),...polar(v+.09,22),...polar(v,34),...polar(v+.13,48));
            disc(gleam,...polar(v,round(10+echo*31)),1)
          }
          g.globalAlpha=1
        }
        for(let i=0;i<12;i++){
          const v=i*tau/12;
          g.globalAlpha=lit;line('#ffdb85',...polar(v,14),...polar(v,31));g.globalAlpha=1
        }
        for(let i=0;i<58;i++){
          const y=148-(i*17+t*4)%94;
          g.globalAlpha=.4+.37*sin(i*34+t*1.7);
          px(i%3?gleam:ice,279-(y-48)*.48+24*sin(i*52)+sin(t+i)*3,y)
        }
        g.globalAlpha=1;
        dust(t);
        g.drawImage(altar.canvas,0,0);
        for(const [x,y] of candles)flame(x,y-3,t+x,1);
        for(const [x,y,w,h] of [[266,187,29,5],[249,194,19,3],[289,191,18,2],[315,207,13,2],[231,214,18,3]]){
          disc('#490e2d',x,y,w,h);disc('#971434',x-2,y,w-4,h-1);
          px(scarlet,x-8+sin(t+x)*4,y,10);px(rose,x+5,y,3)
        }
        for(const route of rivulets){
          for(let j=0;j<route.length;j++){
            const [x,y,r]=route[j],z=sin(.37*j-5*t);
            const w=Math.max(1,r+round(.68*z));
            px('#5a1129',x-w,y,2*w+1);px('#a11231',x-w+1,y,w+1);
            if(z>-.45)px(z>.7?scarlet:'#d82237',x-w+1,y,w);
            if(z>.94)px(ember,x-w+1,y,1)
          }
        }
        const q=(t*.83)%1;
        px(rose,290,171+15*q*q,1,2);
        halo(271,131,36,'#ff1633',.43+.55*a.light);
        ringAt(271,131,17,scarlet,2);
        const fall=a.fall**4;
        halo(271,105,24,'#831131',.65);
        for(let i=0;i<4;i++){
          const b=i*PI/2;
          line(gold,271+13*cos(b),105+13*sin(b),271+19*cos(b),105+19*sin(b))
        }
        for(let i=0;i<16;i++){
          const v=i*tau/16+t*.15,r=15+round(3*a.beat);
          const at=b=>[271+r*cos(b),105+r*sin(b)];
          line(i%4?ruby:gold,...at(v),...at(v+.27));
          if(i%4===0)px(gleam,...at(v),2,2)
        }
        const r=a.phase<.55?6:p?0:round(6*ease((a.phase-.59)/.19));
        if(r)jewel(271,105+round(24*fall*(a.phase<.55)+sin(2*t)),r,a.light);
        for(let i=0;i<22;i++){
          const v=(t*.26+i*.618)%1;
          g.globalAlpha=sin(PI*v);px(i%2?rose:gold,271+sin(i*5+v)*20,132-v*34,1,2)
        }
        g.globalAlpha=1
      }
    }
