# Browser compatibility preflight

## Problem

Loading remote model assets before checking basic browser support wastes time and
can produce a vague error on an insecure page or a device without camera APIs or
WebAssembly.

## Current behaviour

The Start button now runs a local preflight before model loading or camera
permission. It requires a secure context, meaning HTTPS or localhost, a callable
`getUserMedia`, and a non-null WebAssembly implementation. Unsupported browsers
receive a specific status message and no startup work begins.

Front-camera constraint support is advisory. If `facingMode` is unavailable, the
app continues because a default camera may still work, but it shows a warning
while the model loads. This avoids rejecting usable devices.

## Tests and examples

The tests inject browser-like objects rather than opening hardware. They cover a
fully supported browser, insecure context, missing camera API, null WebAssembly,
and a camera without front-camera constraint selection. The null case specifically
guards JavaScript's surprising `typeof null === "object"` behaviour. All 21 Node
tests passed, with syntax checks for the controller and preflight module.

## Limits

Preflight only checks basic API presence. It cannot prove that the user will grant
permission, a camera is physically available, remote assets load, WASM executes,
or MediaPipe performs acceptably. Browser integration with fake video hardware is
still needed before a consented physical-device compatibility table. No images or
body measurements are required for this preflight.

Camera acquisition now uses the fallback rules in
[CAMERA_SELECTION.md](CAMERA_SELECTION.md). Facing-mode support from this preflight
decides whether the first request includes the front-camera preference.
