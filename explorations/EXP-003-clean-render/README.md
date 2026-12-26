---
title: Astra 隔离创作 · 悬心与玻璃器皿
kind: proposal
subtype: exploration
status: 已交付，待审阅
review: 待审阅
updated: 2026-12-12
summary: 四个独立创作任务，三组从零程序建模和转像素，一组只看本轮新片重新实现，按原作与证据分别收录。
recent_change: 收录十段成片、离线对照页、九宫格和独立复验，补充同侧机位与重建时序证据。
change_record: docs/development/tasks/T-027-clean-render/task.md
---

# EXP-003 · 悬心与玻璃器皿

[打开本地对照页](index.html) · [镜头和源码评估](records/review.md) · [题目及隔离边界](protocol.txt) · [任务](../../docs/development/tasks/T-027-clean-render/task.md)

保留本目录结构，用 Edge 双击打开 index.html。默认隐藏技术路线，每次打开打乱三组顺序，切换阶段保留样本次序及时间点。空格播放，左右键逐帧，点画面放大。盲看时可先观察血滴是否在落入红色液面时消失、杯口转到侧面后金属装饰是否贴合、心脏在低分辨率下能否读清。对照页只读本地成片，不运行渲染脚本。

## 目标与核心假设

上次一个独立创作任务选用了项目中的三张图版。这次禁用项目资料和现成美术，观察代码能否独立建立立体主体，在交片后改结构、相机和灯光，再对比哪种方式适合第二版像素游戏。单独测试从一条新视频中提取运动和外观的能力。

## 已知结论与未决问题

[九宫格同步播放](nine.mp4) · [飞溅时刻对照](overview.jpg) · [参考与重建同帧](reference.jpg) · [A 组额外侧视角](records/A-side.png)

九宫格从左到右为 A、B、C，从上到下为原片、改版、改后像素版。视频保持原速，静帧图分别取第 75、77、59 帧（从 0 数），让不同节奏下的飞溅可比。三组主画面无需既有图稿。建议先以 A 的主体和像素分色方式配合 C 的液面表达，B 提供材质与空间对照。详见[评估](records/review.md)。

| 分组 | 首轮 | 更改机位、杯口与主光 | 像素版 | 源件说明 |
| --- | --- | --- | --- | --- |
| A · C++ / OpenGL / GLSL | [原片](A/original.mp4) | [修改](A/changed.mp4) | [像素](A/pixel.mp4) | [首轮](A/notes.txt) · [修改](A/changes.txt) |
| B · Blender Python / Cycles | [原片](B/original.mp4) | [修改](B/changed.mp4) | [像素](B/pixel.mp4) | [首轮](B/notes.txt) · [修改](B/changes.txt) |
| C · 自选 Python / ModernGL / GLSL | [原片](C/original.mp4) | [修改](C/changed.mp4) | [像素](C/pixel.mp4) | [首轮](C/notes.txt) · [修改](C/changes.txt) |
| D · 仅看视频重建 | [重建片](D/original.mp4) | 仅用 [A 首轮](A/original.mp4) 作为参考 | 不参与 | [独立重建](D/notes.txt) |

每组子目录内均保留创作方源件、命令和局限，说明里的临时目录按实际存放位置替换。另建空目录复制源件复现，避免覆盖原片。环境为 Windows，A 的编译器路径可改，B 需具备 OptiX 的硬件，C 和 D 需桌面 OpenGL。部分像素片为 H.264 4:4:4，播放器须支持相应的解码方式。

## 退出与采纳条件

四组均为离线视频，尚未接入真实游戏的流量、容量与结算。是否适合第二版，取决于同一套器皿能否在实机中连续变更液量、切换材质和承接遮挡，同时让分流路径一眼可读。保留上一轮和本轮原件供对照，路线建议待用户确认后另行实施。
