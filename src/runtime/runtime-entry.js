/* Codex Prism — Main Renderer Coordinator Entrypoint
 * Guards target protocol, coordinates theme attributes, wallpaper, caret, mascot & Prism Dock.
 * Licensed under GPL-3.0-only
 */
(function (root) {
  'use strict';

  const doc = document;
  const win = window;

  if (win.top !== win || location.protocol !== 'app:' || location.host !== '-') return;
  if (location.pathname !== '/index.html' && location.pathname !== '/detached-window.html') return;
  if (new URLSearchParams(location.search).get('initialRoute')?.startsWith('/avatar-overlay')) return;

  const VERSION = '__CODEX_PRISM_VERSION__';
  const STYLE_CSS = '__CODEX_PRISM_CSS__';

  if (win.__codexPrismVersion === VERSION && doc.getElementById('codex-prism-dock-host')) {
    return;
  }
  if (typeof win.__codexPrismDispose === 'function') {
    try { win.__codexPrismDispose(); } catch {}
  }

  let disposed = false;
  let config = __CODEX_PRISM_INITIAL_CONFIG__;
  let saveTimer = null;
  let styleEl = null;
  let themeObs = null;
  let headObs = null;

  const wallpaperEngine = root.__codexPrismWallpaperFactory.mountWallpaperEngine({ doc, win });
  const caretEngine = root.__codexPrismCaretFactory.mountSmoothCaret({ doc, win });
  const mascotEngine = root.__codexPrismMascotFactory.mountMascotCompanion({ doc, win });
  let dockEngine = null;

  function sendHost(payload) {
    try {
      if (typeof win.__codexPrismHostCall === 'function') {
        win.__codexPrismHostCall(JSON.stringify(payload));
        return true;
      }
    } catch {}
    return false;
  }

  function scheduleSaveConfig() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      saveTimer = null;
      sendHost({ type: 'saveConfig', config });
    }, 160);
  }

  function mergeConfigPatch(patch) {
    config = {
      ...config,
      ...patch,
      wallpaper: { ...(config.wallpaper || {}), ...(patch.wallpaper || {}) },
      mascot: { ...(config.mascot || {}), ...(patch.mascot || {}) },
    };
    applyAll();
    scheduleSaveConfig();
  }

  function ensureStyleEl() {
    if (disposed || !doc.head) return;
    if (!styleEl || !styleEl.isConnected) {
      styleEl = doc.getElementById('codex-prism-styles');
      if (!styleEl) {
        styleEl = doc.createElement('style');
        styleEl.id = 'codex-prism-styles';
        styleEl.textContent = STYLE_CSS;
      }
      doc.head.appendChild(styleEl);
    } else if (doc.head.lastElementChild !== styleEl) {
      doc.head.appendChild(styleEl);
    }
  }

  function applyRootAttributes() {
    const de = doc.documentElement;
    const on = config?.enabled !== false;
    de.setAttribute('data-codex-prism-enabled', on ? '1' : '0');

    const darkPal = config?.darkPalette || 'obsidian';
    const lightPreset = config?.lightPreset || 'crystal';
    if (on && darkPal !== 'host') de.setAttribute('data-codex-prism-palette', darkPal);
    else de.removeAttribute('data-codex-prism-palette');

    if (on && lightPreset !== 'host') de.setAttribute('data-codex-prism-light', lightPreset);
    else de.removeAttribute('data-codex-prism-light');

    if (on) {
      de.setAttribute('data-codex-prism-bubble', config?.bubbleStyle || 'prism');
      de.setAttribute('data-codex-prism-corners', config?.cornerStyle || 'balanced');
      de.setAttribute('data-codex-prism-motion', config?.motionLevel || 'smooth');
      de.setAttribute('data-codex-prism-glow', config?.ambientGlow !== false ? '1' : '0');
      de.setAttribute('data-codex-prism-ligatures', config?.codeLigatures !== false ? '1' : '0');

      if (config?.uiFont && config.uiFont !== 'default') {
        de.setAttribute('data-codex-prism-ui-font', '1');
        de.style.setProperty('--codex-prism-ui-font', config.uiFont);
      } else {
        de.removeAttribute('data-codex-prism-ui-font');
        de.style.removeProperty('--codex-prism-ui-font');
      }

      if (config?.codeFont && config.codeFont !== 'default') {
        de.setAttribute('data-codex-prism-code-font', '1');
        de.style.setProperty('--codex-prism-code-font', config.codeFont);
      } else {
        de.removeAttribute('data-codex-prism-code-font');
        de.style.removeProperty('--codex-prism-code-font');
      }
    } else {
      for (const attr of [
        'data-codex-prism-bubble',
        'data-codex-prism-corners',
        'data-codex-prism-motion',
        'data-codex-prism-glow',
        'data-codex-prism-ligatures',
        'data-codex-prism-ui-font',
        'data-codex-prism-code-font',
      ]) {
        de.removeAttribute(attr);
      }
    }
  }

  function applyAll() {
    if (disposed) return;
    ensureStyleEl();
    applyRootAttributes();
    wallpaperEngine.apply(config);
    caretEngine.apply(config);
    mascotEngine.apply(config);
    dockEngine?.apply(config);
  }

  function boot() {
    if (disposed || !doc.getElementById('root')) return;
    win.__codexPrismVersion = VERSION;
    doc.querySelectorAll('[data-codex-prism-titlebar-anchor]').forEach((e) => e.removeAttribute('data-codex-prism-titlebar-anchor'));

    ensureStyleEl();
    dockEngine = root.__codexPrismDockFactory.mountPrismDock({
      doc,
      win,
      wallpaperEngine,
      sendHost,
      onPatchConfig: mergeConfigPatch,
      onResetConfig: () => sendHost({ type: 'resetConfig' }),
    });

    themeObs = new MutationObserver(() => applyRootAttributes());
    themeObs.observe(doc.documentElement, { attributes: true, attributeFilter: ['data-theme', 'lang'] });

    headObs = new MutationObserver(() => ensureStyleEl());
    if (doc.head) headObs.observe(doc.head, { childList: true });

    win.__codexPrismApplyHostState = async (nextCfg, includesMedia) => {
      if (disposed || !nextCfg) return false;
      config = nextCfg;
      win.__codexPrismStateRevision = String(nextCfg._revision || '');
      if (includesMedia) {
        try {
          if (nextCfg.wallpaper?.file && Array.isArray(win.__codexPrismIncomingMedia) && win.__codexPrismIncomingMedia.length > 0) {
            const b64 = win.__codexPrismIncomingMedia.join('');
            const bin = atob(b64);
            const bytes = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
            const mime = nextCfg.wallpaper.mime || 'image/png';
            const blob = new Blob([bytes], { type: mime });
            wallpaperEngine.setMediaBlob(blob, mime, config);
          } else {
            wallpaperEngine.setMediaBlob(null, '', config);
          }
        } finally {
          delete win.__codexPrismIncomingMedia;
        }
      }
      applyAll();
      return true;
    };

    win.__codexPrismDispose = () => {
      if (disposed) return;
      disposed = true;
      if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
      themeObs?.disconnect();
      headObs?.disconnect();
      dockEngine?.destroy();
      mascotEngine.destroy();
      caretEngine.destroy();
      wallpaperEngine.destroy();
      doc.querySelectorAll('[data-codex-prism-titlebar-anchor]').forEach((e) => e.removeAttribute('data-codex-prism-titlebar-anchor'));
      styleEl?.remove();
      const de = doc.documentElement;
      for (const attr of [
        'data-codex-prism-enabled',
        'data-codex-prism-palette',
        'data-codex-prism-light',
        'data-codex-prism-bubble',
        'data-codex-prism-corners',
        'data-codex-prism-motion',
        'data-codex-prism-glow',
        'data-codex-prism-ligatures',
        'data-codex-prism-ui-font',
        'data-codex-prism-code-font',
        'data-codex-prism-wallpaper',
      ]) {
        de.removeAttribute(attr);
      }
      for (const p of Array.from(de.style)) {
        if (p.startsWith('--codex-prism-')) de.style.removeProperty(p);
      }
      delete win.__codexPrismVersion;
      delete win.__codexPrismStateRevision;
      delete win.__codexPrismApplyHostState;
      delete win.__codexPrismDispose;
      delete win.__codexPrismIncomingMedia;
      delete win.__codexPrismWallpaperFactory;
      delete win.__codexPrismCaretFactory;
      delete win.__codexPrismMascotFactory;
      delete win.__codexPrismDockFactory;
    };

    applyAll();
    sendHost({ type: 'requestSync' });
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
