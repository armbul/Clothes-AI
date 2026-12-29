// Resources belong to the session that asked for them, even when promises arrive late.
export async function startCamera({current, loadModel, openStream, attach, play, fail}) {
  try {
    if (!current()) return false;
    const model = await loadModel();
    if (!current()) {
      releaseCameraResources({model});
      return false;
    }
    attach({model});
    if (!current()) return false;
    const stream = await openStream();
    if (!current()) {
      releaseCameraResources({stream});
      return false;
    }
    const tracks = stream.getTracks();
    if (typeof stream.getVideoTracks === 'function' && stream.getVideoTracks().length === 0) {
      releaseCameraResources({stream});
      throw Object.assign(new Error('Camera stream contains no video track'), {name:'NotFoundError'});
    }
    if (tracks.some(track => track.readyState === 'ended')) {
      releaseCameraResources({stream});
      throw Object.assign(new Error('Camera track ended before playback'), {name:'NotReadableError'});
    }
    attach({stream});
    if (!current()) return false;
    await play();
    return current();
  } catch (error) {
    if (current()) fail(error);
    return false;
  }
}

export function releaseCameraResources({stream, model}) {
  for (const track of stream?.getTracks() ?? []) {
    try { track.stop(); }
    catch (error) { console.warn('Camera track cleanup failed', error?.name); }
  }
  try { model?.close(); }
  catch (error) { console.warn('Pose model cleanup failed', error?.name); }
}

// Cameras disappear mid-sentence sometimes. Give every track one quiet doorbell.
export function watchCameraEnd({stream, current, ended}) {
  const tracks = stream.getTracks();
  let rang = false;
  const listener = () => {
    if (rang || !current()) return;
    rang = true;
    ended();
  };
  tracks.forEach(track => track.addEventListener('ended', listener));
  let watching = true;
  // Give the caller time to store the detach function before announcing an ended track.
  if (tracks.some(track => track.readyState === 'ended')) {
    queueMicrotask(() => { if (watching) listener(); });
  }
  return () => {
    watching = false;
    tracks.forEach(track => track.removeEventListener('ended', listener));
  };
}

