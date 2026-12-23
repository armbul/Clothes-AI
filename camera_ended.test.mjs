import {test} from 'node:test';
import assert from 'node:assert/strict';
import {startCamera,watchCameraEnd,releaseCameraResources} from './camera_start.mjs';

test('late stream cleanup reaches remaining tracks after a release throws',async()=>{
  let active=true, stopped=0;
  const result=await startCamera({
    current:()=>active, loadModel:async()=>({}), attach:()=>{},
    openStream:async()=>{
      active=false;
      return {getTracks:()=>[{stop(){throw null;}},{stop(){stopped++;}}]};
    },
    play:()=>assert.fail('Playback called'), fail:()=>assert.fail('Stale error displayed'),
  });
  assert.equal(result,false);
  assert.equal(stopped,1);
});

test('cleanup attempts every release even if a track or model throws',()=>{
  const calls=[];
  releaseCameraResources({
    stream:{getTracks:()=>[
      {stop(){calls.push('first');throw new Error('device detached');}},
      {stop(){calls.push('second');}},
    ]},
    model:{close(){calls.push('model');throw new Error('close failed');}},
  });
  assert.deepEqual(calls,['first','second','model']);
});

test('startup releases every track and skips playback for an ended stream', async () => {
  let stopped=0;
  let failure;
  const tracks=['ended','live'].map(readyState=>({readyState,stop:()=>stopped++}));
  const attached=[];
  const result=await startCamera({
    current:()=>true, loadModel:async()=>({}), openStream:async()=>({getTracks:()=>tracks}),
    attach:asset=>attached.push(asset), play:()=>assert.fail('Playback called'),
    fail:error=>{failure=error;},
  });
  assert.equal(result,false);
  assert.equal(stopped,2);
  assert.equal(attached.length,1);
  assert.equal(failure.name,'NotReadableError');
});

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
