# Roadmap

1. Implemented prototype: local pose adapter, framing prompts, stable capture,
   explicit height/anchor calibration, two projected skeletal distances and tests.
2. In progress: asynchronous startup cancellation and unexpected track-end
   cleanup have simulated lifecycle coverage. Next: fake-camera browser tests,
   asset failure checks and device compatibility checks.
3. Consented tape-measure evaluation, documented dataset terms and error analysis.
4. Better automatic head/floor calibration and perspective/rotation checks.
5. Guided side capture, calibrated multi-view reconstruction and uncertainty.
6. Validated garment-relevant measurements, then optional locally stored profiles.

Do not present unimplemented circumference or garment-sizing capabilities as working.

December 9 update. Fixed stale asynchronous camera startup failures so they cannot reset a newer session. All 13 Node tests passed, including five simulated lifecycle cases. Next validate the adapter in a browser with a fake camera.

December 11 update. Active track endings now clear local state once, while ended
events from stale sessions are ignored. All 15 Node tests passed and app syntax
validation succeeded. No physical camera or body data was used.

