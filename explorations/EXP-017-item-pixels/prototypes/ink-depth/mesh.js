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
    function lens(name,x,y,profile,n,aspect=1,tilt=0){
      part(name);
      let last;
      for(const [r,z,m] of profile){
        const row=loop(n,t=>{
          const dy=-cos(t)*r*aspect;
          return point(x+sin(t)*r,y+dy,z+dy*tilt);
        });
        if(last)strip(last,row,m);
        else fan(row,point(x,y,z),'back');
        last=row;
      }
      fan(last,point(x,y,profile.at(-1)[1]));
    }
    // Each station is [axis, low edge, high edge, depth centre, depth radius].
    // Paint the forward half and leave a contrasting material on the return.
    function sweep(name,stations,n,vertical,material,uv,paint='ink'){
      part(name);
      let last;
      for(const [i,[axis,lo,hi,z,r]] of stations.entries()){
        const row=loop(n,t=>{
          const b=mix(lo,hi,.5+.5*sin(t)),d=z+r*cos(t);
          const x=vertical?b:axis,y=vertical?axis:b;
          return point(x,y,d);
        });
        if(last){
          const map=([x,y,z],j)=>point(x,y,z,...uv(x,y,2*PI*j/n,i));
          const a=uv?last.map(map):last,b=uv?row.map(map):row;
          for(let j=0;j<n;j++){
            const k=(j+1)%n;
            const mat=cos(2*PI*(j+.5)/n)<0?material:paint;
            tri(a[j],a[k],b[k],mat);
            tri(a[j],b[k],b[j],mat);
          }
        }
        if(!i||i===stations.length-1){
          const middle=(lo+hi)/2;
          fan(row,vertical?point(middle,axis,z):point(axis,middle,z),material||'back');
        }
        last=row;
      }
    }
    return {parts,width,height,yaw,pitch,cols:1,rows:1,stretch:[1,1,1],
      part,strip,fan,cap,slab,lathe,lens,sweep};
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
    a.cols=2;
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

  function lamp(){
    const a=model(600,900,-19,6);
    a.rows=2;
    // Preserve the two tall openings in the one-column silhouette.
    a.stretch=[.77,1,.77];
    a.lathe('Pear glass',293,[
      [79,223],[98,251],[93,292],[99,331],[116,377],[159,457],
      [183,517],[190,572],[178,632],[150,685],[113,718],[68,741]
    ],20,.025);
    a.lathe('Fluted canopy',299,[
      [37,13],[45,21],[45,30],[39,34],[39,43],[44,48],[43,56],
      [39,59],[39,66],[51,73],[50,84],[45,88],[55,116,'ink',3],
      [80,148,'ink',6],[118,176,'ink',8],[147,200,'ink',4],
      [145,213,'bronze'],[116,239],[101,251],[93,262,'brass']
    ],24,.034);
    a.lens('Sea glass',301,185,[[22,100],[25,126,'iron'],[20,135],[13,142]],12,1.49,.89);
    const left=[
      [211,129,171,22,15],[226,113,186,28,31],[258,110,171,32,28],[278,97,154,30,28],
      [315,68,119,22,23],[358,23,95,15,31],[406,28,76,11,28],[444,14,70,9,26],
      [518,25,70,15,22],[561,49,84,20,19],[622,72,121,27,21],[661,99,157,39,23],
      [691,105,159,45,23],[715,147,182,41,14]
    ];
    a.sweep('Port bone',left,8,true,'shell');
    a.sweep('Starboard bone',left.map(([y,l,h,z,r])=>[y,594-h,594-l,z,r]),8,true,'shell');
    for(const [i,x,y] of [[1,160,237],[2,438,237],[3,134,683],[4,449,682]]){
      a.lens('Handle rivet '+i,x,y,[[15,35],[17,65,'bronze'],[10,73]],10);
    }
    a.lathe('Cupped foot',294,[
      [125,699],[140,715],[119,750],[101,768],[97,788],[105,799],
      [105,806],[114,819],[114,830],[91,836,'bronze']
    ],18,-.055);
    a.slab('Central tine','265,739 281,701 302,665 309,701 325,743 310,764 287,769',
      (x,y)=>149-.49*(y-685),61,'brass',8);
    a.slab('Left tine','152,714 173,687 194,670 188,698 209,730 227,761 192,756',90,33,'bronze',6);
    a.slab('Right tine','365,739 396,711 404,673 424,707 415,752 385,764',88,35,'bronze',6);
    a.slab('Ivory hook','325,827 331,800 361,794 394,824 414,852 447,865 476,854 462,872 433,884 401,887 367,873 342,855',
      (x,y)=>119+.12*(x-330),(x,y)=>60+.52*(x-330),'shell',5);
    return a;
  }

  function whale(){
    const a=model(1440,480,16,-5);
    a.cols=3;
    a.stretch=[1,1.085,1];
    // Run an uninterrupted vial underneath the ribs. Sample only uninterrupted
    // glass from the plate so turning a rib never reveals a second painted rib.
    a.sweep('Long vial',[
      [391,263,366,-6,39],[441,224,382,-4,70],[535,192,385,0,85],
      [677,189,385,0,88],[798,195,382,0,88],[904,205,376,0,82],
      [996,212,360,0,71],[1084,234,344,0,54],[1167,249,315,0,36]
    ],16,false,undefined,(x,y,t,i)=>{
      if(i<=3)return [569+(x-391)*.24,286+86*sin(t)];
      if(i===4)return [719+(x-677)*.53,290+83*sin(t)];
      return [869+(x-798)*.115,294+70*sin(t)];
    });
    a.slab('Upper jaw',
      '10,361 19,332 63,294 158,256 245,224 302,189 321,172 405,148 482,156 480,185 446,239 427,260 441,306 403,331 374,354 340,334 298,314 256,300 138,314 48,339',
      x=>min(77,9+x*.18),x=>-min(65,8+x*.16),'shell',8);
    a.slab('Lower jaw',
      '22,386 45,377 108,365 221,354 298,341 320,328 363,355 402,335 416,391 368,398 320,372 264,387 176,384 84,392',
      x=>8+x*.08,x=>-8-x*.08,'shell',5);
    for(const [i,x,y,end] of [[1,108,308,354],[2,145,301,341],[3,183,299,345],[4,219,292,339],
        [5,84,377,353],[6,124,372,345],[7,162,369,343],[8,202,360,334]]){
      const tip=x+(i<5?3:14);
      a.sweep('Tooth '+i,[[y,x-6,x+21,11,11],[mix(y,end,.52),x-2,x+17,17,9],
        [end,tip-2,tip+2,20,2]],8,true,'shell',(u,v)=>[197+u-x,255+Math.abs(y-v)*.46],'enamel');
    }
    a.lens('Teal eye',367,244,[[46,57],[50,84,'bronze'],[43,92],[34,91],[25,103],[11,108]],20);
    a.slab('Stopper','322,105 347,89 391,81 423,86 425,100 418,107 422,129 436,144 335,162 332,149 345,139 338,117 325,118',35,-32,'bronze',5);
    a.slab('Vertebrae',
      '416,161 464,146 480,127 513,118 529,124 522,151 555,140 569,108 602,95 617,108 600,137 612,147 634,142 654,151 677,148 705,114 738,99 755,109 738,138 755,149 787,151 819,143 835,118 856,117 866,129 857,147 878,164 897,156 920,167 939,153 946,134 964,137 966,161 993,177 1011,185 1031,179 1047,161 1061,169 1065,183 1091,200 1112,201 1150,243 1075,224 1004,209 893,200 813,199 701,191 574,191 500,203 455,210',
      (x,y)=>36+.37*(y-126),-46,'shell',5);
    // Each rib wraps forwards at mid-height and turns back under the belly.
    const ribs=[
      [[174,552,21,30],[222,533,23,77],[295,514,21,106],[344,515,18,91],[385,530,13,59],[412,550,2,21]],
      [[173,694,22,30],[218,676,21,79],[292,657,20,113],[339,655,18,96],[384,668,13,57],[412,686,2,22]],
      [[185,836,22,30],[222,832,20,79],[288,810,19,112],[342,804,17,97],[384,811,12,50],[411,827,2,12]],
      [[202,970,21,29],[237,970,19,72],[282,959,18,99],[325,947,16,86],[369,927,11,46],[398,906,2,10]],
      [[215,1091,15,25],[242,1095,15,57],[279,1092,15,77],[312,1083,13,63],[340,1068,10,43],[379,1037,1,8]]
    ];
    for(const [i,curve] of ribs.entries()){
      a.sweep('Rib '+(i+1),curve.map(([y,x,r,z])=>[y,x-r,x+r,z,r*.84]),8,true,'shell');
      const [y,x,r]=curve[0];
      a.lens('Spine stud '+(i+1),x,y+6,[[r,38],[r,66,'iron'],[r*.82,78],[r*.53,85]],10);
    }
    a.slab('Dorsal fluke','1172,225 1189,214 1231,166 1292,121 1360,86 1429,59 1383,124 1335,210 1277,249 1265,269 1185,287',
      x=>42-.13*(x-1180),x=>-34+.11*(x-1180),'slate',5);
    a.slab('Ventral fluke','1188,260 1268,264 1305,296 1337,349 1428,423 1362,409 1294,399 1251,373 1184,319',
      x=>39-.13*(x-1180),x=>-48+.15*(x-1180),'slate',6);
    a.sweep('Tail hinge',[[1132,213,334,0,49],[1147,209,339,0,60],[1166,216,329,0,55],
      [1187,217,325,0,55],[1204,229,317,0,46]],12,false);
    return a;
  }

  const originals={bell:bell(),axe:axe(),crab:crab(),lamp:lamp(),whale:whale()};
  return Object.defineProperty(originals,'model',{value:model});
})();
if(typeof module!=='undefined')module.exports=InkModels;
