'use strict';
// Snapshot of the observed results. The HTML works offline without a local web server.
const {writeFileSync}=require('node:fs');
const {join}=require('node:path');
const {variant}=require('./variants.cjs');
const {scan,policies,enemies}=require('./trials.cjs');
function generate(){
  const result={};
  for(const shield of policies){
    const B=variant({shield,archived:true});
    for(const top of ['shield','blade'])for(const type of [...enemies,'steady']){
      const rows=scan(B,type,top);
      result[[shield,top,type]]=rows.map(r=>[r.hp,r.block,r.t,r.presses,Number(r.win)]);
    }
  }
  return '// Each row = [health, blocked, time, inputs, won]. From 2 s to 12 s in quarter seconds.\n'+
    'const samples={\n'+Object.entries(result).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n};\n';
}
if(require.main===module)writeFileSync(join(__dirname,'samples.js'),generate());
module.exports={generate};
