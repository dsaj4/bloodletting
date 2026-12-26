---
id: T-028
title: 第二版单瓶可交互视觉样机
kind: record
subtype: task
status: 已完成
review: 不适用
owner: Codex
updated: 2026-12-12
stage: 单瓶实现及离线复测完成
summary: 在独立离线原型内以程序几何、像素着色和真实水力规则验证悬心、透明瓶、三件器物和交互。
recent_change: 交付单瓶可交互样机与实机演示，完成守恒、整备、真实计时触发、耗尽重开及备用显示验证。
baseline: a03c3fe 与本机 2026-12-12 规则及 EXP-003
branch: codex/first-playable
---

# T-028 第二版单瓶可交互视觉样机

## 目标与范围

用户确认推进可交互视觉样机。只做一个心脏、一瓶三件、整备与流动控制，以观察几何、金属、液面与操作反馈。保留第一版，暂不扩展完整关卡。

## 输入与依赖

[四组实验](../../../../explorations/EXP-003-clean-render/README.md) 与现行 03–07 规则。选择 HRT-0001、BTL-0001、VSL-0001 至 0003。

## 完成条件与进度

- [x] 程序生成场景、离线启动、鼠标交互。
- [x] 守恒与场景测试，实机查看画面。
- [x] 登记运行说明与适用边界。

## 过程记录

- 2026-12-12 新建独立原型。用户确认的是单瓶样机，玩法采纳范围不变。
- 2026-12-12 [试玩与制作说明](../../../../prototypes/pulse-v2/README.md) · [单文件](../../../../prototypes/pulse-v2/Bloodletting-V2.html) · [录屏](../../../../prototypes/pulse-v2/demo.mp4)。本机 Edge 完成完整一轮操作与纯 CPU 备用测试，单文件独立验证，7 项规则测试通过。单瓶无敌方，临时数值与未覆盖部分见原型说明。
