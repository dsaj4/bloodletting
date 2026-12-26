// Integer brushes. All map art, including the small nicks in an outline, lands
// on whole cells. The completed 400 x 225 plate expands exactly 3x into #paint.
const Pixels=(()=>{
  function field(w,h){
    const tile=document.createElement('canvas');tile.width=w;tile.height=h;
    const g=tile.getContext('2d');g.imageSmoothingEnabled=false;
    const px=(x,y,color,w=1,h=1)=>{
      if(!color)return;
      g.fillStyle=color;g.fillRect(round(x),round(y),round(w),round(h))
    };
    function ray(x,y,u,v,color,omitLast=false){
      x=round(x);y=round(y);u=round(u);v=round(v);
      const a=abs(u-x),b=-abs(v-y),sx=x<u?1:-1,sy=y<v?1:-1;
      let e=a+b;
      g.fillStyle=color;
      for(;;){
        if(x===u&&y===v){if(!omitLast)g.fillRect(x,y,1,1);break}
        g.fillRect(x,y,1,1);
        const q=2*e;
        if(q>=b){e+=b;x+=sx}
        if(q<=a){e+=a;y+=sy}
      }
    }
    function line(col,...p){
      for(let i=2;i<p.length;i+=2)ray(p[i-2],p[i-1],p[i],p[i+1],col,i<p.length-2)
    }
    // Small filled polygons by scanline with a solid staircase around them.
    function cut(col,...p){
      let a=Infinity,b=-Infinity;
      for(let j=1;j<p.length;j+=2){a=Math.min(a,p[j]);b=Math.max(b,p[j])}
      for(let y=Math.ceil(a);y<b;y++){
        const xs=[];
        for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
          const x=p[i],z=p[i+1],v=p[j+1];
          if((z>y)!==(v>y))xs.push(x+(y-z)*(p[j]-x)/(v-z))
        }
        xs.sort((a,b)=>a-b);
        for(let i=0;i<xs.length;i+=2)px(xs[i],y,col,round(xs[i+1])-round(xs[i])+1)
      }
      line(col,...p,p[0],p[1])
    }
    function oval(x,y,w,h,col){
      for(let i=-h;i<=h;i++){
        let r=round(w*sqrt(1-(i/(h+.18))**2));
        px(x-r,y+i,col,r*2+1)
      }
    }
    function both(fn){
      fn(1);g.save();g.translate(1,0);g.scale(-1,1);fn(-1);g.restore()
    }
    function at(x,y,fn){
      g.save();g.translate(round(x),round(y));fn();g.restore()
    }
    function alpha(v,fn){
      if(v<=0)return;
      const k=g.globalAlpha;g.globalAlpha=k*clamp(v);fn();g.globalAlpha=k
    }
    function stamp(img,x,y,size=1){
      let w=round(img.width*size),h=round(img.height*size);
      if(w%2===0)w++;
      if(h%2===0)h++;
      g.drawImage(img,round(x)-(w>>1),round(y)-(h>>1),w,h)
    }
    return {g,tile,px,ray,line,cut,oval,at,both,alpha,stamp}
  }
  const lamps=new Map();
  // Seven bands of broken colour. The texture doesn't crawl when a lamp moves.
  function lamp(color,rx,ry=rx){
    const id=color+'/'+rx+'/'+ry;
    if(lamps.has(id))return lamps.get(id);
    const {px,tile}=field(2*rx+1,2*ry+1);
    for(let j=-ry;j<=ry;j++)for(let i=-rx;i<=rx;i++){
      const r=sqrt((i/rx)**2+(j/ry)**2),d=(i+j)&1;
      const l=Math.min(7,floor(7*(1-r)+(d?.5:0)+.45*noise(j*443+i)));
      if(l>0)px(rx+i,ry+j,color+['','05','0d','19','2e','55','83','b4'][l])
    }
    lamps.set(id,tile);return tile
  }
  // The outline follows the silhouette, including holes in chains and horns.
  function keyline(tile,edge='#090610'){
    const out=field(tile.width,tile.height);
    for(const [x,y] of [[-1,0],[1,0],[0,-1],[0,1],[1,1],[0,2]])out.g.drawImage(tile,x,y);
    out.g.globalCompositeOperation='source-in';
    out.px(0,0,edge,tile.width,tile.height);
    out.g.globalCompositeOperation='source-over';out.g.drawImage(tile,0,0);
    return out.tile
  }
  return {field,lamp,keyline}
})();
