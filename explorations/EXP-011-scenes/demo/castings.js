// Added to the workbench mold library when assembling the full drop pool.
  sculpt('VSL-0007',({spin,tube,foot,lip,boss})=>{
    // Pitcher with a lead keel, opposing siphons and a cascade on its face.
    spin(0,0,0,[[-25,19],[-18,37,'rim'],[-9,44],[13,41,'iron'],[27,27,'brass'],[30,17]],'glass',16,.73);
    foot(38,33);lip(-25,26);
    both(f=>{
      tube([[f*21,15,9,6],[f*45,10,4,5],[f*53,-6,0,6],[f*52,-19,0,6],[f*42,-23,0,4],[f*34,-17,0,3]],'brass');
      tube([[f*30,-15,16,2],[f*28,12,23,3],[f*11,26,22,1]],'rim');
      tube([[f*11,-17,22,1],[f*16,-2,31,3],[f*6,17,29,2],[f*4,23,22,1]],'vein')
    });
    boss(0,-6,32,8,'glass');
    tube([[0,2,35,2],[0,12,33,4],[0,23,23,.5]],'red')
  },140);
  sculpt('VSL-0010',({spin,tube,foot,lip,gem,boss})=>{
    // Crystal suspended inside a three-ribbed brass retort.
    foot(43,20);lip(-39,16);
    spin(0,0,0,[[-34,11],[-20,12,'brass'],[-8,26],[9,29,'vein'],[25,18,'red'],[32,11,'brass'],[35,9]],'glass',9);
    gem(0,2,26,11,23,8,'red',5);
    both(f=>{
      tube([[f*11,-21,0,1],[f*30,-28,0,3],[f*35,-11,1,2],[f*31,16,2,3],[f*8,32,8,2]],'rim');
      tube([[f*9,-20,10,2],[f*16,-4,25,2],[f*18,14,22,1],[f*7,30,11,2]],'brass');
      gem(f*32,-14,7,4,11,5,'vein',4)
    });boss(0,21,25,4)
  },111);
  sculpt('RLC-0001',({spin,tube,wire,boss,foot,gem})=>{
    // A pale enamel reliquary. Empty spaces separate the four rays.
    foot(42,24);wire(0,-6,0,25,'brass',1.02);wire(0,-6,0,22);
    tube([[0,36,0,5],[0,-8,0,3],[0,-46,0,1]],'brass');
    for(let j=0;j<8;j++){
      const x=Math.sin(j*Math.PI/4),y=Math.cos(j*Math.PI/4),l=j%2?23:39;
      tube([[0,-6,6,3],[x*15,y*15-6,5,j%2?2:6],[x*l,y*l-6,1,.4]],j%2?'rim':'bone');
      if(j%2)gem(x*26,y*26-6,3,3,4,2,'brass',4)
    }
    boss(0,-6,12,10,'bone');boss(0,-6,18,4,'red')
  },118);
  sculpt('RLC-0002',({spin,tube,wire,boss,foot,gem})=>{
    foot(42,25);wire(0,-4,1,32,'brass');wire(0,-4,4,28,'rim');
    gem(0,-4,0,29,30,5,'iron',12);wire(0,-4,5,17,'brass');
    for(let j=0;j<20;j++){
      const x=Math.sin(j*Math.PI/10),y=Math.cos(j*Math.PI/10);
      tube([[x*20,y*20-4,7,1],[x*26,y*26-4,7,2],[x*(j%5?32:43),y*(j%5?32:43)-4,1,1]],j%5?'brass':'rim')
    }
    both(f=>tube([[f*17,35,0,4],[f*29,9,0,3],[f*33,-10,0,1]],'brass'));
    tube([[0,-22,8,1],[0,-2,9,6],[0,14,9,1]],'bone');boss(0,-4,13,5)
  },114);
