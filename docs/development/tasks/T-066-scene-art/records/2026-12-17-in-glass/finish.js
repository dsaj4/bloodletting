// Paint at the live cell resolution, NOT at the size of an inventory icon.
// U,V,Z are projected normals. Depth jumps and occlusion produce the ink.
// Empty and filled chambers share their speculars, contours and true heights.
const Finishes=(()=>{
  const {abs,min,max,round,floor,sin,cos}=Math;
  const ramps={
    soot:'09070b 171014 231c1d 382923 604836 897256 bca177 edd69f fff4cf',
    vellum:'130e12 291e1b 49372b 70553a 99805b c7ac7e ead19c fce4b1 fff8d9',
    chalk:'1a1012 45362d 675842 88765b b39e7d e7cfa5 f4dfb6 ffeecc fffde8',
    lead:'05070d 0a1015 0f161e 17212a 253345 3f514f 6e8987 9db5a9 e9f3d7',
    turquoise:'060e15 0a222a 0f393a 175350 1a6e6a 328f83 55b6a6 96d8bb e5ffe0',
    gold:'1b0c10 3e1f14 633216 874621 b66b25 e59a36 f5be58 ffd67b fff3b4',
    wax:'210e19 3a1821 592832 804238 a06752 cd9471 e5b691 f4d0af ffeecc',
    marrow:'170914 311120 4b1c2b 702439 963952 c4586c dd766f faab99 ffe1c9',
    tendon:'170612 2b0e1a 431728 5a1f2e 7b2639 a33446 cd5160 f48f79 fde2b8',
    nacre:'1d1220 3e212a 694448 986060 c5897c ecb598 f7d0b8 ffe6ce fff4d9',
    black:'050309 0a0810 100f1c 1c1e30 292d42 434d62 677993 9caaba dee1cd',
    tin:'08060e 151726 242939 414558 5b697c 8197b2 a3b1bc d2d7db f6f9e0',
    moon:'090616 15172a 262f46 394862 50617c 8395ad b5cbe0 e3f4eb fffff4',
    crystal:'0e0814 1a0a19 340d22 561533 81203a a43146 ec675a f9977a fff1d3',
    hollow:'070611 120a15 20131f 311c2b 432a37 61404a 815555 b08b71 f4dca2',
    blood:'260411 420613 65061e 890c23 ae1229 d4242a f3412e fe7139 ffac66'
  };
  for(const k in ramps)ramps[k]=ramps[k].split(' ').map(h=>parseInt(h,16));
  const lookup=[
    null,
    {vellum:'pewter gold brass bone steel sinew',chalk:'chalk pearl ivory',soot:'jade iron ember copper pitch'},
    {turquoise:'glaze iron steel bone pewter pearl sinew ivory',gold:'binding brass gold copper jade ember',chalk:'chalk',lead:'pitch'},
    {wax:'brass pewter copper iron steel',nacre:'ivory pearl bone gold fibre',marrow:'skin jade ember',tendon:'sinew pitch'},
    {black:'iron brass copper pitch sinew',moon:'silver steel ivory gold',tin:'bone pewter pearl',crystal:'crystal ember jade'}
  ].map(o=>{
    if(!o)return null;
    const out={fluid:'hollow'};
    for(const k in o)for(const name of o[k].split(' '))out[name]=k;
    return out
  });
  function light({style,nr,board,ctx,data,write,D,idx,tint,Y,U,V,Z,mats,cell,scale,top,bottom,w,h,mid}){
    const liquid=[],wetEdges=[],colours=mats.map(m=>lookup[style][m]);
    const clamp=q=>max(0,min(8,floor(q)));
    let lo=w,hi=0,up=h,down=0;
    for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
      const i=y*w+x,t=idx[i],d=D[i],dl=D[i-1],dr=D[i+1],du=D[i-w],dd=D[i+w];
      const near=max(dl,dr,du,dd);
      if(!t){if(near>-1e4)write(i,0x08050b);continue}
      lo=min(lo,x);hi=max(hi,x);up=min(up,y);down=max(down,y);
      const nx=U[i],ny=V[i],nz=Z[i],m=mats[t];
      let key=colours[t];
      if(!key)throw Error('Unmapped finish '+style+' / '+m);
      const east=dr<-1e4,rise=du<-1e4||dl<-1e4,foot=dd<-1e4;
      const ridge=min(dl,du)<d-5*scale,lip=min(dr,dd)<d-6*scale;
      const cut=near>d+7.5*scale,band=near>d+3*scale;
      const grain=(((x*3163+y*1223)^((x+3*y)*y*79))&127)/127;
      const a=max(0,-.52*nx-.75*ny+.406*nz);
      const rim=max(0,.91*nx-.19*ny+.23*nz);
      const u=(x-mid)/scale,v=(y-mid)/scale;
      const sheen=max(0,-.39*nx-.41*ny+.82*nz);
      const line=max(0,.72*nx-.12*ny+.68*nz);
      // The edge of the glass is still visible when the filling changes.
      if(m==='fluid'){
        let q=.52+3.4*a+1.5*rim+.7*grain+.42*ridge;
        const glint=sheen**24+.85*line**32;
        const stripe=style===4&&abs((u+v*.31+d*.43+103)%26-10)<1.3&&nz>.45;
        const spark=glint>.58||stripe;
        if(style===4)q+=.45;
        if(cut)q*=.51;
        const dry=style===4?'black':style===2?'lead':'hollow';
        const shade=spark?ramps[style===4?'moon':style===2?'turquoise':'chalk'][6]:
          ramps[dry][clamp(q+.25+2.1*glint)];
        const blood=ramps.blood[clamp(spark?8:q+1.29+3.1*glint)];
        liquid.push([i,Y[i],shade,blood,ramps.blood[clamp(q+3)]]);
        continue
      }
      let tone=0;
      if(style===1){
        // Broad broken planes, tapered saw cuts and a second bank of hatch
        // strokes on the dark side. Turn the hatch with the local light axis.
        const scratch=sin(x*1.25+y*1.71+d*.34+.52*ny);
        const cross=cos(x*1.8-y*1.17+d*.29);
        const tilt=.89*a+.38*rim+.18*nz+.16*ridge-.18*lip;
        tone=tilt>.88?7:tilt>.58?5.9:tilt>.39?4.3:tilt>.26?2.85:1.4;
        if(scratch>.81&&tone>2&&tone<6.5)tone-=1.72;
        if(cross>.62&&tone<3.6)tone-=1;
        if(ridge&&!cut)tone+=.95;
        if(m==='iron')tone-=1.8;
        if(m==='pitch'||m==='copper')tone*=.29;
        if(m==='sinew')tone-=1.3;
        if(m==='chalk'||m==='pearl')tone+=.8;
        if(lip&&!ridge&&ny>0)tone*=.6;
        tone+=grain*.46-.2;
        if(m==='gold'&&nr!==4)tone-=1.25;
        if(m==='brass'&&nr!==4)tone-=.65;
        if(m==='steel')tone+=.68;
      }else if(style===2){
        // Blue-green domes, separate gold channels and compact hard enamel
        // reflections. One shoulder of each facet catches a second light.
        const teal=key==='turquoise';
        const chisel=sin(u*.22+v*.11+d*.25);
        tone=1.55+4.15*a+1.76*rim+.54*ridge+grain*.5;
        if(teal){
          tone+=.64*nz+.46*chisel+(m==='glaze'?.64:0);
          if(ny>.54&&!ridge)tone-=1.45;
          if((m==='iron'||m==='steel')&&nr!==1)tone-=.84;
          if(rise||east)tone+=.66;
          if(ridge&&lip&&nr===12)tone+=.3;
          if(m==='ivory'&&(nr===8||nr===12)){
            // Bare tips and knuckle caps catch a warmer reflection.
            if(nr===12||v>14+sin(u*.4)*2.8){key='chalk';tone-=.42}
            else tone+=.35
          }
          if(m==='glaze'&&nr===5)tone-=.55
        }else if(key==='gold')tone+=m==='binding'?1.25:.56;
        if(m==='pitch')tone*=.3;
        tone+=3.8*sheen**22+3.8*line**29;
        if(glossEdge(nx,ny,nz)&&grain>.29)tone+=1.6
      }else if(style===3){
        // Fibrous half-tones and moist, pearl-sized speculars at joints.
        const root=sin(.19*v+.07*u+d*.43);
        const stria=cos(.72*u+.34*v+root*2.52+.65*d);
        const porous=stria>.75&&grain<.64;
        tone=1.31+3.27*a+1.52*rim+.82*root+.35*ridge+1.1*grain;
        if(key==='marrow'||key==='tendon'){
          if(stria<-.79)tone-=1.33;
          tone+=4.1*sheen**26+4*line**24+.36
        }else{
          if(porous)tone-=1.49;
          if(m==='pearl'||m==='ivory'||m==='fibre')tone+=.58;
          tone+=2*sheen**9+1.65*line**15;
          if(m==='iron'||m==='steel')tone-=.6
        }
        if(m==='pitch')tone*=.37;
        if(m==='fibre')tone+=1;
        if(m==='bone'||m==='pearl'||m==='ivory'){
          tone+=m==='bone'?.41:.91;
          if(m==='ivory'||m==='pearl')key='chalk'
        }
        if(m==='gold'||m==='brass')tone+=.45;
        if(m==='steel'||nr===4&&m==='copper')key='nacre';
        if(m==='sinew'||m==='skin')tone-=.65;
        if(foot&&!east)tone-=.87
      }else{
        // Blackened silver. Opposing bands of cold reflected light, flat
        // shadow and very few nearly white ridges. A ruby stays much darker
        // than either a blood surface or the warning mark above a furnace.
        const stripe=nz*.44-ny*.67-nx*.46;
        const highlight=(stripe>.70&&stripe<.89&&nz>.3)||rim>.82;
        tone=.75+2.9*a+1.16*rim+.94*nz;
        if(key==='moon'||key==='tin')tone+=1.53;
        if(nr===4&&m==='brass'){key='tin';tone+=1.12}
        if(stripe>.22&&stripe<.41)tone*=.65;
        if(highlight)tone=key==='black'?5.7:7.6;
        if(ridge)tone+=rise?1.68:.95;
        if((east||foot)&&rim>.44)tone+=1.82;
        if(key==='crystal')tone-=.55;
        if(nr===2&&m==='pearl')tone+=.44;
        if(m==='pitch')tone*=.28;
        tone+=4.6*sheen**26+4.4*line**37+grain*.47;
      }
      if(cut)tone*=style===1?.36:.48;
      else if(band)tone-=.8;
      if(foot&&ny>0&&!rise)tone*=.69;
      const col=ramps[key][clamp(tone)];
      // Pick out an upward-facing plane as it enters the bottom pool.
      // A submerged object still goes BEHIND the common moving waterline.
      if(!cut&&tone>=2.7&&(rise||a>.51||rim>.64||ridge&&ny<.35)){
        const n=style===1?.83:style===2?.97:1.21;
        const ref=(style===3&&key==='marrow')?'wax':(style===4&&key==='black')?'tin':key;
        wetEdges.push([i,col,ramps[ref][clamp(tone+n+(rise?.58:0))]])
      }
      write(i,col)
    }
    let last=NaN,wasWet=false;
    function paint(fill,wet=false){
      const level=fill===0?bottom+1:bottom-(bottom-top)*round(fill*cell)/cell;
      if(last!==level||wasWet!==wet){
        if(wasWet!==wet)for(const [i,dry,sub] of wetEdges)write(i,wet?sub:dry);
        wasWet=wet;
        for(const [i,y,dry,red,halo] of liquid)write(i,y<level?dry:y-level<1.15/scale?halo:red);
        ctx.putImageData(data,0,0);last=level
      }
      return board
    }
    return {paint,box:[lo,up,hi,down],n:liquid.length,cell,w}
  }
  function glossEdge(x,y,z){return x<-.3&&x>-.55&&y<-.28&&z>.6}
  return {light}
})();
