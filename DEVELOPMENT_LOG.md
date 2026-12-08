# Development log

## 2026-12-05: guided camera prototype

Added local camera/MediaPipe integration, deterministic framing guidance, a
consecutive stable-frame gate, explicit two-anchor height calibration and
projected shoulder/torso landmark distances. Eight authored synthetic tests and
JavaScript syntax checks passed. No physical camera, real person, tape-measure
validation or real accuracy experiment was performed. No body images were uploaded.
Development was AI-assisted; informal names and comments are intentional style.

The owner explicitly approved Public visibility and the Clothes-AI repository
was created under armbul. The source was tested before publication. Next:
verify live-browser permissions, model loading and stop/retake behavior, then
establish a consented real measurement evaluation protocol.

## 2026-12-09

Fixed stale asynchronous camera startup failures so they cannot reset a newer session. All 13 Node tests passed, including five simulated lifecycle cases. Next validate the adapter in a browser with a fake camera.

Development was AI-assisted.
