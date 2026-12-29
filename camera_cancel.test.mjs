import test from 'node:test';
import assert from 'node:assert/strict';
import {startCamera} from './camera_start.mjs';

test('stream attachment that cancels startup skips playback',async()=>{
  let active=true;
  const stream={getTracks:()=>[]};
  const result=await startCamera({
    current:()=>active,loadModel:async()=>({}),openStream:async()=>stream,
    attach:asset=>{if(asset.stream)active=false;},
    play:()=>assert.fail('stale playback'),fail:()=>assert.fail('unexpected failure'),
  });
  assert.equal(result,false);
});

test('an audio-only stream is released before attachment and playback', async () => {
  let stopped=0, failure;
  const attached=[];
  const stream={getVideoTracks:()=>[],getTracks:()=>[{stop(){stopped++;}}]};
  assert.equal(await startCamera({
    current:()=>true,loadModel:async()=>({}),openStream:async()=>stream,
    attach:asset=>attached.push(asset),play:()=>assert.fail('playback called'),
    fail:error=>{failure=error;},
  }),false);
  assert.equal(stopped,1);
  assert.equal(attached.length,1);
  assert.equal(failure.name,'NotFoundError');
});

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
