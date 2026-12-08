---
title: 模板 · 设计 Wiki（主线手册）
kind: standard
subtype: template
status: 生效
review: 待审阅
updated: 2026-12-08
summary: 供人类顺主线审查阅读的综合设计教科书与领域总纲统一结构模板（kind: wiki）。
recent_change: 初始化 Bloodletting 设计 Wiki 统一结构模板，固化导航、基线、方法论与自检骨架。
---

# 模板 · 设计 Wiki（`kind: wiki`）

适用于跨多份原子文档的综合设计教科书、总纲手册与世界观核心总览。

```markdown
---
title: <主线名称> Wiki · <卷号/主题>
kind: wiki
subtype: overview | handbook | canon
wiki_line: rules | content | world | audiovisual | demo
wiki_order: 10
status: 初稿 | 现行设计基准 | 生效
review: 待审阅
updated: YYYY-MM-DD
summary: 一句话概括本卷 Wiki 覆盖的范围与唯一基准定位。
recent_change: 100字以内概括最近一次实质修改。
change_record: docs/development/tasks/T-XXX-主题/records/YYYY-MM-DD-记录.md
---

# <Wiki 标题>

> **主线导航**：[上一卷](<相对路径>) ｜ **【本页】** ｜ [下一卷](<相对路径>) ｜ [工作区入口](<相对路径>)

## 一、定型基线与系统全景

列出本领域已定型的核心结论、边界红线与全局流程图/总表。

## 二、核心设计范式与方法论

按章节系统阐述方法论，并在此用索引表挂载下属全部独立原子文档（不复制原子文档详细数值）。

## 三、审阅自检与验收标准

列出提交审阅前的统一核查清单。
```
