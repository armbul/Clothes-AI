# Clothes AI

An experimental camera-guided capture app for clothing measurement research.
It detects pose landmarks locally, asks someone to move closer, step back, center
themselves or face forward, and captures a frame after stable observations.
After two manual calibration clicks and a known height, it computes provisional
2D shoulder and torso landmark distances. It does not estimate circumferences,
body composition, a 3D body model or a tailoring-ready size.

## Run locally

From this folder, using Python 3 and Node.js 20+:

```bash
node --test *.test.mjs
python -m http.server 8000 --bind 127.0.0.1
```

Open http://localhost:8000 in a modern browser. Camera access requires localhost
or HTTPS and a user permission gesture. Click Start camera, allow camera access,
follow the guidance, then click the crown of the head and floor below the heels
on the frozen frame. Enter actual height in centimetres. Retake clears the local
result; Stop and clear shuts down tracks and clears the frame. No microphone
access, upload endpoint, saved photo, analytics or persistent body profile is
implemented. There is no need to undress.

Starting the camera downloads MediaPipe JavaScript/WASM from jsDelivr and a public
pose model from Google storage. Those requests disclose normal connection metadata
to those providers. The app sends them no image frames or measurements. External
asset loading requires internet; inference is local. No paid API or paid compute
is enabled. Model assets are not committed to this repository.

Read [the technical guide](MEASUREMENT_EXPLAINED.md), [roadmap](ROADMAP.md) and
[development log](DEVELOPMENT_LOG.md). The new app code and authored synthetic
landmark tests use the repository's MIT terms. MediaPipe is a separate dependency
with its own notices and terms; see the guide.

Read the [camera startup and cancellation guide](CAMERA_LIFECYCLE.md).
If the browser reports that an active camera track ended, the app now clears the
frame, provisional results and calibration state instead of leaving a frozen
session that looks live.
Read [pose dependency loading](DEPENDENCY_LOADING.md) for pinned assets, tested
failure paths and the remaining browser compatibility work.
Read [browser compatibility preflight](COMPATIBILITY.md) for secure-context,
camera API, WebAssembly and front-camera checks that run before startup.
Read [camera selection and fallback](CAMERA_SELECTION.md) for the front-camera
preference, generic fallback, permission behaviour and remaining device limits.
Read [hidden-page camera cleanup](PAGE_LIFECYCLE.md) for background-tab shutdown,
local state clearing, tests and the convenience tradeoff.

See [starting from a hidden page](PAGE_LIFECYCLE.md) for the latest behaviour and reproduction steps.

See [rearm camera cleanup on history restore](PAGE_LIFECYCLE.md) for the behaviour and reproduction steps.

See [cancel stale camera fallback requests](CAMERA_SELECTION.md) for reproduction steps.

See [explain how to recover from camera startup errors](CAMERA_SELECTION.md) for reproduction steps.

See [restart capture stability on gradual drift](MEASUREMENT_EXPLAINED.md) for reproduction steps.

See [clean up when a track ended before attachment](CAMERA_LIFECYCLE.md) for reproduction steps.

See [reject ended tracks before playback](CAMERA_LIFECYCLE.md) for reproduction steps.

See [keep stop cleanup moving if a resource throws](CAMERA_LIFECYCLE.md) for reproduction steps.

See [release every track after cancelled startup](CAMERA_LIFECYCLE.md) for reproduction steps.

See [skip later pose initialization after camera stop](DEPENDENCY_LOADING.md) for reproduction steps.

See [check cancellation before requesting camera permission](CAMERA_LIFECYCLE.md) for reproduction steps.

See [reject startup streams without a video track](CAMERA_LIFECYCLE.md) for reproduction steps.

See [skip playback if stream attachment cancels startup](CAMERA_LIFECYCLE.md) for reproduction steps.

See [validate the video detector before allowing capture](DEPENDENCY_LOADING.md) for reproduction steps.

See [close detectors that finish loading after cancellation](DEPENDENCY_LOADING.md) for reproduction steps.

See [skip the initial camera request for stale sessions](CAMERA_SELECTION.md) for reproduction steps.

