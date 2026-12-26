import {drawing,ink,bg,faint,dark,mid,line,quiet,soft,paper,white,none} from './drawing.mjs';
// Fixed comparison plates from T-034 B05. Time, hearts, upper cup, blade,
// bell, enemy, two pools, warning, effective shield and next bell estimate.
export const moments=[
 ['整备',60,60,0,0,0,0,0,0,null,0,6],
 ['4.8',50.4,50.4,4,2.8,2.8,8,0,1.6,.7,0,1.2],
 ['4.8',50.4,50.4,.6,2.5,2.5,8,4,1.6,.7,7,3.2],
 ['5.5',35,49,4,3.5,3.5,0,0,11,null,0,.5],
 ['5.5',42,49,2,2.5,2.5,0,4,11,null,0,2.5],
 ['10.0',26,40,4,4,4,8,8,12,1,0,0],
 ['10.0',26,38,4,4,0,5,12,15,null,0,4],
 ['11.0',24,31,4,.8,1,7,16.2,15,null,0,3],
];
// No logic from the game is invoked. The first three legacy views summarize
// three independent prototype screenshots, whose battles are different.
export function board(i,compare=true,legacy=false,history=-1){
  const [time,hp,ehp,u,b,t,h,own,foe,wait,shield,eta]=moments[legacy?0:i];
  const prep=i===0, review=legacy&&i===2, report=history>=0;
  const d=drawing((legacy?'现有试玩':'试排')+' · '+(report?'片段回看 '+time:review?'回看':prep?'整备':time+' 秒'),1600,900);
  const {rect:R,oval:E,circle:C,path:P,ln:L,label:T,left:A,right:Z,g:G,pill:B,grid:Q,lines:W,dash,gem:D,focus:F}=d;
  const cut=!legacy&&i===6,hit=!legacy&&(i===3||i===4),hold=i===2&&!legacy;
  const player={x:470,y:365,s:74},opp={x:1156,y:425,s:62};
  function glyph(type,x,y,size,c,stroke=2){
    const forms={
      guard:'M-17 -14L0 -20 17 -14V0Q16 13 0 21Q-16 13 -17 0ZM0 -14V14M-10 -4H10',
      blade:'M-12 6L10 -17 19 -19 16 -9 -6 12ZM-14 3L-3 14M-10 10L-19 19',
      bell:'M-17 12Q-11 5 -11 -4Q-11 -16 0 -16Q11 -16 11 -4Q11 5 17 12ZM-4 17Q0 22 4 17M0 -20V-17M-1 12L-3 5 2 0',
      hammer:'M-18 -16H18V-4H-18ZM-12 -15V-5M12 -15V-5M-3 -4L-4 20H4L3 -4',
      relic:'M0 -17L10 0 0 18 -10 0ZM-16 0L0 8 16 0 0 -8Z',
      drop:'M0 -19C-3 -10 -13 -2 -13 5A13 13 0 0 0 13 5C13 -2 3 -10 0 -19Z',
      chain:'M-12 -5H-15A8 8 0 0 0 -15 11H-4M11 -5H16A8 8 0 0 1 16 11H4M-8 3H8'
    };
    P(forms[type],none,c,stroke,`transform="translate(${x} ${y}) scale(${size/40})"`);
  }
  function heart(enemy){
    const x=enemy?1156:470,y=enemy?215:132,s=enemy?.83:1;
    G(enemy?'敌心':'己心',()=>{
      C(0,0,110,none,mid,1);C(0,0,100,none,dark,1.5);
      for(let a=0;a<360;a+=15){
        const r=a*Math.PI/180;
        L(Math.cos(r)*106,Math.sin(r)*106,Math.cos(r)*115,Math.sin(r)*115,line,1.2)
      }
      P('M-36 -16Q-53 -71 -26 -84Q18 -107 40 -72L45 -41 18 -31Q20 -69 4 -68Q-21 -68 -7 -32Z',mid,soft,3);
      P('M-20 -78L-25 -104M0 -86L0 -112M20 -80L29 -104',none,quiet,11);
      P('M-70 -36L-68 -78L-50 -80L-41 -50M33 -20L65 -59L74 -47L54 -1',mid,soft,3);
      P('M-29 -35C-55 -61 -86 -38 -78 -5C-72 33 -31 66 -2 94Q13 104 38 67Q76 19 67 -9Q63 -51 22 -47L4 -33Z',quiet,paper,3);
      P('M0 92Q-8 42 27 12Q68 -26 29 -41Q66 -37 67 1Q64 44 14 92Z',mid,line,2);
      P('M-77 -6C-69 -21 -44 -11 -24 -9Q-2 -7 17 -30C-10 -52 -69 -59 -77 -6Z',mid,soft,2);
      P('M-7 -10Q-29 10 -18 61M-20 14L-43 20 -52 10M-20 36L-5 22 2 7M30 20L40 44',none,dark,4);
      P('M-5 -21Q13 -63 69 -69L75 -52Q33 -48 19 -17L3 -7Z',line,paper,2.5);
      P('M-67 0Q-58 33 -24 54M44 -26Q59 -15 51 1',none,soft,2);
    },`transform="translate(${x} ${y}) scale(${s})" opacity="${enemy?.78:1}"`);
    const X=enemy?1282:legacy?596:149,Y=enemy?173:legacy?84:111;
    let value=enemy?ehp:hp,cap=60,speed='2.0';
    if(legacy){
      value=enemy?[54,49.6,0][i]:[60,69.1,18.3][i];
      cap=enemy?[54,66,60][i]:[60,84,60][i];
      speed=enemy?(i===0?'2.4':'2.0'):(i===1?'1.6':'2.0')
    }
    G(enemy?'敌心读数':'己心读数',()=>{
      A(X,Y,enemy?'敌方心血':'我方心血',18,soft);
      A(X,Y+37,value+' / '+cap+' L',legacy?22:26,white,700);
      R(X,Y+61,legacy?140:178,5,mid);R(X,Y+61,(legacy?140:178)*value/cap,5,paper);
      A(X,Y+90,legacy&&review?'终局封瓶':speed+' L/s',19,soft);
      if(!enemy&&shield) {glyph('guard',X+12,Y+133,24,white,3);A(X+35,Y+134,'护盾 7',21,white,700)}
    });
  }
  function bottle({x,y,s},enemy,pool){
    const w=5*s,left=x-w/2,bottom=y+w,lip=y-s*.99,ratio=s/74;
    G(enemy?'敌瓶后壁':'己瓶后壁',()=>{
      const shape=`M${x-146*ratio} ${lip}v${31*ratio}Q${left-26} ${y-31} ${left-26} ${y+19}V${bottom+5}q0 33 37 33H${x+w/2-11}q37 0 37 -33V${y+19}Q${x+w/2+26} ${y-31} ${x+146*ratio} ${lip+31*ratio}V${lip}Z`;
      P(shape,faint,enemy?mid:quiet,3);
      E(x,lip,159*ratio,23*ratio,bg,quiet,4);E(x,lip,145*ratio,15*ratio,ink,line,2);
      R(left,y,w,w,ink,mid,5);
      if(prep)Q(left,y,w,w,5,5,enemy?mid:line,none);
      else{
        for(let n=1;n<5;n++){
          L(left,y+n*s,left+w,y+n*s,dark,1.5);
          for(let m=1;m<5;m++){let X=left+m*s,Y=y+n*s;L(X,Y-5,X,Y+5,mid);L(X-5,Y,X+5,Y,mid)}
        }
      }
      for(let j=0;j<=5;j++){
        const X=enemy?left+w+39:left-39,Y=bottom-j*s;
        L(X-6,Y,X+6,Y,quiet,2);
        T(X+(enemy?26:-26),Y,j*10,16,quiet);
      }
      const top=bottom-s*pool/10;
      if(pool>0){
        R(left+1,top,w-2,bottom-top,mid,none,0,0,'opacity=".67"');L(left+2,top,left+w-2,top,soft,2)
      }
      P(`M${left-16} ${y+25}V${bottom-6}q0 30 23 30H${left+w-21}M${left+w+15} ${y+23}V${bottom-38}`,none,mid,3);
      R(x-99,bottom+6,198,28,faint);
      T(x,bottom+20,'底池  '+pool+' / 50 L',18,cut&&enemy?white:soft,600);
    })
    return {lip,ratio}
  }
  const flow=(p,shade=paper,width=4,ghost=prep)=>P(p,none,shade,width,ghost?'stroke-dasharray="7 9"':'');
  function lip({x,y,s},enemy){
    const r=s/74,Y=y-s*.99;
    G(enemy?'敌瓶前唇':'己瓶前唇',()=>{
      if(!review)flow(`M${x} ${enemy?293:227}V${y+s*(legacy?.4:1.24)}`,enemy?soft:white,enemy?6:8);
      P(`M${x-159*r} ${Y}a${159*r} ${22*r} 0 0 0 ${318*r} 0v8a${159*r} ${22*r} 0 0 1 -${318*r} 0Z`,line,soft,2)
    })
  }
  function cup(board,col,row,type,val,max=4,w=1,hgt=1,lit=false){
    const s=board.s,x=board.x+(col-2.5)*s+5,y=board.y+row*s+5,wid=w*s-10,ht=hgt*s-10;
    const ready=val>=max&&!prep;
    G('器物-'+board.x+'-'+col+'-'+row,()=>{
      const active=lit||ready;
      R(x,y,wid,ht,dark,active?white:quiet,7,active?2.5:1.3);
      if(val>0){const h=(ht-9)*val/max;R(x+4,y+ht-4-h,wid-8,h,active?paper:quiet,none,3);L(x+4,y+ht-h-5,x+wid-4,y+ht-h-5,white,2)}
      if(w>1||hgt>1)L(x+(w>1?s-5:2),y+(hgt>1?s-5:1),x+(w>1?s-5:wid-2),y+(hgt>1?s-5:ht-1),mid,1);
      const X=x+wid/2,Y=y+ht/2;
      if(val&&val<max)C(X,Y,Math.min(21,wid*.38),faint,none);
      glyph(type,X,Y,Math.min(34,wid*.62),ready?ink:paper,3);
      if(ready&&board===player&&!report)F(x-4,y-4,wid+8,ht+8,white,10,3);
      else if(ready&&board===opp&&!legacy)P(`M${X} ${y-5}l-10 -14h20Z`,white,ink,1);
      else if(lit)E(X,Y,wid*.65,ht*.64,none,soft,1.8,dash)
    })
  }
  function lineup(){
    G('上下游',()=>{
      if(prep||u===4){
        flow('M440 471H405Q396 471 396 484V596M500 471H535Q544 471 544 484V596',paper,4);
        if(prep||b===4)flow('M364 614H322V730M427 614H470V730',quiet,2.6);
        if(prep||t===4)flow('M514 616H470V730M576 616H618V730',quiet,2.6)
      }else{
        P('M445 472h-12m-6 -6 -4 12m-3 -12 -4 12M495 472h12m6 -6 4 12m3 -12 4 12',none,paper,2.5);
      }
      if(prep||h===8)flow('M1131 517H1094V732M1181 517H1218V732',quiet,3);
      cup(player,2,1,'guard',u);cup(player,1,3,'blade',b);cup(player,3,3,'bell',t,4,1,1,cut);
      cup(opp,2,1,'hammer',h,8,1,2,cut);
      if(prep){
        F(431,435,78,78,white,14,3);
        P('M498 498l9 31 5 -10 12 -2Z',paper,ink,1);
        L(278,478,416,478,quiet,1.5,dash);
        B(327,531,67,24,'1 L/s',false,15);B(546,531,67,24,'1 L/s',false,15);
      }
    });
    if(prep){
      G('整备说明',()=>{
        R(26,365,172,211,faint,mid,4);
        A(49,397,'凝血护盾杯',22,white,700);
        A(49,439,'需水   4 L',19);A(49,475,'护盾   7 点',19);
        A(49,513,'持续   3 秒',18,soft);L(49,536,192,536,mid);A(49,555,'满后向两侧分流',17,soft);
        A(1412,443,'敌方重击',20,soft,700);A(1412,478,'蓄满后预警',17,quiet);
        A(1412,511,'攻心 14',19,soft)
      })
    }else{
      G('敌方意图与本地结果',()=>{
        const x=1412;
        if(wait!==null){
          P('M1191 521H1273L1309 488H1362',none,soft,1.5);D(1190,521,5);
          A(x,447,'▲   攻心 14',23,white,700);A(x,504,wait.toFixed(1)+' s',44,white,700);
          R(x,547,146,7,mid);R(x,547,146*wait/1.5,7,paper);
          A(x,582,'距重击',18,soft)
        }else if(hit){
          A(x,457,'重击已落下',20,paper,600);A(x,503,'重新蓄水',18,soft)
        }else{
          A(x,437,cut?'预警解除':'重新蓄水',22,paper,700);
          A(x,483,cut?'8 → 5 L':'7 / 8 L',26,white,700);
          A(x,527,cut?'震洒保护 3 s':'震洒保护 2 s',18,soft);
          if(cut){L(1198,519,1294,519,quiet,1.5);Z(1291,502,'−3 L',18,white,700);T(1254,620,'+3 L',21,white,700)}
        }
        if(hold||i===4){
          A(58,458,'重新蓄水',19,soft);A(58,498,u+' / 4 L',23,paper,700);
          A(58,570,'两路停流',22,white,700);A(58,608,'各 2.5 / 4 L',19,soft);L(166,570,215,570,line)
        }
        if(hit){A(149,254,i===4?'挡 7  ·  受击 7':'受击 14',22,white,700)}
      })
    }
    if(hit)G('上轨攻心',()=>{
      P('M1123 487Q945 62 581 112',none,quiet,4);
      P('M595 99L568 114 601 120Z',paper,none);
    });
    if(cut)G('下轨震洒',()=>{
      P('M577 611Q666 583 709 610T823 600T944 581T1052 567L1116 555',none,white,4);
      P('M1099 548L1124 553 1103 568Z',white,none);
      P('M1184 557q31 15 32 56',none,soft,3);
    })
  }
  function old(){
    G('原版布阵',()=>{
      if(review){
        cup(player,1,2,'hammer',0,8,2);cup(player,0,4,'blade',0);cup(player,4,4,'guard',0);
        F(354,506,157,81,white);
        return;
      }
      const y=prep?401:402;
      flow(`M470 ${y}H396V553M470 ${y}H544V553M360 550H322V700M580 550H618V700`);
      flow('M1156 461H1094V584M1156 461H1218V584M1067 582H1032V699M1245 582H1280V699',quiet,3);
      cup(player,2,0,prep?'guard':'bell',prep?0:4);cup(player,1,2,'hammer',prep?0:3,8,2);
      cup(player,3,2,prep?'guard':'blade',prep?0:2);cup(player,0,4,'guard',0);cup(player,4,4,'relic',0);
      cup(opp,2,0,'blade',prep?0:4);cup(opp,1,2,'hammer',prep?0:2,8,prep?1:2);cup(opp,3,2,'bell',prep?0:1);
      cup(opp,0,4,'relic',0);cup(opp,4,4,'relic',0);R(355,508,230,80,none,paper,6,2);
    });
    if(review){
      G('复盘结算',()=>{
        R(781,92,748,759,faint,quiet,3);A(823,137,'第 1 层     /     10.83 秒',17,soft);
        A(821,186,'胜利',37,white,700);A(938,192,'敌方自流耗尽',20);
        ['入场 60','自流 21.7','受击 20','漫顶 0','回心 0','余血 18.3'].forEach((txt,j)=>A(821+j*116,264,txt,18,soft));
        A(824,336,'心血变化',18);
        P('M972 319L1080 331V350L1308 367 1464 378M972 334L1232 348V359L1342 378V399L1464 405',none,soft,2);
        A(824,451,'瓶阵贡献',22,white,700);
        ['重击骨锤 × 2','分流血刃杯 × 0','凝血护盾杯 × 0'].forEach((x,j)=>{
          R(819,484+j*64,650,57,j?dark:mid,j?mid:paper);
          A(861,512+j*64,x,20);Z(1432,512+j*64,j?'未释放':'实伤 28',18)
        });A(824,712,'回充 +33 L　　51.3 L 心血　　获得 12 凝血',19);B(1222,747,248,66,'挑选战利品',true,23)
      });return
    }
    G('中部情报',()=>{
      C(822,185,68,dark,mid);D(822,185,32,quiet);
      if(prep){
        T(830,270,'敌方情报',20,soft);R(694,321,281,272,faint,quiet);
        A(714,360,'护盾杯 · 2 件合炉',23,white,700);A(714,400,'12 L   ·   左右双劈',18);
        A(714,437,'创击 14　 护盾 7',18,soft);W(715,469,237,6,19,quiet,3);
        A(50,164,'试摆水路',20,soft);W(50,192,171,4,22);
      }else{
        T(820,306,'敌方蓄势',20);T(820,345,'攻心 17　·　强灌 10 L',22,white);
        T(820,381,'1.3 s',33,white,700);L(722,405,923,405,paper,4)
      }
    })
  }
  function footer(){
    G('操作栏',()=>{
      R(0,794,1600,106,faint);L(0,794,1600,794,line,1.5);
      if(prep){
        A(154,837,'暂存仓',21);A(157,868,'0 / 4',18,quiet);for(let j=0;j<4;j++)R(292+j*81,814,66,66,dark,line,5);
        A(671,836,'拖动器物　 ·　 R 旋转',20,soft);A(671,870,'Z 撤回',17,quiet);
        B(1111,819,235,61,'开闸迎战',true,23);return
      }
      if(legacy){
        T(274,840,'己方底水　0.0 / 50 L',22);T(1316,840,'敌方底水　0.0 / 50 L',22);
        T(824,836,'敌方蓄势　·　留意倒计时',24,white,600);T(824,874,'左键释放金框容器　·　按住右键查阅',17,soft);return
      }
      if(compare&&wait!==null){
        const delta=Math.round((eta-wait)*10)/10;
        const x=162;glyph('hammer',x,849,39,paper,2.8);A(x+35,827,'重击将至',18,soft);
        A(x+35,863,wait.toFixed(1)+' s',29,white,700);
        glyph('bell',395,849,39,paper,2.8);A(430,827,eta?'碎铃预计':'碎铃',18,soft);
        A(430,863,eta?eta.toFixed(1)+' s':'已满',29,white,700);
        L(554,819,554,877,mid);
        A(585,827,'照当前流量',17,soft);A(585,863,delta>0?'晚 '+delta.toFixed(1)+' s':'可先出手',26,white,700)
      }else if(compare){
        glyph(hit?'guard':'bell',176,847,40,soft,2.5);
        A(216,831,hit?'本次重击':'碎铃已震断重击',19,soft);
        A(216,863,hit?(i===3?'受击 14':'抵挡 7　·　受击 7'):(cut?'敌锤 −3 L　→　敌池 +3 L':'旧预警已解除'),24,white,700);
        if(hit){L(522,821,522,879,mid);A(551,831,'碎铃预计',17,soft);A(551,863,eta.toFixed(1)+' s',26,white,700)}
      }else {
        A(156,846,wait!==null?'敌方蓄势　·　留意倒计时':hit?'重击已落下':'旧预警已解除',23,soft)
      }
      Z(1428,834,'左键释放满杯',19,paper);Z(1428,866,'按住右键查阅',17,quiet)
    });
  }
  function playback(){
    G('事件回看',()=>{
      R(771,72,770,753,faint,mid,6);
      A(819,126,'片段回看',33,white,700);Z(1483,127,'硬接分支　·　0 至 11 秒',20,soft);
      L(817,164,1495,164,mid);A(819,207,'选一条事件，在原位找回来源和受体',20,soft);
      const events=[
        ['5.5 s','敌锤命中','我方心血 −14 L','49 → 35 L'],
        ['10.0 s','碎铃震断','敌锤 −3 L  ·  敌池 +3 L','敌心 −2 L'],
        ['10.2 s','血刃接续','敌方心血 −5 L','11 s 时剩 31 L']
      ];
      events.forEach(([at,event,change,extra],j)=>{
        const y=256+112*j,on=history===j;
        R(811,y,687,94,on?mid:dark,on?white:mid,4,on?2:1);
        A(832,y+47,at,21,on?white:soft,600);A(964,y+32,event,23,white,700);
        A(964,y+67,change,19,paper);Z(1477,y+48,extra,18,soft);
      });
      const [target,what,desc]=[
        ['我方心脏','未开盾，承受 14 点重击','分流继续，两杯预计 6 秒满。'],
        ['敌方重锤和底池','锤内 8 → 5 L　·　池内 12 → 15 L','旧预警撤销。碎铃腾空，己方底池也接回 4 L。'],
        ['敌方心脏','先用碎铃，再用血刃，共造成 7 点创击','11 秒回看，敌心还剩 31 L，原有重击没有落下。']
      ][history];
      A(821,631,'作用对象　/　'+target,18,soft);A(821,678,what,26,white,700);
      A(821,730,desc,19,paper);L(820,764,1490,764,mid);A(820,790,'只展示已发生的事件，不推断此局胜负。',16,quiet);
      if(!history){C(470,132,121,none,white,3);A(148,250,'受击 14',22,white,700)}
      else{const X=history===1?544:396;C(X,624,48,none,white,3);D(X,560,7);T(X,539,history===1?'碎铃':'血刃',19,white,700)}
    })
  }
  G('环境',()=>{
    R(0,0,1600,900,ink);
    for(const x of [470,1156]){C(x,440,322,none,faint,1);C(x,440,330,none,faint,1)}
    L(0,778,1600,778,dark);L(0,786,1600,786,faint);
    A(40,36,legacy?i===1?'第 8 层':'第 1 层':'双瓶对抗',17,quiet);
    A(40,70,prep?'战前整备':report?'历史快照':review?'战后复盘':legacy?'关底试炼':'战斗中',25,paper,700);
    if(!prep&&!review&&!report)T(820,62,(legacy?'8.2':time)+' s',25,paper,600);
    if(report)A(383,823,time+' s　/　己方状态',20,soft);
    Z(1551,40,'声音　　全屏',17,quiet)
  });
  heart(false);bottle(player,false,legacy?(review?9.2:0):own);lip(player,false);
  if(!review&&!report){heart(true);bottle(opp,true,legacy?0:foe);lip(opp,true)}
  if(report){
    cup(player,2,1,'guard',u);cup(player,1,3,'blade',b);cup(player,3,3,'bell',t);
    playback()
  }else if(legacy)old();else lineup();
  if(!review&&!report)footer();
  return d.base()
}
