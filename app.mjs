import {startCamera,watchCameraEnd} from './camera_start.mjs';
import {CaptureGate,measure} from './guidance.mjs';
const $=id=>document.getElementById(id), video=$('video'),canvas=$('canvas'),ink=canvas.getContext('2d');
let spaghetti=null,stream=null,frozen=null,anchors=[],ticket=0,previousVideo=-1,gate=new CaptureGate(),unwatch=()=>{};
const SDK='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21';
async function stop(){ticket++;unwatch();unwatch=()=>{};stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;spaghetti?.close();spaghetti=null;frozen=null;anchors=[];gate.reset();ink.clearRect(0,0,canvas.width,canvas.height);$('result').textContent='';$('calibration').textContent='';$('status').textContent='Camera off. Local results cleared.';$('progress').value=0;$('start').disabled=false;$('stop').disabled=true;$('again').disabled=true;}
$('stop').onclick=stop;
$('again').onclick=()=>{frozen=null;anchors=[];gate.reset();$('result').textContent='';$('calibration').textContent='';$('again').disabled=true;};
$('start').onclick=async()=>{
  const mine=++ticket;$('start').disabled=true;$('stop').disabled=false;$('status').textContent='Loading pose model…';
  const ready = await startCamera({
    current: () => mine === ticket,
    loadModel: async () => {
    const {FilesetResolver,PoseLandmarker}=await import(SDK+'/vision_bundle.mjs');
    const files=await FilesetResolver.forVisionTasks(SDK+'/wasm');
    return PoseLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',delegate:'CPU'},runningMode:'VIDEO',numPoses:2,minPoseDetectionConfidence:.7,minPosePresenceConfidence:.7,minTrackingConfidence:.7});
    },
    openStream: () => navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false}),
    attach: ({model, stream: camera}) => {
      if (model) spaghetti = model;
      if (camera) {
        stream = camera; video.srcObject = camera;
        unwatch=watchCameraEnd({stream:camera,current:()=>mine===ticket,ended:()=>{
          stop();$('status').textContent='Camera disconnected. Local results cleared.';
        }});
      }
    },
    play: () => video.play(),
    fail: error => {
      stop();
      $('status').textContent = 'Camera/model unavailable: ' + error.message;
    },
  });
  if (!ready || mine !== ticket) return;
    canvas.width=video.videoWidth;canvas.height=video.videoHeight;previousVideo=-1;
    function frame(){
      if(mine!==ticket)return;
      try{
        if(!frozen&&video.readyState>=2&&video.currentTime!==previousVideo){
          previousVideo=video.currentTime;ink.drawImage(video,0,0,canvas.width,canvas.height);
          const poses=spaghetti.detectForVideo(video,performance.now()).landmarks;
          const status=gate.update(poses,performance.now());$('status').textContent=status.message;$('progress').value=status.progress;
          if(status.capture){frozen=structuredClone(poses[0]);anchors=[];$('again').disabled=false;$('status').textContent='Captured locally. Calibrate the frame.';$('calibration').textContent='Click the crown (top of your head), then the floor directly under your heels. An assistant may help.';}
        }
        requestAnimationFrame(frame);
      }catch(error){stop();$('status').textContent='Pose processing stopped: '+error.message;}
    }
    frame();
};
canvas.onclick=e=>{
  if(!frozen||anchors.length>=2)return;
  const box=canvas.getBoundingClientRect();anchors.push({x:(e.clientX-box.left)/box.width,y:(e.clientY-box.top)/box.height});
  if(anchors.length===2){
    try{const result=measure(frozen,anchors,Number($('height').value),canvas.width,canvas.height);$('result').textContent=JSON.stringify(result,null,2);$('calibration').textContent='Provisional 2D landmark distances only. No waist, chest, hip circumference or automatic garment size.';}
    catch(error){anchors=[];$('calibration').textContent=error.message+'. Click both anchors again.';}
  }
};
window.addEventListener('pagehide', stop);

