---
title: 玩法参照 · 谁安排出手，谁能把坏事用掉
kind: record
subtype: reference
status: 待审阅
review: 待审阅
updated: 2026-12-15
summary: 定点阅读共享库三份系统、两款实机拆解与两张截图，另查十二款游戏一手资料，记录取用和舍弃的设计。
recent_change: 对照药瓶排序、空间拼装、预告相抵、吸收来袭和自选风险，将参考落到双瓶的具体选择。
change_record: docs/development/tasks/T-068-core-rule-review/task.md
---

# 玩法参照 · 谁安排出手，谁能把坏事用掉

## 背景与固定输入

先从本作问三个问题。一直不点的杯子能否是全场贡献最大的那只？为什么会欢迎对方先动？换过瓶后，地图能不能给我一个检验新摆法的机会？2026-12-15 依[只读指南](../../../docs/research/gameplay-library-ref.md)查共享库，再查发行方、开发者和游戏公开页。下文“我会怎么改”全部是推断。引用到的游戏机制不构成对本作的采纳建议。

## 执行过程与登记明细

### 共享库里，最该正面比较的是《炼血魔瓶》

索引已含 G-030。以下编号相对 `D:/yanzhou/docs/research/gameplay-library/`，系统看第三至五节。只下钻两份单作的第四、五章，各看一张实机图，不复制源件。

| 定点材料 | 转化到本作的一句话 |
| --- | --- |
| `games/G-030-flask.md`，`games/evidence/G-030-flask/01-main-layout.jpg` | [反用 · SYS-spellcraft-programming / G-030] 图里买瓶时左边还能见三排配置，我们也该让玩家拿着新货看旧水路，但最值得比较的是哪一只杯子会因此晚亮。 |
| `games/G-027-moonsigil-atlas.md`，`games/evidence/G-027-moonsigil-atlas/03-combat-triggers.jpg` | [借鉴 · SYS-turn-tactics-intent / G-027] 图里威胁、分区盾和落形同屏，转到双瓶就把将被淹到的器物标在我方水线旁。 |
| `systems/SYS-spatial-inventory.md` | [借鉴 · SYS-spatial-inventory 旋钮 2 / G-002] 同一格可以影响多层关系，让备用锤上下挪一排同时改变谁先耗水和谁先出手。 |
| 同上 | [避坑 · SYS-spatial-inventory 旋钮 9、10 / G-017、G-023] 让换瓶前后可对照，把不可逆承诺放在购买或换底座时，普通试摆继续免费。 |
| `systems/SYS-spellcraft-programming.md` | [反用 · SYS-spellcraft-programming 触发阶段 / G-009、G-026] 从按下才有贡献的习惯里抽身，把哪次留满使另一炉先亮写进战报。 |
| `systems/SYS-turn-tactics-intent.md` | [借鉴 · SYS-turn-tactics-intent 动态预判 / G-014] 预警期间的举盾或排水能改变受影响对象，预告应当跟着变。 |
| 同上 | [避坑 · SYS-turn-tactics-intent 意图揭示深度 / G-019、G-028] 让一眼可见的图形先回答“还有没有反应机会”，详细阈值留在战前。 |

### 另查的游戏，按它们能否改变一个决定来选

| 一手资料与可核对事实 | 我会怎么改 | 我会舍弃什么 |
| --- | --- | --- |
| [FLASK《炼血魔瓶》](https://store.steampowered.com/app/3714280/FLASK/)把瓶子排上时间轴，战斗按预排次序逐个结算。 | 在本作让玩家事先排好两条可能的后续，临场用放掉上游或留满决定哪条跑通。 | 再添一排固定出手槽。两作外形已近，玩法更应拉开。 |
| [《背包乱斗》](https://store.steampowered.com/app/2427700/Backpack_Battles/)把购买、摆位和组合放在自动对战之前。 | 保留“带着自己做出的装置上场”的骄傲，战报能回看这台装置关键的一次动作。 | 让全场靠自动触发兑现，玩家只在战前负责。 |
| [《背包英雄》](https://store.steampowered.com/app/1970580/Backpack_Hero/)让物件的作用随位置变化。 | 空出来的一列既能隔开两炉，也能让血先到底，试摆时给空列和器物同等反馈。 | 再开一套独立的邻接加攻图。 |
| [《月之魔印》](https://store.steampowered.com/app/3284290/Moonsigil_Atlas/)用能否放得下形状约束出牌。 | 把“留得下这一道空隙吗”当作购买前可以亲手回答的问题。 | 战中旋转试放，争用预警时间。 |
| [《陷阵之志》](https://store.steampowered.com/app/590380/Into_the_Breach/)在回合中预告全部敌袭。 | 只标最迫近的一次后果，开盾会自淹、打断会洒醒对面，就在对应目标预显。 | 回合制的全盘算尽。实时场面必须允许玩家只盯一处。 |
| [《钴蓝核心》](https://store.steampowered.com/app/2179850/Cobalt_Core/)围绕一条轴做瞄准、规避、提前解除威胁。 | 把攻瓶的目标缩成一条来水列，只用满杯与空杯就能改变落点。 | 战中另加移动、瞄准两个动作。 |
| [《斑鸠》发行方介绍](https://www.nicalis.com/games/ikaruga)说明同色来袭可吸收并为反击蓄力。 | 玩家在防御最有价值时，可能宁愿让盾杯继续分流，吃下伤害来接水。 | 再给血染两种颜色或另设切换键。接不接得住由眼前的容器回答。 |
| [世嘉制作人谈《噗哟噗哟通》](https://puyo.sega.jp/puyopuyo%21/producer/004/)说明己方消除能抵掉已预告的干扰，余量送回。 | 另一条路是允许一口抽水在预警中抵掉将到之水。 | 不让每种攻击都互相抵消，保留玩家想接来的水，也警惕攻瓶变成第二层护盾。 |
| [《Lumines Arise》官方玩法指南](https://lumines.game/community/)让扫线按音乐经过已组成的方块，成形与兑现可以分离。 | 让共同可见的水线给两只杯子不同的好时机。摆高一格等于推迟这一拍。 | 扫过就自动触发。过线只改变条件，是否释放仍由人决定。 |
| [《节奏医生》](https://store.steampowered.com/app/774181/Rhythm_Doctor/)在同一个按键上让不同心跳改变预期。 | 新心脏要带来能被听出、想等或故意错开的时机。 | 把准确踩拍设为额外伤害乘区，或惩罚未按。 |
| [《循环英雄》](https://store.steampowered.com/app/1282730/Loop_Hero/)把敌人、建筑和地形放置交给玩家塑造沿途风险。 | 分岔时允许我挑一段带明确来水方向的危险，主动设计下一战要借的东西。 | 另造一套铺路卡组，把人从瓶里拉开。 |
| [Zachtronics《Opus Magnum》](https://www.zachtronics.com/opus-magnum/)鼓励比速度、简洁和紧凑度，并可导出装置演示。 | 战后留一小段自己的水路运作过程，允许玩家欣赏少点两下、空一列、借一次水这些不同的解。 | 把所有成果加权成单一评级，替玩家规定哪一种漂亮。 |

## 实际结果与证据

最值得拿来对打的是两个互斥的直觉。按《噗哟噗哟通》的经验，能在预警里消掉坏事很痛快。按《斑鸠》的经验，能把坏事接成自己的东西更痛快。**Bloodletting 已经有按铃打断和瓶底抽水，我会把新增设计机会让给接水。** [原型同阵复算](audit.md)只证明有局面支撑后一种想象。[新入口演算](../prototypes/index.html#idea)再问接哪一列能否被玩家亲自改变。

## 局限与下一步

共享库截图能核对同屏位置，不能证明读懂速度。外部官方资料能支持以上玩法描述，不能证明用户偏好、数值效果或本作创新的全球唯一性。G-030 另引的补丁页本轮未能独立打开，未把补丁细节用作结论。后续只需拿[两种攻瓶方案](../ideas.md)问同一批玩家想留下哪一次选择。
