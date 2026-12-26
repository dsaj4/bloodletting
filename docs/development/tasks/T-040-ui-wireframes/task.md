---
id: T-040
title: 六款实机的 UI 灰度还原与双瓶界面更新探索
kind: record
subtype: task
status: 已完成
review: 不适用
owner: 美术设计
updated: 2026-12-13
stage: 灰度结构稿及试排交付，待用户审阅
summary: 以六款实机不同操作阶段的布局为依据，绘制灰度结构稿，试排 Bloodletting 的整备、战斗与回看。
recent_change: 交付 24 张实机结构稿、3 张现版复查与 18 张试排和回看 SVG，完成桌面和窄屏检查。
change_record: docs/development/tasks/T-040-ui-wireframes/task.md
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 及本地 T-039、T-038 成果
branch: codex/first-playable
---

# T-040 六款实机的 UI 灰度还原与双瓶界面更新探索

## 目标与范围

从用户指定六款的录像中提取布局、信息优先级和动作前后的变化，画成可编辑灰度稿。以现有双瓶试玩为参照，构思可对照的更新方案。只交付研究与审阅用切片，现行母版、规则和原型不改。

## 输入与依赖

[六款实机卡](../../../../workspaces/audiovisual-interaction/art/reference-cards/README.md) · [第一幕原型](../../../../prototypes/first-playable/README.md) · [战前母版](../../../../workspaces/audiovisual-interaction/art/composition/README.md) · [战斗契约](../../../../workspaces/gameplay-content/rules/07-combat-information-and-interaction-contract.md) · [固定战局](../T-034-astra63-retry/B05.json) · [EXP-006](../../../../explorations/EXP-006-ui-directions/README.md)

## 完成条件与进度

- [x] 六款分阶段灰度稿可回到相应实机与时间。
- [x] 对照当前 UI，说明可取的做法、约束与风险。
- [x] 按相同战局检查设计改动，验证独立源件和离线阅读。

## 过程记录

- 2026-12-13 确认当前工作树有大量既有改动，新增探索在独立目录内完成。
- 复用 T-039 录影片源与 24 个采样点，用视频理解工具复看相邻时间窗。重点为古神 13:51–13:55、FLASK 03:07.8–03:09.8、地牢羁旅 35:47–35:56、小丑牌 08:41.3–08:49、邪恶冥刻 00:58–01:09、菇域幽城 P1 03:39–03:43。时间窗用于理解变化，具体稿件的原帧时间见阅读页。原型另查整备、预警和战报三张实机图。
- [EXP-007](../../../../explorations/EXP-007-ui-wireframes/README.md) · [离线对照](../../../../explorations/EXP-007-ui-wireframes/index.html) · [六款总览](../../../../explorations/EXP-007-ui-wireframes/overview.png) · [4.8 秒试排](../../../../explorations/EXP-007-ui-wireframes/trial.png)。在任务和探索入口各加导航，未修改原型、规则、构图或参考卡。
- 六款各四稿、现有原型三稿、B05 八个时刻、七张只替换底栏的对照与三张事件回看共 45 张。未复用外部游戏图案，SVG 不含位图。原帧只在审阅页并排与叠合时加载。
- 从项目根运行 `node explorations/EXP-007-ui-wireframes/build.mjs` 生成 SVG，加 `--check` 检查数据与图面一致性。修改构图请优先改生成源，直接编辑单张 SVG 后重新生成会覆盖手工改动。可用 [previews.py](previews.py) 在本机 Edge 重新截取两份 PNG。
- [verify.py](verify.py) 以 Python、Playwright 和 Edge 核验 SVG 结构、组名、成对图层、入口链接、图像比例、叠合滑杆、放大、切换、事件回亮和刷新。1366 与 390 CSS 像素宽均通过，未做真机触控或玩家读图测试。7 对稿件底栏以外图形相同。
- `npm run map -- --kind record` 与 `npm run map -- --kind proposal` 可查本任务与本次探索。试排只涉及固定战局，没有实现新的游戏逻辑，未提交、合并或推送。
- 最终检查通过。45 张 SVG 与源数据一致，`npm run check` 的文档、脚本、美术检查与 29 项测试全部通过。
