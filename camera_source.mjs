function constraints(preferUser){
  const video={width:{ideal:640},height:{ideal:480}};
  if(preferUser)video.facingMode='user';
  return {video,audio:false};
}

export function cameraStartMessage(error) {
  switch (error?.name) {
    case 'NotAllowedError': return 'Camera access was denied. Check this site’s camera permission and try again.';
    case 'NotFoundError': return 'No camera was found. Connect or enable a camera and try again.';
    case 'NotReadableError': return 'The camera could not start. Close other apps using it and try again.';
    default: return 'Camera or pose model could not start. Check your setup and try again.';
  }
}

export async function openCamera({mediaDevices=globalThis.navigator?.mediaDevices,
                                  preferUser=true,current=()=>true}={}){
  if(!current())throw new DOMException('Camera request cancelled','AbortError');
  if(typeof mediaDevices?.getUserMedia!=='function')throw Error('Camera API unavailable');
  try{return await mediaDevices.getUserMedia(constraints(preferUser));}
  catch(error){
    if(!preferUser||error?.name!=='OverconstrainedError'||!current())throw error;
    return mediaDevices.getUserMedia(constraints(false));
  }
}
