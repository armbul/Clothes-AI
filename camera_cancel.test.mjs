import test from 'node:test';
import assert from 'node:assert/strict';
import {startCamera} from './camera_start.mjs';

test('startup never requests a camera after attachment cancels the session', async () => {
  let active = true;
  const unexpected = () => assert.fail('stale startup continued');
  const result = await startCamera({
    current: () => active, loadModel: async () => ({}),
    attach: () => { active = false; }, openStream: unexpected,
    play: unexpected, fail: unexpected,
  });
  assert.equal(result, false);
  assert.equal(await startCamera({current: () => false, loadModel: unexpected,
                                  fail: unexpected}), false);
});
