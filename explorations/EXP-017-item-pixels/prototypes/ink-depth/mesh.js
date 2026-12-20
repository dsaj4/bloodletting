// Orthographic modelling sheet. One unit is a pixel on the tracing board.
// y points down. Positive z comes towards the player. UVs use the same board.
'use strict';
const InkModels = (() => {
  const {sin,cos,PI,hypot,max,min,abs}=Math;
  const point=(x,y,z,u=x,v=y)=>[x,y,z,u,v];
  const loop=(n,fn)=>Array.from({length:n},(_,i)=>fn(i*PI*2/n,i));
  const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  const mix=(a,b,t)=>a+(b-a)*t;
  const outline=s=>s.trim().split(/\s+/).map(pair=>pair.split(',').map(Number));

  // Each named part can be separated, or moved along z, without repainting.
  function model(width,height,yaw,pitch){
    const parts=[];
    let faces;
    function part(name){faces=[];parts.push({name,faces});}
    function tri(a,b,c,m='ink'){
      faces.push([a,b,c,m]);
    }
    function strip(a,b,m,closed=true){
      for(let i=0;i<a.length-(closed?0:1);i++){
        const j=(i+1)%a.length;
        tri(a[i],a[j],b[j],m);
        tri(a[i],b[j],b[i],m);
      }
    }
    function fan(r,p,m){
      r.forEach((v,i)=>tri(v,r[(i+1)%r.length],p,m));
    }
    // Ear clipping for concave silhouettes, including the open jaws.
    function cap(r,m,reverse=false){
      const a=r.slice();
      if(a.reduce((s,v,i)=>s+cross([0,0],v,a[(i+1)%a.length]),0)<0)a.reverse();
      while(a.length>2){
        const i=a.findIndex((b,i)=>{
          const l=a.at(i-1),h=a[(i+1)%a.length];
          return cross(l,b,h)>0 && !a.some(p=>p!==b&&p!==l&&p!==h&&
            cross(l,b,p)>=0&&cross(b,h,p)>=0&&cross(h,l,p)>=0);
        });
        if(i<0)throw Error('Non-simple face: '+parts.at(-1).name);
        const v=[a.at(i-1),a[i],a[(i+1)%a.length]];
        if(reverse)v.reverse();
        tri(...v,m);
        a.splice(i,1);
      }
    }
    function slab(name,xy,z,back,m,bevel=0){
      part(name);
      const pts=outline(xy);
      const edge=pts.map(([x,y])=>point(x,y,typeof z==='function'?z(x,y):z));
      const underside=pts.map(([x,y])=>point(x,y,typeof back==='function'?back(x,y):back));
      if(bevel){
        const front=edge.map(([x,y,d],i)=>{
          const [ax,ay]=edge.at(i-1),[bx,by]=edge[(i+1)%edge.length];
          const h=min(bevel,hypot(x-ax,y-ay)*.2,hypot(x-bx,y-by)*.2,hypot(bx-ax,by-ay)*.14);
          const k=h/hypot(bx-ax,by-ay);
          return point(x+(ay-by)*k,y+(bx-ax)*k,d+h);
        });
        strip(edge,front,'ink');
        cap(front);
      }else cap(edge);
      const side=(v,t)=>[...v.slice(0,3),v[0]*.75+v[1],t];
      strip(underside.map(v=>side(v,0)),edge.map(v=>side(v,1)),m);
      cap(underside,'back',true);
    }
    // Radii and axial offsets describe a hollow casting. The reference view
    // sees the inside lip, so keep the elliptical foreshortening in the model.
    function lathe(name,cx,profile,n,slant){
      part(name);
      let last;
      for(const [r,y,m,relief=0] of profile){
        const row=loop(n,t=>{
          const rr=r+relief*max(0,cos(6*t+PI))**6;
          const x=cx+rr*sin(t),z=rr*cos(t);
          return point(x,y-slant*z,z,x,y-slant*Math.abs(z));
        });
        if(last)strip(last,row,m);
        else fan(row,point(cx,y,0),'back');
        last=row;
      }
      fan(last,point(cx,profile.at(-1)[1],0),'back');
    }
    function lens(name,x,y,profile,n){
      part(name);
      let last;
      for(const [r,z,m] of profile){
        const row=loop(n,t=>point(x+sin(t)*r,y-cos(t)*r,z));
        if(last)strip(last,row,m);
        else fan(row,point(x,y,z),'back');
        last=row;
      }
      fan(last,point(x,y,profile.at(-1)[1]));
    }
    return {parts,width,height,yaw,pitch,part,strip,fan,cap,slab,lathe,lens};
  }

  function bell(){
    const a=model(820,820,22,-5);
    a.slab('Broken loop',
      '308,119 311,78 321,50 344,24 391,10 424,3 445,13 434,50 422,58 418,46 382,59 365,88 379,115 434,115 449,89 441,56 453,45 460,49 469,35 493,58 499,90 497,120 465,151 346,151',
      25,-31,'iron',6);
    // Fold back through the mouth and up the inside of the shell.
    a.lathe('Bell wall',409,[
      [1,130],[70,126,'brass'],[79,138],[85,167],[133,196],[166,222],
      [202,265,'ink',4],[206,301,'ink',4],[229,375,'ink',9],[225,389,'ink',8],
      [241,464,'ink',7],[270,559,'ink',10],[295,587],[329,614],
      [335,636],[351,653],[371,714],[367,722,'bronze'],[348,722,'brass'],
      [339,713,'iron'],[325,712,'bronze'],[322,702,'brass'],
      [300,672,'inside'],[292,671,'bronze'],[283,631,'inside'],[208,544,'inside'],[160,324,'inside'],
      [1,263,'back']
    ],36,.179);
    a.lathe('Clapper',400,[
      [17,315],[22,634,'inside'],[26,667,'inside'],[40,698,'tongue'],[52,733,'tongue'],
      [37,763,'tongue'],[1,814,'tongue']
    ],12,.16);
    return a;
  }

  function axe(){
    const a=model(1100,489,-23,13);
    // The handle is a turned spar. The two brass collars follow the shaft.
    a.part('Mast');
    let last;
    for(const [x,r] of [[420,56],[466,59],[477,69],[523,69],[536,56],
      [623,54],[692,46],[760,56],[771,66],[815,66],[822,55],
      [867,64],[904,58],[959,65],[996,69],[1027,59],[1060,58],[1075,48],[1085,6]]){
      const row=loop(12,t=>{
        const y=194+r*sin(t),z=r*cos(t);
        return point(x-6*sin(t),y,z,x-6*sin(t)-max(0,x-1058)*.45,194+r*.92*sin(t));
      });
      if(last)a.strip(last,row);
      else a.fan(row,point(x,194,0),'back');
      last=row;
    }
    a.fan(last,point(1087,194,0),'wood');
    a.slab('Lanyard',
      '980,248 1012,246 1047,336 1035,371 1004,393 963,355 984,281 997,293 986,347 1001,372 1024,361 1031,337 1003,279 986,278',
      4,-19,'wood');
    const blade='10,232 32,240 47,231 55,201 51,162 20,164 32,138 13,119 52,106 94,105 108,94 104,73 72,43 99,50 77,14 172,47 165,33 192,33 179,14 217,31 216,8 244,15 282,14 301,37 344,56 374,86 426,97 469,93 496,81 508,57 502,36 476,10 516,21 551,51 571,89 548,86 528,96 514,124 481,122 469,170 463,244 437,247 422,260 416,279 425,303 448,318 484,331 528,329 563,313 544,356 514,397 514,384 483,417 441,441 379,466 386,454 369,468 340,475 315,469 343,428 293,480 237,476 201,469 156,453 155,427 146,419 130,443 93,416 68,391 45,355 39,329 30,338 15,290';
    const thickness=(x,y)=>max(3,min(43,(465-y)*.13,(x+12)*.29,(558-x)*.5,16+(.18*y)+max(0,80-abs(253-x))*.4));
    a.slab('Ground blade',blade,thickness,(x,y)=>-thickness(x,y),'steel',3);
    a.lens('Porthole',260,128,[[101,41],[107,66,'iron'],[97,82],[78,82],
      [71,73],[66,85],[49,97],[22,103]],24);
    for(const [i,x,y] of [[1,261,35],[2,176,164],[3,345,164]]){
      a.lens('Rivet '+i,x,y,[[15,73],[15,87,'bronze'],[10,95]],8);
    }
    return a;
  }

  function crab(){
    const a=model(820,820,21,6);
    const leg=(name,xy,d)=>a.slab(name,xy,d,d-52,'jade',4);
    leg('Far left','33,565 72,527 78,503 68,497 97,474 170,486 178,539 124,541 111,566 83,582 87,610 57,649 28,721 27,674 42,599 30,591',-48);
    leg('Near left','116,662 143,608 178,563 209,574 188,657 150,714 169,809 132,769 108,705',-12);
    leg('Far right','624,503 716,470 746,490 743,509 791,568 782,585 793,634 790,729 760,652 738,612 738,584 695,551 643,562',-68);
    leg('Near right','594,563 650,545 681,576 690,620 720,676 702,729 668,802 674,708 655,682 632,661',-30);
    a.slab('Mask','158,434 627,433 663,537 537,595 506,575 469,597 412,575 351,591 277,582 132,609 137,545',64,-130,'iron',9);
    // A ribbed domed cap with a rolled edge. The teeth are part of the contour.
    a.part('Porcelain');
    const ring=outline('94,322 119,259 105,212 119,172 155,189 180,176 188,143 173,135 189,97 213,57 247,104 277,96 306,73 302,48 335,21 368,9 366,32 377,57 402,52 413,36 422,52 471,51 551,63 601,86 659,133 699,206 723,279 729,342 734,396 708,451 659,484 630,522 578,502 508,516 420,551 351,518 274,477 231,473 170,508 117,464 92,421 86,363');
    const row=(f,d,dy=0)=>ring.map(([x,y])=>{
      const u=mix(425,x,f),v=mix(300,y,f)+dy;
      return point(u,v,d+.08*(v-290),u,v);
    });
    let last=row(.49,-210);
    a.fan(last,point(425,300,-210),'back');
    for(const [f,d,m] of [[.8,-144,'slate'],[.93,-65,'slate'],[1,24,'shell'],[.96,67],[.78,128],[.53,166],[.22,185]]){
      const next=row(f,d);
      const edge=(row,t)=>row.map(v=>[...v.slice(0,3),v[0]+v[1],t]);
      if(m)a.strip(edge(last,0),edge(next,1),m);
      else a.strip(last,next);
      last=next;
    }
    a.fan(last,point(425,300,191));
    a.slab('Left joint','142,575 145,548 177,510 242,484 277,517 233,594 169,599',123,44,'jade',10);
    a.slab('Right joint','510,567 541,521 572,508 642,549 663,590 642,622 594,597 565,565 541,593',94,-24,'jade',7);
    a.slab('Great claw','129,618 151,569 196,536 243,535 320,567 372,606 396,635 406,667 405,691 379,666 340,653 307,656 289,670 286,688 312,722 329,716 353,752 382,771 405,768 374,791 322,800 271,786 194,753 142,690',
      (x,y)=>190+.10*(x-160)-.12*(y-670), (x,y)=>106+max(0,x-270)*.63-.1*(y-665),'shell',17);
    a.slab('Small claw','513,684 533,637 579,604 620,582 646,579 660,625 645,677 608,716 566,741 533,745 519,734 542,730 571,705 589,666 586,643 561,641 537,655',
      (x,y)=>155-.08*(x-520),(x,y)=>66+max(0,612-x)*.82,'shell',2);
    return a;
  }

  return {bell:bell(),axe:axe(),crab:crab()};
})();
if(typeof module!=='undefined')module.exports=InkModels;
