/* Lantern crossing. Painted once on half-resolution plates. All coordinates
   are in the same 1600 x 900 space as the glass and the physical targets. */
const Ferry=(()=>{
  const deep='#080711',tar='#0e0c16',blue='#242533',rope='#594139',salt='#9c7858';
  const faces=new Map(),n=noise;
  function plate(name,draw,density=.5){
    if(faces.has(name))return faces.get(name);
    const el=document.createElement('canvas'),old=c;
    el.width=1600*density;el.height=900*density;
    try{
      c=el.getContext('2d');c.scale(density,density);c.lineJoin='round';
      draw();
      const a=c.getImageData(0,0,el.width,el.height),d=a.data;
      for(let i=0;i<d.length;i+=4)if(d[i+3]){
        const x=(i/4)%el.width,y=floor(i/4/el.width);
        const chip=n(i+23)-.5,etch=n(floor(x/3)+floor(y/3)*807)-.5;
        const k=(chip+.7*etch)*Math.min(24,2+d[i+1]/6)+((x+y)%2?1:-1)*1.4;
        for(let j=0;j<3;j++)d[i+j]=round((d[i+j]+k)/3)*3
      }
      c.putImageData(a,0,0)
    }finally{c=old}
    faces.set(name,el);return el
  }
  function layer(key,draw,x=0,y=0,density=.5){
    c.drawImage(plate(key,draw,density),round(x),round(y),1600,900)
  }
  function grad(x,y,u,v,...colors){
    const g=c.createLinearGradient(x,y,u,v);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
  }
  function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function pair(f){at(0,0,f);at(0,0,f,-1,1)}
  function shreds(x,y,h,span,m,col,seed=0){
    for(let i=0;i<m;i++){
      const a=seed+i*90,b=x+(n(a)-.5)*span,len=(.14+.9*n(a+1))*h;
      let d=[b,y];
      for(let j=1;j<=9;j++)d.push(b+sin(i+j*.65)*j*.92+j*n(a+6),y+j*len/9);
      stroke(d,col,1+3.3*n(a+5));
      if(n(a)>.64)oval(d.at(-2),d.at(-1),2,4,rope)
    }
  }
  function spire(x,y,k,col){
    at(x,y,()=>{
      shape([-47,60,-36,-42,-28,-54,-25,-108,-18,-121,-12,-156,-6,-163,0,-238,7,-161,14,-151,18,-123,29,-109,32,-67,41,-52,51,75],col,null);
      for(let i of [-1,1])at(0,0,()=>{
        shape([16,-76,59,-43,102,-38,85,-37,44,-25,26,1],col,null);
        shape([14,-100,26,-132,29,-179,31,-132,38,-89,33,-65],col,null);
        stroke([29,-131,33,-114,35,-65],blue,2)
      },i,1);
      for(let j=-1;j<2;j++)stroke([j*9,-105+abs(j*4),j*9,-79],'#768489',2)
    },k,k,.05)
  }
  function shore(){
    rect(0,0,1600,900,grad(0,0,0,600,'#0c0d19','#262b3d','#63717a','#172035'));
    light(507,333,508,'#89b8ac',.74,.8);
    for(let i=0;i<87;i++){
      const x=n(i)*1600,y=n(i+104)*560;
      light(x,y,n(i+75)*183+110,i%3?'#14243b':'#9eadba',n(i+4)*.175,.18+n(i+12)*.9)
    }
    for(let i=0;i<25;i++)fade(.1+n(50+i)*.23,()=>spire(n(i+77)*1600,524,.33+n(73+i)*1.43,'#122239'));
    for(let i=0;i<36;i++)fade(.065*n(i*4),()=>shape([555+i*20,-40,606+i*20,-40,120+i*19,479,-75+i*19,522],'#bbd9bb',null));
    for(let i of [29,318,825,1432])fade(.56,()=>spire(i,545,i===318?1.2:1.58,'#172034'));
    for(let i=0;i<64;i++)light(n(i+197)*1600,432+n(i)*163,120+n(i+99)*372,i%2?'#112036':'#97ada1',n(34+i)*.22,.09);
    // The broken rib of a bridge. No horizon light source.
    for(let i of [0,1])at(i?1600:0,0,()=>{
      shape([-6,-15,198,-15,243,28,340,71,299,81,244,73,160,128,125,188,99,258,96,329,169,421,191,518,163,625,-10,645],tar,null);
      shape([36,-5,176,-5,221,35,316,68,252,66,176,53,127,55],blue,null);
      for(let j=0;j<4;j++)stroke([314-j*21,72-j*9,237-j*21,69-j*6,146-j*14,121-j*5,101-j*11,197,77-j*12,323,132-j*19,434],j%2?'#15192b':'#282938',7);
      shreds(182,62,155,153,17,tar);
      shreds(92,260,185,25,16,tar);
      for(let j=0;j<23;j++){
        const x=n(j+32)*286,y=496+n(j)*103;
        shape([x-12,565,x,y-50*n(j+7),x+9,y,x+47,616],j%2?tar:'#242130',null)
      }
      chain(263,-6,280,70,15,'#38323a');chain(280,70,274,192,15,'#38323a');
      jewel(274,194,4,rope)
    },i?-1:1,1);
    for(let i=0;i<16;i++)light(350+n(i+15)*1190,536+n(i+90)*80,300,'#98afab',.05,.16);
    // Surface beyond the boat.
    rect(0,532,1600,368,grad(0,532,0,890,'#1e2938','#131421','#07050e'));
    light(474,558,539,'#a4c5b9',.36,.29);
    for(let j=0;j<2130;j++){
      const x=n(j+10)*1600,y=532+n(j+2)**2*372;
      fade(.11+.57*n(j+37),()=>rect(x,y,(n(j+1)*.86+.1)*(y-400)*.21,1+n(j+90)*(y-465)/118,j%7?tar:'#50616d'))
    }
    blot(-27,392,280,810,.8);blot(1512,386,317,760,.75);
    blot(811,947,1470,310,.76)
  }
  // Knotted salt-stiffened fishing net, receding folds and torn silk.
  function keeper(){
    const cloak=[756,606,813,507,815,390,884,304,898,196,951,127,953,99,1049,31,1103,19,1158,36,1196,36,1256,80,1290,143,1312,226,1361,250,1455,275,1513,357,1612,372,1612,650];
    shape(cloak,grad(835,374,1460,80,'#231824','#0d0b14','#181522','#141421','#0b0811'),deep,8);
    for(let i=0;i<6;i++){
      let y=13*i;
      shape([1235+y,163+1.6*y,1310+y,214+1.7*y,1463+y,251+1.8*y,1527+y,315+2.1*y,1452+y,273+2*y,1350+y,258+2*y],i%2?'#211e29':deep,null)
    }
    shape([892,305,898,195,950,129,957,98,1041,41,1109,24,1150,52,1259,98,1176,77,1115,97,1148,146,1141,217,1068,356,1041,415],grad(900,203,1141,114,'#8d5d42','#392634','#17151f','#070810'),null);
    shape([901,309,897,239,928,188,989,137,1038,123,1088,142,1121,196,1111,263,1067,340,1038,411,942,384],deep,null);
    // The interior is kept unlit, save for a comb of droplets near the hem.
    shape([895,269,879,220,937,147,957,111,1049,64,1099,68,1147,157,1156,254,1107,376,1081,416,1109,246,1082,172,1035,153,978,174,923,214],grad(906,253,1140,114,'#724338','#37222a','#201923','#15131c'),ink,5);
    for(let j=0;j<10;j++){
      const a=j*3;
      stroke([883+a,240+a*.75,925+a,174+a*.83,1003+a,116+a,1040+a,108+a,1087+a,139+a,1120+a,208+a,1117+a,303+a,1063+a,411+a],['#0c0913','#5f4038','#362632','#15131e'][j%4],2+n(j)*3);
      if(j%3===1)stroke([886+a,241+a*.75,925+a,175+a*.83,965+a,147+a],j===1?'#ac774d':'#744c3b',2.4)
    }
    for(let i=0;i<31;i++){
      const x=910+5*i,y=245-84*sin((i+3)*.079),h=(78+n(i+16)*145)*(i>14?1:.72);
      stroke([x,y,x-9,y+42,x-7,y+61,x-22+n(23+i)*40,y+h],i%5?'#12101a':'#211a22',1+n(i)*4);
      if(i%4===0)oval(x-7,y+61,1.7,3.5,'#76543c')
    }
    for(let i=0;i<9;i++){
      const x=i*15,j=4*sin(i);
      shape([1107+x,42+x*.4,1182+x,140+x*.7,1182+x*.73,239+x*.9,1093+x*1.23,467+j,1155+x,242+x*.66,1162+x,149+x*.6],i%2?'#201a24':deep,null);
      stroke([1114+x,53+x*.49,1180+x,142+x*.7,1178+x*.73,243+x*.9,1114+x*1.23,426+j],i%3?'#241e28':'#332833',2)
    }
    shreds(886,237,240,24,8,'#231720');
    shreds(1117,260,240,30,15,'#0c0911');
    shreds(1198,268,290,94,26,'#191520',17);
    shreds(845,386,183,44,13,tar);
    stroke([815,476,814,395,876,313,881,229,949,131,958,102,1049,33,1101,21],'#805744',4);
    stroke([954,104,1040,52,1091,38,1066,55,1022,75,987,101],'#46333a',6);
    for(let i=0;i<32;i++){
      let x=901+n(i+176)*153,y=238-(x-901)*.78+n(i*8)*114;
      if(y<228-(x-901)*.66)stroke([x,y,x+15,y-9],salt,1.5)
    }
    for(let j=0;j<4;j++){
      let x=1294+j*40,y=258+j*9;
      for(let i=0;i<=13;i++){
        const q=i/13,a=x-q*(135+25*j),b=y+q*(185+j*32)+sin(q*3.14)*46;
        oval(a,b,4+4*n(i),6,deep,j%2?'#35242b':'#49312e',2)
      }
    }
    // Brooch made from the spine of a ray.
    at(1273,306,()=>{
      for(let j=0;j<7;j++)pair(()=>shape([1,j*8,26-j*2,j*9-26,17,j*9-6,0,j*8+7],j%2?'#4d3636':'#755340',deep,2));
      jewel(0,0,14,'#492530',1.8);
      stroke([0,20,-8,58,-11,87],rope,3);jewel(-11,88,5,salt)
    },1,1,.47);
    // The seams continue around the shoulder and disappear into the cowl.
    for(let i=0;i<17;i++){
      let x=830+i*6;
      stroke([x+53,280+n(i)*54,x+14,371,x,444,x-33,551,x-23,599],i%3?'#1c121b':'#0c0912',2+9*n(i+1))
    }
    for(let i=0;i<38;i++){
      let x=936+i*5,y=159-16*sin(i*.08)+n(i+14)*5;
      if(i<7)y+=56-i*7;
      stroke([x,y,x-6,y+28,x-24,y+68+55*n(i*2)],i%4?'#0d0b14':'#211521',1+3*n(i+238))
    }
    for(let i=0;i<39;i++){
      let x=934+i*5,y=149-(i-15)*1.3+Math.pow((i-15)*.34,2);
      stroke([x,y,x-6,y+6],i%6?'#594136':'#996e4a',2.3)
    }
    for(const j of [0,1])for(let i=0;i<44;i++){
      let q=i/43,x=1101+160*q,y=116+j*8+q*169+62*sin(q*PI);
      oval(x,y,2.6,3,deep,'#49322b',1.4)
    }
    for(let i=0;i<18;i++){
      let x=1273+11*i,y=305+3*i+18*sin(.17*i);
      stroke([x,y,x+11,y+42,x+3,y+93],i%4?'#2a2028':'#644437',1.7);
      if(i%2)oval(x,y,2.1,3.5,'#5b433a',ink,1)
    }
    blot(1529,498,547,330,.71)
  }
  function palm(){
    // Sleeve, then the supporting palm. The first two digits are closer
    // to the viewer and curl around the pedestal in a separate pass.
    shape([1137,487,1274,400,1493,396,1574,351,1610,337,1616,649,1373,648,1144,601],tar,deep,8);
    for(let j=0;j<12;j++){
      const x=1218+j*31,y=454+n(36+j)*40-j*4;
      shape([x-50+n(23+j)*51,527+n(j)*100,x-32,y,x+17,y-52,x+93,y-61,x+28,y-27,x-16+36*n(j+11),y+18,x-2,503+n(j+8)*99],j%2?'#1f1924':'#28232d',deep,5)
    }
    for(let f=0;f<3;f++){
      const x=1287-f*34;
      shape([x+45,631,x-59,605,x-94,544,x-34,449,x+17,419,x+36,423,x+4,464,x-16,527],f===1?'#694633':'#261c27',deep,5);
      stroke([x+17,420,x-29,452,x-59,519,x-38,568],f===1?'#bf8451':'#55403c',3);
      shreds(x,561,95,79,14,tar)
    }
    for(let i=0;i<49;i++){
      const x=1182+i*9,y=522+n(i+45)*87;
      stroke([x-15,y-43,x,y+22,x-8,y+37],i%3?'#0d0b12':'#30222a',1+n(i)*6)
    }
    for(let i=0;i<7;i++){
      const x=1246+41*i,y=461+n(31+i)*53;
      stroke([x-31,y-18,x-7,y+42,x+17,y+70,x+48,y+86],i%2?tar:'#0c0912',8);
      stroke([x-28,y-20,x-7,y+42,x+17,y+70,x+48,y+86],i%2?'#473032':blue,3)
    }
    for(let j=0;j<4;j++)for(let i=0;i<29;i++){
      const x=1189+13*i,y=451+j*11-i*2+sin(i*.116)*78;
      stroke([x,y,x+11,y+3],'#0c0810',6.3);
      stroke([x,y,x+10,y+2],j%2?'#39252c':'#2a2027',3.4)
    }
    for(let i=0;i<11;i++){
      const x=1222+33*i,y=460+sin(i*.38)*63-i*4;
      oval(x,y,7,10,deep,'#523529',3);
      if(i%2){
        stroke([x,y+6,x+3,y+19,x+1,y+49],deep,4);
        jewel(x+1,y+49,4,salt,2.3)
      }
      shreds(x,y+11,80,12,3,tar,i*71)
    }
    for(let j=0;j<6;j++){
      let x=1193+j*9,y=529-j*14;
      stroke([x-8,y+4,x+3,y+9,x+21,y-4,x+28,y+4],'#925f3e',3.7)
    }
    blot(1605,441,373,379,.8);
    const skin=grad(932,518,951,624,'#a26a47','#654034','#33222b','#201821');
    shape([1208,482,1148,511,1093,499,1039,493,1013,530,917,537,895,587,947,607,1036,616,1111,587,1175,565,1213,576,1187,536],skin,deep,6);
    function digit(x,y,a,b,d,e,f,g,w,m){
      const joints=[x,y,a,b,d,e,f,g];
      stroke(joints,deep,w+8);
      stroke(joints,'#402730',w);
      stroke(joints.map((v,i)=>i%2?v-w*.24:v),'#8b5940',w*.43);
      stroke(joints.map((v,i)=>i%2?v-w*.45:v),m,2.8);
      for(let [u,v] of [[a,b],[d,e]]){
        oval(u,v,w*.51,w*.52,'#593632');
        stroke([u+9,v-8,u-1,v-12,u-9,v-6],m,2);
        stroke([u+3,v+8,u,v+4,u+2,v-4],'#2e1820',2)
      }
      shape([f+12,g+1,f-5,g-15,f-17,g-41,f-21,g-13,f-18,g+4,f-5,g+11],m,deep,3);
      stroke([f-19,g-11,f-15,g+2,f-7,g+7],'#72503d',2)
    }
    digit(1020,543,924,540,866,513,848,471,21,'#ce8a55');
    digit(1134,548,1103,513,1081,468,1049,455,35,'#bc7044');
    digit(1071,553,941,581,856,561,816,526,28,'#d69051');
    digit(1081,563,974,601,896,595,859,569,26,'#bf7747');
    for(let j=0;j<21;j++){
      const x=1019+n(j)*124,y=560+n(18+j)*40-(x-1019)*.24;
      stroke([x,y,x+42,y-21,x+63,y-23],j%4?'#45252c':'#77503f',1+n(j)*2.5)
    }
    stroke([1213,482,1153,510,1124,506,1107,490],'#ab704b',3)
  }
  function fingers(){
    shape([1127,518,1070,525,1026,549,998,550,967,536,989,569,1010,579,1040,572,1090,561,1137,535],grad(1060,533,1076,580,'#9b6142','#4b2e30','#1f1722'),deep,5);
    shape([990,569,967,533,996,546,1008,564],salt,deep,3);
    stroke([999,552,1027,550,1072,526,1103,522],'#d48651',3);
    stroke([1043,543,1052,545,1063,563,1060,573],ink,17);
    stroke([1043,543,1052,545,1063,563,1060,573],'#a3673c',8);
    jewel(1056,554,8,'#873c2c');
    for(let i=0;i<6;i++)stroke([1009+i*4,558,1016+i*4,571],dark,2)
  }
  // Hexagonal funerary lantern, painted around the movable stele.
  function housing(){
    at(600,420,()=>{
      oval(0,-310,27,31,null,ink,18);oval(0,-310,27,31,null,'#865035',10);
      oval(0,-310,24,29,null,'#d69350',2.7);
      pair(()=>{
        chain(77,-455,22,-322,20,'#66503f');
        chain(151,-445,119,-185,12,'#423234');
        shape([-4,-299,36,-296,45,-265,84,-229,147,-210,168,-195,120,-165,0,-166],tar,deep,7);
        shape([3,-281,19,-279,32,-250,80,-223,54,-209,2,-200],'#32232c',deep,5);
        for(let j=0;j<5;j++){
          const a=j*10;
          stroke([a*.5,-278,a*1.2+7,-245,a*2+21,-219,a*2+26,-202],j%2?'#784138':'#130e17',5);
          stroke([a*.5,-278,a*1.2+7,-245,a*2+21,-219,a*2+26,-202],j%2?'#bf7947':'#66372c',1.8)
        }
        shape([95,-227,113,-262,133,-282,125,-257,130,-223,149,-201,106,-209],'#3c2930',ink,5);
        stroke([112,-221,112,-249,130,-280],copper,3);
        // Outer strut and finial.
        shape([131,-180,173,-222,187,-265,192,-212,166,-156,146,-17,124,95,134,141,157,158,154,177,92,188,68,161,100,104],grad(100,0,176,0,'#160d15','#785039','#1c121c','#3a2526'),deep,5);
        stroke([162,-169,134,-7,113,95,124,139],ink,12);
        stroke([162,-168,133,-9,113,95,124,139],'#c3723f',2.3);
        shape([152,-125,188,-103,168,-11,138,32,161,-12,179,-96],rope,deep,5);
        chain(167,-181,170,-90,10);
        jewel(170,-85,6,'#ac5032');
        shreds(170,-89,130,8,3,tar,6);
        for(let j=0;j<4;j++){
          const x=141-6*j,y=22*j+24;
          shape([x-17,y,x+4,y-14,x+17,y-36,x+15,y-10,x+5,y+1,x-2,y+17],j%2?'#724532':'#40282a',deep,3);
          stroke([x+3,y-7,x+13,y-23],copper,2)
        }
      });
      const glass=[-134,-164,-88,-180,88,-180,134,-164,114,42,88,144,-88,144,-114,42];
      shape(glass,grad(0,-167,0,145,'#773620','#f1a044','#ffce79','#bc5126','#4e1e1b'),ink,6);
      light(2,-5,155,'#ffe9ac',.8);
      for(let j=0;j<103;j++){
        const x=(n(j)-.5)*204,y=n(j+22)*270-154;
        stroke([x,y,x*.96,y+n(5+j)*42],j%3?'#ffe6b441':'#76342652',1+n(3+j)*4)
      }
    })
  }
  function sill(){
    at(600,420,()=>{
      pair(()=>{
        shape([133,-156,104,-138,87,111,74,134,98,143,121,43,143,-155],'#71332199',null);
        stroke([145,-181,101,151],ink,9);
        stroke([139,-164,96,144],'#d48740',3.5);
        stroke([97,-148,82,96],'#ffdb8d',3);
        stroke([89,-139,86,-94],'#fff2c0',4.2);
        stroke([121,-120,111,-60],'#ffe6b2',2.5);
        shape([0,-142,36,-142,60,-134,87,-106,106,-135,142,-133,174,-174,168,-202,115,-214,77,-220,0,-211],grad(0,-212,0,-129,'#8b5435','#271621','#08050c','#b47042'),ink,5);
        shape([-1,-194,58,-199,165,-185,143,-165,62,-183,-1,-178],'#271723',ink,3);
        stroke([3,-204,45,-206,89,-203,153,-195],straw,2);
        stroke([0,-145,39,-146,64,-139,87,-111,103,-139,131,-136,163,-167],'#f8a957',3.2);
        for(let j=0;j<5;j++){
          const x=22+j*28,y=-163+(j===2?9:0);
          jewel(x,y,5,j%2?'#a05337':'#e4833f',1.75);
          stroke([x-7,y-5,x,y+13,x+9,y-5],copper,2.5)
        }
        for(let i=0;i<4;i++){
          const x=i*17+12;
          shape([x,129,x+24,82-19*i,x+21,121,x+14,150],i%2?'#593026':'#9e5731',ink,3)
        }
        shape([-2,126,60,121,110,109,148,129,145,153,132,164,141,178,105,191,0,198],'#20141d',ink,5);
        stroke([0,133,61,128,112,116,146,134],straw,4);
        stroke([0,182,103,175,130,162],copper,4);
        stroke([0,194,108,185,135,171],rope,4);
        for(let i=0;i<5;i++){
          const x=33+i*20,y=152-i*2;
          shape([x-8,y,x,y-12,x+8,y,x,y+12],ink,copper,2);jewel(x,y,3.5,'#c96638')
        }
      });
      for(const [y,r] of [[-280,10],[-170,16],[154,17]]){
        oval(0,y,r*1.48,r*1.57,ink,copper,4);
        jewel(0,y,r,'#a62826')
      }
    })
  }
  function bow(){
    // Only the two tarred knees of the player's skiff break the waterline.
    for(let i of [0,1])at(i?1600:0,0,()=>{
      shape([-14,589,125,707,269,787,479,860,768,887,877,920,-10,924],deep,tar,6);
      for(let j=0;j<6;j++){
        const y=j*17;
        stroke([-9,607+y,144,730+y,274,797+y,464,861+y,804,901+y],j===0?'#694537':'#291c24',j===0?5:8);
        stroke([0,614+y,143,737+y,282,811+y,464,876+y,804,913+y],'#4c3230',1.6)
      }
      shape([121,822,107,696,118,660,165,665,182,698,174,819],'#322229',deep,6);
      oval(141,670,29,13,tar,rope,4);
      for(let j=0;j<8;j++)stroke([116+j*6,687,118+j*7,788],deep,j%2?2:5);
      for(let j=0;j<5;j++){
        const y=732+j*10;
        stroke([102,y,120,y+8,158,y+5,181,y-6],ink,15);
        stroke([102,y,120,y+8,158,y+5,181,y-6],rope,8);
        for(let k=0;k<10;k++)stroke([104+k*8,y+2+7*sin(k*.4),108+k*8,y-4+7*sin(k*.4)],dark,3)
      }
      for(let j=0;j<3;j++)chain(132+j*5,770,334+j*6,928,23,'#38272a');
      if(i)blot(129,806,193,115,1)
    },i?-1:1,1)
  }
  return {layer,shore,keeper,palm,fingers,housing,sill,bow,rect,grad}
})();
