<div align="center">

# Codex Prism

**面向 OpenAI Codex Desktop 的光学 UI 套件 · Prism Dock · 动静态壁纸工作室 · 像素伙伴**

[English](./README.md) | **简体中文 (当前)**

[![License: GPL-3.0](https://img.shields.io/badge/License-GPL--3.0-2563eb?style=flat-square)](./LICENSE)
[![Node.js >= 22](https://img.shields.io/badge/Node.js-%3E%3D%2022.0.0-16a34a?style=flat-square)](https://nodejs.org/)
[![Platform: Windows](https://img.shields.io/badge/Platform-Windows%20MSIX-1e293b?style=flat-square)](#)

</div>

> **非官方声明、上游署名与开源协议说明**
>
> - **Codex Prism 是独立开源的非官方衍生移植项目**，灵感与核心光学 UI 设计源自 [**RMvdesi**](https://github.com/RMvdesi) 的 [**Obsidian Prism**](https://github.com/RMvdesi/obsidian-prism)，针对 **OpenAI Codex Desktop**（Windows MSIX）重新测绘并独立实现。本项目**与 OpenAI LLC 及 RMvdesi 均无任何官方隶属或背书关系**。
> - 本项目整体遵循 **GNU General Public License v3.0（`GPL-3.0-only`）** 开源，所有上游版权声明、衍生修改说明与第三方开源致谢均完整保留于 [`LICENSE`](./LICENSE)、[`NOTICE`](./NOTICE) 与 [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md)。

---

## 核心特性

- **四套深浅光学主题 + 原生透传**
  - **Obsidian Dark**（深邃黑曜 `#09090B` / `#0E0E11`）、**Warm Charcoal**（暖炭玄岩 `#10100F` / `#141413`）、**Daylight Crystal**（白昼冷晶 `#E8EEF6` / `#F4F7FB`）、**Warm Alabaster**（暖白画册 `#EBE6DC` / `#F6F4EE`），精准映射至 Codex 原生 CSS Token（`--codex-base-*`、`--color-surface*`、`--app-color-background-*` 等），自动跟随浅色/深色外观切换。
- **右侧贴边 Prism Dock 控制坞（`Alt + Shift + P`）**
  - Shadow DOM 隔离渲染，标题栏棱镜触发按钮自动适配 `windowControlsOverlay` 并避让窗口控制按钮。
  - 内置 5 大页签：**外观**、**壁纸**、**动效与字体**、**桌宠**、**系统与关于**（内含完整 GPL-3.0 与上游署名）。
- **动静态壁纸工作室**
  - 纯本机只读导入图片（`PNG` / `JPG` / `WebP` / `GIF` / `AVIF`，上限 25 MB）与动态循环视频（`MP4` / `WebM`，上限 50 MB），统一持久化存储在 `%USERPROFILE%\.codex-prism\wallpapers\`。
  - 支持背景遮罩、模糊程度、面板不透明度、用户气泡不透明度、对话蒙版、铺满/完整显示与对齐方式调节，并支持**窗口失焦自动 `0fps` 暂停视频**。
  - 强制保护弹窗、右键菜单、下拉列表与 Tooltip 底色，确保开启壁纸或高透明面板后依然清晰可读。
- **动效、丝滑光标、字体与像素伙伴**
  - 阻尼动效档位（顺滑 / 减弱 / 关闭）、`.ProseMirror` / `textarea` 聚焦限定丝滑光标、自定义 UI/代码字体与连字开关、气泡材质（棱镜玻璃 `prism` / 柔雾 `aura` / 经典 `classic`）及底部氛围微光。
  - 可选像素伙伴（**小紫猫** / **Clawd** / **Deepy 像素鲸**），锚定在输入框顶部边缘，支持拖动微调、点击互动、打字微动及空闲自动休眠。
- **零修改官方安装包 · 更新与重启自动生效**
  - **绝不修改** `WindowsApps` 程序目录、`app.asar`、登录凭据或 Codex 内部 SQLite 数据库。
  - 通过 Windows `IActivationManager` 动态检索最新 `OpenAI.Codex` MSIX 包并附加本机回环调试参数（`--remote-debugging-port=0 --remote-debugging-address=127.0.0.1`）。
  - 部署无黑窗启动入口 `Codex (Prism)` + 用户级登录自启计划任务 `CodexPrismDaemon`（以及原版兜底启动脚本 `LaunchOfficialCodex.cmd`）；应用商店更新后包族名保持不变，守护进程自动重连并同步配置；自动跳过 Codex 自带 `/avatar-overlay`、宠物悬浮窗与扩展子窗。

---

## 快速安装与使用（Windows · Node.js >= 22）

全程**零第三方 `npm` 依赖**：

```powershell
git clone https://github.com/XiGuaOhh/codex-prism.git
cd codex-prism

# 1. 一键安装快捷方式、注册登录自启守护并立即挂载到当前 Codex
npm run install:codex

# 2. 查看运行状态与健康诊断
npm run status
npm run doctor

# 3. 执行只读 Codex DOM 契约探针
npm run probe
```

### 日常使用
- 按 **`Alt + Shift + P`**（或点击标题栏右侧棱镜图标）打开/收起 **Prism Dock**。
- 日常请通过开始菜单 **`Codex (Prism)`**（或 `npm run launch`）打开 Codex；如果微软商店更新后自行裸启了不带调试端口的窗口，完成当前任务后从系统托盘退出并用 **`Codex (Prism)`** 重开一次即可恢复（不会丢失任何壁纸与配置）。

### 卸载与还原

```powershell
# 停止守护、移除计划任务与快捷方式，并热还原 Codex 原生外观（默认保留壁纸备份）
npm run uninstall:codex

# 连同本地配置与壁纸目录一并彻底清理
node bin/codex-prism.mjs uninstall --purge
```

---

## 工程验证命令

```powershell
npm test            # 运行单元测试（配置规范、目标过滤、前端打包语法校验、隐私合规门禁）
npm run test:gates  # 运行开源隐私泄露、危险操作与 GPL-3.0 署名门禁自检
npm run probe       # 运行只读 Codex 窗口 DOM 锚点探针
```
