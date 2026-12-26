'use strict';
// Local table only. Uses the first-playable engine's fire receipt before its
// bilateral level refresh. No source patch, global rule or save-game change.
const FirstDraw = ((B) => {
  const stops = {rush: '5B · 割喉狂血客', elite: '6B · 圣坛巨坝', boss: '8A · 深渊巨潮兽'};

  // Keep starter identities in the Run order: blade, hammer, shield, awl.
  function layout(opponent, high = false, hp = 60) {
    const awl = opponent === 'elite';
    const pieces = high
      ? [[1,awl?0:3,awl?0:7],[5,1,7],[2,3,1],[9,awl?3:0,awl?7:0]]
      : [[1,1,5],[5,1,1],[2,2,7],[9,awl?3:0,awl?1:0]];
    return {...B.loadout(0,2,pieces),hp};
  }

  function connect(game) {
    const pipe = {open:true, sent:[0,0], closedAt:null, outside:false};
    const {me, foe} = game;
    for (const [self,other] of [[me,foe],[foe,me]]) {
      const record = self.record;
      self.record = event => {
        if (pipe.open && event.type === 'fire') {
          const group = self.byId[event.uid];
          // Only the part of this release still present after local pumping
          // can move. Overflow order is outside these trials. Stop the
          // transfer on overflow rather than quietly certifying the outcome.
          const outgoing = event.wet ? 0 : Math.max(0,group.cap - event.drain);
          if (self.ledger.spill || other.ledger.spill || other.pool + outgoing > other.maxV+1e-8
            || outgoing > self.pool+1e-8) {
            pipe.outside = true;
            pipe.open = false;
          } else {
            self.pool = Math.max(0,self.pool-outgoing);
            other.pool += outgoing;
            pipe.sent[self.side] += outgoing;
            event.sent = outgoing;
            event.pool = self.pool;
            event.receivedAt = other.pool;
            if (self === me) {
              pipe.closedAt = event.t;
              pipe.open = false;
            }
          }
        }
        record(event);
      };
    }
    game.pipe = pipe;
    return game;
  }

  function battle({opponent='rush',high=false,crossed=false,hp=60}={}) {
    const game = B.fight(layout(opponent,high,hp),B.enemy(opponent));
    return crossed ? connect(game) : game;
  }

  // Turn the same player's actual clicks into one optional comparison, with
  // the same opponent, loadout and starting heart. No ideal timing oracle.
  function compare(game,options){
    const other=battle({...options,crossed:!game.pipe});
    for(const input of game.inputs){
      other.advance(input.t);
      if(other.done||other.pipe?.outside)break;
      other.click(input.uid);
    }
    other.advance(40);
    if(other.pipe?.outside)return '对照出现漫顶，未做判断。';
    const first=(g,side,id,type)=>g.events.find(e=>e.side===side && e.uid===id && e.type===type);
    const stamp=e=>e?e.t.toFixed(2)+' 秒':'本战未发生';
    const rows=[options.high?['底盾首次蓄满',0,3,'ready']:['底锤首次蓄满',0,2,'ready']];
    if(options.opponent==='boss')rows.unshift(['双爪首次出手',1,4,'fire']);
    return rows.map(([label,...args])=>label+'　'+stamp(first(game,...args))+' → '+stamp(first(other,...args))).join('<br>');
  }
  function restored(hp,opponent){
    return Math.min(60,hp+33+(opponent==='boss'?24:0));
  }
  return {layout,connect,battle,stops,compare,restored};
})(typeof module === 'undefined' ? BL : require('../../../prototypes/first-playable/src/cards.js'));
if (typeof module !== 'undefined') module.exports = FirstDraw;
