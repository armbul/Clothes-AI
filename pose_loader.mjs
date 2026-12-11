export const SDK_BASE='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21';
export const MODEL_URL='https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

export async function loadPoseModel({importModule=url=>import(url),sdkBase=SDK_BASE,modelUrl=MODEL_URL}={}) {
  const parcel=await importModule(sdkBase+'/vision_bundle.mjs');
  if(typeof parcel.FilesetResolver?.forVisionTasks!=='function'||typeof parcel.PoseLandmarker?.createFromOptions!=='function')
    throw Error('MediaPipe module is missing the pose APIs');
  const files=await parcel.FilesetResolver.forVisionTasks(sdkBase+'/wasm');
  return parcel.PoseLandmarker.createFromOptions(files,{
    baseOptions:{modelAssetPath:modelUrl,delegate:'CPU'},runningMode:'VIDEO',numPoses:2,
    minPoseDetectionConfidence:.7,minPosePresenceConfidence:.7,minTrackingConfidence:.7
  });
}
