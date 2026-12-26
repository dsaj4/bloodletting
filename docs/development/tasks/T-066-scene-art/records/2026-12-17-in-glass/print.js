// Extra spot colours are registered against the projected casting, before
// water/glass passes. the original palette still prints the rest of the scene.
const stencil=plate(1024,576), die=stencil.getContext('2d',{willReadFrequently:true});
const localInks=[null,...[
 '131011 3d2f29 786550 bca476 e0ca99 e8dbb5 fcf2d7',
 '0c222c 103539 164647 1b6060 28827d 3e9e90 67b9a4 a0d3b6 c38236 e1ac4f',
 '2b1324 4f1c31 68213a 87344b ab5162 d47973 f59885 e7c2ad b98b88 e9d2bd',
 '121425 1d2334 30374b 47536a 6b7991 94a6b9 c5d4d4 e3eadf 78122c b91833 e73538'
].map(row=>{
 const colours=row.split(' ').map(v=>rgb('#'+v)),res=atlas.slice();
 for(let i=0;i<32768;i++){
   const r=(i>>10)*8+4,g=(i>>5&31)*8+4,b=(i&31)*8+4;
   const err=(R,G,B)=>(R-r)**2+1.2*(G-g)**2+.88*(B-b)**2;
   let best=err(atlas[i]&255,atlas[i]>>8&255,atlas[i]>>16&255);
   for(const [R,G,B] of colours){
     const e=err(R,G,B);
     if(e<best){best=e;res[i]=(255<<24)|(B<<16)|(G<<8)|R}
   }
 }
 return res
})];
function clearMask(){
 if(bridge.finish){die.resetTransform();die.clearRect(0,0,1024,576)}
}
function spot(stamp,size){
 if(!bridge.finish)return;
 die.setTransform(g.getTransform());die.drawImage(stamp,-size/2,-size/2,size,size);
}
function maskPixels(start,width){return bridge.finish?die.getImageData(start,0,width,576).data:null}
function printSpan(){return bridge.slice==null?[0,1024]:[bridge.slice?542:68,414]}
let paper;
function saveRack(){
 const [x,w]=printSpan();
 paper=inkG.getImageData(x,0,w,576)
}
function restoreRack(){
 clearMask();setup(inkG);g.imageSmoothingEnabled=true;
 inkG.putImageData(paper,printSpan()[0],0)
}
