    // The cord passes through the three bronze dishes. Only the unattuned
    // replacement has a blood drop to its right.
    const Etch=(()=>{
      const xs=[957,953,995],ys=[618,190,404],dropX=1436;
      const hue=bottle=>bottle?'#ff7542':'#7fe8fa';
      const curve=(d,color,width,fill)=>{
        const line=new Path2D(d);
        if(fill){c.fillStyle=fill;c.fill(line)}
        c.strokeStyle=color;c.lineWidth=width;c.stroke(line)
      };
      function cord(t){
        const drift=round(3*sin(t*.8));
        const path='M890 -8 Q885 63 953 111 C997 197 924 254 '+(994+drift)+
          ' 319 C1033 408 1017 474 957 534 Q918 624 987 729';
        curve(path,'#21080f',5);
        curve(path,'#7d2a32',2.5);
        for(const [x,y] of [[953,111],[994+drift,319],[957,534],[987,729]]){
          jewel(x,y,4,'#b55434',1.32);
          oval(x,y-9,2,3,'#ffcd85')
        }
        jewel(987,741,5,'#972232',1.68)
      }
      function dish(n,bottle,t,lit,hot){
        const col=hue(bottle);
        const y=ys[n]+(bottle?[66,62,76][n]:73);
        at(xs[n],y,()=>{
          flash(0,-41,130,col,.07+.13*lit+.09*hot);
          curve('M-83 0 Q0 48 83 0 Q0 65 -83 0','#ab6e42',1.8,'#592422');
          curve('M-83 0 Q-14 39 55 12','#ffcd86',2.4);
          curve('M-48 19 Q-5 39 28 26','#d69150',1.7);
          flash(0,24,95,col,.18+.27*lit+.19*hot,.13);
          if(lit){
            fade(lit,()=>{
              jewel(0,28,6,bottle?'#ff9b3d':'#8cf8ff',1.63);
              sparkle(0,26,4,'#fffadc');
              for(let j=0;j<12;j++){
                const u=(noise(31+j)+t*(.16+.1*noise(j)))%1;
                const x=(noise(j+44)-.5)*147+sin(u*5+j)*8;
                fade(sin(u*PI)*.79,()=>sparkle(x,17-122*u,1.5+j%3,col))
              }
            })
          }
        },bottle&&n===1?1.13:.91,1)
      }
      function seal(n,t,on,hot,can){
        const y=ys[n]-22,beat=.5+.5*sin(3.3*t);
        at(dropX,y,()=>{
          light(0,0,84,'#06030b',.83,1.36);
          if(can)flash(0,0,83,'#fa3226',.14+.08*beat+.19*hot+.21*on);
          // A suspended drop in a broken brass setting. On transfer the ring
          // closes and a small hook turns back towards the original gift.
          const rim=can?on?'#ffd285':'#b77b48':'#655555';
          for(const f of [-1,1])at(0,0,()=>{
            curve('M7 -34 Q9 -24 26 -9 Q40 13 12 29 L0 35',rim,2.4);
            curve('M26 -9 Q31 11 12 23','#663025',2.4);
            jewel(30,3,3,rim,1.45)
          },f,1);
          if(can){
            at(0,8+2*sin(t*2.6),()=>drop(0,0,11.7+hot+on));
            flash(0,8,23,'#ef2119',.3+.23*beat+.18*on)
          }else oval(0,2,8,14,'#633a42');
          if(on){
            curve('M-25 -13 Q-7 -42 23 -16',rim,2.5);
            shape([-29,-9,-27,-22,-17,-15],rim,null)
          }else jewel(0,-35,3.6,rim,1.5)
        })
      }
      // Arc from the wax tip or the soul flame. The filament tapers into
      // separate drops just before it meets the surface of the vessel.
      function thread(n,bottle,t,p){
        const u=(p-.08)/.39;
        if(u<=0||u>=1.5)return;
        const col=hue(bottle);
        const startY=bottle?677:401,endY=ys[n]+30,endX=xs[n]-19;
        const point=v=>{
          const a=1-v;
          return [434*a**3+3*a*a*v*589+3*a*v*v*771+v**3*endX,
            startY*a**3+3*a*a*v*(bottle?799:248)+3*a*v*v*(endY+(bottle?106:-98))+v**3*endY]
        };
        const head=clamp(u);
        fade(clamp(u*8)*clamp((1.5-u)*2),()=>{
          for(let j=0;j<48;j++){
            const v=head-j/68;
            if(v<0||v<u-.62)break;
            const [x,y]=point(v),[xx,yy]=point(Math.min(1,v+.019));
            const k=1-j/48;
            fade(k,()=>{
              stroke([x,y,xx,yy],bottle?'#9f1024':'#236284',7*k);
              stroke([x,y,xx,yy],col,3*k);
              if(!(j%3))flash(x,y,26,col,.29);
              if(!(j%4))sparkle(x+4*sin(9*v),y+21*(1-k)*sin(j+t*7),2.7*k,'#fff6c5')
            })
          }
          const [x,y]=point(head);
          flash(x,y,72,col,.67);
          oval(x,y,7,7,'#ffebaa',col,3);
          sparkle(x,y,12,'#fffddf')
        })
      }

      // A fixed cellular fracture field. Each pixel has an arrival time, a
      // distance from a fissure and a grain value. No new noise between frames.
      const side=112,field=[];
      function prepare(){
        if(field.length)return;
        const sites=[];
        for(let j=-1;j<=10;j++)for(let i=-1;i<=10;i++){
          const id=i+16*j;
          sites.push([(i+noise(id+111))*12,(j+noise(id+46))*12])
        }
        for(let y=0;y<side;y++)for(let x=0;x<side;x++){
          const v=noise(y*side+x+987);
          const a=x+2.8*sin(y*.21)+1.9*sin((x+y)*.32)+v;
          const b=y+3.2*cos(x*.19)+1.6*sin((y-x)*.28)+v;
          let d=1e6,e=1e6;
          for(const [i,j] of sites){
            const r=(i-a)**2+(j-b)**2;
            if(r<d){e=d;d=r}else if(r<e)e=r
          }
          const vein=sqrt(e)-sqrt(d);
          const arrival=.03+Math.hypot(a-47,b-72)/84+.07*v+Math.min(vein*.012,.09);
          field.push([arrival,vein,v])
        }
      }
      let surface,pigment,texture,mask;
      function tarnish(n,bottle,t,size,turn,k){
        if(k<=0)return;
        if(!surface){
          prepare();
          surface=document.createElement('canvas');
          surface.width=surface.height=side;
          pigment=surface.getContext('2d');
          mask=surface.cloneNode().getContext('2d');
          texture=pigment.createImageData(side,side)
        }
        const reach=k*1.27,data=texture.data;
        const ember=bottle?[255,103,23]:[59,210,239];
        const high=bottle?[255,237,147]:[223,255,248];
        const shade=bottle?[39,4,14]:[12,5,26];
        for(let i=0;i<field.length;i++){
          const [delay,vein,v]=field[i],age=reach-delay,j=i*4;
          if(age<=0){data[j+3]=0;continue}
          const pulse=sin(delay*28-t*3);
          const rim=age<.046,crack=vein<.61,lit=vein<1.55;
          const rgb=rim||crack&&v>.66?high:lit?ember:shade;
          const a=rim?.94:age<.16?(lit?.87:.69):crack?.47+.21*pulse:lit?.26+.14*pulse:.06+.11*v;
          data[j]=rgb[0];data[j+1]=rgb[1];data[j+2]=rgb[2];data[j+3]=round(a*255)
        }
        pigment.putImageData(texture,0,0);
        // Mask with the same glass shell or the actual yaw and beat of the
        // current heart sprite. Never tint the pan or the backdrop.
        const scene=c;
        try{
          c=mask;c.clearRect(0,0,side,side);c.save();c.translate(side/2,side/2);c.scale(.5,.5);
          if(bottle)Glass.draw(n,0,0,[41,41,34][n]*size,t);
          else vessel(heart(n),0,0,262*size,-.11+.12*sin(.97*t)+turn,.16,.069*beat(n,t))
        }finally{mask.restore();c=scene}
        pigment.globalCompositeOperation='destination-in';
        pigment.drawImage(mask.canvas,0,0);
        c.drawImage(surface,-side,-side,side*2,side*2);
        const flare=sin(k*PI),col=hue(bottle);
        if(flare>.01){
          flash(-9,24-47*k,113,col,.43*flare);
          for(let j=0;j<27;j++){
            const v=(noise(j+13)+k*1.25)%1,a=j*2.4+k*.86;
            const r=18+v*87;
            fade(sin(PI*v)*flare,()=>sparkle(cos(a)*r,sin(a)*r-23*v,j%3?2.4:4.6,j%4?col:iv))
          }
        }
      }
      return {xs,ys,dropX,cord,dish,seal,thread,tarnish}
    })();
