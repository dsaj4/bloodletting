/* All three bottles share the same clear grid, embossed shoulders and
   double lip. Grid coordinates rise from the lower left as they do in Run. */
const Glass=(()=>{
  const shells=new Map();
  function ground(n,cell){
    const {w,h}=templeSample.bottles[n],W=w*cell,H=h*cell;
    return {w,h,W,H,cell,local:(i,j)=>[(i-.5)*cell-W/2,H/2-(j-.5)*cell]}
  }
  function make(n){
    const {w,h,W,H}=ground(n,66),a=W/2,b=H/2,m=n===2?48:n?116:102;
    const panel=Apse.plate(330,356,()=>{
      c.translate(330,376);
      function twin(draw){for(let f of [-1,1])at(0,0,draw,f,1)}
      const shell=new Path2D();
      shell.moveTo(-m,-b-56);shell.lineTo(m,-b-56);
      shell.bezierCurveTo(m,-b-22,a+15,-b-64,a+26,-b+3);
      shell.lineTo(a+22,b-7);shell.quadraticCurveTo(a+19,b+28,a-22,b+29);
      shell.lineTo(-a+22,b+29);shell.quadraticCurveTo(-a-19,b+29,-a-22,b-7);
      shell.lineTo(-a-26,-b+3);shell.bezierCurveTo(-a-15,-b-64,-m,-b-22,-m,-b-56);
      c.fillStyle='#090914ed';c.fill(shell);
      for(let [color,line] of [['#06040b',19],['#5a4947',13],['#1c1923',9],['#998781',4]]){
        c.strokeStyle=color;c.lineWidth=line;c.stroke(shell)
      }
      c.save();c.clip(shell);
      light(0,-b,228,'#4f4351',.5,1.51);
      light(-a,b,263,'#8d6362',.39,.58);
      light(a,b,193,'#812638',.27,.57);
      c.fillStyle='#14141b';c.fillRect(-a-6,b-7,W+12,36);
      for(let j=0;j<=h;j++){
        const y=b-j*66;
        stroke([-a,y,a,y],'#04040ad5',4);
        stroke([-a,y+2,a,y+2],'#b7948277',2)
      }
      for(let i=0;i<=w;i++){
        const x=i*66-a;
        stroke([x,-b,x,b],'#04040ae0',4);
        stroke([x+2,-b,x+2,b],'#bfa99c68',2)
      }
      for(let i=0;i<76;i++){
        const x=(noise(2*i)-.5)*W,y=(noise(i*9)-.5)*H;
        stroke([x,y,x+8,y-14],'#cdb9ab15',2)
      }
      twin(()=>{
        const edge=a+14;
        shape([a-8,-b-26,edge,-b,edge,b,a-12,b,a-14,b-34,a-5,b-66],'#99908d29',null);
        shape([a-49,-b-32,a-13,-b-44,a-31,b-50,a-42,b-95],'#eee9ce0e',null);
        stroke([edge,-b+17,edge,b-5,a-21,b+15,7,b+16],'#d2beb3',4);
        stroke([edge-8,-b+40,edge-9,b-42],'#ad978165',4);
        stroke([a-53,b+12,a-16,b+4,a+4,b-21],'#988b87',3);
        for(let i=0;i<19;i++){
          const x=edge-noise(2*i)*26,y=mix(-b+7,b-16,noise(i));
          stroke([x,y,x-2,y+noise(i*8)*54],i%3?'#baaf9384':'#e9d4b8',2+noise(i)*4)
        }
        shape([11,-b-19,m-6,-b-35,a+16,-b-6,a-32,-b+14],'#f1dcad34',null)
      });
      c.restore();
      for(let i=0;i<4;i++){
        oval(0,-b-42-9*i,m+6,18,ink,['#764e36','#b1875a','#6c5c55','#eadfc1'][i],5)
      }
      oval(0,-b-69,m-4,14,'#05050b','#847564',3);
      oval(0,-b-65,m-8,10,null,'#735941',2);
      twin(()=>{
        shape([m-8,-b-75,m+22,-b-81,a-6,-b-42,a+46,-b-66,a+31,-b-10,a+9,-b+26,a-19,-b-11,m-14,-b-32],'#171520','#09060d',7);
        shape([m,-b-60,m+18,-b-75,a,-b-33,a+43,-b-61,a+12,-b-13,a-16,-b-26,m,-b-39],'#4b4144','#a58d6a',3);
        stroke([m,-b-39,m+21,-b-69,a,-b-31,a+41,-b-66],'#eed6a2',4);
        stroke([a+6,-b-12,a+17,-b-4,a+14,-b+36],'#c2b494',4);
        for(let i=0;i<3;i++){
          const x=m-19+i*9;stroke([x,-b-77,x+4,-b-31],'#08080d',7);
          stroke([x,-b-77,x+4,-b-31],'#ab8060',3.4)
        }
        jewel(a,-b-23,13,'#a3242c',1.16);
        shape([a+30,b-57,a+30,b+31,a-57,b+35,a-24,b+21,a+10,b+5],'#17121d','#765c4b',4);
        stroke([a+27,b-37,a+22,b+7,a-45,b+34],'#ddbf94',4);
        jewel(a+13,b+15,7)
      })
    });
    return panel
  }
  function draw(n,x,y,d,t){
    if(!shells.has(n))shells.set(n,make(n));
    const {H,W}=ground(n,d);
    c.drawImage(shells.get(n),x-d*5,y-d*376/66,d*10,d*712/66);
    const k=(t*.19+.23)%1;
    fade(sin(PI*k)**4,()=>{
      const u=x+(.5-k)*W;
      stroke([u,y-H*.5,u-d*.3,y+H*.41],'#b5b4c42e',.091*d);
      stroke([u+6,y-H*.5,u-d*.3+6,y+H*.41],'#ffffff15',.03*d);
      sparkle(x+W/2,y-H*.5-.35*d,d*.16)
    })
  }
  function piece(p,x,y,d,active=false,rail=true){
    const [w,h]=Rite.size(p);
    if(active)flash(x,y,d*.86,'#dd8039',.7);
    at(x,y,()=>{
      if(p.wide&&rail){
        oval(0,5,d*.72,d*.32,'#180f15cc');
        stroke([-.64*d,0,.64*d,0],'#a67a4a',4);
        for(let f of [-1,1])jewel(.71*d*f,0,.11*d)
      }
      vessel(p.id.split("~")[0],0,0,d*(p.wide?1.25:1.14),.18,.27)
    },p.spout&&(p.wide?p.r>=2:p.r)?-1:1,1,h>w?PI/2:0)
  }
  function fill(s,x,y,d,t,flow=false){
    const b=ground(s.bottle,d);
    at(x,y,()=>{
      if(flow){
        for(const m of Rite.flow(s)){
          const [tx,ty]=b.local(m.col,m.end),[fx,fy]=b.local(m.from,m.start+1);
          const u=m.from?fx:tx,v=m.from?fy:-b.H/2-1.27*d;
          const z=Math.max(-b.W/2-6,Math.min(tx,b.W/2+6)),w=Math.min(b.H/2,ty);
          stroke([u,v,z,v+.24*d,z,w],'#5c1026',5);
          stroke([u,v,z,v+.24*d,z,w],'#ed403d',2.2);
          const p=(t*1.26+noise(m.col))%1;
          oval(z,mix(v+.24*d,w,p),2.3,4,'#ff8051')
        }
      }
      for(const p of s.units)if(p.x){
        const [w,h]=Rite.size(p),[a,b0]=b.local(p.x+(w-1)/2,p.y+(h-1)/2);
        piece(p,a,b0,d,s.picked===p.id)
      }
    })
  }
  return {draw,ground,fill,piece}
})();
