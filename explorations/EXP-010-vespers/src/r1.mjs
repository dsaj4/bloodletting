// I. 远处的神龛。拱肋同时读作枯枝和弯指，避开双心与中缝的动作。
export default function edit({both,replace,insert,modify}) {
  insert(both,'function backdrop(',chapel,roots,thurible,tallow,altarLight);
  replace(both,backdrop);
  modify(both,"'050407','0a070d'", "'040306','09060c','10090e','170b10','211016','2b1117','391619','461b1a','59201a','682917','7c301d','95421b','b35a25','dea14a','0a070d'");
}
function chapel() {
  rect('#070509',0,0,512,288);
  // Very distant smoke through a slit in the apse.
  glow(255,166,183,180,'#69251E',.83);
  glow(258,140,43,128,'#943021',.47);
  for(let d of [-1,1])at(256,0,d,1,()=>{
    for(let i=0;i<6;i++){
      const w=9+i*12.3,h=51-i*16;
      const p='M0 '+h+'C'+(w*.44)+' '+(h+20)+' '+w+' '+(h+29)+' '+w+' 127V222H150V-4H0Z';
      fill(i%2?'#120B10':'#0A070C',p);
      line(i<3?'#69241A':'#34141B',.8,p);
      line('#11080C',1.8,'M'+(w+4)+' 217L'+(w+1)+' 99 0 '+(h+11));
      line('#49221D',.65,'M'+(w+4)+' 134L'+(w+4)+' 201');
    }
    for(let i=0;i<23;i++){
      let x=3+rnd()*69,y=151+28*rnd(),len=38*rnd();
      fill('#0B060ABB','M'+x+' '+(y-len)+'l'+(-1-rnd()*4)+' '+(len+8)+'v83h9V'+y+'Z');
      if(i%4===0) rect('#8C341C',x-1,y,.6,rnd()*9);
    }
    glow(122,81,93,104,d>0?'#49212C':'#632625',.61);
    // Two broken arcades seen grazing the edges of the frame.
    for(let j=0;j<4;j++)at(120,25,1+j*.13,1+j*.1,()=>{
      const bow='M-74 135L-74 73C-74 13 -31 6 4 -42C28 -6 75 13 77 66L77 151';
      line('#050407',8,bow);line(j%2?'#34151A':'#21101A',1.3,bow);
      line('#040307',.74,'M-77 99L-77 58Q-74 23 -46 7M44 -2Q80 25 80 53');
    });
    glow(214,160,44,79,'#893313',.71);
    glow(120,30,95,53,'#370E18',.72);
    // Gradual opening of the dark behind the suspension points.
    glow(118,34,44,42,'#7F1B1F',.31);
    for(let i=0;i<212;i++){
      const x=rnd()*237,y=rnd()*180;
      line(i%5?'#04030984':'#DB784520',rnd()*.62+.24,'M'+x+' '+y+'l'+(-.56*(i%18))+' '+(i%18));
    }
  });
  for(let i=0;i<330;i++){
    const x=34+rnd()*442,y=rnd()*205;
    if(abs(x-256)>29&&abs(x-256)<140&&y>61)continue;
    rect(i%7===0?'#9A492B88':'#5C2B23AA',x,y,.33+rnd()*.64,rnd()*1.45+.4);
  }
  rect(gradient(0,128,0,206,'#04030700','#09050842','#070507FE'),0,128,512,80);
}
function roots(d) {
  // The path on the lit side is cut back into the black silhouette.
  at(d===1?0:512,0,d,1,()=>{
    const bough=(shape,light,dust)=>{
      fill('#050407',shape);
      line('#36191C',1.19,light);line('#6E3726',.48,dust);
    };
    bough('M0 0H99Q50 6 43 27Q36 40 38 55L26 42Q20 59 26 82L43 105L28 98Q15 114 23 134Q24 145 6 169L0 205Z',
          'M14 153C36 107 4 98 15 69L21 50 M23 81Q15 49 31 34L35 43M38 28Q42 13 61 8',
          'M16 129L13 111L16 105M20 62L22 50 29 39 M36 41L38 32 46 22');
    bough('M9 -3H126Q81 7 70 22Q60 34 70 43Q48 32 76 8Q59 14 51 32L43 64L60 81Q28 71 35 43L48 12Z',
          'M35 45Q32 62 49 74M43 39Q49 11 73 9M65 38Q51 18 94 6',
          'M46 72L39 64 36 56M61 30L61 24 67 17 M69 10L63 13');
    bough('M123 0H239L250 7L259 19L254 51L233 102Q231 58 203 54L230 56Q219 31 197 26Q183 24 182 42Q171 19 202 21L176 11Z',
          'M168 5Q215 9 236 48M179 31Q179 19 201 23M232 91Q232 64 247 43',
          'M209 17L218 23 230 41M181 34Q181 25 187 24M234 72L238 60 241 58');
    bough('M1 20Q2 51 47 61Q64 64 82 35L79 24Q89 32 79 49L69 63L51 74L24 77L0 103Z',
          'M12 44Q55 88 81 37M23 79L57 71 69 63',
          'M36 59Q49 66 57 62M68 57L73 51');
    for(const [x,y,n] of [[84,-2,6],[204,-2,d===1?10:8],[23,66,8],[47,-2,8]]){
      for(let j=0;j<n;j++){
        const cx=x+1.35*sin(.36*j),cy=y+5.72*j;
        g.beginPath();g.ellipse(cx,cy,j%2?1.1:2.2,3.84,.17*sin(2*j),0,TAU);
        g.lineWidth=2.23;g.strokeStyle='#060408';g.stroke();
        ring('#4A2620',.54,cx,cy,j%2?.83:2.1,3.57,.38,2.7);
        if(j%2===1)rect('#92503488',cx+.6,cy+1,.6,1);
      }
    }
  });
}
function thurible(){
  at(256,-4,1,1,()=>{
    for(const d of [-1,1])at(0,0,d,1,()=>{
      line('#0A050A',2,'M28 0Q22 22 4 38M10 0L0 24');
      line('#653322',.68,'M29 2Q22 22 4 38');
      fill('#090508','M0 13L5 29L18 35L11 49L6 51L4 58L0 68Z');
      line('#63301F',1,'M0 20L4 33L15 36L9 46L5 46L3 56L0 64M9 33L22 27Q22 40 11 43');
      line('#9D562F',.68,'M4 31L1 19M13 37L10 42M5 49L4 55');
      fill('#411A19','M0 29L6 39L0 55Z');
      line('#98502E',.68,'M0 33L4 39L0 50');
    });
    fill('#120811','M0 34L2.68 39L0 48L-3 39Z');
    rect('#985332',-.4,54,.8,4);
  });
}
function tallow(x,y,s) {
  at(x,y,s,s,()=>{
    glow(0,-4,28,46,'#9A3413',.43);
    glow(0,-2,14,16,'#FA7821',.42);
    fill('#190B0E','M-6 -1L-3 0L1 -2L5 0L6 54L-7 53Z');
    fill(gradient(-4,0,3,0,'#3B1A17','#7B311B','#622418','#2C1111'),'M-4 1L0 -1L4 1L4 40L1 35L-5 40Z');
    fill('#9F5326','M-5 0Q0 3 4 0L3 13L1 4L0 7L-2 5L-3 19Z');
    line('#491314',1.4,'M0 1L-1 -6');
    line('#DC812C',.83,'M-5 1L-2 3L4 1M-4 3L-3 12');
    fill('#B85118','M-1 -2Q-5 -4 1 -13Q0 -10 2 -8Q4 -2 -1 -2Z');
    fill('#FFBF53','M-1 -3L0 -9L1.5 -4L1 -2Z');
    glow(-1,-4,4,8,'#FFD061',.36);
  });
}
function altarLight(){
  // Foreground reflected fire and the two interrupted circles on dark wood.
  glow(255,244,68,21,'#E26A18',.35);
  for(const d of [-1,1])at(256,246,d,1,()=>{
    glow(160,14,77,10,'#CB5318',.31);
    glow(221,-23,50,17,'#D56117',.31);
    for(let i=0;i<160;i++){
      const x=rnd()*220,y=x<32?rnd()*39-21:9+rnd()*12;
      rect(i%3?'#2B0F1669':'#F699364F',x,y,.8+7*rnd(),.4+rnd()*.45);
    }
    line('#B35525',.65,'M30 16L65 19 80 18 M201 14L228 12M4 -2L16 -1M4 -5L8 -5');
    fill('#080507','M21 32L123 24L167 26L222 12L252 10L261 41H13Z');
    line('#4C2119',1,'M47 31L123 25L167 27L234 11M198 28L239 14L258 15');
    for(const [x,y,k] of [[191,23,1],[204,20,.8],[214,19,1],[222,18,.7],[234,15,1]]){
      ring('#060407',4,x,y,7*k,3*k);
      ring('#6F3822',.88,x,y,7*k,3*k,3.01,5.94);
      rect('#AE6933',x-3,y-3,2,.54);
    }
  });
}
function backdrop(){
  const k=[settings.space,settings.wood,settings.ornament,settings.pitch,state.yaw].join('/');
  if(k===sceneryKey)return;
  const prev=g;g=wood;
  g.setTransform(3,0,0,3,0,0);g.lineJoin='round';seed=714;
  chapel();
  roots(1);roots(-1);thurible();
  tallow(37,166,.94);tallow(25,184,.72);
  tallow(478,153,.77);tallow(487,192,.55);
  grainWood();altarLight();
  scratchCircle(right);scratchCircle(left);
  rect(gradient(0,202,512,202,'#030204A0','#05040708','#09050900','#03020409','#03020482'),0,0,512,288);
  g=prev;sceneryKey=k;
}
