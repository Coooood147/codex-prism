/* Codex Prism · GPL-3.0-only · WindowsApps junction path regression guard. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const source = fs.readFileSync(new URL('../src/platform/win-codex-native.cs', import.meta.url), 'utf8');

test('official-process and port checks share the WindowsApps junction check', () => {
  // Keep this wiring check runnable on non-Windows CI. cross-drive.test.mjs
  // compiles the helper and exercises real junctions and extended paths.
  assert.match(source, /GetFinalPathNameByHandleW/);
  assert.match(source, /FinalImageName\(image\)/);
  assert.match(source, /actual != null && String\.Equals\(actual, FinalImageName\(expected\), StringComparison\.OrdinalIgnoreCase\)/);
  const check = source.slice(source.indexOf('public static bool IsOfficialProcess('));
  assert.match(check, /PackageFamily\(pid\)[\s\S]+QueryFullProcessImageName[\s\S]+MatchesPackageImage\(/);
  assert.match(check, /OfficialMainProcessCount\([\s\S]+IsOfficialProcess\(\(uint\)process\.Id, family\)/);
  assert.match(check, /VerifyPortOwner\([\s\S]+IsOfficialProcess\(pid, family\)/);
});
