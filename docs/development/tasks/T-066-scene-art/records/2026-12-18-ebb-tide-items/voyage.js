// Demo-only projection into the existing first-act Run. No economy or enemy replacement.
const EbbItems=(()=>{
  const list=BL.cards.filter(v=>v?.tide),byID=new Map(list.map(v=>[v.id,v]));
  const n=t=>list.find(v=>v.tide===t).n;
  const query=new URLSearchParams(location.search),classic=query.has('classic');
  const kits={
    lantern:['活水与传递','两件都满时，先点旱鲨牙可造成 7 点伤害。先点引航灯，再点旱鲨牙，活水停下后改为 9 点。',[[15,3,5],[16,2,3],[-5,4,3]]],
    nest:['停水也能传递','约 10 秒时，旱鲨牙的活水已停，仍从鱼眼灯镜获得加成，造成 13 点伤害。约 12 秒时发动母鹈鹕，回心 4 L。',[[21,3,4],[15,4,4],[16,2,3],[105,5,3],[34,5,2],[24,5,1],[104,1,4]]],
    ember:['破盾再传','等袖叉获得传递加成。敌方打破 2 点护盾，扑灯蛾就会重置割影灯的传递次数。',[[19,3,5],[28,1,5],[22,4,3],[116,5,5]]],
    bell:['悬钟断炮','合并小丧钟与投石胆，在重炮预警时发动。先在敌瓶悬钟 2 口，再震荡打断预警。钟声造成 2 点伤害，剩 1 口。',[[34,3,5],[24,4,5],[37,2,3],[110,1,3],[109,3,1]]],
    hook:['截水与预警','等敌方出现预警再发动接舷钩。若提前打断预警，钩子就会脱落。',[[43,3,5],[24,2,3],[27,4,2],[45,5,2]]],
    pump:['实抽悬钟','虹吸管和浮标钟共排出 11 L，实抽 8 L，强灌 12 L。试试再加上捞尸钩。',[[35,3,5],[42,4,4],[41],[39],[33]]],
    bloom:['水退花开','约 11 秒时，底水淹没白蟹兰，花就含苞。龙骨风箱抽干底水后花开。再发动海蝎弩，额外获得 11 点护盾。',[[40,2,5],[46,4,1],[112,1,1],[114,2,1],[115,4,2]]],
    shell:['弩蟹破壳','等底水达到 10 L。软壳胎浸血后，可用本次获得的护盾破壳，造成 10 点伤害并悬钟 3 口。',[[46,3,5],[47,4,5],[115,3,1]]],
    needle:['两心罗盘','等袖叉蓄满，先发动催命马刺。己方流速更快时，左侧的袖叉提供 6 点护盾。',[[51,3,4,1],[22,2,2],[117,3,2],[46,4,2],[52]]],
    last:['最后一击','约 13 秒时，心血降到 14 L。两件都满时发动鲸落，造成 25 点伤害。鲸落可旋转为竖放。',[[53,1,5],[54,4,3],[118,1,3],[55]]],
    watch:['屏息听炮','平时发动水手的第二副肺，回心 1 L。等重炮出现预警再发动，改为回心 4 L。',[[27,3,4],[25,4,2],[45,1,2]]],
    bow:['破冰开路','先看破冰船首获得护盾。再试着等底水达到 10 L、软壳胎亮起后发动，额外强灌 10 L。',[[49,3,5],[115,3,1]]],
    deep:['铅沉舱底','让水流到瓶底。左下的压舱铅靠底水蓄满后，发动可造成 3 点伤害。',[[45,3,5],[44,1,1],[20,4,1]]],
    peal:['敲钟与摘钟','约 8 秒时三件都满。先发动守灵人的长椅悬钟 4 口，左边敲钟造成 4 点伤害，剩 3 口。右边摘掉 4 口，额外造成 8 点伤害。',[[36,2,5],[37,1,3],[38,4,3]]],
    echo:['钟响留钟','等底水淹过鲸须舌套，预警还剩约半秒时发动小丧钟。打断重炮后，钟声造成 2 点伤害，仍有 2 口。',[[34,3,5],[24,4,5],[109,3,1]]]
  };
  const kit=Object.hasOwn(kits,query.get('kit'))?query.get('kit'):'lantern';
  const pick=byID.get(query.get('item'));
  // Individual samples start in the bag with a useful partner or a live feeder.
  const relicRows={
    104:[[15,3,5],[16,2,3],[34,4,3],[104,1,5]],
    105:kits.nest[2],106:[[15,3,5],[16,2,3],[106,2,5]],
    107:[[15,3,5],[22,2,2],[46,4,2],[107,3,2]],
    108:[[28,3,5],[22,4,4],[108,3,4],[23,1,4]],
    109:kits.bell[2],110:kits.bell[2],111:kits.bloom[2].map(a=>a[0]===112?[111,1,1]:a),112:kits.bloom[2],113:kits.bloom[2].map(a=>a[0]===112?[113,1,1]:a),114:kits.bloom[2],115:kits.shell[2],
    116:kits.ember[2],117:kits.needle[2],118:kits.last[2]
  };
  const combos={
    15:'lantern',16:'lantern',19:'ember',21:'nest',24:'bell',27:'hook',34:'bell',35:'pump',40:'bloom',42:'pump',43:'hook',46:'shell',47:'shell',51:'needle',53:'last',54:'last'
  };
  const rows=pick?(pick.relic?relicRows[pick.tide]||[[40,2,5],[46,4,3],[pick.tide,1,3]]:
    combos[pick.tide]?kits[combos[pick.tide]][2]:[[pick.tide,pick.w===3?2:3,6-pick.h],[-5,1,1]]):kits[kit][2];
  const init=()=>BL.loadout(0,0,rows.map(([i,...p])=>[i<0?-i:n(i),...p]));
  // Pick distinct card identities. Second tickets only affect the first outcome.
  function draw(run,kind,count=1){
    const pool=list.filter(v=>v.pool===kind),out=[];
    while(out.length<count){
      const [chosen]=run.draw(pool.flatMap(v=>Array(v.tickets).fill(v)));
      out.push(chosen.n);pool.splice(pool.indexOf(chosen),1)
    }
    return out
  }
  function loot(run){
    if(run.node.type==='elite')return [...draw(run,'D'),...draw(run,'S'),...draw(run,'C')];
    return [...draw(run,'C',2),...draw(run,run.draw(['D','S'])[0])]
  }
  const stock=run=>[...draw(run,'C',2),...draw(run,'D'),...draw(run,'S'),...draw(run,'C')];
  const trial=!classic&&query.has('trial'),quick=!classic&&(query.has('desk')||trial);
  return {list,byID,n,kits,kit,classic,pick,init,loot,stock,trial,quick}
})();
