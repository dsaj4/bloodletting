---
title: 模板 · 具体关卡与场所设计
kind: standard
subtype: template
status: 生效
review: 待审阅
updated: 2026-12-08
summary: 正式关卡、区域或场景设计的统一结构模板（kind: content, subtype: location），覆盖身份、空间结构、机制与遭遇验算。
recent_change: 初始化 Bloodletting 通用关卡与场所设计统一模板。
---

# 模板 · 具体关卡与场所设计（`kind: content` / `subtype: location`）

用于 `workspaces/gameplay-content/content/locations/LOC-XX-slug.md`。

```markdown
---
title: 正式关卡 · LOC-XX <名称>（<规模>）
kind: content
subtype: location
wiki_line: content
wiki_order: 301
status: 初稿
review: 待审阅
updated: YYYY-MM-DD
summary: 一句话概括关卡规模、空间结构、核心机制与主目标。
recent_change: 100字以内概括本次新建或实质修改。
change_record: docs/development/tasks/T-XXX-主题/records/YYYY-MM-DD-记录.md
---

# 正式关卡 · LOC-XX <名称>

## 一、场所身份、世界印象与进入理由

说明场所身份、主目标、风险回报诱因与相比前序关卡的体验跃迁。

## 二、空间拓扑与探索动线

附拓扑图、关键通路、分支与初见信息分层。

## 三、核心环境机制与压力源

说明本关卡专属环境规则、时间/资源压力机制与异常事件接口。

## 四、分区配置、事件与遭遇设计

逐区域登记状态、交互设施、掉落/奖励与敌人遭遇配置。

## 五、数值预算与通关策略验算

验算稳健路线、高风险高回报路线与边界失衡反证。
```
