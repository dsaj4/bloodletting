    scope(()=>{
      const alt=bridge.emphasis,lead=!from,target=liveAnim.drag||liveAnim.hover?.uid;
      const group=(liveAnim.drag?!s.side:liveAnim.hover?.side===s.side)&&s.byId[target];
      const touch=group&&(seg.to===group.id||seg.parent===group.id);
      const relit=!s.side&&liveAnim.drop,age=relit?t-relit.start:5;
      const branch=relit&&s.byId[relit.uid];
      const trace=age<.75&&(lead||branch&&(seg.to===branch.id||seg.parent===branch.id));
      const boost=touch||trace,active=alt&&lead;
      const lineInk=boost?'#ffe5bf':s.side?(active?'#d9b19a':'#a79180'):
        alt?(lead?'#ffcca2':'#c19773'):'#e7b588';
      const bold=boost?1.16:active?(s.side?.96:1.16):alt?.72:.85;
      const length=active?3.1:alt?1.27:2.1,space=active?2.15:alt?2.55:2.1;
      const trail=new Path2D();trail.moveTo(ox,oy+1);
      for(let k=1;k<=14;k++)trail.lineTo(...curve(k/14));
      trail.lineTo(x,y);
      g.globalAlpha*=boost?1:s.side?(active?.88:.59):(lead||!alt?.96:.75);
      g.strokeStyle='#0c0609c8';g.lineWidth=bold+1.12;g.stroke(trail);
      g.setLineDash([length,space]);g.lineDashOffset=-t*(active?7:3);
      g.strokeStyle=lineInk;g.lineWidth=bold;g.stroke(trail);
      g.setLineDash([]);
      const r=active||boost?2.85:1.8;
      line(lineInk,bold,'M'+(x-r)+' '+(y-r-1)+'l'+r+' '+r+' '+r+' -'+r);
      if(alt&&end&&lead){
        // An open hook indicates the first intake. The release arrow is
        // reserved for a full vessel during the fight.
        line('#e6b384',.6,'M'+(x-4.5)+' '+(y-1)+'v1.6h9v-1.6')
      }
      if(trace&&alt){
        const u=clamp((age-(lead?0:.22))/(lead?.27:.43));
        if(u>0&&u<1){
          const d=lip-oy,f=u*(y-oy);
          const [a,b]=f<d?curve(f/d):[x,oy+f];
          rect('#ffddab',a-1,b-1,2.1,2.1)
        }
      }
    });return
  }
