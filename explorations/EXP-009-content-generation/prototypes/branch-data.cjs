'use strict';
const {cards,locate,choices,B,matrix}=require('./slots.cjs');
const {detail}=require('./checks-route.cjs');
const {distributions}=require('./bundles.cjs');
function examples(){
  return {names:cards.map(n=>B.cards[n].name),orders:choices,
    groups:distributions(),
    sample:[false,true].map(bonus=>cards.map(n=>[locate(n,bonus),choices.map(o=>
      detail(n,o,56,bonus).entries.map(a=>a.slice(0,2)))]))};
}
function render(both){return {...examples(),both}}
if(require.main===module)console.log(JSON.stringify(process.argv.includes('--all')?
  render([matrix(false),matrix(true)]):examples()));
module.exports={render,examples};
