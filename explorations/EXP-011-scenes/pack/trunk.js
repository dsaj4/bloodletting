/* One half-resolution engraving. No external textures, fonts or filters.
   All insets, seams, grain and brass fittings stay fixed under the live light. */
const Trunk=(()=>{
  const gum='#432027',burn='#231119',rust='#774333',bronze='#b0784a',glint='#dca66a';
  const pair=fn=>{for(const k of [-1,1])at(0,0,fn,k,1)};
  const slab=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  const cut=(w,h,k=16)=>[-w+k,-h,w-k,-h,w,-h+k,w,h-k,w-k,h,-w+k,h,-w,h-k,-w,-h+k];
  function rivet(x,y,r=6){
    oval(x,y+2,r+2,r+2,ink);oval(x,y,r,r,'#74432a','#3b2020',2);
    oval(x-1,y-2,r*.67,r*.57,bronze);slab(x-r*.5,y-r*.7,3,2,'#ffe49b')
  }
  function die(x,y,r){
    for(let i=0;i<8;i++)at(x,y,()=>shape([0,-r*1.42,r*.18,-r*.8,0,-r*.58,-r*.18,-r*.8],i%2?rust:glint,ink,2),1,1,i*PI/4);
    oval(x,y,r*.65,r*.65,burn,bronze,3);jewel(x,y,r*.36,'#cb2130')
  }
  function stitches(p,w=10){
    for(let i=0;i<p.length-2;i+=2){
      const [x,y,u,v]=p.slice(i,i+4),n=round(Math.hypot(u-x,v-y)/w);
      for(let j=0;j<n;j++){
        const a=j/n,b=(j+.62)/n,X=mix(x,u,a),Y=mix(y,v,a);
        stroke([X,Y,mix(x,u,b),mix(y,v,b)],'#140d14',5);
        stroke([X,Y-2,mix(x,u,b),mix(y,v,b)-2],j%4?'#a86a46':'#704032',2)
      }
    }
  }
  function boards(){
    slab(0,0,1600,900,'#110c14');
    for(let i=0;i<14;i++)at(124*i,0,()=>{
      slab(0,0,121,900,['#20141a','#190f16','#26191c'][i%3]);
      for(let j=0;j<97;j++){
        let n=i*342+j,x=noise(n)*120,y=noise(n*5.2)*840;
        stroke([x,y,x+noise(3*n)*9-4,y+89,x,y+97+noise(7*n)*168],j%5?'#09061174':'#7b493423',noise(n)*6)
      }
      stroke([6,0,6,889],'#4e2d24',3)
    },1,1,.03*(i-6));
    light(770,187,1200,'#06050c',.95,.83);
    light(770,183,1011,'#130810',.8);
    for(let j=0;j<5;j++){
      const y=625+67*j;
      slab(0,y,1600,64,j%2?'#27181b':'#1e1318');
      stroke([0,y+4,1600,y+2],'#7540329c',3);
      for(let i=0;i<432;i++){
        const n=432*j+i,x=1700*noise(n)-170,k=y+65*noise(n*3);
        stroke([x,k,x+86,k+noise(n*7)*7-4,x+109+136*noise(n),k],i%6?'#0c080e88':'#67372c47',2+noise(n*9)*3)
      }
    }
    light(828,971,989,'#04040a',.87,.36);
    blot(788,697,532,118);
    for(let x of [242,1321])blot(x,705,442,156);
    // Tooled strip of oxblood hide under the four brass levers.
    at(...tools,()=>{
      shape(cut(292,58,42),'#2e181a',ink,12);
      shape(cut(288,57,40),'#25131b',rust,3);
      for(let y of [-42,42])stitches([-229,y,229,y]);
      pair(()=>{die(258,0,13);stroke([231,-25,245,0,231,25],bronze,2)})
    },1,1,PI/2)
  }
  // The bottle sits inside a leather carrier. All three shells touch the
  // same saddle, leaving the winding straps visible behind a narrow glass.
  const cx=602,bag={x:1301,y:-22,scale:.79},glass=[1142,667],plaque=[1399,667];
  const tools=[93,368];
  const lever=i=>[tools[0],tools[1]+(i-1.5)*113];
  const clasp=[bag.x,bag.y+196*bag.scale];
  function harness(){
    at(cx,461,()=>{
      blot(7,28,590,719,.99);
      pair(()=>{
        const loop=[277,315,385,356,421,315,432,128,417,-195,387,-364,254,-393,131,-414,66,-454];
        stroke(loop,ink,41);stroke(loop,'#502929',24);stroke(loop,'#2d1619',14);stitches(loop,13);
        chain(438,-511,343,-321,16,'#6f4431');
        chain(278,-505,215,-359,18,'#54322b')
      });
      const shell=[-346,-372,-195,-377,-42,-395,63,-395,216,-378,346,-372,399,-341,415,-275,419,278,406,350,369,382,194,404,-35,408,-248,398,-380,375,-410,334,-419,200,-416,-268,-393,-343];
      shape(shell,burn,ink,19);
      shape(shell,'#411c21','#84432f',5);
      light(-237,-250,557,'#ab5631',.36);
      light(90,340,424,'#8d3b29',.24,.42);
      const patch=cut(353,342,48);
      shape(patch,'#190912',ink,14);shape(patch,null,rust,5);
      at(0,7,()=>shape(cut(344,328,49),'#230e18','#502421',3));
      for(let i=0;i<120;i++){
        let u=round(noise(i)*622)-311,v=noise(i*13)*530-304;
        stroke([u,v,u-16,v+35,u-11,v+65],i%2?'#72382421':'#11081180',2+noise(3*i)*9)
      }
      for(let r of [267,278,283,296])oval(0,0,r,r,null,'#95573655',2);
      for(let i=0;i<48;i++)at(0,0,()=>{
        stroke([-17,268,0,233,17,268],'#b3714144',3);
        stroke([0,284,0,295],rust,3);
        if(i%4===0)die(0,255,12)
      },1,1,i*PI/24);
      pair(()=>{
        // Quilted gusset, double row of lacing and cast brass over the corners.
        stitches([0,-384,305,-361,343,-359,389,-330,403,-276,406,278,393,344,365,369,197,392,0,395]);
        stitches([0,-363,297,-352,338,-349,379,-319,391,-249,389,301,369,351,189,377,0,382],14);
        for(let y of [-154,175]){
          at(0,y,()=>{
            shape([100,-27,349,-27,352,29,96,26],'#351719',ink,6);
            stitches([126,-15,317,-15]);stitches([126,14,317,14]);
            for(let i=0;i<7;i++)oval(179+i*24,0,4,4,ink,rust,2)
          })
        }
        at(376,-4,()=>{
          shape([-39,-329,-18,-357,17,-349,37,-315,29,247,19,345,-20,360,-37,326,-37,189],'#261217',ink,10);
          const edge=[-18,-344,2,-349,22,-333,26,-292,16,314,-4,350,-23,328,-26,-300,-18,-344];
          stroke(edge,'#79412f',7);stitches(edge,13);
          for(let i=0;i<11;i++){
            const y=-101+i*31;
            oval(-3,y,5,6,ink,'#713830',3)
          }
          for(const k of [1,-1])at(-4,k*246,()=>{
            shape([-37,-20,-35,-33,-16,-40,26,-38,37,-30,34,31,0,44,-35,26],'#4c271f',ink,7);
            shape(cut(34,29,8),null,bronze,6);shape(cut(24,19,3),'#28151a','#10080e',6);
            stroke([-26,-27,24,-27,32,-19,32,3],glint,3);
            stroke([0,-33,0,4],ink,10);stroke([0,-33,0,4],glint,5);
            rivet(0,49,5)
          },1,k,.038*k)
        });
        for(let k of [-1,1])at(0,0,()=>{
          shape([415,246,417,334,385,382,254,399,297,383,350,347,383,316],'#301c20',ink,9);
          stroke([411,260,410,332,381,376,271,395],bronze,5);
          stroke([401,287,397,328,370,361,313,384],rust,7);
          stroke([390,305,377,337,356,353,322,372],glint,2);
          die(386,355,14);
          rivet(403,318);rivet(338,375)
        },1,k);
        // Folded upper flaps and a long low hem.
        shape([4,-373,58,-397,217,-373,312,-355,284,-343,234,-334,106,-340,26,-327],gum,ink,5);
        stroke([40,-355,198,-359,284,-344,212,-341,99,-347],rust,4);
        stitches([43,-376,200,-368,287,-351],13);
        stroke([0,355,216,350,294,337,320,313],ink,13);
        stroke([0,355,216,350,294,337,320,313],rust,4);
        for(let u of [161,218,276])rivet(u,364-u*.023,5)
      });
      die(0,370,19)
    })
  }
  function handles(){
    const path=[-104,153,-104,99,-75,67,-46,58,50,58,74,67,105,98,105,155];
    for(let [w,col,dy] of [[42,ink,2],[28,'#66342b',0],[22,'#2f1920',3],[8,'#140c13',5]])
      at(0,dy,()=>stroke(path,col,w));
    stitches([-105,109,-105,95,-73,61,-48,51,50,51,74,62,105,95,105,110]);
    pair(()=>{
      oval(104,123,23,26,'#26171b',ink,11);
      oval(104,123,23,26,null,bronze,6);stroke([82,113,90,101,110,99],glint,3);
      shape([77,131,132,131,126,101,115,92,97,96,75,119],gum,ink,4);
      rivet(104,112)
    })
  }
  function satchel(){
    c.save();c.translate(1300,0);
    handles();
    pair(()=>{
      const strap=[150,172,209,175,257,205,276,272,257,474,269,680,208,735,136,702,114,660];
      stroke(strap,ink,41);stroke(strap,'#472320',27);stroke(strap,'#1e1015',16);
      stitches(strap);
      shape([189,280,235,291,267,337,257,455,260,608,224,660,178,600],burn,ink,8);
      stroke([227,314,249,353,243,566,230,613],'#633128',8);
      stitches([235,330,256,361,247,572,226,613]);
      for(let y of [377,561])at(240,y,()=>{
        shape([-21,-20,23,-18,28,-8,24,20,-21,21],'#543027',ink,6);
        shape(cut(19,18,4),null,bronze,4);
        rivet(7,0,5)
      },1,1,.16)
    });
    const body=[-221,232,-188,211,191,211,224,233,230,416,236,605,207,677,155,699,0,710,-170,700,-219,672,-236,604,-230,368];
    shape(body,'#421f1d',ink,17);shape(body,null,'#81412f',5);
    light(-110,347,267,'#a95330',.57,1.22);
    at(0,451,()=>{
      shape(cut(209,209,29),burn,'#160c12',13);
      shape(cut(212,215,25),null,'#a4613e',4);
      shape(cut(207,211,25),'#271019','#120a0f',5);
      pair(()=>{
        stitches([219,-184,222,139,210,193,189,216,155,224,0,233]);
        for(let v of [-1,1])at(0,0,()=>{
          shape([218,108,230,143,226,184,208,213,178,224,104,226,164,208,190,188,207,162],rust,ink,6);
          stroke([225,142,221,180,204,207,176,218,124,224],bronze,4);
          stroke([213,140,200,178,169,201,145,213],glint,2);rivet(208,192);rivet(195,204)
        },1,v)
      })
    });
    // Curved lid, raised leather roll and two keeper straps.
    const cap=[-219,247,-226,194,-216,143,-181,118,-110,115,0,121,122,114,180,119,217,143,225,191,219,246,146,237,76,245,0,264,-76,245,-146,237];
    shape(cap,'#522220',ink,13);shape(cap,null,'#9b4e31',4);
    light(-86,163,261,'#b7552c',.49,.46);
    pair(()=>{
      const lip=[0,237,58,220,112,212,174,213,202,221,208,179,199,149,176,134,105,132,0,138];
      stroke(lip,'#31111b',12);stroke(lip,'#ab5e39',3);stitches([0,248,104,221,173,220,211,230,214,180,204,149,176,127,0,132]);
      for(let i=0;i<6;i++)stroke([18+i*19,156,24+i*19,185,36+i*19,202],'#2e14188c',3);
      at(146,173,()=>{
        shape([-25,-57,25,-57,25,67,14,96,0,108,-19,95,-24,61],'#341318',ink,6);
        stitches([-16,-46,-16,65,0,93,16,65,16,-46]);
        for(let i=0;i<6;i++)oval(1,-44+i*18,4,5,ink,rust);
        shape(cut(31,19,6),null,ink,15);shape(cut(31,19,6),null,bronze,7);
        stroke([-27,-18,20,-18,30,-11],glint,3);stroke([0,-21,1,4],straw,5);
        rivet(0,75,5)
      },1,1,-.038);
      shape([24,186,61,173,110,153,91,181,107,178,77,200,57,202,51,215,24,227],burn,ink,8);
      stroke([26,186,61,173,110,153,82,184,99,179,76,198,51,201,47,211,24,224],bronze,4);
      stroke([43,190,66,184,98,161],glint,3);
      stroke([48,196,83,188],rust,3)
    });
    shape([0,129,14,157,46,183,39,215,0,251,-39,215,-46,183,-14,157],burn,ink,8);
    shape([0,136,10,159,43,184,35,214,0,245,-35,214,-43,184,-10,159],null,bronze,4);
    oval(0,196,29,31,'#150b11','#a46438',4);drop(0,200,13);
    for(let k of [-1,1])rivet(k*86,683);
    c.restore()
  }
  function pocket(x,y,d,dy,extra){
    at(x,y,()=>{
      shape(cut(94,94,18),extra?'#7f2229':'#63312c',ink,5);
      shape(cut(90,90,16),'#25131b',extra?'#ff7051':'#774332',3);
      shape(cut(82,82,17),'#0f0910','#30121c',7);
      for(let f=0;f<4;f++)at(0,0,()=>{
        stitches([-67,83,58,83,77,69],12);
        for(let k=-3;k<=3;k++){
          const u=k*20;shape([u-18,79,u-5,54,u+7,36,u+4,76],k%2?'#2d111b77':'#4b17232e',null)
        }
        rivet(-74,74,4)
      },1,1,f*PI/2);
      light(0,2,87,'#651a30',.46);
      fade(.29,()=>{oval(0,0,34,34,null,bronze,2);die(0,0,21)})
    },d/194,dy/194)
  }
  function lens(){
    at(...plaque,()=>{
      pair(()=>{
        chain(114,-170,109,-70,12,'#77452a');
        chain(76,-143,89,-58,12,'#48251c')
      });
      shape(cut(173,91,35),'#401c20',ink,11);
      shape(cut(174,89,35),null,rust,3);
      shape(cut(163,81,29),'#180d13',bronze,2.5);
      shape(cut(156,74,24),'#110a11','#4e2820',4);
      pair(()=>{
        rivet(166,0);rivet(129,75,4);
        stroke([133,-64,104,-64,146,-43,142,-60,113,-51],rust,2)
      })
    });
    at(...glass,()=>{
      pair(()=>{
        chain(52,-290,97,-136,14,'#72402c');
        chain(145,-254,135,-112,13,'#814f36');
        shape([176,19,197,-11,202,-60,182,-105,178,-81,173,-96,172,-134,139,-160,159,-104,142,-75,151,-9],gum,ink,6);
        stroke([195,-11,197,-58,182,-93,180,-62,161,-92,166,-126,150,-146],bronze,4)
      });
      for(const [r,col,w] of [[171,ink,13],[168,rust,5],[163,bronze,2],[149,'#865235',3],[142,ink,9],[137,glint,4],[131,rust,4]])
        oval(0,0,r,r,'#1c1016',col,w);
      for(let i=0;i<96;i++)at(0,0,()=>{
        stroke([0,162,0,i%4?155:148],i%4?'#875037':glint,i%4?2:3);
        if(i%12===0)rivet(0,141,6)
      },1,1,i*PI/48);
      oval(0,0,128,128,'#100f19','#44313a',6);
      light(-50,-27,172,'#756879',.46);
      for(let r of [121,91,71])oval(0,0,r,r,null,'#966e5844',2);
      for(let i=0;i<10;i++)at(0,0,()=>stroke([0,-119,71,97], '#c5997747',2),1,1,i*PI/5);
      shape([-106,-56,-70,-94,-40,-106,-117,-16],'#f3dec32a',null);
      shape([-119,-8,-30,-112,-23,-112,-117,3],'#f5e7da24',null);
      stroke([49,104,84,78,107,43],'#ffcd8555',3);
      pair(()=>{die(175,0,20);rivet(175,0,8)});
      die(0,-169,23);
    },.55)
  }
  function candle(x,y,k,t,lit){
    at(x,y,()=>{
      if(lit){
        const a=sin(9*t+x)+.5*sin(t*13);
        flash(1,-3,144+12*a,'#f86619',.35+.04*a);
        shape([-11,-9,-8,-23,3*a,-44+3*a,5,-26,12,-14,6,-1,-4,-1],'#f07e2d',null);
        shape([-6,-7,a*3,-29,7,-9,2,-2,-3,-3],'#ffe6a0',null);stroke([0,3,-2,-9],burn,3);
        return
      }
      const len=(719-y)/k;
      shape([-17,1,17,0,16,len,-19,len],'#673727',ink,6);
      shape([-15,2,6,2,2,len,-17,len],'#8c5032',null);
      for(let i=0;i<6;i++)stroke([-15+i*6,6,-13+i*6,11+noise(i+x)*61],i%2?'#ad7042':'#e69f5b',3+i%3);
      oval(0,0,19,5,'#ffe3a4',bronze,3);oval(0,len,31,9,dark,bronze,3)
    },k)
  }
  const wax=[[1563,384,.89],[1593,561,.61],[1041,433,.58],[1020,574,.42],[18,563,.47]];
  const plates=new Map();
  // A pair of gussets unfolds at the sides on overflow. Widen the leather
  // rather than making every item smaller to accommodate the extra column.
  const spread=count=>count>specimen.limit?1.04:bag.scale;
  function slots(count){
    const n=count>specimen.limit?3:2,rows=Math.max(2,Math.ceil(count/n));
    const dx=390*spread(count)/n,dy=390*bag.scale/rows;
    return Array.from({length:n*rows},(_,i)=>[
      bag.x+(i%n-(n-1)/2)*dx,bag.y+457*bag.scale+(floor(i/n)-(rows-1)/2)*dy,dx,dy
    ])
  }
  function engrave(count){
    const el=document.createElement('canvas'),old=c;
    el.width=800;el.height=450;
    try{
      c=el.getContext('2d',{willReadFrequently:true});c.scale(.5,.5);
      c.lineJoin='round';boards();harness();lens();
      at(bag.x-1300*spread(count),bag.y,satchel,spread(count),bag.scale);
      slots(count).forEach(([x,y,d,dy],i)=>{
        if(i<Math.max(4,count))pocket(x,y,d,dy,i>=4);
        else at(x,y,()=>{
          shape(cut(57,57,8),'#211016','#381920',4);
          for(let f of [-1,1])at(0,0,()=>{
            stroke([-46,-46,46,46],ink,16);
            stroke([-46,-46,46,46],'#4a2223',10);
            rivet(45,45)
          },f,1);
          rivet(0,0,9)
        },d/129,dy/129)
      });
      for(const p of wax)candle(...p,0,false);
      // Fixed hatch and mottling, quantized once before any highlights move.
      const img=c.getImageData(0,0,800,450),a=img.data;
      let seed=73;
      for(let i=0;i<a.length;i+=4){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        const x=i/4%800,y=floor(i/3200),k=(seed/4294967296-.5)*.29+((x+y)%4===0?-.09:0);
        const vin=1-.32*clamp(((x-400)**2*.35+(y-233)**2-47000)/60000);
        for(let j=0;j<3;j++)a[i+j]=Math.max(4,4*round(a[i+j]*(1+k)*vin*.25))
      }
      c.putImageData(img,0,0)
    }finally{c=old}
    return el
  }
  function paint(t,count){
    const k=Math.max(4,count);
    if(!plates.has(k))plates.set(k,engrave(k));
    c.drawImage(plates.get(k),0,0,1600,900);
    for(const p of wax)candle(...p,t,true);
    motes(t,751,711,824,698,61,'#d69058',.46,.43);
    flash(...clasp,67,'#db3422',.29+.11*cos(t*2.1));
    at(...glass,()=>{sparkle(76*cos(2.18+.22*sin(t*.5)),76*sin(2.18+.22*sin(t*.5)),4+2*sin(t*2.3))});
    at(bag.x,bag.y+bag.scale*681,()=>{for(let i=0;i<4;i++)i<count?jewel((i-1.5)*29,0,6,'#ffb458'):oval((i-1.5)*29,0,5,5,ink,'#92603e',2)})
  }
  function knob(x,y,enabled,hi){
    at(x,y,()=>{
      oval(0,5,47,47,'#0d0710',ink,5);
      oval(0,0,44,44,'#32171b',enabled?bronze:'#583127',4);
      oval(0,0,37,37,hi&&enabled?'#5e2821':'#110b13',rust,3);
      if(hi&&enabled)flash(0,0,89,'#d9822e',.4);
      for(let i=0;i<8;i++)at(0,0,()=>rivet(0,41,3),1,1,i*PI/4)
    })
  }
  return {paint,slots,knob,cx,glass,plaque,lever,clasp}
})();