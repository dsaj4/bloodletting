/* Looking out of the last belfry. The water masks the stone causeway,
   the ridge of the tide beast and their reflected light independently. */
const Ebb=(()=>{
  const {V,H,rect,path,trace,dice,hatch,cut,stamp,metalChain}=Chapel;
  const night='#08060d', wine='#34131d',brass='#ad6331',gold='#ffd387';
  const shore=549, sun=1098;
  function heaven(){
    rect(0,0,1600,900,V(0,560,'#0c0811','#3d1222','#a13524','#eb7039','#913024'));
    light(sun,299,666,'#fa5d20',.77,.8);
    // Rough cloud banks catch light only on the broken lower edge.
    for(let layer=0;layer<3;layer++)for(let i=0;i<83;i++){
      const x=dice(401,1779),y=dice(8,442)-layer*65,u=dice(27,231);
      const tint=['#7c18305c','#42112672','#230e2190'][layer];
      const points=[x-u,y-18,x-u*.72,y-24,x-u*.41,y-u*.18,x+u*.83,y-16,x+u,y];
      for(let j=1;j<=16;j++)points.push(x+u*(1-j/8),y+dice(-9,9)+11*sin(j/5));
      shape(points,tint,null);
      if(i%2)stroke(points.slice(16,30),'#fb914626',dice(1,5))
    }
    light(sun,310,478,'#e85926',.79);
    at(sun,299,()=>{
      for(let i=0;i<176;i++)at(0,0,()=>{
        const l=dice(293,581);
        shape([-3,221,0,l,5,231],i%3?'#ffc9510e':'#ffd58027',null)
      },1,1,dice(0,PI*2));
      flash(0,0,354,'#fba831',.53);
      oval(0,0,207,207,V(-207,212,'#ec893e','#ffd986','#ffedaa','#ed8b32'),'#ffe6a0',4);
      const disc=new Path2D();disc.arc(0,0,205,0,2*PI);
      c.save();c.clip(disc);
      for(let i=0;i<740;i++){
        const x=dice(-207,207),y=dice(-207,207);
        rect(x,y,dice(2,66),dice(1,4),i%4?'#ffeb961c':'#b13b1927')
      }
      hatch(disc,630,-210,-239,440,469,'#ffd2832f');
      c.restore();
      // The broken dial in the sky turns by a single division.
      for(const r of [219,226,249,262,267,303,306])oval(0,0,r,r,null,r%2?'#ffa65082':'#e991449c',2.25);
      for(let i=0;i<120;i++)at(0,0,()=>{
        stroke([0,-228,0,i%5?-237:-258],i%5?'#e29953':'#ffda74',i%5?1.6:3.1);
        if(!(i%5)){
          shape([0,-252,7,-268,0,i%10?-283:-306,-7,-268],wine,'#efa644',2);
          jewel(0,-267,4,'#df622a')
        }
        if(!(i%10)){
          stroke([-51,-302,0,-325,51,-302],'#bf6a394f',2);
          stroke([0,-327,0,-297],gold,2)
        }
      },1,1,2*PI*i/120)
    });
    for(let j=0;j<47;j++){
      const x=dice(565,1620),y=dice(91,467),w=dice(54,351);
      if(abs(x-sun)<150&&j%3)continue;
      shape([x-w,y+4,x-w*.51,y-2,x-w*.45,y-9,x-w*.38,y-6,x-w*.27,y-16,x,y-2,x+w*.78,y+7],j%3?'#ae352243':'#5a152134',null);
      rect(x-w*.79,y+9,w*.56,2,'#ffd67563')
    }
    for(let j=0;j<3;j++){
      const col=['#8e2926','#51141f','#210e1b'][j];
      for(let k=0;k<2;k++)at(sun,0,()=>{
        let x=180+j*78;
        while(x<929){
          const y=505-dice(.26,.78)*(x-180)-dice(34,104)+j*53;
          shape([x-92,552,x-46,y+106,x-19,y+81,x-6,y+14,x,y,x+13,y+53,x+52,y+87,x+84,558],col,null);
          stroke([x-22,y+94,x-8,y+34,x,y,x+1,y+93,x-2,y+133],j?'#ef784836':'#e8824255',2);
          if(dice()<.21)steeple(x,y+25,22,dice(43,96),col,false);
          x+=dice(12,61)
        }
      },k?1:-1,1);
      light(sun,521,792,'#f76027',.68,.087)
    }
    rect(0,0,1600,550,V(-14,225,'#1308129c','#19081500'))
  }
  function steeple(x,y,w,h,tone,lights){
    at(x,y,()=>{
      const pen='#160b13';
      shape([-29,128,-26,-5,-34,-11,-21,-19,-12,-49,0,-135,11,-59,21,-20,32,-13,27,-3,28,128],tone,null);
      if(!lights)return;
      shape([0,-130,9,-52,21,-20,6,-26,-4,-37],'#7c2823',null);
      stroke([-32,-10,0,-26,32,-10,22,-3,-25,-3,-32,-10],pen,5);
      stroke([-30,-12,0,-27,29,-13],'#b54626',2.2);
      stroke([0,-151,0,-122,-8,-48,-21,-21],'#2c1016',3);
      stroke([-6,-142,6,-142],pen,3);
      for(let i=-1;i<2;i++){
        const a=i*14,b=16+abs(i)*8;
        shape([a-5,63,a-4,b,a,b-9,a+4,b,a+5,63],i%2?'#ca4726':'#ffbe54',pen,3);
        rect(a-4,b+18,9,3,pen)
      }
      for(let f of [-1,1]){
        rect(23*f-3,-4,6,129,pen);rect(21*f-3,3,1.6,89,'#8f3021');
        shape([21*f,-15,27*f,-68,32*f,-12],pen,null)
      }
      for(let i=0;i<7;i++)rect(-20+i*6,81,2,10,'#ab421c');
      rect(-32,67,64,6,pen)
    },w/59,h/135)
  }
  function abbey(){
    at(sun,0,()=>{
      // Far piers and the hill upon which the apse stands.
      for(let i=-10;i<11;i++)at(42*i,479+abs(i)*4,()=>{
        path('M-1 0H44V80H36V37Q34 17 21 11Q7 17 6 37V80H-2Z','#3e111a',null);
        rect(-3,-4,48,6,'#220f15');rect(0,-13,6,11,'#2d0e14')
      });
      for(let i=0;i<95;i++){
        const x=dice(-285,298),y=416+abs(x)*.41+dice(-43,9);
        shape([x-28,556,x-23,y+5,x,y-21,x+37,y,x+66,555],i%4?'#260e14':'#3b1519',null);
        if(i%5===1)steeple(x,y,14,dice(23,84),'#32101a',true)
      }
      for(const f of [-1,1])at(0,0,()=>{
        for(const [x,y,w,h] of [[161,386,36,104],[103,328,41,142],[136,371,22,87],[49,320,40,144],[211,431,17,65]]){
          steeple(x,y,w,h,'#3c1119',true);
          rect(x-w*.48,y+72,w*.96,102,'#250d15')
        }
        path('M35 311L123 387L174 417L205 513H0Z','#260c13',null);
        for(let j=0;j<4;j++)at(j*20,j*21,()=>{
          trace('M32 293Q83 357 117 351L134 454','#1a0d14',9);
          trace('M32 287Q83 351 117 345','#a63c1c',2)
        });
        for(let i=0;i<5;i++){
          const x=77+12*i,y=403+8*i;
          rect(x,y,4,31,'#b63417');rect(x,y,2,14,'#ffae45')
        }
      },f,1);
      steeple(0,280,74,163,'#210b12',true);
      path('M-69 467V337L0 257L69 337V467Z','#1d0b14','#160911',5);
      trace('M-68 337L0 267L68 337M-68 352L0 279L68 352','#9f321b',3.4);
      for(const f of [-1,1])steeple(69*f,361,29,119,'#220a11',true);
      oval(0,352,36,36,'#b52718','#8b301d',4);oval(0,352,31,31,'#ff9735','#1a090f',4);
      for(let j=0;j<12;j++)at(0,352,()=>{
        stroke([0,-7,0,-30],'#501211',3);
        oval(0,-21,5,8,null,'#92180f',2)
      },1,1,j*PI/6);
      oval(0,352,9,9,'#ffeb8c',wine,3);
      for(let j=-3;j<=3;j++)rect(j*9-2,397,4,23,'#d24b26');
      path('M-31 482V446Q-31 424 0 404Q31 424 31 446V482Z','#be351a','#12070d',7);
      path('M-21 482V449Q-21 436 0 418Q21 436 21 449V482Z',V(418,482,'#b42817','#ff8623','#ffe68c'),wine,4);
      for(let i=0;i<7;i++)rect(-40-i*8,481+i*8,80+i*16,6,'#a33520');
      for(let j=0;j<184;j++){
        const x=dice(-217,217),y=dice(425+abs(x)*.38,546);
        if(abs(x)<36)continue;
        rect(x,y,dice(1,5),dice(2,6),j%4?'#c43819':'#ff992b')
      }
  
    })
  }
  function sea(){
    rect(0,shore,1600,360,V(shore,900,'#6b1b1e','#28101c','#100815','#09060f'));
    light(sun,shore,248,'#ff933d',.9,2.19);
    for(let i=0;i<2800;i++){
      const y=dice(shore,900),x=dice(194,1697),d=(y-shore)/344;
      const hot=abs(x-sun)<dice(21,167)+32*d;
      const hue=hot?['#fff199','#d13113','#ff8b2a','#651616']:['#30111e','#c54121','#5f121b','#8b2620'];
      const w=dice(1,29)+d*44;
      shape([x-w,y,x,y-dice(1,5)*(.4+d),x+w,y+1,x+w*.24,y+2],i%2?'#13071490':hue[i%7%4],null)
    }
    for(let i=0;i<140;i++){
      const x=dice(448,1690),y=dice(shore+5,880),d=(y-shore)/322;
      rect(x,y,dice(62,347),dice(1,4)*(1+d),'#0e061366')
    }
    for(let j=0;j<34;j++){
      const x=dice(1290,1672),y=dice(577,761),w=dice(11,107);
      shape([x-w,y,x-w*.43,y-9,x-5,y-w*.29,x+w,y],night,null);
      rect(x-w,y,w,2,'#bc371e')
    }
    rect(0,600,1600,300,V(616,900,'#120b1700','#13081541','#0b0712c9'))
  }
  function seaLight(t){
    for(let i=0;i<320;i++){
      const z=noise(i*6+12),y=551+z*z*313;
      const x=sun+(noise(55+i)-.5)*(i%3?349:1326)+18*sin(t*.81+23*i);
      const a=sin(t*(1.4+noise(i)*1.65)+i*16);
      if(a>-.25)fade((.25+a)*(.85-z*.58),()=>rect(round(x),round(y),noise(i+403)*36+4,1.8+z,abs(x-sun)<104?'#ffe690':'#ee4e24'))
    }
  }
  function road(){
    const point=q=>[sun-88*q+86*sin(q*PI*1.67)*q,528+q*q*417,12+q*q*170];
    for(let i=0;i<53;i++){
      const q=i/52,[x,y,w]=point(q),[u,v,r]=point((i+1)/52);
      shape([x-w,y,u-r,v+23,u+r,v+23,x+w,y],night,null);
      const m=3+round(q*3);
      for(let j=0;j<m;j++){
        const a=x-w+2*w*j/m,b=u-r+2*r*j/m;
        const l=dice(-4,1)*q;
        shape([a,y+l,a+2*w/m-2,y+l,b+2*r/m,v-1,b,v+2],i%3?'#28101a':'#40131a',night,1);
        stroke([a,y+l,a+2*w/m*dice(.25,1),y+l],j%3?'#af381e':'#da5b21',1+q*1.9)
      }
      for(const f of [-1,1]){
        stroke([x+f*w,y,u+f*r,v],f<0?'#ec7129':'#70201b',1+q*3);
        if(i%6===2){
          const a=x+w*f,h=8+q*q*82;
          shape([a-h*.2,y+2,a-h*.14,y-h*.78,a,y-h,a+h*.14,y-h*.78,a+h*.18,y+2],night,wine,2);
          rect(a-h*.18,y-h*.78,h*.36,3,'#c0421c');
          oval(a,y-h,2+q*2,3+q*6,'#ffd668');flash(a,y-h,h*.72,'#f35b12',.81)
        }
      }
    }
  }
  function beast(t,lost){
    at(1187,514+lost*320,()=>{
      for(let i=0;i<21;i++){
        const x=-324+32*i,y=3-128*sin(PI*i/21);
        at(x,y,()=>{
          path('M-44 24Q-7 -5 18 -89 Q18 -19 56 4L58 57H-60Z','#120b17',night,5);
          trace('M-44 24Q-7 -5 18 -89Q15 -51 12 -40','#a22d1d',2)
        },1,.46+noise(i+6),sin(i*.13+t)*.1)
      }
      oval(12,35,408,155,'#0f0912');
      for(let j=0;j<14;j++){
        const x=j*44-294,y=49-151*sqrt(1-(x/412)**2);
        at(x,y,()=>trace('M-29 -3Q-1 3 5 58L12 141',j%2?'#401723':'#271123',6),1,1,x*.002)
      }
    },1,1,.073*lost)
  }
  function paintedWater(t,rise,lost){
    const y=shore+rise;
    stamp(cut('heaven',heaven,15));
    at(sun,299,()=>{
      shape([-6,0,-4,-249,0,-312,6,-249,6,0],'#67221a','#ffb441',1.8);
      jewel(0,-224,8,'#ad351b')
    },1,1,PI/6+PI/6*ease((t-1.26)/.39));
    stamp(cut('abbey',abbey,14));
    flash(sun,352,58,'#f67723',.32);
    flash(sun,463,72,'#ff7419',.59);
    if(lost<1)beast(t,lost);
    stamp(cut('sea',sea,16));seaLight(t);
    // The rock emerges from the far landing to the viewer's feet.
    const edge=527+463*ease((t-.81)/1.83);
    c.save();c.beginPath();c.rect(0,0,1600,edge);c.clip();
    stamp(cut('road',road,17));c.restore();
    if(rise<0){
      c.save();c.beginPath();c.rect(0,y,1600,shore-y+4);c.clip();
      at(0,rise,()=>stamp(cut('sea',sea,16)));c.restore();
      flash(1161,y,469,'#e98a39',.47*clamp(-rise/22),.067)
    }
    if(lost<1){
      for(let k=0;k<91;k++){
        const v=clamp((t-.21-noise(k+13)*.71)*1.35);
        if(v<=0||v>=1)continue;
        const x=1153+(noise(k)-.48)*(530+139*v),z=y-(8+noise(6*k)*43)*4*v*(1-v);
        fade(sin(v*PI),()=>rect(x,z,1+noise(k+12)*4,2+6*v,'#ffc661'))
      }
    }
    if(edge<909){
      const q=sqrt(clamp((edge-528)/417)),u=sun-88*q+86*sin(q*PI*1.67)*q;
      for(let i=0;i<100;i++){
        const x=u+(noise(i*23)-.5)*(63+q*q*386),v=edge+noise(i+8)*15;
        rect(x+13*sin(i+t*11),v,2+14*noise(i+37),2,'#ee973e7d')
      }
    }
  }
  function tower(){
    // The inner face of the arch stays deep enough for the lettering.
    const arch='M-21 -15H1186Q881 12 762 185Q674 306 684 521L738 669L-25 834Z';
    const stone=path(arch,H(0,880,'#100913','#09070f','#1d0c15','#46161c'),night,9);
    hatch(stone,2373,0,-64,1061,751,'#ab442424');
    for(let i=0;i<5;i++){
      const a=i*28;
      at(-a,0,()=>{
        trace('M1068 -8Q628 87 679 607',night,32);
        trace('M1075 -8Q628 87 679 607',i===0?'#a64020':'#531b1d',4.5);
        trace('M1089 -8Q642 87 692 607','#2b1019',10)
      })
    }
    for(let j=0;j<6;j++){
      rect(31*j,-40,33,743,H(31*j,31*j+34,'#08050b','#23111e','#46202a','#0d0810'));
      for(let k=0;k<8;k++)rect(31*j,k*94-26+j*7,32,5,night)
    }
    for(let j=0;j<9;j++){
      const u=103+j*7;
      trace('M'+u+' 569Q'+u+' 83 -31 -64',j%2?'#100911':'#311520',j%2?21:4)
    }
    const floor=path('M-20 413L294 482L526 470L682 538L698 594L734 645L758 668L783 727L898 794L863 824L1013 889L1031 923H-10Z',
      H(200,881,'#090610','#110915','#240b15','#45151a'),night,8);
    hatch(floor,1320,-22,461,958,402,'#d6693321');
    blot(390,579,528,497,.96);
    light(402,232,309,'#a22416',.4);
    // Burned banners and chains hanging in the gap.
    for(let i=0;i<4;i++){
      const x=645+24*i;
      shape([x,-11,x+32,-33,x+19,182,x-15,285+64*noise(i),x-1,173,x-14,206],V(39,324,'#100912','#4c101c','#210814'),night,3);
      stroke([x+25,28,x+12,183,x-7,259],'#a22b1a',1.8)
    }
    for(const [x,y,u,v] of [[29,-20,193,235],[761,-20,637,289],[54,-20,114,330],[736,123,716,358]]){
      fade(.68,()=>metalChain(x,y,u,v,17,.72));
      jewel(u,v,6,'#7a221a')
    }
    for(const f of [1,-1])at(390,0,()=>{
      for(let j=0;j<9;j++){
        const u=140+j*9;
        stroke([u,0,u-22,205+8*j],'#05020b7a',5)
      }
    },f,1);
    path('M1605 -20H1386Q1540 38 1554 208L1612 413Z',night,null);
    trace('M1433 -11Q1556 72 1586 254','#50211e',8);
    metalChain(1549,4,1533,148,14,.68);
    for(let i=0;i<2;i++)at(i?1600:0,0,()=>{
      for(let j=0;j<31;j++){
        const x=dice(-33,i?330:1001),y=801+116*sin(x*.007)+dice(-29,58);
        const l=dice(23,104);
        if(!i&&x<662)continue;
        shape([x-l,y+66,x-l*.4,y+8,x-l*.22,y+2,x,y-l*.48,x+l*.76,y+28,x+l,y+119,x+l,925,x-l,925],night,null);
        stroke([x-l*.4,y+8,x-l*.22,y+2,x,y-l*.48,x+l*.45,y-5],'#4c1c1d',dice(1,4))
      }
    },i?-1:1,1);
    rect(0,730,1600,170,V(730,900,'#09060d00','#09070dae'))
  }
  function bell(){
    at(382,198,()=>{
      const alloy=H(-175,172,'#30121a','#9a4925','#46201b','#1e1114','#2d1015','#974320','#f8a33c','#77271c');
      oval(0,-154,46,51,null,night,24);oval(0,-154,46,51,null,brass,12);
      for(let j=0;j<3;j++)rect(-43-j*14,-136+j*11,86+j*28,13,alloy);
      const casting=path('M-181 93L-154 56Q-123 39 -111 -63Q-108 -119 0 -120Q108 -119 111 -63Q123 39 154 56L181 93Q0 146 -181 93Z',alloy,night,7);
      hatch(casting,1053,-190,-139,378,270,'#eeaa4829',-.26);
      for(const [y,w] of [[-92,92],[-84,103],[-62,110],[31,136],[42,144],[61,157],[89,177]]){
        const p='M-'+w+' '+y+' Q0 '+(y+39)+' '+w+' '+y;
        trace(p,night,9);trace(p,alloy,5);at(0,-3,()=>trace(p,'#c87839',2))
      }
      for(let i=-7;i<=7;i++){
        const x=i*17,y=63-x*x*.00076;
        stroke([x-8,y,x,y-11,x+8,y,x,y+9,x-8,y],i%3?'#c2692a':'#f8b955',1.8)
      }
      for(const f of [-1,1])at(0,-1,()=>{
        for(let i=0;i<4;i++){
          const u=i*15;
          stroke([39+u,-35,55+u,-22,70+u,-43,62+u,-6,38+u,21],night,5);
          stroke([34+u,-29,56+u,-19,62+u,-28,54+u,0,39+u,17],'#b46a33',2.2)
        }
      },f,1);
      for(let i=0;i<24;i++)at(0,-3,()=>shape([-2,28,0,i%3?44:63,2,28],gold,null),1,1,PI*i/12);
      oval(0,-3,33,36,night,brass,5);oval(0,-3,29,32,wine,gold,1.8);
      jewel(0,-4,20,'#bd1521');flash(0,-1,46,'#ff280b',.53);
      oval(0,96,182,28,night,'#eba253',4);oval(0,96,170,20,'#120b11','#5d301e',6);
      trace('M-143 104Q-16 74 146 101','#e58938',3.5);
      trace('M48 -116Q111 -102 111 -63Q123 39 154 56L181 93','#ffd880',3);
      stroke([99,73,76,51,91,40,64,14,76,34,63,51,109,81,119,105],night,5)
    })
  }
  function ring(t,strong){
    const swing=exp(-t*1.13)*sin(t*5.3)*.37+.009*sin(1.32*t);
    const tongue=-.56*exp(-t*1.13)*sin(5.3*t+.93)+.035*sin(t*1.35);
    for(let s of [-1,1])metalChain(382+s*95,-23,382+s*27,67,21,.92);
    at(382,45,()=>{
      at(-382,-45,()=>stamp(cut('long-bell',bell,14)));
      at(0,249,()=>{
        stroke([0,-8,0,48],night,16);stroke([5,3,5,52],brass,4);
        oval(0,45,20,24,wine,night,6);oval(6,43,14,20,brass);oval(-4,41,13,17,wine);
        jewel(0,68,10,'#be2419')
      },1,1,tongue);
      flash(45,173,204,'#ff651a',strong*.42)
    },1,1,swing)
  }
  function paint(t){
    const e=ease((t-.25)/2.02),lost=ease((t-.12)/1.83);
    const strike=sin(PI*ease((t-.79)/1.29));
    paintedWater(t,-62*(1-e),lost);
    flash(sun,421,391,'#ffc348',.13+.32*strike);
    for(let j=0;j<14;j++){
      const q=(noise(j+92)+t*.024)%1,x=1452-633*q,y=79+noise(j+45)*117+45*sin(q*4);
      const h=5.3*sin(6.4*t+12*j),w=6+6*noise(j);
      fade(sin(q*PI),()=>stroke([x-w,y-h,x-w*.31,y-2,x,y+2,x+w*.44,y-2,x+w,y-h],wine,2.4))
    }
    stamp(cut('belfry',tower,13));
    ring(t,strike);
    for(let i=0;i<98;i++){
      const q=(noise(i)+t*(.039+noise(i+20)*.08))%1;
      const x=789*noise(i+3)+q*102,y=790-790*q;
      fade(.63*sin(q*PI),()=>rect(x,y,1.3+2*noise(i+54),3,i%3?'#e95e25':'#fbc771'))
    }
    rect(0,0,1600,900,'rgba(9,4,11,'+(.79*(1-ease(t/.78)))+')')
  }
  return {paint}
})();
