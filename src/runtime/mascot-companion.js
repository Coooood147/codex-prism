/* Codex Prism — Lightweight Pixel Companions Anchored to Codex Composer
 * Zero-outline 16x10 pixel art companions (Cat, Clawd, Deepy Whale)
 * Inspired by RMvdesi/obsidian-prism, 0DNANCY/agy-claude-style, and wp3171216237/dsh-TUI (GPL-3.0-only).
 */
(function (root) {
  'use strict';

  const SPECIES_GRIDS = Object.freeze({
    cat: {
      palette: {
        B: '#947fd6',
        S: '#735eb5',
        E: '#141413',
        P: '#d9cff6',
        K: '#e8a88e',
      },
      rows: [
        '..BB........BB..',
        '.BPPB......BPPB.',
        '.BBBBBBBBBBBBBB.',
        '.BBBBBBBBBBBBBB.',
        '.BBEEBBBBBBEEBB.',
        '.BBBBBBKKBBBBBB.',
        '..BBBBBBBBBBBB..',
        '..BBBBSSSSBBBB..',
        '..BB..BBBB..BB..',
        '..SS..SSSS..SS..',
      ],
    },
    clawd: {
      palette: {
        B: '#d97757',
        S: '#bf684c',
        E: '#141413',
        P: '#f1cbbb',
      },
      rows: [
        '....BBBBBBBB....',
        '..BBBBBBBBBBBB..',
        '.BBBBBBBBBBBBBB.',
        '.BBEEBBBBBBEEBB.',
        '.BBBBBBBBBBBBBB.',
        'BBBBBBBBBBBBBBBB',
        'BB.BBBBBBBBBB.BB',
        '...BBBBSSBBBB...',
        '...BB..BB..BB...',
        '...SS..SS..SS...',
      ],
    },
    whale: {
      palette: {
        B: '#4e6fff',
        S: '#3450cf',
        E: '#141413',
        W: '#e5f0ff',
        C: '#38bdf8',
      },
      rows: [
        '.......CC.......',
        '......C..C......',
        '...BBBBBBBBBB...',
        '..BBBBBBBBBBBB..',
        '.BBBBBBEEBBBBBB.',
        '.BBBBBBBBBBBBBB.',
        '.BBWWWWWWWWWWBB.',
        '..WWWWWWWWWWWW..',
        '...SSSSSSSSSS...',
        '................',
      ],
    },
  });

  function renderPixelSvg(doc, species, pxSize) {
    const spec = SPECIES_GRIDS[species] || SPECIES_GRIDS.cat;
    const ns = 'http://www.w3.org/2000/svg';
    const svg = doc.createElementNS(ns, 'svg');
    const w = 16 * pxSize;
    const h = 10 * pxSize;
    svg.setAttribute('viewBox', '0 0 16 10');
    svg.setAttribute('width', String(w));
    svg.setAttribute('height', String(h));
    svg.setAttribute('shape-rendering', 'crispEdges');
    svg.setAttribute('aria-hidden', 'true');
    for (let y = 0; y < spec.rows.length; y++) {
      const row = spec.rows[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === '.') continue;
        const color = spec.palette[ch];
        if (!color) continue;
        const rect = doc.createElementNS(ns, 'rect');
        rect.setAttribute('x', String(x));
        rect.setAttribute('y', String(y));
        rect.setAttribute('width', '1');
        rect.setAttribute('height', '1');
        rect.setAttribute('fill', color);
        svg.appendChild(rect);
      }
    }
    return svg;
  }

  function mountMascotCompanion({ doc = document, win = window } = {}) {
    let host = null;
    let shadow = null;
    let avatarBtn = null;
    let bubbleEl = null;
    let sleepBadge = null;
    let enabled = true;
    let species = 'cat';
    let size = 'md';
    let sleepOnIdle = true;
    let motionOff = false;
    let offsetX = 24;
    let dragging = false;
    let dragStartX = 0;
    let dragBaseOffset = 24;
    let lastActivityAt = Date.now();
    let isSleeping = false;
    let posRaf = 0;
    let idleTimer = 0;
    let bubbleTimer = 0;
    let bounceTimer = 0;
    let resizeObs = null;
    let domObs = null;
    let observedComposer = null;
    let destroyed = false;

    const cleanup = [];
    const listen = (t, type, fn, opts) => {
      t.addEventListener(type, fn, opts);
      cleanup.push(() => t.removeEventListener(type, fn, opts));
    };

    function isExcludedWindow() {
      const wt = doc.documentElement.getAttribute('data-codex-window-type');
      return wt === 'extension' || wt === 'avatar' || wt === 'pet';
    }

    function syncSleepState() {
      if (!host) return;
      const shouldSleep = sleepOnIdle && !dragging && Date.now() - lastActivityAt > 25000;
      if (shouldSleep !== isSleeping) {
        isSleeping = shouldSleep;
        if (sleepBadge) sleepBadge.hidden = !isSleeping;
        avatarBtn?.classList.toggle('is-sleeping', isSleeping);
      }
    }

    function markActivity({ bounce = false } = {}) {
      lastActivityAt = Date.now();
      if (isSleeping) {
        isSleeping = false;
        if (sleepBadge) sleepBadge.hidden = true;
        avatarBtn?.classList.remove('is-sleeping');
      }
      if (bounce && !motionOff && avatarBtn) {
        avatarBtn.classList.remove('is-bouncing');
        void avatarBtn.offsetWidth;
        avatarBtn.classList.add('is-bouncing');
        if (bounceTimer) clearTimeout(bounceTimer);
        bounceTimer = setTimeout(() => avatarBtn?.classList.remove('is-bouncing'), 380);
      }
      if (idleTimer) clearTimeout(idleTimer);
      if (sleepOnIdle && enabled) {
        idleTimer = setTimeout(syncSleepState, 26000);
      }
    }

    function showGreeting(text) {
      if (!bubbleEl) return;
      bubbleEl.textContent = text;
      bubbleEl.hidden = false;
      if (bubbleTimer) clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(() => {
        if (bubbleEl) bubbleEl.hidden = true;
      }, 2200);
    }

    function updatePosition() {
      posRaf = 0;
      if (destroyed || !host || !enabled || isExcludedWindow()) return;
      const composer = doc.querySelector('[data-composer-surface-variant]');
      if (composer !== observedComposer) {
        resizeObs?.disconnect();
        observedComposer = composer;
        if (composer && typeof ResizeObserver === 'function') {
          resizeObs = new ResizeObserver(schedulePosition);
          resizeObs.observe(composer);
        }
      }
      const pxSize = size === 'sm' ? 2.5 : 3;
      const spriteH = Math.round(10 * pxSize);
      const spriteW = Math.round(16 * pxSize);
      if (composer) {
        const r = composer.getBoundingClientRect();
        if (r.width > 80 && r.height > 20) {
          const clampedOffset = Math.max(12, Math.min(Math.max(12, r.width - spriteW - 12), offsetX));
          const left = Math.round(r.right - spriteW - clampedOffset);
          const top = Math.round(r.top - spriteH + 2);
          host.style.left = `${left}px`;
          host.style.top = `${Math.max(40, top)}px`;
          host.style.display = 'block';
          return;
        }
      }
      // Fallback bottom-right corner if composer is temporarily hidden
      host.style.left = `${Math.max(16, win.innerWidth - spriteW - 28)}px`;
      host.style.top = `${Math.max(60, win.innerHeight - spriteH - 18)}px`;
      host.style.display = 'block';
    }

    function schedulePosition() {
      if (destroyed || posRaf || !host || !enabled) return;
      posRaf = win.requestAnimationFrame(updatePosition);
    }

    function rebuildSprite() {
      if (!avatarBtn) return;
      while (avatarBtn.firstChild) avatarBtn.removeChild(avatarBtn.firstChild);
      const pxSize = size === 'sm' ? 2.5 : 3;
      avatarBtn.appendChild(renderPixelSvg(doc, species, pxSize));
    }

    function ensureMounted() {
      if (destroyed || isExcludedWindow()) return;
      if (host && host.isConnected) return;
      host = doc.getElementById('codex-prism-mascot-host');
      if (host) host.remove();
      host = doc.createElement('div');
      host.id = 'codex-prism-mascot-host';
      host.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483630;pointer-events:none;-webkit-app-region:no-drag;';
      shadow = host.attachShadow({ mode: 'open' });
      shadow.innerHTML = `
        <style>
          :host { display: block; font: 11px/1.2 "Segoe UI Variable Text", "Microsoft YaHei UI", system-ui, sans-serif; }
          [hidden] { display: none !important; }
          .wrap { position: relative; display: inline-flex; flex-direction: column; align-items: center; }
          .sprite-btn {
            pointer-events: auto;
            border: 0;
            background: transparent;
            padding: 0;
            margin: 0;
            cursor: grab;
            user-select: none;
            filter: drop-shadow(0 3px 6px rgba(0, 0, 0, 0.35));
            transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease;
          }
          .sprite-btn:active { cursor: grabbing; transform: scale(0.95); }
          .sprite-btn.is-sleeping { opacity: 0.72; transform: translateY(2px); }
          .sprite-btn.is-bouncing { animation: cp-mascot-hop 340ms cubic-bezier(0.22, 1, 0.36, 1); }
          @keyframes cp-mascot-hop {
            0% { transform: translateY(0); }
            45% { transform: translateY(-6px) scale(1.05); }
            100% { transform: translateY(0); }
          }
          .bubble {
            position: absolute;
            bottom: calc(100% + 4px);
            white-space: nowrap;
            padding: 3px 8px;
            border-radius: 999px;
            background: rgba(20, 22, 28, 0.9);
            color: #f4f6fb;
            border: 1px solid rgba(255, 255, 255, 0.16);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
            pointer-events: none;
          }
          .zzz {
            position: absolute;
            right: -10px;
            top: -8px;
            font-size: 10px;
            font-weight: 700;
            color: #93c5fd;
            text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6);
            pointer-events: none;
          }
        </style>
        <div class="wrap">
          <div class="bubble" hidden></div>
          <span class="zzz" hidden>zZ</span>
          <button type="button" class="sprite-btn" title="Codex Prism Companion (Click or Drag)"></button>
        </div>
      `;
      avatarBtn = shadow.querySelector('.sprite-btn');
      bubbleEl = shadow.querySelector('.bubble');
      sleepBadge = shadow.querySelector('.zzz');
      rebuildSprite();

      let moved = false;
      avatarBtn.addEventListener('pointerdown', (ev) => {
        if (ev.button !== 0) return;
        dragging = true;
        moved = false;
        dragStartX = ev.clientX;
        dragBaseOffset = offsetX;
        avatarBtn.setPointerCapture?.(ev.pointerId);
        markActivity();
      });
      avatarBtn.addEventListener('pointermove', (ev) => {
        if (!dragging) return;
        const dx = ev.clientX - dragStartX;
        if (Math.abs(dx) > 3) moved = true;
        offsetX = Math.max(12, dragBaseOffset - dx);
        schedulePosition();
      });
      avatarBtn.addEventListener('pointerup', (ev) => {
        if (!dragging) return;
        dragging = false;
        avatarBtn.releasePointerCapture?.(ev.pointerId);
        if (!moved) {
          markActivity({ bounce: true });
          const lines = species === 'cat'
            ? ['Purr~', 'Meow ✨', 'Prism']
            : species === 'whale'
              ? ['Splash~', 'Blub ✨', 'Codex']
              : ['Hi! ✨', 'Ready', 'Prism'];
          showGreeting(lines[Math.floor(Math.random() * lines.length)]);
        }
      });

      (doc.body || doc.documentElement).appendChild(host);
      markActivity();
      schedulePosition();
    }

    function teardownHost() {
      if (idleTimer) { clearTimeout(idleTimer); idleTimer = 0; }
      if (bubbleTimer) { clearTimeout(bubbleTimer); bubbleTimer = 0; }
      if (bounceTimer) { clearTimeout(bounceTimer); bounceTimer = 0; }
      if (posRaf) { try { win.cancelAnimationFrame(posRaf); } catch {} posRaf = 0; }
      resizeObs?.disconnect();
      resizeObs = null;
      observedComposer = null;
      if (host) {
        host.remove();
        host = null;
      }
      shadow = null;
      avatarBtn = null;
      bubbleEl = null;
      sleepBadge = null;
    }

    listen(win, 'resize', schedulePosition);
    listen(doc, 'input', (ev) => {
      if (enabled && ev.target?.closest?.('[data-composer-surface-variant]')) {
        markActivity({ bounce: true });
      }
    }, true);

    domObs = new MutationObserver(() => {
      if (enabled && host && (!observedComposer || !observedComposer.isConnected)) {
        schedulePosition();
      }
    });
    if (doc.body) {
      domObs.observe(doc.body, { childList: true, subtree: true });
    }

    function apply(cfg) {
      if (destroyed) return;
      const ms = cfg?.mascot || {};
      enabled = cfg?.enabled !== false && ms.enabled !== false && !isExcludedWindow();
      species = SPECIES_GRIDS[ms.species] ? ms.species : 'cat';
      size = ms.size === 'sm' ? 'sm' : 'md';
      sleepOnIdle = ms.sleepOnIdle !== false;
      motionOff = cfg?.motionLevel === 'off';

      if (!enabled) {
        teardownHost();
        return;
      }
      ensureMounted();
      rebuildSprite();
      schedulePosition();
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      domObs?.disconnect();
      domObs = null;
      for (const fn of cleanup.splice(0)) {
        try { fn(); } catch {}
      }
      teardownHost();
    }

    return { apply, destroy };
  }

  root.__codexPrismMascotFactory = { mountMascotCompanion };
})(typeof globalThis !== 'undefined' ? globalThis : window);
