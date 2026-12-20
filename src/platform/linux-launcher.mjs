/* Codex Prism · GPL-3.0-only · Per-user Linux desktop and XDG autostart. */
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertNoSymlink, atomicWriteFileSync, ensureDataDirs, getPaths } from '../config/store.mjs';
import { probeCodexPackageSync } from './codex-env.mjs';
import { configHome } from './linux-codex.mjs';

const cli = fileURLToPath(new URL('../../bin/codex-prism.mjs', import.meta.url));
const marker = 'X-Codex-Prism-Managed=true';

function entries() {
  const data = process.env.XDG_DATA_HOME;
  const dir = data && path.isAbsolute(data) ? data : path.join(os.homedir(), '.local', 'share');
  return {
    shortcutPath: path.join(dir, 'applications', 'codex-prism.desktop'),
    autostartPath: path.join(configHome(), 'autostart', 'codex-prism-daemon.desktop'),
  };
}

// Desktop Entry string escapes are decoded before Exec argument quoting
// and field codes. Never interpolate paths into a shell command.
function quote(arg) {
  if (/[\r\n\0]/.test(arg)) throw Error('Invalid desktop entry path');
  const escaped = arg.replace(/["`$\\]/g, '\\$&').replaceAll('\\', '\\\\').replaceAll('%', '%%');
  return '"' + escaped + '"';
}

function desktop(name, command, pkg) {
  const args = [process.execPath, cli, command];
  if (process.env.PRISM_CODEX_DIR) args.unshift('/usr/bin/env', 'PRISM_CODEX_DIR=' + pkg.installLocation);
  return [
    '[Desktop Entry]', 'Type=Application', marker, 'Name=' + name,
    'Exec=' + args.map(quote).join(' '), 'Icon=' + pkg.icon,
    'Terminal=false', 'Categories=Development;', '',
  ].join('\n');
}

function managed(file) {
  if (!fs.existsSync(file)) return false;
  assertNoSymlink(file);
  return fs.readFileSync(file, 'utf8').split(/\r?\n/).includes(marker);
}

export function getScheduledTaskStatus() {
  const { shortcutPath, autostartPath } = entries();
  const exists = managed(autostartPath);
  const disabled = exists && /^(Hidden=true|X-GNOME-Autostart-enabled=false)$/m.test(fs.readFileSync(autostartPath, 'utf8'));
  return { exists, autostartEnabled: exists && !disabled, shortcutInstalled: managed(shortcutPath), autostartPath };
}

function requirePackage() {
  const pkg = probeCodexPackageSync({ force: true });
  if (!pkg.ok) throw Error(pkg.error);
  return pkg;
}

export function installEntrypoints() {
  const pkg = requirePackage();
  const files = entries();
  for (const file of Object.values(files)) {
    assertNoSymlink(file);
    if (fs.existsSync(file) && !managed(file)) throw Error('Unmanaged desktop entry: ' + file);
  }
  atomicWriteFileSync(files.shortcutPath, desktop('Codex (Prism)', 'launch', pkg));
  atomicWriteFileSync(files.autostartPath, desktop('Codex Prism Daemon', 'daemon', pkg));
  return { ...files, autostartRegistered: true, codexVersion: pkg.version };
}

export function uninstallEntrypoints({ purge = false } = {}) {
  const paths = getPaths();
  const removed = [];
  for (const file of Object.values(entries())) {
    if (managed(file)) {
      fs.unlinkSync(file);
      removed.push(file);
    }
  }
  assertNoSymlink(paths.root);
  if (purge) {
    fs.rmSync(paths.root, { recursive: true, force: true });
    removed.push(paths.root);
  } else {
    for (const file of [paths.stateFile, paths.pidFile, paths.stopFlagFile, paths.logFile]) {
      if (fs.existsSync(file)) {
        fs.unlinkSync(file);
        removed.push(file);
      }
    }
  }
  return { removed, purged: purge };
}

async function detached(executable, args) {
  const child = spawn(executable, args, { detached: true, stdio: 'ignore' });
  await once(child, 'spawn');
  child.unref();
  return child.pid;
}

export function startDaemonDetached() {
  ensureDataDirs();
  return detached(process.execPath, [cli, 'daemon']);
}

export async function launchCodexAndEnsureDaemon() {
  const pkg = requirePackage();
  const args = pkg.mainProcessCount ? [] : ['--remote-debugging-address=127.0.0.1', '--remote-debugging-port=0'];
  const launchedPid = await detached(pkg.executable, args);
  await startDaemonDetached();
  if (pkg.bareCodexRunning) {
    const message = 'Save your work, fully quit the desktop app, then reopen Codex (Prism) to enable local debugging.';
    await detached('notify-send', ['Codex Prism', message]).catch(() => {});
    return { ok: true, action: 'focused_bare', message };
  }
  return { ok: true, action: pkg.activePort ? 'focused_existing' : 'launched_with_cdp', launchedPid };
}
