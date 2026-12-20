---
id: T-075
title: 退潮时分 · 器物效果说明与词条
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 内容设计总管
updated: 2026-12-20
stage: 第二版成稿，普通与有声器物版已核对，待用户审阅
summary: 退潮时分 56 件器物的两字词条、通俗说明、显示接入和实机验证。
recent_change: 第二版逐件校对完成，补全传递和合并读法，复测 56 件的试摆、背包、奖励与工坊显示。
change_record: docs/development/tasks/T-075-item-wording/records/2026-12-20-plain-language.md
baseline: 8bfb761da2d1f5f8ba52184d9be70ebd1b63597a 加本地退潮时分器物版 c24a8b8455a3f8dd
branch: codex/first-playable
---

# T-075 退潮时分 · 器物效果说明与词条

## 目标与范围

用户希望器物说明精炼、可复用，参照《背包乱斗》和《杀戮尖塔》。工作范围为退潮时分的器物卡面、批次词条、撰写规范及各处实际显示。保留物品数值、战斗行为、掉落、原画与声音。原型源件、旧批次实体卡和 T-073 的决定不在本次改动内。

## 输入与依赖

- [器物效果说明规范](../../../../workspaces/gameplay-content/content/wiki/04-item-wording.md)、[第二版逐件读稿与检查](records/2026-12-20-plain-language.md)及[第一版记录](records/2026-12-19-wording.md)。
- [器物目录](../../../../workspaces/gameplay-content/content/locations/ebb-tide.md)和[批次词条](../../../../workspaces/gameplay-content/content/lexicon/03-ebb-tide.md)、[器物试玩版](../T-066-scene-art/records/2026-12-18-ebb-tide-items/README.md)以及[有声版](../../../../workspaces/audiovisual-interaction/ui/audio/README.md)。
- 原版编译器依赖效果句子中的中文顺序提取基础数值。先锁定 56 件的非文案字段，再改写说明并核对。

## 完成条件与进度

- [x] 提供可给作者和审核者重复使用的句式、词条、判例和退回标准。
- [x] 逐一检查容器、圣物，核对实机的目标、时机、上限、单位与合并范围。
- [x] 更新普通和有声器物版，检查游戏中的实际文字和同场景的触发结果。

## 过程记录

2026-12-19　开始前已核对 Git 工作树、现有整局与有声版的组装结果。在本地工作副本执行。

2026-12-19　完成 41 件容器和 15 件圣物的卡面、32 个词条和普通／有声试玩显示，保留原逻辑及原录像。详见[本轮记录](records/2026-12-19-wording.md)。等待用户审阅。

交接版本由仓库根目录的 `node workspaces/engineering-tools/tools/check-demo.mjs` 同次核对通过。场景 `6d3545fd3e1ea089`、器物 `cee0c910164c6afd`、场景有声 `e83108379a29e5f6`、器物有声 `58c68950e7ed6df4`。上游场景继续迭代，下一次重组需同时更新器物版、`effects/wording-parity.json` 及两份声音派生。未写入公共场景源件。交接时复核发现公共场景已更新至 `0bd4030de566ba00`，四份一致性检查需待重组后再跑。本轮器物版与其有声版互相匹配。

### 2026-12-20　通俗说明第二版

12:36（本地时间）已通过 Codex 向 T-076 开发总控对话发送开工通知。在 `codex/first-playable` 的 `D:/bloodletting` 接续，输入 `8bfb761` 加本地工作稿。场景、器物、场景有声、器物有声分别为 `9a185be35a0fa1d1`、`c24a8b8455a3f8dd`、`06d614566ac241da`、`4d67269aadb45a22`。本轮改 56 张器物卡、词条和撰写指南、内容目录、器物版文案接入、名册及本任务记录。器物及有声器物版重新派生，保留场景源件、血流、固定试玩与战斗机制。

- [x] 统一指代，补足传递规则，把攻击量写作伤害，词条统一两字。
- [x] 逐件核验正文、搭配、词条和生效条件，复测有声及普通器物版。

[第二版逐件稿与验证记录](records/2026-12-20-plain-language.md)列出全部 56 件及各自的判读要点。26 个两字词条、普通版全程与有声版查词复核通过。仓库根目录四入口只读复核通过，器物 `0a07f4c877026fe1`、器物有声 `1e83a553c8850489`。场景和场景有声摘要不变。主工作区的两个器物试玩成品含其他任务的本地输入，保留在原位。未改公共场景、音频源件、战斗或规则。全仓原有 6 项并行测试仍受规则 02 审阅状态影响。

本批交接以含本页的 T-075 本地提交为准。等待用户审阅文字。若继续修订，由实体卡或批次词条改起，再复核派生显示及战斗比对。
