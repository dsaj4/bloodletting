// Local cues only. No future timers, damage forecasts, route, random seed or search.
export function signal({me,foe,g,method}) {
  const low = g.bottom===0;
  const playing = (...ns)=>g.parts.some(p=>ns.includes(p.n));
  const warned = foe.groups.some(enemy=>enemy.at>foe.t);
  switch(method) {
    case 'bow': {
      const support=me.groups.some(a=>a.top===me.h&&a.shield>=2&&a.cap<=4);
      if (!low||!support||!playing(49)||g.stat.used>0) return true;
      return me.shield>=6&&foe.shield<=0;
    }
    case 'wall':
      return !(low&&(warned||foe.shield>0)&&g.hit>0&&!g.pierce&&!playing(29,46));
    case 'saveFirst':return !playing(49,50,51,52)||g.stat.used>0||me.shield>=6;
    case 'covered':return !(low&&g.hit>0&&!g.pierce&&foe.shield>=g.hit&&!g.shield);
    case 'enemyFirst':return !(low&&warned);
    case 'keepBells':return !(playing(41)&&foe.bells>=4);
    case 'collectBells':return !playing(41)||foe.bells>=3;
    case 'shellFull':return !playing(49,50,51,52)||me.shield>=6;
    case 'saveShell':return !playing(49,50,51,52)||!warned||me.shield<6;
    case 'waitCrack':return !playing(27,46,52)||warned;
    case 'highWait':return low||!warned;
    case 'afterCharge':return !(low&&(warned||foe.shield>0)&&g.hit>0&&!g.pierce);
    case 'noLead':return low||!me.groups.some(p=>p.bottom===0&&!p.sub&&p.v<p.cap-1e-7);
    case 'nearly':return !low||g.v>=g.cap-1e-7;
    default:return true;
  }
}
