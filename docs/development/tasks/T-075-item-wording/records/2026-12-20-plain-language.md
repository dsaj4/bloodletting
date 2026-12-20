---
title: 退潮时分 · 56 件器物效果说明第二版
kind: record
subtype: change-log
status: 已完成
review: 不适用
updated: 2026-12-20
summary: 41 件容器与 15 件圣物的通俗版卡面，每件附一条判读要点，含传递算例、显示和战斗核对。
recent_change: 统一使用伤害和两字词条，重写传递及合并范围，更新两个器物试玩入口并逐件复核。
change_record: docs/development/tasks/T-075-item-wording/task.md
---

# 退潮时分 · 56 件器物效果说明第二版

**[器物试玩](../../T-066-scene-art/records/2026-12-18-ebb-tide-items/demo.html)　·　[有声试玩](../../../../../workspaces/audiovisual-interaction/ui/audio/ebb-tide.html)　·　[26 个两字词条](../../../../../workspaces/gameplay-content/content/lexicon/03-ebb-tide.md)　·　[撰写规范](../../../../../workspaces/gameplay-content/content/wiki/04-item-wording.md)　·　[按编号试摆](../../T-066-scene-art/records/2026-12-18-ebb-tide-items/index.html)**

## 背景与固定输入

用户要求减少器物指代，把有关灯和火的规则写明，统一用“伤害”，卡面词条限两个字。先保证玩法准确、读起来直观，能对仗的句子再对仗。

**本版的处理。** 名称保留意象，效果直接写动作。条件为“改为”时用新值替换原值，标明“额外”时两者相加。合并后，“本次”指一起发动的效果，“每件”分开算，“合计”共用上限。四字说明可以保留为普通短语，例如“基础伤害”只把“伤害”标成词条。

[第一版读稿](2026-12-19-wording.md)保留原文。2026-12-20 在 `codex/first-playable` 的 `8bfb761` 和本地工作稿上接续。输入为[退潮时分器物目录](../../../../../workspaces/gameplay-content/content/locations/ebb-tide.md)、56 张实体卡及已接入血流的试玩。作品仍待审阅，[玩法提案](../../T-073-ebb-tide-changes/task.md)的采纳状态不变。

## 执行过程与登记明细

### 七件器物如何共用“传递”

引航灯自己发动时，获得 4 点护盾。留满让水溢出，最先发动的下游就额外造成 4 点伤害。分流时两侧共用一次机会。战斗里，**小火苗标在此时能获得加成的一方**。在试摆里搜“传递”，可找到四件提供加成的容器和三件改变传递规则的圣物。见[完整释义](plain/transfer-1280.png)与[小窗口](plain/transfer-960.png)。

| 旱鲨牙怎样发动 | 能获得传递吗 | 这次伤害 |
| --- | --- | --- |
| 先点旱鲨牙，仍接着引航灯的溢水 | 能。仍在接水，不能触发断流 | 3 + 4 = **7 点** |
| 先点引航灯，截断旱鲨牙的唯一来水，再点旱鲨牙 | 不能。此时已断流 | **9 点** |
| 让水淋过鱼眼灯镜，旱鲨牙在镜子侧面，已断流 | 能。镜子传递加成，水仍沿原路流 | 9 + 4 = **13 点** |

试摆的三个局面都能在[实录](../../T-066-scene-art/records/2026-12-18-ebb-tide-items/effects/index.html)查到。引航灯重新发动、蓄满并溢水后，才有下一轮机会。分芯剪让两件各拿一次。扑灯蛾满足条件时可以提前重置。

### 逐件读稿

中列是本次交付时的卡面。右列供审核时判断易错之处。点击名称可看占格、出水方向、生效条件、细则和具体搭配。后续以实体卡为准。

#### 传递与断流

| 器物 | 玩家看到的效果 | 核对重点 |
| --- | --- | --- |
| [VSL-0015 · 引航灯](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0015-pilot-lantern.md) | 获得 4 点护盾。传递　下游最先发动的器物额外造成 4 点伤害。 | 4 点护盾归自己。额外的 4 点伤害归先发动的下游。 |
| [VSL-0016 · 旱鲨牙](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0016-dry-shark-fang.md) | 造成 3 点伤害。断流时，改为造成 9 点伤害。 | 有来水时是 3 点。断流后变成 9 点，不能把两者相加。 |
| [VSL-0017 · 船医的提灯](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0017-surgeons-lamp.md) | 回心 2 L。传递　下游最先发动的器物额外获得 5 点护盾。 | 回心和获得护盾发生在两次发动中。 |
| [VSL-0018 · 鲸油长灯](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0018-whale-oil-lamp.md) | 造成 11 点伤害。传递　下游最先发动的器物额外向敌瓶强灌 7 L。 | 自身造成伤害，下游触发强灌。可计入浮标钟的强灌量。 |
| [VSL-0019 · 割影灯](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0019-shadow-lantern.md) | 造成 2 点伤害。传递　将自身基础伤害的 50% 加给下游最先发动的器物。合计最多传递 8 点伤害。 | 按提供加成的一侧计算。和断桅斧合并可传出 8 点，自身伤害不减。 |
| [RLC-0004 · 分芯剪](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0004-wick-shears.md) | 洁净时，受照器物可将同一份加成传递给两个不同的目标。 | 两次必须给不同目标。第二件发动时仍要洁净。 |
| [RLC-0005 · 鱼眼灯镜](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0005-fisheye-mirror.md) | 被溢水淋到时，左右最近的器物也能获得传递加成。水流方向不变。 | 左右可拿加成，水仍沿原路流。左右与下游共用次数。 |
| [RLC-0016 · 扑灯蛾](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0016-wick-moth.md) | 洁净时，敌方击破己方护盾后，受照且已满的器物可再次传递。 | 敌方击破护盾才重置。护盾到期或剥壳消耗都不算。 |
| [VSL-0020 · 哑水雷](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0020-silent-mine.md) | 向敌瓶强灌 12 L。断流时，额外震荡敌方器物 6 L。 | 断流只影响震荡。无论是否断流都强灌 12 L。 |
| [VSL-0021 · 母鹈鹕](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0021-mother-pelican.md) | 造成 4 点伤害。回心 2 L。择食时，改为回心 4 L。 | 红嘴指向未满的一侧时，回心量变成 4 L，伤害不变。 |
| [RLC-0006 · 锯齿船旗](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0006-sawtooth-pennant.md) | 洁净时，受照器物在断流时造成的伤害可穿盾。 | 洁净看圣物，断流看受照目标。两个条件同时满足才穿盾。 |

#### 基础攻防、预警与供血

| 器物 | 玩家看到的效果 | 核对重点 |
| --- | --- | --- |
| [VSL-0022 · 袖叉](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0022-sleeve-fork.md) | 造成 4 点伤害。获得 2 点护盾。 | 分开写伤害和护盾。2 点薄盾可让扑灯蛾更快生效。 |
| [VSL-0023 · 左舵骨](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0023-port-rudder.md) | 获得 6 点护盾。 | 单独发动可备好一次剥壳。固定左斜在属性栏标示。 |
| [VSL-0024 · 投石胆](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0024-sling-stone.md) | 向敌瓶强灌 3 L。震荡敌方器物 3 L。 | 强灌进敌瓶，震荡打向敌方器物。只有后者能打断预警。 |
| [VSL-0025 · 冰鱼鳃](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0025-icefish-gills.md) | 获得 4 点护盾。对敌方施加凝血，流速降低 0.4 L/s，持续 4 秒。 | 护盾给己方，减速给敌方。数值是每秒降低的流量。 |
| [VSL-0026 · 撕帆锯](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0026-sail-ripper.md) | 造成 5 点伤害。对敌方施加割裂，流速提高 0.8 L/s，持续 4 秒。 | 提高敌方流速，会让敌方更早发动，也能让悬钟更早响。 |
| [VSL-0027 · 水手的第二副肺](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0027-sailors-second-lung.md) | 获得 9 点护盾。回心 1 L。敌方有器物正在预警时，改为回心 4 L。 | 按发动前的预警判定。同一次打断预警，仍回心 4 L。 |
| [VSL-0028 · 断桅斧](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0028-broken-mast-axe.md) | 造成 14 点伤害。 | 基础伤害为 14 点。与割影灯合并后，传递不会扣减这 14 点。 |
| [VSL-0029 · 铁棺盖](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0029-iron-coffin-lid.md) | 获得 20 点护盾。 | 20 点是获得量。已有护盾仍计入护盾上限。 |
| [VSL-0030 · 撞船木](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0030-battering-timber.md) | 造成 8 点伤害。向敌瓶强灌 12 L。 | 8 点伤害与 12 L 强灌各自结算。搭配浮标钟共悬钟 4 口。 |
| [VSL-0051 · 催命马刺](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0051-death-spur.md) | 造成 9 点伤害。对己方施加割裂，流速提高 0.8 L/s，持续 4 秒。 | 加速己方。两心罗盘从下次发动起按新流速判断。 |
| [VSL-0052 · 止血索](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0052-tourniquet.md) | 获得 5 点护盾。对己方施加凝血，流速降低 0.4 L/s，持续 4 秒。 | 降低己方流速。能让两心罗盘转向右侧。 |
| [RLC-0017 · 两心罗盘](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0017-twin-heart-compass.md) | 只强化左右两侧最近的器物。己方流速更快，左侧已有的护盾提高 4 点。敌方流速更快，右侧已有的伤害提高 3 点。 | 双方同速时都不强化。原本没有对应效果也不增加。 |

#### 伤害、护盾与剥壳

| 器物 | 玩家看到的效果 | 核对重点 |
| --- | --- | --- |
| [VSL-0031 · 破甲锥](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0031-armor-awl.md) | 造成 3 点伤害。本次造成的伤害全部穿盾。 | 合并后整次直接伤害穿盾。独立的钟声另算。 |
| [VSL-0032 · 吻合钳](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0032-anastomosis-clamp.md) | 造成 2 点伤害。回心 1 L。本次吸血 25%。 | 本次实际扣除敌方 8 L 心血，额外回心 2 L。基础 1 L 另算。 |
| [VSL-0033 · 空心弹](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0033-hollow-shell.md) | 向敌瓶强灌 3 L。本次倒灌 40%。 | 倒灌按抵挡前的伤害算。没有伤害时仍强灌 3 L。 |
| [VSL-0046 · 海蝎弩](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0046-sea-scorpion-crossbow.md) | 造成 2 点伤害。剥壳时，额外造成 8 点伤害。 | 已有 6 点护盾时自动剥壳。总伤害为 2 + 8 = 10 点。 |
| [VSL-0047 · 白瓷寄居蟹](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0047-porcelain-hermit.md) | 获得 6 点护盾。剥壳时，额外悬钟 3 口。 | 通常先看已有护盾。需要软壳胎才能用本次新盾剥壳。 |
| [VSL-0048 · 骨髓匙](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0048-marrow-spoon.md) | 造成 3 点伤害。回心 1 L。剥壳时，额外回心 2 L。 | 剥壳时回心 1 + 2 = 3 L。与海蝎弩合并只付一次盾。 |
| [VSL-0049 · 破冰船首](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0049-icebreaker-prow.md) | 获得 11 点护盾。震荡敌方器物 6 L。剥壳时，额外向敌瓶强灌 10 L。 | 剥壳追加的是强灌，震荡量仍为 6 L。 |
| [VSL-0050 · 鳞贼](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0050-scale-thief.md) | 造成 2 点伤害。本次每有 1 点伤害被敌方挡下，获得 1 点护盾。每件最多获得 8 点护盾。 | 按实际抵挡量计算。穿盾无收益，新盾来不及支付这次剥壳。 |
| [RLC-0015 · 软壳胎](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0015-softshell-embryo.md) | 浸血时，受照器物自动用本次获得的护盾补足剥壳消耗。合计不足 6 点时不消耗护盾。 | 先用已有护盾，再用新盾补足。总共不满 6 点时全部保留。 |

#### 悬钟与敲钟

| 器物 | 玩家看到的效果 | 核对重点 |
| --- | --- | --- |
| [VSL-0034 · 小丧钟](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0034-little-knell.md) | 造成 3 点伤害。悬钟 2 口。 | 只悬钟，不主动敲钟。与投石胆合并可以先挂钟再打断。 |
| [VSL-0035 · 浮标钟](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0035-buoy-bell.md) | 向敌瓶强灌 4 L。本次每强灌满 4 L，悬钟 1 口。 | 含传递与倒灌。强灌共 11 L 时悬钟 2 口。 |
| [VSL-0036 · 守灵人的长椅](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0036-vigil-bench.md) | 获得 12 点护盾。悬钟 4 口。 | 已有悬钟计入敌瓶 5 口上限。护盾单独获得。 |
| [VSL-0037 · 夜巡梆](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0037-watch-clapper.md) | 回心 2 L。敲钟 1 次。 | 敲的是已有的钟。即使无钟，仍回心 2 L。 |
| [VSL-0038 · 拆钟锤](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0038-bell-breaker.md) | 造成 2 点伤害。摘下敌瓶所有悬钟，每口额外造成 2 点伤害。 | 摘掉 4 口额外造成 8 点，合计 10 点。摘钟不敲响。 |
| [RLC-0009 · 鲸须舌套](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0009-baleen-sleeve.md) | 浸血时，受照器物通过震荡敲响的悬钟不会碎。 | 只有震荡打断预警时才保留悬钟。主动敲钟仍会碎钟。 |
| [RLC-0010 · 石像的耳朵](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0010-statues-ear.md) | 洁净且有受照器物已满时，敌方发动器物引起的钟声穿盾。 | 受照一侧要保持蓄满。主动敲钟和震荡引起的钟声不穿盾。 |

#### 底水、抽水与截水

| 器物 | 玩家看到的效果 | 核对重点 |
| --- | --- | --- |
| [VSL-0039 · 舱底手摇泵](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0039-bilge-pump.md) | 抽水 9 L。 | 9 L 是抽水上限。即使底水不足也能发动。 |
| [VSL-0040 · 龙骨风箱](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0040-keel-bellows.md) | 抽水 22 L。获得 5 点护盾。 | 按实抽量下降水位。刚露出水面而开花的圣物留给下一次发动。 |
| [VSL-0041 · 捞尸钩](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0041-salvage-hook.md) | 抽水 3 L。本次每实抽满 1 L，造成 1 点伤害。每件最多造成 8 点伤害。 | 每件单算。实抽 11 L，一件造成 8 点，两件共造成 16 点。 |
| [VSL-0042 · 过船虹吸管](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0042-boarding-siphon.md) | 抽水 8 L。本次实抽多少，就向敌瓶强灌多少。每件最多 12 L，同一份水只计一次。 | 上限相加，水量只算一次。实抽 11 L，配两件也只强灌 11 L。 |
| [VSL-0043 · 接舷钩](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0043-boarding-hook.md) | 获得 5 点护盾。钩住正在预警的敌方器物。目标发动时，将它排出的水引入己瓶，最多 8 L。 | 钩住后仍会受到攻击。若先打断预警，钩子脱落。 |
| [VSL-0044 · 压舱铅](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0044-ballast-lead.md) | 造成 2 点伤害。靠底水蓄满时，本次伤害和强灌量各提高 50%。 | 分别提高伤害和强灌量，再算倒灌，避免重复放大。 |
| [VSL-0045 · 猎潜叉](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0045-diving-harpoon.md) | 造成 3 点伤害。敌方有器物正在吸取底水时，改为造成 8 点伤害。 | 要在敌方取水时发动。尚未开始或已蓄满都只造成 3 点。 |
| [RLC-0014 · 溺童的乳牙](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0014-drowned-milk-tooth.md) | 浸血时，若受照器物抽干己方底水，回心 3 L。 | 既要实际抽走底水，也要抽干。原本空瓶没有收益。 |

#### 位置与开花

| 器物 | 玩家看到的效果 | 核对重点 |
| --- | --- | --- |
| [RLC-0007 · 对枕鸥](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0007-paired-gulls.md) | 洁净时，若对面另有一件已满，发动受照器物可获得 3 点护盾。 | 以圣物为中心看正对面。两侧合并了，就不能互相加盾。 |
| [RLC-0008 · 比目鱼化石](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0008-flatfish-fossil.md) | 洁净时，若同一件器物从至少两个方向受照，已有的伤害提高 4 点。 | 合并后可从多个方向受照。只强化一次，没有伤害就不增加。 |
| [RLC-0011 · 刀叶盐菊](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0011-salt-chrysanthemum.md) | 开花后，最先发动的受照器物额外造成 6 点伤害。 | 先浸血再恢复洁净。每次开花只给先发动的一件加伤害。 |
| [RLC-0012 · 白蟹兰](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0012-white-crab-orchid.md) | 开花后，最先发动的受照器物额外获得 11 点护盾。 | 新盾默认留到下次。软壳胎同时生效时可立即用来剥壳。 |
| [RLC-0013 · 倒挂钟萼](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0013-inverted-bell-sepal.md) | 开花后，最先发动的受照器物额外悬钟 3 口。 | 若这次发动还打断了预警，新挂的钟也会响。 |

#### 绝唱

| 器物 | 玩家看到的效果 | 核对重点 |
| --- | --- | --- |
| [VSL-0053 · 鲸落](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0053-whale-fall.md) | 造成 15 点伤害。绝唱时，改为造成 25 点伤害。 | 心血等于需水量也能绝唱。25 点替换 15 点。 |
| [VSL-0054 · 续命脐带](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0054-lifeline.md) | 造成 2 点伤害。回心 1 L。绝唱时，需水量每满 2 L，额外回心 1 L。 | 只计算本次总需水量。遗嘱放宽门槛，不提高回心量。 |
| [VSL-0055 · 散场号](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0055-last-horn.md) | 造成 2 点伤害。悬钟 2 口。绝唱时，悬钟后敲钟 2 次。 | 先挂再敲。若已挂满 5 口，两次钟声依次造成 5 点、4 点伤害。 |
| [RLC-0018 · 同船人的遗嘱](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0018-shipmates-will.md) | 所有已满的受照器物按合计需水量判定绝唱。 | 已满才计入，合并后不重复计数。只改绝唱条件。 |

### 维护位置

| 位置 | 本轮改动和边界 |
| --- | --- |
| [内容库](../../../../../workspaces/gameplay-content/content/README.md)、[投放表](../../../../../workspaces/gameplay-content/content/locations/ebb-tide.md)、上表的 56 张实体卡 | 逐件改写正文、内容摘要、用途与搭配，其中 36 件另有补充。占格、需水量、出口、池别、价格及数值保留。 |
| [批次词条](../../../../../workspaces/gameplay-content/content/lexicon/03-ebb-tide.md)、[第 04 卷](../../../../../workspaces/gameplay-content/content/wiki/04-item-wording.md) | 32 个词条归为 26 个两字词条。伤害、吸血、倒灌、开花等用同一套动作和单位。合并、靠底水蓄满、基础伤害用普通短语。 |
| [目录读取](../../T-066-scene-art/records/2026-12-18-ebb-tide-items/catalog.cjs)、[原数值表](../../T-066-scene-art/records/2026-12-18-ebb-tide-items/base.cjs)、[检查](../../T-066-scene-art/records/2026-12-18-ebb-tide-items/wording-check.cjs)、[显示](../../T-066-scene-art/records/2026-12-18-ebb-tide-items/wording.js) | 卡面引用与词条分别读取。沿用原数值表。检查旧称、两个汉字、传递方向、单位、条件和精修，供各个界面复用。 |
| [器物版组装](../../T-066-scene-art/records/2026-12-18-ebb-tide-items/build.cjs)、[旧入口显示对照](../../T-066-scene-art/records/2026-12-18-ebb-tide-items/shared-text.cjs)、`signals.js`、`label.js`、`signals.css`、`cabinet.css`、`voyage.js` | 只在器物版统一旧卡入口的 17 条显示、战中提示、背包和试摆说明。保留试摆坐标。旧原型、公共场景、录像和战斗事件原值不改。 |
| [名册](../../T-066-scene-art/records/2026-12-18-ebb-tide-items/index.html)与[实录](../../T-066-scene-art/records/2026-12-18-ebb-tide-items/effects/index.html) | `test.cjs`、`checks.json`、`review.cjs`、`review.html` 同步联动说明。`effects/` 的 `names.cjs`、`states.cjs`、`review.html`、`review.js`、`states.html`、`states.js` 统一片段与状态对看用语。 |
| [战斗比对](../../T-066-scene-art/records/2026-12-18-ebb-tide-items/effects/verify.cjs)、[结果](../../T-066-scene-art/records/2026-12-18-ebb-tide-items/effects/wording-parity.json)、[T-075](../task.md) | 分开核对允许改变的文字和保持原样的数值、位置、输入、结算。任务目录保存检查脚本与本轮界面证据。 |

## 实际结果与证据

**本次同一轮只读复核的版本**　仓库根目录运行 `node workspaces/engineering-tools/tools/check-demo.mjs` 通过。下列为 SHA-256 前 16 位。

| 入口 | 改写前 | 本次通过 | 有声版内嵌的普通版来源 |
| --- | --- | --- | --- |
| 场景 | `9a185be35a0fa1d1` | `9a185be35a0fa1d1` | — |
| 器物 | `c24a8b8455a3f8dd` | `0a07f4c877026fe1` | — |
| 场景有声 | `06d614566ac241da` | `06d614566ac241da` | `9a185be35a0fa1d1` |
| 器物有声 | `4d67269aadb45a22` | `1e83a553c8850489` | `0a07f4c877026fe1` |

- **正文与词条。** 在 T-075 目录执行 [node check.cjs](../check.cjs)，核对 56 件、26 个词条、166 处可点击文字和 33 项精修显示。15 个故意写错的句子和一项四字词条均被拦下。正文、说明、用途、搭配与释义统一检查。旧事件名保留在战报数据中，显示时转为玩家用语。
- **实机。** [python -B check.py --capture --all --audio](../check.py) 在离线 Chrome 上逐件点查普通版 960×540、1280×720 和有声版 1280×720 的试摆词条。普通版 960×540 另逐件核对背包、展开内容和关闭后的选中状态。大窗口及有声版背包抽查。见[海蝎弩试摆](plain/shelf.png)、[背包](plain/bow.png)、[词条](plain/in-game.png)、[鱼眼灯镜试摆](plain/mirror-shelf.png)、[背包](plain/mirror-bag.png)。
- **通关与排版。** [python -B journey.py](../journey.py) 在普通版种子 24 走完 1A 至 8A，四战获胜。在[奖励栏](plain/lens.png)和[工坊](plain/shop.png)的实际字号下，分别用相同布局逐件测量。曾发现割影灯的速读多占一行，缩短后最大用高为 137 / 141、118 / 131 像素。实际点击“伤害”和[强灌](plain/shop-term.png)后返回，选择和金币未变。见[战中画面](plain/fire.png)、[路线与测量](plain/journey.json)、[四战战报](plain/journey-battle.json)。
- **玩法。** 器物目录执行 `node test.cjs`，通过 56 件、14 组联动及 100 个奖励和工坊种子。改写前后剔除显示文字的参数摘要一致。执行 `node effects/verify.cjs --check` 与原存档逐场比较，432 场、25,639 条事件和 2,455 次输入一致，战斗摘要 `b9035c6fca4869e4`。
- **其他展示。** `node review.cjs --check` 核对 56 件和 10 组试摆。`node effects/review.cjs --check` 重放 60 段原输入，涵盖 56 件、4 组对照、18 组状态对看、3,082 帧。两个窗口尺寸逐一切换 60 段字幕和 18 组状态说明，均与稿件相符，未见文字溢出。

## 局限与下一步

- 以上为文案、界面与逻辑复核。432 场对比覆盖 41 件容器的发动，其中 4 种圣物实际生效。其余圣物另用联动断言和已有实录核对。未让新玩家盲读，也未重新评价平衡。
- `npm run check` 改写前后均为 27 项通过、6 项失败。另在隔离目录用原 16 份输入和加入本批暂存内容后的版本分别运行并行工具测试，均为相同 6 项受规则 02 待审阅影响。暂存版文案专项通过。保留原审阅状态。旧批次原卡、提案、历史记录和录像中的旧文字保留。
- 本机普通与有声试玩已重组。它们包含其他任务未入库的场景、声音和原型，继续保存在本地，提交保留文案、接入与检查源件、名册及验证记录。仅检出本次提交无法重建整个试玩。
