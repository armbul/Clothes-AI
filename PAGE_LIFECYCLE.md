# Hidden-page camera cleanup

## Problem and current behaviour

`pagehide` covers navigation and page eviction, but a phone can keep the page alive
when the user switches apps, locks the screen or opens another tab. Keeping camera
tracks active in that state is unnecessary and makes privacy behaviour harder to
understand.

The app now listens for `visibilitychange` as well as `pagehide`. When the document
becomes hidden, it calls the existing Stop and clear path. That path stops every
media track, detaches disconnect listeners, closes the pose model, clears the
canvas, anchors, stability state and provisional result, and invalidates pending
startup work. Repeated hidden and page-exit events produce one stop call for the
same visibility cycle. A later visible cycle can start and stop normally.

Camera access is still initiated only by the Start button. Returning to a visible
page never restarts it automatically. This is deliberate because a fresh camera
session should require a fresh user action.

## Reproduce and test

```bash
node --test '*.test.mjs'
node --check app.mjs
```

The injected lifecycle example emits `hidden` followed by `pagehide` and records
one cleanup call. Four new tests cover hidden-page cleanup, duplicate suppression,
a later visible cycle, direct page exit, listener detachment and invalid inputs.
All 29 Node tests passed.

## Tradeoffs and limits

Switching away briefly ends the session and discards the provisional local result.
That is less convenient than pausing, but avoids retaining camera-derived state in
a background page. The tests use simulated event targets. They do not prove the
exact event order on iOS Safari, Android browsers or installed web apps. No camera,
body image or real measurement was used. Browser-engine fake-camera coverage and
a physical device matrix remain next.

## Starting from a hidden page

The start handler checks visibility before browser preflight, model loading or camera permission. A hidden request displays `Return to this tab before starting the camera.` The user can return to the page and press Start again. Run `node --test app.test.mjs` for an example using the real controller with synthetic page events and DOM elements. The test hides the page, lets cleanup enable Start and invokes it again. The camera remains off. All 30 Node tests and the controller syntax check passed. Browser-engine and physical-device checks remain pending.

## Rearm camera cleanup on history restore

A browser can restore the same document from its back-forward cache. The `pageshow` listener rearms cleanup so a second `pagehide` can stop a manually restarted camera, even if no visibility event intervenes. Restore itself only changes the watcher flag. Run `node --test page_lifecycle.test.mjs` to reproduce two cleanup calls across hide, restore and hide. All 31 Node tests passed, plus the module syntax check. The events were simulated. Next test fake-camera startup and history restoration in a browser engine.
