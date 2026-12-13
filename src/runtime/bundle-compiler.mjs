/**
 * Codex Prism — Self-Contained Renderer Bundle Compiler
 * Combines CSS + runtime modules into a deterministic hashed script ready for CDP injection.
 * Licensed under GPL-3.0-only
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createDefaultConfig, normalizeConfig } from '../config/schema.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const RUNTIME_FILES = [
  'wallpaper-engine.js',
  'smooth-caret.js',
  'mascot-companion.js',
  'prism-dock.js',
  'runtime-entry.js',
];

export function compileRuntimeBundle(initialConfig = createDefaultConfig()) {
  const css = fs.readFileSync(path.join(__dirname, 'theme-styles.css'), 'utf8');
  const parts = RUNTIME_FILES.map((name) => fs.readFileSync(path.join(__dirname, name), 'utf8'));

  const hash = crypto.createHash('sha256');
  hash.update(css);
  for (const part of parts) hash.update(part);
  const version = hash.digest('hex').slice(0, 12);

  const safeCfg = normalizeConfig(initialConfig);
  const joined = parts.join('\n;\n');

  const compiled = joined
    .replaceAll("'__CODEX_PRISM_VERSION__'", () => JSON.stringify(version))
    .replaceAll("'__CODEX_PRISM_CSS__'", () => JSON.stringify(css))
    .replaceAll('__CODEX_PRISM_INITIAL_CONFIG__', () => JSON.stringify(safeCfg));

  return { version, script: compiled };
}
