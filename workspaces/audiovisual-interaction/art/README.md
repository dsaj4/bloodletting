---
title: Bloodletting · 美术工作区
kind: index
subtype: section
status: 生效
review: 待审阅
summary: 从一页美术基准进入对象查询、可编辑源件、回放、战前母版和历史归档。
recent_change: 按任务目的重排入口，撤下战前风格卡与旧出图简报的默认推荐。
updated: 2026-12-15
change_record: docs/development/tasks/T-060-art-baseline/records/2026-12-15-art.md
---

# Bloodletting 美术工作区

**先读[美术基准](baseline.md)，再按对象查源件、约束和验收画面。历史稿只在复查对应阶段时读取。**

```powershell
npm run --silent art
npm run --silent art -- cards
npm run --silent art -- ward
npm run --silent art -- VSL-0002 --json
```

查场景用 `scene`、`enemy`、`hands`。查实体用 `glass`、`heart`、`vessels`、`relic`。查动作与效果用 `flow`、`seal`、`bone`、`ward`、`claw`。召唤物本体单查 `creature`。

| 要做什么 | 读这里 |
| --- | --- |
| 看已确认画面 | [整桌](combat-atlas/plates/duel.png) · [八页图录](combat-atlas/index.html) · [五段合辑](combat-atlas/reel.mp4) · [分层规格](combat-rendering.md) |
| 改一项资产 | [改稿与核验](agent-workflow.md) · [对象登记](assets.json) · [图录说明](combat-atlas/README.md) |
| 查战前限定构图 | [战前灰度母版](composition/README.md)只用于战前同构图比较 |
| 找画面依据 | [六款实机卡](reference-cards/README.md) · [扩展参考](../../gameplay-content/content/visual-references/README.md) · [UI 灰度研究](../../../explorations/EXP-007-ui-wireframes/README.md) |
| 追溯早期选择 | [历史归档、替代项与缺件](archive/README.md) · [仪式桌设计沿革](../../../explorations/EXP-008-ritual-table/README.md) |

[视听工作区](../README.md) · [本次登记](../../../docs/development/tasks/T-060-art-baseline/task.md)
