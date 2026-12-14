# 更新日志 · Changelog

## [v0.2.0](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.2.0) · 2026-12-14

**从 v0.1.x 或更早的源码版升级，请先完整安装一次。** 旧版没有新版更新器，无法从面板直接升级。已用 Git 安装的用户可以更新原目录。两种方式都保留原有配置和壁纸图库。

[下载 Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.2.0/Codex-Prism-v0.2.0-Windows.zip) · [中文说明](https://github.com/XiGuaOhh/codex-prism/blob/v0.2.0/README.zh-CN.md) · [English guide](https://github.com/XiGuaOhh/codex-prism/blob/v0.2.0/README.md)

适用于 Windows 版 Codex Desktop（MSIX），需要 Node.js 22 或更高版本。安装无需额外执行 `npm install`。

### 本版更新

- **手动热更新与离线回退**。在「系统」里检查 GitHub 正式版，确认后下载。Prism 会核对发布签名、版本和文件清单，待各窗口通过检查后再保存。启动和空闲时不自动检查。
- **减少菜单开合时的停顿**。修复模型、完全访问和额度等菜单展开时，输入框、玻璃光效和桌宠可能被误判为已移除并反复重建的问题。鼠标移入菜单时，暂停背后的跟随绘制。
- **五项智能节能开关**。「动效 → 智能节能」新增按需渲染、智能视频降帧、滚动冻结壁纸、失焦自动节能和输入优先。默认开启，可分别关闭。内置「极光流光」静读时可切到 30 帧，交互后恢复 60 帧，播放速度不变。
- **原生主题导出**。在「外观 → 原生主题导出」复制配色。只想用配色也可以直接打开完整包中的 `native-themes.html`，离线选择主题，无需安装 Prism。
- **安装和恢复更稳妥**。改进中文路径兼容性，停止守护进程超时时中止操作，避免误关其他程序。加强本机连接校验，并跳过宠物和扩展子窗口。

### 旧用户怎么升级

先完成正在进行的壁纸导入。无需卸载旧版，也不用清空配置。建议先备份 `%USERPROFILE%\.codex-prism\config.json` 和同目录下的 `wallpapers` 文件夹。**请勿使用 `--purge`，它会清除本地数据。**

#### 方式一 · 之前下载了 ZIP，或不确定自己怎么安装的

1. 下载 [Codex-Prism-v0.2.0-Windows.zip](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.2.0/Codex-Prism-v0.2.0-Windows.zip)，完整解压到一个新的长期保留目录。首次安装也使用这套步骤。
2. 打开解压后的 `codex-prism` 文件夹，确认能看到 `package.json`，在这里打开 PowerShell。
3. 运行下方两条命令。第一条会停止旧版 Prism 后台并把启动入口指向新目录，第二条查看状态。

```powershell
npm.cmd run install:codex
npm.cmd run status
```

**请保留新目录。** 确认新版正常后再整理旧目录。此时无需从旧目录运行卸载命令，以免移除新版使用的启动入口。

#### 方式二 · 之前通过 Git 克隆了仓库

在原仓库打开 PowerShell，先确认 `git branch --show-current` 输出 `main`，且 `git status --short` 没有输出。若有本地改动、分支不同或下面的命令报错，请停止后续步骤，改用方式一并保留原目录。

```powershell
git fetch origin tag v0.2.0
git merge --ff-only v0.2.0
npm.cmd run install:codex
npm.cmd run status
```

### 怎么确认升级成功

- 从开始菜单打开 **Codex (Prism)**，按 **Alt + Shift + P → 系统**。看到「界面热更新」和 **v0.2.0** 即表示新版已加载。
- 如果状态是 `waiting-for-codex`，请从上述入口启动。如果状态是 `bare-codex-running` 或面板没有出现，请先保存工作，从系统托盘彻底退出 Codex，再从 **Codex (Prism)** 重开。仍有问题可在新目录运行 `npm.cmd run doctor`。

### 以后如何更新和回退

后续兼容的界面版本可在 **系统 → 界面热更新 → 检查更新** 中手动确认安装。首次成功热更新后才会出现回退按钮，可离线恢复上一版。涉及后台程序、配置格式或资源变更的版本仍需完整安装。

若后续热更新导致面板打不开，在安装目录运行 `npm.cmd run update:reset` 可恢复当前安装包自带的界面，并保留设置与壁纸。此命令不会将 v0.2.0 降级到 v0.1.x。

Codex Prism 是非官方扩展，完整版使用本机调试接口。手动检查和下载会访问 GitHub，更新请求不包含聊天内容、个人配置、壁纸文件或账户凭证。

<details>
<summary>English · What changed and how to upgrade</summary>

#### One full installation is required

This release introduces the updater. Existing installations need the complete v0.2.0 package once. It supports Codex Desktop for Windows (MSIX) and Node.js 22 or newer.

Download the [Windows ZIP](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.2.0/Codex-Prism-v0.2.0-Windows.zip), extract it into a new permanent folder, and open PowerShell in the `codex-prism` folder containing `package.json`. Run the following commands.

```powershell
npm.cmd run install:codex
npm.cmd run status
```

If you installed with Git, start in a clean `main` checkout. Run `git fetch origin tag v0.2.0` and `git merge --ff-only v0.2.0` before the two commands above. If your checkout has local changes or cannot fast-forward, keep it intact and use the ZIP in a separate folder.

Keep the new folder in place. The installer reuses your settings and wallpapers. Back up `config.json` and `wallpapers` under `%USERPROFILE%\.codex-prism` first. Skip the old uninstaller and avoid `--purge`.

Launch **Codex (Prism)** from Start and check **Alt + Shift + P → System → Live UI updates** for **v0.2.0**. If the dock is missing, save your work, quit Codex from the system tray and reopen it from that shortcut.

#### Highlights

- Manual GitHub checks, publisher signatures, multi-window health checks and one offline rollback after a successful live update.
- Fewer redraws when opening and closing model, permission and usage menus.
- Five independent power controls and a 30 fps reading mode for Prism Spectrum.
- Native theme export and an offline palette picker in `native-themes.html`.
- Safer service shutdown, stricter local endpoint checks and improved support for Chinese installation paths.

Future compatible UI releases can be installed from the dock. Changes to the daemon, assets or configuration format still require a full installation. If a live update breaks the dock, run `npm.cmd run update:reset` from the installation folder to restore its bundled interface. This does not downgrade the installation.

</details>
