'use strict';
// Values are independent design snapshots from T-034/B05. No live simulation.
const shots=[
 {key:'prep',name:'整备',time:'战前',prep:true,p:60,e:60,shield:0,blade:0,bell:0,maul:0,pp:0,ep:0,
  memo:'虚线追到瓶底。盾杯先满，左右各分一股，两只下杯再向外溢流。网格和中缝留在原位，开战后退暗。'},
 {key:'warn',name:'留满',time:'4.8',p:50.4,e:50.4,shield:4,blade:2.8,bell:2.8,maul:8,pp:0,ep:1.6,warn:.7,
  memo:'敌锤还剩 0.7 秒。两侧各有 2.8 L，再等 1.2 秒才满。现在只能开盾挡 7 点，或承受整次重击来保住分流。'},
 {key:'guard',name:'已开盾',time:'4.8',p:50.4,e:50.4,shield:.6,blade:2.5,bell:2.5,maul:8,pp:4,ep:1.6,warn:.7,guard:true,
  memo:'另一次在 4.5 秒开盾。4 L 落底，护盾尚余 2.7 秒。两侧停在 2.5 L，等上杯重新蓄满还要 1.7 秒。'},
 {key:'hit',name:'硬接',time:'5.5',p:35,e:49,shield:4,blade:3.5,bell:3.5,maul:0,pp:0,ep:11,hit:14,
  memo:'留满分支。重击扣去 14 点，心血剩 35 L。两侧各有 3.5 L，再流半秒就能出手。'},
 {key:'block',name:'挡下',time:'5.5',p:42,e:49,shield:2,blade:2.5,bell:2.5,maul:0,pp:4,ep:11,hit:7,
  memo:'开盾分支。护盾抵了 7 点，心血多留 7 L。两侧仍各有 2.5 L，距下次能用比硬接分支晚 2 秒。'},
 {key:'second',name:'再预警',time:'10.0',p:26,e:40,shield:4,blade:4,bell:4,maul:8,pp:8,ep:12,warn:1,
  memo:'从硬接分支继续，三杯都能点。此刻再开盾只能挡 7 点，点碎铃能让敌锤洒出 3 L，打断这次攻心。'},
 {key:'quake',name:'震断',time:'10.0',p:26,e:38,shield:4,blade:4,bell:0,maul:5,pp:12,ep:15,cut:true,lock:3,
  memo:'点碎铃后，敌心少 2 点，敌锤从 8 L 降到 5 L。洒出的 3 L 进了敌池，旧预警撤销。血刃还亮着。'},
 {key:'follow',name:'补刀后',time:'11.0',p:24,e:31,shield:4,blade:.8,bell:1,maul:7,pp:16.2,ep:15,cut:true,lock:2,
  memo:'10.2 秒点血刃再打 5 点。原本该落下的重击没有发生，敌锤还差 1 L。照当前流量，11.5 秒会重新预警。'}
];
function stone(x,y,w,h){
  wash(x,y,w,h,'#413044','#1b162a');
  for(let t=y;t<y+h;t+=9){
    ln(x,t,x+w,t,'#161323');ln(x,t+1,x+w,t+1,'#4d3949');
    for(let u=x+ri(1,26);u<x+w;u+=ri(18,36))ln(u,t,u,t+9,'#171423');
  }
}
function plank(x,y,w,h,bright=false){
  wash(x,y,w,h,bright?'#784334':'#492735','#160f21');
  for(let i=0;i<w*h/25;i++){
    let u=ri(x,x+w),v=ri(y,y+h-1);
    ln(u,v,min(x+w,u+ri(2,32)),v,['#b95e3c45','#190e1b99','#9060404b'][i%3]);
  }
  ln(x,y,x+w,y,bright?'#d68c4c':'#99614b');ln(x,y+2,x+w,y+2,'#1a0d1a');
  ln(x,y+h-1,x+w,y+h-1,ink);
}
function candle(x,y,h){
  glow(x,y-h-6,46,'#d75e2a',.45);glow(x,y-h-6,17,'#ff892f',.75);
  box(x-4,y-h,9,h,brass[2]);box(x-3,y-h,5,h,'#edac61');box(x-2,y-h,2,h,'#ffd184');
  for(let i=-4;i<=4;i++)box(x+i,y-h,1,ri(3,floor(h*.48)+4),i>2?'#f0a455':'#ffe399');
  oval(x,y-h,4,1,brass[4]);ln(x,y-h,x,y-h-3,ink);
  shape('#ffad42',[x-2,y-h-4,x-1,y-h-8,x+2,y-h-13,x+1,y-h-8,x+2,y-h-4,x,y-h-2]);
  shape('#fffbcd',[x-1,y-h-4,x+1,y-h-10,x+1,y-h-4,x,y-h-3]);
  oval(x,y,8,2,brass[1]);ln(x-7,y,x+7,y,honey);ln(x-5,y+2,x+5,y+2,brass[3]);
}
function night(){
  seed=542;wash(0,0,W,H,'#17142a','#554059');
  glow(353,60,123,'#6267a8',.46);
  for(let i=0;i<100;i++)pt(ri(0,511),ri(5,150),i%5?'#817ca5':'#cec0b7');
  glow(321,45,46,'#989bde',.65);oval(321,45,15,15,'#d8d7f1');oval(327,40,14,14,'#48446f');
  for(let layer=0;layer<3;layer++){
    for(let x=0;x<512;x++){
      let y=112+layer*37+round(10*sin(x*.051+layer)+15*cos(x*.023+layer)+4*cos(x*.145))+ri(-1,1);
      let tone=['#3a3658','#292842','#1e1d33'][layer];
      box(x,y,1,250-y,tone);
      if(random()<.07){
        let w=ri(3,9),h=ri(7,21);
        box(x-w,y-h,w*2,h+18,tone);
        shape(tone,[x-w-2,y-h,x,y-h*2,x+w+2,y-h]);
        ln(x,y-h*2,x,y-h*2-5,tone);
        if(random()>.4)box(x-1,y-h+4,2,3,'#d68458');
      }
    }
  }
  // Ribbed window and hanging chains.
  for(let a of [49,172,297,415,500]){
    for(let i=0;i<5;i++)arc(a,85,65+i,91+i,PI,2*PI,i%2?'#493750':'#191629',i===4?2:1);
    box(a-68,84,8,188,'#191628');ln(a-62,84,a-62,230,'#4a3550');
  }
  for(let y of [83,174]){box(0,y,512,4,'#171424');box(0,y+3,512,1,'#56405a')}
  for(let x of [0,474]){
    stone(x,0,38,236);box(x+2,0,4,240,'#191527');box(x+27,0,5,240,'#241727');
  }
  for(let x of [48,74,279,342,465])chain(x,-4,x===279?60:201,[ink,'#241728','#422539','#765047','#9d705e','#b18061']);
  for(let i=0;i<3;i++){
    const x=[48,74,279][i],y=[90,58,63][i];
    diamond(x,y,5,8,brass[1]);diamond(x,y,3,6,brass[3]);diamond(x,y,2,4,brass[0]);pt(x,y-2,honey);
    ln(x,y+8,x,y+18,brass[2]);diamond(x,y+18,2,4,brass[3]);
  }
  wash(0,188,W,100,'#12102100','#110e1f');
  plank(0,238,512,52,true);plank(0,273,512,15);
  plank(315,200,197,14);bolt(327,206);bolt(465,206);
  for(let x of [342,465]){
    shape('#3c1f2e',[x-5,200,x+5,200,x+4,210,x,220,x-4,210]);
    bolt(x,204);
  }
  glow(38,240,85,'#f9793c',.34);glow(475,228,78,'#db5c3a',.38);
  candle(45,242,55);candle(23,248,33);candle(60,257,26);
  candle(480,207,29);candle(498,212,18);
  // Open notebook with a dark flyleaf. No live widgets in the painted spread.
  for(let side of [-1,1]){
    let x=397+side*88;
    shape('#180e1e',[397,229,x,221,x+side*8,267,397,278]); 
    for(let k=6;k>=0;k--){
      let paper=k===0?'#3c2430':k%2?'#c18a5e':'#885747';
      let a=397+side*3;
      shape(paper,[a,230+k,397+side*16,226+k,x,220+k,x+side*5,262+k,397+side*17,268+k,a,272+k]);
    }
    ln(397+side*6,232,397+side*6,269,'#906042');
    ln(397+side*11,232,397+side*81,225,'#ac6c45');
  }
  shape('#80243b',[391,245,398,244,398,281,394,278,391,283]);ln(392,247,392,279,'#d04e42');
  // Wax and brass near the foreground edge.
  for(let j=0;j<5;j++){oval(ri(26,66),ri(269,281),7,2,brass[2]);}

}
function brokenWave(x,y,X,Y) {
  let w=X-x;
  for(let j=0;j<=w;j++){
    let p=j/w,d=sin(PI*p),v=y+(Y-y)*p+d*(14+6*sin(j/4));
    if(j%6<5){box(x+j,v,1,2,'#8e47ab');pt(x+j,v,plum)}
    if(j%21===0)diamond(x+j,v,1,2,cream);
  }
  glow(X,Y,29,'#c75fff',.6);
}
function impact(x,y,X,Y) {
  let p=[];
  for(let i=0;i<=36;i++){
    let a=i/36;p.push(round(x+(X-x)*a),round(y+(Y-y)*a-28*sin(PI*a)));
  }
  line('#7a183b',p,3);line('#dd294c',p,1,7);glow(X,Y,21,'#ff313f',.6);
  for(let j=0;j<8;j++)ln(X,Y,X+ri(-9,14),Y+ri(-12,8),j%2?blush:scarlet);
}
function near(s,phase){
  night();
  let x=172,t=76,g=36;
  oval(x,267,115,5,'#160f1c');oval(397,198,62,3,ink);
  board({x,t,g,s,phase});
  board({x:397,t:89,g:20,s,phase,enemy:true,compact:true});
  heart(x,t-20,50,s.p,-1,{guard:s.guard});heart(397,69,35,s.e,1,{unit:'敌方'});
  if(s.hit)impact(386,98,x+21,31);
  if(s.key==='quake')brokenWave(226,204,386,137);
  let guard=s.guard?'盾 7 · 2.7 s':s.hit?'心血 −'+s.hit:s.prep?'开闸前':'';
  if(guard)label(guard,209,34,7,s.guard?ice:blush,'left');
  label('底池  '+s.pp.toFixed(1)+' L',x,275,7.4,pearl);
  label('底池  '+s.ep.toFixed(1)+' L',397,207,6.6,pearl);
  label(s.prep?'重击 · 攻心 14':s.cut?'防连震 '+s.lock+' 秒':s.maul.toFixed(1)+' / 8',397,s.ep>=11?155:161,6.1,s.cut?plum:cream);
  if(s.shield===4&&s.bell<4&&s.blade<4){
    label('1 L/s',123,172,5.8,blush,'right');label('1 L/s',221,172,5.8,blush,'left');
  }else if(!s.prep&&s.shield<4)label('断流 '+((4-s.shield)/2).toFixed(1)+' 秒',172,172,6.4,honey);
  if(s.warn){
    // A contracting pair of barbs points at the relevant cup, outside its hit square.
    let y=s.key==='second'?201:130,u=s.key==='second'?280:260;
    glow(u,y,49,'#e9183d',.52);
    for(let v of [-1,1]){
      shape('#661732',[u-32,y,u-10,y+v*19,u+19,y+v*20,u+58,y+v*33,u+27,y+v*10,u+6,y]);
      line('#b52543',[u-33,y,u-10,y+v*18,u+18,y+v*18,u+50,y+v*28]);
      line('#fc4950',[u-32,y,u-18,y+v*10,u-8,y+v*12]);
    }
    shape('#2c1024',[u-31,y,u-13,y-15,u+23,y-15,u+35,y,u+23,y+15,u-13,y+15]);
    for(let j=0;j<15;j++){
      let a=u-14+j*3;
      ln(a,y+13,a+1,y+13,j<s.warn*10?cream:'#75263a');
    }
    number(s.warn.toFixed(1),u+2,y+3,2,cream);
    label('秒',u+22,y+6,6,blush);label(s.guard?'挡 7 · 伤 7':'攻心 14',u+2,y-9,7,'#ffa58b');
    let start=s.key==='second'?248:221;
    for(let j=0;j<2;j++)line(j?scarlet:cream,[start+j*7,y-3,start-4+j*7,y,start+j*7,y+3],2);
  }
  if(s.key==='quake')label('震断 · 敌池 +3 L',305,162,6.8,plum);
  if(s.hit)label(s.hit===7?'护盾抵 7':'重击命中',308,106,7.4,blush);
  let note=s.cut?['震断','洒出 3 L','血刃',s.blade===4?'攻心 5':'已打出 5 点']:s.guard?['已开盾','护盾 7 点','两侧停流','还要 1.7 秒']:s.hit?['本次承伤',s.hit+' 点','两侧充满',s.hit===7?'还要 2.5 秒':'还要 0.5 秒']:s.key==='second'?['开盾','抵 7 点','碎铃','打断重击']:['留满','两侧各 1 L/s','开盾','挡 7 · 断流 2 秒'];
  for(let i=0;i<2;i++){
    let u=353+88*i;
    label(note[2*i],u,237,8,i?ice:honey);label(note[2*i+1],u,252,6.4,cream);
  }
}


// Plate B. A paper escapement records incoming and outgoing events about one cursor.
function cog(x,y,r,N,angle,pal=brass) {
  for(let i=0;i<N;i++){
    let a=angle+i*2*PI/N,v=[];
    for(let [d,l] of [[-.38,.82],[-.24,1],[.2,1],[.36,.82]]){
      let f=a+d*2*PI/N;v.push(x+r*l*cos(f),y+r*l*sin(f));
    }
    shape(pal[1],v);line(pal[3],v.slice(0,6));
  }
  ring(x,y,r*.76,pal[1],r*.18);ring(x,y,r*.84,pal[2]);ring(x,y,r*.66,pal[2]);
  for(let i=0;i<6;i++){
    let a=angle+i*PI/3;ln(x,y,x+r*.73*cos(a),y+r*.73*sin(a),pal[1],r*.13);
    ln(x,y,x+r*.73*cos(a),y+r*.73*sin(a),pal[2]);
  }
  oval(x,y,r*.33,r*.33,pal[1]);ring(x,y,r*.3,pal[2]);bolt(x,y,pal);
}
const green=['#141425','#273942','#44626a','#749594','#acccbd','#ecffe1'];
function press(){
  seed=63;wash(0,0,W,H,'#191423','#0d1622');
  glow(188,188,150,'#126466',.28);glow(410,204,134,'#2e4451',.27);
  for(let i=0;i<110;i++){
    let x=ri(0,511),t=ri(88,288);
    box(x,t,1,ri(7,90),'#70838812');
    if(i%8===0)box(x,t,2,2,'#b5b08f9e');
  }
  for(let sign of [-1,1]){
    let X=u=>256+sign*(256-u);
    for(let i=0;i<5;i++){
      let u=X(22+i*12);
      line('#090c15',[u,64,u,104+i*6,X(98),146+i*8],8);
      line('#364350',[u,64,u,104+i*6,X(98),146+i*8],5);
      line('#687076',[u-sign,71,u-sign,104+i*6,X(98),146+i*8],1);
    }
    for(let i of [4,14,51])chain(X(i),81,236,[ink,'#18172a','#313740','#5e5147','#7e745f','#8d7d68']);
    cog(X(16),207,51,16,.4,['#0b1022','#1f2833','#40515a','#696358','#948675','#efc789']);
    cog(X(57),260,26,11,.3);
    cog(X(47),152,20,9,.12,green);
    ln(X(0),86,X(0),287,ink,8);
    ln(X(6),86,X(6),287,green[1],4);
    ln(X(6),86,X(6),287,green[2]);
    for(let y of [101,261])bolt(X(6),y,green);
  }
  // Release gates rise out of the same dark base.
  wash(0,272,W,16,'#344446','#171828');box(0,272,W,2,'#6b796d');box(0,275,W,1,ink);
  for(let x=16;x<512;x+=32)bolt(x,280,green);
  for(let u of [146,366]){
    for(let sign of [-1,1]){
      let v=u+sign*66;
      shape('#37242b',[v-sign*5,278,v-sign*3,241,v+sign*7,241,v+sign*16,265,v+sign*15,277]);
      line(brass[2],[v-sign*3,241,v+sign*6,241,v+sign*12,265,v+sign*12,273]);
      bolt(v+sign*4,261);
    }
    box(u-77,271,155,4,brass[1]);box(u-77,271,155,1,honey);box(u-77,274,155,1,brass[2]);
    box(u-31,275,62,12,ink);
  }
}
function nextEvents(s){
  const inletDelay=s.shield===4?0:(4-s.shield)/2;
  let top=s.warn||((8-s.maul)/2+1.5), bottom=0, pair=false;
  if(s.bell<4){bottom=inletDelay+4-s.bell;pair=s.blade===s.bell}
  return {top,bottom,pair};
}
function staff(s,phase) {
  press();
  let t=146,g=24;
  for(let enemy of [false,true]){
    const x=enemy?366:146;
    board({x,t,g,s,phase,enemy,compact:true,pal:green});
    heart(x,t-20,37,enemy?s.e:s.p,enemy?1:-1,{unit:enemy?'敌方':'我方',guard:!enemy&&s.guard});
    label('底池  '+(enemy?s.ep:s.pp).toFixed(1)+' L',x,281,6.7,pearl);
  }
  label(s.shield===4?'开盾 +7':s.prep?'盾 +7':'断流 '+((4-s.shield)/2).toFixed(1)+' 秒',146,201,6.4,s.shield===4?ice:honey);
  if(s.guard)label('盾 7 · 2.7 s',179,112,6.2,ice,'left');
  if(s.cut)label('防连震 '+s.lock+' 秒',366,226,6.2,plum);
  if(s.hit)impact(354,160,168,109);
  if(s.key==='quake')brokenWave(182,230,354,196);
  if(s.hit)label(s.hit===7?'抵消 7 · 心血 −7':'重击 · 心血 −14',255,126,7.4,blush);
  if(s.key==='quake')label('震断 · 敌池 +3 L',268,244,7.4,plum);
  if(!s.prep&&s.bell<4&&s.blade<4){
    label(s.blade.toFixed(1),117,248,6.1,pearl);label(s.bell.toFixed(1),175,248,6.1,pearl);
  }
  // Two lanes, one time base. A triangular tooth is an attack. Cups rise from below.
  wash(0,0,W,85,'#183539','#0a1822');glow(178,43,174,'#17786f',.25,.4);
  for(let i=0;i<2;i++){
    let y=i?78:0;
    box(0,y,512,6,green[1]);box(0,y+1,512,1,green[3]);box(0,y+4,512,1,ink);
    for(let u=8;u<512;u+=12){box(u,y+2,6,2,ink);box(u,y+4,6,1,'#535c58')}
  }
  const now=85,sy=43,unit=64,{top:attack,bottom:ready,pair}=nextEvents(s);
  for(let u=now;u<500;u+=4) {
    for(let v=10;v<78;v+=4){pt(u,v,'#5479774a')}
  }
  box(now,sy-5,422,11,'#0c1b22');
  for(let i=0;i<=65;i++){
    let x=now+i*unit/10, major=i%10===0,mid=i%5===0;
    if(major||mid)ln(x,11,x,76,'#395352',1,3);
    ln(x,sy-(major?5:mid?4:2),x,sy+(major?5:mid?4:2),major?'#bdd5b3':'#5f7a74');
    if(major&&i!==0)label('+'+i/10,x,sy,5.6,'#d1d2b7');
  }
  for(let j of [-1,1])ln(now,sy+6*j,507,sy+6*j,'#68867a');
  let ax=round(now+attack*unit),bx=round(now+ready*unit);
  let attacking=!!s.warn;
  let c1=attacking?'#ff6458':'#c78572',c2=ready>0?plum:ice;
  for(let u of [ax,bx])ln(u,13,u,74,'#aea591',1,3);
  // Show time as a physical separation; stop the spindle exactly where the event occurs.
  for(const [x,col,y] of [[ax,c1,36],[bx,c2,50]]){
    box(now+1,y,x-now,1,col);
    if(x>now+9)for(let j=now+4;j<x-3;j+=6)pt(j,y+1,col);
  }
  glow(ax,27,33,'#ef2634',attacking?.75:.2,.7);
  shape(ink,[ax-11,10,ax+11,10,ax+8,26,ax,42,ax-8,26]);
  shape(attacking?'#a21a34':'#593341',[ax-10,12,ax+10,12,ax+7,26,ax,41,ax-7,26]);
  line(c1,[ax-10,10,ax-8,26,ax,41,ax+8,26,ax+10,10],2);
  put(icons.maul,ax-6,10,13,24);pt(ax,40,cream);
  let right=ax<386,anchor=right?'left':'right',at=ax+(right?16:-16);
  label((attacking?'攻心 14':'预计攻心 14')+'   '+attack.toFixed(1)+' 秒',at,21,attacking?9:7.3,attacking?'#ffb296':c1,anchor);
  if(s.guard)label('盾抵 7',at,31,6.2,ice,anchor);
  if(attacking&&ready>attack){
    // Tie one end of the gap to the hammer, the other to the incoming bell.
    ln(ax+2,sy,bx-2,sy,'#ffe593');diamond(ax+1,sy,1,2,honey);diamond(bx-1,sy,1,2,honey);
  }
  if(ready>0){
    let side=bx<360?1:-1;
    glow(bx,65,25,'#734ac3',.48);
    line(plum,[bx-8,62,bx,49,bx+8,62],2);put(icons.bell,bx-10,56,18,18);
    if(pair)put(icons.blade,bx-24,57,16,16);
    label((pair?'刀铃蓄满':'碎铃蓄满')+'   '+ready.toFixed(1)+' 秒',bx+side*(side===1?12:29),66,7.7,c2,side===1?'left':'right');
  }else{
    put(icons.blade,100,55,18,18);put(icons.bell,118,55,18,18);label('刀铃已满',141,65,7.8,c2,'left');
  }
  if(attacking){
    label(s.guard?'护盾生效':ready===0?'碎铃就绪':'先后相差',461,19,6.1,'#b5bdaa');
    label(s.guard?'承伤 7':ready===0?'现在可震断':(ready-attack).toFixed(1)+' 秒',461,30,8.1,ready===0?ice:honey);
  }
  if(ready)label('若不操作',s.prep?95:498,67,6.1,'#b5ccc5',s.prep?'left':'right',500);
  box(0,6,now-3,72,'#121d28');
  cog(39,42,36,18,.1,green);oval(39,42,27,27,ink);ring(39,42,25,brass[2]);
  for(let i=0;i<32;i++){let a=i*PI/16;ln(39+20*cos(a),42+20*sin(a),39+23*cos(a),42+23*sin(a),i%4?brass[2]:honey)}
  if(s.prep)label('整备',39,42,8,honey);
  else{number(s.time,39,40,s.time.length>3?1.5:2);label('秒',39,52,5.3,honey)}
  ln(now,9,now,76,honey,2);diamond(now,9,4,4,honey);diamond(now,75,4,4,honey);
  label('此刻',73,19,5.7,honey);
}


// Plate C folds the enemy into the creature around the only full grid.
// One mirrored set of carved wings and a lower jaw of fifteen teeth.
function quill(path,w,shade=bone) {
  let count=path.length/2, up=[],mid=[],down=[],ridge=[],shine=[];
  for(let i=0;i<count;i++){
    let x=path[2*i],y=path[2*i+1],u=max(0,i-1)*2,v=min(count-1,i+1)*2;
    let a=Math.atan2(path[v+1]-path[u+1],path[v]-path[u])+PI/2;
    let size=i===count-1?.1:w*min(1,(count-1-i)*1.5/count);
    let point=m=>[round(x+size*cos(a)*m),round(y+size*sin(a)*m)];
    up.push(...point(-1));mid.push(...point(-.26));down.unshift(...point(1));ridge.unshift(...point(.35));shine.push(...point(-.72));
  }
  shape(shade[1],[...up,...down]);shape(shade[2],[...up,...ridge]);line(shade[3],mid);line(shade[4],up);
  line(shade[3],shine,1,4);
  if(w>=4)line(shade[5],shine.slice(0,6));
}
function gothicWing(){
  let cool=['#1b1228','#37203a','#583449','#795058','#9c7372','#bb9180'];
  let muted=['#100e24','#28162f','#442039','#773450','#98546b','#ac7380'];
  // Cross-contours disappear into the dark around the tips.
  for(let i=0;i<10;i++){
    let x=125-i*9;
    quill([151-i*4,112+i*10,112-i*7,97+i*11,45-i*4,45+i*14,-13,5+i*17],7,muted);
  }
  quill([157,116,145,84,120,68,83,54,35,21,30,-4],11,cool);
  quill([123,68,105,44,65,21,53,-4],6,cool);
  quill([115,55,87,23,83,-5],3,cool);
  quill([111,59,69,50,21,18,4,-4],3,cool);
  for(let i=0;i<6;i++){
    quill([128+i*5,162+i*11,103+i*3,197+i*10,87+i*4,234+i*10,53+i*7,275+i*13,22+i*7,288+i*14],7,cool);
  }
  // A hollow socket for the opposing heart or strike.
  oval(66,141,49,73,'#160e22');glow(66,120,58,'#651336',.46,1.34);
  for(let j=0;j<3;j++)arc(66,138,44+j*3,73+j*3,0,2*PI,[cool[1],cool[3],cool[2]][j],1,j===1?5:0);
  for(let i=0;i<20;i++){
    let a=i*PI/10,u=66+48*cos(a),v=138+76*sin(a);
    diamond(u,v,2,3,cool[3]);pt(u,v,cool[5]);
  }
  quill([23,169,12,136,17,87,40,59,25,25],6,cool);
  quill([99,75,112,53,140,30,148,8,153,-3],8,cool);
  quill([36,184,48,205,64,215,70,233,45,249],6,cool);
  quill([90,189,83,206,72,217,70,229,81,238],5,cool);
  for(let i=0;i<5;i++){
    let u=110+9*i,y=76-i*9;
    quill([u,y,u+17,y-5,u+21,y-19,u+17,y-32],4,cool);
  }
  for(let i=0;i<12;i++){
    let a=PI+.92-i*.08,x=256+139*cos(a),y=146+132*sin(a);
    ln(x,y,x+18*cos(a),y+20*sin(a),cool[1],6);
    oval(x,y,6,6,cool[1]);oval(x-1,y-2,4,4,cool[2]);
    line(cool[4],[x-5,y,x-2,y-5,x+2,y-5]);pt(x-2,y-3,cool[5]);
    ln(x-3,y+1,x+1,y-1,cool[1],2);
  }
}
function jaw(s,phase){
  seed=323;wash(0,0,W,H,'#110c20','#2e1027');glow(256,156,206,'#861133',.44);
  for(let i=0;i<300;i++)pt(ri(0,511),ri(0,287),i%9?'#62244158':'#c85a4b');
  for(let k=0;k<2;k++){
    c.save();if(k){c.translate(511,0);c.scale(-1,1)}
    gothicWing();c.restore();
  }
  for(let j of [0,3,7,10])arc(256,143,142+j,134+j,PI*.99,2*PI,'#683647',1,j===7?4:0);
  for(let sign of [-1,1]){
    let u=256+sign*119;
    quill([u,68,u-12*sign,51,u-36*sign,39,u-49*sign,18,u-46*sign,-8],5);
    quill([u,64,u-8*sign,37,u-26*sign,5,u-22*sign,-8],7,bone);
    quill([u,59,u+3*sign,29,u-5*sign,12,u+3*sign,-13],4);
  }
  for(let j of [0,5,10]){
    arc(256,137,148+j,139+j,0,PI,'#321325',5);
    arc(256,137,148+j,139+j,0,PI,j===0?bone[3]:bone[2],1);
    arc(256,137,148+j,139+j,0,PI,bone[1],1,4);
  }
}
function teeth(s,phase){
  let lit=round((s.warn||0)*10);
  for(let i=0;i<15;i++){
    let a=(i+.5)*PI/15,active=i<lit,u=256+149*cos(a),v=137+139*sin(a);
    if(active)glow(u,v,29,'#f11135',.63+.06*cos(phase));
    const pal=active?['#300f1d','#63102e','#b72034','#e23d3f','#ff795c','#fff1b4']:
      s.cut?['#21162c','#3e294e','#684573','#8f6497','#ae80c4','#cfa0e8']:
        ['#201424','#3f2031','#653343','#93544e','#b98569','#ebbd85'];
    let depth=18+(i%3===0?6:0)+(active?3:0);
    let p=[u+4*cos(a),v+4*sin(a),u-5*cos(a)+2*sin(a),v-5*sin(a)-2*cos(a),u-11*cos(a)+3*sin(a),v-11*sin(a)-3*cos(a),u-depth*cos(a),v-depth*sin(a)];
    quill(p,8,pal);oval(u+4*cos(a),v+4*sin(a),5,5,pal[1]);
    diamond(u+4*cos(a),v+4*sin(a),3,3,pal[3]);pt(u+4*cos(a),v+4*sin(a),pal[5]);
    if(active)shine(p[6],p[7],i%2?1:2,pal[5]);
  }
  // Stray sparks live outside the bottle.
  for(let i=0;i<28;i++){
    let u=ri(6,152);if(i%2===0)u=512-u;
    let y=ri(6,280);if(y<50||y>230)ln(u,y,u+1,y-2,'#db7659');
  }
}
function beast(s,phase) {
  jaw(s,phase);
  const x=256,t=74,g=32;
  if(s.warn)glow(446,120,74,'#a51738',.42,1.35);
  board({x,t,g,s,phase,lens:true});
  teeth(s,phase);
  heart(x,t-20,49,s.p,-1,{guard:s.guard});
  if(s.hit)impact(434,93,276,31);
  if(s.key==='quake')brokenWave(304,183,429,142);
  if(s.guard)label('盾 7 · 2.7 s',308,32,6.4,ice);
  if(s.hit)label('心血 −'+s.hit,304,33,7,blush);
  label('底池  '+s.pp.toFixed(1)+' L',256,246,6.5,pearl);
  if(s.shield<4)label(s.prep?'两侧分流':'断流 '+((4-s.shield)/2).toFixed(1)+' 秒',x,t+g*2.52,6.4,honey);
  // Intent and enemy volume are detached on purpose. This is an experiment outside D-17.
  label('实验稿 · 敌瓶展开',8,10,6.4,'#e2c3af','left');
  let left=66,right=446;
  label('敌 心',left,75,7.1,blush);glow(left,110,43,'#e41635',.36);
  put(organ,left-22,81,44,50);number(s.e.toFixed(1),left,141,2);
  label('2 L/s',left,156,6.7,pearl);
  let h=round(23*s.ep/50);
  for(let k of [0,2])arc(left,181,28-k,14-k,0,2*PI,k===0?bone[3]:bone[1]);
  oval(left,181,25,11,'#271127');
  if(h>0){
    for(let y=0;y<h;y++){
      let w=round(24*Math.sqrt(max(0,1-((11-y)/12)**2)));
      ln(left-w,192-y,left+w,192-y,y===h-1?blush:'#932043');
    }
  }
  label('敌池 '+s.ep.toFixed(1)+' L',left,180,6.1,cream);
  label(s.warn?'攻心 14':s.cut?'震断':'重击',right,76,8.2,s.cut?plum:blush);
  cup(right,118,34,'maul',s.maul,{enemy:true,preview:s.prep,alarm:!!s.warn,phase});
  if(s.warn){
    number(s.warn.toFixed(1),right,167,2.7,cream);
    label('秒',right+24,171,6.6,blush);
    label('余 '+round(s.warn*10)+' 齿',right,187,6.5,blush);
  }else{
    label(s.maul.toFixed(1)+' / 8 L',right,166,7.5,pearl);
    label(s.cut?'防连震 '+s.lock+' 秒':s.hit?'已落击':'攻心 14',right,182,6.6,s.cut?plum:blush);
  }
}

function iris(x,t,g,preview){
  let y=t+g*2.5,n=g*2.5;
  oval(x,y,118,110,'#170f22');oval(x,y,111,103,'#251731');
  glow(x,y,114,'#331d3f',.95);
  glow(x,y-49,85,'#382031',.54,.7);
  for(let k of [0,2,4,8]){
    arc(x,y,118-k,110-k,0,PI*2,k===0?'#906065':k===2?'#492c4d':'#5b3856',1,k===8?3:0);
  }
  for(let sign of [-1,1]){
    let X=u=>x+sign*u;
    quill([X(116),y-2,X(115),y-30,X(98),y-58,X(76),y-79,X(49),y-93,X(21),y-104],4);
    quill([X(105),y-47,X(108),y-24,X(104),y-5,X(110),y+11],2,['#21192f','#3a1b3d','#583456','#7f4c6b','#a77680','#d19b91']);
    for(let k=0;k<16;k++){
      let a=k*.061,u=X(113*cos(a)),v=y-99*sin(a);
      ln(u,v,u-sign*6,v+3,'#7f455b');pt(u,v,'#cb8473');
    }
    for(let k=0;k<14;k++){
      let a=k*.067;ln(X(105*cos(a)),y+97*sin(a),X(97*cos(a)),y+91*sin(a),'#744257');
    }
    quill([X(26),y+99,X(50),y+94,X(76),y+80,X(90),y+63,X(101),y+43],2,['#1b1429','#35223d','#442847','#684458','#9b6371','#b78583']);
  }
  // The playable lattice stays Cartesian behind the curved casing.
  for(let i=0;i<=5;i++)for(let j=0;j<=5;j++){
    let u=x-n+i*g,v=t+j*g;
    if(preview){
      if(i<5)ln(u,v,u+g,v,'#634058');
      if(j<5)ln(u,v,u,v+g,'#634058');
    }
    ln(u-1,v,u+1,v,preview?'#ba816f':'#56374e');ln(u,v-1,u,v+1,preview?'#ba816f':'#56374e');
  }
  ln(x-n,t+5*g,x+n,t+5*g,'#a56773');
}
