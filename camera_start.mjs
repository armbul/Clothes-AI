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
    attach({stream});
    await play();
    return current();
  } catch (error) {
    if (current()) fail(error);
    return false;
  }
}
