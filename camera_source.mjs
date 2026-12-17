function constraints(preferUser){
  const video={width:{ideal:640},height:{ideal:480}};
  if(preferUser)video.facingMode='user';
  return {video,audio:false};
}

export async function openCamera({mediaDevices=globalThis.navigator?.mediaDevices,
                                  preferUser=true,current=()=>true}={}){
  if(typeof mediaDevices?.getUserMedia!=='function')throw Error('Camera API unavailable');
  try{return await mediaDevices.getUserMedia(constraints(preferUser));}
  catch(error){
    if(!preferUser||error?.name!=='OverconstrainedError'||!current())throw error;
    return mediaDevices.getUserMedia(constraints(false));
  }
}
