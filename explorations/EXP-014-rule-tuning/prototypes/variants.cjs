'use strict';
// Read only the three project sources. Every candidate is loaded into its own in-memory BL.
const assert = require('node:assert/strict');
const {compileFunction} = require('node:vm');
const {readFileSync} = require('node:fs');
const {createHash} = require('node:crypto');
const {resolve} = require('node:path');
const root = resolve(__dirname, '../../../prototypes/first-playable/src');
function read(file, checksum) {
  const bytes = readFileSync(resolve(root, file));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), checksum, file+' 输入变化，需重新审查');
  return bytes.toString('utf8').replaceAll('\r\n','\n');
}
const cards = read('cards.js','801aff39ad1a7300aac52c24de46edd0e06a7699a1028879610768a22dcd5e48');
const engine = read('engine.js','3890947f8668f39606d25409062acbd7df3393e26f001373ca98df10e285ed22');
const run = read('run.js','ffe8c378c1b14c30bed908ad8cd721c912fc41a897af377da472fa5751afc709');

function variant({shield='refresh', recovery='original', deadline=false, clawDelay=0, wet='current', archived=false}={}) {
  let code = engine;
  function patch(anchor, replacement) {
    assert.equal(code.split(anchor).length,2,anchor);
    code=code.replace(anchor,()=>replacement);
  }
  // Only the pre-T-071 chart uses the original full-bottle coverage.
  if(archived)patch('&&r.targets.has(g)','');
  assert.ok(['refresh','fixed','layers'].includes(shield));
  if (shield==='fixed') {
    patch('s.shield=shield;s.until=s.t+3;', 'if(!s.shield)s.until=s.t+3;s.shield=shield;');
  } else if (shield==='layers') {
    patch('shield:0,until:0,','shield:0,until:0,layers:[],');
    patch('s.shield=shield;s.until=s.t+3;',`
      if(shield>s.shield)s.layers.push({v:shield-s.shield,end:s.t+3});
      s.shield=shield;s.until=s.layers[0]?.end||0;`);
    patch('t.shield-=e.blocked;',`
    let remaining=e.blocked;
    while(remaining>EPS) {
      const first=t.layers[0], paid=Math.min(first.v,remaining);
      remaining-=paid;first.v-=paid;
      if(first.v<=EPS)t.layers.shift();
    }
    t.until=t.layers[0]?.end||0;
    t.shield=t.layers.reduce((a,b)=>a+b.v,0);`);
    patch("if(s.shield&&s.t>=s.until-EPS){s.shield=0;stamp(s,'unshield')}",`
    while(s.layers.length&&s.t>=s.layers[0].end-EPS){
      const old=s.layers.shift();
      s.shield=s.layers.reduce((a,b)=>a+b.v,0);
      s.until=s.layers[0]?.end||0;
      stamp(s,'unshield',{lost:old.v,remaining:s.shield});
    }`);
  }
  // In the delayed control only, the two light claws are treated as warning attacks.
  if(clawDelay){
    assert.equal(clawDelay,1.2);
    patch('g.delay=g.cap>=12?', 'g.delay=g.claw?1.2:g.cap>=12?');
  }
  assert.ok(['current','drawn'].includes(wet));
  if(wet==='drawn')patch('const wetCharge=g=>g.sub||g.drawn;', 'const wetCharge=g=>g.drawn;');
  assert.ok(['original','pool','strict'].includes(recovery));
  if(recovery!=='original'){
    // Drain after release as before. Only pre-existing pool volume qualifies for additional healing.
    patch('const mend=g.pump*2+convert+vamp;',`
    const old=Math.min(s.pool,drain,g.pump*8);
    const mend=g.pump*2+floorInt(old/2)+vamp;`);
    patch('const heal=mend?(mend+clean)*Math.max(0,1-.25*stepHeat(s.t)):0;',`
    const pumpLimit=g.pump?Math.ceil(.75*(g.cap+old)-EPS)-1:Infinity;
    const mergedLimit=(g.parts.length>1||g.vamp)?g.cap-1:Infinity;
    const local=Math.min(mend?mend+clean:0,pumpLimit,mergedLimit);
    const heal=local*Math.max(0,1-.25*stepHeat(s.t));`);
    if(recovery==='strict'){
      // Extra control. Never refill all outflow through healing, even across multiple releases.
      patch('const healed=Math.min(s.max-s.hp,e.heal);',
        'const healed=Math.min(s.max-s.hp,e.heal,Math.max(0,s.ledger.heart-s.ledger.heal-1));');
    }
  }
  if(deadline) {
    patch('+(s.over?1.5:0);','+(s.over?1.5:0)+(s.finalBoost||0);');
    patch('if(!game.done&&tick%15===0)measure();',`
        if(!game.done&&tick===55*HZ){
          const extra=Math.max(0,Math.min(me.hp,foe.hp)/5-(1.2+stepHeat(55)));
          me.finalBoost=foe.finalBoost=extra;
          refresh(me);refresh(foe);stamp(me,'finalBoost',{extra});
        }
        if(!game.done&&tick%15===0)measure();`);
  }
  const api=compileFunction(cards+'\nreturn BL;', ['module'])();
  for(const source of [code,run])compileFunction(source,['BL','module'])(api);
  return api;
}
module.exports={variant};
