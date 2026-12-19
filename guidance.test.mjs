import test from 'node:test';import assert from 'node:assert/strict';
import {guide,CaptureGate,measure} from './guidance.mjs';
function pose(){const p=Array.from({length:33},()=>({x:.5,y:.5,z:0,visibility:1}));p[0].y=.15;for(const i of [11,12])p[i].y=.3;for(const i of [23,24])p[i].y=.55;for(const i of [25,26])p[i].y=.7;for(const i of [27,28,29,30])p[i].y=.88;p[11].x=.35;p[12].x=.65;return p;}
test('guidance rejects missing and multiple people',()=>{assert.equal(guide([]).ready,false);assert.equal(guide([pose(),pose()]).code,'people');});
test('visibility and nonfinite points are rejected',()=>{const p=pose();p[11].visibility=.1;assert.equal(guide([p]).ready,false);p[11].visibility=1;p[11].x=NaN;assert.equal(guide([p]).ready,false);});
test('move back when clipped, closer when small',()=>{const p=pose();p[0].y=.01;assert.equal(guide([p]).code,'back');const q=pose().map(p=>({...p,y:.5+(p.y-.5)*.5}));assert.equal(guide([q]).code,'closer');});
test('off-center, sloping and sideways poses rejected',()=>{let p=pose().map(p=>({...p,x:p.x+.2}));assert.equal(guide([p]).code,'center');p=pose();p[11].y=.4;assert.equal(guide([p]).code,'level');p=pose();p[11].z=.5;assert.equal(guide([p]).code,'front');});
test('capture needs consecutive stable frames',()=>{const g=new CaptureGate(3);assert.equal(g.update([pose()],10).capture,false);assert.equal(g.update([pose()],50).capture,false);assert.equal(g.update([pose()],90).capture,true);assert.equal(g.update([],130).progress,0);});
test('slow drift resets progress even when adjacent frames are close',()=>{
  const gate=new CaptureGate(3);
  for(const [index,shift] of [0,.008,.016,.016,.016].entries()){
    const p=pose().map(point=>({...point,x:point.x+shift}));
    const reading=gate.update([p],10+40*index);
    if(index===2)assert.equal(reading.progress,1/3);
    assert.equal(reading.capture,index===4);
  }
});
test('motion or stale frames reset stability',()=>{const g=new CaptureGate(3);g.update([pose()],10);const p=pose();p[23].x+=.02;assert.equal(g.update([p],50).progress,1/3);assert.equal(g.update([p],1000).capture,false);assert.throws(()=>g.update([p],1000));});
test('pixel aspect ratio and declared height determine distances',()=>{const r=measure(pose(),[{x:.5,y:.1},{x:.5,y:.9}],160,800,1000);assert.ok(Math.abs(r.shoulder_landmark_distance_cm-48)<1e-10);assert.equal(r.circumferences,null);assert.equal(r.accuracy,'unvalidated; no measured error bound');});
test('bad calibration cannot produce measurements',()=>{for(const anchors of [[],[{x:.5,y:.3},{x:.5,y:.9}],[{x:.5,y:.1},{x:.5,y:.5}]])assert.throws(()=>measure(pose(),anchors,170,640,480));assert.throws(()=>measure(pose(),[{x:.5,y:.1},{x:.5,y:.9}],NaN,640,480));});

