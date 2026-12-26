---
title: Astra 一句话概念短片 · Bloodletting
kind: proposal
subtype: exploration
status: 已交付试样，待审阅
review: 待审阅
updated: 2026-12-12
summary: 一句任务、一个不继承对话的 GPT-6.3 Astra 子任务，自选画面与声音管线创作 Bloodletting 概念短片。
recent_change: 收录 27 秒成片、代码、素材来源和独立复核。短片与第二版游戏选型分开。
change_record: docs/development/tasks/T-026-astra-film-review/task.md
---

# EXP-002 · Bloodletting 一句话概念短片

[播放原片](Bloodletting-Astra.mp4) · [十二帧预览](proof.jpg) · [单独听配乐](score.wav) · [技术评估与复验](records/review.md)

## 目标与核心假设

在当前项目中观察 GPT-6.3 Astra 自主选择的技术路线。子任务未继承此前对话，只收到[一条创作任务](../../docs/development/tasks/T-026-astra-film-review/task.md)。项目内容对其可见。没有追加提示或要求返工。片名中的 Astra 来自交付文件名，片内显示 BLOODLETTING / 放血。

## 已知结论与未决问题

子任务用旧铜版图稿和二维程序动画完成一场蓄盾、拦击的演出，自行合成声音。成片以 1600 × 900、24 fps 输出，27 秒共 648 帧，带 48 kHz 立体声。源码在本机另存目录重跑后，视频与声音文件逐字节复现。尚未测试独立三维建模、指定影片重建或实时游戏接入。

| 原始交付 | 职责 |
| --- | --- |
| [film.py](film.py) | 时间轴、绘图、镜头、光效、字幕与 FFmpeg 调用 |
| [score.py](score.py) | 振荡器、滤波噪声、钟音、心搏、冲击与空间混响 |
| [heart](plates/heart.png) · [bottle](plates/bottle.png) · [items](plates/items.png) | [T-019](../../docs/development/tasks/T-019-diffusion-style-studies/task.md) 既有 S01 图版，三个 SHA-256 均与原件相同 |
| [requirements.txt](requirements.txt) | Python 依赖版本。另需 Windows 字体 pala.ttf 和 STSONG.TTF |

在 Windows、Python 3.14 上，将两份制作脚本、依赖清单及 plates 目录复制到独立复现目录后执行下列命令。原版脚本在自身目录写同名文件，直接在原件处执行会覆盖交付。使用已安装的依赖时可跳过安装步骤。

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe film.py
.\.venv\Scripts\python.exe film.py proof
```

## 退出与采纳条件

这次自主选型的观察已经完成。若进一步验证三维路线，应在相同的镜头、目标尺寸和修改任务下单独比较。原片原样留存，评估代码和报告均在 records。未授权将此片的风格或技术路线写入第二版。
