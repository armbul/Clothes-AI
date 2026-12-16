import test from 'node:test';
import assert from 'node:assert/strict';
import {watchPageLifecycle} from './page_lifecycle.mjs';

function target(extra={}){
  const listeners=new Map();
  return {...extra,
    addEventListener(name,fn){listeners.set(name,fn);},
    removeEventListener(name,fn){if(listeners.get(name)===fn)listeners.delete(name);},
    fire(name){listeners.get(name)?.();},
    count(){return listeners.size;},
  };
}

test('hidden page stops once and a new visible session can stop later',()=>{
  const win=target(),doc=target({visibilityState:'visible'});let stops=0;
  watchPageLifecycle({windowTarget:win,documentTarget:doc,stop:()=>stops++});
  doc.visibilityState='hidden';doc.fire('visibilitychange');doc.fire('visibilitychange');win.fire('pagehide');
  assert.equal(stops,1);
  doc.visibilityState='visible';doc.fire('visibilitychange');
  doc.visibilityState='hidden';doc.fire('visibilitychange');
  assert.equal(stops,2);
});

test('pagehide stops a visible page',()=>{
  const win=target(),doc=target({visibilityState:'visible'});let stops=0;
  watchPageLifecycle({windowTarget:win,documentTarget:doc,stop:()=>stops++});
  win.fire('pagehide');assert.equal(stops,1);
});

test('restored page stops the next session without a visibility event',()=>{
  const win=target(),doc=target({visibilityState:'visible'});let stops=0;
  watchPageLifecycle({windowTarget:win,documentTarget:doc,stop:()=>stops++});
  win.fire('pagehide');
  win.fire('pageshow');
  assert.equal(stops,1);
  win.fire('pagehide');
  assert.equal(stops,2);
});

test('detach removes both listeners',()=>{
  const win=target(),doc=target({visibilityState:'visible'});let stops=0;
  const detach=watchPageLifecycle({windowTarget:win,documentTarget:doc,stop:()=>stops++});
  assert.equal(win.count()+doc.count(),3);detach();
  assert.equal(win.count()+doc.count(),0);win.fire('pagehide');assert.equal(stops,0);
});

test('bad callback or event targets fail early',()=>{
  assert.throws(()=>watchPageLifecycle({windowTarget:target(),documentTarget:target()}),/stop/);
  assert.throws(()=>watchPageLifecycle({windowTarget:{},documentTarget:target(),stop(){}}),/event targets/);
});
