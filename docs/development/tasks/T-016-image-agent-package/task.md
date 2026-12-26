---
id: T-016
title: 美术同构图生图 Agent 交接包
kind: record
subtype: task
status: 已完成
review: 不适用
owner: Codex
updated: 2026-12-10
stage: 交接包交付
summary: 导出可发给生图 Agent 的启动词、十份同构图任务单、唯一灰度底稿与对应风格输入。
recent_change: 用当前巨心宽口瓶灰度稿生成十份本地任务单，核对 ZIP 图片角色、路径及校验值。
baseline: ff032bd
branch: main
---

# T-016 美术同构图生图 Agent 交接包

## 目标与范围

让生图 Agent 收到单一 ZIP 后可读取完整提示词、场景约束和各卡图片绑定。交接包供本地引擎完成同构图比较，默认批次沿用最近审阅的 S01、S03、S08，发送者可指定十张卡中的任意候选。

## 输入与依赖

- [当前美术工作区](../../../../workspaces/audiovisual-interaction/art/README.md)、[生图协作规格](../../../../workspaces/audiovisual-interaction/art/agent-workflow.md)和[三风格审阅](../../../../workspaces/audiovisual-interaction/reviews/2026-12-10-three-style-compare.md)。
- 当前巨心宽口瓶灰度基准 `prep-a-wide`，尺寸 1600 × 900。灰度底稿保留原文件，各风格图片按默认参考登记。针对高密度像素和烛光像素的 S02、S08 保留原图文件，其余参考可使用轻量 JPEG。

## 完成条件与进度

- [x] ZIP 含一份启动词、一份汇总 JSON、当前灰度底稿和十张默认风格参考。
- [x] 任务单由现有 `art:request compare` 生成，使用包内路径和对应文件 SHA-256。十份任务的构图输入和场景锁定相同。
- [x] 校验 ZIP 和输入文件解码，核对构图及风格绑定。
- [x] 核实 GitHub 远端主分支尚无当前灰度稿和风格素材。交接使用随包附件。

## 过程记录

- 本地输出 `.tmp/exports/Bloodletting-image-agent.zip`，共 13 个文件。启动词亦单独导出至 `.tmp/exports/Bloodletting-image-agent-start.txt`，用于粘贴到接收端会话。
- 十份任务单与 ZIP 的路径、图片解码、灰度稿一致性和 SHA-256 检查通过。本轮验证到离线交接包，接收端生图未运行。
- `npm run check` 的文档和素材校验通过，23 项测试中 22 项通过。历史构图归档入口缺失导致 T-013 的仓库链接测试失败。
