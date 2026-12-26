---
title: 短期原型与模拟
kind: index
subtype: section
status: 生效
review: 待审阅
updated: 2026-12-12
summary: 汇总独立短期原型、运行与移交约定，提供第二版单瓶视觉样机及第一幕离线试玩与复测入口。
recent_change: 新增 T-028 第二版单瓶样机，独立运行，保留第一版。
change_record: docs/development/tasks/T-028-pulse-v2/task.md
---

# 短期原型与模拟（`prototypes/`）

需要时按主要验证问题建立 `prototypes/<主题>/`，把代码、最小输入、试验资产和运行说明放在一起，不按扩展名拆散。独立探索专属原型留在[探索方向](../explorations/README.md)内。详细边界见[文档职责合同](../docs/governance/document-contract.md)。

## 当前原型目录清单

- [Bloodletting 第二版 · 单瓶视觉样机](pulse-v2/README.md)　[双击离线试玩](pulse-v2/Bloodletting-V2.html)，附 [实机演示](pulse-v2/demo.mp4) 和 [T-028](../docs/development/tasks/T-028-pulse-v2/task.md)。
- [Bloodletting 第一幕 · 赤潮圣堂](first-playable/README.md)　Windows 离线双击启动。运行说明、操作与实机证据见原型目录，开发记录见 [T-024](../docs/development/tasks/T-024-playable-build/task.md)。

## 原型维护准则

每个真实原型的 `README.md` 应说明：

- 要验证的问题、责任任务与固定输入版本。
- 假设、临时样本及未覆盖范围，如何引用唯一内容源。
- 运行环境、依赖取得方式、启动命令和预期可见结果。
- 实际验证、结果证据及尚未运行项目。
- 何时结束、保留或由哪个任务整理移交。

依赖、下载媒体和构建缓存使用明确忽略的本地位置，保留必要证据与复现索引。运行成功不表示规则被采纳，也不自动转为正式工程。持续维护工具见[工程与工具](../workspaces/engineering-tools/README.md)。工作台只展示本总入口，具体原型源码与子目录试验文件保持隔离，不递归扫描或执行原型。
