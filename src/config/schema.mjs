/**
 * Codex Prism — Single-source Configuration Schema & Sanitization
 * Licensed under GPL-3.0-only (Ported from RMvdesi/obsidian-prism for OpenAI Codex Desktop)
 */

export const LANGUAGES = Object.freeze(['auto', 'zh-CN', 'en']);
export const DARK_PALETTES = Object.freeze(['obsidian', 'warm', 'host']);
export const LIGHT_PRESETS = Object.freeze(['crystal', 'alabaster', 'host']);
export const MOTION_LEVELS = Object.freeze(['smooth', 'reduced', 'off']);
export const CORNER_STYLES = Object.freeze(['balanced', 'soft', 'sharp']);
export const BUBBLE_STYLES = Object.freeze(['prism', 'aura', 'classic']);
export const WALLPAPER_KINDS = Object.freeze(['none', 'image', 'video']);
export const WALLPAPER_FITS = Object.freeze(['cover', 'contain']);
export const WALLPAPER_POSITIONS = Object.freeze(['center', 'top', 'bottom', 'left', 'right']);
export const MASCOT_SPECIES = Object.freeze(['cat', 'clawd', 'whale']);
export const MASCOT_SIZES = Object.freeze(['sm', 'md']);

export const ALLOWED_IMAGE_MIMES = Object.freeze([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'image/avif',
]);
export const ALLOWED_VIDEO_MIMES = Object.freeze(['video/mp4', 'video/webm']);

export const MAX_IMAGE_BYTES = 25 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

export const FONT_PRESETS = Object.freeze({
  ui: Object.freeze(['default', 'Segoe UI Variable Text', 'Inter', 'PingFang SC', 'Microsoft YaHei UI', 'system-ui']),
  code: Object.freeze(['default', 'Cascadia Code', 'JetBrains Mono', 'Fira Code', 'Consolas', 'monospace']),
});

export function createDefaultConfig() {
  return {
    enabled: true,
    language: 'auto',
    darkPalette: 'obsidian',
    lightPreset: 'crystal',
    motionLevel: 'smooth',
    smoothCaret: true,
    cornerStyle: 'balanced',
    bubbleStyle: 'prism',
    ambientGlow: true,
    uiFont: 'default',
    codeFont: 'default',
    codeLigatures: true,
    wallpaper: {
      enabled: false,
      kind: 'none',
      file: '',
      name: '',
      mime: '',
      dim: 28,
      blur: 3,
      panelAlpha: 56,
      bubbleAlpha: 54,
      convOverlay: 18,
      fit: 'cover',
      position: 'center',
      pauseOnBlur: true,
    },
    mascot: {
      enabled: true,
      species: 'cat',
      size: 'md',
      sleepOnIdle: true,
    },
  };
}

function pickEnum(value, allowed, fallback) {
  return typeof value === 'string' && allowed.includes(value) ? value : fallback;
}

function clampInt(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function sanitizeSafeFileName(raw) {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed || trimmed.includes('/') || trimmed.includes('\\') || trimmed.includes('..') || trimmed.includes('\0')) {
    return '';
  }
  return /^[A-Za-z0-9._-]{1,128}$/.test(trimmed) ? trimmed : '';
}

function sanitizeDisplayName(raw) {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 128);
}

function sanitizeFontValue(raw) {
  if (typeof raw !== 'string') return 'default';
  const cleaned = raw.replace(/[\u0000-\u001f\u007f;"'<>\\]/g, '').trim().slice(0, 80);
  return cleaned || 'default';
}

export function normalizeConfig(raw) {
  const def = createDefaultConfig();
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const wpSrc = src.wallpaper && typeof src.wallpaper === 'object' && !Array.isArray(src.wallpaper) ? src.wallpaper : {};
  const msSrc = src.mascot && typeof src.mascot === 'object' && !Array.isArray(src.mascot) ? src.mascot : {};

  const mime = typeof wpSrc.mime === 'string' ? wpSrc.mime.trim().toLowerCase() : '';
  const validMime = ALLOWED_IMAGE_MIMES.includes(mime) || ALLOWED_VIDEO_MIMES.includes(mime) ? mime : '';
  const safeFile = sanitizeSafeFileName(wpSrc.file);
  let kind = pickEnum(wpSrc.kind, WALLPAPER_KINDS, def.wallpaper.kind);
  if (safeFile && validMime) {
    kind = ALLOWED_VIDEO_MIMES.includes(validMime) ? 'video' : 'image';
  } else if (!safeFile) {
    kind = 'none';
  }

  return {
    enabled: typeof src.enabled === 'boolean' ? src.enabled : def.enabled,
    language: pickEnum(src.language, LANGUAGES, def.language),
    darkPalette: pickEnum(src.darkPalette, DARK_PALETTES, def.darkPalette),
    lightPreset: pickEnum(src.lightPreset, LIGHT_PRESETS, def.lightPreset),
    motionLevel: pickEnum(src.motionLevel, MOTION_LEVELS, def.motionLevel),
    smoothCaret: typeof src.smoothCaret === 'boolean' ? src.smoothCaret : def.smoothCaret,
    cornerStyle: pickEnum(src.cornerStyle, CORNER_STYLES, def.cornerStyle),
    bubbleStyle: pickEnum(src.bubbleStyle, BUBBLE_STYLES, def.bubbleStyle),
    ambientGlow: typeof src.ambientGlow === 'boolean' ? src.ambientGlow : def.ambientGlow,
    uiFont: sanitizeFontValue(src.uiFont),
    codeFont: sanitizeFontValue(src.codeFont),
    codeLigatures: typeof src.codeLigatures === 'boolean' ? src.codeLigatures : def.codeLigatures,
    wallpaper: {
      enabled: typeof wpSrc.enabled === 'boolean' ? wpSrc.enabled && Boolean(safeFile) : def.wallpaper.enabled,
      kind,
      file: safeFile,
      name: sanitizeDisplayName(wpSrc.name),
      mime: validMime,
      dim: clampInt(wpSrc.dim, 0, 90, def.wallpaper.dim),
      blur: clampInt(wpSrc.blur, 0, 24, def.wallpaper.blur),
      panelAlpha: clampInt(wpSrc.panelAlpha, 0, 100, def.wallpaper.panelAlpha),
      bubbleAlpha: clampInt(wpSrc.bubbleAlpha, 0, 100, def.wallpaper.bubbleAlpha),
      convOverlay: clampInt(wpSrc.convOverlay, 0, 85, def.wallpaper.convOverlay),
      fit: pickEnum(wpSrc.fit, WALLPAPER_FITS, def.wallpaper.fit),
      position: pickEnum(wpSrc.position, WALLPAPER_POSITIONS, def.wallpaper.position),
      pauseOnBlur: typeof wpSrc.pauseOnBlur === 'boolean' ? wpSrc.pauseOnBlur : def.wallpaper.pauseOnBlur,
    },
    mascot: {
      enabled: typeof msSrc.enabled === 'boolean' ? msSrc.enabled : def.mascot.enabled,
      species: pickEnum(msSrc.species, MASCOT_SPECIES, def.mascot.species),
      size: pickEnum(msSrc.size, MASCOT_SIZES, def.mascot.size),
      sleepOnIdle: typeof msSrc.sleepOnIdle === 'boolean' ? msSrc.sleepOnIdle : def.mascot.sleepOnIdle,
    },
  };
}
