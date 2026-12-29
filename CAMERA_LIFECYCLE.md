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

An active device can also disappear after successful startup, for example when
the browser revokes it or hardware disconnects. Every track now receives an
`ended` listener. The first active event runs the same local cleanup as Stop and
shows a disconnect message. Listeners are detached before intentional shutdown,
and ownership checks ignore events from an older session. Simulated tests verify
single cleanup and stale-session isolation. They do not replace a browser test
with fake video hardware.

Dependency setup now lives in a separate tested adapter. See
[DEPENDENCY_LOADING.md](DEPENDENCY_LOADING.md). Camera permission still occurs
only after the model loader resolves.

Before model loading, the Start button now runs the checks documented in
[COMPATIBILITY.md](COMPATIBILITY.md). A failed preflight never asks for permission.
Successful preflight hands camera selection to the fallback logic documented in
[CAMERA_SELECTION.md](CAMERA_SELECTION.md).

Leaving or hiding the page now shares the same Stop and clear path. See
[PAGE_LIFECYCLE.md](PAGE_LIFECYCLE.md) for event handling, duplicate suppression,
tests and the choice not to restart camera access automatically.

## Clean up when a track ended before attachment

After registering the listener, the watcher checks the current track state. If a track is already ended, it schedules the usual cleanup for the next microtask so the controller can store its detach function. Detachment cancels pending cleanup, and a later duplicate event has no effect. Run `node --test camera_ended.test.mjs` to reproduce one cleanup from an already-ended track and zero after immediate detach. All 35 tests and the module syntax check passed. The tests use synthetic tracks. Next verify the sequence in a browser with a fake camera.

## Reject ended tracks before playback

Camera startup checks track state before attaching a returned stream. If a track has already ended, startup releases all tracks and reports the camera startup failure through the existing handler. The watcher still covers tracks ending after attachment. Run `node --test camera_ended.test.mjs` to see two simulated tracks released and zero playback calls. All 36 tests and the module syntax check passed. Physical cameras and measurement accuracy remain unverified. Next test the flow in a browser with a fake camera.

## Keep stop cleanup moving if a resource throws

Stop clears references, canvas and provisional results before releasing resources. The release helper attempts every track stop and the model close independently, logging an error name if disposal throws. Run `node --test camera_ended.test.mjs`. The synthetic test observed two track stops and one model close attempt even though two releases threw. All 37 tests and the app syntax check passed. An underlying device release failure can still require browser intervention. Next verify the flow in a browser using a fake camera.

## Release every track after cancelled startup

Late streams and streams with an already-ended track use the same best-effort cleanup as Stop. An exception while releasing one track no longer prevents release of the remaining tracks. Run `node --test camera_ended.test.mjs` to see the second track stop after the first throws, with playback skipped. All 38 tests and the syntax check passed using simulated resources. Next verify the flow in a browser with a fake camera.

## Check cancellation before requesting camera permission

Camera startup now checks ownership before loading and again after handing the model to the controller. If ownership is lost, startup returns false before requesting a stream or playing video. Run `node --test camera_cancel.test.mjs` to reproduce cancellation from an injected attachment callback. That example made zero camera requests, and all 40 tests and the syntax check passed. Physical device behaviour remains unverified. Next test permission and cancellation with a browser fake camera.

## Reject startup streams without a video track

Startup checks the returned stream for video tracks before attachment. An audio-only stream is released and gets the same recovery guidance as a missing camera. Run `node --test camera_cancel.test.mjs`. The synthetic stream stopped its one track and made zero playback calls. All 41 tests and the syntax check passed. Next verify the flow in a browser with a fake camera.

## Skip playback if stream attachment cancels startup

Stream attachment hands the resource to the controller. Startup now rechecks ownership before invoking play, so synchronous cancellation during that handoff cannot start playback. The controller retains responsibility for stopping the attached stream. Run `node --test camera_cancel.test.mjs`. The synthetic cancellation made zero playback calls. All 42 tests and the syntax check passed. Next verify the handoff in a browser with a fake camera.

