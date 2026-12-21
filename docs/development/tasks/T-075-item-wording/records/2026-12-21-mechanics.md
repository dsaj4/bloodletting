---
title: 退潮时分 · 器物效果说明第三版
kind: record
subtype: change-log
status: 已完成
review: 不适用
updated: 2026-12-21
summary: 56 件器物卡面连读，重点核对铜钟、开花、破壳和活水的动作、触发、结果和例外。
recent_change: 修改 33 张实体卡，其中 18 件改动效果正文。补充联查、第三版界面和结算检查。
change_record: docs/development/tasks/T-075-item-wording/task.md
---

# 退潮时分 · 器物效果说明第三版

**[普通试玩](../../T-066-scene-art/records/2026-12-18-ebb-tide-items/demo.html)　·　[有声试玩](../../../../../workspaces/audiovisual-interaction/ui/audio/ebb-tide.html)　·　[29 个两字词条](../../../../../workspaces/gameplay-content/content/lexicon/03-ebb-tide.md)　·　[说明写法](../../../../../workspaces/gameplay-content/content/wiki/04-item-wording.md)　·　[按编号试摆](../../T-066-scene-art/records/2026-12-18-ebb-tide-items/index.html)**

## 背景与固定输入

用户希望新机制先从基本动作讲起，再把对象、触发条件、结果和变化顺序讲清。名称优先考虑破壳或破茧，以及活水。若说明无法简洁准确，再考虑调整设计。

本轮保留全部数值和玩法。33 张实体卡有修订，其中 18 件改动正文。另有 15 件只修正搭配或补充说明。其余 23 件复核后保留。以下逐件稿反映本次交付，后续以实体卡和批次词条为准。

2026-12-21，分支 `codex/first-playable`，起点 `1d50005` 与本地器物版 `0a07f4c877026fe1`。保留[第二版读稿](2026-12-20-plain-language.md)、录像及原始战报。[待决定的玩法](../../T-073-ebb-tide-changes/task.md)仍由用户决定。

## 执行过程与登记明细

### 从一件小丧钟开始

**[小丧钟](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0034-little-knell.md)**　造成 3 点伤害。在敌瓶悬钟 2 口。

点一次“悬钟”就能读完前三行。拿到[夜巡梆](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0037-watch-clapper.md)时，可以从“敲钟”查到同一套规则。[看小丧钟卡面](mechanics/bell-1280.png)　·　[看夜巡梆卡面](mechanics/clapper-1280.png)

| 词条 | 展开释义 |
| --- | --- |
| 悬钟 | 在敌瓶挂上指定数量的铜钟。 |
| 铜钟 | 挂在瓶上的标记，每瓶最多 5 口。瓶中器物每发动一次，触发一次钟声。 |
| 钟声 | 瓶中有几口钟，该方就受到几点伤害。随后移除 1 口钟。 |
| 敲钟 | 立即敲响敌瓶的铜钟。无钟时无效。 |

**敌瓶已有 4 口钟，下一步怎么选？** 假定双方均无护盾，且每行从同一局面出发。

| 做什么 | 当下的结果 | 敌瓶还剩 |
| --- | --- | --- |
| 发动小丧钟 | 直接造成 3 点伤害。只能多挂 1 口，暂时不响 | 5 口 |
| 等敌方发动器物 | 敌方先完成发动，然后钟声造成 4 点伤害 | 3 口 |
| 发动夜巡梆 | 回心 2 L，立刻敲钟，钟声造成 4 点伤害 | 3 口 |
| 发动[拆钟锤](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0038-bell-breaker.md) | 原有 2 点伤害，摘下 4 口再加 8 点，共 10 点。没有钟声 | 0 口 |
| 发动正在绝唱的[散场号](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0055-last-horn.md) | 直接造成 2 点伤害。先挂到 5 口，再连敲两次，钟声分别造成 5 点和 4 点伤害 | 3 口 |

[鲸须舌套](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0009-baleen-sleeve.md)和[石像的耳朵](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0010-statues-ear.md)分别改变“是否移除”和“钟声能否穿盾”。前者只看震荡造成的敲钟，后者只看敌方发动器物引起的钟声。两者都有自己的生效条件。

### 同一朵花的三种情况

**[倒挂钟萼](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0013-inverted-bell-sepal.md)**　底水淹没时含苞，完全离水时开花。最先发动的受照器物在敌瓶悬钟 3 口。

| 词条 | 展开释义 |
| --- | --- |
| 含苞 | 底水须淹到圣物顶端。只从上方淋水无效。凋谢后要重新淹没。 |
| 开花 | 含苞后，完全离水时开花。再沾水会合拢，离水后重开。加成生效一次就凋谢。 |

- **只从上面淋水。** 底水从未淹到顶端，花不会含苞。
- **开花后又沾水。** 若还没拿过加成，花暂时合拢。完全离水后重开。
- **已经拿过加成。** 这朵花凋谢。另一件受照器物紧接着发动，也不会再得一份。必须让底水重新淹没，再等它完全离水。

[刀叶盐菊](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0011-salt-chrysanthemum.md)、[白蟹兰](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0012-white-crab-orchid.md)和倒挂钟萼用同一组条件。倒挂钟萼两套机制相接，可在同一件上分别点[开花](mechanics/bloom-1280.png)与[悬钟](mechanics/calyx-1280.png)。若先让受照的投石胆发动，先在敌瓶挂上 3 口，再看震荡是否把已满的目标震至未满。若敌瓶原本无钟、成功震落且没有留钟效果，钟声会造成 3 点伤害，剩 2 口。

### 两个名称的处理

- **破壳。** 护盾像外壳，破壳消耗护盾。“破壳”也和寄居蟹、软壳胎的意象相合。[海蝎弩](mechanics/shelf.png)仍需已有 6 点护盾，合并后只付一次。新盾能否补差看软壳胎。
- **活水。** 名称指水的来源。“来水已停”另写在卡上。[旱鲨牙](mechanics/water-1280.png)还在接水时基础伤害为 3 点。靠活水蓄满、来水停下后是 9 点。靠底水蓄满不能触发。

### 56 件卡面连读

正文有改动的 18 件用粗体标出。点击名称可查单件细则与搭配。

#### 钟的数量、触发与例外

| 编号 | 器物 | 玩家看到的效果 |
| --- | --- | --- |
| VSL-0034 | **[小丧钟](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0034-little-knell.md)** | 造成 3 点伤害。在敌瓶悬钟 2 口。 |
| VSL-0035 | **[浮标钟](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0035-buoy-bell.md)** | 向敌瓶强灌 4 L。本次每强灌满 4 L，在敌瓶悬钟 1 口。 |
| VSL-0036 | **[守灵人的长椅](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0036-vigil-bench.md)** | 获得 12 点护盾。在敌瓶悬钟 4 口。 |
| VSL-0037 | [夜巡梆](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0037-watch-clapper.md) | 回心 2 L。敲钟 1 次。 |
| VSL-0038 | **[拆钟锤](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0038-bell-breaker.md)** | 造成 2 点伤害。摘下敌瓶所有铜钟，不触发钟声。每口额外造成 2 点伤害。 |
| VSL-0055 | **[散场号](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0055-last-horn.md)** | 造成 2 点伤害。在敌瓶悬钟 2 口。绝唱时，悬钟后敲钟 2 次。 |
| VSL-0024 | [投石胆](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0024-sling-stone.md) | 向敌瓶强灌 3 L。震荡敌方器物 3 L。 |
| RLC-0009 | **[鲸须舌套](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0009-baleen-sleeve.md)** | 浸血时，若受照器物因震荡而敲钟，钟响后不移除铜钟。 |
| RLC-0010 | **[石像的耳朵](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0010-statues-ear.md)** | 洁净且有受照器物已满时，敌方发动器物触发的钟声可穿盾。 |

#### 开花与底水

| 编号 | 器物 | 玩家看到的效果 |
| --- | --- | --- |
| RLC-0011 | **[刀叶盐菊](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0011-salt-chrysanthemum.md)** | 底水淹没时含苞，完全离水时开花。最先发动的受照器物额外造成 6 点伤害。 |
| RLC-0012 | **[白蟹兰](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0012-white-crab-orchid.md)** | 底水淹没时含苞，完全离水时开花。最先发动的受照器物额外获得 11 点护盾。 |
| RLC-0013 | **[倒挂钟萼](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0013-inverted-bell-sepal.md)** | 底水淹没时含苞，完全离水时开花。最先发动的受照器物在敌瓶悬钟 3 口。 |
| VSL-0039 | [舱底手摇泵](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0039-bilge-pump.md) | 抽水 9 L。 |
| VSL-0040 | [龙骨风箱](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0040-keel-bellows.md) | 抽水 22 L。获得 5 点护盾。 |
| VSL-0041 | [捞尸钩](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0041-salvage-hook.md) | 抽水 3 L。本次每实抽满 1 L，造成 1 点伤害。每件最多造成 8 点伤害。 |
| VSL-0042 | [过船虹吸管](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0042-boarding-siphon.md) | 抽水 8 L。本次实抽多少，就向敌瓶强灌多少。每件最多 12 L，同一份水只计一次。 |
| VSL-0043 | [接舷钩](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0043-boarding-hook.md) | 获得 5 点护盾。钩住正在预警的敌方器物。目标发动时，将它排出的水引入己瓶，最多 8 L。 |
| VSL-0044 | [压舱铅](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0044-ballast-lead.md) | 造成 2 点伤害。靠底水蓄满时，本次伤害和强灌量各提高 50%。 |
| VSL-0045 | [猎潜叉](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0045-diving-harpoon.md) | 造成 3 点伤害。敌方有器物正在吸取底水时，改为造成 8 点伤害。 |
| RLC-0014 | [溺童的乳牙](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0014-drowned-milk-tooth.md) | 浸血时，若受照器物抽干己方底水，回心 3 L。 |

#### 破壳与护盾

| 编号 | 器物 | 玩家看到的效果 |
| --- | --- | --- |
| VSL-0046 | **[海蝎弩](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0046-sea-scorpion-crossbow.md)** | 造成 2 点伤害。破壳时，额外造成 8 点伤害。 |
| VSL-0047 | **[白瓷寄居蟹](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0047-porcelain-hermit.md)** | 获得 6 点护盾。破壳时，在敌瓶悬钟 3 口。 |
| VSL-0048 | **[骨髓匙](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0048-marrow-spoon.md)** | 造成 3 点伤害。回心 1 L。破壳时，额外回心 2 L。 |
| VSL-0049 | **[破冰船首](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0049-icebreaker-prow.md)** | 获得 11 点护盾。震荡敌方器物 6 L。破壳时，额外向敌瓶强灌 10 L。 |
| VSL-0050 | [鳞贼](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0050-scale-thief.md) | 造成 2 点伤害。本次每有 1 点伤害被敌方挡下，获得 1 点护盾。每件最多获得 8 点护盾。 |
| RLC-0015 | **[软壳胎](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0015-softshell-embryo.md)** | 浸血时，受照器物自动用本次获得的护盾补足破壳消耗。合计不足 6 点时不消耗护盾。 |
| VSL-0022 | [袖叉](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0022-sleeve-fork.md) | 造成 4 点伤害。获得 2 点护盾。 |
| VSL-0023 | [左舵骨](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0023-port-rudder.md) | 获得 6 点护盾。 |
| VSL-0029 | [铁棺盖](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0029-iron-coffin-lid.md) | 获得 20 点护盾。 |

#### 活水与传递

| 编号 | 器物 | 玩家看到的效果 |
| --- | --- | --- |
| VSL-0015 | [引航灯](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0015-pilot-lantern.md) | 获得 4 点护盾。传递　下游最先发动的器物额外造成 4 点伤害。 |
| VSL-0016 | **[旱鲨牙](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0016-dry-shark-fang.md)** | 造成 3 点伤害。靠活水蓄满后，若来水已停，改为造成 9 点伤害。 |
| VSL-0017 | [船医的提灯](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0017-surgeons-lamp.md) | 回心 2 L。传递　下游最先发动的器物额外获得 5 点护盾。 |
| VSL-0018 | [鲸油长灯](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0018-whale-oil-lamp.md) | 造成 11 点伤害。传递　下游最先发动的器物额外向敌瓶强灌 7 L。 |
| VSL-0019 | [割影灯](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0019-shadow-lantern.md) | 造成 2 点伤害。传递　将自身基础伤害的 50% 加给下游最先发动的器物。合计最多传递 8 点伤害。 |
| VSL-0020 | **[哑水雷](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0020-silent-mine.md)** | 向敌瓶强灌 12 L。靠活水蓄满后，若来水已停，额外震荡敌方器物 6 L。 |
| VSL-0021 | [母鹈鹕](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0021-mother-pelican.md) | 造成 4 点伤害。回心 2 L。择食时，改为回心 4 L。 |
| RLC-0004 | [分芯剪](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0004-wick-shears.md) | 洁净时，受照器物可将同一份加成传递给两个不同的目标。 |
| RLC-0005 | [鱼眼灯镜](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0005-fisheye-mirror.md) | 被溢水淋到时，左右最近的器物也能获得传递加成。水流方向不变。 |
| RLC-0006 | **[锯齿船旗](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0006-sawtooth-pennant.md)** | 洁净时，若受照器物靠活水蓄满且来水已停，本次伤害可穿盾。 |
| RLC-0016 | [扑灯蛾](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0016-wick-moth.md) | 洁净时，敌方击破己方护盾后，受照且已满的器物可再次传递。 |

#### 伤害、流速、受照与绝唱

| 编号 | 器物 | 玩家看到的效果 |
| --- | --- | --- |
| VSL-0025 | [冰鱼鳃](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0025-icefish-gills.md) | 获得 4 点护盾。对敌方施加凝血，流速降低 0.4 L/s，持续 4 秒。 |
| VSL-0026 | [撕帆锯](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0026-sail-ripper.md) | 造成 5 点伤害。对敌方施加割裂，流速提高 0.8 L/s，持续 4 秒。 |
| VSL-0027 | [水手的第二副肺](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0027-sailors-second-lung.md) | 获得 9 点护盾。回心 1 L。敌方有器物正在预警时，改为回心 4 L。 |
| VSL-0028 | [断桅斧](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0028-broken-mast-axe.md) | 造成 14 点伤害。 |
| VSL-0030 | [撞船木](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0030-battering-timber.md) | 造成 8 点伤害。向敌瓶强灌 12 L。 |
| VSL-0031 | [破甲锥](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0031-armor-awl.md) | 造成 3 点伤害。本次造成的伤害全部穿盾。 |
| VSL-0032 | [吻合钳](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0032-anastomosis-clamp.md) | 造成 2 点伤害。回心 1 L。本次吸血 25%。 |
| VSL-0033 | [空心弹](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0033-hollow-shell.md) | 向敌瓶强灌 3 L。本次倒灌 40%。 |
| VSL-0051 | [催命马刺](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0051-death-spur.md) | 造成 9 点伤害。对己方施加割裂，流速提高 0.8 L/s，持续 4 秒。 |
| VSL-0052 | [止血索](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0052-tourniquet.md) | 获得 5 点护盾。对己方施加凝血，流速降低 0.4 L/s，持续 4 秒。 |
| VSL-0053 | [鲸落](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0053-whale-fall.md) | 造成 15 点伤害。绝唱时，改为造成 25 点伤害。 |
| VSL-0054 | [续命脐带](../../../../../workspaces/gameplay-content/content/items/vessels/VSL-0054-lifeline.md) | 造成 2 点伤害。回心 1 L。绝唱时，需水量每满 2 L，额外回心 1 L。 |
| RLC-0007 | [对枕鸥](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0007-paired-gulls.md) | 洁净时，若对面另有一件已满，发动受照器物可获得 3 点护盾。 |
| RLC-0008 | [比目鱼化石](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0008-flatfish-fossil.md) | 洁净时，若同一件器物从至少两个方向受照，已有的伤害提高 4 点。 |
| RLC-0017 | [两心罗盘](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0017-twin-heart-compass.md) | 只强化左右两侧最近的器物。己方流速更快，左侧已有的护盾提高 4 点。敌方流速更快，右侧已有的伤害提高 3 点。 |
| RLC-0018 | [同船人的遗嘱](../../../../../workspaces/gameplay-content/content/items/relics/RLC-0018-shipmates-will.md) | 所有已满的受照器物按合计需水量判定绝唱。 |

### 文件与职责

| 位置 | 本轮处理 |
| --- | --- |
| 上表的实体卡、[内容库入口](../../../../../workspaces/gameplay-content/content/README.md)和[投放表](../../../../../workspaces/gameplay-content/content/locations/ebb-tide.md) | 逐一复核 56 件。改动 33 张卡，其中 22 件更新搭配，14 件更新细则，范围有交叉。投放表同步用途，池别、投放、价格和几何参数不变。 |
| [词条表](../../../../../workspaces/gameplay-content/content/lexicon/03-ebb-tide.md)和[作者指南](../../../../../workspaces/gameplay-content/content/wiki/04-item-wording.md) | 新增铜钟、钟声、含苞。加粗关联词时自动带出释义。作者先写基本动作，再检查标记归属、触发、消耗及例外。 |
| [读取器](../../T-066-scene-art/records/2026-12-18-ebb-tide-items/catalog.cjs)、`wording.js`、`wording-check.cjs`、`cabinet.js`、`cabinet.css` | 读取关联词，拒绝缺项和循环引用。试摆与详情按需联查、去重。换词或搜索不会改变实际结算。紧凑窗口下让标题与图标并排。有 5 个或更多词条时加宽详情框。 |
| `label.js`、`signals.js`、`shared-text.cjs`、`voyage.js` | 同步背包、战中、旧卡入口提示和试摆。战中显示钟声伤害与余数。战中查看花朵时显示开合状态与照射数量。加成生效后提示花已凋谢。 |
| [试摆名册](../../T-066-scene-art/records/2026-12-18-ebb-tide-items/index.html)和[实录字幕](../../T-066-scene-art/records/2026-12-18-ebb-tide-items/effects/index.html) | `review.cjs`、`review.html`、`effects/names.cjs`、`effects/states.cjs` 对齐第三版文字。原始录像和历史截图保留。 |
| [联动检查](../../T-066-scene-art/records/2026-12-18-ebb-tide-items/test.cjs)、`checks.json`、`effects/verify.cjs`、[战斗对照](../../T-066-scene-art/records/2026-12-18-ebb-tide-items/effects/wording-parity.json) | 增加连续钟声、护盾全挡、合并触发、花开合与活水来源等测试。保留原战斗摘要。 |

## 实际结果与证据

- 在 T-075 下运行 [node check.cjs](../check.cjs)，通过 56 件、29 个两字词条、175 处可查文字、33 项精修。拦截 28 个错误句和 1 个四字词条。
- 在器物目录运行 `node test.cjs`，通过 17 组联动、100 个工坊及奖励种子。运行 `node effects/verify.cjs --check`，432 场、25,639 条事件、2,455 次输入与存档逐项相同。另对照第二版卡表，除说明、搭配和用途等文字外的字段一致。
- `node review.cjs --check` 与 `node effects/review.cjs --check` 核对 56 件、10 组试摆、60 段实录、4 组对照、18 组状态、3,082 帧。两个窗口尺寸分别切换 60 段文字、18 组说明，未见文字溢出。
- [python -B check.py --capture --all --audio](../check.py) 在离线 Chrome 逐件检查 960×540 和 1280×720 的普通版试摆及 1280×720 的有声版试摆。普通版小窗口逐件打开背包详情，比对正文、关联词条、补充说明和返回后的选择。另抽查普通版大窗口和有声版背包。小窗口逐件实点发现刀叶盐菊和白蟹兰各多出 7 像素。把加宽详情的条件调到 5 个词条后，用两种窗口逐件重建并打开独立弹窗，56 件均能完整显示。见[小丧钟](mechanics/bell-960.png)、[倒挂钟萼](mechanics/bloom-960.png)、[铜钟详情](mechanics/bag-VSL-0034.png)、[花与钟的详情](mechanics/bag-RLC-0013.png)、[震荡与钟声](mechanics/quake-960.png)。
- [python -B combat.py](../combat.py) 进入两场实际战斗。[钟声战报](mechanics/combat-bell.png)显示“悬钟 2 口”“钟声 2 点 · 剩 1 口”。[右键查看白蟹兰](mechanics/combat-bloom.png)显示“已开花　照射 1 件”。受照器物发动后获得 11 点护盾，战报提示“花已凋谢”。见[战中文字](mechanics/combat.json)。
- [python -B journey.py](../journey.py) 复核普通版种子 24，1A 至 8A 四战获胜。按实际布局分别测了 56 件的[奖励](mechanics/lens.png)和[工坊](mechanics/shop.png)文案，最高占用 137 / 141 和 118 / 131 像素。实点“伤害”与[强灌](mechanics/shop-term.png)后返回，选择和金币保持不变。见[通关及测量](mechanics/journey.json)、[四战战报](mechanics/journey-battle.json)。
- 在根目录执行 `node workspaces/engineering-tools/tools/check-demo.mjs`，四入口同一次只读复核通过。以下为 SHA-256 的前 16 位。

| 入口 | 开工时 | 本次通过 | 有声版对应来源 |
| --- | --- | --- | --- |
| 公共场景 | `9a185be35a0fa1d1` | `9a185be35a0fa1d1` | — |
| 器物 | `0a07f4c877026fe1` | `793d49a5d4ecf198` | — |
| 场景有声 | `06d614566ac241da` | `06d614566ac241da` | `9a185be35a0fa1d1` |
| 器物有声 | `1e83a553c8850489` | `2a816bddc04443e0` | `793d49a5d4ecf198` |

## 局限与下一步

- 规则与战斗源件未动。旧称仅保留在旧稿、录像、兼容旧战报的事件名及转换代码中。战斗对比覆盖 41 件容器的发动，4 种圣物在这组模拟中生效。其余圣物另有联动断言和实录。尚未进行新玩家盲读。
- 普通和有声器物版保存在本机。两份试玩包含其他任务尚未入库的场景和声音，沿用上轮的本地保存方式。本次提交只含本任务源件、名册、记录和证据。
- 全仓 `npm run check` 改前和改后均为 27 项通过，6 项受规则 02 待审阅影响。用相同的 16 份并行测试输入隔离复测，加入本次提交前后失败一致。原审阅状态保留。
