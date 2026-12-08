# Camera startup and cancellation

Model loading, camera permission and video playback can finish after Stop.
A stale rejection previously reached the shared error handler and could stop
a newer camera session. The startup helper now checks session ownership at
each asynchronous boundary. A stale model is closed, late camera tracks are
stopped, and stale playback errors are ignored. Active failures still reach
the cleanup handler. Leaving the page uses the same cleanup as Stop.

Run `npm test` and `node --check app.mjs` from the repository root. The
working synthetic lifecycle example in `camera_start.test.mjs` starts a
session, cancels it while camera acquisition is pending, and observes its
late track being stopped. Another example cancels while playback fails and
checks that the old error never reaches the shared handler.

All 13 Node tests passed, including five new lifecycle cases. The tests use
simulated asynchronous resources. Physical camera permissions, actual
MediaPipe asset loading across devices and measurement accuracy still need
validation. Next exercise startup and shutdown in a browser with a fake
camera before testing on supported physical devices.
