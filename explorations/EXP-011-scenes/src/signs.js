// One set of casts for map marks, tags, the little ledger and the payment press.
const Sign=(()=>{
  function facet(){
    shape([-14,-3,-4,-19,10,-11,17,5,3,20,-10,13],'#853f22',ink,3.1);
    shape([-14,-3,-4,-19,3,-5,-2,8],'#c27434',null);
    shape([-4,-19,10,-11,3,-5],'#ffeea2',null);
    shape([3,-5,10,-11,17,5,-2,8],straw,null);stroke([2,20,-2,8,-14,-3],copper,1.3);
    shape([-11,3,-3,6,0,12,-5,15,-13,10],'#973731','#4f161a',1.3);
    sparkle(8,-7,4)
  }
  function chest(){
    shape([-18,-8,-13,-15,13,-15,18,-8,18,12,0,17,-18,12],dark,copper,2.6);
    stroke([-17,-7,0,0,17,-7],straw,2.6);
    stroke([-9,-14,-9,12,8,12,8,-14],copper,2);jewel(0,0,4)
  }
  function shield(m='#f2c995'){
    shape([-18,-12,0,-20,18,-12,16,5,9,15,0,21,-13,10],ink,m,2.7);
    shape([-13,-9,0,-15,12,-9,10,5,0,15,-9,5],'#66454e',null);
    shape([-13,-9,0,-15,0,15,-9,5],m,null);
    stroke([4,-8,10,-5,8,3],m,1.6)
  }
  function edge(hi){
    shape([0,-25,-5,-14,-3,7,3,7,5,-14],hi,ink,2);
    shape([0,-22,4,-14,2,6,0,6],'#795562',null);
    stroke([-10,3,-7,7,7,7,10,3],hi,2.6);
    stroke([0,9,0,17],copper,3); jewel(0,19,3,hi)
  }
  const twin=fn=>{for(const f of [-1,1])at(0,0,fn,f,1)};
  function sign(type,x,y,size=1,col=straw,rot=0){
    at(x,y,()=>{
      switch(type){
        case 'coin':facet();break;
        case 'pack':chest();break;
        case 'blood':drop(0,6,10.7);stroke([-8,-4,0,-19,8,-4],'#ff886c',1.7);break;
        case 'capacity':
          shape([-17,-14,17,-14,11,3,0,11,-11,3],dark,col,3);
          oval(0,-14,17,3,ink,col,2);stroke([0,11,0,18,-10,18,10,18],col,3);break;
        case 'hit':at(0,0,()=>edge(col),1,1,.75);break;
        case 'ward':shield(col);break;
        case 'pierce':shield('#a18789');stroke([-17,17,15,-17],ink,8);stroke([-18,19,17,-19],iv,3);
          shape([8,-16,22,-24,17,-9],iv,null);break;
        case 'up':
          at(0,-2,()=>{
            stroke([0,-7,0,24],copper,6);stroke([2,-7,2,22],straw,1.7);
            shape([-15,-16,14,-16,20,-13,20,-2,12,0,-15,0],'#77484a',col,2);
            stroke([-13,-12,13,-12],iv,2)
          },.9,.9,.68);
          stroke([16,8,16,22,16,15,9,15,23,15],iv,2.8);break;
        case 'heal':
          stroke([-14,0,14,0,0,0,0,-14,0,14],col,7);break;
        case 'wave':
          twin(()=>{stroke([8,-10,14,0,8,10],col,3);stroke([15,-16,22,0,15,16],col,2)});
          jewel(0,0,4);break;
        case 'lock':
          oval(0,-6,10,14,null,col,4);
          shape([-15,-3,15,-3,15,15,0,18,-15,15],dark,col,2.6);
          jewel(0,6,3,col);break;
        case 'check':
          stroke([-17,0,-6,11,17,-14],ink,10);stroke([-17,0,-6,11,17,-14],col,5);break;
        case 'leave':
          shape([-21,21,-21,-9,-18,-17,-7,-24,3,-18,7,-8,7,21],ink,col,2.7);
          shape([-19,-8,-3,-15,-3,16,-19,21],'#60352a',null);
          stroke([-11,4,25,4,15,-6,25,4,15,14],ink,8);
          stroke([-11,4,25,4,15,-6,25,4,15,14],iv,3.3);
          stroke([-23,22,9,22],col,3);break;
      }
    },size,size,rot)
  }
  function press(x,y,ok,hi,red=false){
    const rim=ok?(red?'#f27b59':straw):'#995864';
    if(ok)light(x,y,76,red?'#b30f22':'#e59438',hi?.63:.25);
    at(x,y,()=>{
      for(let s of [-1,1])at(0,0,()=>{
        shape([21,15,48,1,61,-13,51,4,35,13,28,22],dark,rim,2);
        jewel(51,1,3,rim)
      },s,1);
      oval(0,3,37,37,ink,ink,5);oval(0,0,36,36,red?'#570d20':'#391c21',rim,3);
      oval(0,0,29,29,ink,hi&&ok?iv:copper,1.6);
      for(let i=0;i<16;i++)at(0,0,()=>stroke([0,30,0,34],rim),1,1,i*PI/8);
      sign(ok?'check':'lock',0,1,1.04,ok?iv:'#e78477')
    },hi&&ok?1.08:1)
  }
  function exit(h,t){
    const hot=h==='leave';
    blot(1472,802,99,82,.8);
    light(1472,802,76,'#be742e',hot?.43:.1);
    sign('leave',1472+(hot?sin(5*t)*4:0),802,1.51,hot?iv:'#e6b06c')
  }
  function icon(type){
    const sprite=Marks.icon(type);if(sprite)return sprite;
    const target=document.createElement('canvas'),prev=c;
    target.width=target.height=72;
    try { c=target.getContext('2d');sign(type,36,36,1.12) } finally { c=prev }
    return target
  }
  return {draw:sign,press,exit,icon}
})();
