// Layout only. Held vessels are excluded. Opposite spouts cancel.
// Projection uses the current heart's base flow, with every vessel left full.
const Bloodlines=(()=>{
  const model=m=>m.id.split('~')[0];
  function card(s,m){
    const v=packSample[model(m)],bonus=Number(m.id===s.temper)+(m.id===specimen.upgrade.id?s.plus:0);
    const key=v.shield?'shield':'hit';
    if(s.live){
      const bonus=m[key]||0,value=(v[key]||0)+bonus;
      return {...v,id:m.id,key,value,[key]:value,bonus,spout:m.spout,pierce:m.pierce||v.pierce}
    }
    const value=(v[key]||0)+bonus;
    return {...v,id:m.id,key,value,[key]:value,bonus}
  }
  function preview(s){
    const {w,h}=templeSample.bottles[s.bottle],grid={},byId={},groups=[],relics=[],paths=[],wet=new Set();
    const steps=[[0,1],[0,-1],[-1,0],[1,0]];
    // Flood fill cells so both halves of a rotated piece share one rim.
    for(const p of s.units)if(p.x){
      if(card(s,p).relic){relics.push({p,rays:[],targets:new Set()});continue}
      const [u,v]=Rite.size(p);
      for(let i=0;i<u;i++)for(let j=0;j<v;j++)grid[[p.x+i,p.y+j]]=p
    }
    for(const p of s.units)if(p.x&&grid[[p.x,p.y]]&&!byId[p.id]){
      const cells=[],members=new Set(),dirs=new Set(),g={cells,members,left:w,right:1,cap:0,hit:0,shield:0,ward:0,feed:0};
      groups.push(g);
      function visit(x,y){
        const m=grid[[x,y]];if(!m||m.members)return;
        grid[[x,y]]=g;cells.push([x,y]);byId[m.id]=g;
        g.left=Math.min(x,g.left);g.right=Math.max(x,g.right);
        if(!members.has(m)){
          members.add(m);
          const a=card(s,m);
          for(const k of ['cap','hit','shield','ward'])g[k]+=a[k]||0;
          if(m.spout)dirs.add(s.live?BL.direction(m):m.r?-1:1)
        }
        for(const [i,j] of steps)visit(x+i,y+j)
      }
      visit(p.x,p.y);
      g.dirs=dirs.size===1?[...dirs]:[-1,1]
    }
    for(const r of relics){
      const p=r.p;
      for(const [dx,dy] of steps){
        let x=p.x,y=p.y;
        do{x+=dx;y+=dy}while(x>=1&&x<=w&&y>=1&&y<=h&&!grid[[x,y]]);
        const target=grid[[x,y]];
        r.rays.push({x,y,target});
        if(target)r.targets.add(target)
      }
    }
    function fall(from,col,start,q){
      let end=start;
      while(end>0&&!grid[[col,end]]){
        for(const {p} of relics)if(p.x===col&&p.y===end)wet.add(p.id);
        end--
      }
      paths.push({from,col,start,end,q});
      if(!end)return;
      const g=grid[[col,end]];g.feed+=q;
      for(const d of g.dirs){
        const edge=d<0?g.left:g.right;
        const y=Math.min(end,Math.max(...g.cells.filter(([x])=>x===edge).map(a=>a[1])));
        fall(edge,edge+d,y-1,q/g.dirs.length)
      }
    }
    const mid=(w+1)/2,mouths=s.heart===1?[mid-1,mid+1]:[mid];
    for(const x of mouths)fall(0,x,h,templeSample.hearts[s.heart].q/mouths.length);
    const channels=new Map();
    for(const line of paths){
      const k=[line.from,line.col,line.start,line.end].join('/');
      if(channels.has(k))channels.get(k).q+=line.q;
      else channels.set(k,{...line})
    }
    return {byId,groups,grid,relics,wet,paths,visible:[...channels.values()]}
  }
  return {model,card,preview}
})();
