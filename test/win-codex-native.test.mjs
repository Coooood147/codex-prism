/* Codex Prism · GPL-3.0-only · WindowsApps junction path regression guard. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const source = fs.readFileSync(new URL('../src/platform/win-codex-native.cs', import.meta.url), 'utf8');

test('official-process check resolves WindowsApps junctions before comparing paths', () => {
  // The package path may be an NTFS junction on C: while the process image
  // path points at the real package location on another drive (#1).
  assert.match(source, /GetFinalPathNameByHandleW/);
  assert.match(source, /ResolveFinalPath\(expected\)/);
  assert.match(source, /ResolveFinalPath\(image\)/);
  // GetFinalPathNameByHandleW returns extended-length paths; both spellings
  // must be normalized before the case-insensitive comparison.
  assert.match(source, /\\\\\?\\UNC\\/);
  assert.match(source, /NormalizePath\(buffer\.ToString\(\)\)/);
  // Resolution failure must fall back to the unresolved path, not throw.
  assert.match(source, /if \(written == 0 \|\| written >= 32768\) return NormalizePath\(path\);/);
});
