/* Codex Prism — Shadow DOM Prism Dock (Alt+Shift+P)
 * Bilingual (zh-CN / en), 5 tabs (Appearance, Wallpaper, Motion & Fonts, Mascot, System & About)
 * Licensed under GPL-3.0-only (Ported from RMvdesi/obsidian-prism for OpenAI Codex Desktop)
 */
(function (root) {
  'use strict';

  const I18N = {
    'zh-CN': {
      dockTitle: 'Codex Prism 控制坞',
      toggleTitle: 'Codex Prism (Alt+Shift+P)',
      tabAppearance: '外观',
      tabWallpaper: '壁纸',
      tabMotion: '动效字体',
      tabMascot: '桌宠',
      tabSystem: '关于',
      masterEnabled: '启用 Codex Prism 光学套件',
      darkPalette: '暗色光学主题',
      lightPreset: '浅色光学主题',
      palObsidian: 'Obsidian Dark (黑曜)',
      palWarm: 'Warm Charcoal (暖炭)',
      palHost: '跟随原生 (Host)',
      lightCrystal: 'Daylight Crystal (冷晶)',
      lightAlabaster: 'Warm Alabaster (暖白)',
      bubbleStyle: '用户气泡材质',
      bubPrism: '棱镜玻璃 (Prism)',
      bubAura: '柔雾光晕 (Aura)',
      bubClassic: '经典扁平 (Classic)',
      cornerStyle: '圆角尺度',
      corBalanced: '均衡',
      corSoft: '柔和',
      corSharp: '紧凑',
      ambientGlow: '底部氛围微光',
      wpPreviewEmpty: '支持 PNG / JPG / WebP / GIF / AVIF / MP4 / WebM',
      wpNone: '尚未选择壁纸',
      wpChoose: '导入本地图片或视频',
      wpChoosing: '正在保存媒体…',
      wpEnabled: '启用壁纸渲染',
      wpRemove: '移除壁纸',
      wpDim: '背景遮罩',
      wpBlur: '模糊程度',
      wpPanelAlpha: '面板不透明度',
      wpBubbleAlpha: '气泡不透明度',
      wpConvOverlay: '对话层蒙版',
      wpFit: '画面适配',
      fitCover: '铺满窗口',
      fitContain: '完整显示',
      wpPos: '对齐位置',
      posCenter: '居中',
      posTop: '靠上',
      posBottom: '靠下',
      posLeft: '靠左',
      posRight: '靠右',
      wpPauseBlur: '窗口失焦自动暂停视频 (0fps)',
      motionLevel: '阻尼动效档位',
      motSmooth: '顺滑阻尼',
      motReduced: '轻量快速',
      motOff: '关闭动效',
      smoothCaret: '输入框丝滑光标',
      uiFont: '界面字体',
      codeFont: '代码等宽字体',
      fontDefault: '跟随默认',
      codeLigatures: '启用代码连字 (Ligatures)',
      mascotEnabled: '启用像素伙伴桌宠',
      mascotSpecies: '选择伙伴角色',
      spCat: '小紫猫 (Pixel Cat)',
      spClawd: 'Clawd (橙色伙伴)',
      spWhale: 'Deepy (像素鲸)',
      mascotSize: '伙伴尺寸',
      szMd: '标准',
      szSm: '小巧',
      mascotSleep: '25 秒无操作自动休眠',
      langLabel: '界面语言',
      langAuto: '跟随系统',
      statusConnected: '守护状态：已连接本地守护进程',
      statusOffline: '守护状态：未检测到宿主连接',
      resetBtn: '恢复默认设置',
      resetConfirm: '确认恢复 Codex Prism 默认参数？（已导入的壁纸文件会保留）',
      aboutHeading: '开源协议与上游署名',
      aboutBody:
        'Codex Prism 是基于 RMvdesi/obsidian-prism 改编的非官方衍生移植版，整体遵循 GNU GPL-3.0-only 开源。感谢上游作者 RMvdesi 及社区开源贡献者，本项目与 OpenAI LLC 及 RMvdesi 无官方隶属关系。',
      footerHint: '快捷键 Alt + Shift + P · 配置与壁纸持久化保存在 %USERPROFILE%\\.codex-prism',
      savedMsg: '已保存并实时生效。',
      wpSavedMsg: '壁纸已持久化到本机磁盘。',
      wpRemovedMsg: '已移除壁纸。',
    },
    en: {
      dockTitle: 'Codex Prism Dock',
      toggleTitle: 'Codex Prism (Alt+Shift+P)',
      tabAppearance: 'Theme',
      tabWallpaper: 'Wallpaper',
      tabMotion: 'Motion',
      tabMascot: 'Mascot',
      tabSystem: 'About',
      masterEnabled: 'Enable Codex Prism Suite',
      darkPalette: 'Dark Optical Palette',
      lightPreset: 'Light Optical Preset',
      palObsidian: 'Obsidian Dark',
      palWarm: 'Warm Charcoal',
      palHost: 'Host Native',
      lightCrystal: 'Daylight Crystal',
      lightAlabaster: 'Warm Alabaster',
      bubbleStyle: 'User Bubble Style',
      bubPrism: 'Prism Glass',
      bubAura: 'Aura Glow',
      bubClassic: 'Classic Flat',
      cornerStyle: 'Corner Scale',
      corBalanced: 'Balanced',
      corSoft: 'Soft',
      corSharp: 'Compact',
      ambientGlow: 'Bottom Ambient Glow',
      wpPreviewEmpty: 'PNG / JPG / WebP / GIF / AVIF / MP4 / WebM',
      wpNone: 'No wallpaper selected',
      wpChoose: 'Import Local Image or Video',
      wpChoosing: 'Saving media...',
      wpEnabled: 'Enable Wallpaper',
      wpRemove: 'Remove',
      wpDim: 'Dim Scrim',
      wpBlur: 'Blur Radius',
      wpPanelAlpha: 'Panel Opacity',
      wpBubbleAlpha: 'Bubble Opacity',
      wpConvOverlay: 'Surface Scrim',
      wpFit: 'Media Fit',
      fitCover: 'Cover',
      fitContain: 'Contain',
      wpPos: 'Alignment',
      posCenter: 'Center',
      posTop: 'Top',
      posBottom: 'Bottom',
      posLeft: 'Left',
      posRight: 'Right',
      wpPauseBlur: 'Pause video on blur (0fps)',
      motionLevel: 'Damped Motion',
      motSmooth: 'Smooth',
      motReduced: 'Reduced',
      motOff: 'Off',
      smoothCaret: 'Composer Smooth Caret',
      uiFont: 'UI Font',
      codeFont: 'Code Font',
      fontDefault: 'Default',
      codeLigatures: 'Enable Code Ligatures',
      mascotEnabled: 'Enable Pixel Companion',
      mascotSpecies: 'Companion',
      spCat: 'Pixel Cat',
      spClawd: 'Clawd',
      spWhale: 'Deepy Whale',
      mascotSize: 'Size',
      szMd: 'Medium',
      szSm: 'Small',
      mascotSleep: 'Auto-sleep after 25s idle',
      langLabel: 'Language',
      langAuto: 'Auto',
      statusConnected: 'Daemon: Connected',
      statusOffline: 'Daemon: Disconnected',
      resetBtn: 'Reset Defaults',
      resetConfirm: 'Reset Codex Prism settings to defaults? (Wallpaper files stay on disk)',
      aboutHeading: 'License & Upstream Attribution',
      aboutBody:
        'Codex Prism is an unofficial derivative port of RMvdesi/obsidian-prism licensed under GNU GPL-3.0-only. Full credit to RMvdesi and upstream contributors. Not affiliated with OpenAI LLC or RMvdesi.',
      footerHint: 'Shortcut Alt + Shift + P · Stored in %USERPROFILE%\\.codex-prism',
      savedMsg: 'Saved.',
      wpSavedMsg: 'Wallpaper saved locally.',
      wpRemovedMsg: 'Wallpaper removed.',
    },
  };

  function resolveLang(cfgLang, doc) {
    if (cfgLang === 'zh-CN' || cfgLang === 'en') return cfgLang;
    const htmlLang = (doc.documentElement.getAttribute('lang') || navigator.language || '').toLowerCase();
    return htmlLang.startsWith('zh') ? 'zh-CN' : 'en';
  }

  function mountPrismDock({ doc = document, win = window, wallpaperEngine, onPatchConfig, onResetConfig, sendHost } = {}) {
    let host = null;
    let shadow = null;
    let panelEl = null;
    let toggleBtn = null;
    let titlebar = null;
    let titlebarResizeObs = null;
    let domObs = null;
    let posRaf = 0;
    let open = false;
    let activeTab = 'appearance';
    let busy = false;
    let curCfg = null;
    let destroyed = false;

    const cleanup = [];
    const listen = (t, type, fn, opts) => {
      t.addEventListener(type, fn, opts);
      cleanup.push(() => t.removeEventListener(type, fn, opts));
    };

    function t(key) {
      const lang = resolveLang(curCfg?.language, doc);
      return (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
    }

    function isExcludedWindow() {
      const wt = doc.documentElement.getAttribute('data-codex-window-type');
      return wt === 'extension' || wt === 'avatar' || wt === 'pet';
    }

    function syncPosition() {
      posRaf = 0;
      if (destroyed || !host || isExcludedWindow()) return;
      const overlay = navigator.windowControlsOverlay;
      const overlayRect = overlay?.visible ? overlay.getTitlebarAreaRect() : null;
      const nextTitlebar =
        doc.querySelector('header[data-app-shell-titlebar="true"]') ||
        doc.querySelector('[data-app-shell-titlebar="true"]');
      const nextRect = nextTitlebar?.getBoundingClientRect();
      const safeBar = nextRect && nextRect.height > 0 && nextRect.height <= 80 ? nextTitlebar : null;
      if (safeBar !== titlebar) {
        titlebar?.removeAttribute('data-codex-prism-titlebar-anchor');
        titlebarResizeObs?.disconnect();
        titlebar = safeBar;
        if (titlebar) {
          if (typeof ResizeObserver === 'function') {
            titlebarResizeObs = new ResizeObserver(schedulePosition);
            titlebarResizeObs.observe(titlebar);
          }
        }
      }
      const barRect = titlebar?.getBoundingClientRect();
      if (titlebar && !overlayRect?.visible && barRect && barRect.top < 16) {
        titlebar.setAttribute('data-codex-prism-titlebar-anchor', '');
      } else {
        titlebar?.removeAttribute('data-codex-prism-titlebar-anchor');
      }
      const minimize = doc.querySelector('button[aria-label="Minimize"], button[aria-label="最小化"]');
      const minRect = minimize?.getBoundingClientRect();
      const inset = titlebar ? parseFloat(win.getComputedStyle(titlebar).getPropertyValue('--spacing-token-safe-header-right')) : NaN;
      const right =
        overlayRect?.width > 0
          ? Math.max(0, win.innerWidth - (overlayRect.x + overlayRect.width))
          : minRect?.width > 0
            ? Math.max(0, win.innerWidth - minRect.left)
            : Number.isFinite(inset) && inset > 0
              ? inset
              : 138;
      const top = overlayRect?.height > 0 ? overlayRect.y : barRect?.top >= 0 ? barRect.top : 0;
      const height = Math.max(24, Math.min(48, overlayRect?.height || barRect?.height || 32));
      host.style.right = `${Math.round(right)}px`;
      host.style.top = `${Math.round(top)}px`;
      host.style.setProperty('--cp-caption-h', `${Math.round(height)}px`);
    }

    function schedulePosition() {
      if (destroyed || posRaf || !host) return;
      posRaf = win.requestAnimationFrame(syncPosition);
    }

    function setStatus(text, isErr = false) {
      const el = shadow?.querySelector('#cp-status');
      if (!el) return;
      el.textContent = text || '';
      el.dataset.error = String(Boolean(isErr));
    }

    function setOpen(next) {
      open = Boolean(next);
      if (panelEl) panelEl.hidden = !open;
      toggleBtn?.setAttribute('aria-expanded', String(open));
      if (open) shadow?.querySelector('#cp-close')?.focus();
      else toggleBtn?.focus();
    }

    function switchTab(tab) {
      activeTab = tab;
      if (!shadow) return;
      shadow.querySelectorAll('.cp-tab-btn').forEach((btn) => {
        btn.classList.toggle('is-active', btn.getAttribute('data-tab') === tab);
      });
      shadow.querySelectorAll('.cp-pane').forEach((pane) => {
        pane.hidden = pane.getAttribute('data-pane') !== tab;
      });
    }

    function refreshTextsAndValues() {
      if (!shadow || !curCfg) return;
      shadow.querySelectorAll('[data-i18n]').forEach((el) => {
        const k = el.getAttribute('data-i18n');
        if (k) el.textContent = t(k);
      });
      toggleBtn?.setAttribute('title', t('toggleTitle'));

      const setVal = (sel, val) => {
        const el = shadow.querySelector(sel);
        if (el && el.value !== String(val ?? '')) el.value = String(val ?? '');
      };
      const setChecked = (sel, val) => {
        const el = shadow.querySelector(sel);
        if (el) el.checked = Boolean(val);
      };

      setChecked('#cp-enabled', curCfg.enabled);
      setVal('#cp-dark-palette', curCfg.darkPalette);
      setVal('#cp-light-preset', curCfg.lightPreset);
      setVal('#cp-bubble-style', curCfg.bubbleStyle);
      setVal('#cp-corner-style', curCfg.cornerStyle);
      setChecked('#cp-ambient-glow', curCfg.ambientGlow);

      const wp = curCfg.wallpaper || {};
      setChecked('#cp-wp-enabled', wp.enabled);
      setVal('#cp-wp-dim', wp.dim ?? 28);
      setVal('#cp-wp-blur', wp.blur ?? 3);
      setVal('#cp-wp-panel', wp.panelAlpha ?? 56);
      setVal('#cp-wp-bubble', wp.bubbleAlpha ?? 54);
      setVal('#cp-wp-conv', wp.convOverlay ?? 18);
      setVal('#cp-wp-fit', wp.fit || 'cover');
      setVal('#cp-wp-pos', wp.position || 'center');
      setChecked('#cp-wp-pause', wp.pauseOnBlur);

      const outMap = {
        '#cp-wp-dim-val': `${wp.dim ?? 28}%`,
        '#cp-wp-blur-val': `${wp.blur ?? 3} px`,
        '#cp-wp-panel-val': `${wp.panelAlpha ?? 56}%`,
        '#cp-wp-bubble-val': `${wp.bubbleAlpha ?? 54}%`,
        '#cp-wp-conv-val': `${wp.convOverlay ?? 18}%`,
      };
      for (const [s, txt] of Object.entries(outMap)) {
        const o = shadow.querySelector(s);
        if (o) o.textContent = txt;
      }

      const previewUrl = wallpaperEngine?.getPreviewUrl?.() || '';
      const kind = wallpaperEngine?.getKind?.() || 'none';
      const imgEl = shadow.querySelector('#cp-preview-img');
      const vidEl = shadow.querySelector('#cp-preview-vid');
      const emptyEl = shadow.querySelector('#cp-preview-empty');
      if (previewUrl && kind === 'video') {
        if (imgEl) imgEl.hidden = true;
        if (vidEl) {
          vidEl.hidden = false;
          if (vidEl.src !== previewUrl) vidEl.src = previewUrl;
        }
        if (emptyEl) emptyEl.hidden = true;
      } else if (previewUrl && kind === 'image') {
        if (vidEl) { vidEl.hidden = true; vidEl.removeAttribute('src'); }
        if (imgEl) {
          imgEl.hidden = false;
          if (imgEl.src !== previewUrl) imgEl.src = previewUrl;
        }
        if (emptyEl) emptyEl.hidden = true;
      } else {
        if (imgEl) { imgEl.hidden = true; imgEl.removeAttribute('src'); }
        if (vidEl) { vidEl.hidden = true; vidEl.removeAttribute('src'); }
        if (emptyEl) emptyEl.hidden = false;
      }

      const fnEl = shadow.querySelector('#cp-wp-name');
      if (fnEl) fnEl.textContent = wp.name || t('wpNone');
      const chooseBtn = shadow.querySelector('#cp-wp-choose');
      if (chooseBtn) {
        chooseBtn.disabled = busy;
        chooseBtn.textContent = busy ? t('wpChoosing') : t('wpChoose');
      }
      const removeBtn = shadow.querySelector('#cp-wp-remove');
      if (removeBtn) removeBtn.disabled = busy || !wp.file;

      setVal('#cp-motion-level', curCfg.motionLevel);
      setChecked('#cp-smooth-caret', curCfg.smoothCaret);
      setVal('#cp-ui-font', curCfg.uiFont);
      setVal('#cp-code-font', curCfg.codeFont);
      setChecked('#cp-code-ligatures', curCfg.codeLigatures);

      const ms = curCfg.mascot || {};
      setChecked('#cp-ms-enabled', ms.enabled);
      setVal('#cp-ms-species', ms.species);
      setVal('#cp-ms-size', ms.size);
      setChecked('#cp-ms-sleep', ms.sleepOnIdle);

      setVal('#cp-language', curCfg.language);
      const daemonEl = shadow.querySelector('#cp-daemon-state');
      if (daemonEl) {
        const connected = typeof win.__codexPrismHostCall === 'function';
        daemonEl.textContent = connected ? t('statusConnected') : t('statusOffline');
      }
    }

    function ensureMounted() {
      if (destroyed || isExcludedWindow()) return;
      if (host && host.isConnected) return;
      host = doc.getElementById('codex-prism-dock-host');
      if (host) host.remove();

      host = doc.createElement('div');
      host.id = 'codex-prism-dock-host';
      host.style.cssText = 'position:fixed;right:138px;top:0;z-index:2147483640;pointer-events:none;-webkit-app-region:no-drag;';
      shadow = host.attachShadow({ mode: 'open' });
      shadow.innerHTML = `
        <style>
          :host {
            color-scheme: dark;
            font: 13px/1.45 "Segoe UI Variable Text", "Microsoft YaHei UI", system-ui, sans-serif;
            color: var(--codex-prism-ink, #f2f2f5);
          }
          * { box-sizing: border-box; }
          [hidden] { display: none !important; }
          button, select, input { font: inherit; color: inherit; }
          button, select, input[type="range"], input[type="checkbox"] { cursor: pointer; }
          #cp-toggle {
            pointer-events: auto;
            -webkit-app-region: no-drag;
            display: flex;
            align-items: center;
            justify-content: center;
            width: 38px;
            height: var(--cp-caption-h, 32px);
            border: 0;
            border-radius: 6px;
            background: transparent;
            color: var(--codex-prism-ink, #f2f2f5);
            opacity: 0.86;
            transition: background 150ms ease, opacity 150ms ease;
          }
          #cp-toggle:hover, #cp-toggle[aria-expanded="true"] {
            opacity: 1;
            background: rgba(128, 145, 175, 0.18);
          }
          #cp-toggle svg { width: 17px; height: 17px; }
          #cp-panel {
            pointer-events: auto;
            position: absolute;
            top: calc(var(--cp-caption-h, 32px) + 8px);
            right: 4px;
            width: min(376px, calc(100vw - 24px));
            max-height: calc(100vh - var(--cp-caption-h, 32px) - 24px);
            display: flex;
            flex-direction: column;
            background: var(--codex-prism-popup-bg, rgba(18, 19, 24, 0.96));
            border: 1px solid var(--codex-prism-border, rgba(255,255,255,0.12));
            border-radius: 16px;
            box-shadow: 0 18px 48px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.08);
            backdrop-filter: blur(22px) saturate(1.25);
            overflow: hidden;
          }
          .cp-head {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 13px 16px 10px;
            border-bottom: 1px solid var(--codex-prism-border, rgba(255,255,255,0.08));
          }
          .cp-brand { display: flex; align-items: center; gap: 8px; font-weight: 650; font-size: 14px; }
          .cp-close {
            border: 0;
            background: transparent;
            width: 26px;
            height: 26px;
            border-radius: 8px;
            font-size: 18px;
            line-height: 1;
            opacity: 0.72;
          }
          .cp-close:hover { background: rgba(128,145,175,0.18); opacity: 1; }
          .cp-tabs {
            display: grid;
            grid-template-columns: repeat(5, 1fr);
            gap: 4px;
            padding: 8px 12px;
            border-bottom: 1px solid var(--codex-prism-border, rgba(255,255,255,0.08));
          }
          .cp-tab-btn {
            border: 0;
            background: transparent;
            border-radius: 8px;
            padding: 6px 4px;
            font-size: 12px;
            opacity: 0.72;
            transition: background 140ms ease, opacity 140ms ease;
          }
          .cp-tab-btn:hover { background: rgba(128,145,175,0.14); opacity: 0.95; }
          .cp-tab-btn.is-active {
            background: color-mix(in srgb, var(--codex-prism-accent, #669df6) 22%, transparent);
            color: var(--codex-prism-ink, #fff);
            opacity: 1;
            font-weight: 600;
          }
          .cp-body {
            padding: 14px 16px;
            overflow-y: auto;
            display: flex;
            flex-direction: column;
            gap: 12px;
          }
          .cp-pane { display: flex; flex-direction: column; gap: 12px; }
          .cp-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
          }
          .cp-col { display: flex; flex-direction: column; gap: 6px; }
          .cp-slider-lbl { display: flex; justify-content: space-between; font-size: 12.5px; }
          .cp-slider-lbl output { font-variant-numeric: tabular-nums; opacity: 0.78; }
          input[type="range"] { width: 100%; accent-color: var(--codex-prism-accent, #669df6); margin: 0; }
          input[type="checkbox"] { width: 16px; height: 16px; accent-color: var(--codex-prism-accent, #669df6); }
          select {
            max-width: 175px;
            padding: 5px 8px;
            border-radius: 8px;
            background: rgba(128, 145, 175, 0.14);
            border: 1px solid var(--codex-prism-border, rgba(255,255,255,0.14));
          }
          select option { background: #181a20; color: #f2f2f5; }
          .cp-btn {
            border: 1px solid var(--codex-prism-border, rgba(255,255,255,0.16));
            background: rgba(128, 145, 175, 0.14);
            border-radius: 10px;
            padding: 8px 12px;
            font-weight: 500;
          }
          .cp-btn:hover:not(:disabled) { background: rgba(128, 145, 175, 0.24); }
          .cp-btn:disabled { opacity: 0.45; cursor: default; }
          .cp-btn-primary {
            width: 100%;
            background: var(--codex-prism-accent, #669df6);
            color: #ffffff;
            border-color: transparent;
            font-weight: 600;
          }
          .cp-btn-primary:hover:not(:disabled) { filter: brightness(1.08); background: var(--codex-prism-accent, #669df6); }
          .cp-btn-link {
            border: 0;
            background: none;
            padding: 0;
            font-size: 12px;
            opacity: 0.8;
            text-decoration: underline;
          }
          .cp-preview {
            height: 108px;
            border-radius: 12px;
            border: 1px solid var(--codex-prism-border, rgba(255,255,255,0.14));
            background: linear-gradient(135deg, rgba(102,157,246,0.16), rgba(148,127,214,0.16));
            overflow: hidden;
            display: grid;
            place-items: center;
            position: relative;
          }
          .cp-preview img, .cp-preview video {
            width: 100%;
            height: 100%;
            object-fit: cover;
            display: block;
          }
          .cp-preview span { font-size: 11.5px; opacity: 0.82; padding: 0 12px; text-align: center; }
          .cp-meta { font-size: 12px; opacity: 0.78; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
          .cp-card {
            padding: 11px 12px;
            border-radius: 10px;
            background: rgba(128, 145, 175, 0.08);
            border: 1px solid var(--codex-prism-border, rgba(255,255,255,0.1));
            font-size: 12px;
            line-height: 1.55;
          }
          .cp-card h4 { margin: 0 0 6px; font-size: 12.5px; }
          .cp-card a { color: var(--codex-prism-accent, #669df6); text-decoration: none; }
          .cp-card a:hover { text-decoration: underline; }
          .cp-foot {
            padding: 9px 16px 12px;
            border-top: 1px solid var(--codex-prism-border, rgba(255,255,255,0.08));
            display: flex;
            flex-direction: column;
            gap: 4px;
            font-size: 11px;
            opacity: 0.78;
          }
          #cp-status { min-height: 15px; color: var(--codex-prism-accent, #669df6); }
          #cp-status[data-error="true"] { color: #f87171; }
        </style>
        <button type="button" id="cp-toggle" aria-expanded="false" aria-controls="cp-panel" title="Codex Prism (Alt+Shift+P)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 2.8 20.5 18.2H3.5L12 2.8Z"/>
            <path d="M12 2.8v15.4"/>
            <path d="m12 11.4 8.5 6.8"/>
          </svg>
        </button>
        <section id="cp-panel" role="dialog" aria-labelledby="cp-title" hidden>
          <div class="cp-head">
            <div class="cp-brand">
              <span id="cp-title" data-i18n="dockTitle">Codex Prism Dock</span>
            </div>
            <button type="button" class="cp-close" id="cp-close" aria-label="Close">×</button>
          </div>
          <div class="cp-tabs" role="tablist">
            <button type="button" class="cp-tab-btn is-active" data-tab="appearance" data-i18n="tabAppearance">Appearance</button>
            <button type="button" class="cp-tab-btn" data-tab="wallpaper" data-i18n="tabWallpaper">Wallpaper</button>
            <button type="button" class="cp-tab-btn" data-tab="motion" data-i18n="tabMotion">Motion</button>
            <button type="button" class="cp-tab-btn" data-tab="mascot" data-i18n="tabMascot">Mascot</button>
            <button type="button" class="cp-tab-btn" data-tab="system" data-i18n="tabSystem">About</button>
          </div>
          <div class="cp-body">
            <div class="cp-pane" data-pane="appearance">
              <label class="cp-row"><span data-i18n="masterEnabled">Enable</span><input type="checkbox" id="cp-enabled"></label>
              <div class="cp-row">
                <label for="cp-dark-palette" data-i18n="darkPalette">Dark Palette</label>
                <select id="cp-dark-palette">
                  <option value="obsidian" data-i18n="palObsidian">Obsidian Dark</option>
                  <option value="warm" data-i18n="palWarm">Warm Charcoal</option>
                  <option value="host" data-i18n="palHost">Host Native</option>
                </select>
              </div>
              <div class="cp-row">
                <label for="cp-light-preset" data-i18n="lightPreset">Light Preset</label>
                <select id="cp-light-preset">
                  <option value="crystal" data-i18n="lightCrystal">Daylight Crystal</option>
                  <option value="alabaster" data-i18n="lightAlabaster">Warm Alabaster</option>
                  <option value="host" data-i18n="palHost">Host Native</option>
                </select>
              </div>
              <div class="cp-row">
                <label for="cp-bubble-style" data-i18n="bubbleStyle">Bubble Style</label>
                <select id="cp-bubble-style">
                  <option value="prism" data-i18n="bubPrism">Prism Glass</option>
                  <option value="aura" data-i18n="bubAura">Aura Glow</option>
                  <option value="classic" data-i18n="bubClassic">Classic</option>
                </select>
              </div>
              <div class="cp-row">
                <label for="cp-corner-style" data-i18n="cornerStyle">Corners</label>
                <select id="cp-corner-style">
                  <option value="balanced" data-i18n="corBalanced">Balanced</option>
                  <option value="soft" data-i18n="corSoft">Soft</option>
                  <option value="sharp" data-i18n="corSharp">Compact</option>
                </select>
              </div>
              <label class="cp-row"><span data-i18n="ambientGlow">Ambient Glow</span><input type="checkbox" id="cp-ambient-glow"></label>
            </div>

            <div class="cp-pane" data-pane="wallpaper" hidden>
              <div class="cp-preview">
                <img id="cp-preview-img" alt="" hidden>
                <video id="cp-preview-vid" muted loop autoplay playsinline hidden></video>
                <span id="cp-preview-empty" data-i18n="wpPreviewEmpty">PNG / JPG / WebP / GIF / AVIF / MP4 / WebM</span>
              </div>
              <div id="cp-wp-name" class="cp-meta"></div>
              <input id="cp-wp-file" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif,video/mp4,video/webm" hidden>
              <button type="button" class="cp-btn cp-btn-primary" id="cp-wp-choose" data-i18n="wpChoose">Import</button>
              <div class="cp-row">
                <label class="cp-row"><input type="checkbox" id="cp-wp-enabled"><span data-i18n="wpEnabled">Enable Wallpaper</span></label>
                <button type="button" class="cp-btn-link" id="cp-wp-remove" data-i18n="wpRemove">Remove</button>
              </div>
              <div class="cp-col">
                <div class="cp-slider-lbl"><span data-i18n="wpDim">Dim</span><output id="cp-wp-dim-val">28%</output></div>
                <input type="range" id="cp-wp-dim" min="0" max="90">
              </div>
              <div class="cp-col">
                <div class="cp-slider-lbl"><span data-i18n="wpBlur">Blur</span><output id="cp-wp-blur-val">3 px</output></div>
                <input type="range" id="cp-wp-blur" min="0" max="24">
              </div>
              <div class="cp-col">
                <div class="cp-slider-lbl"><span data-i18n="wpPanelAlpha">Panel Opacity</span><output id="cp-wp-panel-val">56%</output></div>
                <input type="range" id="cp-wp-panel" min="0" max="100">
              </div>
              <div class="cp-col">
                <div class="cp-slider-lbl"><span data-i18n="wpBubbleAlpha">Bubble Opacity</span><output id="cp-wp-bubble-val">54%</output></div>
                <input type="range" id="cp-wp-bubble" min="0" max="100">
              </div>
              <div class="cp-col">
                <div class="cp-slider-lbl"><span data-i18n="wpConvOverlay">Surface Scrim</span><output id="cp-wp-conv-val">18%</output></div>
                <input type="range" id="cp-wp-conv" min="0" max="85">
              </div>
              <div class="cp-row">
                <label for="cp-wp-fit" data-i18n="wpFit">Fit</label>
                <select id="cp-wp-fit">
                  <option value="cover" data-i18n="fitCover">Cover</option>
                  <option value="contain" data-i18n="fitContain">Contain</option>
                </select>
              </div>
              <div class="cp-row">
                <label for="cp-wp-pos" data-i18n="wpPos">Position</label>
                <select id="cp-wp-pos">
                  <option value="center" data-i18n="posCenter">Center</option>
                  <option value="top" data-i18n="posTop">Top</option>
                  <option value="bottom" data-i18n="posBottom">Bottom</option>
                  <option value="left" data-i18n="posLeft">Left</option>
                  <option value="right" data-i18n="posRight">Right</option>
                </select>
              </div>
              <label class="cp-row"><span data-i18n="wpPauseBlur">Pause video on blur</span><input type="checkbox" id="cp-wp-pause"></label>
            </div>

            <div class="cp-pane" data-pane="motion" hidden>
              <div class="cp-row">
                <label for="cp-motion-level" data-i18n="motionLevel">Damped Motion</label>
                <select id="cp-motion-level">
                  <option value="smooth" data-i18n="motSmooth">Smooth</option>
                  <option value="reduced" data-i18n="motReduced">Reduced</option>
                  <option value="off" data-i18n="motOff">Off</option>
                </select>
              </div>
              <label class="cp-row"><span data-i18n="smoothCaret">Smooth Caret</span><input type="checkbox" id="cp-smooth-caret"></label>
              <div class="cp-row">
                <label for="cp-ui-font" data-i18n="uiFont">UI Font</label>
                <select id="cp-ui-font">
                  <option value="default" data-i18n="fontDefault">Default</option>
                  <option value="Segoe UI Variable Text">Segoe UI Variable</option>
                  <option value="Inter">Inter</option>
                  <option value="PingFang SC">PingFang SC</option>
                  <option value="Microsoft YaHei UI">Microsoft YaHei UI</option>
                </select>
              </div>
              <div class="cp-row">
                <label for="cp-code-font" data-i18n="codeFont">Code Font</label>
                <select id="cp-code-font">
                  <option value="default" data-i18n="fontDefault">Default</option>
                  <option value="Cascadia Code">Cascadia Code</option>
                  <option value="JetBrains Mono">JetBrains Mono</option>
                  <option value="Fira Code">Fira Code</option>
                  <option value="Consolas">Consolas</option>
                </select>
              </div>
              <label class="cp-row"><span data-i18n="codeLigatures">Code Ligatures</span><input type="checkbox" id="cp-code-ligatures"></label>
            </div>

            <div class="cp-pane" data-pane="mascot" hidden>
              <label class="cp-row"><span data-i18n="mascotEnabled">Enable Companion</span><input type="checkbox" id="cp-ms-enabled"></label>
              <div class="cp-row">
                <label for="cp-ms-species" data-i18n="mascotSpecies">Companion</label>
                <select id="cp-ms-species">
                  <option value="cat" data-i18n="spCat">Pixel Cat</option>
                  <option value="clawd" data-i18n="spClawd">Clawd</option>
                  <option value="whale" data-i18n="spWhale">Deepy Whale</option>
                </select>
              </div>
              <div class="cp-row">
                <label for="cp-ms-size" data-i18n="mascotSize">Size</label>
                <select id="cp-ms-size">
                  <option value="md" data-i18n="szMd">Medium</option>
                  <option value="sm" data-i18n="szSm">Small</option>
                </select>
              </div>
              <label class="cp-row"><span data-i18n="mascotSleep">Idle Sleep</span><input type="checkbox" id="cp-ms-sleep"></label>
            </div>

            <div class="cp-pane" data-pane="system" hidden>
              <div class="cp-row">
                <label for="cp-language" data-i18n="langLabel">Language</label>
                <select id="cp-language">
                  <option value="auto" data-i18n="langAuto">Auto</option>
                  <option value="zh-CN">简体中文</option>
                  <option value="en">English</option>
                </select>
              </div>
              <div id="cp-daemon-state" class="cp-meta"></div>
              <button type="button" class="cp-btn" id="cp-reset" data-i18n="resetBtn">Reset Defaults</button>
              <div class="cp-card">
                <h4 data-i18n="aboutHeading">License & Attribution</h4>
                <div data-i18n="aboutBody"></div>
                <div style="margin-top:6px;">
                  <div>Upstream: <a href="https://github.com/RMvdesi/obsidian-prism" target="_blank" rel="noreferrer">RMvdesi/obsidian-prism</a></div>
                  <div>Codex Port: <a href="https://github.com/XiGuaOhh/codex-prism" target="_blank" rel="noreferrer">XiGuaOhh/codex-prism</a> (GPL-3.0-only)</div>
                </div>
              </div>
            </div>
          </div>
          <div class="cp-foot">
            <div id="cp-status" role="status" aria-live="polite"></div>
            <div data-i18n="footerHint"></div>
          </div>
        </section>
      `;

      toggleBtn = shadow.querySelector('#cp-toggle');
      panelEl = shadow.querySelector('#cp-panel');

      toggleBtn.addEventListener('click', () => setOpen(!open));
      shadow.querySelector('#cp-close').addEventListener('click', () => setOpen(false));
      shadow.querySelectorAll('.cp-tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab') || 'appearance'));
      });

      const bindToggle = (sel, makePatch) => {
        shadow.querySelector(sel)?.addEventListener('change', (ev) => {
          onPatchConfig?.(makePatch(Boolean(ev.target.checked)));
          setStatus(t('savedMsg'));
        });
      };
      const bindValue = (sel, evt, makePatch) => {
        shadow.querySelector(sel)?.addEventListener(evt, (ev) => {
          onPatchConfig?.(makePatch(ev.target.value));
          if (evt === 'change') setStatus(t('savedMsg'));
        });
      };

      bindToggle('#cp-enabled', (v) => ({ enabled: v }));
      bindValue('#cp-dark-palette', 'change', (v) => ({ darkPalette: v }));
      bindValue('#cp-light-preset', 'change', (v) => ({ lightPreset: v }));
      bindValue('#cp-bubble-style', 'change', (v) => ({ bubbleStyle: v }));
      bindValue('#cp-corner-style', 'change', (v) => ({ cornerStyle: v }));
      bindToggle('#cp-ambient-glow', (v) => ({ ambientGlow: v }));

      bindToggle('#cp-wp-enabled', (v) => ({ wallpaper: { enabled: v } }));
      bindValue('#cp-wp-dim', 'input', (v) => ({ wallpaper: { dim: Number(v) } }));
      bindValue('#cp-wp-blur', 'input', (v) => ({ wallpaper: { blur: Number(v) } }));
      bindValue('#cp-wp-panel', 'input', (v) => ({ wallpaper: { panelAlpha: Number(v) } }));
      bindValue('#cp-wp-bubble', 'input', (v) => ({ wallpaper: { bubbleAlpha: Number(v) } }));
      bindValue('#cp-wp-conv', 'input', (v) => ({ wallpaper: { convOverlay: Number(v) } }));
      bindValue('#cp-wp-fit', 'change', (v) => ({ wallpaper: { fit: v } }));
      bindValue('#cp-wp-pos', 'change', (v) => ({ wallpaper: { position: v } }));
      bindToggle('#cp-wp-pause', (v) => ({ wallpaper: { pauseOnBlur: v } }));

      shadow.querySelector('#cp-wp-choose').addEventListener('click', () => shadow.querySelector('#cp-wp-file').click());
      shadow.querySelector('#cp-wp-file').addEventListener('change', async (ev) => {
        const file = ev.target.files?.[0];
        ev.target.value = '';
        if (!file || busy) return;
        busy = true;
        refreshTextsAndValues();
        try {
          const res = await wallpaperEngine.uploadMediaFile(file, sendHost);
          wallpaperEngine.setMediaBlob(file, res.mime, curCfg);
          setStatus(t('wpSavedMsg'));
        } catch (err) {
          setStatus(err?.message || 'Import failed', true);
        } finally {
          busy = false;
          refreshTextsAndValues();
        }
      });
      shadow.querySelector('#cp-wp-remove').addEventListener('click', () => {
        if (busy) return;
        sendHost?.({ type: 'wallpaperClear' });
        wallpaperEngine?.setMediaBlob(null, '', curCfg);
        setStatus(t('wpRemovedMsg'));
      });

      bindValue('#cp-motion-level', 'change', (v) => ({ motionLevel: v }));
      bindToggle('#cp-smooth-caret', (v) => ({ smoothCaret: v }));
      bindValue('#cp-ui-font', 'change', (v) => ({ uiFont: v }));
      bindValue('#cp-code-font', 'change', (v) => ({ codeFont: v }));
      bindToggle('#cp-code-ligatures', (v) => ({ codeLigatures: v }));

      bindToggle('#cp-ms-enabled', (v) => ({ mascot: { enabled: v } }));
      bindValue('#cp-ms-species', 'change', (v) => ({ mascot: { species: v } }));
      bindValue('#cp-ms-size', 'change', (v) => ({ mascot: { size: v } }));
      bindToggle('#cp-ms-sleep', (v) => ({ mascot: { sleepOnIdle: v } }));

      bindValue('#cp-language', 'change', (v) => ({ language: v }));
      shadow.querySelector('#cp-reset').addEventListener('click', () => {
        if (win.confirm(t('resetConfirm'))) {
          onResetConfig?.();
          setStatus(t('savedMsg'));
        }
      });

      (doc.body || doc.documentElement).appendChild(host);
      schedulePosition();
    }

    listen(doc, 'keydown', (ev) => {
      if (ev.altKey && ev.shiftKey && ev.code === 'KeyP') {
        ev.preventDefault();
        setOpen(!open);
      } else if (ev.key === 'Escape' && open) {
        ev.preventDefault();
        ev.stopPropagation();
        setOpen(false);
      }
    }, true);

    listen(doc, 'pointerdown', (ev) => {
      if (open && host && !ev.composedPath().includes(host)) {
        setOpen(false);
      }
    });

    listen(win, 'resize', schedulePosition);
    if (navigator.windowControlsOverlay) {
      listen(navigator.windowControlsOverlay, 'geometrychange', schedulePosition);
    }

    domObs = new MutationObserver(() => {
      if (!destroyed && !titlebar?.isConnected) schedulePosition();
    });
    if (doc.body) {
      domObs.observe(doc.body, { childList: true, subtree: true });
    }

    function apply(cfg) {
      if (destroyed) return;
      curCfg = cfg;
      if (isExcludedWindow()) return;
      ensureMounted();
      refreshTextsAndValues();
      schedulePosition();
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      domObs?.disconnect();
      domObs = null;
      titlebarResizeObs?.disconnect();
      titlebarResizeObs = null;
      titlebar?.removeAttribute('data-codex-prism-titlebar-anchor');
      if (posRaf) {
        try { win.cancelAnimationFrame(posRaf); } catch {}
        posRaf = 0;
      }
      for (const fn of cleanup.splice(0)) {
        try { fn(); } catch {}
      }
      if (host) {
        host.remove();
        host = null;
      }
      shadow = null;
      panelEl = null;
      toggleBtn = null;
    }

    return { apply, destroy, setOpen };
  }

  root.__codexPrismDockFactory = { mountPrismDock };
})(typeof globalThis !== 'undefined' ? globalThis : window);
