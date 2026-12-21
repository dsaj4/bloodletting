// Shared presentation for the cabinet, bag, loot, workshop and combat inspection.
// Only display values change here. In the trial a refinement adds to the same
// base amount, including replacement attacks; printed damage grants stay fixed.
const EbbWords=(()=>{
  const action=/(\d+(?:\.\d+)?(?:%| (?:点|口|次|秒|L(?:\/s)?))?)/g;
  function clauses(v,p){
    const add=p?.hit||0,guard=p?.shield||0;
    if(!add&&!guard)return v.lines;
    return v.lines.map((t,i)=>{
      if(add&&(!i||t.includes('改为造成')))t=t.replace(/造成 (\d+) 点伤害/,(_,n)=>'造成 '+(+n+add)+' 点伤害');
      if(guard&&!i)t=t.replace(/获得 (\d+) 点护盾/,(_,n)=>'获得 '+(+n+guard)+' 点护盾');
      return t
    });
  }
  function rich(v,text,interactive=false){
    const labels=v.terms.map(t=>t.key).sort((a,b)=>b.length-a.length);
    const tokens=new RegExp('('+labels.join('|')+')','g');
    return text.split(tokens).map((s,i)=>{
      if(i%2)return interactive?'<button type="button" class="term" data-term="'+s+'">'+s+'</button>':'<em class="term">'+s+'</em>';
      return s.replace(action,'<strong class="amount">$1</strong>').replace(/器物/g,'<span class="objectName">器物</span>');
    }).join('')
  }
  const primary=v=>v.terms[0];
  // A clicked action comes first, then the object and its consequences.
  // The same object may be referenced by several actions on one card.
  function glossary(v,key=primary(v).key){
    const rows=new Map();
    for(const term of [v.terms.find(t=>t.key===key),...v.terms]){
      for(const t of [term,...(term.see||[])])if(!rows.has(t.key))rows.set(t.key,t);
    }
    return [...rows.values()]
  }
  function hint(v){
    const t=primary(v);
    if(['伤害','护盾','回心','强灌','抽水'].includes(t.key))return '';
    return t.key+'　'+t.short
  }
  function html(v,p=null,interactive=false){
    return clauses(v,p).map(t=>'<span class="effectLine">'+rich(v,t,interactive)+'</span>').join('')
  }
  function plaque(v){
    const tip=hint(v);
    return '<div class="effectBody" data-ebb-card="'+v.id+'">'+rich(v,v.desc,true)+'</div>'+(tip?'<div class="quick">'+tip+'</div>':'')
  }
  return {clauses,html,rich,primary,glossary,hint,plaque}
})();
if(typeof window!=='undefined')window.EbbWords=EbbWords;
