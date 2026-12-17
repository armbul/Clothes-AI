import test from 'node:test';
import assert from 'node:assert/strict';
import {openCamera} from './camera_source.mjs';

test('prefers the user camera without audio',async()=>{
  const calls=[];const stream={id:'front'};
  assert.equal(await openCamera({mediaDevices:{getUserMedia:async c=>{calls.push(c);return stream;}}}),stream);
  assert.equal(calls.length,1);assert.equal(calls[0].video.facingMode,'user');assert.equal(calls[0].audio,false);
});
test('skips facing mode when preflight says it is unsupported',async()=>{
  const calls=[];await openCamera({preferUser:false,mediaDevices:{getUserMedia:async c=>{calls.push(c);return {};}}});
  assert.equal(calls.length,1);assert.equal('facingMode' in calls[0].video,false);
});
test('retries a generic camera after facing constraint rejection',async()=>{
  const calls=[];const mediaDevices={getUserMedia:async c=>{calls.push(c);if(calls.length===1){const e=Error('no front');e.name='OverconstrainedError';throw e;}return {id:'fallback'};}};
  assert.deepEqual(await openCamera({mediaDevices}),{id:'fallback'});assert.equal(calls.length,2);assert.equal('facingMode' in calls[1].video,false);
});
test('does not retry permission denial',async()=>{
  let calls=0;const mediaDevices={getUserMedia:async()=>{calls++;const e=Error('denied');e.name='NotAllowedError';throw e;}};
  await assert.rejects(openCamera({mediaDevices}),/denied/);assert.equal(calls,1);
});
test('cancelled camera acquisition skips the constraint fallback',async()=>{
  let rejectFirst;
  let calls=0;
  let current=true;
  const mediaDevices={getUserMedia(){
    calls++;
    return new Promise((_,reject)=>{rejectFirst=reject;});
  }};
  const opening=openCamera({mediaDevices,current:()=>current});
  current=false;
  rejectFirst(Object.assign(new Error('front camera unavailable'),{name:'OverconstrainedError'}));
  await assert.rejects(opening,{name:'OverconstrainedError'});
  assert.equal(calls,1);
});
