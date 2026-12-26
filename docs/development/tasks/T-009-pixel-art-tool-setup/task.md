---
id: T-009
title: 安装并试用像素场景技能
kind: record
subtype: task
status: 已完成
review: 不适用
owner: Codex
updated: 2026-12-09
stage: 安装验证与试用设置
summary: 在工程与工具子工作区安装像素场景技能，验证发现路径、本地图像处理和首次使用所需设置。
recent_change: 已安装固定版本并核对文件、子工作区技能发现与本地像素化，记录烛光炼金试用设置。
baseline: ff032bd
branch: main
---

# T-009 安装并试用像素场景技能

## 目标与范围

将 `pixel-art` 安装至 `workspaces/engineering-tools/.agents/skills/pixel-art`，验证模板读取、宿主发现和本地像素化。写入范围为该技能目录、本任务页与本机技能登记。

## 输入与依赖

- [T-005 技能和模板调研](../T-005-pixel-art-skills/task.md)与 [T-008 单心脏场景和实际提示词](../T-008-pinterest-pixel-concepts/task.md)提供试用依据。
- 上游为 `sorawit-w/agent-skills` 的 `skills/pixel-art`，固定在 [`374c983`](https://github.com/sorawit-w/agent-skills/tree/374c983ac13ab3c0c4197bd636e8c84121664240/skills/pixel-art)。本机已有 Python 3.14.0 与 Pillow 12.2.0。

## 完成条件与进度

- [x] 在指定子工作区安装并核对上游文件。
- [x] 核对宿主发现与本地像素化测试。
- [x] 给出首次使用方式与场景参数。

## 过程记录

- 安装前核对了上游文件、Pillow 依赖与图像生成路由。场景提示词与本地像素化可离线处理。
- 安装器下载等待过长，中止该进程后从固定提交获取原文件。含 MIT 许可共 21 个文件均与上游 Git blob 校验一致。
- Codex 0.173.0 的 `skills/list` 实测在工程与工具子工作区返回 `pixel-art`，作用域为 `repo` 且已启用，从仓库根目录查询时未发现该子目录技能。技能登记扫描已记录路径，扫描器仍将 `.agents/skills` 归为仅源码，运行时发现以 Codex 查询结果为准。
- 上游像素化自检通过，覆盖栅格与色数上限、PNG 与 SVG 等价和重复运行一致性。Pillow 12.2.0 对上游 `getdata()` 发出弃用提示。脚本输出 RGB，透明素材需另用保留 Alpha 的处理流程。

### 首次试用

以 `codex -C "D:\bloodletting\workspaces\engineering-tools"` 启动时，可直接调用 `$pixel-art`。场景模板和色板参考在技能目录的 `templates/scene-prompt.md` 和 `references/palette.md`。本机已有运行像素化脚本所需的 Python 与 Pillow。生成图可使用当前 Codex 内置图像工具。

建议先试 T-008 的「烛光炼金」场景。以下是试用输入，画风仍供用户审阅。

```text
$pixel-art 用 hi-fi 场景模板，以 T-008 的「烛光炼金」为参考。
画幅 16:9，正面 2D，画面中央只有一个悬浮心脏和一个玻璃血瓶，桌面留空。
用细密但清晰的像素块。暗部偏靛紫，画外暖侧光用琥珀色点亮瓶沿，液滴与液面保留宝石红。
优先看清瓶口、玻璃轮廓、液滴和液面。先输出一版中文提示词供审阅。
```

本轮实测为安装、宿主发现和本地脚本检查，未生成新概念图。
