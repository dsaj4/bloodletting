/* The blood garden. Architecture, the bank and wood are painted once at
   half scale. Thin speculars and life on the water are drawn by Court. */
const Garden=(()=>{
  let ground,seed;
  const rand=()=>noise(seed++),rr=(a,b)=>mix(a,b,rand());
  function paintPath(d,fill,line,w=2){
    const path=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(path)}
    if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke(path)}
  }
  function wash(y,h,colors){
    const g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    c.fillStyle=g;c.fillRect(-20,y,1640,h)
  }
  function lancet(x,y,w,h){
    c.moveTo(x-w,h);c.lineTo(x-w,y+w*1.8);
    c.quadraticCurveTo(x-w,y+w*.92,x,y);
    c.quadraticCurveTo(x+w,y+w*.92,x+w,y+w*1.8);
    c.lineTo(x+w,h);
  }
  function arch(x,scale){
    at(x,0,()=>{
      // Two lancets, quatrefoil and a recessed archivolt.
      c.beginPath();lancet(0,-71,138,526);
      c.lineWidth=20;c.strokeStyle='#12151ee0';c.stroke();
      c.lineWidth=2;c.strokeStyle='#66706a75';c.stroke();
      c.beginPath();lancet(0,-44,126,531);
      c.lineWidth=7;c.strokeStyle='#19232bd4';c.stroke();
      for(const d of [-1,1]){
        c.beginPath();lancet(d*61,121,58,531);
        c.lineWidth=6;c.strokeStyle='#142027d9';c.stroke();
        for(let i=0;i<3;i++){
          const q=PI*(2*i/3+.5);
          oval(d*61+cos(q)*23,118+sin(q)*23,20,20,null,'#10161e99',4)
        }
      }
      oval(0,71,53,53,null,'#17212bee',7);
      oval(0,71,46,46,null,'#17212baa',2);
      for(let i=0;i<4;i++)oval(22*cos(PI*i/2),71+22*sin(PI*i/2),20,20,null,'#1a242bbc',5);
      for(const f of [-1,1])at(167*f,0,()=>{
        c.fillStyle='#090a12';c.fillRect(-27,0,60,522);
        c.fillStyle='#171522';c.fillRect(-18,0,9,430);
        c.fillStyle='#575253';c.fillRect(-22,0,2,403);
        for(let y of [146,175,387,403,425,440]){
          const a=y>350?(y-360)*.37+29:37;
          shape([-a,y,a,y,a+4,y+7,a-4,y+12,-a+5,y+12,-a-3,y+6],'#0c0b14',null);
          stroke([-a,y+1,-a*.55,y+2,-3,y+2],'#403b3b',3)
        }
        for(let i=0;i<9;i++){
          const a=rr(-36,35),h=rr(7,113);
          shape([a,182,a+3,179,a,182+h,a-3,188],'#0f1119',null)
        }
      },f,1)
    },scale,1)
  }
  function cloister(){
    wash(0,900,['#131621','#283842','#4d6261','#11151f','#09060e']);
    light(536,286,511,'#93b59f',.46,.73);
    for(let i=0;i<85;i++){
      const x=rr(0,1600),y=rr(158,423),a=rr(7,22);
      shape([x-a*2,469,x-a*.74,y+116,x-a,y+111,x-a*.5,y+103,x,y,x+a*.5,y+98,x+a,y+111,x+a*.6,y+120,x+2*a,469],'#12263245',null)
    }
    for(let j=0;j<3;j++){
      for(let i=0;i<27;i++){
        const x=i*63+12*j,y=256+j*76+rr(-45,45);
        paleTree(x,y,rr(.32,.79),j)
      }
      light(591,340+j*37,559,'#97b1a0',.24,.138)
    }
    for(let i=0;i<6;i++)arch(135+i*334,1);
    for(let i=0;i<51;i++){
      const x=rr(100,1010),a=rr(2,65);
      shape([x,0,x+a,0,x+a-158,438,x-176,473],'#aec4a50a',null)
    }
    for(let j=0;j<25;j++){
      const x=rr(215,1098);
      light(x,rr(327,455),rr(65,255),'#9fb6a3',.09,.067)
    }
    for(let i=0;i<44;i++){
      const x=i*39;
      c.fillStyle='#0f1119';c.fillRect(x-3,395,6,103);
      shape([x,350,x-5,380,x,394,x+5,380],'#0f1119',null);
      paintPath('M'+x+' 430q17 -13 19 -30q3 17 20 30',null,'#12151c',4)
    }
    c.fillStyle='#10111a';c.fillRect(0,395,1600,5);c.fillRect(0,428,1600,420);
    for(let j=0;j<155;j++){
      const x=rr(-70,1600),y=rr(423,616);
      stroke([x,y,x+rr(15,196),y],'#8772722d',rr(1,5))
    }
    wash(0,480,['#080611cc','#1009192b','#140c1808','#0c091363']);
  }
  function paleTree(x,y,s,j){
    at(x,y,()=>{
      const color=['#10202a69','#13232c7a','#121720ab'][j];
      shape([-16,398,-4,42,1,-33,6,113,23,398],color,null);
      for(let f of [-1,1]){
        let u=rr(45,126);
        shape([1,u+15,f*26,u-7,f*34,u-65,f*29,u-10,f*94,u-56,f*44,u-8,1,u+28],color,null)
      }
    },s,s)
  }
  // Broken masonry, worn inner course and reflected lancets.
  function pool(){
    oval(724,599,720,222,'#090811','#30232b',12);
    for(let i=0;i<56;i++){
      const u=i*PI/28,v=u+PI/28-.003,w=rr(685,722);
      const a=(q,r)=>[724+r*cos(q),589+r*.308*sin(q)];
      const [x,y]=a(u,w),[z,h]=a(v,w);
      shape([x,y,z,h,z,h+rr(15,47),x,y+35],'#14111a',ink,4);
      const k=[...a(u,606),x,y,z,h,...a(v,606)];
      shape(k,['#32232b','#211f26','#3c2a30','#2b252b'][floor(rand()*4)],'#100a13',4);
      stroke(k.slice(0,6),'#79605899',2);
      for(let m=0;m<18;m++){
        const [o,b]=a(rr(u,v),rr(621,w-16));
        stroke([o,b,o+rr(2,14),b],'#0e0c1673',rr(1,5))
      }
    }
    oval(724,589,630,190,'#0e0915','#916049',4);
    oval(724,589,623,184,'#2d1120','#47202b',8);
    c.save();c.beginPath();c.ellipse(724,596,623,178,0,0,PI*2);c.clip();
    wash(415,385,['#200e1a','#511326','#370e20','#170c18','#110914']);
    light(664,522,442,'#b42b2b',.57,.28);
    for(let i=0;i<500;i++){
      const x=rr(73,1350),y=rr(421,758);
      const k=cos(x/53)>.45?'#10081722':'#e1725014';
      stroke([x,y,x+rr(6,89),y],k,rr(1,6))
    }
    for(let i=0;i<1750;i++){
      const y=rr(410,796),x=rr(43,1454),a=rr(1,37)*(1+(y-410)*.002);
      fade(rand()*.34,()=>{
        const col=rand()>.77?(abs(x-687)<90?'#ffa064':'#ff6150'):'#10081b';
        c.fillStyle=col;c.fillRect(x,y,a,rand()<.87?2:4)
      })
    }
    for(const [x,y,r] of [[735,516,240],[745,620,427],[659,517,430],[1224,506,117]]){
      for(let j=0;j<4;j++)oval(x,y,r+j*24,(r+j*24)*.185,null,'#eb705322',2)
    }
    c.restore()
  }
  // Tapered splines with split bark. Points specify x, y and half-width.
  function root(points,hue=0){
    const n=points.length-1,steps=n*9,P=i=>points[Math.max(0,Math.min(i,n))];
    function pos(k){
      const u=Math.min(n-.00001,Math.max(0,k/9)),i=floor(u),f=u-i;
      return [0,1,2].map(j=>{
        const a=P(i-1)[j],b=P(i)[j],d=P(i+1)[j],e=P(i+2)[j];
        return b+f*.5*(d-a+f*(2*a-5*b+4*d-e+f*(3*b-a-3*d+e)))
      })
    }
    const frames=[];
    for(let i=0;i<=steps;i++){
      const [x,y,r]=pos(i),[a,b]=pos(i-1),[u,v]=pos(i+1);
      const l=Math.hypot(v-b,u-a)||1;
      frames.push([x,y,r,(v-b)/l,(a-u)/l])
    }
    const pt=(i,z)=>{
      const [x,y,r,n,m]=frames[i];return [x+r*z*n,y+r*z*m]
    };
    const side=s=>frames.map((_,i)=>pt(i,s+rr(-.033,.033)));
    const pal=[['#090710','#1b121c','#39202a','#573131','#85604a'],
      ['#170e17','#38202b','#663537','#99604a','#cf9465'],['#11131b','#1c2128','#2b2f32','#3e423f','#656355']][hue];
    shape(side(-1).concat(side(1).reverse()).flat(),pal[0],null);
    const w=Math.max(...points.map(p=>p[2]));
    if(w<5)return;
    let strands=Math.min(104,round(w*.96+6));
    for(let j=0;j<strands;j++){
      const start=floor(rr(0,steps-4)),end=Math.min(start+floor(rr(6,41)),steps);
      const k=rr(-1,1),amp=Math.min(.38,22/w),path=[],back=[];
      for(let i=start;i<=end;i++){
        const t=(i-start)/(end-start),a=amp*sin(PI*t),z=k+.41*a*sin(i*.28+j)+a*.12*sin(i*.76);
        path.push(pt(i,z));back.unshift(pt(i,z-a*(.11+rand()*.47)))
      }
      shape(path.concat(back).flat(),pal[1+floor(rand()*1.76+(k>.65?.58:0))],null)
    }
    for(let j=0;j<steps;j++)if(rand()<.42){
      stroke([...pt(j,.98),...pt(j+1,1)],pal[rand()<.7?2:4],rr(1.2,3.2))
    }
  }
  function blossom(x,y,s){
    at(x,y,()=>{
      for(const f of [-1,1])at(0,0,()=>{
        shape([0,-7,12,-14,31,-9,38,13,28,34,10,45,1,68,-4,14],'#4e0b20','#150914',3);
        shape([0,3,15,-8,29,0,33,17,16,37,16,18],'#871124',null);
        shape([27,1,33,9,29,22,20,28,26,16],'#c84439',null);
        shape([1,-16,13,-21,31,-17,39,-29,35,-9,18,-6,11,6,1,15],'#1e131e','#79503c',2);
        stroke([0,-16,10,-14,18,-16],'#a67446',3);
        shape([16,34,8,73,2,52],'#bd7456',null)
      },f,1);
      drop(0,78,5)
    },s,s,rr(-.21,.22))
  }
  function thread(x,y,h,s=0){
    const k=rr(-12,12);
    root([[x,y,4],[x+k,y+h*.46,2.3],[x,y+h,s?2:.2]]);
    if(s)blossom(x,y+h,s)
  }
  function fern(x,y,size,a,lit=0){
    const cols=lit?['#182024','#393332','#564333','#987051']:['#090b12','#12131a','#1e2327','#3e4140'];
    at(x,y,()=>{
      const z=rr(19,68);
      stroke([0,0,17,-67,37,-113,z,-136],cols[2],2);
      for(let i=0;i<12;i++){
        const t=i/12,u=36*(t+.19*t*t),v=-t*122,r=rr(25,64)*(1-.69*t);
        for(let f of [-1,1]){
          const m=u+r*f,b=v-rr(14,52);
          shape([u,v,u+f*9,v-18,m,b,m-f*15,b+15],cols[1],null);
          stroke([u+5*f,v-10,m,b],cols[lit&&rand()<.25?3:2],2.4)
        }
      }
    },size,size,a)
  }
  function wood(){
    // A leaning canopy. Leave a patch of pale air behind the center flask.
    root([[-120,710,239],[15,382,104],[74,161,61],[28,-60,89]]);
    root([[21,299,68],[141,119,25],[245,-14,9],[353,-52,1]]);
    root([[439,41,5],[372,11,4],[330,-10,1]]);
    root([[119,140,20],[294,62,14],[444,37,7],[495,-14,1]]);
    root([[113,222,19],[204,191,12],[253,147,4],[327,133,1]]);
    root([[1760,966,323],[1503,557,177],[1362,358,106],[1346,174,94],[1256,-23,76],[1163,-125,24]]);
    root([[1536,451,94],[1471,301,74],[1481,187,60],[1597,-29,116]]);
    root([[1491,266,68],[1489,147,38],[1426,92,15],[1421,-20,5]]);
    root([[1421,382,73],[1326,252,71],[1246,134,64],[1072,107,41],[913,149,29],[760,119,18],[623,152,13],[445,92,6],[382,114,1]]);
    root([[1318,211,59],[1159,99,35],[1002,-13,26],[905,-81,2]]);
    root([[931,148,17],[841,98,18],[774,2,13],[695,-57,3]]);
    root([[850,116,11],[749,91,9],[652,27,7],[541,15,1]]);
    root([[938,139,23],[831,202,15],[715,214,7],[591,273,3],[529,245,1]]);
    root([[1364,384,78],[1258,417,50],[1174,405,29],[1095,352,20],[1006,332,9],[947,370,1]]);
    root([[1248,409,35],[1181,463,19],[1014,466,10],[945,520,6],[873,527,1]]);
    root([[1440,534,100],[1337,558,68],[1263,644,49],[1146,701,21],[1002,718,8],[936,755,1]]);
    root([[1367,528,47],[1260,520,26],[1180,563,9],[1065,565,2]]);
    root([[1420,678,81],[1312,620,39],[1251,606,21],[1121,650,3]]);
    root([[1340,328,44],[1282,260,21],[1277,162,13],[1184,87,2]],1);
    root([[1276,296,23],[1210,371,18],[1129,382,20],[1049,336,9],[1019,268,1]],1);
    root([[1129,381,13],[1214,331,10],[1238,264,6],[1224,227,1]],1);
    root([[1215,377,20],[1194,312,7],[1215,258,4],[1210,216,1]],1);
    root([[1149,379,15],[1081,382,11],[1031,339,5],[1006,306,1]],1);
    root([[1155,375,16],[1075,318,9],[1060,248,5],[1091,207,1]],1);
    root([[1106,360,10],[1084,303,6],[1030,246,1]],1);
    for(let i=0;i<43;i++){
      const x=rr(635,1281);
      thread(x,x<795?131:124,rr(27,107)*(x<807?.68:1))
    }
    for(let i=0;i<26;i++)thread(rr(13,308),rr(-85,8),rr(104,279));
    for(let [x,y,h,s] of [[223,105,117,.54],[182,101,102,.3],[355,-49,162,.31],[778,132,122,.35],[686,220,58,.59],[902,155,145,.49],[954,145,73,.31],[1302,205,166,.49],[1542,-24,177,.8],[1489,-38,113,.49]])thread(x,y,h,s);
    for(let j=0;j<114;j++){
      const x=rr(742,1431),y=x>1293?rr(39,333):rr(60,140);
      if(x<900&&y<108)continue;
      fern(x,y,rr(.12,.31),rr(-2,2))
    }
  }
  function bank(){
    for(let i=0;i<88;i++){
      const f=rand()>.52?1:-1;
      const x=f===1?rr(0,285):rr(1272,1600),y=rr(461,789);
      fern(x,y,rr(.18,1.22),rr(-2,.55)*f,rand()>.84)
    }
    root([[-64,328,73],[89,494,60],[111,615,52],[237,732,40],[504,816,11],[732,794,1]]);
    root([[22,342,32],[105,441,19],[226,428,14],[322,486,8],[417,502,2]]);
    root([[-122,661,105],[219,742,64],[402,808,44],[628,829,12],[770,802,1]]);
    for(let i=0;i<108;i++){
      const x=rr(-84,1661),w=rr(27,176),y=835+rr(0,152)-Math.pow(abs(x-749)/821,2)*162;
      shape([x-w*.38,y+33,x,y,x+w*.72,y-3,x+w,y+9,x+w*1.13,y+160,x-w*.7,y+103],'#0a0811','#160f19',2);
      stroke([x-w*.33,y+26,x,y,x+w*.7,y-3,x+w,y+9],'#2f2128',3)
    }
    for(let j=0;j<75;j++){
      const x=rr(-26,1641);
      fern(x,957,rr(.32,1.64),rr(-1.9,1.33))
    }
    for(let x of [135,393,1293,1378]){
      for(let j=0;j<8;j++)fern(x,814,rr(.48,1.17),rr(-1.47,.87),j%4===0)
    }
    for(let [x,y,s] of [[411,783,.53],[172,594,.34],[1237,713,.49],[1322,663,.34],[1299,694,.26],[513,836,.19],[113,655,.59]]){
      at(x,y,()=>blossom(0,0,s),1,-1)
    }
    for(let f of [0,1600])light(f,436,363,'#04040a',.86,2.5);
    wash(741,171,['#08070e00','#07050b70','#05040acf'])
  }
  function make(){
    seed=1171;
    const canvas=document.createElement('canvas'),dst=c;canvas.width=800;canvas.height=450;
    try{
      c=canvas.getContext('2d');c.scale(.5,.5);
      cloister();pool();wood();bank();
      // Sparse broken charcoal, with very little grain in the blackest pools.
      const pix=c.getImageData(0,0,800,450),p=pix.data;
      for(let i=0;i<p.length;i+=4){
        const a=round((rand()-.54)*Math.min(13,(p[i]+p[i+1])*.14));
        for(let j=i;j<i+3;j++)p[j]=Math.max(3,round((p[j]+a)/3)*3)
      }
      c.putImageData(pix,0,0)
    }finally{c=dst}
    return canvas
  }
  function paint(){ground??=make();c.drawImage(ground,0,0,1600,900)}
  return {paint}
})();
