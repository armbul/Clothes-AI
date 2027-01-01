# Roadmap

1. Implemented prototype: local pose adapter, framing prompts, stable capture,
   explicit height/anchor calibration, two projected skeletal distances and tests.
2. In progress: asynchronous startup cancellation and unexpected track-end
   cleanup have simulated lifecycle coverage. Next: fake-camera browser tests,
   dependency adapter checks now cover asset configuration and failure propagation.
   Basic secure-context, camera API, WebAssembly and facing-mode preflight is now
   covered. Front-camera constraint rejection now has a generic-camera fallback.
   Hidden pages now stop tracks and clear local state. Next: fake-camera browser
   tests and a physical device matrix.
3. Consented tape-measure evaluation, documented dataset terms and error analysis.
4. Better automatic head/floor calibration and perspective/rotation checks.
5. Guided side capture, calibrated multi-view reconstruction and uncertainty.
6. Validated garment-relevant measurements, then optional locally stored profiles.

Do not present unimplemented circumference or garment-sizing capabilities as working.

December 9 update. Fixed stale asynchronous camera startup failures so they cannot reset a newer session. All 13 Node tests passed, including five simulated lifecycle cases. Next validate the adapter in a browser with a fake camera.

December 11 update. Active track endings now clear local state once, while ended
events from stale sessions are ignored. All 15 Node tests passed and app syntax
validation succeeded. No physical camera or body data was used.

December 12 update. Separated the pinned MediaPipe module, WASM and pose-model
loader from the DOM controller. Three dependency tests cover options, incompatible
modules and WASM failure. All 18 tests passed. No remote asset or camera was used.

December 13 update. Added local browser preflight before model loading or camera
permission. Five conditions cover secure context, camera API, WebAssembly and
optional facing-mode support. All 21 tests passed. No camera or body data was used.

December 14 update. Added camera selection that prefers the front camera, skips
unsupported constraints, retries only `OverconstrainedError`, and never retries
permission denial. All 25 tests passed. No physical camera or body data was used.

December 15 update. Added visibility and page-exit cleanup through the existing
Stop path. Duplicate hidden/pagehide events stop once, returning visible permits
a later session, and camera access never restarts automatically. All 29 tests
passed. Tests used synthetic event targets, not a physical camera or body data.

December 16 update. Starting from a hidden page. See [the feature guide](PAGE_LIFECYCLE.md) for verification and next steps.

December 17 update. Rearm camera cleanup on history restore. See [the feature guide](PAGE_LIFECYCLE.md) for results and next steps.

December 18 update. Cancel stale camera fallback requests. See [the feature guide](CAMERA_SELECTION.md) for results and next steps.

December 19 update. Explain how to recover from camera startup errors. See [the feature guide](CAMERA_SELECTION.md) for results and next steps.

December 20 update. Restart capture stability on gradual drift. See [the feature guide](MEASUREMENT_EXPLAINED.md) for results and next steps.

December 21 update. Clean up when a track ended before attachment. See [the feature guide](CAMERA_LIFECYCLE.md) for results and next steps.

December 22 update. Reject ended tracks before playback. See [the feature guide](CAMERA_LIFECYCLE.md) for results and next steps.

December 23 update. Keep stop cleanup moving if a resource throws. See [the feature guide](CAMERA_LIFECYCLE.md) for results and next steps.

December 24 update. Release every track after cancelled startup. See [the guide](CAMERA_LIFECYCLE.md) for results and next steps.

December 27 update. See [skip later pose initialization after camera stop](DEPENDENCY_LOADING.md).

December 28 update. See [check cancellation before requesting camera permission](CAMERA_LIFECYCLE.md).

December 29 update. See [reject startup streams without a video track](CAMERA_LIFECYCLE.md).

December 30 update. See [skip playback if stream attachment cancels startup](CAMERA_LIFECYCLE.md).

December 31 update. See [validate the video detector before allowing capture](DEPENDENCY_LOADING.md).

January 1 update. See [close detectors that finish loading after cancellation](DEPENDENCY_LOADING.md).

January 2 update. See [skip the initial camera request for stale sessions](CAMERA_SELECTION.md).

