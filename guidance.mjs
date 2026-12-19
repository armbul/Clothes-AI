// The camera is a ruler with trust issues. Calibration comes first.
const important = [0,11,12,23,24,25,26,27,28,29,30];
export function guide(poses) {
  if (!Array.isArray(poses) || poses.length !== 1) return {ready:false,code:'people',message:'Stand alone with your whole body visible.'};
  const noodle = poses[0];
  if (!important.every(i => noodle[i] && ['x','y','z','visibility'].every(k=>Number.isFinite(noodle[i][k])) && noodle[i].visibility>=.7))
    return {ready:false,code:'visibility',message:'Show your face, shoulders, hips and feet. Improve the lighting.'};
  const dots=important.map(i=>noodle[i]);
  let top=Math.min(...dots.map(p=>p.y)), bottom=Math.max(...dots.map(p=>p.y));
  const left=Math.min(...dots.map(p=>p.x)),right=Math.max(...dots.map(p=>p.x));
  if (top<.08||bottom>.96||left<.05||right>.95||bottom-top>.86) return {ready:false,code:'back',message:'Step back. Leave room above your head and below your feet.'};
  if(bottom-top<.55) return {ready:false,code:'closer',message:'Move closer while keeping your feet visible.'};
  if(Math.abs((left+right)/2-.5)>.12) return {ready:false,code:'center',message:'Move toward the center of the frame.'};
  if(Math.abs(noodle[11].y-noodle[12].y)>.05) return {ready:false,code:'level',message:'Stand upright and level your shoulders.'};
  const shoulderWidth=Math.abs(noodle[11].x-noodle[12].x);
  if(shoulderWidth<.08||Math.abs(noodle[11].z-noodle[12].z)>shoulderWidth*.6)
    return {ready:false,code:'front',message:'Face the camera squarely.'};
  return {ready:true,code:'hold',message:'Hold still. Keep arms slightly away from your sides.'};
}

export class CaptureGate {
  constructor(needed=20) { if(!Number.isInteger(needed)||needed<2)throw Error('Invalid stability window');this.needed=needed;this.reset(); }
  reset(){this.previous=null;this.origin=null;this.count=0;this.lastTime=-Infinity;}
  update(poses,time){
    if(!Number.isFinite(time)||time<=this.lastTime)throw Error('Frame timestamps must increase');
    const stale=time-this.lastTime>250;this.lastTime=time;
    const verdict=guide(poses);
    if(!verdict.ready){this.previous=null;this.origin=null;this.count=0;return {...verdict,capture:false,progress:0};}
    const current=important.flatMap(i=>[poses[0][i].x,poses[0][i].y]);
    const movedFrom = baseline => baseline && current.some((v,i)=>Math.abs(v-baseline[i])>.012);
    if(stale || !this.origin || movedFrom(this.previous) || movedFrom(this.origin)){
      this.origin=current;
      this.count=1;
    }else this.count++;
    this.previous=current;
    return {...verdict,capture:this.count>=this.needed,progress:Math.min(1,this.count/this.needed)};
  }
}

export function measure(pose,anchors,heightCm,width,height){
  if(!guide([pose]).ready)throw Error('Capture did not pass pose guidance');
  if(!Number.isFinite(heightCm)||heightCm<80||heightCm>250)throw Error('Enter height between 80 and 250 cm');
  if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0)throw Error('Invalid frame dimensions');
  if(!Array.isArray(anchors)||anchors.length!==2||!anchors.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1))throw Error('Need crown and floor anchors');
  const span=(anchors[1].y-anchors[0].y)*height;
  if(span<height*.55||anchors[0].y>=pose[0].y||anchors[1].y<Math.max(pose[29].y,pose[30].y))throw Error('Mark the top of the head, then the floor under the heels');
  const scale=heightCm/span;
  const dist=(a,b)=>Math.hypot((a.x-b.x)*width,(a.y-b.y)*height)*scale;
  const middle=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
  return {shoulder_landmark_distance_cm:dist(pose[11],pose[12]),
          shoulder_to_hip_landmark_distance_cm:dist(middle(pose[11],pose[12]),middle(pose[23],pose[24])),
          scale_cm_per_pixel:scale,method:'front-view height-calibrated 2D skeletal distances',
          accuracy:'unvalidated; no measured error bound',circumferences:null};
}

