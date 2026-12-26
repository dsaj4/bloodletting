// Track and gesture names used in both the mixer and the listening page.
const ActCatalog = {
  music: {
    vespers:   ['无人敲钟', '标题 · 手册', 64, '低弦托着四个拨弦音。翻开手册，乐声退到纸页后面。'],
    soundings: ['灯船逆流', '航图 · 背包', 78, '两排拨弦交替划水，远处的气声笛接过钟楼里的曲调。'],
    pulse:     ['两脉相争', '普通战', 54, '短弓和皮鼓交替落在三、三、二的重音上。金属的高音留给蓄满和打断。'],
    riptide:   ['锁链收紧', '精英战', 50, '五拍中，前三拍拉长脚步，后两拍突然逼近。低号向上跳出五度，再跌回开场的半音。'],
    leviathan: ['海床醒来', '关底 · 深渊巨潮兽', 48, '低号先从左侧探出，弦乐向下奔跑，鼓组在下一次齐奏前突然收手。'],
    crucible:  ['炉边的手', '调流工坊', 48, '拨弦沿着木架行走，受热的金属在高处短促应声。'],
    palms:     ['掌中灯', '器脏圣所 · 养血庭', 68, '旋律在此向上跳进。人声般的长音从双掌之间慢慢打开。'],
    eclipse:   ['水下的誓言', '听潮 · 试刃', 48, '紧挨的两下低鼓、收回去的钟尾，近处有东西等着你交出心血。'],
    flotsam:   ['退潮拾遗', '战利品 · 精英馈赠', 42, '水退后，低弓和疏落的高音让三件漂浮的器物慢慢站稳。'],
    beacon:    ['灯还亮着', '胜利 · 旅程记录', 45, '开场的半音稍稍抬高，号角朝远岸吹出完整的一句。'],
    hollow:    ['最后一搏', '败北 · 旅程记录', 36, '去掉鼓点，开场的四音缓缓落入最低的钟声。']
  },
  beds: {
    vault:'石室滴水', strait:'船舷潮涌', coals:'炉膛余烬', vein:'瓶内细流', deep:'水下暗流'
  },
  groups: [
    ['铜铃与行船', {bell:'铜铃',gate:'开启祭台',page:'翻页',touch:'轻触',deny:'未能执行',oar:'行船',tap:'轻叩灯罩'}],
    ['背包与工坊', {satchel:'皮包搭扣',lift:'取下',turn:'旋转',seat:'嵌入',join:'合炉',coin:'凝血结算',rack:'吊架换货',anvil:'落锤',kiln:'熔炉吐火'}],
    ['双手与悬心', {sleeve:'衣袖掠过',bottle:'落瓶',grip:'托心',hook:'链钩受力',heart:'常搏凡心',twins:'双瓣裂心',slow:'沉钟慢心',surge:'慢心重搏',sluice:'开闸供血'}],
    ['双瓶实战', {ready:'己炉蓄满',warn:'敌炉蓄势',empty:'尚未蓄满',blade:'血刃',pierce:'穿盾骨锥',hammer:'骨锤',wound:'心脏受击',shield:'立盾',block:'盾挡',unshield:'盾光散去',relic:'遗物点亮',current:'调流',chime:'碎铃',quake:'震洒',break:'打断',flood:'强灌',drain:'抽水',bubble:'浸没',heal:'回心',heat:'血沸'}],
    ['血契与战后', {oath:'放血',anoint:'受赐',win:'胜出',loss:'败北',tilt:'瓶身倾斜',topple:'瓶肩触桌',spill:'血液泻出',rise:'浮出',chest:'收入箱中',return:'心血回充'}]
  ]
};
if (typeof module !== 'undefined') module.exports = ActCatalog;
