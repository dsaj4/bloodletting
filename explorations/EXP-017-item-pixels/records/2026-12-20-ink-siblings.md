---
title: 母鹈鹕、双钟与双灯 · 同瓶重构
kind: record
subtype: review-board
status: 已完成
review: 不适用
updated: 2026-12-20
summary: 在五器功能复测后重构浮标钟、船医的提灯、母鹈鹕，检查同族辨识、择食、转向和实战回放。
recent_change: 三件新增 26 个分件，同瓶复测双钟、双灯与择食方向，八件共用原寸和干湿逐档检查。
change_record: docs/development/tasks/T-079-item-pixels/task.md
---

# 母鹈鹕、双钟与双灯 · 同瓶重构

[离线开战](../prototypes/ink-depth/series/index.html)　·　[八件审图](ink-eight.png)　·　[同格实寸](ink-siblings-grid.png)　·　[实战](ink-siblings-live.png)　·　[转向](ink-siblings-turn.png)

## 背景与固定输入

先在 `32b3028` 完成[五件功能和量产检查](2026-12-20-ink-standard.md)，再按此前评估选三件检验可复用性。沿用第二版现行文案及两份第八轮输入。共享入口、流路计算、合炉、金框、战斗事件和卡牌说明未改。选件和摆放用于验证画法。

默认“新器开战”可直接进 1A。等两口钟都满，点左边的小丧钟或右边的浮标钟，观察上游母鹈鹕的红嘴。按住右键看说明。标题左上角切回“修订五器”，下方可切“原画对照”或“先行整备”。

## 执行过程与登记明细

![复开 Blender 的三件分层源件](ink-siblings-model.png)

- **浮标钟**沿用条纹浮圈。前后两弧环抱钟腹，金属舌露在下沿。宽血窗和白色横带与小丧钟的窄拱、开叉钟裙分开。
- **船医的提灯**保留弧形提梁、双铆钉与十字窗。正面以搪瓷盘衬托血量。半满先见下半段十字，蓄满才显出整窗。旁边的鲸油长灯维持窄高梨形。
- **母鹈鹕**保留折颈、尖喙和翼羽。喙是固定金属件，蓄血集中在腹囊，方向以现行战斗红嘴为准。首版侧转时左羽超出单列，整组沿原图横轴右移 48 个建模单位，贴图坐标不动，再查边界。
- 八件都在本地试玩里。为避免开局自动合炉，本次将母鹈鹕置顶，双钟左右分开，船医的提灯接两路，鲸油长灯接右支。白瓷寄居蟹、鲸落、断桅斧放在背包。改用“修订五器”可看这三件原位实战。

[透明正稿一](../prototypes/ink-depth/series/art/buoy.png)　·　[正稿二](../prototypes/ink-depth/series/art/medic.png)　·　[正稿三](../prototypes/ink-depth/series/art/pelican.png)　·　[制作提示](../prototypes/ink-depth/series/art/prompts.json)　·　[简模分件](../prototypes/ink-depth/series/sculpt.cjs)　·　[Blender 源件](../prototypes/ink-depth/series/siblings.blend)

正面由图像生成工具按原创构图生成。厚度、轮廓、前后分件及取样范围手工设定。模型按轮廓取图，母鹈鹕颈内与外缘的底色不参与出图。保留 Blender 文件旁的 `art/` 目录。生成战斗图集使用分件脚本和 PNG，Blender 用于检查及编辑，不自动反写脚本。

## 实际结果与证据

![双钟与双灯在玻璃后的原寸对比](ink-siblings-grid.png)

在种子 24 的 1A 固定到 1.25 秒，按上一批的阈值 32 统计红色变化像素。每格两数依次为空到半、半到满。第一列为共享雕刻画法在同一摆位的结果，其余为墨绘。统计时固定进度提示，末列图另展示真实金框。

| 器物 | 原画无底水 | 墨绘无底水 | 水线经过双钟 | 全浸没 |
| --- | ---: | ---: | ---: | ---: |
| 浮标钟 | 257 / 16 | 170 / 148 | 133 / 141 | 165 / 143 |
| 船医的提灯 | 281 / 85 | 182 / 186 | 173 / 164 | 178 / 172 |
| 母鹈鹕 | 739 / 270 | 316 / 302 | 316 / 302 | 301 / 299 |

浮标钟与提灯在后半程仍能读出变化。母鹈鹕保留更多骨羽和颈部留白，空到满的总变化由 1,009 像素缩至 607，前后两段更均衡。半浸时双钟靠横向白圈与窄钟裙区分，提灯与底水重叠时仍需留意细小亮边。

- [向左择食](ink-siblings-left.png)与[向右择食](ink-siblings-right.png)均由真实点击触发。红嘴与引擎方向相同，该支流量为每秒 2 L，点母鹈鹕后红嘴消失。右侧测试依次点船医的提灯、浮标钟、母鹈鹕、小丧钟、母鹈鹕。首战获胜，结算包含“择食右”，独立重放事件一致。
- 八件各检查 55 个角度 × 三档血量及网格边界。12 种摆向 × 干湿两组 × 55 档通过。新模型 26 件、4,610 个三角面，Blender 4.5.5 复开、贴图读取和重渲通过。旧五版对照、旧血量图、旧转向图和修订斧眼对照复建摘要不变。
- 普通单页 `80c7f49d70d852f6`，2,582,305 字节。完整音库版 `6167038dda486cf6` 只在本机生成。八件战斗端点约 0.49 MiB，检视姿态约 9.31 MiB，按解码 RGBA8 估算。全仓检查改前改后 22/23，原有 15 处历史缺失相同。

## 局限与下一步

本次可验证帧间变化、发现场内遮挡并核对操作结果。识别速度和误判未做陌生玩家盲测。首战不能代表全部路线或低端设备表现。当前交付为独立分支试样，未替换全库。

沿用[复建依赖和路径](2026-12-20-ink-standard.md)。在仓库根目录运行以下脚本。有声版可用时再加 `--audio`。Blender 命令单独运行即可重建本批三件。

```powershell
$p = "explorations/EXP-017-item-pixels/prototypes/ink-depth"
New-Item -ItemType Directory -Force .tmp/ink-proof
node "$p/series/build.cjs" D:/bloodletting --audio
node "$p/check.cjs" --series
node "$p/series/proof.cjs" .tmp/ink-proof
node "$p/series/siblings.cjs" .tmp/ink-proof
node "$p/demo/check.cjs" --series
node "$p/demo/check.cjs" --series --audio
blender -b --factory-startup --python-exit-code 1 -P "$p/model.py" -- --series
```
