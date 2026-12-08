---
title: 模板 · 视听与工程技术规格
kind: standard
subtype: template
status: 生效
review: 待审阅
updated: 2026-12-08
summary: UI 页面交互、美术制作规范、工程架构与工具说明的统一四段规格模板（kind: spec）。
recent_change: 初始化 Bloodletting 视听与工程规格统一四段结构模板，供 check-workspace.mjs 核验。
---

# 模板 · 视听与工程技术规格（`kind: spec`）

用于 `workspaces/audiovisual-interaction/{art,ui}/`、`workspaces/demo-planning/` 架构蓝图与 `workspaces/engineering-tools/` 技术说明。

```markdown
---
title: <领域>规格 · NN：<主题>
kind: spec
subtype: ui | art | architecture | tool
wiki_line: audiovisual | demo
wiki_order: 30
status: 初稿 | 现行基准
review: 待审阅
updated: YYYY-MM-DD
summary: 一句话概括本规格覆盖的界面、资产或工程边界。
recent_change: 100字以内概括本次新建或实质修改。
change_record: docs/development/tasks/T-XXX-主题/records/YYYY-MM-DD-记录.md
---

# <规格标题>

## 定位与适用范围

说明承接的上游基线、权威规则来源与适用工程范围。

## 核心规格正文

按清晰分节与表格定义布局、状态机、接口或渲染参数。

## 状态与交互边界

列出严禁越界的红线、未定系统接口与停用备忘。

## 关联资产与验收标准

列出源件目录、复核命令与可判断的实机/出图验收条目。
```
