// Hand-cut 41 x 41 marks. Coordinates are signed, centred at (0,0).
// Each band of metal has a missing tooth, an exposed core or a one-cell glint.
const Marks=(()=>{
  const K='#09070c',D='#18151a',W='#cdbb9e',Y='#956447',G='#613d30',B='#392427',A='#24151d',
    S='#443640',P='#9e7964',M='#362b33',F='#a29885',V='#423b45',R='#5b172b',H='#9d3942',L='#390e1d';
  const atlas=new Map();
  const kinds=['here','shop','blade','left','right','elite','boss','rest','temple'];
  function carve(kind){
    const a=Pixels.field(41,41),{px,line,cut,oval,at,both}=a;
    a.g.translate(20,20);
    const facet=(x,y,r,lo,mid,hi)=>{
      cut(lo,x-r,y,x,y-r-1,x+r,y,x,y+r+1);
      cut(mid,x-r,y,x,y-r-1,x+1,y);
      line(hi,x-r+1,y,x,y-r);px(x+1,y,hi)
    };
    // Before the first visit the fork has no site of its own. A suspended
    // cut stone anchors the same seal used under every subsequent site.
    function origin(){
      both(f=>{
        cut(B,0,-15,3,-10,10,-4,7,2,4,7,0,13);
        line(f<0?W:Y,0,-15,4,-9,10,-4,8,1,4,6,0,13);
        line(P,4,8,10,4,14,-4,15,-9);
        line(G,7,5,10,1,11,-3,14,-6);
        px(14,-8,W,1,2);px(10,3,Y)
      });
      cut(K,0,-11,7,-3,0,10,-7,-3);
      cut('#90432b',0,-9,5,-3,0,7,-5,-3);
      cut('#eb9d4b',0,-9,-1,-2,-5,-3);
      line('#fbcb79',-4,-4,0,-9,3,-5);
      line('#da7040',-5,-2,-1,5,0,0,4,-3);
      px(-2,-6,'#fff0ae',1,3);facet(0,11,1,R,H,W)
    }
    function anvil(){
      // Smoked, nicked top plane. The lip and narrow waist carry the silhouette.
      cut(B,-16,-4,-3,-4,-2,-6,12,-6,15,-3,14,1,10,3,6,3,5,7,10,11,11,14,-10,14,-9,11,-5,8,-5,5,-12,3);
      cut(A,-14,-2,-5,0,5,-1,14,-2,13,0,6,1,3,7,6,11,-7,11,-4,8,-4,4,-12,2);
      cut('#66514d',-16,-4,-4,-4,-2,-6,13,-6,15,-4,11,-3,6,-2,-11,-2);
      line(Y,-16,-4,-12,1,-6,3,-4,5,-5,8,-9,11,-10,14,9,14);
      line(W,-15,-4,-5,-4,-3,-6,3,-6);px(6,-6,W,5);px(12,-5,Y,2);
      line('#968473',-12,-2,-3,-2,-1,-3,12,-3);
      px(-11,-3,'#e2cfaa',3);px(2,-5,'#b9a99a',4);px(11,-6,'#ddd4b6');
      line(G,-5,5,-4,4,4,3,3,7,9,11);
      line(P,12,-2,9,1,6,1,4,3);
      px(4,-5,B,2);px(-10,-1,W,3);px(5,0,B,2);px(1,-3,K);px(-6,2,G,3);
      line(G,-8,11,-2,10,7,11,10,12);px(-9,12,Y,6);px(1,12,Y,5);px(6,13,B,2);
      px(-7,14,P,3);px(5,14,G,3);
      facet(0,6,2,'#61171e','#992733','#e3a456');
      // Raised hammer, with an ochre haft and hot flecks at the heel.
      line(B,1,-10,7,-4);line(Y,0,-10,4,-6);px(3,-8,K);
      cut(B,-10,-11,-2,-17,1,-17,5,-12,-3,-7,-6,-6);
      cut('#46363a',-9,-11,-2,-16,1,-16,3,-13,-5,-8);
      line(Y,-10,-11,-2,-17,1,-17,4,-13,-5,-7,-9,-9,-10,-11);
      line(W,-9,-11,-4,-15);px(-2,-16,W);line(B,-2,-15,0,-12);
      px(-6,-10,P,2);px(-6,-7,W,2);px(-13,-8,G);px(-11,-13,Y);px(10,-10,G)
    }
    function pact(){
      both(f=>{
        cut(A,0,15,9,10,15,7,14,1,16,-13,10,-7,7,-9,5,-4,9,0,8,8,5,11);
        cut(L,5,11,11,6,11,-2,15,-11,13,4,16,7,11,6);
        line(R,0,15,9,10,13,6,12,0,15,-10);
        line(f<0?'#9e7c68':'#793838',1,15,7,11,10,7,10,-3,15,-11,16,-15);
        line(H,7,-5,8,-7,10,-5,15,-10);
        line('#80363d',12,7,16,8,14,12,13,10);
        px(13,-8,H);px(11,1,P,1,3);px(7,10,Y);px(8,12,R);
        line('#713840',3,-12,6,-8,8,-7)
      });
      cut('#300e1b',0,-15,-3,-7,-7,1,-6,7,-3,10,2,11,6,8,8,4,6,-2);
      cut('#63142a',0,-12,-2,-4,-6,2,-5,7,-1,9,4,7,6,2);
      cut('#8d1327',-1,-7,-5,2,-4,7,0,9,4,6,2,2);
      line(H,0,-14,-1,-8,-6,1,-6,5,-4,8,-1,9,3,9);
      line('#a0443d',1,-9,4,-4,6,2);
      line('#9c3545',0,7,3,7,4,5);px(5,4,R);
      line(W,-4,4,-4,2,-2,-2);px(-3,2,'#bd8372',1,3);px(-1,-4,W);px(0,-14,P);
      px(-3,0,'#dc7060',1,3);px(-4,1,'#edd6bc');px(-1,7,'#b72936',2);
      line('#7e6866',-16,-14,-14,-8,-13,-7);
      px(-14,-10,F);px(-11,3,P,1,2);px(13,-6,'#725057',1,3);
      facet(0,15,1,L,H,Y)
    }
    function crossed(){
      both(()=>{
        cut(V,10,-13,14,-14,12,-8,-8,10,-10,8);
        line(F,-10,7,10,-13,14,-14,11,-8,-7,10);
        line(P,1,-3,9,-11);px(10,-11,P);px(1,1,D,2);
        line(B,-8,8,-13,13);line(P,-8,9,-12,13);
        line(K,-12,4,-4,12);line(G,-12,3,-3,12);
        line(P,-12,3,-11,5,-7,7,-3,12);
        px(-13,12,Y,2,2)
      });
      line(K,-5,-2,5,7);line(F,-6,-5,6,7);px(-1,-1,W,2)
    }
    function watch(){
      cut(M,-12,-12,-7,-11,5,4,2,8,-11,-6);
      line(F,-11,-11,-7,-10,4,3);line(P,-12,-12,-10,-6,-3,1);
      line(B,-7,4,0,-3);px(-6,2,Y,2);
      at(4,3,()=>{
        cut(V,-10,-7,0,-11,10,-7,8,4,0,12,-8,5);
        cut(D,-8,-6,0,-9,8,-6,6,4,0,9,-6,4);
        cut(S,-6,-5,0,-8,0,8,-5,3);
        line(F,-9,-7,0,-11,10,-7,9,1,7,5,0,12,-7,5,-10,-6);
        line(P,-6,-5,0,-8,6,-5);px(-6,-8,W,2);px(2,-7,'#78635d',4);px(7,-3,P);
        facet(0,-1,2,B,G,P)
      })
    }
    function bastion(){
      // Red fortress shield with a barred sluice, deliberately distinct from the drop.
      both(f=>{
        cut(A,4,-6,11,-9,17,-16,14,-3,10,3,14,8,8,7,3,1);
        cut(R,8,-7,15,-12,13,-5,10,-2);
        line(H,5,-6,12,-10,17,-16,15,-6,10,2,15,9,10,8);
        line(f<0?P:'#91544c',17,-16,14,-12,8,-8);px(12,-8,D);
        cut('#280e1b',0,-10,11,-6,9,6,0,15);
        cut('#53202d',0,-7,8,-4,6,4,0,11);
        line(H,0,15,8,8,11,-6,4,-9,1,-10);
        line(f<0?P:H,1,-7,8,-4,7,3,5,6);
        px(9,-5,Y);px(6,7,P);
        cut(D,0,-6,5,-3,5,4,0,10);
        line(P,2,6,2,-3,0,-5);px(2,4,R);px(4,0,R);
        line(G,0,-17,5,-11,0,-7)
      });
      px(0,-5,Y,1,13);px(-1,-1,H,3);
      facet(0,-11,3,B,H,W)
    }
    function beast(){
      both(f=>{
        cut('#22121a',0,12,10,4,11,-2,16,-8,17,-17,11,-11,7,-10,4,-13,0,-12);
        cut('#491829',7,4,10,-5,15,-10,16,-14,10,-10,5,-8,1,-11,3,-4);
        line(H,1,-11,6,-14,8,-10,13,-12,17,-17,16,-8,10,-2,9,4,4,10);
        line('#842734',1,-8,7,-6,12,-9,14,-11);
        cut(D,0,2,5,-2,10,-3,6,5,0,10);
        line(H,2,4,4,2,9,0,7,4,3,5);
        line(Y,3,3,7,1);px(5,2,W,2);
        line(R,3,8,5,12,11,14,16,10,15,5,12,6,13,8);
        line(H,6,9,10,10,13,13,17,11,17,6,14,3,12,5);
        line('#65192d',2,6,3,13,7,17,8,16,7,15);
        line(f<0?P:'#835050',11,-11,15,-14);px(9,-6,G);
        px(7,6,P);px(3,11,H);px(8,12,P,2);px(16,8,Y);
        line(H,3,-6,2,-2,0,1);px(1,10,G,1,4)
      });
      facet(0,-9,3,'#5b1a2c',H,Y);
      both(()=>{px(4,2,'#d8af8d',2);px(6,1,'#bc7049');px(12,-12,'#9c6352')});
      px(0,-10,K,1,3);px(-1,-10,W);px(0,5,P,1,4);px(0,14,H,1,2)
    }
    function vial(){
      const silver='#595659',rim='#9d9380',lo='#2a252e';
      cut(lo,-7,-8,7,-8,7,-1,12,5,11,11,7,15,-7,15,-12,10,-12,5,-7,-1);
      cut(D,-5,-6,5,-6,5,1,10,6,9,11,6,13,-6,13,-10,9,-9,5,-5,1);
      cut('#571923',-9,6,4,4,10,5,8,10,6,12,-6,12,-9,9);
      line(H,-9,6,-2,6,1,5,9,5);px(-4,9,'#8a2c35',5);
      line(rim,-7,-8,-7,0,-12,5,-11,11,-7,15,6,15);
      line(silver,7,-7,7,-1,12,5,11,11,7,14);px(9,7,rim,1,3);
      px(-8,-8,silver,17,3);px(-8,-8,rim,15);px(-6,-8,W,2);px(-4,-7,'#816e69',1,2);
      px(-5,-4,rim,1,4);line(W,-9,7,-7,4);px(2,12,H,3);
      px(-1,-17,silver,3,8);px(-4,-14,silver,9,3);px(-1,-16,rim,2,6);
      px(-3,-14,rim,6,2);px(-1,-14,W)
    }
    function sanctuary(){
      both(f=>{
        cut('#2b202a',0,15,10,11,14,4,14,-12,12,-7,9,-5,8,3,4,8);
        cut('#4b3439',1,13,8,9,12,3,11,-5,8,4);
        line('#855e58',0,14,11,9,14,3,14,-13,10,-7,8,-8,7,2,4,7);
        line(f<0?'#987c70':'#674849',0,-17,5,-9,5,-5);
        line('#a99785',12,-5,12,1,10,4);px(5,9,Y);
        line('#76584f',1,-9,4,-2,4,2,0,8)
      });
      facet(0,0,3,'#6b1f2d','#a34941',W);
      px(-1,-15,P,3);px(-11,-4,'#8f796e',1,3);px(-9,6,P);px(-1,15,Y,3)
    }
    const draw={here:origin,shop:anvil,blade:pact,left:crossed,right:watch,elite:bastion,boss:beast,rest:vial,temple:sanctuary};
    draw[kind]();
    // Wear follows the object. Small clusters catch the copper light, isolated
    // pits stay on the far side. Bright chips and thin structural pixels survive.
    const skin=a.g.getImageData(0,0,41,41),data=skin.data;
    for(let y=1;y<40;y++)for(let x=1;x<40;x++){
      const i=(y*41+x)*4;
      if(!data[i+3]||!data[i-1]||!data[i+7]||data[i]>194)continue;
      const freckle=noise(43*x+197*y),d=(x+y)&1;
      const low=data[i]<84;
      let shade=1;
      if(freckle<.096)shade=low?.62:.68;
      else if(freckle<.165&&x<27)shade=1.26;
      else if(d===1&&x>22&&freckle<.56)shade=.86;
      if(shade===1)continue;
      data[i]=round(data[i]*shade);data[i+1]=round(data[i+1]*shade);
      data[i+2]=round(data[i+2]*(.6+.4*shade))
    }
    a.g.putImageData(skin,0,0);
    return Pixels.keyline(a.tile)
  }
  function get(key){
    if(key==='tide')key='blade';
    if(key==='rush'||key==='mystery')key='left';
    if(!kinds.includes(key))return;
    if(!atlas.has(key))atlas.set(key,carve(key));
    return atlas.get(key)
  }
  function icon(key){
    const mark=get(key);if(!mark)return;
    // A copy can be mounted in the book without moving the source canvas.
    const a=Pixels.field(82,82);
    a.g.drawImage(mark,0,0,82,82);return a.tile
  }
  // One stamp for the map and the corresponding diagram in the handbook.
  const sigil=(()=>{
    const f=Pixels.field(57,23),{line,oval,px,cut,both}=f;
    f.g.translate(28,11);
    oval(0,0,23,7,'#1c0712e6');
    for(const [r,h,tone] of [[22,6,'#f54c44'],[15,4,'#a52239']]){
      for(let j=0;j<24;j++){
        const a=j*PI/12,b=a+PI/12;
        line(j<12?tone:'#8f1631',r*cos(a),h*sin(a),r*cos(b),h*sin(b))
      }
    }
    for(const f of [-1,1])line('#8e1e32',0,5*f,17,-2*f,-17,-2*f,0,5*f);
    both(()=>{
      for(const [x,y] of [[17,4],[11,5],[5,6],[10,-5],[16,-4]]){
        px(x,y,'#ff9266',2);px(x+1,y+1,'#651128')
      }
      cut('#bb1630',17,0,22,-2,27,0,22,2);
      px(21,0,'#ffc08b',3);px(22,-1,'#fc5b46');
      line('#ff704d',1,6,8,6,11,5)
    });
    cut('#65132a',-4,6,0,2,4,6,0,10);
    cut('#ff5440',-2,6,0,4,2,6,0,9);px(0,5,'#ffdeb1',1,2);
    return f.tile
  })();
  return {get,icon,kinds,sigil}
})();
