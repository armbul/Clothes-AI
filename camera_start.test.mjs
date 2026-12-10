import test from 'node:test';
import assert from 'node:assert/strict';
import {startCamera, watchCameraEnd} from './camera_start.mjs';

function rig() {
  let live = true;
  const events = [];
  const options = {
    current: () => live,
    loadModel: async () => ({close: () => events.push('close')}),
    openStream: async () => ({getTracks: () => [{stop: () => events.push('stop')}]}),
    attach: ({model}) => events.push(model ? 'model' : 'stream'),
    play: async () => events.push('play'),
    fail: error => events.push(error.message),
  };
  return {options, events, cancel: () => { live = false; }};
}
test('starts in resource order', async () => {
  const {options, events} = rig();
  assert.equal(await startCamera(options), true);
  assert.deepEqual(events, ['model', 'stream', 'play']);
});
test('late model is closed without asking for camera permission', async () => {
  const {options, events, cancel} = rig();
  const result = startCamera(options);
  cancel();
  assert.equal(await result, false);
  assert.deepEqual(events, ['close']);
});
test('late permission success stops the old tracks', async () => {
  const {options, events, cancel} = rig();
  const result = startCamera(options);
  await Promise.resolve();
  cancel();
  assert.equal(await result, false);
  assert.deepEqual(events, ['model', 'stop']);
});
test('a cancelled playback failure cannot reset a newer session', async () => {
  const {options, events, cancel} = rig();
  options.play = async () => { cancel(); throw Error('old playback'); };
  assert.equal(await startCamera(options), false);
  assert.deepEqual(events, ['model', 'stream']);
});
test('active startup failure reaches the UI cleanup handler', async () => {
  const {options, events} = rig();
  options.openStream = async () => { throw Error('permission denied'); };
  assert.equal(await startCamera(options), false);
  assert.deepEqual(events, ['model', 'permission denied']);
});

test('an active ended track clears the session once', () => {
  let handler;
  let calls = 0;
  const track = {addEventListener: (name, fn) => { assert.equal(name, 'ended'); handler = fn; },
                 removeEventListener: (name, fn) => { assert.equal(fn, handler); }};
  const detach = watchCameraEnd({stream:{getTracks:()=>[track]}, current:()=>true,
                                 ended:()=>{ calls++; }});
  handler(); handler();
  assert.equal(calls, 1);
  detach();
});

test('a stale track ending cannot clear a newer session', () => {
  let handler;
  let live = true;
  const track = {addEventListener: (name, fn) => { handler = fn; }, removeEventListener:()=>{}};
  watchCameraEnd({stream:{getTracks:()=>[track]}, current:()=>live,
                  ended:()=>{ throw Error('old track touched new session'); }});
  live = false;
  handler();
});

