import test from 'node:test';
import assert from 'node:assert/strict';
import {loadPoseModel} from './pose_loader.mjs';

test('cancelling during WASM resolution skips model construction', async () => {
  let active=true;
  await assert.rejects(loadPoseModel({
    current:()=>active,
    importModule:async()=>({
      FilesetResolver:{async forVisionTasks(){active=false;return {};}},
      PoseLandmarker:{createFromOptions(){assert.fail('model construction called');}},
    }),
  }), {name:'AbortError'});
});
