---
id: T-015
title: 导出美术风格卡手机分享包
kind: record
subtype: task
status: 已完成
review: 不适用
owner: Codex
updated: 2026-12-10
stage: 分享包交付
summary: 导出 10 张美术风格卡的独立 ZIP，包含代表图总览、可复制提示词、参考与项目试作预览。
recent_change: 生成轻量 ZIP，核对 10 张风格卡、29 张素材的图片解码、内部路径与校验值。
baseline: ff032bd
branch: main
---

# T-015 导出美术风格卡手机分享包

## 目标与范围

生成一个便于从手机文件管理器转发至 App 的 ZIP。分享包提供可单独打开的总览图和汇总提示词，解压后各卡的说明和图片可就地阅读。原始权威素材继续由美术工作区维护。

## 输入与依赖

- [T-014 美术工作区整理](../T-014-art-workspace-and-agent-workflow/task.md)和[美术风格卡目录](../../../../workspaces/audiovisual-interaction/art/style-cards/README.md)。

## 完成条件与进度

- [x] ZIP 收录 10 张风格卡、16 张旧成图、11 张外部参考及 2 张历史探针，保留素材角色和外部来源。
- [x] 包根提供总览 JPEG、简要用法与 10 组汇总提示词。各卡有说明、独立提示词和素材清单。
- [x] 检查 ZIP 完整性、图片解码、卡面内部链接和清单校验值。

## 过程记录

- 分享包生成至本地 `.tmp/exports/Bloodletting-style-cards-mobile.zip`，大小 9,344,711 字节，共 62 个文件。大图使用适于手机查看的 JPEG 预览，体积较小或含透明通道的图片保留原格式。清单同时记录包内文件和工作区原图的校验值。
- ZIP 完整性检查通过。解码 29 张素材与 1 张总览图，验证 10 张卡的包内链接和素材 SHA-256。手机端 App 的导入行为未运行验证。
- 工作区文档和素材校验通过。`npm run check` 中 22 项测试通过，仓库相对链接测试因 T-013 的历史构图归档入口缺失而失败。
