/* Upstream: move the camera, never the fork state.  A can be on the left
   or near the centre, but every higher floor always lives above its parent. */
const Estuary=(()=>{
  const {nodes}=specimen,step=226,limit=7*step-422;
  const X={'1A':607,'1B':1035,'2A':432,'2B':789,'2C':1170,
    '3A':498,'3B':869,'3C':1127,'4A':627,'4B':1020,
    '5A':442,'5B':795,'5C':1142,'6A':513,'6B':734,'6C':1084,
    '7A':850,'8A':802};
  const jitter=[0,-13,17,-4,19,2,-7,17,-8,-3,19,4,0,11,2,-7,13,0];
  const pos=Object.fromEntries(Object.keys(X).map((id,i)=>[id,[X[id],782-step*(+id[0]-1)+jitter[i]]]));
  const rail={x:1518,top:299,bottom:782};
  let scroll=0,dest=0,buttonsById=[],approach=0;
  const bound=v=>Math.min(limit,Math.max(0,v));
  const lift=()=>scroll-approach*(1-scroll/limit);
  const offset=id=>pos[id][1]+lift();
  function home(s){
    approach=s.at==='0A'?139:0;
    scroll=dest=bound(step*(+s.at[0]-1));
  }
  function move(v,instant=false){
    dest=bound(v);
    if(instant)scroll=dest;
  }
  const {px,line,oval,at,alpha,stamp,both}=Harbor.board;
  // The former waterline no longer cuts the frame. Keep the near scale,
  // easing out the last stretch so distant trails can fade towards the top.
  function project(x,y){
    const join=492,reach=268-4*round(2*scroll/limit);
    const depth=exp(Math.min(0,(y-join)/reach));
    // Only stretch the noninteractive echoes (z < .35).
    const far=Math.max(0,join-reach*1.06-y);
    const v=join+reach*(depth-1)-.84*far*far/(far+56);
    return {x:204+(x/4-204)*depth**.22,y:(y>=join?y:v)/4,z:depth}
  }
  const screen=id=>project(pos[id][0],offset(id));
  function sync(){
    for(const el of buttonsById){
      const id=el.dataset.key,{x,y,z}=screen(id),r=clamp(.50+.57*z+(nodes[id].type==='boss'?.31:0));
      el.style.left=4*x-76+'px';el.style.top=4*y-69+'px';
      el.style.transform='scale('+r+')';
      el.style.visibility=z<.35||y>221?'hidden':''
    }
    const bar=document.getElementById('depth');
    if(bar)bar.value=Math.round(scroll)
  }
  function mount(){
    buttonsById=[...document.querySelectorAll('.pin')];sync()
  }
  function advance(dt){
    if(scroll===dest&&!dt)return sync();
    if(scroll===dest)return;
    if(Math.abs(scroll-dest)<.1)scroll=dest;
    else scroll+=(dest-scroll)*(1-exp(-dt*14));
    sync()
  }
  function focus(id){
    if(offset(id)<304||offset(id)>837){
      move(579-pos[id][1],true);sync()
    }
  }
  function across(id,to){
    const [x,y]=pos[id],[u,v]=pos[to],bend=sin(x*4+v)*29;
    return t=>project(mix(x,u,t)+bend*sin(PI*t),mix(y,v,t)+lift())
  }
  function star(x,y,color='#cab79f'){
    px(x-1,y,color,3);px(x,y-2,color,1,5);px(x,y,'#ecdabe')
  }
  // Individual hammered links. A dark seam keeps two routes distinct at a crossing.
  function path(s,id,to,h,t){
    if(offset(to)>930)return;
    const point=across(id,to),start=point(0);
    if(start.z<.045)return;
    const chosen=id===s.at,trail=s.route?s.route.includes(id)&&s.route.includes(to):id==='1A'&&to===s.at;
    // Only a route out of the current site can carry moving light. A crossing on
    // the next tier must not suggest that the player can take a third exit.
    const aim=s.next.includes(h),follow=chosen&&(!aim||h===to);
    const trace=h===id||(!aim&&h===to),hot=chosen||trace;
    const red=chosen&&['blade','tide'].includes(nodes[to].type);
    const rim=chosen?red?'#b44349':'#b26c3a':trace?'#8e8280':trail?'#692a35':'#735360';
    const face=chosen?red?'#f7987d':'#edb66f':trace?'#bfa892':trail?'#884749':'#977366';
    const dark=chosen?red?'#511a25':'#50312a':trace?'#412b32':'#33202b';
    // Count dashes in world space. Do not re-tessellate during a scroll.
    const n=Math.max(5,round(Math.hypot(pos[id][0]-pos[to][0],step)/23));
    for(let i=0;i<n;i++){
      const p=point(i/n),v=point((i+1)/n);
      if(v.y>226||p.y<0)continue;
      const a=point((i+.2)/n),b=point((i+.66)/n),seed=pos[id][0]+i*37+pos[to][1];
      const k=follow?1:chosen?.71:trace?.79:trail?.72:aim?.41:.61;
      if(follow&&a.y<225){
        const w=3+round(4*noise(seed));
        alpha((aim?.53:.29)*(.8+.2*sin(t*3+i)),()=>{
          px(a.x-w/2,a.y+3,rim,w);
          px(a.x-1,a.y+5,dark,w/2)
        })
      }
      alpha(k*ease((p.z-.08)*3.25),()=>{
        if(p.z>.33){
          line('#080611',p.x,p.y+1,v.x,v.y+1);
          if(hot)line('#341825',p.x,p.y,v.x,v.y)
        }
        line(dark,a.x,a.y+1,b.x,b.y+1);
        line(rim,a.x,a.y,b.x,b.y);
        if(i%3===1||hot)px(a.x,a.y,face);
        if(p.z>.46&&noise(seed)>.53)px(b.x+1,b.y-1,dark);
        if(p.z>.45&&i%3===0){px(a.x-1,a.y,dark);px(a.x,a.y+1,rim)}
        if(chosen){
          const u=round(a.x),y=round(a.y);
          px(u-1,y,rim);px(u,y-1,rim);px(u+1,y,dark);
          px(u,y+1,rim);px(u,y,face);
          if(i%3===0){px(u+1,y-1,face);px(u,y,'#d6b98d')}
        }
      })
    }
    if(follow){
      const cursor=.21+.55*((t*.45+.33)%1),p=point(cursor),m=point(.48);
      if(p.y<222&&p.z>.3){
        stamp(Pixels.lamp(red?'#b43536':'#bd7137',aim?12:8),p.x,p.y);
        star(p.x,p.y,aim?'#ffe0b3':face)
      }
      if(m.z>.5&&m.y<220){
        const b=point(.55),a=Math.atan2(b.y-m.y,b.x-m.x);
        for(const d of aim?[0,5]:[0]){
          const x=m.x+d*cos(a),y=m.y+d*sin(a);
          for(let j of [-1,1]){
            const u=x-4*cos(a)+j*3*sin(a),v=y-4*sin(a)-j*3*cos(a);
            line('#140b13',u,v+1,x,y+1);line(aim?'#ffe2af':face,u,v,x,y)
          }
        }
      }
    }
  }
  // Broken echoes beyond 8A. No additional nodes or hotspots.
  function tail(t){
    const {x,y,z}=screen('8A');
    if(y<0)return;
    const drift=d=>x+sin((d-14)*.09)*14*sin(.037*(d-14))+.12*Math.max(0,d-14);
    for(let d=2;d<y+3;d+=4){
      const u=drift(d),v=y-d;
      alpha(.68*ease(z*1.7)*ease(v/63),()=>{
        line('#643648',u,v,drift(d+1.5),v-1.5);
        px(u-1,v+1,'#371e32',2);
        if(d%12===2)px(u,v,'#965653');
        const n=noise(d);
        px(u-3+n*4,v+2,'#53243c80',3+floor(n*5));
        alpha(.45+.38*sin(t*1.3-d/10),()=>px(u,v,'#b37461',1+floor(n*2)))
      })
    }
  }
  function wake(x,y,r,color,t){
    for(let i=0;i<3;i++){
      const u=(t*.58+i/3)%1,k=r*.48+r*.8*u;
      alpha(.82*(1-u),()=>{
        for(let f of [-1,1]){
          const v=y+3*u;
          line(color,x+f*k*.63,v-2,x+f*k,v-1,x+f*k*.82,v+1,x+f*k*.3,v+2);
          px(x+f*(k+2),v,'#774d3d')
        }
      })
    }
  }
  // Reflections pool on the near side of a mark when it lifts.
  function pool(x,y,t,hue,bright,seed){
    at(x,y,()=>{
      stamp(Pixels.lamp(hue,31,10),0,1);
      for(let j=0;j<19;j++){
        const k=1-j/19,u=sin(2*t+j*.87+seed),s=noise(j*17+seed);
        const w=round(1+(2+10*abs(u))*k);
        const a=3*u+(s-.5)*(7+12*k)-w*.5;
        alpha(k*(.42+.32*s),()=>{
          px(a-1,j+1,'#0a0714',w+2);
          px(a,j,hue,w);
          if(u>.12)px(a,j,bright,Math.max(1,w*.48))
        })
      }
    })
  }
  function seal(x,y,t,strength=1){
    if(strength<=0)return;
    at(x,y,()=>alpha(strength,()=>{
      const pulse=.5+.5*sin(2.5*t);
      alpha(.78+.18*pulse,()=>stamp(Pixels.lamp('#a70822',36,14),0,0));
      stamp(Marks.sigil,0,0);
      alpha(.42+.32*pulse,()=>stamp(Pixels.lamp('#ff3122',11,5),0,6));
      for(let j=0;j<8;j++){
        const k=(noise(11*j)+.34*t)%1;
        const x=(j%2?1:-1)*(11+10*noise(8*j)),y=-k*(7+9*noise(j));
        alpha(sin(PI*k)*.92,()=>px(x,y,j%3?'#ed3b3b':'#ff9461',1,j%2?1:2))
      }
    }))
  }
  // Light follows the chosen link. Both endpoints keep their own marks.
  function transfer(from,to,p){
    const pt=across(from,to),k=ease(p*1.43);
    for(let i=10;i>=0;i--){
      const q=k-i*.038;
      if(q<0)continue;
      const {x,y}=pt(q);
      alpha((1-i/11)*(1-ease((p-.59)/.16)),()=>{
        if(!i){stamp(Pixels.lamp('#f32736',14,12),x,y);star(x,y,'#ffaa6e')}
        else px(x-1,y,'#f1473e',i>5?1:2)
      })
    }
  }
  function glyph(id,s,h,t,travel){
    const {x,y,z}=screen(id);
    if(y>247||z<.115)return;
    const {type,open,here,distant}=Journey.site(s,id);
    const coming=travel?.to===id;
    const active=h===id,big=type==='boss',danger=big||type==='elite';
    const old=!open&&+id[0]<=+s.at[0]+1;
    const key=distant?'mystery':type;
    const hot=open||active;
    const blood=type==='blade'||danger||type==='tide';
    const rim=blood?'#a44546':'#98745b',glow=blood?'#7b1327':'#834222';
    const body=z<.5?1.76*z:.76+.24*z;
    const scale=body*(big?1.09:open?1:here?.92:danger?.93:.86);
    at(x,y,()=>{
      // Far landmarks survive as flecks of light above the fork.
      if(z<.35){
        alpha(.76*ease((z-.115)*6)*(1-ease((z-.27)/.08)),()=>{
          oval(0,1,5,2,'#100b13');
          px(-1,-1,blood?'#692a3a':'#5e4548',3,3);px(-2,0,blood?'#8f4147':'#815653',5);
          px(0,-2,blood?'#b66459':'#a98570',1,3);px(0,-1,'#be9b83');
          px(-2,3,'#644047',4)
        })
      }
      if(z<.265)return;
      const v=active?1:(hot||here?1:old?.60:danger?.94:.88)*ease((z-.265)/.215);
      const bob=hot?round(sin(t*2.18+pos[id][0])*.76):0;
      const shift=here?-4:bob-(active?2:0);
      alpha(v,()=>{
        stamp(Pixels.lamp('#060409',24,23),0,0,scale*1.25);
        if(hot||danger)alpha(active?.88:hot?.68:.14,()=>stamp(Pixels.lamp(glow,33),0,2,scale));
        if(!here&&!hot&&z>.48){
          const sy=round(16*scale);
          for(let j=0;j<12;j++){
            const n=noise(75*j+pos[id][0]);
            alpha(.16-j*.01,()=>px((n-.5)*18,sy+round(1+j*.62),blood?'#9e3942':'#97716a',2+round(noise(j)*4)))
          }
        }
        if(hot&&!here){
          const water=round(16*scale);
          if(open)alpha(active?.94:.52,()=>pool(0,water,t,blood?'#9f2533':'#944823',
            blood?'#ff7e64':'#efb471',pos[id][0]));
          wake(0,water,(active?24:18)*scale,active&&open?'#efc181':rim,t)
        }
        if(here)seal(0,10,t,travel?1-ease(travel.p*4):1);
        if(coming)seal(0,13,t,ease((travel.p-.45)/.21));
        stamp(Marks.get(key),0,shift,scale);
        if(open){
          for(let i=0;i<9;i++){
            const u=(noise(13*i)+t*.29)%1;
            alpha(sin(u*PI),()=>px((noise(i*47)-.5)*39,13-u*37,i%3?rim:'#c59979'))
          }
          if(type==='shop')star(-11,-12+shift,'#dac6a8');
          if(type==='blade'){
            alpha(.34+.14*sin(3*t),()=>stamp(Pixels.lamp('#9c1a27',12,14),0,shift+3));
            px(-4,shift+2,'#e2b090',1,2)
          }
        }
        if(active)both(()=>{
          const u=round(22*scale);
          line(open?'#ffdda4':'#ac968a',u+1,-4,u-2,0,u+1,4);
          if(open)line('#a2673c',u+4,-2,u+2,0,u+4,2)
        })
      })
    })
  }
  function ruler(h){
    const x=round(rail.x/4),a=round(rail.top/4),b=round(rail.bottom/4),y=round(mix(b,a,scroll/limit));
    line('#34232a',x,a,x,b);
    for(let i=0;i<8;i++){
      const v=mix(b,a,i/7);px(x-1,v,'#79503c',3);px(x,v,'#9c7257')
    }
    for(let f of [-1,1]){
      const off=f<0?scroll===limit:scroll===0;
      for(let i of [5,8]){
        const v=f<0?a-i:b+i;line(off?'#493137':'#8c6551',x-2,v,x,v+2*f,x+2,v)
      }
    }
    stamp(Pixels.lamp('#8f4628',9),x,y);
    for(let j=-3;j<=3;j++){
      const w=round(2*(1-abs(j/3)));
      px(x-w,y+j,'#86432e',w*2+1);
      px(x-w,y+j,j<=0?'#d5b486':'#985e41',w+1)
    }
    if(h==='scroll')star(x,y)
  }
  function paint(s,t,h,anim){
    const sailing=anim?.kind==='sail',q=scroll/limit;
    Harbor.water(t,q);tail(t);
    const target=sailing?anim.to:h;
    for(const id in nodes)if(id!==s.at)for(const to of nodes[id].next)path(s,id,to,target,t);
    for(const to of s.next)path(s,s.at,to,target,t);
    for(const id in nodes)glyph(id,s,target,t,sailing?anim:null);
    if(approach){
      const {x,y}=screen(s.at);
      seal(x,y+4,t,sailing?1-ease(anim.p*4):1);
      stamp(Marks.get('here'),x,y-8,.90)
    }
    if(sailing)transfer(s.at,anim.to,anim.p)
    ruler(h);Harbor.transfer()
  }
  function buttons(s){
    let html='<input id="depth" type="range" aria-label="向上浏览路线" min="0" max="'+limit+'" step="1" value="'+scroll+'">';
    for(const id in nodes){
      const info=Journey.site(s,id);
      html+=button(id,pos[id][0],offset(id),152,138,'',[id,info.state,info.name,info.label].join(' '),'pin')
    }
    return html
  }
  return {buttons,paint,mount,advance,home,focus,move,pos,screen,offset,limit,step,rail,
    get scroll(){return scroll},get dest(){return dest}}
})();
