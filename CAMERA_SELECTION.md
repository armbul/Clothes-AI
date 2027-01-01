# Camera selection and fallback

## Problem

The app prefers a front-facing camera, but browsers and external webcams do not
all support the `facingMode` constraint. Treating that preference as mandatory can
block an otherwise usable camera. Retrying every error would be worse because a
permission denial should remain final.

## Current flow

`openCamera` requests 640 by 480 ideal video, the user-facing camera when the
preflight says that constraint exists, and no audio. If that request fails with
`OverconstrainedError`, it retries once without `facingMode`. If preflight already
reported no facing-mode support, it starts with the generic request. Permission
denial and other errors are returned immediately without retry.

Both paths feed the same existing lifecycle manager. Late streams are stopped,
unexpected track endings clear local data, and Stop removes tracks and results.
The fallback does not upload, record or persist frames.

## Tests and result

Four tests verify the preferred request, the preflight-directed generic request,
the single overconstrained fallback and the no-retry permission-denial path. They
also check that audio remains false. All 25 Node tests passed, with syntax checks
for the app and selector module.

## Limits

These tests use simulated `mediaDevices`, not actual browsers or cameras. A generic
fallback may select a rear camera or external webcam, so the person must still
follow the on-screen framing guidance. The next step remains a fake-camera browser
run, then a consented device matrix. No body image or measurement is needed to
test selection behaviour.

## Cancel stale camera fallback requests

When the front-camera request rejects with a constraint error, the adapter checks whether the requesting session is still active before requesting a generic camera. After Stop or page cleanup, the stale failure is ignored by the controller. Run `node --test camera_source.test.mjs` to reproduce a deferred failure after cancellation. The test observed one camera request and zero fallback requests. All 32 tests passed with simulated devices. A browser permission prompt already in flight still relies on the browser, and late tracks are stopped by the existing startup cleanup. Next test the flow in a browser with fake camera hardware.

## Explain how to recover from camera startup errors

The existing failure handler clears the session, then shows guidance based on the browser error name. For denied access, check site permissions. For a missing camera, connect or enable one. For a camera that could not start, try closing other apps using it. Other failures display a generic camera or model message. Raw exception details stay out of the status text. Run `node --test camera_source.test.mjs` to exercise the four synthetic cases. All 33 tests and the app syntax check passed. Browser behaviour and measurement accuracy still need device validation.

## Skip the initial camera request for stale sessions

The camera adapter checks session ownership before calling getUserMedia, as well as before its existing fallback. A stale caller receives AbortError without opening a permission prompt. Run `node --test camera_source.test.mjs`. The simulated stale call made zero requests. All 45 tests and the syntax check passed. An existing prompt is still controlled by the browser. Next verify permission behaviour in a browser with a fake camera.
