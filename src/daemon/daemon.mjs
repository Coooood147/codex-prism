/**
 * Codex Prism — Background Daemon
 * Watches Codex DevToolsActivePort, attaches to main/detached windows, handles live config/wallpaper sync,
 * and cleans up cleanly on stop/uninstall.
 * Licensed under GPL-3.0-only
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { CdpSession, HOST_BINDING_NAME, listEligiblePages } from '../cdp/transport.mjs';
import {
  ALLOWED_IMAGE_MIMES,
  ALLOWED_VIDEO_MIMES,
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
  createDefaultConfig,
} from '../config/schema.mjs';
import {
  appendLog,
  atomicWriteFileSync,
  clearWallpaper,
  ensureDataDirs,
  getPaths,
  readConfig,
  readPreviews,
  resolveWallpaperFilePath,
  saveWallpaperBuffer,
  updateConfigPatch,
  writeConfig,
  writeRuntimeState,
} from '../config/store.mjs';
import { discoverActiveCodexEndpoint, probeCodexPackage } from '../platform/codex-env.mjs';
import { compileRuntimeBundle } from '../runtime/bundle-compiler.mjs';

const POLL_MS = 2500;
const CHUNK_CHARS = 200_000;

function isPidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return Boolean(err && err.code === 'EPERM');
  }
}

export function readExistingDaemonPid(homeDir = os.homedir()) {
  const { pidFile } = getPaths(homeDir);
  try {
    if (!fs.existsSync(pidFile)) return 0;
    const pid = Number.parseInt(fs.readFileSync(pidFile, 'utf8').trim(), 10);
    return isPidAlive(pid) ? pid : 0;
  } catch {
    return 0;
  }
}

export async function runDaemon({ homeDir = os.homedir() } = {}) {
  const paths = ensureDataDirs(homeDir);
  if (fs.existsSync(paths.stopFlagFile)) {
    try { fs.unlinkSync(paths.stopFlagFile); } catch {}
  }

  const existingPid = readExistingDaemonPid(homeDir);
  if (existingPid && existingPid !== process.pid) {
    return { ok: true, alreadyRunning: true, pid: existingPid };
  }
  atomicWriteFileSync(paths.pidFile, `${process.pid}\n`);

  let stopping = false;
  const sessions = new Map(); // targetId -> { session, pushedRevision, pushedMediaKey }
  const uploads = new WeakMap();
  let lastVerifiedPort = 0;
  let lastBareCheckAt = 0;
  let bareCodexRunning = false;
  let configRev = '';

  function computeConfigRev(cfg) {
    return crypto.createHash('sha256').update(JSON.stringify(cfg)).digest('hex').slice(0, 12);
  }

  function currentMediaKey(cfg) {
    const file = cfg?.wallpaper?.file;
    if (!file) return '';
    const full = resolveWallpaperFilePath(file, homeDir);
    if (!full || !fs.existsSync(full)) return '';
    try {
      const st = fs.statSync(full);
      return `${file}:${st.size}:${Math.trunc(st.mtimeMs)}`;
    } catch {
      return '';
    }
  }

  // Serialize the chunk stream per window. Initial sync, a gallery click and a
  // poll can otherwise interleave chunks in the same renderer buffer.
  function pushStateToSession(entry, cfg, forceMedia = false) {
    const queued = entry.sync;
    const send = () => {
      if (entry.session.closed || stopping) return;
      return deliver(entry, queued ? readConfig(homeDir) : cfg, forceMedia);
    };
    const pending = (queued || Promise.resolve()).then(send);
    const clear = () => { if (entry.sync === pending) entry.sync = null; };
    pending.then(clear, clear);
    entry.sync = pending;
    return pending;
  }

  async function deliver(entry, cfg, forceMedia) {
    const { session } = entry;
    const rev = computeConfigRev(cfg);
    const mKey = currentMediaKey(cfg);
    const needMedia = Boolean(forceMedia || (mKey && entry.pushedMediaKey !== mKey) || (!mKey && entry.pushedMediaKey));

    if (needMedia && mKey) {
      const fullPath = resolveWallpaperFilePath(cfg.wallpaper.file, homeDir);
      if (fullPath && fs.existsSync(fullPath)) {
        const b64 = fs.readFileSync(fullPath).toString('base64');
        await session.evaluate('window.__codexPrismIncomingMedia = []; true;');
        for (let off = 0; off < b64.length; off += CHUNK_CHARS) {
          const piece = b64.slice(off, off + CHUNK_CHARS);
          await session.evaluate(`window.__codexPrismIncomingMedia.push(${JSON.stringify(piece)}); true;`);
        }
      }
    }

    const libraryKey = cfg.wallpaper.library.map(x => x.file).join('|');
    const payloadCfg = { ...cfg, _revision: rev };
    if (forceMedia || entry.libraryKey !== libraryKey) payloadCfg._thumbs = readPreviews(cfg.wallpaper, homeDir);
    await session.evaluate(
      `window.__codexPrismApplyHostState && window.__codexPrismApplyHostState(${JSON.stringify(payloadCfg)}, ${JSON.stringify(needMedia)})`,
      { awaitPromise: true, timeoutMs: 15000 }
    );
    entry.libraryKey = libraryKey;
    entry.pushedRevision = rev;
    entry.pushedMediaKey = mKey;
  }

  async function broadcastState(cfg, { forceMedia = false, skipEntry = null } = {}) {
    for (const entry of sessions.values()) {
      if (entry === skipEntry || entry.session.closed) continue;
      try {
        await pushStateToSession(entry, cfg, forceMedia);
      } catch (err) {
        appendLog(`Broadcast sync warning: ${err?.message || err}`, homeDir);
      }
    }
  }

  function handleBindingPayload(entry, rawPayload) {
    let msg;
    try {
      msg = JSON.parse(rawPayload);
    } catch {
      return;
    }
    const type = String(msg?.type || '');
    if (type === 'requestSync') {
      if (entry.attaching) return;
      const cfg = readConfig(homeDir);
      pushStateToSession(entry, cfg, true).catch((err) => {
        appendLog(`Initial sync warning: ${err?.message || err}`, homeDir);
      });
      return;
    }
    if (type === 'patchConfig') {
      const patch = msg.patch;
      if (!patch || typeof patch !== 'object' || Array.isArray(patch)) return;
      if (patch.wallpaper && typeof patch.wallpaper !== 'object') return;
      if (patch.wallpaper) {
        const { wallpaper } = readConfig(homeDir);
        const selected = wallpaper.library.find(x => x.file === patch.wallpaper.file);
        for (const field of ['library', 'file', 'mime', 'kind', 'name']) delete patch.wallpaper[field];
        if (selected) Object.assign(patch.wallpaper, selected);
      }
      const nextCfg = updateConfigPatch(patch, homeDir);
      configRev = computeConfigRev(nextCfg);
      const mediaChange = currentMediaKey(nextCfg) !== entry.pushedMediaKey;
      if (!mediaChange && !entry.sync) entry.pushedRevision = configRev;
      broadcastState(nextCfg, { skipEntry: mediaChange || entry.sync ? null : entry }).catch(() => {});
      return;
    }
    if (type === 'resetConfig') {
      const cur = readConfig(homeDir);
      const def = createDefaultConfig();
      // Preserve imported wallpaper reference unless user removes it explicitly
      def.wallpaper = { ...def.wallpaper, file: cur.wallpaper.file, name: cur.wallpaper.name, mime: cur.wallpaper.mime, kind: cur.wallpaper.kind, library: cur.wallpaper.library, favorites: cur.wallpaper.favorites, recent: cur.wallpaper.recent, enabled: false };
      const nextCfg = writeConfig(def, homeDir);
      configRev = computeConfigRev(nextCfg);
      broadcastState(nextCfg, { forceMedia: false }).catch(() => {});
      return;
    }
    if (type === 'wallpaperClear') {
      const nextCfg = clearWallpaper(homeDir, msg.file);
      configRev = computeConfigRev(nextCfg);
      broadcastState(nextCfg, { forceMedia: true }).catch(() => {});
      return;
    }
    if (type === 'wallpaperStart') {
      const id = String(msg.id || '');
      const mime = String(msg.mime || '').toLowerCase();
      const totalChunks = Number(msg.totalChunks || 0);
      if (!id || !Number.isInteger(totalChunks) || (!ALLOWED_IMAGE_MIMES.includes(mime) && !ALLOWED_VIDEO_MIMES.includes(mime)) || totalChunks < 1 || totalChunks > 512) {
        return;
      }
      uploads.set(entry, {
        id, thumb: msg.thumb,
        name: String(msg.name || 'wallpaper').slice(0, 128),
        mime,
        totalChunks,
        chunks: new Array(totalChunks),
        received: 0,
      });
      return;
    }
    if (type === 'wallpaperChunk') {
      const up = uploads.get(entry);
      if (up?.id !== msg.id || msg.data?.length > CHUNK_CHARS) return;
      const idx = Number(msg.index);
      if (!up || !Number.isInteger(idx) || idx < 0 || idx >= up.totalChunks || typeof msg.data !== 'string') return;
      if (up.chunks[idx] === undefined) up.received += 1;
      up.chunks[idx] = msg.data;
      return;
    }
    if (type === 'wallpaperCommit') {
      const id = String(msg.id || '');
      const up = uploads.get(entry);
      if (up?.id !== id) return;
      uploads.delete(entry);
      if (!up || up.received !== up.totalChunks) return;
      try {
        const buf = Buffer.from(up.chunks.join(''), 'base64');
        const maxBytes = ALLOWED_VIDEO_MIMES.includes(up.mime) ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
        if (buf.byteLength === 0 || buf.byteLength > maxBytes) return;
        const saved = saveWallpaperBuffer({ buffer: buf, name: up.name, mime: up.mime, thumb: up.thumb }, homeDir);
        configRev = computeConfigRev(saved.config);
        broadcastState(saved.config, { forceMedia: true }).catch(() => {});
      } catch (err) {
        const reason = err?.message === 'library-full' ? 'full' : 'failed';
        entry.session.evaluate(`window.__codexPrismMediaError?.("${reason}")`).catch(() => {});
        appendLog(`Wallpaper save error: ${err?.message || err}`, homeDir);
      }
    }
  }

  async function cleanupAndExit(reason) {
    if (stopping) return;
    stopping = true;
    appendLog(`Daemon stopping (${reason})`, homeDir);
    for (const entry of sessions.values()) {
      try {
        await entry.session.removeOnNewDocument();
        await entry.session.evaluate('typeof window.__codexPrismDispose === "function" && window.__codexPrismDispose(); true;', { timeoutMs: 2500 });
      } catch {}
      entry.session.close();
    }
    sessions.clear();
    writeRuntimeState({
      status: 'stopped',
      daemonPid: null,
      attachedWindows: 0,
      bareCodexRunning: false,
      reason,
    }, homeDir);
    try {
      if (fs.existsSync(paths.pidFile)) {
        const owner = Number.parseInt(fs.readFileSync(paths.pidFile, 'utf8').trim(), 10);
        if (owner === process.pid) fs.unlinkSync(paths.pidFile);
      }
    } catch {}
    process.exit(0);
  }

  process.on('SIGINT', () => cleanupAndExit('SIGINT'));
  process.on('SIGTERM', () => cleanupAndExit('SIGTERM'));

  appendLog(`Codex Prism daemon started (pid=${process.pid})`, homeDir);

  while (!stopping) {
    if (fs.existsSync(paths.stopFlagFile)) {
      try { fs.unlinkSync(paths.stopFlagFile); } catch {}
      await cleanupAndExit('stop-flag');
      break;
    }

    const cfg = readConfig(homeDir);
    const nextCfgRev = computeConfigRev(cfg);
    const { version: bundleVersion, script: bundleScript } = compileRuntimeBundle(cfg);

    let endpoint = await discoverActiveCodexEndpoint({ verifyProcessOwner: false });
    if (endpoint.reachable && endpoint.port !== lastVerifiedPort) {
      const ownerOk = await discoverActiveCodexEndpoint({ verifyProcessOwner: true });
      if (!ownerOk.reachable) {
        endpoint = ownerOk;
      } else {
        lastVerifiedPort = ownerOk.port;
      }
    }

    if (!endpoint.reachable) {
      lastVerifiedPort = 0;
      for (const entry of sessions.values()) entry.session.close();
      sessions.clear();

      // Check once every 15s whether Codex is running bare without CDP port
      if (Date.now() - lastBareCheckAt > 15000) {
        lastBareCheckAt = Date.now();
        try {
          const info = await probeCodexPackage({ force: true });
          bareCodexRunning = Boolean(info?.bareCodexRunning);
        } catch {
          bareCodexRunning = false;
        }
      }

      writeRuntimeState({
        status: bareCodexRunning ? 'bare-codex-running' : 'waiting-for-codex',
        daemonPid: process.pid,
        attachedWindows: 0,
        port: 0,
        bundleVersion,
        bareCodexRunning,
      }, homeDir);
    } else {
      bareCodexRunning = false;
      try {
        const pages = await listEligiblePages(endpoint.port);
        const activeIds = new Set();

        for (const page of pages) {
          activeIds.add(page.id);
          let entry = sessions.get(page.id);
          if (!entry || entry.session.closed) {
            try {
              const session = new CdpSession(page.webSocketDebuggerUrl, endpoint.port);
              await session.connect();
              entry = { session, attaching: true, pushedRevision: '', pushedMediaKey: '', bundleVersion: '' };
              session.onBinding((payload) => handleBindingPayload(entry, payload));
              await session.installOnNewDocument(bundleScript);
              await session.evaluate(bundleScript, { timeoutMs: 10000 });
              entry.bundleVersion = bundleVersion;
              entry.attaching = false;
              sessions.set(page.id, entry);
              await pushStateToSession(entry, cfg, true);
            } catch (err) {
              entry?.session.close();
              sessions.delete(page.id);
              appendLog(`Attach window ${page.id} failed: ${err?.message || err}`, homeDir);
            }
          } else {
            try {
              // A page installation already registers the binding. Check it
              // alongside the version and reinstall only after a navigation
              // that dropped the binding or a renderer update.
              const liveVer = await entry.session.evaluate(
                `typeof window[${JSON.stringify(HOST_BINDING_NAME)}] === "function" && window.__codexPrismVersion || ""`,
                { timeoutMs: 3000 }
              );
              if (liveVer !== bundleVersion) {
                entry.attaching = true;
                await entry.session.installOnNewDocument(bundleScript);
                await entry.session.evaluate(bundleScript, { timeoutMs: 10000 });
                entry.attaching = false;
                entry.bundleVersion = bundleVersion;
                await pushStateToSession(entry, cfg, true);
              } else if (nextCfgRev !== configRev || entry.pushedRevision !== nextCfgRev || entry.pushedMediaKey !== currentMediaKey(cfg)) {
                await pushStateToSession(entry, cfg, entry.pushedMediaKey !== currentMediaKey(cfg));
              }
            } catch (err) {
              appendLog(`Session refresh warning (${page.id}): ${err?.message || err}`, homeDir);
              entry.session.close();
              sessions.delete(page.id);
            }
          }
        }

        for (const [id, entry] of sessions.entries()) {
          if (!activeIds.has(id)) {
            entry.session.close();
            sessions.delete(id);
          }
        }

        configRev = nextCfgRev;
        writeRuntimeState({
          status: sessions.size > 0 ? 'ready' : 'waiting-for-window',
          daemonPid: process.pid,
          attachedWindows: sessions.size,
          port: endpoint.port,
          packageFamily: endpoint.packageFamily,
          bundleVersion,
          bareCodexRunning: false,
        }, homeDir);
      } catch (err) {
        appendLog(`Target poll error: ${err?.message || err}`, homeDir);
      }
    }

    await new Promise((r) => setTimeout(r, POLL_MS));
  }
}
