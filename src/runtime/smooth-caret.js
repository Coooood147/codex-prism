/* Codex Prism — Lightweight Focus-Scoped Smooth Caret for Codex Composer
 * Zero background polling when unfocused; adapts automatically to .ProseMirror / textarea.
 * Licensed under GPL-3.0-only
 */
(function (root) {
  'use strict';

  const COMPOSER_INPUT_SEL = '[data-composer-surface-variant] :is(.ProseMirror, [contenteditable="true"], textarea)';

  function mountSmoothCaret({ doc = document, win = window } = {}) {
    let caretEl = null;
    let enabled = true;
    let motionOff = false;
    let rafId = 0;
    let activeTarget = null;
    let destroyed = false;

    const cleanup = [];
    const listen = (t, type, fn, opts) => {
      t.addEventListener(type, fn, opts);
      cleanup.push(() => t.removeEventListener(type, fn, opts));
    };

    function hideCaret() {
      if (caretEl) caretEl.style.opacity = '0';
    }

    function ensureCaretEl() {
      if (destroyed) return null;
      if (caretEl && caretEl.isConnected) return caretEl;
      caretEl = doc.getElementById('codex-prism-caret');
      if (!caretEl) {
        caretEl = doc.createElement('div');
        caretEl.id = 'codex-prism-caret';
        caretEl.setAttribute('aria-hidden', 'true');
        (doc.body || doc.documentElement).appendChild(caretEl);
      }
      return caretEl;
    }

    function computeCaretRect() {
      if (!activeTarget || !activeTarget.isConnected) return null;
      if (activeTarget.tagName === 'TEXTAREA') {
        return null;
      }
      const sel = win.getSelection?.();
      if (!sel || sel.rangeCount === 0 || !sel.isCollapsed) return null;
      const range = sel.getRangeAt(0);
      if (!activeTarget.contains(range.startContainer)) return null;
      const rects = range.getClientRects();
      if (rects && rects.length > 0) {
        const r = rects[rects.length - 1];
        if (r.height > 0) return r;
      }
      // Fallback for empty line inside ProseMirror
      const node = range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement;
      if (node && typeof node.getBoundingClientRect === 'function') {
        const nr = node.getBoundingClientRect();
        const lh = parseFloat(win.getComputedStyle(node).lineHeight) || 20;
        return { left: nr.left, top: nr.top + 2, height: Math.min(24, Math.max(14, lh - 2)) };
      }
      return null;
    }

    function updatePositionNow() {
      rafId = 0;
      if (destroyed || !enabled || motionOff || !activeTarget || doc.hidden) {
        hideCaret();
        return;
      }
      const rect = computeCaretRect();
      if (!rect || !Number.isFinite(rect.left) || !Number.isFinite(rect.top)) {
        hideCaret();
        return;
      }
      const el = ensureCaretEl();
      if (!el) return;
      const h = Math.max(14, Math.min(28, Math.round(rect.height || 18)));
      el.style.height = `${h}px`;
      el.style.transform = `translate3d(${Math.round(rect.left)}px, ${Math.round(rect.top)}px, 0)`;
      el.style.opacity = '0.92';
    }

    function scheduleUpdate() {
      if (destroyed || rafId || !enabled || motionOff || !activeTarget) return;
      rafId = win.requestAnimationFrame(updatePositionNow);
    }

    function refreshActiveTarget() {
      const ae = doc.activeElement;
      const matched = ae && typeof ae.closest === 'function' ? ae.closest(COMPOSER_INPUT_SEL) : null;
      if (matched) {
        activeTarget = matched;
        scheduleUpdate();
      } else {
        activeTarget = null;
        hideCaret();
      }
    }

    listen(doc, 'focusin', refreshActiveTarget, true);
    listen(doc, 'focusout', () => {
      activeTarget = null;
      hideCaret();
    }, true);
    listen(doc, 'selectionchange', () => {
      if (activeTarget) scheduleUpdate();
    });
    listen(doc, 'input', () => {
      if (activeTarget) scheduleUpdate();
    }, true);
    listen(win, 'scroll', () => {
      if (activeTarget) scheduleUpdate();
    }, true);

    function apply(cfg) {
      if (destroyed) return;
      enabled = cfg?.enabled !== false && cfg?.smoothCaret !== false;
      motionOff = cfg?.motionLevel === 'off';
      if (!enabled || motionOff) {
        hideCaret();
      } else {
        refreshActiveTarget();
      }
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      if (rafId) {
        try { win.cancelAnimationFrame(rafId); } catch {}
        rafId = 0;
      }
      for (const fn of cleanup.splice(0)) {
        try { fn(); } catch {}
      }
      if (caretEl) {
        caretEl.remove();
        caretEl = null;
      }
    }

    return { apply, destroy };
  }

  root.__codexPrismCaretFactory = { mountSmoothCaret };
})(typeof globalThis !== 'undefined' ? globalThis : window);
