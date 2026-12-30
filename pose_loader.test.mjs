import test from 'node:test';
import assert from 'node:assert/strict';
import {loadPoseModel} from './pose_loader.mjs';

test('loads pinned assets with explicit local-video options', async()=>{
  const calls=[];const model={detectForVideo(){},close(){}};
  const importModule=async url=>{
    calls.push(['module',url]);
    return {FilesetResolver:{forVisionTasks:async url=>{calls.push(['wasm',url]);return 'files';}},
            PoseLandmarker:{createFromOptions:async(files,options)=>{calls.push(['model',files,options]);return model;}}};
  };
  assert.equal(await loadPoseModel({importModule,sdkBase:'https://fixture/sdk',modelUrl:'https://fixture/model'}),model);
  assert.equal(calls[0][1],'https://fixture/sdk/vision_bundle.mjs');
  assert.equal(calls[1][1],'https://fixture/sdk/wasm');
  assert.equal(calls[2][2].baseOptions.modelAssetPath,'https://fixture/model');
  assert.equal(calls[2][2].runningMode,'VIDEO');
  assert.equal(calls[2][2].numPoses,2);
});

test('rejects an incompatible dependency before camera permission', async()=>{
  await assert.rejects(loadPoseModel({importModule:async()=>({})}),/missing the pose APIs/);
});

test('rejects and closes an incompatible detector', async()=>{
  let closed=0;
  await assert.rejects(loadPoseModel({importModule:async()=>({
    FilesetResolver:{forVisionTasks:async()=>({})},
    PoseLandmarker:{createFromOptions:async()=>({close(){closed++;}})},
  })}),/incompatible video detector/);
  assert.equal(closed,1);
});

test('surfaces wasm dependency loading failures', async()=>{
  const importModule=async()=>({FilesetResolver:{forVisionTasks:async()=>{throw Error('wasm offline');}},
                                PoseLandmarker:{createFromOptions:async()=>({})}});
  await assert.rejects(loadPoseModel({importModule}),/wasm offline/);
});
