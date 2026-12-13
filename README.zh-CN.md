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
> - **Codex Prism 是独立开源的非官方衍生移植项目**，移植了 [**RMvdesi**](https://github.com/RMvdesi) 的 [**Obsidian Prism**](https://github.com/RMvdesi/obsidian-prism) 的像素伙伴、棱镜边光、波纹与光标等模块，并针对 **OpenAI Codex Desktop**（Windows MSIX）重做了面板、壁纸和窗口适配。本项目**与 OpenAI LLC 及 RMvdesi 均无任何官方隶属或背书关系**。
> - 本项目整体遵循 **GNU General Public License v3.0（`GPL-3.0-only`）** 开源，所有上游版权声明、衍生修改说明与第三方开源致谢均完整保留于 [`LICENSE`](./LICENSE)、[`NOTICE`](./NOTICE) 与 [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md)。

---

## 外观和交互

按 **Alt + Shift + P** 或点击标题栏右侧的棱镜。拖动面板左缘可在 380 到 560 像素之间调宽度，双击恢复到 424 像素。图钉可固定面板，窗口够宽时对话区会自动让位。在面板内按 **1–5** 切换页签，按 **Esc** 收起。右键页签可隐藏，误操作后可以撤销，也可以从系统页重新显示。

| 页签 | 用法 |
| --- | --- |
| 外观 | 黑曜、暖炭、冷晶和暖白提供即时预览。跟随 Codex 时会记住深色和浅色各自的偏好，点击跨明暗的预览会切换到手动模式。另可选原生配色、强调色、气泡材质、圆角、光效强度和字符波纹。 |
| 壁纸 | 六幅内置风景由本机绘制。支持收藏、最近使用和本地图库，最多保留 16 个本地文件。图片支持 PNG、JPEG、WebP、GIF、AVIF，最大 25 MB。视频支持 MP4 或 WebM，最大 50 MB，默认失焦暂停。 |
| 动效 | 关闭、轻微、顺滑和灵动四档。顺滑和灵动模式下，平滑光标跟随中文组词与连续输入，换行时直接定位。选区和候选框仍由系统处理。普通文本域、轻微模式和减少动效时使用原生光标。可选择本机界面与代码字体以及连字。 |
| 伙伴 | 默认是紫猫和 Clawd。可切换单只、双宠或四只同台，另有小龙、蓝鲸、迷你蟹、11 种昼夜摆件、互动图鉴和冬装落雪。点击、长按、拖动或把伙伴叠起来。 |
| 系统 | 总开关、语言、页签管理与界面重置。重置会保留图库和收藏。 |

导入的副本和缩略图保存在 `%USERPROFILE%\.codex-prism\wallpapers`。移除会删除图库里的导入副本，保留源文件和迁移备份。互动进度保存在本机窗口的 Prism 专用存储键中。壁纸默认关闭。应用更新后可以通过下文的探针检查布局兼容性。

### 智能配色、玻璃和任务联动

- 打开 **外观 → 壁纸智能取色**，再到 **壁纸** 选择图片、视频或内置场景。颜色会应用到光标、输入框边光、对话气泡和面板控件。手动强调色优先，重新启用智能取色会回到「随主题」。关闭壁纸时自动使用主题色。
- **外观 → 液态玻璃** 可以调节折射强度。输入框边缘折射背景，指针经过时会出现高光。关闭动效后高光不再跟随指针。系统要求减少透明度时会关闭玻璃层。
- **伙伴 → 任务联动** 提供敲键盘、庆祝、抱头三种预览。伙伴根据当前任务的界面状态做出反应，预览不会发送消息。只有明确显示回复完成时才庆祝。手动停止时点头，遇到可识别的错误标记时抱头，状态不明时回到待机。请使用「顺滑」或「灵动」。
- 平滑光标按字体大小居中。14 像素的正文对应约 14 像素高、1.5 像素宽的光标。附件和较高的空行不会将光标拉长。

取色在本机对 40 × 28 的缩略图进行计算，视频只采样一帧。取色结果只存在当前窗口的内存中。任务联动仅读取控件与状态标记，不解析对话正文。

### 输入框和模型菜单

- 平滑光标与正文等高。输入或换行时，编辑区会滚动到当前行。手动滚动查看前文时，光标不会把视图拉回去。
- 发送按钮、模型选择和推理强度滑块跟随强调色。悬停在上下文圆环上可查看用量条，达到 80% 时变为琥珀色，达到 92% 时变为红色。弹层和选项动效跟随系统的减少动态效果设置。
- 常规宽度下，一行最多可并排显示六张图片。空间不足时可以横向滚动，新增图片会自动滚入视野。移除按钮位于缩略图右上角内侧。

### 性能

在 **Alt + Shift + P → 动效 → 性能** 中可以单独选择两项优化。两项默认关闭，切换时保留原有外观设置。

- **Prism 轻量模式** 保留主题、壁纸、光标和伙伴。它以静态光晕代替动态边光、字符波纹和实时玻璃折射，适合长对话或希望降低渲染负担的场景。
- **简化 Codex 动效** 减少侧栏、对话、输入区和菜单的过渡效果。保留进度提示和键盘操作。它只作用于当前受 Prism 管理的界面，不会改变 Codex 偏好、模型或推理速度。

常规模式下，首次输入和切换发送按钮不再触发整页扫描或一轮光晕动画。滚动对话时，光晕和粒子保持在当前画面，输入框暂时停用玻璃折射，底色、透明度和基础模糊保持不变。停下后自动恢复折射。模型列表直接切到最终高度，整层淡入。上下文卡片在窄窗口或大字体下会自动换行。

## 运行方式

- **零修改官方安装包 · 更新与重启自动生效**
  - **绝不修改** `WindowsApps` 程序目录、`app.asar`、登录凭据或 Codex 内部 SQLite 数据库。
  - 通过 Windows `IActivationManager` 动态检索最新 `OpenAI.Codex` MSIX 包并附加本机回环调试参数（`--remote-debugging-port=0 --remote-debugging-address=127.0.0.1`）。
  - 部署无黑窗启动入口 `Codex (Prism)` + 用户级登录自启计划任务 `CodexPrismDaemon`（以及原版兜底启动脚本 `LaunchOfficialCodex.cmd`）；应用商店更新后包族名保持不变，守护进程自动重连并同步配置；自动跳过 Codex 自带 `/avatar-overlay`、宠物悬浮窗与扩展子窗。

---

## 快速安装与使用（Windows · Node.js >= 22）

运行和安装无需第三方 `npm` 依赖。使用源码压缩包时，先解压并在包含 `package.json` 的 `codex-prism` 目录打开 PowerShell，直接从第 1 步开始。

```powershell
# 仅从远程仓库安装时执行以下两行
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

### 可选的浏览器回归测试

以下命令只为测试安装 `playwright-core`，默认使用已安装的 Microsoft Edge。也可以设置环境变量 `PRISM_BROWSER_PATH` 指向 Chromium 浏览器。测试使用独立的示例页面，不读取 Codex 对话。

```powershell
npm install --no-save --package-lock=false playwright-core@1.66.0
npm run test:renderer
```

测试会对比侧栏和对话区开启壁纸前后的像素，检查宽窄窗口下的底部遮罩，模拟拼音输入、选字、换行和滚动，验证附件下的光标高度、智能取色、玻璃层及任务状态切换。
