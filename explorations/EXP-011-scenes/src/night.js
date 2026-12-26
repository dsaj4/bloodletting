/* Workshop and shrine backgrounds use a 640 × 360 field.
   The map is painted in harbor.js on the same pixel grid as the route. */
const Night=(()=>{
  const W=640,H=360,cache={};
  let b,seed;
  const r=(n=1)=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)*n;
  const pick=xs=>xs[Math.floor(r(xs.length))];
  const spot=(x,y,w,h,col)=>{b.fillStyle=col;b.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
  function put(p,col,thin=0){
    b.beginPath();for(let i=0;i<p.length;i+=2)b.lineTo(p[i],p[i+1]);
    if(thin){b.strokeStyle=col;b.lineWidth=thin;b.stroke()}
    else{b.closePath();b.fillStyle=col;b.fill()}
  }
  function arc(x,y,w,h,col){
    b.fillStyle=col;b.beginPath();b.ellipse(x,y,w,h,0,0,PI*2);b.fill()
  }
  function gradient(y,y2,colors){
    const g=b.createLinearGradient(0,y,0,y2);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
    spot(0,y,W,y2-y,g)
  }
  function ridge(y,n,dy,key,col,bottom=H){
    const p=[-2,bottom];
    for(let x=-2;x<=W+4;x+=2){
      const h=sin(x/53+key)*.57+sin(x/23+key*3)*.31+sin(x/8+key)*.12;
      p.push(x,Math.round(y+n*h+r(dy)))
    }
    put([...p,W+4,bottom],col)
  }
  function slash(x,y,u,v,w,col){
    const d=Math.hypot(x-u,y-v)||1,n=(y-v)*w/d,k=(u-x)*w/d;
    put([x+n,y+k,u,v,x-n,y-k],col)
  }
  function branch(x,y,a,l,w,f,col,wind=1){
    const m=x+l*cos(a),n=y+l*sin(a),p=m+l*.33*cos(a-.43*wind),q=n+l*.33*sin(a-.43*wind);
    put([x-w,y,m-w*.47,n,p,q,m+w*.52,n,x+w,y],col);
    if(f===0)return;
    branch(m,n,a+(r(.77)-.44)*wind,l*(.66+r(.17)),w*.71,f-1,col,wind);
    branch(m,n,a+(r(.76)+.4)*wind,l*(.37+r(.34)),w*.53,f-1,col,-wind);
    if(f>2)branch(m,n,a-(r(.4)+.54)*wind,l*.47,w*.51,f-2,col,wind);
  }
  function needle(x,y,h,w,col){
    put([x-w,y,x-w*.56,y-h*.36,x-w*.47,y-h*.74,x-w*.28,y-h*.65,x,y-h,x+w*.25,y-h*.63,x+w*.45,y-h*.75,x+w*.58,y-h*.38,x+w,y],col);
    slash(x-w*.77,y-h*.68,x-w*.19,y-h*.31,x<210?.8:1.3,col)
  }
  function haze(x,y,w,h,col,n){
    for(let j=0;j<n;j++){
      let q=(r(2)-1);
      spot(x+r(w)-w*.5,y+q*h,r(39)*(1-Math.abs(q))+1,r(1)+.45,col)
    }
  }
  function sparks(col,y,count){
    for(let j=0;j<count;j++)spot(r(W),r(y),1,1,pick(col))
  }
  function frame(fn){
    const tile=document.createElement('canvas');tile.width=W;tile.height=H;
    b=tile.getContext('2d');b.imageSmoothingEnabled=false;
    fn();return tile
  }
  function water(y,colors,x,moonCol){
    gradient(y,360,colors);
    for(let i=0;i<1600;i++){
      const d=r(1),h=y+230*d**1.6,u=r(635);
      if(h<354)spot(u,h,1+r(15),1,pick(['#8778af0b','#0806153b','#3033541c','#9678b10c']))
    }
    for(let i=0;i<270;i++){
      const d=r(1)**1.75;
      spot(x+(r(2)-1)*(27+11*d)-7,y+d*53,r(20)+1,1,moonCol+pick(['25','39','12','20','44']))
    }
  }
  function loft(){
    // A deep furnace opening. The vertical cutaways keep the hanging stock
    // against dark iron while the mantle reads in a single backlit silhouette.
    gradient(0,254,['#0b070f','#26101f','#57202a','#31111b','#0a0710']);
    const u=Keeper.seat*.4,v=114;
    b.save();b.translate(u,v);b.scale(1.42,1);
    const coals=b.createRadialGradient(0,0,20,0,0,194);
    ['#fb9b3b','#d3652c','#932227','#441420','#270f1b00'].forEach((col,i)=>coals.addColorStop(i/4,col));
    spot(-210,-210,420,400,coals);
    b.restore();
    for(let i=0;i<870;i++){
      const x=r(W),y=r(241);
      spot(x,y,1+r(12),r(1.7),pick(['#feb05f0b','#1e08161a','#450c141c','#f058250c']))
    }
    for(let i=0;i<130;i++){
      const x=r(W),y=196+r(42);
      needle(x,y,9+r(62),2+r(9),'#2a0e1a66')
    }
    for(const dir of [-1,1]){
      b.save();b.translate(u,0);b.scale(dir,1);
      for(let i=0;i<3;i++){
        const k=133+76*i;
        put([0,-56,k+51,-70,k+43,248,k+1,217,k+2,94,k-7,52,k-23,23,41,-30],['#33101faa','#220d19','#120917'][i]);
        put([k,203,k,84,k-7,48,k-24,19,k-72,-18,k-33,13,k-12,39,k-3,69],'#471729');
        put([k,110,k-4,54,k-13,34,k-40,3,k-11,32,k-2,53,k+3,93],i?'#813025':'#d25a30');
        put([k+20,142,k+19,50,k+37,6,k+37,147],'#100914');
        spot(k+22,8,1,158,'#813321');spot(k+17,27,2,180,'#41101a');
        for(let j=0;j<6;j++){
          const x=k+5+r(24);
          put([x,2,x+1,19,x-2,70+r(120)],'#0b060e')
        }
        put([k-5,94,k-1,148,k+16,160,k+16,117,k+21,155,k+18,227,k-20,243,k-5,178],'#150813');
        spot(k-4,114,1,36,'#a63e24')
      }
      // Short corbels and teeth, cropped by the window.
      for(let i=0;i<10;i++){
        const x=79+29*i,y=211+r(29);
        put([x,y,x+3,y-43,x+6,y-20,x+9,y-53,x+15,y-27,x+28,y-7,x+31,252,x,252],'#100813')
      }
      b.restore()
    }
    gradient(193,254,['#14081200','#1a0c15','#09060d']);
    sparks(['#9c402f','#712435','#f99c54','#65252d'],201,135);
    for(const dir of [-1,1]){
      b.save();if(dir===-1){b.translate(W,0);b.scale(-1,1)}
      put([0,0,194,0,168,6,140,6,118,11,72,11,51,26,43,49,39,113,26,137,22,251,0,255],'#08060f');
      put([0,0,86,0,42,14,28,60,26,191,0,245],'#05050a');
      put([87,5,52,16,39,30,31,68,44,32,60,18],'#361221');
      put([32,39,54,21,49,29,36,63],'#140916');
      for(let j=0;j<32;j++)spot(10+r(112),r(8),r(27),1,'#31131a');
      b.restore()
    }
    // Soot sits in the recesses of the arch. Cut the *lit* edge of the
    // masonry into the black, leaving the space behind each chain quiet.
    spot(0,0,W,253,'#09040fc2');
    for(const dir of [-1,1]){
      b.save();b.translate(u,0);b.scale(dir,1);
      for(let j=0;j<3;j++){
        const k=126+72*j;
        put([k-56,-6,k-22,12,k-8,36,k,82,k,204,k+10,231,k+19,222,k+15,62,k+2,21,k-12,0],'#0a060e');
        put([k-56,-6,k-23,11,k-9,33,k+1,78,k,189,k+5,156,k+4,53,k-11,21,k-39,2],'#281020');
        put([k-53,-4,k-18,16,k-5,42,k+1,76,k,170],j?'#481626':'#733126',1);
        for(let i=0;i<9;i++){
          const y=i*21+48;
          spot(k+1,y,3+r(7),2,'#07050b');
          spot(k+1,y+2,1+r(4),1,'#44202a')
        }
      }
      for(let i=0;i<320;i++){
        const x=117+r(192),y=r(236),n=4+r(28);
        slash(x,y,x-n*.62,y+n,.6+r(2),i%7?'#07040c63':'#70202a32')
      }
      b.restore()
    }
    // Long cuts follow the plank grain; the reflected fire breaks at seams.
    for(let j=0;j<3;j++){
      const top=253+j*19;
      gradient(top,top+19,['#24101a','#150b13','#0e0810']);
      for(let k=0;k<420;k++){
        const x=r(W),dy=top+r(17),w=3+r(47);
        slash(x,dy,x+w,dy+sin(x*.028+dy),r(1.7),pick(['#06050da9','#59212b34','#90321f25','#0a050f85']))
      }
      spot(0,top-1,W,1,'#07030b');
      for(let k=0;k<94;k++){
        const x=305+(r(2)-1)**3*224,dy=r(16),w=1+r(27);
        const strength=(1-abs(305-x)/240)/(1+.48*j);
        b.globalAlpha=strength*(.06+r(.36));
        slash(x,top+dy,x-w,top+dy+r(2),.45+r(.83),'#e84c17')
      }
      b.globalAlpha=1;
      spot(241+j*9,top,47+r(35),1,'#87351f');
      spot(312+j*9,top,17+r(65),1,'#5f221b')
    }
    gradient(310,360,['#100812','#07050d','#07050a']);
    spot(0,310,W,3,'#080409')
  }
  function vault(){
    gradient(0,248,['#100816','#281020','#551521','#2c0a1c','#140c19']);
    sparks(['#832631','#450f1b','#a8483a'],210,201);
    const red='#961926';
    arc(320,146,108,108,red);
    arc(320,135,102,104,'#210913');
    arc(320,132,99,101,'#140912');
    for(let i=0;i<90;i++){
      const a=r(6.28),d=112+r(2),l=i%11?5:14;
      put([320+d*cos(a),146+d*sin(a),320+(d+l)*cos(a),146+(d+l)*sin(a)],'#892c30',.7)
    }
    for(let i=0;i<2;i++){
      b.save();if(i){b.translate(W,0);b.scale(-1,1)}
      for(let j=0;j<16;j++){
        const x=r(204);needle(x,246,30+r(120),1+r(6),'#1a0915');
        spot(x,0,1,r(135),'#1a0b15')
      }
      // A pair of hooked, tapering arches. The black space between them is the shrine.
      put([0,0,251,0,202,23,161,61,133,137,151,178,204,226,186,242,0,278],'#0b0710');
      put([0,0,171,0,129,38,100,108,73,223,0,250],'#08060c');
      put([182,20,148,53,121,112,146,70,159,50],'#49202a');
      for(let j=0;j<12;j++){
        const x=118+r(99),y=120-(x-120)*1.1;
        slash(x,y,x+r(8),y+r(111),r(7),'#0c0710')
      }
      branch(129,253,-1.97,38,12,5,'#0a0610');
      branch(206,250,-1.97,26,6,4,'#0a0610');
      b.restore()
    }
    ridge(229,8,2,8,'#0b0710');
    water(236,['#210912','#100812','#0b070f','#07060c'],320,'#b01b24');
    for(let n=0;n<62;n++)spot(104+r(438),239+r(74),1+r(24),1,'#6f152337')
  }
  const ops={shop:loft,blade:vault};
  function plate(kind){
    if(!cache[kind]){
      seed=5338;cache[kind]=frame(ops[kind]);
    }
    return cache[kind]
  }
  function draw(kind,t,pose){
    if(kind==='map')Harbor.landscape(t,0);
    else c.drawImage(plate(kind),0,0,1600,900);
    if(kind==='shop'){
      Keeper.back(t,pose);
      const focus=pose?.focus||0,heat=pose?.heat||0;
      const flicker=.94+.04*sin(4*t)+.02*sin(11*t);
      flash(742,650,242,'#f04b18',flicker*(.34+.17*heat),.15);
      flash(751,682,164,'#ae2716',.22*flicker,.37);
      // Fold the unused wings back during a hand-off, before painting stock.
      if(focus){
        fade(focus,()=>{
          const v=c.createLinearGradient(0,0,1600,0);
          for(const [x,a] of [[0,'c1'],[.25,'74'],[.43,'13'],[.58,'21'],[.78,'90'],[1,'c1']])
            v.addColorStop(x,'#06030b'+a);
          c.fillStyle=v;c.fillRect(0,0,1600,900)
        });
        if(pose.contact)flash(793,727,198,'#ff8123',pose.contact*.36,.22)
      }
    }
  }
  return {draw}
})();
