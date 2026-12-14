export function watchPageLifecycle({windowTarget=globalThis.window,
                                    documentTarget=globalThis.document, stop}) {
  if(typeof stop!=='function')throw new TypeError('stop must be a function');
  if(!windowTarget?.addEventListener||!documentTarget?.addEventListener)
    throw new TypeError('page lifecycle event targets are required');
  let alreadyStopped=false;
  const halt=()=>{if(alreadyStopped)return;alreadyStopped=true;stop();};
  const visibility=()=>{
    if(documentTarget.visibilityState==='hidden')halt();
    else if(documentTarget.visibilityState==='visible')alreadyStopped=false;
  };
  windowTarget.addEventListener('pagehide',halt);
  documentTarget.addEventListener('visibilitychange',visibility);
  return ()=>{
    windowTarget.removeEventListener('pagehide',halt);
    documentTarget.removeEventListener('visibilitychange',visibility);
  };
}
