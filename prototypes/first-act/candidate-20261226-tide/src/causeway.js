    // 5C, viewed from a skiff looking over the broken causeway. Only the
    // native plates are drawn. The composition study is not a runtime asset.
    const horizon=451, waterline=506, suspension=542;
    function estuary(){
      rect(0,0,1600,900,grad(0,0,0,900,'#081625','#071522','#07111d','#020711'));
      // Recede the skyline behind a second open arcade. Keep the moon round.
      at(0,0,()=>bank(229,151),.84,horizon/538);
      rect(1090,0,268,horizon,grad(1090,0,1345,0,'#07132000','#071320'));
      rect(1344,0,256,horizon,'#071320');
      light(251,415,510,'#267696',.33,.66);
      light(192,127,204,'#7fe5ff',.34,.9);
      oval(192,127,31,31,'#d0f7fb');
      for(let i=0;i<90;i++){
        const x=165+n(i+911)*56,y=99+n(i+832)*54;
        if(Math.hypot(x-192,y-127)<26)dot(x,y,i%2?'#69c5d785':'#e6ffff94',2+n(i+324)*7,3)
      }
      for(let j=0;j<68;j++){
        const x=84+283*n(j+25),y=109+n(j+84)*79;
        for(let i=0;i<5;i++)dot(x+i*8,y-i*2+n(i+j)*7,'#b2eeff13',4+21*n(i+j),3)
      }
      for(let i=0;i<15;i++){
        const x=379+21*i,y=358+19*n(i+3),w=5+9*n(i+13);
        fill([x-w,437,x-w,y,x-w*.45,y-10,x,y-12-72*n(i+603),x+w*.5,y-9,x+w,y,x+w,437],
          grad(0,y-42,0,437,'#0b2434a6','#04131e','#081c29a1'));
        if(i%3===0)dot(x-2,y+8,'#a07754',2,8)
      }
      for(let j=0;j<7;j++){
        const x=332+51*j,y=324+j*7,w=53,h=horizon-y;
        const arc=[x,y+h,x,y,x+w,y+7,x+w,y+h,x+w-8,y+h,x+w-9,y+54,
          x+36,y+40,x+25,y+31,x+13,y+41,x+7,y+53,x+7,y+h];
        fill(arc,'#05101b83');
        stroke([x,y,x+51,y+7],'#56839750',2);
        if(j%3!==1)rect(x-2,y-7,4,12,'#162738');
      }
      // A dark pier at the left edge leaves a strip of silver water below it.
      fill([0,8,143,74,137,87,106,81,89,91,84,117,84,304,130,337,
        130,452,97,452,96,369,65,346,62,451,0,452],'#030b14');
      stroke([0,7,144,72,138,82],'#294356',4);
      stroke([84,119,84,301,128,335,128,447],'#204052',3);
      for(let i=0;i<20;i++){
        const x=88+n(i+73)*48;
        rect(x,76,2+n(i+13)*3,9+n(i+17)*93,'#040d16')
      }
      rect(0,horizon,1600,900-horizon,grad(0,horizon,0,900,'#0b2030','#071726','#041020','#030812','#02060d'));
      light(219,477,287,'#2381a6',.40,.85);
      light(556,503,311,'#0c2b3c',.46,.32);
      for(let i=0;i<1730;i++){
        const q=n(i+912),x=n(i+81)*1610,y=horizon+q*446;
        const moon=Math.abs(x-217)<(54+q*87)*n(i+8);
        const col=moon?'#9ad8e6ab':i%3?'#010713b3':'#3b668077';
        fade(1-.74*q,()=>dot(x,y,col,3+n(i+711)*(16+59*q),i%5?2:3))
      }
    }

    // Edges are long wet bevels broken into small, uneven specular facets.
    function rim(a,b,col,seed,width=2){
      const dx=b[0]-a[0],dy=b[1]-a[1],m=Math.ceil(Math.hypot(dx,dy)/6);
      stroke([...a,...b],col+'74',width);
      for(let i=0;i<m;i++){
        const j=i+seed,q=i/m,x=a[0]+dx*q,y=a[1]+dy*q;
        if(n(j)>.25)dot(x,y+4*n(j+9)-2,n(j+31)>.8?cream:col,2+n(j+45)*8,2+n(j+2)*width);
        if(n(j+88)>.74)dot(x,y+4+n(j+58)*6,'#000916',3+n(j+88)*6,3)
      }
    }
    // Keep three separate treads clear of the lantern's reflected core.
    const steps=[
      {x:659,y:535,w:73,h:19,seed:131},
      {x:676,y:570,w:86,h:26,seed:178},
      {x:690,y:615,w:98,h:34,seed:227}
    ];
    function brokenStep({x,y,w,h,seed}){
      const top=[x,y,x+.4*w,y-8,x+.94*w,y-10,x+w,y-4,x+.7*w,y+4,x+.16*w,y+5];
      fill([x,y,x+w,y-4,x+w-2,y+h-6,x+.74*w,y+h,x-4,y+h],
        grad(x,y,x+w*.53,y+h,'#534037','#14202b','#050910','#0a131d'));
      for(let j=0;j<w/4;j++){
        const i=seed+j;
        rect(x+n(i)*w,y+4,1+4*n(i+17),n(i+1)*(h-5),j%4?'#020917a0':'#35677859')
      }
      shape(top,grad(x,y,x+w,y,'#775337','#443934','#1a222b','#102234'),night,3);
      rim([x,y],[x+w*.65,y+3],'#c48a4e',seed);
      rim([x+.25*w,y-6],[x+w*.9,y-9],'#50778a',seed+33);
      stroke([x,y,x-2,y+h-3],'#a06b3b',3);
      for(let j=0;j<52;j++){
        const i=j+seed;
        dot(x+n(i)*w-8,y+h-4+n(i+2)*7,j%4?'#081320':'#557985',n(i+4)*14+3,2);
        if(j%4===0)dot(x+n(i)*w*.56,y+h+2+n(i+6)*12,j%3?'#131d29':'#a26937',n(i+4)*11+3,2)
      }
    }
    // A continuous pointed arcade. Both faces meet at the near corner.
    function arcade(a,b,ha,hb,count,lit){
      const point=(u,v)=>[a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1])+v*(ha+(hb-ha)*u)];
      const face=[...a,...b,...point(1,1),...point(0,1)];
      const shadow=lit?'#201b20':'#0d1722',trim=lit?'#df964b':'#638599';
      shape(face,grad(a[0],a[1],a[0]-22,a[1]+ha,lit?'#50372b':'#1c2732',shadow,'#050c17'),night,4);
      clip(face,()=>{
        for(let i=0;i<320;i++){
          const [x,y]=point(n(i+482),n(i+43));
          dot(x,y,i%4?'#0206118c':lit?'#cc713329':'#77b2c326',2+5*n(i),6+n(i+88)*29)
        }
        for(let j=0;j<count;j++){
          const p=(x,y)=>point((j+x)/count,y);
          const arch=[...p(.09,1.08),...p(.11,.76),...p(.17,.56),...p(.31,.4),
            ...p(.50,.26),...p(.69,.40),...p(.85,.57),...p(.9,.76),...p(.91,1.08)];
          shape(arch,'#01060d',night,13);
          stroke(arch,lit?'#7e4b2e':'#344052',6);
          stroke(arch.slice(0,12),trim,2.5);
          for(let k=0;k<4;k++){
            const q=.15+k*.024;
            stroke([...p(q,1),...p(q,.73),...p(q+.05,.60),...p(.5,.32+k*.045)],k%2?'#181a22':'#070d17',3)
          }
          for(let side of [-1,1]){
            for(let i=0;i<7;i++){
              const q=i/7,d=side*.4*(1-q);
              const v=.26+.49*(1-Math.sqrt(1-(q-1)**2))+.05*(1-q);
              stroke([...p(.5+d,v),...p(.5+d*1.09,v-.048)],i%2?'#120d14':trim+'9f',2)
            }
          }
          const key=[...p(.40,.12),...p(.5,.09),...p(.60,.12),...p(.54,.3),...p(.5,.38),...p(.46,.3)];
          shape(key,lit?'#66412b':'#273142','#100e18',3);
          stroke([...p(.4,.12),...p(.46,.30),...p(.5,.36)],trim,2.2);
          for(let v of [.05,.21,.49,.77])stroke([...p(-.06,v),...p(.06,v)],'#080a12',3);
          stroke([...p(.01,.06),...p(.02,.9)],trim+'91',2.1)
        }
        for(let v of [.04,.11,.17])stroke([...point(0,v),...point(1,v)],v===.11?'#020813':trim+'73',v===.11?7:2);
      });
      rim(a,b,trim,897,3);
      stroke([...a,...point(0,1)],trim,3)
    }
    // Align the centroid of the irregular top face (1171,595 in the stone
    // drawing) with the center of the visible foot, including its stamp inset.
    const clawX=990,contact=591,pierScale=.79;
    const footX=clawX+4,footY=contact-5;
    const left=[793,581],corner=[1199,687],right=[1530,563];
    const pierPoint=(x,y)=>[footX+(x-1171)*pierScale,footY+(y-595)*pierScale];
    const wetEdge=([x,y],height)=>pierPoint(x,y+height);
    const nearLeft=wetEdge(left,84),nearCorner=wetEdge(corner,99),nearRight=wetEdge(right,82);
    const stepFeet=steps.map(({x,y,w,h,seed})=>[pierPoint(x,y+h),pierPoint(x+w,y+h-4),seed]);
    function causewayStone(){
      at(...pierPoint(0,0),stonework,pierScale)
    }
    function stonework(){
      for(const step of steps)brokenStep(step);
      arcade(corner,right,99,82,3,false);
      arcade(left,corner,84,99,5,true);
      const top=[...left,900,553,991,548,1023,556,1181,544,1203,532,1345,540,1397,550,
        1424,544,...right,1425,607,1389,611,1370,623,1273,655,1252,652,...corner,
        1140,675,1112,658,1018,640,987,637,916,609,875,607,850,591];
      shape(top,grad(824,564,1333,702,'#363e42','#373435','#1a212d','#111726','#0c1621'),night,4);
      clip(top,()=>{
        // The left plane receives lantern light. The right broken edge
        // receives the cool sky. Both are interrupted by joints in the stone.
        light(894,585,298,'#c88346',.66,.26);
        light(1055,609,160,'#ffd289',.34,.24);
        light(1306,598,176,'#4180a1',.36,.38);
        for(let i=0;i<920;i++){
          const x=780+768*n(i+192),y=526+165*n(i+22),d=n(i+376);
          const lit=(Math.abs(x-922+(y-590)*-1.25)<n(i+59)*127);
          const col=i%5<3?'#020b18':lit?'#ffd495':'#9bc3d7';
          fade(.14+d*.48,()=>dot(x,y,col,2+n(i+671)*17,d>.86?4:2))
        }
        for(let p of [[832,571,1175,612,1412,627],[1024,535,1365,553,1484,566],
            [908,623,957,609,968,601,1081,577,1102,564,1194,541],
            [1093,667,1127,646,1149,643,1201,614,1233,609,1383,533],
            [1241,680,1206,653,1192,651,1191,634,1163,630,1158,618],
            [1310,585,1256,580,1234,571,1187,575]]){
          stroke(p,'#050b15',5);
          stroke(p.map((v,i)=>i%2?v+3:v),'#a0aabb59',1.6)
        }
        for(let j=0;j<8;j++){
          let x=834+83*j,y=568+13*n(j+2);
          for(let i=0;i<10;i++){
            const u=x+n(i+j*9)*52,v=y+n(i+j+50)*5;
            dot(u,v,j<3?'#73482d':'#12121a',9,6);
            dot(u,v-2,j<3?'#eba556':'#5b7882',6)
          }
        }
      });
      for(let j=0;j<top.length;j+=2){
        const a=top.slice(j,j+2),b=top.slice((j+2)%top.length,(j+2)%top.length+2);
        rim(a,b,a[0]<1020||j>=34?'#f5b764':'#6692a9',j+213,2.5)
      }
      for(let j=0;j<5;j++){
        // Missing chips catch amber light on the exposed arch stones.
        const x=793+81*j,y=581+j*21;
        const chips=[x-8,y-2,x+11,y+1,x+16,y+12,x+7,y+20,x+5,y+37,x,y+44,x-4,y+25,x-11,y+15];
        fill(chips,grad(x-8,y,x+9,y+12,'#97613a','#422c28','#150f18'));
        stroke([x-8,y,x-8,y+15,x-1,y+29,x,y+43],'#b87840',2);
        for(let i=0;i<19;i++){
          const a=i+j*57;
          dot(x-12+25*n(a+2),y-7+22*n(a),i%3?'#251f23':'#edb461',3+n(a+1)*4,3);
          dot(x+22+n(a+85)*48,y+13+n(a+188)*59,i%4?'#05091994':'#df804051',2,2+n(a+24)*7)
        }
      }
      for(let k of [0,1,2,3,4]){
        const x=[1238,1366,1472,1490,1512][k],y=[644,614,578,577,567][k];
        for(let j=0;j<19;j++){
          const i=k*31+j;
          dot(x+n(i+9)*31,y+n(i+15)*12,j%4?'#2d3429':'#665936',3+n(i)*4,2+n(i+16)*15)
        }
      }
    }
    // Copy the current frame before each reflection. Draw horizontal slices
    // below the corresponding waterline, delaying the highlights with lift.
    let sample;
    function reflect(t,x,line,width,depth,height,strength,roughness){
      if(!sample){
        const canvas=document.createElement('canvas');
        canvas.width=800;canvas.height=180;
        sample=canvas.getContext('2d');sample.imageSmoothingEnabled=false
      }
      const k=c.canvas.width/1600,w=round(width/2),h=round(depth/2);
      sample.drawImage(c.canvas,x*k,(line-depth)*k,width*k,depth*k,0,0,w,h);
      c.save();
      for(let i=0;i<height;i+=3){
        const q=i/height,f=sin(2.1*t+i*.28)+.7*sin(1.66*t-i*.17)+n(i)*1.6-.8;
        const dx=f*roughness*(.19+q),row=Math.min(h-2,Math.max(0,round(h*(1-q)+f*2)));
        c.globalAlpha=strength*(1-.86*q)*(.43+.57*n(i+39));
        c.drawImage(sample.canvas,0,row,w,2,x+round(dx),line+i,width,3)
      }
      c.restore()
    }
    function water(t,red,tap,x,ripples,p){
      // A narrow, long track from the far lantern. Leave dark gaps between
      // small horizontal clusters so the warm light reads as broken water.
      reflect(t,x-105,waterline,210,307,312,.6,19+red*21);
      const amber=red>.3?'#ff5021':'#ff9a2c';
      flash(x,waterline+4,165,amber,.37+tap*.13,.29);
      flash(x,waterline+108,89,amber,.16,2.34);
      for(let i=0;i<257;i++){
        const q=n(i+442)**1.20,phase=sin(t*2+i*.37),a=(1-q*q)*(.66+.34*phase);
        const u=x+(n(i+62)-.5)*(65+q*126)+8*sin(t*1.54+i)-6;
        fade(a,()=>dot(u,waterline+q*303,i%3?amber:'#ffdd91',3+n(i+18)*(27-q*9),i%5?2:4))
      }
      for(let i=0;i<3;i++){
        const u=(i/3+t*.31)%1;
        fade((1-u)*.83,()=>oval(x,waterline+1,52+u*114,4+12*u,null,i%2?amber:'#ffcb6a',1.8))
      }
      ripples(x,waterline,(t*.67)%1,120,red>.4?'#b32d2b':'#b07343');
      // The offering's expanding ring passes behind the treads and pier.
      if(p>.23)ripples(x,waterline,(p-.23)*1.4,622,'#c73928')
    }
    function edgeFoam(t,a,b,lightColor,seed){
      for(let j=0;j<78;j++){
        const i=seed+j,q=n(i+491),bright=n(i+93),v=sin(t*1.77+i*8.16);
        const x=a[0]+(b[0]-a[0])*q+v*5,y=a[1]+(b[1]-a[1])*q+15*n(i+55)-6;
        fade(.49+.24*v,()=>dot(x,y,j%4?'#07111b':lightColor,4+bright*21,j%3?2:3))
      }
    }
    function paintCauseway({t,tap,red,lift,wave,y,cycle,near,p,sy,kx,ky,stone,claw,glass,knock,drawPrize,ripples}){
      const {layer}=Ferry;
      layer('causeway-bank',estuary);
      flash(192,127,137,'#63cdfa',.19+.05*sin(t*.78));
      reflect(t,0,horizon,775,312,296,.48,26);
      for(let i=0;i<230;i++){
        const q=n(i+32),x=161+n(i+96)*97+q*(n(i+100)-.39)*140;
        fade((.38+.27*sin(i+t*1.48))*(1-q),()=>dot(x,horizon+286*q,
          i%3?'#4797ae':'#94e1fd',3+n(i+372)*27,2))
      }
      for(let i=0;i<17;i++){
        const u=n(i+7)*1600,v=520+n(i+3)*317;
        ripples(u,v,(n(i+817)+.44*t)%1,13+(v-500)*.13,'#284456')
      }

      // Anchor the upper hoop to the antler. The pane, prize, glints, chain
      // and the start of the paid flight all use this single rigid transform.
      const k=.43,angle=-wave*.0036;
      const hook={x:suspension+wave,y:waterline-6+y-43*lift-(618-82)*k,
        span:1.10,offset:suspension-600*1.10,neckScale:.82};
      const projectY=v=>hook.y+(v-82)*k*cos(angle);
      const projectX=v=>hook.x-(v-82)*k*sin(angle);
      const waterX=projectX(618),paneY=projectY(420);
      keeper(t,tap,red,lift,wave,y,hook);
      edgeFoam(t,[1215,495],[1600,495],'#7399a7',319);
      for(let i=0;i<119;i++){
        const x=n(i)*1600,v=(n(i+5)*620+t*311)%620;
        stroke([x,v,x-3,v+n(i+6)*26],'#b3d5df20',1.5)
      }
      flash(projectX(420),paneY,239,'#ff9a34',.21+.06*tap+.15*red);
      const stoneY=sy-y;
      at(hook.x,hook.y,()=>{
        c.translate(-600,-82);
        layer('housing',Ferry.housing);
        flash(600,419,184,'#ffb451',.31+.12*tap+.12*lift);
        if(red)light(600,425,279,'#f01c18',red*.86);
        knock(cycle,tap,lift);
        if(p<=.44)clip([466,256,512,240,688,240,734,256,714,462,688,564,512,564,486,462],
          ()=>drawPrize(stone,600,stoneY,208+lift*15,t,0));
        glass(t,lift,tap,red);
        layer('sill',Ferry.sill);
        Rites.lantern(t,tap);
        lampDetail(t,tap);
        flash(600,388,213,'#ffad39',.21+.08*tap);
        flash(565,356,107,'#ffe47a',.23+.04*sin(t*1.75))
      },k,k,angle);
      const sx=projectX(stoneY),prizeY=projectY(stoneY);
      water(t,red,tap,waterX,ripples,p);
      layer('causeway-stone',causewayStone);

      // Keep the base planted at rest. Resume the original sway on lift.
      // The foot of the existing 116-unit stamp sits 45 units below center.
      const clawSize=250;
      kx=clawX+(kx-961)*lift;
      ky=contact-45*clawSize/116+(ky-470)-6*lift;
      flash(clawX-32,contact+10,158,'#ffbc6d',.30+.07*tap+.06*sin(t*1.31),.21);
      for(let i=0;i<78;i++){
        const x=kx-90+150*n(i+672),v=contact+6+n(i+497)*(24+(x-kx)*.16);
        fade((.61+.24*sin(i+t*1.1))*(1-.64*lift),()=>dot(x,v,
          i%5?'#eaa757':'#fff1bd',3+12*n(i+389),2))
      }
      fade(1-.72*lift,()=>{
        light(footX+16,footY+2,122,'#080812',.87,.14);
        oval(footX,footY,71,7,'#050612d4')
      });
      if(p<.49)drawPrize(claw,kx,ky,clawSize,t,0);
      if(lift||near){
        flash(kx,ky,199,'#f99742',.15);
        sparkle(kx-48,ky-64,8+2*sin(t*3));sparkle(sx+5,prizeY,7+sin(t*5)*2)
      }
      // Mirror the actual arcades and the exposed part of the bone separately
      // from the glow behind them. Limit the near reflection to open water.
      const [x0,y0]=nearLeft,x1=nearRight[0];
      clip([...nearLeft,...nearCorner,...nearRight,x1+28,900,x0-28,900],()=>{
        reflect(t,x0,y0,x1-x0,306,900-y0,.58,32);
        for(let i=0;i<92;i++){
          const q=n(i+147),x=kx+(n(i+317)-.5)*189;
          fade((1-lift*.85)*(.25+.13*sin(t*1.7+i)),()=>dot(x,y0+68+q*126,
            i%3?'#e5b885':'#91c3dd',4+20*n(i),2))
        }
      });
      for(const [a,b,seed] of stepFeet)edgeFoam(t,a,b,'#847f72',seed);
      edgeFoam(t,nearLeft,nearCorner,'#ccad7e',83);
      edgeFoam(t,nearCorner,nearRight,'#7297ad',57);
      at(108,282,()=>layer('prow',hull),.66,.69);
      return {sx,sy:prizeY,kx,ky,paneY,waterX,line:waterline,clawSize,
        stoneSize:223*(k+(1-k)*ease((p-.44)/.10))}
    }
