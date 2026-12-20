import test from 'node:test';
import assert from 'node:assert/strict';
import { recovery } from '../src/daemon/update-recovery.mjs';

const bare = { ok: true, bareCodexRunning: true, mainProcessCount: 10, updateAttempt: 'a' };
const exit = { ok: true, mainProcessCount: 0, activePort: 0 };

for (const mode of ['accept', 'decline', 'normal', 'connected', 'new attempt', 'early exit', 'failure']) {
  test('update recovery: ' + mode, async () => {
    let prompts = 0, launches = 0;
    const tick = recovery(() => {}, async () => {
      prompts++;
      return mode !== 'decline';
    }, () => {
      launches++;
      if (mode === 'failure') throw new Error('launch failed');
      return { action: 'launched_with_cdp' };
    });
    const info = mode === 'normal' ? { ...bare, updateAttempt: '' } : bare;
    tick(info);
    assert.equal(prompts, 0);
    tick(info);
    tick(info);
    if (mode === 'early exit') tick(exit);
    await Promise.resolve();
    if (mode === 'connected') tick({ ok: true });
    if (mode === 'new attempt') tick({ ...bare, updateAttempt: 'b' });
    assert.equal(launches, 0);
    tick(exit);
    tick(exit);
    tick(info);
    tick(info);
    assert.equal(prompts, mode === 'normal' ? 0 : 1);
    assert.equal(launches, ['accept', 'failure'].includes(mode) ? 1 : 0);
  });
}
