import {startCamera,watchCameraEnd,releaseCameraResources} from './camera_start.mjs';
import {CaptureGate,measure} from './guidance.mjs';
import {loadPoseModel} from './pose_loader.mjs';
import {assessBrowser} from './compatibility.mjs';
import {openCamera,cameraStartMessage} from './camera_source.mjs';
import {watchPageLifecycle} from './page_lifecycle.mjs';
const $=id=>document.getElementById(id), video=$('video'),canvas=$('canvas'),ink=canvas.getContext('2d');
let spaghetti=null,stream=null,frozen=null,anchors=[],ticket=0,previousVideo=-1,gate=new CaptureGate(),unwatch=()=>{};
async function stop(){
  ticket++;unwatch();unwatch=()=>{};
  const resources={stream,model:spaghetti};
  stream=null;video.srcObject=null;spaghetti=null;frozen=null;anchors=[];
  gate.reset();ink.clearRect(0,0,canvas.width,canvas.height);
  $('result').textContent='';$('calibration').textContent='';
  $('status').textContent='Camera off. Local results cleared.';
  $('progress').value=0;$('start').disabled=false;$('stop').disabled=true;$('again').disabled=true;
  releaseCameraResources(resources);
}
$('stop').onclick=stop;
$('again').onclick=()=>{frozen=null;anchors=[];gate.reset();$('result').textContent='';$('calibration').textContent='';$('again').disabled=true;};
$('start').onclick=async()=>{
  if(document.visibilityState==='hidden'){
    $('status').textContent='Return to this tab before starting the camera.';
    return;
  }
  const preflight=assessBrowser();
  if(!preflight.supported){$('status').textContent=preflight.message;return;}
  const mine=++ticket;$('start').disabled=true;$('stop').disabled=false;
  $('status').textContent=(preflight.facingMode?'':preflight.message+' ')+'Loading pose model…';
  const ready = await startCamera({
    current: () => mine === ticket,
    loadModel: () => loadPoseModel({current:()=>mine===ticket}),
    openStream: () => openCamera({preferUser:preflight.facingMode,current:()=>mine===ticket}),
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
      $('status').textContent = cameraStartMessage(error);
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
watchPageLifecycle({stop});

