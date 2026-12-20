import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { launchCodexViaHelperSync } from '../platform/codex-env.mjs';

async function promptForRecovery() {
  const script = `
    $message = 'Prism cannot connect after a Codex update. Reopen Codex once after you quit from the tray? Save your work before quitting. No or a 90-second timeout skips recovery.'
    if ((Get-UICulture).TwoLetterISOLanguageName -eq 'zh') {
      $message = 'Codex 更新后，Prism 暂时无法连接。是否在你下次从托盘退出 Codex 后自动重开一次？请先保存工作。选择“否”或 90 秒不操作将跳过本次恢复。'
    }
    (New-Object -ComObject WScript.Shell).Popup($message, 90, 'Codex Prism', 0x124)
  `;
  const encoded = Buffer.from(script, 'utf16le').toString('base64');
  const { stdout } = await promisify(execFile)('powershell.exe',
    ['-NoProfile', '-EncodedCommand', encoded], { windowsHide: true, timeout: 100000 });
  return stdout.trim() === '6';
}

// Polling continues while the user decides. Ignore replies for an obsolete attempt.
export function recovery(log, ask = promptForRecovery, launch = launchCodexViaHelperSync) {
  const seen = new Set();
  let pending = null;
  return info => {
    if (!info?.ok) return;
    const key = info.bareCodexRunning && info.mainProcessCount > 0 && info.updateAttempt;
    if (!key) {
      const run = pending?.armed && info.mainProcessCount === 0 && info.activePort === 0;
      pending = null;
      if (run) {
        try {
          log('Prism recovery: ' + launch().action);
        } catch (err) {
          log('Prism recovery failed: ' + err.message);
        }
      }
      return;
    }

    // Require a second bare probe to give the debug endpoint time to start.
    if (pending?.key !== key) {
      pending = { key, armed: false };
      return;
    }
    if (seen.has(key)) return;
    seen.add(key);
    const attempt = pending;
    ask().then(ok => {
      if (pending !== attempt) return;
      attempt.armed = ok;
      log('Prism recovery ' + (ok ? 'armed' : 'skipped'));
    }).catch(err => log('Prism prompt failed: ' + err.message));
  };
}
