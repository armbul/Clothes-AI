import {test} from 'node:test';
import assert from 'node:assert/strict';
import {watchCameraEnd} from './camera_start.mjs';

test('a track already ended on attach still triggers active cleanup', async () => {
  const track = Object.assign(new EventTarget(), {readyState:'ended'});
  let calls = 0;
  const options = {stream:{getTracks:()=>[track]}, current:()=>true, ended:()=>calls++};
  const detach = watchCameraEnd(options);
  assert.equal(calls, 0);
  await Promise.resolve();
  track.dispatchEvent(new Event('ended'));
  assert.equal(calls, 1);
  detach();
  watchCameraEnd(options)();
  await Promise.resolve();
  assert.equal(calls, 1);
});
