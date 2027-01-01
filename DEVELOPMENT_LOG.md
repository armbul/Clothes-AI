# Development log

## 2026-12-05: guided camera prototype

Added local camera/MediaPipe integration, deterministic framing guidance, a
consecutive stable-frame gate, explicit two-anchor height calibration and
projected shoulder/torso landmark distances. Eight authored synthetic tests and
JavaScript syntax checks passed. No physical camera, real person, tape-measure
validation or real accuracy experiment was performed. No body images were uploaded.
Informal names and comments are intentional style.

The owner explicitly approved Public visibility and the Clothes-AI repository
was created under armbul. The source was tested before publication. Next:
verify live-browser permissions, model loading and stop/retake behavior, then
establish a consented real measurement evaluation protocol.

## 2026-12-09

Fixed stale asynchronous camera startup failures so they cannot reset a newer session. All 13 Node tests passed, including five simulated lifecycle cases. Next validate the adapter in a browser with a fake camera.

## 2026-12-11: unexpected camera disconnect cleanup

Added track-end monitoring for a camera that disconnects after startup. The first
active ended event uses the Stop cleanup path, removes listeners, stops remaining
tracks and clears the frame, anchors, progress and provisional result. An ended
event from an older session cannot touch the current session.

All 15 Node tests passed and `node --check app.mjs` succeeded. The two new tests
use synthetic tracks and event handlers. No browser, physical camera, body image
or tape-measure accuracy run was performed. Next use a fake-camera browser test
for permission, asset loading, stop, retake and disconnect behavior.

## 2026-12-12: tested pose dependency adapter

Moved MediaPipe module, WASM and model construction into an injectable adapter.
The app retains the pinned 0.10.21 package, public lite model, CPU video mode, two
pose maximum and 0.7 confidence thresholds. Dependency loading still finishes
before camera permission is requested.

Three new tests verify exact asset routing and model options, reject an incompatible
module, and propagate a simulated WASM outage. All 18 Node tests passed, along with
syntax checks for the app and adapter. Tests used local fakes, not a browser,
physical camera, remote model, body image or measurement. Next run the controller
in a browser with fake video hardware and intercepted dependency responses.

## 2026-12-13: browser compatibility preflight

Added a local Start-button preflight for secure context, `getUserMedia` and
WebAssembly before remote dependency loading or camera permission. Missing
front-camera constraint support produces a warning but remains usable. The first
test run caught and fixed the `typeof null === "object"` edge case for WebAssembly.

Three new tests cover five browser conditions. All 21 Node tests passed, plus
syntax checks for the app and compatibility module. These are injected API checks,
not browser, camera, MediaPipe performance or measurement validation. Next use
fake video hardware and intercepted assets in a real browser engine.

## 2026-12-14: camera constraint fallback

Moved camera selection into a tested adapter. The first request keeps 640 by 480
ideal video, front-camera preference and audio disabled. Browsers without
facing-mode support use a generic request immediately. An overconstrained request
retries once without `facingMode`; permission denial and other failures do not.

Four new tests cover each path and confirm audio stays disabled. All 25 Node tests
passed, plus syntax checks for the controller and selector. Tests used simulated
camera APIs, not a browser, physical device, body image or measurement. Next run
the complete controller with fake video hardware in a browser engine.

## 2026-12-15: hidden-page camera cleanup

Added an injectable page lifecycle watcher. A hidden document or `pagehide` event
uses the same Stop and clear function as the button, so active tracks, the model,
canvas, anchors, stable-frame progress and provisional measurements are cleared.
Repeated hidden and page-exit signals stop once per visibility cycle. Becoming
visible only resets that guard and never reopens the camera automatically.

Four new tests cover hidden cleanup, duplicate events, a second visible cycle,
direct page exit, listener detachment and malformed dependencies. All 29 Node
tests passed, and the controller syntax check passed. The working injected example
sent `hidden` then `pagehide` and recorded one stop call. No physical camera, body
image, biometric record or measurement validation was used. Next run the complete
controller with fake video hardware across browser engines and document devices.

## 2026-12-16: Starting from a hidden page

The start handler checks visibility before browser preflight, model loading or camera permission. A hidden request displays `Return to this tab before starting the camera.` The user can return to the page and press Start again. Run `node --test app.test.mjs` for an example using the real controller with synthetic page events and DOM elements. The test hides the page, lets cleanup enable Start and invokes it again. The camera remains off. All 30 Node tests and the controller syntax check passed. Browser-engine and physical-device checks remain pending.

## 2026-12-17 Rearm camera cleanup on history restore

A browser can restore the same document from its back-forward cache. The `pageshow` listener rearms cleanup so a second `pagehide` can stop a manually restarted camera, even if no visibility event intervenes. Restore itself only changes the watcher flag. Run `node --test page_lifecycle.test.mjs` to reproduce two cleanup calls across hide, restore and hide. All 31 Node tests passed, plus the module syntax check. The events were simulated. Next test fake-camera startup and history restoration in a browser engine.

## 2026-12-18 Cancel stale camera fallback requests

When the front-camera request rejects with a constraint error, the adapter checks whether the requesting session is still active before requesting a generic camera. After Stop or page cleanup, the stale failure is ignored by the controller. Run `node --test camera_source.test.mjs` to reproduce a deferred failure after cancellation. The test observed one camera request and zero fallback requests. All 32 tests passed with simulated devices. A browser permission prompt already in flight still relies on the browser, and late tracks are stopped by the existing startup cleanup. Next test the flow in a browser with fake camera hardware.

## 2026-12-19 Explain how to recover from camera startup errors

The existing failure handler clears the session, then shows guidance based on the browser error name. For denied access, check site permissions. For a missing camera, connect or enable one. For a camera that could not start, try closing other apps using it. Other failures display a generic camera or model message. Raw exception details stay out of the status text. Run `node --test camera_source.test.mjs` to exercise the four synthetic cases. All 33 tests and the app syntax check passed. Browser behaviour and measurement accuracy still need device validation.

## 2026-12-20 Restart capture stability on gradual drift

The gate compares current landmarks with the previous frame and the first frame of the active stability window. Movement above the existing 0.012 normalized-coordinate tolerance restarts progress. In the synthetic three-frame-window example, offsets of 0, 0.008 and 0.016 reset progress on frame three. Two more steady frames triggered capture. Run `node --test guidance.test.mjs` to reproduce it. All 34 tests and the module syntax check passed. The threshold still needs device testing and the projected distances remain unvalidated. Next try a browser run with fake camera hardware.

## 2026-12-21 Clean up when a track ended before attachment

After registering the listener, the watcher checks the current track state. If a track is already ended, it schedules the usual cleanup for the next microtask so the controller can store its detach function. Detachment cancels pending cleanup, and a later duplicate event has no effect. Run `node --test camera_ended.test.mjs` to reproduce one cleanup from an already-ended track and zero after immediate detach. All 35 tests and the module syntax check passed. The tests use synthetic tracks. Next verify the sequence in a browser with a fake camera.

## 2026-12-22 Reject ended tracks before playback

Camera startup checks track state before attaching a returned stream. If a track has already ended, startup releases all tracks and reports the camera startup failure through the existing handler. The watcher still covers tracks ending after attachment. Run `node --test camera_ended.test.mjs` to see two simulated tracks released and zero playback calls. All 36 tests and the module syntax check passed. Physical cameras and measurement accuracy remain unverified. Next test the flow in a browser with a fake camera.

## 2026-12-23 Keep stop cleanup moving if a resource throws

Stop clears references, canvas and provisional results before releasing resources. The release helper attempts every track stop and the model close independently, logging an error name if disposal throws. Run `node --test camera_ended.test.mjs`. The synthetic test observed two track stops and one model close attempt even though two releases threw. All 37 tests and the app syntax check passed. An underlying device release failure can still require browser intervention. Next verify the flow in a browser using a fake camera.

## 2026-12-24 Release every track after cancelled startup

Late streams and streams with an already-ended track use the same best-effort cleanup as Stop. An exception while releasing one track no longer prevents release of the remaining tracks. Run `node --test camera_ended.test.mjs` to see the second track stop after the first throws, with playback skipped. All 38 tests and the syntax check passed using simulated resources. Next verify the flow in a browser with a fake camera.

## 2026-12-27 Skip later pose initialization after camera stop

The app passes its active-session check to the loader. The loader checks before import, after import and after WASM resolution. Cancellation between stages skips later work, while in-flight operations still follow the existing stale-result cleanup. Run `node --test pose_cancel.test.mjs`. Cancellation during simulated WASM resolution produced an AbortError and zero model-construction calls. All 39 tests and the syntax check passed. Next verify with fake camera hardware in a browser.

## 2026-12-28 Check cancellation before requesting camera permission

Camera startup now checks ownership before loading and again after handing the model to the controller. If ownership is lost, startup returns false before requesting a stream or playing video. Run `node --test camera_cancel.test.mjs` to reproduce cancellation from an injected attachment callback. That example made zero camera requests, and all 40 tests and the syntax check passed. Physical device behaviour remains unverified. Next test permission and cancellation with a browser fake camera.

## 2026-12-29 Reject startup streams without a video track

Startup checks the returned stream for video tracks before attachment. An audio-only stream is released and gets the same recovery guidance as a missing camera. Run `node --test camera_cancel.test.mjs`. The synthetic stream stopped its one track and made zero playback calls. All 41 tests and the syntax check passed. Next verify the flow in a browser with a fake camera.

## 2026-12-30 Skip playback if stream attachment cancels startup

Stream attachment hands the resource to the controller. Startup now rechecks ownership before invoking play, so synchronous cancellation during that handoff cannot start playback. The controller retains responsibility for stopping the attached stream. Run `node --test camera_cancel.test.mjs`. The synthetic cancellation made zero playback calls. All 42 tests and the syntax check passed. Next verify the handoff in a browser with a fake camera.

## 2026-12-31 Validate the video detector before allowing capture

After construction, the pose loader checks for detectForVideo and close. If the detector is incompatible, the loader attempts to close it and startup fails before the camera request. Run `node --test pose_loader.test.mjs`. A synthetic detector missing its video method was rejected and closed once. All 43 tests and the syntax check passed. Next verify the dependency and camera sequence in a browser with a fake camera.

## 2027-01-01 Close detectors that finish loading after cancellation

If cancellation occurs during asynchronous detector creation, the loader releases the newly returned model and returns an AbortError. Creation already in flight can still finish. Run `node --test pose_cancel.test.mjs`. The simulated detector closed exactly once. All 44 tests and the syntax check passed. Next verify on a browser with fake camera hardware.

## 2027-01-02 Skip the initial camera request for stale sessions

The camera adapter checks session ownership before calling getUserMedia, as well as before its existing fallback. A stale caller receives AbortError without opening a permission prompt. Run `node --test camera_source.test.mjs`. The simulated stale call made zero requests. All 45 tests and the syntax check passed. An existing prompt is still controlled by the browser. Next verify permission behaviour in a browser with a fake camera.

