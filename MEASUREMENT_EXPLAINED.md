# Guided capture and provisional measurement

## Problem and behavior

A moving, cropped or rotated person cannot provide a useful front-view reference
for clothing measurements. The first feature checks basic framing and landmark
visibility before capture. It then explicitly requires scale calibration. A
monocular pose skeleton alone does not identify someone's true circumference.

There are two parts: a pure guidance/calibration module tested with authored
synthetic landmarks, and a browser adapter for MediaPipe Pose Landmarker plus
getUserMedia. Live inference integration is implemented but has not been tested
against a physical camera or tape-measured participants in this environment.
No camera accuracy, measurement error bound or demographic fairness claim exists.

## Data flow and calibration

Start loads pinned MediaPipe Tasks Vision 0.10.21, its matching WASM runtime and
the public pose-landmarker-lite float16 version-1 asset. It requests video only.
The adapter processes each new video frame locally and asks for up to two poses,
so multiple detected people can be rejected rather than silently selecting one.
No frames, landmarks or measurements are sent to an application backend.

Guidance requires one detected person, finite coordinates, and visibility at
least 0.7 for nose, shoulders, hips, knees, ankles and heels. It checks normalized
image bounds, body occupancy, centering, shoulder slope and relative shoulder
z-depth as heuristic indicators of front-facing capture. These thresholds are
initial engineering choices, not validated population thresholds. Detection can
miss another person, confuse occluded points or misjudge pose.

The prompt priority is visibility, step back for cropping, move closer for a small
person, center, level shoulders, face forward, then hold still. Twenty consecutive
eligible frames must differ by at most 0.012 normalized coordinate units on the
required points. A gap above 250 ms or excess motion restarts stability. A frame
with an invalid timestamp is rejected. Frame count is a stability heuristic, not
a duration guarantee or proof of correct pose.

Capture freezes the local canvas and its last detected landmarks. The user or
an assistant marks the crown and the floor under the heels. Given declared height
H and vertical pixel distance D between anchors, the conversion scale is H/D.
Normalized x coordinates are multiplied by actual image width and y coordinates
by image height before Euclidean distances are computed. Ignoring aspect ratio
would distort shoulder width, so it is explicitly tested.

Reported shoulder distance is between skeletal shoulder landmarks, not shoulder
seam length. Torso distance runs from shoulder midpoint to hip midpoint, not a
patternmaking back length. Both are projected front-view lengths. The method
assumes upright stance, a level camera, consistent depth, correct height, visible
head/feet and correctly located landmarks. Perspective, camera tilt, loose
clothing, hair, body rotation and calibration clicks can create large bias.

The output names these distances, the pixel scale, method and the explicit text
`unvalidated; no measured error bound`. Circumferences are null. No fabricated
waist/chest/hip circumference or clothing size is returned. The synthetic geometry
test with height 160 cm, calibration span 800 pixels and shoulder span 240 pixels
returns a projected shoulder-landmark distance of 48 cm. That is arithmetic, not
a real person's measurement or accuracy evidence.

## Runtime and privacy behavior

Start is an explicit permission gesture. Stop stops all media tracks, closes the
pose runtime, cancels the generation token, clears the canvas and removes in-memory
results. A late permission response after Stop has its stream closed. Retake
resets the capture gate and requires a new stable frame. Leaving the page stops
tracks. The preview is not mirrored so landmark coordinates and calibration clicks
refer to the same unflipped image; instructions avoid ambiguous left/right wording.

No automatic export, user account, remote inference, recording, analytics, or
persistent measurement storage exists. Browser caching may retain downloaded
code/model assets, not a body profile saved by this app. The external JavaScript
is trusted code executed in the page; dependency integrity and self-hosting
remain future work, not assurances supplied by the current prototype.

## Setup, tests and external sources

Use the README commands. Eight Node tests passed for missing/multiple people,
visibility and nonfinite coordinates, cropping/occupancy prompts, centering,
shoulder slope/yaw heuristics, consecutive stable capture, motion/stale resets,
aspect-correct scale arithmetic, invalid anchors and invalid height. JavaScript
syntax checks pass. These tests do not exercise browser permissions, asset
availability, real landmark detection, real calibration clicks or measurement
accuracy. No real images were acquired or uploaded during development.

The adapter follows Google's official task interface:
https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker?tab=Web

MediaPipe's source license is Apache 2.0:
https://github.com/google-ai-edge/mediapipe/blob/master/LICENSE

The model is fetched from the official MediaPipe model distribution, rather than
copied into the repo. Review the linked provider model card/distribution terms
before redistributing an asset or making a commercial measurement claim. The
app's MIT license does not replace third-party asset terms. API guidance was
checked against the official documentation on 2026-12-05.

## Next steps

First test the complete camera lifecycle and asset loading on supported devices.
Then build a consented tape-measure evaluation protocol with reported bias and
absolute errors across height, skin tone, clothing, mobility and camera setups.
Improve calibration and add guided side capture only after the front view has
measurable performance. Keep unvalidated geometric estimates seperate from
any garment-cutting or purchasing decision. A fully automatic body measurement
system and reusable garment profile remain future features.

## Restart capture stability on gradual drift

The gate compares current landmarks with the previous frame and the first frame of the active stability window. Movement above the existing 0.012 normalized-coordinate tolerance restarts progress. In the synthetic three-frame-window example, offsets of 0, 0.008 and 0.016 reset progress on frame three. Two more steady frames triggered capture. Run `node --test guidance.test.mjs` to reproduce it. All 34 tests and the module syntax check passed. The threshold still needs device testing and the projected distances remain unvalidated. Next try a browser run with fake camera hardware.

