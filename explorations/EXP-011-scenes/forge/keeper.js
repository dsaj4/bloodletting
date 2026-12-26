// Silhouette and choreography of the keeper. All coordinates are stage units.
// The mantle, hanging tendrils and working limb share the same tapered brush.
const Keeper=(()=>{
  const seat=686,black='#08050c';
  const shade=document.createElement('canvas');
  shade.width=640;shade.height=253;
  const g=shade.getContext('2d');g.scale(.4,.4);
  function arcPoints(knots){
    const out=[];
    for(let j=1;j<knots.length;j++){
      const a=knots[j-2]||knots[j-1],b=knots[j-1],d=knots[j],e=knots[j+1]||d;
      for(let i=0;i<9;i++){
        const u=i/9;
        out.push(b.map((v,k)=>v+.5*u*(d[k]-a[k]+u*(2*a[k]-5*v+4*d[k]-e[k]+u*(3*(v-d[k])+e[k]-a[k])))))
      }
    }
    return out.concat([knots.at(-1)])
  }
  // Sweep a disc along the centre line. Overlapping pieces unite even
  // where the tip bends tightly back onto the shaft.
  function limb(ctx,pts,colour=black,side=0){
    if(pts.length<2)return;
    const l=[],r=[];
    ctx.beginPath();
    for(let i=0;i<pts.length;i++){
      const [x,y,w]=pts[i],a=pts[i-1]||pts[i],b=pts[i+1]||pts[i];
      const dx=b[0]-a[0],dy=b[1]-a[1],k=Math.max(.32,w)/(Math.hypot(dx,dy)||1);
      l.push([x+dy*k,y-dx*k]);r.push([x-dy*k,y+dx*k]);
      if(!i)continue;
      ctx.moveTo(...l[i-1]);ctx.lineTo(...r[i-1]);ctx.lineTo(...r[i]);ctx.lineTo(...l[i]);ctx.closePath()
    }
    ctx.fillStyle=colour;ctx.fill();
    if(!side)return;
    // The two halves of the grasp share a ridge and a shaded underside.
    // Incisions follow the local tangent, so they turn with the curl. Keep
    // the stroke seed tied to each joint even while the arm is unrolling.
    const front=colour==='#140914';
    const outer=side>0?l:r,inner=side>0?r:l;
    const point=(i,u)=>[mix(inner[i][0],outer[i][0],u),mix(inner[i][1],outer[i][1],u)];
    ctx.save();ctx.clip();
    const section=(a,b,sample,tint)=>{
      const path=[];
      for(let k=a;k<=b;k++)path.push(...sample(k));
      stroke(path,tint,1.7)
    };
    for(let i=front?0:3;i<pts.length-1;i++){
      const v=front?1:ease((i-3)/12),k=noise(41*i+8);
      const w=pts[i][2];
      fade(v,()=>{
        const j=i+1,u=Math.min(i+2,pts.length-1);
        shape([...point(i,.34),...point(j,.34),...point(j,.96),...point(i,.96)],'#380b1e',null);
        if(w<3)return;
        stroke([...point(i,.94),...point(j,.94)],'#86132b',2.5);
        if(k<.58)stroke([...point(i,.04),...point(u,.11)],'#991b2a',2.3)
      })
    }
    for(let i=front?1:6;i<pts.length-1;i++){
      const w=pts[i][2],v=front?1:ease((i-6)/14);
      if(w<3)continue;
      fade(v,()=>{
        for(let n=0;n<6;n++){
          const z=noise(81*i+19*n),u=noise(37*i+n),j=Math.min(pts.length-1,i+1+floor(4*u));
          const a=.27+.105*n+.14*z+.06*sin(i*.6+n),b=a+.04+.12*u;
          const tint=n<2?'#120411':z<.36?'#63091c':z<.8?'#9b1427':'#c62e37';
          const k=floor((i+j)/2);
          shape([...point(i,a-.09),...point(k,a+.02),...point(j,b),...point(k,a-.08)],tint,null);
          if(z>.55)section(i,j,l=>point(l,b-.14*(j-l)/(j-i)),z>.92?'#eb4b3e':'#150815')
        }
        if(noise(41*i)>.6)stroke([...point(i,.68),...point(i+1,.85)],'#e23935',2.1)
      })
    }
    ctx.restore();
    // Foreshorten the suckers at the far end of the bend, behind the cargo.
    if(!front)for(let i=17;i<Math.min(41,pts.length-2);i+=4){
      const [x,y,w]=pts[i],p=point(i,.10),before=point(i-2,.1),after=point(i+2,.1);
      const v=Math.min(w*.36,8.7,Math.hypot(after[0]-before[0],after[1]-before[1])*.241);
      if(v<1.6)continue;
      at(...p,()=>{
        oval(0,0,v*1.47,v*.88,'#45091a',black,3.8);
        oval(0,0,v*1.25,v*.7,'#0a050d','#ae272d',2.7);
        stroke([-v,.18*v,-.5*v,.7*v,.33*v,.65*v,.8*v,.37*v],'#fe704b',1.9)
      },1,side,Math.atan2(pts[i+1][1]-y,pts[i+1][0]-x))
    }
  }
  function silhouette(t,heat,pose){
    g.clearRect(0,0,1600,633);
    g.save();g.translate(seat,0);
    const rise=4*sin(t*1.13)-heat*7;
    let facing;
    if(heat>0)Inscriptions.begin(pose,rise);
    const tentacle=(path,phase,amp=12)=>{
      const p=path.map(([x,y,w],i)=>{
        const k=i/(path.length-1),s=phase+t*.96-i*.48;
        const recoil=heat*ease(k*2)*sin(k*PI*.75);
        return [x+amp*sin(s)*k+x*.075*recoil,y+amp*cos(s*.83)*k*.74+rise*(1-k)-21*recoil,w]
      });
      const pts=arcPoints(p);
      limb(g,pts);
      if(heat>0&&path[0][2]>=25)Inscriptions.arm(pts,facing,phase)
    };
    // Swept crest and unequal feelers, all cut out of one dark mass.
    for(const side of [1,-1]){
      facing=side;g.save();g.scale(side,1);
      const m=side===1;
      if(m){
        tentacle([[48,323,48],[119,335,35],[184,282,26],[205,164,17],[208,90,11],[238,52,7],[274,54,4],[291,80,2],[268,91,1],[265,73,0]],side,16);
        tentacle([[148,307,16],[194,226,12],[180,186,6],[200,139,3],[213,131,0]],side+3,9)
      }else{
        tentacle([[43,333,54],[141,345,32],[188,295,19],[184,208,16],[224,150,12],[263,154,8],[273,185,5],[254,200,3],[240,185,1],[248,176,0]],side,17);
        tentacle([[127,329,19],[176,254,11],[204,228,8],[216,191,4],[205,171,0]],side+3,9)
      }
      tentacle([[27,355,46],[134,378,31],[212,409,29],[305,398,30],[360,346,22],[371,241,16],[342,207,11],[312,211,7],[304,233,4],[319,248,2],[328,231,.4]],side*2,24);
      tentacle([[70,312,36],[120,394,30],[110,465,19],[156,528,15],[218,509,13],[226,469,9],[203,455,6],[186,464,3],[186,481,1],[199,476,0]],side*1.5,21);
      tentacle([[81,334,16],[163,401,15],[145,462,9],[173,485,6],[177,516,.7]],side+2,15);
      tentacle([[42,298,33],[28,400,19],[38,452,13],[55,m?478:526,11],[37,m?518:578,6],[22,m?515:563,3],[30,m?494:554,0]],side,13);
      tentacle([[21,364,12],[7,437,7],[26,m?460:502,4],[12,m?493:549,.6]],side+4,16);
      tentacle([[90,324,25],[68,388,14],[81,439,10],[80,491,7],[122,532,3],[118,552,.6]],side*2,14);
      tentacle([[145,360,12],[203,392,8],[263,350,4],[278,289,2],[262,287,.6]],side*2,16);
      g.restore()
    }
    g.save();g.translate(0,rise);g.fillStyle=black;g.beginPath();
    g.moveTo(-93,340);
    g.bezierCurveTo(-161,273,-137,236,-151,182);
    g.bezierCurveTo(-164,91,-91,91,-54,53);
    g.bezierCurveTo(-24,34,43,85,109,121);
    g.bezierCurveTo(136,178,137,223,124,259);
    g.bezierCurveTo(154,319,49,352,-14,369);
    g.bezierCurveTo(-54,374,-114,358,-93,340);
    g.fill();
    for(const dir of [-1,1]){
      g.save();g.scale(dir,1);
      // The fins have a concave trailing edge and a jagged fringe.
      g.beginPath();g.moveTo(71,169);
      g.bezierCurveTo(123,173,147,125,164,72);
      g.bezierCurveTo(148,147,175,199,148,249);
      for(const [x,y] of [[175,221],[142,286],[160,273],[128,320],[78,340]])g.lineTo(x,y);
      g.fill();
      if(dir>0)limb(g,arcPoints([[68,221,31],[129,182,15],[167,109,8],[172,67,4],[195,41,1],[211,42,.3]]));
      for(let i=0;i<(dir===1?3:4);i++){
        const x=21+i*23;
        limb(g,arcPoints([[x-20,150,24],[x-3,105,13],[x+26,64+i*7,6],[x+32,36+i*6+12*sin(i*4),2],[x+28,22+i*6+9*sin(i*4),.1]]))
      }
      for(let i=0;i<5;i++){
        const x=104+5*i,y=143+21*i;
        limb(g,[[x,y,10],[x+44,y-33,4],[x+49+9*sin(i),y-63,0]])
      }
      g.restore()
    }
    g.restore();g.restore();
    fade(.82+heat*.14,()=>c.drawImage(shade,0,0,1600,632.5));
    if(heat>0)Inscriptions.finish(shade,seat)
  }
  function back(t,pose){
    const heat=pose?.heat||0;
    Kiln.back(t,heat);
    silhouette(t,heat,pose);
    Kiln.fore(t,heat);
    if(pose?.up)Maw.paint(pose,t)
  }
  // Stage times are fractions of a committed action. A rejected payment
  // never obtains a pose. The object and both sides of the coil use one pose.
  const during=(p,a,b)=>ease((p-a)/(b-a));
  function motion(anim,pan){
    if(!['forge','buy'].includes(anim?.kind))return;
    const {p,origin,slot,item}=anim;
    const up=anim.kind==='forge';
    const q={slot,id:item.id,p,up,heat:0,side:origin.x<seat?-1:1,
      contact:0,coil:0,reach:0,draw:true};
    function travel(a,b,v,lift,swivel){
      const arc=sin(v*PI);
      q.x=mix(a.x,b.x,v);q.y=mix(a.y,b.y,v)-arc*lift;
      q.w=mix(a.w,b.w,v);q.yaw=mix(a.yaw,b.yaw,v)+arc*swivel;
      q.tilt=arc*.14*q.side
    }
    if(!up){
      travel(origin,pan,during(p,.245,.605),97,-.64*q.side);
      q.rise=during(p,.743,.991);
      q.reach=during(p,0,.145)*(1-during(p,.746,.903));
      q.coil=during(p,.145,.241)*(1-during(p,.613,.746));
      q.contact=during(p,.55,.608)*(1-during(p,.613,.73));
      q.focus=during(p,0,.12)*(1-during(p,.79,1))
    }else{
      const throat={x:seat,y:278,w:125,yaw:1.14};
      const catchAt={x:seat+72,y:472,w:221,yaw:-.53};
      q.focus=during(p,0,.085)*(1-during(p,.88,1));
      q.heat=during(p,.345,.438)*(1-during(p,.60,.704));
      q.draw=p<.37||p>.634;
      if(p<.56){
        const v=during(p,.141,.31);
        travel(origin,throat,during(p,.17,.37),0,.56);
        q.x=mix(origin.x,seat,v)+26*sin(v*PI)*q.side;
        q.reach=during(p,0,.083)*(1-during(p,.338,.37));
        q.coil=during(p,.083,.139)*(1-during(p,.293,.338));
        q.dip=during(p,.298,.37)
      }else{
        q.side=1;
        // Spit, catch near the apex of the curl, then lower under tension.
        const v=clamp((p-.633)/.114);
        if(p<.747){
          travel(throat,catchAt,v,0,-1.2);
          q.y=mix(throat.y,catchAt.y,v*(.64+.36*v));
          q.x+=sin(v*PI)*28
        }else travel(catchAt,pan,during(p,.747,.895),0,.44);
        q.x+=32*sin(PI*during(p,.747,.895));
        q.reach=during(p,.629,.707)*(1-during(p,.944,1));
        q.coil=during(p,.707,.75)*(1-during(p,.898,.944));
        q.contact=during(p,.856,.897)*(1-during(p,.9,.95));
        q.dip=1-during(p,.634,.699);
        q.temper=during(p,.64,.693)*(1-during(p,.76,.98))
      }
    }
    q.y+=q.contact*6;
    return q
  }
  // The original six fixed hangers have directed poses. For the full shop,
  // sample the projected width around the grip once, not on every frame.
  // A missing width used to produce NaN paths and a free-floating delivery.
  const grips=new Map(Object.entries({'VSL-0003':.376,'VSL-0008':.357,'VSL-0005':.405,
    'VSL-0011':.319,'VSL-0004':.373,'RLC-0003':.26}));
  function gripWidth(id){
    if(grips.has(id))return grips.get(id);
    const view=Cabinet.get(id,0,.26),w=view.width,h=view.height;
    const rows=view.getContext('2d').getImageData(0,round(h*.38),w,round(h*.23)).data;
    let radius=0;
    for(let i=3;i<rows.length;i+=4){
      if(rows[i])radius=Math.max(radius,abs((i>>2)%w-w/2))
    }
    grips.set(id,Math.max(.21,Math.min(.43,radius/w+.012)));
    return grips.get(id)
  }
  function arm(q,front,t){
    const {x,y,w,id,side:s,reach,coil}=q;
    if(reach<=0||front&&!coil)return;
    const radius=gripWidth(id)*w;
    const a=x+s*radius,b=x-s*radius;
    const lineY=y-(id==='VSL-0003'?.078:.064)*w;
    const start=seat+81*s;
    let pts;
    if(!front){
      // Sweep a long arc from the mantle past the outside of the vessel.
      // Two independent tangents let the tip fold under its weight, without
      // a joint or a discontinuity as the vessel comes towards the player.
      const low=during(lineY,269,605),span=abs(a-start);
      const pull=Math.min(1,span/470);
      const out=Math.min(158,Math.max(62,(s===1?1590-a:a-10)*.72));
      const bend=sin(t*2.8)*13,xa=start+s*(153+pull*94),ya=118+150*low+bend;
      const tight=1-during(Math.hypot(a-start,lineY-301),50,274);
      const xb=a+s*(out+58*low),yb=lineY-164-8*low-bend+293*tight;
      pts=[];
      for(let i=0;i<=42;i++){
        const u=i/42,v=1-u;
        const path=(x0,x1,x2,x3)=>v*v*v*x0+3*v*v*u*x1+3*v*u*u*x2+u*u*u*x3;
        const xx=path(start,xa,xb,a+s*14);
        const yy=path(301,ya,yb,lineY-9);
        const curl=sin(2*PI*u)*sin(PI*u)*low;
        pts.push([xx-s*curl*16,yy-curl*10,mix(39,18,u)+sin(3*PI*u)*1.1])
      }
      pts.push(...arcPoints([[a+14*s,lineY-9,18],[a-s*16,lineY-5,17],[x,lineY-18,16],[b,lineY-8,15]]).slice(1))
      if(q.dip>0){
        const taper=during(q.dip,.02,.52);
        pts.forEach((v,i)=>v[2]*=1-taper*(i/(pts.length-1))**6)
      }
      if(reach<1){
        const n=Math.max(2,Math.ceil(pts.length*reach));
        pts=pts.slice(0,n).map(([u,v,r],i)=>{
          const tip=(i+1)/n;
          return [u,v+sin(PI*tip)*26*(1-reach),r*(1-(1-reach**4)*tip**4)]
        })
      }
    }else{
      const c1=lineY+w*.148;
      pts=arcPoints([[b,lineY-8,15],[b-8*s,lineY+10,16],
        [x-s*radius*.62,lineY+25,14],[x,c1+2,13],[a,c1-6,10],
        [a+16*s,c1-22,8],[a+12*s,c1-39,6],[a-s*7,c1-43,4],
        [a-s*13,c1-33,2],[a-s*5,c1-27,.4]]);
      pts=pts.slice(0,Math.max(2,Math.ceil(pts.length*coil))).map(([u,v,r],i,all)=>
        [u,v+(1-coil)*13*sin(i/all.length*PI),r*(1-(1-coil**3)*((i+1)/all.length)**5)])
    }
    if(front)oval(b,lineY-8,15,15,'#140914');
    let brush='#140914';
    if(!front){
      brush=c.createRadialGradient(start,301,29,start,301,94);
      brush.addColorStop(0,black+'00');brush.addColorStop(1,black)
    }
    limb(c,pts,brush,s)
  }
  function carry(q,t){
    if(!q.draw)return;
    const {x,y,w,id,tilt,temper=0,dip=0}=q;
    fade(1-during(dip,.04,.84),()=>arm(q,false,t));
    c.save();
    if(dip>0)Maw.clip(q,t);
    fade(1-dip**3,()=>{
      light(x,y,148,'#da5926',.18+.53*temper);
      at(x,y,()=>vessel(id,0,0,w,q.yaw,.26+.12*sin(q.p*PI)),1,1,tilt);
      if(temper){
        flash(x,y,w*.57,'#ff5716',temper*.67);
        for(let j=0;j<18;j++){
          const k=(t*1.06+noise(j))%1;
          fade(temper*(1-k),()=>sparkle(x+(noise(j*7)-.5)*w,y-124*k,2+3*noise(j*11),'#ffcd6c'))
        }
      }
    });
    fade(1-during(dip,.08,.78),()=>arm(q,true,t));
    c.restore();
    if(dip>0)Maw.cover(q,t)
  }
  return {seat,back,motion,carry}
})();
