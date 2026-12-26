/* Three illustrated leaves. The book describes the same heart, vessels
   and route marks the player will use in the existing study. */
const Folio=(()=>{
  const pages=[
    ['心与瓶','左瓶属你，右瓶属敌。<strong>心血耗尽</strong>的一方落败。',
      '开闸后，心血流入器物。蓄满后，点亮起的炉施放。',
      '想让血流到下层，先让上面的杯子留满。'],
    ['合炉与水路','打开背包，在瓶里挪动器物。看准杯口和流向，再放下。',
      '相邻的杯子<strong>共边</strong>就会合炉。只碰到角，两座炉仍然分开。',
      '留满分流杯，左右各得一股血。转动斜嘴，可以改变流向。'],
    ['沿河而上','<strong>红色法阵</strong>标出你的位置。<br>向上滚动，选一条亮起的路。',
      '在<strong>调流工坊</strong>买货或锻造时，<br>单击选中看报价，双击确认。',
      '立下<strong>血契</strong>前先看心血代价。<br>战后，悬心会显示回充量。']
  ];
  const {V,H,rect,trace,path,cut,stamp,dice}=Chapel;
  function content(n){
    const [title,...paras]=pages[n];
    return '<h2>'+title+'</h2>'+paras.map(p=>'<p>'+p+'</p>').join('')+
      '<span class="page">'+(n+1)+' / '+pages.length+'</span>'
  }
  function spread(){
    rect(0,0,1600,900,'#090609d9');
    blot(800,557,990,681,.96);
    for(const f of [-1,1])at(800,0,()=>{
      path('M-8 135Q239 39 634 110L649 798Q322 755 0 817Z',V(110,778,'#631f26','#200e16','#492025'),'#110911',16);
      trace('M-8 143Q249 50 625 118L632 783Q339 741 0 804','#c58245',7);
      for(let i=0;i<9;i++){
        at(0,-i*4,()=>path('M0 165Q236 86 606 146L613 768Q280 720 0 793Z',i%2?'#a06c37':'#76502f','#301519',2))
      }
      const p=path('M0 141Q225 49 610 118L616 734Q276 679 0 764Z',
        H(0,617,'#48231f','#b7804c','#dec18a','#eed5a0','#e5c58c','#c4955d','#925430'),'#341c14',6);
      c.save();c.clip(p);
      for(let i=0;i<1100;i++){
        const x=dice(0,615),y=dice(60,783);
        if(i%17===0)light(x,y,dice(26,109),'#74331b',dice(.036,.2),dice(.23,1));
        else stroke([x,y,x+dice(-9,9),y+dice(-4,4)],i%2?'#5717113e':'#fff3b34a',1.3)
      }
      if(f===-1){
        light(315,413,337,'#2d1018',.7,1.07);
        oval(315,414,221,235,'#351820','#9f6234',8);
        oval(315,414,207,221,'#170f17','#dbaa6a',3);
        for(let i=0;i<8;i++){
          const a=i*PI*.25;
          stroke([315,414,315+207*cos(a),414+220*sin(a)],'#542c28',2.2);
          jewel(315+221*cos(a),414+234*sin(a),7,'#892320')
        }
      }
      c.restore();
      // Leave a clean opening for the page number, even at fractional zoom.
      c.save();
      if(f===1){
        c.beginPath();c.rect(0,0,650,800);c.rect(205,631,152,82);c.clip('evenodd')
      }
      for(let j=0;j<2;j++)at(-j*8,-j*4,()=>trace('M31 162Q228 87 574 147L582 694Q295 649 40 712','#6f341f',3-j));
      c.restore();
      if(f===1){
        jewel(205,680,4,'#8a3825');jewel(357,675,4,'#8a3825')
      }
      // Brass protects the exposed corners of the same oxblood boards.
      for(const [x,y,g] of [[634,110,1],[649,798,-1]])at(x,y,()=>{
        path('M-72 -9L-18 -3L2 -1L2 51L-6 41L-10 24L-24 25L-24 11L-49 4Z',
          H(-42,2,'#583025','#db9951','#4d2220','#b7763e'),'#241119',3);
        trace('M-51 -3L-5 3L-4 38','#f7c572',2);
        oval(-13,12,5,5,'#361820','#e4a250',2)
      },1,g);
      for(const y of [152,689])at(560,y,()=>{
        shape([-56,0,-22,-7,0,-29,14,-15,12,27,0,72,-6,22],'#61291f','#9b592b',2);
        jewel(0,8,11,'#901e20');jewel(-28,0,5,'#52221a');
        trace('M-86 -4Q-22 12 -37 31Q-52 52 -48 26 Q-38 43 -23 13Q-12 -16 3 80','#74311f',3)
      },1,y>350?-1:1)
    },f,1);
    for(let j=0;j<9;j++){
      const y=164+j*68;
      for(let s of [-1,1])oval(800+s*13,y,5,8,'#301319','#995724',3);
      trace('M787 '+y+'q14 17 26 -4','#381419',7);
      trace('M787 '+y+'q13 14 26 -4',H(787,813,'#87412b','#ffce83','#633422','#cf8145'),3.6)
    }
    rect(1174,80,43,84,'#772020');
    shape([1174,155,1217,155,1217,201,1195,181,1174,201],'#772020',null);
    stroke([1178,84,1178,185,1195,172,1213,185,1213,83],'#c18043',2);
    jewel(1195,144,9,'#e3a252');
    for(let f of [-1,1])at(1081,292,()=>{
      shape([12,-1,176,-1,121,1,12,2],'#743222',null);jewel(32,0,4,'#861620')
    },f,1);
    jewel(1081,292,7,'#7a1a1c');
    path('M691 825H909L937 848L911 876H691L663 848Z','#40141a','#99613c',5)
  }
  function illumination(ch,t){
    const bright=.55+.22*sin(4*t);
    at(485,414,()=>{
      light(0,0,211,'#ae2c21',.36);
      if(ch===0){
        chain(-99,-178,-56,-107);chain(99,-178,56,-107);
        vessel('heart',0,-90,156,.14,.17,.11*exp(-((((t%1)-.3)*10)**2)));
        stroke([0,-37,0,58],'#670f20',9);stroke([-2,-37,-1,58],'#ff372a',4);
        for(let i=0;i<3;i++)drop(0,-23+((t*1.23+i*.32)%1)*64,4);
        vessel('VSL-0001',0,80,175,.24*sin(t),.24);
        flash(0,47,88,'#e42218',bright*.55)
      }else if(ch===1){
        vessel('VSL-0001',0,-91,147,.23*sin(t),.25);
        for(let f of [-1,1]){
          stroke([f*48,-83,f*71,-72,f*71,43],'#99232b',6);
          drop(71*f,-47+((t*1.13)%1)*88,7)
        }
        vessel('VSL-0002',-63,75,150,-.15);
        vessel('VSL-0005',65,75,161,.1);
        stroke([-123,52,-123,143,139,143,139,52],'#ae7843',3);
        jewel(0,144,7,'#cf7835')
      }else{
        for(let f of [-1,1]){
          for(let i=0;i<12;i++)oval(f*(9+i*7),71-i*10,3,3,'#d69152');
          flash(f*95,-89,112,f<0?'#ce8736':'#da2439',bright*.4);
          c.drawImage(Marks.get(f<0?'shop':'blade'),f*95-74,-161,148,148)
        }
        light(0,121,119,'#dd1633',.44);
        c.drawImage(Marks.sigil,-114,75,228,92);
        c.drawImage(Marks.get('left'),-76,-10,152,152)
      }
    })
  }
  function paint(n,t,turn){
    Chapel.paint(t,'manual');stamp(cut('codex',spread,11));
    illumination(n,t);
    if(turn<1){
      const x=800+611*(1-ease(turn));
      fade(sin(PI*turn),()=>{
        path('M800 139Q859 59 '+x+' 103L'+x+' 724Q899 709 800 764Z',H(800,x+20,'#81442c','#dec18a','#a6653c'),'#38151b',2)
      })
    }
  }
  return {paint,content,count:pages.length}
})();
