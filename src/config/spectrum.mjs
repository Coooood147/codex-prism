/* Codex Prism · GPL-3.0-only · Bundled video and its first-frame preview. */
import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// The @ prefix is outside the local library's filename alphabet.
export const SPECTRUM = Object.freeze({ file: '@spectrum', name: 'Prism Spectrum', mime: 'video/mp4' });
export const spectrumVideo = {
  file: 'assets/spectrum/Prism-Spectrum.mp4', size: 25048368,
  sha256: 'ef38c5748e513d2114dacd65641befb5549a65973b3ddc6885c84dc76617367c',
};
export const spectrumPoster = {
  file: 'assets/spectrum/preview.jpg', size: 32806,
  sha256: '02b1f457c5e76219c0f106254b3cecd1f839e764537e8b442146746863f172e9',
};

const root = fileURLToPath(new URL('../../', import.meta.url));
export function readSpectrumAsset(asset, rootDir = root) {
  try {
    const path = join(rootDir, asset.file);
    if (statSync(path).size !== asset.size) return null;
    const bytes = readFileSync(path);
    return createHash('sha256').update(bytes).digest('hex') === asset.sha256 ? bytes : null;
  } catch {
    return null;
  }
}
