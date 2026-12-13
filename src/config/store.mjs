/**
 * Codex Prism — Atomic Local Config & Wallpaper Storage (%USERPROFILE%\.codex-prism)
 * Licensed under GPL-3.0-only
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  ALLOWED_IMAGE_MIMES,
  ALLOWED_VIDEO_MIMES,
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
  createDefaultConfig,
  normalizeConfig,
} from './schema.mjs';

export function getDataRoot(homeDir = os.homedir()) {
  return path.join(path.resolve(homeDir), '.codex-prism');
}

export function getPaths(homeDir = os.homedir()) {
  const root = getDataRoot(homeDir);
  return {
    root,
    configFile: path.join(root, 'config.json'),
    wallpapersDir: path.join(root, 'wallpapers'),
    stateFile: path.join(root, 'state.json'),
    pidFile: path.join(root, 'daemon.pid'),
    stopFlagFile: path.join(root, 'stop.flag'),
    logFile: path.join(root, 'daemon.log'),
    launcherVbs: path.join(root, 'LaunchCodexPrism.vbs'),
    daemonVbs: path.join(root, 'StartDaemonSilent.vbs'),
    officialCmd: path.join(root, 'LaunchOfficialCodex.cmd'),
  };
}

export function assertNoSymlink(targetPath) {
  const resolved = path.resolve(targetPath);
  const parts = [];
  let cur = resolved;
  while (true) {
    parts.unshift(cur);
    const parent = path.dirname(cur);
    if (parent === cur) break;
    cur = parent;
  }
  for (const p of parts) {
    try {
      const st = fs.lstatSync(p);
      if (st.isSymbolicLink()) {
        throw new Error(`Refusing symbolic link path: ${p}`);
      }
    } catch (err) {
      if (err && err.code === 'ENOENT') continue;
      if (err && err.message?.startsWith('Refusing symbolic link')) throw err;
    }
  }
  return resolved;
}

export function atomicWriteFileSync(filePath, content, encoding = 'utf8') {
  const resolved = assertNoSymlink(filePath);
  const dir = path.dirname(resolved);
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  assertNoSymlink(dir);
  const tmp = path.join(
    dir,
    `.${path.basename(resolved)}.${process.pid}.${crypto.randomBytes(6).toString('hex')}.tmp`
  );
  try {
    if (Buffer.isBuffer(content)) {
      fs.writeFileSync(tmp, content, { mode: 0o600, flag: 'wx' });
    } else {
      fs.writeFileSync(tmp, String(content), { encoding, mode: 0o600, flag: 'wx' });
    }
    fs.renameSync(tmp, resolved);
  } catch (err) {
    try {
      if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
    } catch {}
    throw err;
  }
}

export function ensureDataDirs(homeDir = os.homedir()) {
  const p = getPaths(homeDir);
  assertNoSymlink(p.root);
  fs.mkdirSync(p.root, { recursive: true, mode: 0o700 });
  assertNoSymlink(p.wallpapersDir);
  fs.mkdirSync(p.wallpapersDir, { recursive: true, mode: 0o700 });
  return p;
}

export function readConfig(homeDir = os.homedir()) {
  const p = ensureDataDirs(homeDir);
  if (!fs.existsSync(p.configFile)) {
    const def = createDefaultConfig();
    atomicWriteFileSync(p.configFile, `${JSON.stringify(def, null, 2)}\n`);
    return def;
  }
  try {
    assertNoSymlink(p.configFile);
    const raw = fs.readFileSync(p.configFile, 'utf8').replace(/^\uFEFF/, '');
    const parsed = JSON.parse(raw);
    return normalizeConfig(parsed);
  } catch {
    return createDefaultConfig();
  }
}

export function writeConfig(nextConfig, homeDir = os.homedir()) {
  const p = ensureDataDirs(homeDir);
  const normalized = normalizeConfig(nextConfig);
  atomicWriteFileSync(p.configFile, `${JSON.stringify(normalized, null, 2)}\n`);
  return normalized;
}

export function updateConfigPatch(patch, homeDir = os.homedir()) {
  const cur = readConfig(homeDir);
  const src = patch && typeof patch === 'object' && !Array.isArray(patch) ? patch : {};
  const merged = {
    ...cur,
    ...src,
    wallpaper: {
      ...cur.wallpaper,
      ...(src.wallpaper && typeof src.wallpaper === 'object' && !Array.isArray(src.wallpaper) ? src.wallpaper : {}),
    },
    mascot: {
      ...cur.mascot,
      ...(src.mascot && typeof src.mascot === 'object' && !Array.isArray(src.mascot) ? src.mascot : {}),
    },
  };
  return writeConfig(merged, homeDir);
}

const MIME_TO_EXT = Object.freeze({
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif',
  'video/mp4': '.mp4',
  'video/webm': '.webm',
});

export function resolveWallpaperFilePath(fileName, homeDir = os.homedir()) {
  if (typeof fileName !== 'string' || !/^[A-Za-z0-9._-]{1,128}$/.test(fileName)) return null;
  const { wallpapersDir } = getPaths(homeDir);
  const candidate = path.resolve(wallpapersDir, fileName);
  const rel = path.relative(path.resolve(wallpapersDir), candidate);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) return null;
  assertNoSymlink(candidate);
  return candidate;
}

export function saveWallpaperBuffer({ buffer, name, mime }, homeDir = os.homedir()) {
  const normMime = String(mime || '').trim().toLowerCase();
  const isVideo = ALLOWED_VIDEO_MIMES.includes(normMime);
  const isImage = ALLOWED_IMAGE_MIMES.includes(normMime);
  if (!isVideo && !isImage) {
    throw new Error(`Unsupported media type: ${normMime || 'unknown'}`);
  }
  const maxBytes = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
  if (!Buffer.isBuffer(buffer) || buffer.byteLength === 0 || buffer.byteLength > maxBytes) {
    throw new Error(`Media size must be between 1 B and ${Math.round(maxBytes / (1024 * 1024))} MB`);
  }

  const p = ensureDataDirs(homeDir);
  const ext = MIME_TO_EXT[normMime] || '.bin';
  const fileName = `active-wallpaper-${Date.now()}${ext}`;
  const target = resolveWallpaperFilePath(fileName, homeDir);
  if (!target) throw new Error('Invalid wallpaper target path');

  // Remove old active-wallpaper-* files to prevent unbounded disk bloat, while keeping migrated backups intact
  try {
    for (const ent of fs.readdirSync(p.wallpapersDir, { withFileTypes: true })) {
      if (ent.isFile() && ent.name.startsWith('active-wallpaper-') && ent.name !== fileName) {
        try {
          fs.unlinkSync(path.join(p.wallpapersDir, ent.name));
        } catch {}
      }
    }
  } catch {}

  atomicWriteFileSync(target, buffer);
  const updated = updateConfigPatch(
    {
      wallpaper: {
        enabled: true,
        kind: isVideo ? 'video' : 'image',
        file: fileName,
        name: String(name || fileName).slice(0, 128),
        mime: normMime,
      },
    },
    homeDir
  );
  return { fileName, target, config: updated };
}

export function clearWallpaper(homeDir = os.homedir()) {
  const cur = readConfig(homeDir);
  if (cur.wallpaper.file && cur.wallpaper.file.startsWith('active-wallpaper-')) {
    const oldPath = resolveWallpaperFilePath(cur.wallpaper.file, homeDir);
    if (oldPath && fs.existsSync(oldPath)) {
      try {
        fs.unlinkSync(oldPath);
      } catch {}
    }
  }
  return updateConfigPatch(
    {
      wallpaper: {
        enabled: false,
        kind: 'none',
        file: '',
        name: '',
        mime: '',
      },
    },
    homeDir
  );
}

export function writeRuntimeState(state, homeDir = os.homedir()) {
  const p = ensureDataDirs(homeDir);
  const payload = {
    ...(state && typeof state === 'object' ? state : {}),
    updatedAt: new Date().toISOString(),
  };
  try {
    atomicWriteFileSync(p.stateFile, `${JSON.stringify(payload, null, 2)}\n`);
  } catch {}
  return payload;
}

export function readRuntimeState(homeDir = os.homedir()) {
  const p = getPaths(homeDir);
  try {
    if (!fs.existsSync(p.stateFile)) return null;
    assertNoSymlink(p.stateFile);
    return JSON.parse(fs.readFileSync(p.stateFile, 'utf8'));
  } catch {
    return null;
  }
}

export function appendLog(line, homeDir = os.homedir()) {
  const p = ensureDataDirs(homeDir);
  try {
    // Rotate log if > 512 KB
    if (fs.existsSync(p.logFile) && fs.statSync(p.logFile).size > 512 * 1024) {
      const old = fs.readFileSync(p.logFile, 'utf8');
      atomicWriteFileSync(p.logFile, old.slice(-128 * 1024));
    }
    const sanitized = String(line || '').replaceAll(os.homedir(), '<USER_HOME>');
    fs.appendFileSync(p.logFile, `[${new Date().toISOString()}] ${sanitized}\n`, 'utf8');
  } catch {}
}
