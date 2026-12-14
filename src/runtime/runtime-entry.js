/* Renderer coordinator · Codex Prism · GPL-3.0-only · 2026-12-14 */
let config = initial, disposed = false, dock, effects, mascot, caret, paper, colors, styleEl;
let thumbs = Object.create(null);
const lifetime = new AbortController();
const reducedQuery = win.matchMedia('(prefers-reduced-motion: reduce)');
const listen = (target, event, fn, options = {}) =>
  target?.addEventListener(event, fn, { ...options, signal: lifetime.signal });
const setAttr = (el, name, val) => {
  if (val == null) el.removeAttribute(name);
  else if (el.getAttribute(name) !== String(val)) el.setAttribute(name, String(val));
};
const mode = () => config.themeMode === 'auto' ? (de.dataset.theme === 'light' ? 'light' : 'dark') : config.themeMode;
const palette = () => mode() === 'dark' ? config.darkPalette : config.lightPreset;
const spectrum = () => config.accent !== 'follow' ? config.accent :
  ['warm', 'alabaster'].includes(palette()) ? 'warm' : 'default';
const motion = () => config.enabled && !reducedQuery.matches && de.dataset.reducedMotion !== 'true' ? config.motionLevel : 'off';
const moving = () => ['smooth', 'ultra'].includes(motion());
const text = (zh, en) => (config.language === 'auto' ? de.lang || navigator.language : config.language).startsWith('zh') ? zh : en;
const composerSel = '[data-composer-surface-variant]';
const editorSel = composerSel + ' :is(.ProseMirror, [contenteditable="true"], textarea)';
const styleVar = (name, value) => de.style.setProperty('--codex-prism-' + name, value);

function sendHost(payload) {
  if (disposed || typeof win.__codexPrismHostCall !== 'function') return false;
  win.__codexPrismHostCall(JSON.stringify(payload));
  return true;
}

function patchConfig(patch, save = true) {
  config = { ...config, ...patch,
    wallpaper: { ...config.wallpaper, ...patch.wallpaper },
    mascot: { ...config.mascot, ...patch.mascot },
  };
  applyAll(save);
  if (save && !sendHost({ type: 'patchConfig', patch })) dock.offline();
}

function applyAll(refreshDock = true) {
  if (disposed) return;
  const on = config.enabled;
  const attrs = {
    enabled: +on, palette: config.darkPalette, 'light-preset': config.lightPreset,
    theme: mode(), skin: palette(), accent: config.accent, motion: motion(),
    'perf-mode': config.performanceMode ? 'performance' : null,
    'reduce-codex-motion': config.reduceCodexMotion ? '1' : null,
    corners: config.cornerStyle, bubble: config.bubbleStyle, glow: +(config.ambientGlow && config.intensity > 0),
    ligatures: +config.codeLigatures, 'ui-font': +(config.uiFont !== 'default'),
    'code-font': +(config.codeFont !== 'default'),
  };
  for (const [k, v] of Object.entries(attrs)) setAttr(de, 'data-codex-prism-' + k, on || k === 'enabled' ? v : null);
  styleVar('ui-font', config.uiFont);
  styleVar('code-font', config.codeFont);
  styleVar('intensity', config.intensity / 100);
  styleVar('spring', moving() ? springLinear(motion() === 'ultra' ? 'default' : 'snappy').easing : 'ease-out');
  paper.apply(config);
  colors.apply(paper.media);
  caret.apply();
  effects.apply();
  if (refreshDock) dock.apply();
}

function dispose() {
  if (disposed) return;
  disposed = true;
  lifetime.abort();
  for (const object of [dock, effects, mascot, caret, colors, paper]) {
    try { object?.destroy(); } catch (error) { console.warn('Prism cleanup', error.name); }
  }
  styleEl?.remove();
  // The host may preserve cloned, inactive pages across route transitions.
  for (const el of doc.querySelectorAll('[data-codex-prism-prism-box], [data-codex-prism-prism-mirror], [data-cp-stage-parent]')) {
    for (const attr of ['data-codex-prism-prism-box','data-codex-prism-prism-mirror','data-cp-stage-parent']) el.removeAttribute(attr);
  }
  for (const name of de?.getAttributeNames() || []) if (name.startsWith('data-codex-prism-')) de.removeAttribute(name);
  for (const name of [...(de?.style || [])]) if (name.startsWith('--codex-prism-')) de.style.removeProperty(name);
  for (const key of ['Version', 'Instance', 'StateRevision', 'Dispose', 'ApplyHostState', 'IncomingMedia', 'MediaError', 'UpdateState']) {
    delete win['__codexPrism' + key];
  }
}

function boot() {
  de = doc.documentElement;
  if (disposed || excluded() || !doc.getElementById('root')) return dispose();
  try {
    styleEl = doc.createElement('style');
    styleEl.id = 'codex-prism-styles';
    styleEl.textContent = STYLE_CSS;
    doc.head.append(styleEl);
    paper = mountWallpaperEngine({ doc, win });
    colors = mountWallpaperColors();
    caret = mountSmoothCaret();
    mascot = mountMascotCompanion();
    effects = mountConversation();
    dock = mountPrismDock();
    const hostChanges = new MutationObserver(() => excluded() ? dispose() : applyAll());
    hostChanges.observe(de, { attributes: true, attributeFilter: ['data-theme', 'lang', 'data-codex-window-type', 'data-reduced-motion'] });
    const styleChanges = new MutationObserver(() => {
      if (!disposed && !styleEl.isConnected) doc.head.append(styleEl);
    });
    styleChanges.observe(doc.head, { childList: true });
    lifetime.signal.addEventListener('abort', () => { hostChanges.disconnect(); styleChanges.disconnect(); });
    listen(reducedQuery, 'change', applyAll);
    win.__codexPrismApplyHostState = (next, includesMedia) => {
      if (disposed || !next) return false;
      const { _revision, _thumbs, ...settings } = next;
      if (_thumbs) thumbs = _thumbs;
      config = settings;
      win.__codexPrismStateRevision = String(_revision || '');
      if (includesMedia) {
        const parts = win.__codexPrismIncomingMedia;
        delete win.__codexPrismIncomingMedia;
        const mime = config.wallpaper.mime;
        // Decode each aligned chunk separately to bound peak video memory.
        const decode = list => list?.length && config.wallpaper.file ? new Blob(list.map(chunk =>
          Uint8Array.fromBase64 ? Uint8Array.fromBase64(chunk) : Uint8Array.from(atob(chunk), c => c.charCodeAt(0))
        ), { type: mime }) : null;
        paper.setMediaBlob(decode(parts), mime, config, parts?.index, decode(parts?.low));
      }
      applyAll();
      const wp = config.wallpaper;
      if (includesMedia && config.enabled && wp.enabled && !wp.scene &&
          wp.file === catalogs.spectrum.file && !paper.getPreviewUrl(wp.file)) {
        dock.mediaError('spectrum');
      } else dock.synced(includesMedia);
      return true;
    };
    win.__codexPrismMediaError = reason => dock.mediaError(reason);
    win.__codexPrismUpdateState = dock.updateState;
    applyAll();
    win.__codexPrismInstance = instance;
    win.__codexPrismVersion = VERSION;
    sendHost({ type: 'requestSync' });
  } catch (error) {
    dispose();
    throw error;
  }
}
win.__codexPrismDispose = dispose;
if (doc.readyState === 'loading') listen(doc, 'DOMContentLoaded', boot, { once: true });
else boot();
