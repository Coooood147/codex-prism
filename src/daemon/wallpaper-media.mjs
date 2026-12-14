/* Codex Prism · GPL-3.0-only · Files are selected by the normalized config, never by an arbitrary path. */
import fs from 'node:fs';
import { resolveWallpaperFilePath } from '../config/store.mjs';
import { SPECTRUM, readSpectrumAsset, spectrumVideo } from '../config/spectrum.mjs';

export function activeMediaKey(cfg, homeDir) {
  const wp = cfg.wallpaper;
  if (!cfg.enabled || !wp.enabled || wp.scene || !wp.file) return '';
  if (wp.file === SPECTRUM.file) return SPECTRUM.file;
  const full = resolveWallpaperFilePath(wp.file, homeDir);
  if (!full) return '';
  try {
    const st = fs.statSync(full);
    return wp.file + ':' + st.size + ':' + Math.trunc(st.mtimeMs);
  } catch {
    return '';
  }
}

export function selectWallpaperFile(wallpaper, patch) {
  const selected = patch.file === SPECTRUM.file ? SPECTRUM : wallpaper.library.find(x => x.file === patch.file);
  for (const field of ['library', 'file', 'mime', 'kind', 'name']) delete patch[field];
  if (selected) Object.assign(patch, selected);
}

// Deliver each slice separately so a full base64 string is never allocated by the daemon.
// The renderer consumes and deletes this per-window queue in __codexPrismApplyHostState.
export async function transferWallpaper(session, cfg, homeDir) {
  const file = cfg.wallpaper.file;
  const bytes = file === SPECTRUM.file
    ? readSpectrumAsset(spectrumVideo)
    : fs.readFileSync(resolveWallpaperFilePath(file, homeDir));
  await session.evaluate('window.__codexPrismIncomingMedia = []; true;');
  if (!bytes) return;
  const chunkBytes = 150_000;
  for (let offset = 0; offset < bytes.length; offset += chunkBytes) {
    const chunk = bytes.toString('base64', offset, offset + chunkBytes);
    await session.evaluate('window.__codexPrismIncomingMedia.push(' + JSON.stringify(chunk) + '); true;');
  }
}
