# Pose dependency loading

## Problem

The page previously mixed DOM state, camera permission and remote MediaPipe setup
inside one click handler. That made dependency failures hard to test seperately
and made it easy for asset URLs or model options to drift without coverage.

## Current flow

`loadPoseModel` imports the pinned MediaPipe Tasks Vision module, initializes its
WASM files, then creates the lite pose model with CPU video inference, at most two
poses and 0.7 detection, presence and tracking thresholds. Only after this resolves
does the existing startup helper request camera permission. The adapter checks that
the imported module exposes the expected resolver and pose factory first.

Tests inject a local fake module. They verify module, WASM and model URLs, the
video options, an incompatible module error and propagation of a WASM loading
failure. No remote model is downloaded during tests and no camera is opened.

## Failure behaviour

Import, WASM or model creation errors flow to the existing active-session failure
handler. It closes any acquired resources, clears local state and displays a
camera/model unavailable message. A cancelled older session still cannot reset a
newer one. Starting the real page requires internet access to the documented
jsDelivr and Google model URLs.

## Limits and next step

Node tests validate adapter contracts, not CDN availability, browser module policy,
WASM execution or physical device support. The next useful check is a browser run
with a fake camera and intercepted dependency responses, followed by an explicit
compatibility table for consented devices. No body images or measurements are
needed for that work.

Basic browser support is now checked before this loader runs. See
[COMPATIBILITY.md](COMPATIBILITY.md).

## Skip later pose initialization after camera stop

The app passes its active-session check to the loader. The loader checks before import, after import and after WASM resolution. Cancellation between stages skips later work, while in-flight operations still follow the existing stale-result cleanup. Run `node --test pose_cancel.test.mjs`. Cancellation during simulated WASM resolution produced an AbortError and zero model-construction calls. All 39 tests and the syntax check passed. Next verify with fake camera hardware in a browser.

## Validate the video detector before allowing capture

After construction, the pose loader checks for detectForVideo and close. If the detector is incompatible, the loader attempts to close it and startup fails before the camera request. Run `node --test pose_loader.test.mjs`. A synthetic detector missing its video method was rejected and closed once. All 43 tests and the syntax check passed. Next verify the dependency and camera sequence in a browser with a fake camera.

## Close detectors that finish loading after cancellation

If cancellation occurs during asynchronous detector creation, the loader releases the newly returned model and returns an AbortError. Creation already in flight can still finish. Run `node --test pose_cancel.test.mjs`. The simulated detector closed exactly once. All 44 tests and the syntax check passed. Next verify on a browser with fake camera hardware.
