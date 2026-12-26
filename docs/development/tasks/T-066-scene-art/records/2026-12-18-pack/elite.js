// 圣坛巨坝只露出俯到桌边的面甲、肩胸和扶桌的手。光源来自桌沿。
// 与落瓶共用爪节与袖口。臂、躯干、面甲、垂链各自有支点和惯性。
const Warden=(()=>{
  const duration=1.96,listen=.79;
  const ink='#08060B';
  let signalled=false;
  function edge(d,c,w=2.3){
    line(ink,w,d);fill(c,d)
  }
  function stud(x,y,r=1){
    at(x,y,r,r,()=>{
      oval('#0C070C',0,0,2.55,2.6);
      fill('#795037','M-2 0L-1 -2 1 -2 2 0 1 2 -1 2Z');
      line('#F1BD7B',.87,'M-1.6 .1L-.8 1.6 .9 1.6')
    })
  }
  function notch(x,y,r,f){
    at(x,y,r,r,()=>{
      edge('M-3 -1L0 -7 3 -1 2 3 0 5 -2 3Z','#A56D4B',1.8);
      fill('#2E121C','M-2 0L0 -5 2 0 0 4Z');
      fill(f?'#D43832':'#743038','M-1 1L0 -4 1 1 0 3Z');
      rect(f?'#FFCB90':'#E5945B',-.2,.36,.99,1.26);
      line('#FFCF90',.68,'M-2.5 1L0 5 2 3')
    })
  }
  function wear(mask,x,y,w,h,n,k){
    // Uneven fixed engraving, locked to the metal even when the arm moves.
    cut(mask,()=>{
      let s=k;
      const salt=()=>((s=(s*16807)%2147483647)/2147483647);
      g.beginPath();
      for(let i=0;i<n;i++){
        const u=x+w*salt(),v=y+h*salt(),r=.3+3.9*salt();
        g.moveTo(u,v);g.lineTo(u+r,v-r*.66);
        if(i===Math.floor(n*.6)){
          g.lineWidth=.75;g.strokeStyle='#02010A80';g.stroke();g.beginPath()
        }
      }
      g.lineWidth=.56;g.strokeStyle='#FAC68D42';g.stroke()
    })
  }
  function chain(x,y,X,Y,sag,k){
    const n=Math.ceil(Math.hypot(X-x,Y-y)/4.2);
    for(let i=0;i<=n;i++){
      const t=i/n,u=x+(X-x)*t,v=y+(Y-y)*t+4*t*(1-t)*sag;
      turn(u,v,Math.atan2(Y-y+4*sag*(1-2*t),X-x),()=>{
        if((i+k)%2){
          line(ink,3.8,'M-3 0H3');line('#65423A',1.8,'M-3 0H3');line('#D59658',.7,'M-.7 .65H2.5')
        }else{
          const shape='M-2 -1.55H2L3 0 2 1.55H-2L-3 0Z';
          line(ink,2.9,shape);line('#80533E',1.34,shape);
          line('#F6BE80',.72,'M-3 0L-2 1.55H-.6M1 1.55H2')
        }
      })
    }
  }
  function mantle(side,breath,lift){
    const near=side===1;
    at(0,0,side*(near?1.13:1),1,()=>{
      turn(78,74+(near?lift*8:0)+1.7*breath,.025*breath+(near?.065:-.073),()=>{
        // Tall iron lames with carved pointed recesses.
        for(let i=3;i>=0;i--)turn(i*6,i*14,.112*i,()=>{
          const arc='M-47 -18Q-25 -31 18 -30Q48 -27 74 -4L70 18 84 30 58 24 12 18 -37 23 -50 8Z';
          edge(arc,gradient(0,-19,0,26,'#080810','#211922','#493037','#150D15'),4);
          fill('#08070E','M7 10L42 8 79 26 36 17 5 16 -34 20Z');
          line('#754239',1.24,'M-38 20L3 15 54 19 77 27');
          line('#B8865D',.7,'M-38 21L-19 19M42 19L60 22 71 25')
        });
        const crest='M-48 10L-37 -47 -18 -42 -3 -72 8 -47 29 -61 33 -33 60 -42 57 -20 76 -20 69 -3 84 16 68 12 38 -2 5 -3 -27 14 -28 26Z';
        edge(crest,gradient(-11,-48,11,13,'#23171F','#30222B','#17141F','#3C2A30'),4);
        wear(crest,-50,-68,125,84,195,near?789:925);
        line('#88614F',1,'M-35 -46L-18 -42 -3 -71 5 -53 M10 -48L29 -60 30 -48M34 -33L59 -41 57 -22');
        for(const [x,y,a,k] of [[-8,-57,.08,1],[18,-49,.31,.9],[42,-32,.61,.83],[57,-14,.82,.66]])
          turn(x,y,a,()=>at(0,0,k,k,()=>{
            edge('M-9 31L-8 8 0 -14 7 9 9 32Z','#554046');
            fill('#0B090F','M-5 30L-5 9 0 -6 4 9 5 31Z');
            line('#A97552',1,'M-6 11L0 -9 3 3M8 30L7 10 4 2');
            fill('#6F3932','M-.4 1L.8 11 2 31 -2 31Z')
          }));
        const cap='M-51 5L-35 -18 -19 -21 12 -29 40 -19 62 -9 78 10 60 9 40 6 18 5 -10 10 -37 26 -44 28Z';
        edge(cap,gradient(-40,-27,34,16,'#11101B','#52353A','#30242E','#161421'),3.8);
        line('#805743',2.7,'M-44 22L-14 5 17 -1 49 2 75 9');
        line('#D79C69',1,'M-43 24L-22 11 -13 8M5 3L19 1 28 2M49 4L67 7');
        line('#2A161C',2,'M-34 -9L4 -20 29 -17 52 -7');
        wear(cap,-46,-30,113,61,185,963);
        for(let i=0;i<5;i++)stud(-31+i*18,-9+.01*(i*18-42)**2,.77);
        turn(-38,4,.2,()=>notch(0,0,1.7,false));
        faded(.84,()=>glow(44,49,77,76,'#050407',1))
      })
    })
  }
  function plateMail(breath,lean){
    edge('M-128 185L-99 57 -56 14 -42 -43 69 -51 113 58 148 189Z',
      gradient(0,-8,0,167,'#1B101B','#493039','#2E151F','#140A12'),4);
    for(const dir of [-1,1])at(0,0,dir,1,()=>{
      for(let j=0;j<4;j++)turn(8+j*14,0,-.04-j*.076,()=>{
        fill(j%2?'#1B0E19':'#310F1E','M0 -11L14 -16 5 123 14 212 -7 194 0 136 -4 42Z');
        line('#7B2A3199',.9,'M.3 125L-3 84 -2 50')
      });
      for(let i=2;i>=0;i--)turn(0,87+i*27,-i*.026,()=>{
        edge('M-4 0L56 -45 103 -34 95 2 63 15 14 56 -5 47Z',
          gradient(29,-21,68,47,'#150E17','#38303A','#19131D','#120E17'));
        line('#734335',1.8,'M7 47L38 17 87 0');
        line('#BA7F52',.77,'M10 47L33 25M64 11L80 6');
        line('#100911',3,'M25 22L64 0 42 7')
      })
    });
    mantle(-1,breath,lean);mantle(1,breath,lean);
    for(const dir of [-1,1])at(0,0,dir,1,()=>{
      chain(13,110,65,68,10+.7*breath,0);
      chain(12,128,90,79,13+2*breath,1)
    });
    turn(0,110,-.063+.037*breath,()=>{
      edge('M-23 -17L-11 -13 0 -23 12 -13 23 -17 19 6 0 31 -20 6Z','#523035',6);
      line('#AF754D',1.9,'M-20 -13L-10 -9 0 -18 11 -10 21 -14 16 6 0 26 -17 5Z');
      fill('#100A12','M-15 -7L-5 -4 0 -12 11 -5 12 4 0 20 -13 4Z');
      for(let j=-1;j<2;j++)notch(j*8,4-Math.abs(j)*4,j===0?2.6:.8,j===0);
      line('#E2A666',1,'M-16 9L0 28 11 15M-22 -15L-14 -12');
      glow(0,5,22,20,'#DD221A',.18)
    })
  }
  function helm(t,eye,nod){
    const hood='M-65 39L-59 -14 -50 -69 -33 -118 10 -136 43 -103 57 -24 63 22 44 54 13 75 -19 76 -52 60Z';
    edge(hood,gradient(-58,0,64,0,'#07060B','#401827','#1C101B','#44172B','#110914'),5);
    for(const f of [-1,1])at(0,0,f,1,()=>{
      fill('#0A070E','M35 -76L55 -7 43 -20 57 14 52 2 55 34 38 66 21 70 44 22Z');
      line('#97393B',1,'M39 -82L51 -22 40 -45 48 -8M57 22L49 42');
      line('#62212F',2,'M44 -42L49 -19 38 -35 42 -12M5 73L21 67 41 46');
      chain(39,1,47,44,2.4+sin(t*5),1);
      turn(47,44,.12*sin(t*6-f*.3)-.24*nod,()=>{
        chain(0,0,0,16,0,0);notch(0,22,1.2,false)
      })
    });
    const face='M-39 -42L-23 -86 17 -97 42 -46 46 -9 36 26 15 63 -7 68 -34 33 -42 4Z';
    edge(face,gradient(-42,9,40,9,'#25161D','#513941','#120F19','#352631','#191621'),5);
    for(const dir of [-1,1])at(0,0,dir,1,()=>{
      const guard='M0 -77L23 -72 42 -39 42 -15 36 -3 17 -1 7 7 -1 -5Z';
      edge(guard,gradient(0,-29,38,-12,'#55353B','#221D26','#47333A','#211820'));
      wear(guard,-2,-63,44,66,140,dir===1?167:931);
      for(let i=0;i<3;i++){
        const u=i*12;
        turn(6+u,-29-i*3,.07-.08*i,()=>{
          line('#180E15',4,'M-1 -20L-2 -9 0 11 7 19');
          line('#8A604B',1,'M1 -26L0 -8 2 9 7 14');
          line('#BD8D63',.7,'M1 1L3 8')
        })
      }
      const visor='M3 2L21 -10 36 -13 34 -2 17 10 6 12Z';
      edge(visor,'#05040A',3.4);
      line('#986342',2.5,'M3 -2L23 -14 40 -16 45 -22');
      line('#F3C695',.8,'M5 -.2L15 -7M26 -12L34 -13 39 -14');
      faded(eye,()=>{
        glow(17,1,25,12,'#E91123',.56);
        fill('#8F0F22','M5 6L26 -5 32 -6 17 5 9 7Z');
        line('#FA4528',2.2,'M9 5L17 1 26 -3');
        line('#FFDF94',1.1,'M12 3L17 1 22 -1');
        fill('#FFF1BB','M14 .5L16 -2 17 2 15 5Z');
        line('#8F1C26',.9,'M28 -2L36 -6')
      });
      const jaw='M7 14L27 7 43 -7 40 14 31 38 15 62 0 72 0 34Z';
      edge(jaw,gradient(4,29,39,24,'#583C34','#935B42','#422D32','#2D2029','#6A4438'),3);
      fill('#2C1B24','M9 28L29 12 37 8 32 25 22 40 10 55Z');
      line('#E1B07E',1.35,'M8 16L25 10 38 0M41 5L39 17 34 25M4 68L16 57');
      wear(jaw,1,2,42,60,130,dir===1?105:222);
      for(let i=0;i<4;i++){
        turn(9+6*i,24-i*3,-.015+.102*i,()=>{
          const h=27-i*3;
          fill(ink,'M-2 1L0 -4 2.5 1 1 '+h+' 0 '+(h+3)+' -1.8 '+h+'Z');
          line('#AD7350',.8,'M3 1L2 '+(h-1)+' 0 '+(h+4));
          rect('#591424',-.6,5,1,h*.34)
        })
      }
      stud(36,9,.8);stud(30,31,.67);stud(17,50,.63);
      line('#916045',1,'M41 -15L45 -18 44 .5 38 20')
    });
    edge('M-6 -72L4 -72 8 -9 4 6 9 17 5 36 0 70 -6 36 -9 18 -4 6 -8 -9Z',
      gradient(-6,0,7,0,'#27151C','#CA8C5B','#64382A','#331F24'),3.2);
    fill('#442127','M0 -65L7 -8 2 5 8 18 0 42Z');
    line('#EEBB78',1,'M-1 -12L0 1 -4 16 -1 25M-5 33L0 66 2 54');
    notch(-.2,-16,2.6,true);
    stud(-.1,17,.92);
    glow(-1,-17,15,16,'#BA3123',.13)
  }
  function draw(t){
    // A single non-blocking cue at eye contact. Narrative can subscribe at the
    // frame later. This version does not wait for text or change the run clock.
    if(!signalled&&t>=listen){
      signalled=true;
      root.dispatchEvent(new CustomEvent('elite-gaze',{bubbles:true,detail:{node:bridge.run.node.id}}))
    }
    const inFrame=soft(t,0,.67),out=soft(t,1.39,duration),b=sin((t-.2)*4.16);
    const approach=inFrame*(1-out),lit=soft(t,.1,.63)*(1-soft(t,1.42,1.94));
    const nod=soft(t,.39,.96)*(1-soft(t,1.29,1.78));
    const reach=soft(t,.05,.71)*(1-soft(t,1.31,1.92));
    const iris=soft(t,.56,.78)*(1-soft(t,1.41,1.73));
    const x=392-46*approach+4*out,y=65-64*(1-approach)+1.35*b;
    const floor=left.foot-22.7;
    if(approach<=0)return;
    faded(soft(approach,0,.39),()=>{
      glow(x-40,90,188,179,'#923632',lit*.18);
      cut('M-300 -400H900V'+floor+'H-300Z',()=>{
        turn(x,y,-.084+.045*approach,()=>{
          const s=.73+.27*approach;
          at(0,0,s,s,()=>{
            fill(gradient(0,83,0,238,'#100A11','#170C17','#09060B'),
              'M-135 96L-88 41 19 30 124 54 184 115 219 369 -173 381Z');
            plateMail(b,reach);
            glow(-8,32,89,108,'#050409',.84);
            turn(-9-9*nod,3+nod*12+.75*b,-.137+.044*nod,()=>{
              at(0,0,.94+.08*nod,.89+.09*nod,()=>helm(t,iris,nod))
            })
          })
        });
        rect(gradient(0,137,0,floor,'#06040800','#09060A68','#060307F0'),-260,137,1100,120);
        rect(gradient(0,-5,0,85,'#07050AAA','#06030900'),-260,-160,1100,255);
        rect(gradient(115,0,513,0,'#06040800','#09040800','#12070C03','#0A0507DA'),-260,-170,1100,520);
        faded(1-lit*.91,()=>glow(x,79,345,290,'#050307',1))
      });
      // The closest arm passes in front of the table. Two knuckles arrive first.
      const px=536-132*reach,py=floor-54+38*reach-5*sin(PI*reach);
      glow(px+26,floor+6,72,6,'#050308',.91*soft(reach,.55,1));
      turn(px,py,.49*(1-reach)-.092*reach,()=>{
        at(0,0,-1.02,1.02,()=>{
          const bend=.3*(1-reach)+.016*sin(6*t);
          arrival.clasp(true,bend,true);arrival.clasp(true,bend,false)
        })
      });
      faded(lit,()=>glow(x+60,floor,95,7,'#BB5531',.16))
    })
  }
  return {duration,draw}
})();
