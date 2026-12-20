/* Codex Prism · GPL-3.0-only · Isolated native Linux desktop checks. */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { ownsLinuxPort } from '../src/platform/linux-codex.mjs';
import { readPortFileDetails } from '../src/platform/codex-env.mjs';

const linux = { skip: process.platform !== 'linux' };
const cli = fileURLToPath(new URL('../bin/codex-prism.mjs', import.meta.url));

function fixture(t) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'prism-linux-'));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  const root = path.join(home, 'Desktop 100% 中文');
  const env = { ...process.env, HOME: home, PRISM_CODEX_DIR: root,
    XDG_CONFIG_HOME: path.join(home, 'config'), XDG_DATA_HOME: path.join(home, 'data') };
  const run = (...args) => JSON.parse(execFileSync(process.execPath, [cli, ...args],
    { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 20000 }));
  const resources = path.join(root, 'resources');
  fs.mkdirSync(resources, { recursive: true });
  fs.writeFileSync(path.join(resources, 'linux-package-metadata.json'),
    JSON.stringify({ codexAppBrand: 'chatgpt', version: '1.2.3' }));
  return { home, root, env, run };
}

test('Linux validates the desktop package and uses XDG paths without touching unrelated entries', linux, t => {
  const { home, root, env, run } = fixture(t);
  assert.equal(run('doctor').package.ok, false);
  fs.writeFileSync(path.join(root, 'ChatGPT'), '#!/bin/sh\nexit 0\n', { mode: 0o700 });
  const pkg = run('doctor').package;
  assert.equal(pkg.version, '1.2.3');
  assert.equal(pkg.portFile, path.join(env.XDG_CONFIG_HOME, 'Codex', 'DevToolsActivePort'));
  const shortcut = path.join(env.XDG_DATA_HOME, 'applications', 'codex-prism.desktop');
  const autostart = path.join(env.XDG_CONFIG_HOME, 'autostart', 'codex-prism-daemon.desktop');
  fs.mkdirSync(path.dirname(autostart), { recursive: true });
  fs.writeFileSync(autostart, 'unrelated');
  assert.throws(() => run('install'), /Unmanaged desktop entry/);
  assert.equal(fs.existsSync(shortcut), false);
  run('uninstall');
  assert.equal(fs.readFileSync(autostart, 'utf8'), 'unrelated');
  fs.unlinkSync(autostart);

  try {
    const entry = run('install');
    assert.equal(entry.ok, true);
    assert.equal(entry.state.status, 'waiting-for-codex');
    assert.equal(entry.shortcutPath, shortcut);
    assert.equal(entry.autostartPath, autostart);
    assert.match(fs.readFileSync(shortcut, 'utf8'), /Desktop 100%% 中文".*"launch"/);
    assert.match(fs.readFileSync(autostart, 'utf8'), /"daemon"/);
    assert.equal(run('status').installed, true);
    fs.appendFileSync(autostart, 'Hidden=true\n');
    assert.equal(run('status').scheduledTask.autostartEnabled, false);
  } finally {
    run('uninstall');
  }
  assert.equal(fs.existsSync(shortcut), false);
  assert.equal(fs.existsSync(autostart), false);
  assert.equal(fs.existsSync(path.join(home, '.codex-prism', 'config.json')), true);
  run('uninstall', '--purge');
  assert.equal(fs.existsSync(path.join(home, '.codex-prism')), false);
});

test('Linux checks the profile lock, executable and listening socket, not just a port file', linux, async t => {
  const { home } = fixture(t);
  const pkg = { ok: true, profileDir: home, executable: fs.realpathSync(process.execPath) };
  const server = net.createServer();
  t.after(() => server.close());
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const { port } = server.address();
  const file = path.join(home, 'DevToolsActivePort');
  fs.writeFileSync(file, port + '\n/devtools/browser/test\n');
  assert.equal(readPortFileDetails(file).port, port);
  assert.equal(ownsLinuxPort(port, pkg), false);
  const lock = path.join(home, 'SingletonLock');
  fs.symlinkSync('linux-host-' + process.pid, lock);
  assert.equal(ownsLinuxPort(port, pkg), true);
  assert.equal(ownsLinuxPort(port, { ...pkg, executable: '/wrong/app' }), false);
  fs.symlinkSync(file, file + '.link');
  assert.equal(readPortFileDetails(file + '.link'), null);
  server.close();
  await once(server, 'close');
  assert.equal(ownsLinuxPort(port, pkg), false);
});
