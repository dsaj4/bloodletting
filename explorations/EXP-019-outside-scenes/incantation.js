      // Broken rings, barbs and an almond-shaped counter echo the wax lily.
      // The small plates preserve the cut ends of the strokes during flight.
      const script=[
        'M0 -24 V23 M-15 -14 Q-13 0 0 5 Q13 0 15 -14 M-8 17 L0 9 L8 17',
        'M-3 -24 L12 -6 L0 10 L-12 -6 L0 -19 M0 -8 V24 M-8 17 H8',
        'M-16 -16 L0 0 L16 -16 M0 0 V23 M-11 9 L0 19 L11 9 M0 -24 V-12',
        'M0 -25 V-10 M-17 0 Q0 -22 17 0 Q0 22 -17 0 M0 -4 V4 M0 10 V25',
        'M-13 -21 V1 L0 12 L13 1 V-21 M-13 -5 L0 -15 L13 -5 M0 -6 V23',
        'M-16 8 L0 -16 L16 8 L0 1 L-16 8 M0 -25 V24 M-7 16 H7',
        'M-13 -18 Q-20 -4 0 3 Q20 -4 13 -18 M0 -25 V23 M-12 15 Q0 5 12 15'
      ];
      const seals=[];
      function sigil(i){
        if(!seals[i])seals[i]=Apse.plate(38,40,()=>{
          c.translate(38,40);
          c.lineJoin='bevel';
          const path=new Path2D(script[i]);
          for(const [width,color] of [[12,'#210518'],[9,'#dc473b'],[6,'#090413']]){
            c.lineWidth=width;c.strokeStyle=color;c.stroke(path)
          }
          // Fine gold catches one face only. The body stays dark even against wax.
          stroke([-2,-25,0,-28,3,-24],'#ffda89',2.6);
          shape([0,19,4,23,0,31,-4,23],'#0a0510','#b82a35',2);
          for(const f of [-1,1])oval(21*f,i%2?-5:0,2.4,3.1,'#ffe3a7','#561323',2)
        },false);
        return seals[i]
      }
      // Like the map's returnPulse, accelerate into one point in three beats.
      // The first fan opens a crescent. The second releases it, outside first.
      const arc=[
        [196,-67,0],[217,13,0],
        [116,-52,1],[183,88,1],[121,39,1],
        [111,132,2],[43,88,2]
      ];
      const pullAt=.88,flight=.34,interval=.108,contact=pullAt+flight;
      function curse(sec,mouth,x,y){
        if(sec<.31||sec>2.12)return;
        const [ox,oy]=mouth;
        const open=ease((sec-.31)/.25)*(1-ease((sec-1.06)/.39));
        if(open>0)at(ox,oy,()=>{
          light(0,1,84,'#0c0118',.93);
          curve('M0 -59 Q84 0 0 59 Q-84 0 0 -59Z','#b72c42',3,'#200316');
          curve('M0 -46 Q62 0 0 46 Q-62 0 0 -46Z','#ff7858',1.8,'#090413');
          for(const f of [-1,1])at(0,0,()=>{
            shape([-5,-37,0,-51,5,-37,0,-26],'#f98c54',null)
          },1,f);
          flash(0,0,31,'#f6223b',.88,1.7);
          oval(0,0,5,22,'#ffc894')
        },open,open);

        // A contracting glint on the recipient leads the first movement.
        const drawIn=clamp((sec-pullAt+.17)/.51);
        if(drawIn>0&&drawIn<1){
          const r=69-62*drawIn,alpha=sin(PI*drawIn);
          flash(x,y,r+35,'#ff3929',.52*alpha);
          fade(alpha,()=>{
            for(let i=0;i<8;i++){
              const a=i*PI/4+drawIn*.72;
              stroke([x+r*cos(a),y+r*sin(a),x+r*1.22*cos(a-.1),y+r*1.22*sin(a-.1)],
                i%2?'#fc5c3a':iv,2.3)
            }
          })
        }
        // The iris in the glass draws shut before the letters touch it.
        const iris=ease((sec-pullAt+.11)/.21)*(1-ease((sec-contact-.04)/.12));
        if(iris>0)at(x,y,()=>{
          const r=1-.55*drawIn;
          light(0,0,53,'#170214',.93);
          at(0,0,()=>{
            oval(0,0,21,27,'#100317','#e34e32',2);
            oval(0,0,4,16,'#ffb95f');
            flash(0,0,26,'#f72820',.38)
          },r,r)
        },iris,iris);
        for(let i=arc.length-1;i>=0;i--){
          const [dx,dy,group]=arc[i];
          const born=.41+.032*i;
          const start=pullAt+group*interval+(i%2)*.022;
          const p=(sec-start)/flight;
          if(sec<=born||p>=1.25)continue;
          const spread=ease((sec-born)/.32);
          const sx=ox+dx*spread,sy=oy+dy*spread+26*sin(PI*spread);
          const point=q=>{
            const k=clamp(q)**2;
            return [mix(sx,x,k),mix(sy,y,k)-sin(PI*k)*(19+7*i)]
          };
          // The tail samples the same path a few frames earlier. It stretches
          // with speed and vanishes into the bottle behind the stroke.
          if(p>0){
            let last=point(p);
            for(let j=1;j<=8;j++){
              const next=point(p-j/32),k=(9-j)/8;
              const width=(i%2?9:13)*k;
              fade(k*clamp(p*3),()=>{
                stroke([...last,...next],'#180318',width);
                stroke([last[0],last[1]+width*.39,next[0],next[1]+width*.34],'#e53933',2);
                if(j%3===0)oval(next[0],next[1]+(i%2?1:-1)*width*1.2,4,2,'#ff9246')
              });
              if(p<=j/32)break;
              last=next
            }
          }
          const [u,w]=point(p);
          const size=(.99+.10*cos(i*3))*ease((sec-born)/.21)*(1-ease((p-.78)/.22));
          if(size>.01)at(u,w,()=>{
            flash(0,0,58,'#cc1435',.51,1.18);
            c.drawImage(sigil(i),-38,-40,76,80)
          },size,size,.25*sin(i*1.47)-.43*clamp(p));
        }
        const age=sec-contact;
        if(age<0)return;
        const pulse=Math.exp(-((age*14)**2))+.65*Math.exp(-(((age-2*interval)*15)**2));
        if(pulse>.001){
          flash(x,y,88,'#ff4723',.72*pulse);
          fade(pulse,()=>{
            for(let j=0;j<14;j++){
              const a=j*2.4,r=(1+age*2)*(12+23*noise(j));
              sparkle(x+cos(a)*r,y+sin(a)*r,2+j%3,j%2?'#ff6d38':iv)
            }
          })
        }
        const seal=ease(age/.14)*(1-ease((age-.45)/.45));
        if(seal>0)at(x,y,()=>{
          fade(seal,()=>c.drawImage(sigil(3),-38,-40,76,80))
        },.66+.13*seal+.16*pulse)
      }
