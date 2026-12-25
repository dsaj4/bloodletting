// 5C. Native half-resolution plates, in the same coordinates as the two prizes.
  const Stag=(()=>{
    const night='#070b13',gold='#e89847',ice='#96ccd1';
    const grad=(...a)=>Ferry.grad(...a),rect=(...a)=>Ferry.rect(...a);
    const fill=(p,col)=>shape(p,col,null);
    function clip(p,fn){
      c.save();shape(p,null,null);c.closePath();c.clip();fn();c.restore()
    }
    function bank(){
      rect(0,0,1600,900,grad(0,0,0,650,'#071019','#10202a','#09131e','#070d17'));
      light(246,184,514,'#52b6d2',.72);
      light(253,110,143,'#b5ffff',.83);
      oval(253,111,39,39,'#d1e8d9');
      for(let i=0;i<65;i++){
        const x=200+n(i)*105,y=80+n(i+15)*68;
        if(y>109||x<244)rect(x,y,4+n(i)*26,3+n(i+63)*6,'#619da96b')
      }
      for(let i=0;i<125;i++){
        let x=16+n(i)*555,y=n(i+7)*345;
        if(Math.abs(y-112)<59&&x<305)continue;
        for(let j=0;j<7;j++)rect(x+j*8,y-2*j+n(i+j)*10,33,3+n(j+i)*8,'#06162913')
      }
      for(let i=0;i<42;i++){
        let x=60+n(i)*500,y=300+n(i+12)*172;
        fill([x-24,540,x-20,y,x-6,y-10,x,y-56*n(i+8),x+7,y,x+22,y+5,x+24,546],'#0c273b77')
      }
      for(let j=0;j<22;j++){
        let x=178+n(j)*146,w=n(j+13)*22;
        fill([x,122,x+w,120,x+w+234,524,x+153,520],'#bfffee0b')
      }
      function tower(x,y,w,h){
        const lo=y+h;
        rect(x-w,y,2*w,547-y,'#102131');
        rect(x,y,w,547-y,'#091626');
        fill([x-w-4,y,x-w*.5,y-17,x,y-w*3.5,x+w*.42,y-21,x+w+4,y],'#0a1b2d');
        stroke([x-w,y,x-w*.5,y-17,x,y-w*3.5,x,y-w*3.5-23],'#0b1d2c',3);
        stroke([x-w,y,x-w*.5,y-17,x,y-w*3.5],ice,1.4);
        for(let i=-2;i<=2;i++){
          const u=x+i*w*.36;
          rect(u-2,y+7,4,h*.54,'#050e19');
          if(n(i+x)>.36)rect(u-1,y+10,2,h*.43,'#d59159');
          rect(u-2,lo+7,2,534-lo,'#46667948')
        }
        for(let b of [y,lo]){
          rect(x-w-4,b-4,2*w+8,7,'#071529');
          rect(x-w-4,b-4,w,2,'#487488')
        }
        for(let i=0;i<60;i++){
          const u=x-w+n(i+x)*w*2,v=lo+13+n(i+24)*(515-lo);
          rect(u,v,3,3+n(i)*8,i%15?'#07142080':'#e1a05d')
        }
      }
      tower(171,344,16,33);tower(329,238,28,68);tower(373,283,13,45);
      tower(294,291,14,47);tower(406,365,19,36);
      for(let j=0;j<6;j++){
        let x=69+j*72,y=310+j*15;
        const p=[x-3,541,x-3,y,x+75,y+15,x+75,542,x+62,544,x+59,y+71,
          x+53,y+52,x+36,y+31,x+19,y+45,x+12,y+60,x+9,544];
        fill(p,'#0a1926');
        stroke([x+10,522,x+13,y+60,x+19,y+45,x+36,y+31],'#426175',2);
        stroke([x,y-7,x+74,y+8],'#0a1524',6);
        for(let k=0;k<10;k++)rect(x+7*k,y+k*1.5-7,3,10,'#081728');
        for(let k=0;k<15;k++)dot(x-4,y+k*13,'#354654',9)
      }
      light(277,511,314,'#49899e',.56,.31);
      // Light scatters across the spires. Leave the moon's upper edge dark.
      for(let j=0;j<36;j++){
        const x=198+n(j)*96,dx=56+2.1*(x-198);
        fill([x,131,x+4+n(j+5)*10,133,x+dx+58,496,x+dx,498],'#91eef908')
      }
      for(let j=0;j<9;j++){
        const x=235+14*j,y=409+n(j)*69;
        rect(x,y,12,540-y,'#112431');
        fill([x-3,y,x+6,y-22,x+16,y],'#081622');
        rect(x+3,y+4,2,13,'#da975b')
      }
      for(let j=0;j<110;j++){
        const x=136+n(j)*286,y=488+n(j+55)*53;
        rect(x,y,3+n(j+6)*7,2+j%7,j%8?'#0c1b29':'#faa84f')
      }
      // Broken masonry frames the left bank.
      fill([0,0,240,0,166,41,113,87,77,146,55,209,68,400,122,483,161,495,164,558,0,558],night);
      for(let j=0;j<4;j++){
        const a=-16+j*11;
        stroke([a,394,a+3,195,a+23,128,a+65,60,a+152,0],'#17232d',6);
        rect(a,242,61,12,'#030810')
      }
      for(let i=0;i<31;i++){
        let x=66+n(i)*155,y=157-(x-64)*1.2;
        stroke([x,y-31,x-3,y+16,x+3,y+76*n(i+9)],night,1+n(i)*4)
      }
      rect(0,538,1600,362,grad(0,538,0,820,'#10222c','#07101b','#040710'));
      light(259,564,222,'#4f9dbc',.43,.69);
      for(let i=0;i<1380;i++){
        const x=n(i)*1600,y=539+n(i+46)*336;
        const moon=Math.abs(x-260)<n(i+4)*123;
        rect(x,y,3+n(i+1)*55,2,i%3?'#0107138a':moon?'#8bc5d69a':'#385b7161')
      }
    }
    function neck(){
      const hide=[1036,192,1170,53,1310,70,1465,196,1602,373,1620,610,1232,607,1197,484,1151,394,1096,339,1012,313];
      shape(hide,'#0c1422',night,6);
      clip(hide,()=>{
        // Imbricated scales bend from the jaw towards the water.
        for(let j=17;j>=0;j--)for(let i=0;i<15;i++){
          const id=j*17+i,q=n(id),x=970+42*i+(j%2)*21+j*11,y=44+34*j+14*sin(i*.49+j*.2)+q*10;
          const w=22+5*q,h=42+q*15;
          at(x,y,()=>{
            const k=sin(i*.56+j*.21)+.6*q;
            const rim=k>.89?'#486272':k>.42?'#243947':'#182330';
            const p=[-w,-8,w,-8,w-4,h*.55,11,h*.83,0,h,-13,h*.78,-w+3,h*.53];
            shape(p,grad(0,0,-8,h,night,k>.7?'#1a3040':'#0f1b29',rim),night,3);
            fill([0,1,15,10,w-4,h*.52,1,h-3,-6,h*.63],'#050c178f');
            for(let l=-2;l<=2;l++)stroke([l*8,13,l*6,h*.61,l*3,h-11],'#07112085',1.7);
            stroke([-w+3,h*.48,-13,h*.77,-1,h-2,7,h-8],i<4?'#c48046':rim,2.2);
            if(q>.61)dot(-14,h*.73,i<5?'#ffd57b':'#769899',4);
          },1,1,-.26-.03*i)
        }
        light(1076,360,260,'#d26a26',.26);
        light(1566,330,314,'#020612',.8,1.6);
        rect(1080,470,550,150,grad(0,470,0,620,'#05091000','#040a13cc'))
      });
      // Salt glints collect on the lower edge of each scale.
      clip(hide,()=>{
        for(let j=0;j<570;j++){
          const x=1120+n(j)*460,y=218+n(j+222)*381;
          dot(x,y,j%5?'#7fb7c232':'#fcac547d',2,j%4?2:4)
        }
      });
      // Stiff dorsal rays and three open gill covers.
      for(let j=0;j<12;j++){
        const x=1270+j*28,y=70+j*22;
        shape([x-30,y+8,x+21,y-46,x+75,y-24,x+47,y+41,x+11,y+39],'#0c1520',night,3);
        for(let k=0;k<7;k++){
          const u=x-23+k*7;
          stroke([u,y+6-k*7,x+21+k*3,y+27],'#040a14',2)
        }
        stroke([x-30,y+8,x+21,y-46,x+15,y+26],'#263844',2)
      }
      for(let j=2;j>=0;j--){
        const x=1163+31*j,y=226+25*j;
        shape([x-82,y+75,x+42,y-36,x+51,y+27,x+43,y+71,x+16,y+111,x-22,y+129],
          grad(x,y,x+50,y+71,'#08111e','#253844','#101321'),night,5);
        stroke([x+41,y+30,x+36,y+69,x+9,y+110,x-17,y+123],'#652d31',6);
        stroke([x+38,y+34,x+29,y+66,x+5,y+106,x-19,y+118],'#bc6a43',2)
      }
    }
    // Each branch is a tapered, ridged corallum. Offsets follow its normal.
    function tine(points,w,lit){
      const a=[],b=[],r=[];
      for(let j=0;j<points.length-2;j+=2){
        const x=points[j],y=points[j+1],dx=points[j+2]-x,dy=points[j+3]-y;
        const len=Math.hypot(dx,dy),steps=Math.ceil(len/6);
        for(let i=0;i<steps;i++){
          const q=i/steps,k=(j+q*2)/(points.length-2);
          const u=x+dx*q,v=y+dy*q,s=w*(1-k)**.66*(.85+.27*n(i+j+x))+1;
          const m=dy/len*s,h=-dx/len*s;
          a.push([u+m,v+h]);b.push([u-m,v-h]);r.push([u,v,m,h])
        }
      }
      a.push(points.slice(-2));b.push(points.slice(-2));
      shape(a.concat(b.slice().reverse()).flat(),'#261e23',night,3);
      const top=lit?a:b,base=lit?b:a;
      fill(top.concat(r.slice().reverse().map(([x,y])=>[x,y])).flat(),lit?'#7f462c':'#443136');
      stroke(top.flat(),lit?'#eca150':'#9a6542',2.7);
      stroke(base.flat(),lit?'#82a5ac':'#39404a',2);
      for(let i=0;i<r.length;i++){
        const [x,y,m,h]=r[i],s=lit?1:-1,q=n(i+round(x));
        const u=x+m*s*q,v=y+h*s*q;
        dot(u,v,q>.79?'#ffc775':'#1b141c',3,3);
        dot(x-m*s*.58,y-h*s*.58,'#53525a',5,3);
        if(i%5===1){
          const a=x-m*s,b=y-h*s;
          fill([a-6,b+4,a-m*s*.72-3,b-h*s*.72-6,a+6,b+4],'#504648');
          dot(a-m*s*.72-3,b-h*s*.72-6,'#a6a499',3,3)
        }
        if(i%3===0)oval(x,y,3,3,'#110f17','#825842',1.6)
      }
    }
    function crown(){
      tine([913,158,813,103,741,79,698,39,679,-25],22,true);
      tine([757,87,668,74,584,20,504,-12],13,true);
      tine([684,74,644,90,592,82],7,true);
      tine([743,82,748,42,731,9],8,true);
      tine([680,146,600,103,536,99,461,59,428,21],13,true);
      tine([526,95,449,82,390,51],8,true);
      tine([1091,201,1010,131,977,62,923,34,882,-23],31,true);
      tine([992,111,925,128,880,136,825,118],11,true);
      tine([994,97,1010,33,990,-30],15,true);
      tine([1082,215,1006,155,941,134,850,142,780,151,697,137,618,148,541,145,469,115,392,62],27,true);
      tine([547,145,507,103,497,64],9,true);
      tine([1120,187,1150,114,1215,48,1239,-15],26,false);
      tine([1179,95,1266,63,1311,16,1364,-14],14,false);
      tine([1079,183,1103,98,1089,42,1112,-17],22,false);
      tine([1153,185,1227,118,1313,87,1401,60,1489,45,1578,-23],28,false);
      tine([1301,90,1363,34,1364,-10],12,false);
      tine([1391,62,1448,108,1501,134,1579,132,1612,112],14,false);
      tine([1497,132,1539,161,1590,172],8,false);
      tine([1445,108,1470,97,1485,75],7,false);
      for(let i=-2;i<=2;i++){
        const x=600+i*8;
        stroke([x-6,131,x,137,x+5,158,x+3,165,x-3,168],night,9);
        stroke([x-6,131,x,137,x+5,158,x+3,165,x-3,168],i%2?'#84502c':gold,4);
        dot(x+1,143,cream,3,5)
      }
    }
    function skull(){
      // Three-quarter view. The bridge catches the lantern, the far cheek falls away.
      const contour=[824,441,821,402,855,348,912,270,924,227,912,211,944,197,975,163,
        990,151,1003,155,1021,162,1046,132,1055,132,1066,154,1118,121,1142,135,1194,117,1164,167,
        1218,166,1185,197,1196,235,1163,257,1181,265,1130,295,1094,298,1024,326,
        951,367,895,410,853,447,831,459];
      shape(contour,grad(942,214,1056,346,'#806449','#b38a5e','#59463d','#201b22','#74513a'),night,6);
      clip(contour,()=>{
        fill([810,421,896,367,978,263,1114,141,1222,85,1215,320,912,445,823,469],
          grad(935,277,1011,375,'#493336','#201a21','#6c4f41','#18141d'));
        fill([827,449,876,366,930,302,977,246,1113,129,1011,178,944,244,903,320,851,370],
          grad(847,390,1060,162,'#aaa081','#c1a77a','#8a6d56'));
        fill([896,315,922,257,938,208,981,155,1009,156,954,220,936,257],'#ae936b');
        fill([934,322,989,248,1065,174,1015,250,977,278,958,324],'#705548');
        fill([909,388,967,337,1053,292,1146,252,1098,293,1000,331],'#765c48');
        for(let i=0;i<97;i++){
          const x=841+n(i)*310,y=130+n(i+132)*302;
          stroke([x,y,x+7,y-6,x+15,y-19],i%3?'#1b16216b':'#c4a77a70',1+n(i+12)*2.2)
        }
        for(let i=0;i<490;i++){
          const x=824+n(i)*371,y=123+n(i+92)*315;
          dot(x,y,i%4?'#110e1b75':'#b8966b75',2+floor(n(i+9)*3),2+n(i)*2)
        }
        for(let i=0;i<17;i++){
          const x=881+i*11,y=371-i*13+5*sin(i*3);
          oval(x,y,2+n(i)*3,4,'#241920');dot(x-3,y+4,'#bea078')
        }
        for(const p of [[855,354,873,356,882,344,890,344,906,323],[949,182,961,211,955,218,959,229],
          [977,350,994,333,993,321,1013,300],[1081,282,1108,269,1115,250,1133,246,1149,217],
          [995,129,1007,175,980,212,978,226,932,293],[857,436,881,389,914,360,949,311]]){
          stroke(p,'#38222a',3);stroke(p.map((v,i)=>i%2?v+3:v),'#d09561',1.6)
        }
      });
      clip(contour,()=>{
        // Keep the skull inside the deep-sea shadow. A small warm plane remains
        // on the snout while the eye socket, cheek and crown recede in darkness.
        c.save();c.globalCompositeOperation='multiply';
        const shadow=c.createLinearGradient(830,375,1196,170);
        shadow.addColorStop(0,'#f2e5cf');shadow.addColorStop(.28,'#a5a9a7');
        shadow.addColorStop(.59,'#616b75');shadow.addColorStop(1,'#232b37');
        c.fillStyle=shadow;c.fillRect(815,115,410,350);c.restore();
        // Short seams follow the long muzzle and the broken cheek plates.
        stroke([837,419,858,392,869,372,884,362,895,343,916,326,926,305],night,5);
        stroke([842,414,861,389,873,370,889,359,900,341,918,323], '#ab8c65a8',1.7);
        stroke([899,350,922,342,938,328,951,309,967,297],night,5);
        stroke([902,347,923,339,939,325,952,307,966,296],'#b08a61',1.7);
        stroke([958,363,980,345,1002,335,1026,316,1041,310],night,5);
        stroke([961,360,982,342,1005,332,1028,314,1042,308],'#b18b64',1.6);
        stroke([1005,203,1020,184,1035,177,1047,158],night,4);
        stroke([1007,200,1022,182,1037,174,1048,158],'#b69a70',1.5);
        // Pitted pores sit in small clusters along the bone's upper ridge.
        for(let i=0;i<28;i++){
          const x=846+n(i+411)*190,y=337+n(i+733)*76,q=1+n(i+122)*2.8;
          oval(x,y,q*1.3,q,'#15151b','#4b3d38',1.4);
          dot(x-q*.36,y-q*.72,'#c2a47a75',1.5,1.5)
        }
        // The lamplight appears as a few close, beveled pixels at the muzzle.
        for(let i=0;i<8;i++){
          const x=846+i*8,y=378-i*6;
          stroke([x,y,x+3,y-4,x+8,y-5],i%3?'#a78257':'#d8b27b',1.5)
        }
      });
      stroke(contour.slice(0,20),'#c7955e',3.6);
      stroke([828,444,826,404,865,344,919,270],'#d5b27e',2.2);
      stroke([835,456,888,412,955,364,1024,326,1097,296],'#a66c43',2.2);
      shape([836,441,833,412,843,389,870,368,879,377,865,406,853,411],night,'#b57848',3);
      stroke([833,422,835,403,847,386,869,369],'#c88c53',2.2);
      // Recessed orbit with a dark iris and a small reflection of the lantern.
      shape([1004,289,1014,234,1049,194,1119,170,1156,178,1133,198,1122,235,1088,268,1044,273],
        grad(1060,179,1082,274,'#221821','#05070d','#16121b'), '#3a292a',5);
      oval(1067,229,39,36,'#090910');
      oval(1063,232,29,26,grad(1066,216,1076,262,'#07070c','#311c1b','#ae5622'));
      oval(1059,229,22,22,'#080811');
      stroke([1047,251,1066,256,1083,248,1090,237],'#dd8d42',2);
      fill([1007,244,1047,192,1136,160,1150,181,1099,196,1054,211],night);
      stroke([982,248,1028,201,1064,181,1114,165,1135,143],'#bc8652',6);
      stroke([1003,226,1030,199,1067,181],'#cfab75',2);
      stroke([1030,278,1094,261,1126,235,1139,203],'#916449',4);
      for(let i=0;i<16;i++){
        const x=1118+i*4,y=266-4*i+6*sin(i);
        oval(x,y,3+i%4,4,night,'#84604e',2);
        dot(x-4,y-4,'#e0aa70')
      }
      dot(1046,224,'#d8bd8c',4,6);dot(1050,220,'#f6e1aa',3,3);dot(1058,226,'#b9854d');
      dot(1046,236,'#cc6939',6)
    }
    function dais(){
      // One broad altar plane carries both objects. Its wider left rear edge
      // receives the distant lantern, while the near rim remains visible in
      // front of the claw. This makes the scale change read as depth instead
      // of two unrelated translations.
      at(930,0,()=>{
        c.save();c.scale(1.35,1);c.translate(-960,0);
        const p=[819,615,826,578,851,570,860,552,1046,545,1095,568,1109,618];
        shape(p,grad(820,566,1070,608,'#90603c','#352731','#110e19'),night,5);
        for(let j=0;j<4;j++){
          const x=874+j*58;
          stroke([x-22,614,x-18,598,x,581,x+19,598,x+21,614],'#130e19',12);
          stroke([x-23,614,x-18,596,x,581,x+22,601],j<3?'#ae7343':'#503b37',3);
          fill([x-18,616,x-11,599,x,589,x+14,604,x+16,616],night)
        }
        shape([840,555,909,538,1030,540,1083,553,1080,569,988,581,847,574],'#463032',night,5);
        fill([841,555,917,536,1030,539,1089,553,978,564],grad(841,555,1060,556,'#ffbd68','#ac6938','#30232a'));
        stroke([827,603,829,578,853,573,842,557,913,541],'#ffbf60',4);
        stroke([845,557,978,565,1034,560],'#e5994c',2);
        // Contact shadows establish where the rear lamp and near claw meet
        // the same plane, including the visible overlap zone.
        oval(820,565,63,10,'#120e18b8','#a46b3d',1.5);
        oval(966,579,112,13,'#100d16c4','#8f5a39',1.5);
        oval(959,552,72,8,'#150f19');
        for(let i=0;i<160;i++){
          const x=833+n(i)*255,y=551+n(i+38)*29;
          dot(x,y,i%4?'#160f1c88':'#e0a551',2+n(i)*7)
        }
        for(let j=0;j<3;j++){
          const x=[854,1001,1081][j];
          for(let i=0;i<22;i++){
            const u=x+30*n(i+j)-20,v=570+12*n(i+j+10);
            dot(u,v,i%3?'#4e4927':'#91713c',4,4+10*n(i))
          }
        }
        c.restore()
      })
    }
    function chime(x,y,len,s,t){
      at(x,y,()=>{
        for(let i=-1;i<=1;i++){
          stroke([i*5,-16,i*5+3,-6,i*5,9,1,17],'#3d0f1a',5);
          stroke([i*5-2,-16,i*5,-6,i*5-2,9,1,17],'#af392a',2)
        }
        for(let f of [-1,1])oval(f*9,27,9,7,null,'#902b20',2.6);
        stroke([0,14,0,len],'#882322',3);
        oval(0,len,5,7,night,brass,2);
        at(0,len+7,()=>{
          oval(0,32,4,6,brass);
          shape([-19,29,-13,20,-10,3,0,-2,10,3,14,21,20,29],
            grad(-16,0,13,0,'#6a3125','#ffc260','#713925','#26131a','#5b3729'),night,3);
          oval(0,28,19,4,night,brass,2);
          stroke([-13,19,12,19],brass,2);dot(-9,6,cream,2,8)
        })
      },s,s,.044*sin(t*1.4+x))
    }
    function hull(){
      for(let f of [-1,1])at(800,0,()=>{
        fill([-2,816,86,842,421,900,-3,900],night);
        for(let j=0;j<4;j++){
          stroke([0,819+j*16,126,851+j*16,375,901+j*16],'#3d2224',11);
          stroke([0,815+j*16,126,847+j*16,375,897+j*16],j?'#73402b':'#db8942',2)
        }
      },f,1);
      rect(770,811,60,89,'#130e17');oval(800,812,30,6,'#472327',brass,2);
      for(let j=0;j<3;j++)for(let i=0;i<12;i++){
        let x=757+i*7,y=838+j*10+5*sin(i*.3);
        stroke([x,y,x+6,y+8],night,10);
        stroke([x,y,x+6,y+8],'#6d3c2b',6);
        dot(x,y,brass,3)
      }
    }
    function scene(t,tap,red,lift,wave,y){
      const {layer}=Ferry,dy=2*round(2*sin(t*.86)+3*red-17*lift);
      layer('bank',bank);
      layer('neck',neck,0,dy*.4);
      flash(252,128,153,'#54ceee',.22+.04*sin(t*.7));
      // Push the antlers back into the seawater haze while retaining their
      // silhouette and the ridged highlights along the branches.
      fade(.8,()=>layer('crown',crown,0,dy));
      // Pivot at the orbit so the muzzle clears the rising cup.
      at(1032,dy+213,()=>{
        layer('skull',skull,-1049,-228);
        flash(0,0,29,'#ff9b35',.19+.2*tap+.25*red)
      },1,1,.032+.11*lift+.008*sin(t*.86));
      at(0,dy,()=>{
        for(let [x,b,l,k] of [[863,143,62,.74],[812,151,47,.69],[1314,91,80,1],[1405,69,126,.86]])
          chime(x,b,l,k,t+tap);

        flash(870,364,139,'#ff961b',.11+.09*tap+.08*lift);
        // A fine, slightly slanted chain descends from the near antler tine
        // to the lamp eye. The dark bronze socket is fixed into the branch.
        at(612,145,()=>{
          stroke([-14,-7,-6,-2,5,2,13,-5],'#11101a',11);
          stroke([-13,-7,-5,-2,6,2,12,-5],'#554635',6);
          stroke([-10,-7,-3,-2,7,1,10,-5],'#97704a',1.8);
          oval(2,3,4.2,6.5,null,'#120e16',2.2);
          oval(2,3,2.4,4.2,null,'#93714d',1.4)
        },1,1,-.42);
        chain(612,145,820+wave,288+y-dy-45*lift,7,'#71583c')
      });
      for(let j=0;j<2;j++)for(let i=0;i<16;i++){
        let x=1204+i*21+j*25,v=286+12*i+31*j+21*sin(i*.38)+dy*.4;
        const a=.44+.29*sin(t*1.1-i*.38+j)+tap*.23;
        flash(x,v,17,'#38bacd',a*.49);
        fade(a,()=>dot(x-2,v-2,'#99fcf2',i%3?4:6,4))
      }
      flash(1177,378,174,'#e58434',.085+.025*sin(t*1.6)+.09*tap);
      for(let i=0;i<90;i++){
        const x=1180+n(i)*423,v=592+n(i+19)*21;
        dot(x+5*sin(t+i),v,i%4?'#06101b':'#436d7a83',6+24*n(i),2)
      }
      for(let i=0;i<117;i++){
        const x=n(i)*1600,v=(n(i+5)*630+t*311)%630;
        stroke([x,v,x-2,v+n(i+6)*26],'#b3d5df24',1.5)
      }
      flash(618,415,405,'#ff941c',.13+.03*sin(t*2)+red*.22);
      flash(865,549,145,'#ffac51',.14+.11*tap,.43)
    }
    function lamp(wave,y,lift,fn){
      // Pivot at the lamp's bottom rim so the smaller lantern still meets
      // the water. Its contents share this exact projection.
      // Keep the lantern in the rear plane. The shared bottom anchor lets its
      // glass, contents, glow and reflection move as one object while the
      // foreground claw can overlap it cleanly.
      // The lantern is a distant plane. Its smaller scale, higher waterline
      // and softer contrast leave the stone dais and claw in the foreground.
      // Keep this anchor aligned with the chain endpoint and the cast glow.
      at(820+wave*.45,590+y*.45-28*lift,()=>{
        c.rotate(wave*.012);
        c.scale(.50,.51);
        c.translate(-600,-618);
        c.globalAlpha*=.62;
        fn()
      })
    }
    function content(wave,y,lift,fn){
      at(820+wave*.45,590+y*.45-28*lift,()=>{
        c.rotate(wave*.012);c.scale(.50,.51);c.translate(-600,-618);
        clip([466,256,512,240,688,240,734,256,714,462,688,564,512,564,486,462],fn)
      })
    }
    function lampDetail(t,tap){
      at(600,420,()=>{
        const glass=[-134,-164,-88,-180,88,-180,134,-164,114,42,88,144,-88,144,-114,42];
        // Fluted side ribs carry small chips and hammer marks in the same
        // two-pixel rhythm as the furnace shell.
        for(const side of [-1,1]){
          stroke([side*133,-156,side*123,-91,side*119,-18,side*108,57,side*97,130],'#130f18',7);
          stroke([side*130,-151,side*120,-91,side*116,-18,side*105,57,side*94,126],'#80563d',2.2);
          stroke([side*124,-143,side*115,-86,side*111,-19],'#e3ad69a0',1.5);
          for(let i=0;i<13;i++){
            const y=-130+i*19+2*sin(i*.8),x=side*(124-i*.18);
            oval(x,y,2.3,3.2,'#100e18','#6f4b37',1.3);
            if(i%3===0)dot(x-side*2,y-2,'#d09a5d',2,2)
          }
        }
        clip(glass,()=>{
          // Smoke the glass at its edges and leave the wick as the warm core.
          c.save();c.globalAlpha=.28;
          shape(glass,'#111522',null);
          c.globalCompositeOperation='multiply';
          const shade=c.createLinearGradient(-126,0,126,0);
          shade.addColorStop(0,'#131722');shade.addColorStop(.24,'#68707b');
          shade.addColorStop(.50,'#e0bc7b');shade.addColorStop(.78,'#53434a');shade.addColorStop(1,'#121520');
          c.globalAlpha=.52;c.fillStyle=shade;c.fillRect(-138,-184,276,340);c.restore();
          // Narrow mineral seams break the large pane into hand-cut facets.
          stroke([-96,-156,-100,-105,-91,-37,-91,34,-79,123],'#0d101a',5);
          stroke([-95,-153,-98,-102,-89,-36,-89,34,-77,120],'#d59a56a8',1.8);
          stroke([94,-153,98,-103,88,-35,89,38,76,121],'#10131d',5);
          stroke([92,-151,96,-102,86,-35,87,38,74,118],'#edbd70a0',1.8);
          stroke([-69,-131,-72,-80,-64,-27,-66,31,-57,104],'#fff0be36',3);
          stroke([66,-129,70,-81,62,-32,63,30,55,105],'#080d173f',4);
          shape([-78,-116,-65,-132,-46,-125,-53,-102,-68,-89], '#ddc28b22','#d6ad7073',1.5);
          shape([52,-124,70,-136,82,-113,76,-89,61,-97], '#10152124','#d6ad7068',1.4);
          stroke([-79,109,-56,117,-31,120], '#e9bc7968',1.5);
          stroke([33,121,58,117,78,107], '#d69d5c62',1.5);
          // Small bubbles and gold grains gather just above the lamp's rim.
          for(let i=0;i<20;i++){
            const x=-54+n(i+953)*108,y=74+n(i+1217)*50,r=1+n(i+142)*2;
            dot(x,y,i%4?'#c8935260':'#ffe1a16e',r+1,r)
          }
          stroke([-25,-149,-12,-154,-2,-150,11,-154,25,-148], '#ffe3a06b',1.5)
        });
        // A short wick glints with the idle flame without enlarging its halo.
        fade(.52+.1*sin(t*1.5)+tap*.12,()=>{
          stroke([38,84,40,69,37,57], '#ffce75',1.8);
          dot(39,68,'#fff0b1',3,4);dot(37,57,'#ffd887',2,4)
        })
      })
    }
    function surface(t,tap,red,wave=0,y=0){
      // Keep the near-water shimmer on the lamp's horizontal bob. The lift
      // motion raises the lantern for inspection while the waterline stays put.
      const ox=wave,oy=y;
      const center=820+ox*.45;
      for(let i=0;i<148;i++){
        const q=n(i),x=center+(n(i+117)-.5)*(260-120*q)+11*sin(t+i);
        fade((.26+.2*sin(t*2+i))*(1-q*.8),()=>dot(x,618+oy+q*184,
          red>.32?'#ff5220':i%4?'#ff9630':'#ffe183',3+n(i+14)*28,2))
      }
      for(let i=0;i<110;i++){
        const q=n(i),x=center+1+(n(i+97)-.5)*(210-118*q);
        dot(x+11*sin(t+i),625+oy+q*150,i%3?'#ff812540':'#ffc64c6e',3+n(i+3)*18,2)
      }
      for(let i=0;i<5;i++){
        const u=(t*.32+i*.2)%1;
        fade((1-u)*.34,()=>oval(center+1,616+oy,88+u*96,7+u*11,null,i%2?gold:'#f9b858',1.5))
      }
      flash(center,626+oy,148,'#ff7c1a',.13+tap*.07,.27);
      Ferry.layer('prow',hull)
    }
    return {scene,dais,lamp,content,lampDetail,surface}
  })();
