import test from 'node:test';
import assert from 'node:assert/strict';

test('hidden Start is blocked even after lifecycle cleanup enables the button', async () => {
  const elements = new Map();
  const page = new EventTarget();
  page.visibilityState = 'visible';
  page.getElementById = id => {
    if (!elements.has(id)) elements.set(id, {
      getContext: () => ({clearRect() {}}), textContent: '',
    });
    return elements.get(id);
  };
  globalThis.document = page;
  globalThis.window = new EventTarget();
  try {
    await import('./app.mjs');
    page.visibilityState = 'hidden';
    page.dispatchEvent(new Event('visibilitychange'));
    assert.equal(elements.get('start').disabled, false);
    await elements.get('start').onclick();
    assert.equal(elements.get('status').textContent,
                 'Return to this tab before starting the camera.');
    assert.equal(elements.get('stop').disabled, true);
  } finally {
    delete globalThis.document;
    delete globalThis.window;
  }
});
