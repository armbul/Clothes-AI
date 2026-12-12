export function assessBrowser({secureContext=globalThis.isSecureContext,
                               mediaDevices=globalThis.navigator?.mediaDevices,
                               webAssembly=globalThis.WebAssembly}={}) {
  if(!secureContext)return {supported:false,message:'Camera access needs HTTPS or localhost.'};
  if(typeof mediaDevices?.getUserMedia!=='function')return {supported:false,message:'This browser does not provide camera access.'};
  if(webAssembly===null||typeof webAssembly!=='object')return {supported:false,message:'This browser does not support WebAssembly required by the pose model.'};
  const constraints=typeof mediaDevices.getSupportedConstraints==='function'?mediaDevices.getSupportedConstraints():{};
  return {supported:true,message:constraints.facingMode===false?'Camera available. Front-camera selection may not be supported.':'Camera and model basics are available.',
          facingMode:constraints.facingMode!==false};
}
