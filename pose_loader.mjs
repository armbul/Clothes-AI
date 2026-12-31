import {releaseCameraResources} from './camera_start.mjs';

export const SDK_BASE='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21';
export const MODEL_URL='https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

export async function loadPoseModel({importModule=url=>import(url),sdkBase=SDK_BASE,
                                     modelUrl=MODEL_URL,current=()=>true}={}) {
  const check = () => {
    if (!current()) throw new DOMException('Pose model load cancelled', 'AbortError');
  };
  check();
  const parcel=await importModule(sdkBase+'/vision_bundle.mjs');
  check();
  if(typeof parcel.FilesetResolver?.forVisionTasks!=='function'||typeof parcel.PoseLandmarker?.createFromOptions!=='function')
    throw Error('MediaPipe module is missing the pose APIs');
  const files=await parcel.FilesetResolver.forVisionTasks(sdkBase+'/wasm');
  check();
  const model=await parcel.PoseLandmarker.createFromOptions(files,{
    baseOptions:{modelAssetPath:modelUrl,delegate:'CPU'},runningMode:'VIDEO',numPoses:2,
    minPoseDetectionConfidence:.7,minPosePresenceConfidence:.7,minTrackingConfidence:.7
  });
  if (!current()) {
    releaseCameraResources({model});
    check();
  }
  if(typeof model?.detectForVideo!=='function'||typeof model?.close!=='function'){
    try { if(typeof model?.close==='function') model.close(); }
    catch { /* Preserve the dependency error and keep the camera off. */ }
    throw Error('MediaPipe returned an incompatible video detector');
  }
  return model;
}
