---
title: 模板 · 统一物品条目
kind: standard
subtype: template
status: 生效
review: 待审阅
updated: 2026-12-08
summary: 同一稳定编号下记录物品基础设计、深度设计、视觉引用与验证采纳的统一结构模板（kind: content, subtype: item）。
recent_change: 初始化 Bloodletting 统一物品条目模板，对齐 kind: content / subtype: item 门禁章节。
---

# 模板 · 统一物品条目（`kind: content` / `subtype: item`）

复制以下结构到 `workspaces/gameplay-content/content/items/<分类>/OBJ-XXXX-slug.md`，分配全局唯一 `OBJ-XXXX` 编号。

```markdown
---
title: 物品 · 名称
kind: content
subtype: item
wiki_line: content
wiki_order: 101
status: 草案
review: 待审阅
updated: YYYY-MM-DD
summary: 一句话实物身份与存在理由。
recent_change: 100字以内概括本次新建或实质修改。
change_record: docs/development/tasks/T-XXX-主题/records/YYYY-MM-DD-记录.md
---

# 物品名称

## 身份与工作状态

| 项目 | 当前记录 |
| --- | --- |
| 稳定编号 | `OBJ-XXXX`（创建时分配，永不复用） |
| 设计分类／其他用途 | 按项目内容分类表选择 |
| 基础负责人／状态 | 负责人与状态 |
| 深度负责人／状态 | 负责人与状态 |
| 验证状态 | 未运行／已有纸面算例／本轮范围通过 |
| 用户采纳依据 | 按字段或版本记录，未确认写未确认 |
| 本次输入 | 当前核心规则与设计基准版本 |

## 基础设计

- 名称与关键意象：完整名称、核心意象及命名理由。
- 实物身份与存在理由：是什么，为什么值得单独存在。
- 形象：材质、轮廓、体量倾向、关键特征。
- 来历与取得处境：已确认的世界事实使用链接；设想另标。
- 可见描述与用途意向：简短具体，说明在何处境拿它做什么。
- 性质依据与相邻比较：与最近似物品的独立区别。

## 深度设计

- 核心标签、机制定位与数值参数：引用共同系统定义。
- 效果文本试写：明确触发条件、代价与结果。
- 使用权限、取得条件、组合与替代关系、未决机制。

## 关系与视觉引用

列出相关对象、配方、关卡与视听资产引用；未制作写未制作。

## 交接与反馈

记录基础交接与深度回流结论。

## 验证与采纳

分别记录静态核对、算例推演、真人试玩与正式采纳状态。
```
