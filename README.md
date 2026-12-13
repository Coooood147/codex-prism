<div align="center">

# Codex Prism

**Optical UI, Prism Dock, Static/Video Wallpaper Studio & Pixel Companions for OpenAI Codex Desktop**

**English (Current)** | [简体中文](./README.zh-CN.md)

[![License: GPL-3.0](https://img.shields.io/badge/License-GPL--3.0-2563eb?style=flat-square)](./LICENSE)
[![Node.js >= 22](https://img.shields.io/badge/Node.js-%3E%3D%2022.0.0-16a34a?style=flat-square)](https://nodejs.org/)
[![Platform: Windows](https://img.shields.io/badge/Platform-Windows%20MSIX-1e293b?style=flat-square)](#)

</div>

> **Non-Affiliation, Attribution & License Notice**
>
> - **Codex Prism is an independent, unofficial open-source port** of [**Obsidian Prism**](https://github.com/RMvdesi/obsidian-prism) by [**RMvdesi**](https://github.com/RMvdesi) adapted for **OpenAI Codex Desktop** (Windows MSIX). It is **not affiliated with, endorsed by, or sponsored by OpenAI LLC or RMvdesi**.
> - Licensed under the **GNU General Public License v3.0 (`GPL-3.0-only`)**. Full upstream attributions and derivative modification notices are preserved in [`LICENSE`](./LICENSE), [`NOTICE`](./NOTICE), and [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md).

---

## Key Features

- **Four Optical Themes**:
  - **Obsidian Dark** (`#09090B` / `#0E0E11`), **Warm Charcoal** (`#10100F` / `#141413`), **Daylight Crystal** (`#E8EEF6` / `#F4F7FB`), and **Warm Alabaster** (`#EBE6DC` / `#F6F4EE`), mapped cleanly onto Codex Desktop's native CSS tokens (`--codex-base-*`, `--color-surface*`, `--app-color-background-*`).
  - Automatic dark/light mode tracking plus **Host Native** passthrough.
- **Prism Dock (`Alt + Shift + P`)**:
  - Clean Shadow DOM side dock anchored via a prism button on the right side of the Codex title bar (respecting `navigator.windowControlsOverlay` and native caption buttons).
  - 5 organized tabs: **Appearance**, **Wallpaper**, **Motion & Fonts**, **Mascots**, and **System & About**.
- **Static & Live Video Wallpaper Studio**:
  - Local read-only import of images (`PNG`, `JPG`, `WebP`, `GIF`, `AVIF` up to 25 MB) and looping videos (`MP4`, `WebM` up to 50 MB), stored under `%USERPROFILE%\.codex-prism\wallpapers\`.
  - Controls for dim scrim, blur radius, panel opacity, user bubble opacity, conversation veil, fit/position, and **automatic `0fps` video pause when unfocused**.
  - Protected popovers, menus, dialogs, and tooltips so overlay readability is preserved.
- **Motion, Smooth Caret, Typography & Pixel Companions**:
  - Damped motion presets (`smooth` / `reduced` / `off`), lightweight focus-only smooth caret for `.ProseMirror` / `textarea`, custom UI & code fonts with ligatures, bubble styles (`prism` / `aura` / `classic`), corner geometry, and ambient glow.
  - Optional pixel companions (**Pixel Cat**, **Clawd**, **Deepy Whale**) anchored cleanly to the composer top edge with drag-to-nudge, click interactions, typing bounce, and idle sleep.
- **Zero-Modification Architecture (Survives Codex Updates)**:
  - Never touches `WindowsApps` binaries, `app.asar`, auth credentials, or Codex internal SQLite databases.
  - Dynamically resolves the latest `OpenAI.Codex` MSIX `PackageFamilyName` and `DevToolsActivePort` at runtime via Windows `IActivationManager` (`--remote-debugging-port=0 --remote-debugging-address=127.0.0.1`).
  - Registers a lightweight user-level Scheduled Task (`CodexPrismDaemon`) + Start Menu shortcut `Codex (Prism)` + silent VBScript launchers, while keeping an untouched fallback `LaunchOfficialCodex.cmd`.
  - Automatically skips Codex's built-in `/avatar-overlay`, `pet`, and `extension` windows.

---

## Quick Start (Windows, Node.js >= 22)

Zero third-party `npm` dependencies required:

```powershell
git clone https://github.com/XiGuaOhh/codex-prism.git
cd codex-prism

# 1. Install shortcuts, register silent logon daemon, and attach to Codex
npm run install:codex

# 2. Inspect installation & runtime status
npm run status
npm run doctor

# 3. Read-only DOM contract probe against live Codex window
npm run probe
```

### Shortcuts & Usage
- Press **`Alt + Shift + P`** (or click the Prism icon in the title bar) to toggle **Prism Dock**.
- Launch Codex from Start Menu **`Codex (Prism)`** (or run `npm run launch`) so the local loopback debugging port is enabled on startup.
- If a Codex Store update relaunches the window without the local port, finish your current work, quit Codex from the tray, and reopen via **`Codex (Prism)`** — the daemon automatically re-attaches without losing any theme config or wallpapers.

### Uninstall

```powershell
# Remove daemon, scheduled task, Start Menu shortcut, and live injected UI (preserves ~/.codex-prism/wallpapers)
npm run uninstall:codex

# Full purge including saved wallpapers and config
node bin/codex-prism.mjs uninstall --purge
```

---

## Development & Verification

```powershell
npm test         # Unit tests (schema, CDP target filter, runtime bundle syntax, privacy gate)
npm run test:gates  # Privacy, security, and GPL-3.0 / NOTICE compliance check
npm run probe    # Read-only Codex Desktop DOM & CSS token probe
```

---

## Security & Privacy Boundaries

- **100% Local**: Zero remote analytics, zero external telemetry, zero modification of Codex binaries or network requests.
- **Loopback CDP Allowlist**: Communicates only with verified official `OpenAI.Codex` loopback endpoints using standard `Page.*` and `Runtime.*` inspection/injection methods.
- **Clean Repo Separation**: User config and imported wallpapers live exclusively in `%USERPROFILE%\.codex-prism\` outside the repository.
