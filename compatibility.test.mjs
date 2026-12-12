import test from 'node:test';
import assert from 'node:assert/strict';
import {assessBrowser} from './compatibility.mjs';

const media=facing=>({getUserMedia:async()=>{},getSupportedConstraints:()=>({facingMode:facing})});
test('accepts secure camera and wasm basics',()=>{
  assert.deepEqual(assessBrowser({secureContext:true,mediaDevices:media(true),webAssembly:{}}),
                   {supported:true,message:'Camera and model basics are available.',facingMode:true});
});
test('reports insecure, camera-less and wasm-less browsers',()=>{
  assert.match(assessBrowser({secureContext:false,mediaDevices:media(true),webAssembly:{}}).message,/HTTPS/);
  assert.match(assessBrowser({secureContext:true,mediaDevices:{},webAssembly:{}}).message,/camera access/);
  assert.match(assessBrowser({secureContext:true,mediaDevices:media(true),webAssembly:null}).message,/WebAssembly/);
});
test('allows a camera without front-camera constraint support',()=>{
  const result=assessBrowser({secureContext:true,mediaDevices:media(false),webAssembly:{}});
  assert.equal(result.supported,true);assert.equal(result.facingMode,false);assert.match(result.message,/may not/);
});
