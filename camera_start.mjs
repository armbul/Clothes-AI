// Resources belong to the session that asked for them, even when promises arrive late.
export async function startCamera({current, loadModel, openStream, attach, play, fail}) {
  try {
    const model = await loadModel();
    if (!current()) {
      model.close();
      return false;
    }
    attach({model});
    const stream = await openStream();
    if (!current()) {
      stream.getTracks().forEach(track => track.stop());
      return false;
    }
    const tracks = stream.getTracks();
    if (tracks.some(track => track.readyState === 'ended')) {
      tracks.forEach(track => track.stop());
      throw Object.assign(new Error('Camera track ended before playback'), {name:'NotReadableError'});
    }
    attach({stream});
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
    catch (error) { console.warn('Camera track cleanup failed', error.name); }
  }
  try { model?.close(); }
  catch (error) { console.warn('Pose model cleanup failed', error.name); }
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

