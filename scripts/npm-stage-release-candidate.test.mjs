import test from 'node:test';
import assert from 'node:assert/strict';
import {stageVersion} from './npm-stage-release-candidate.mjs';
const manifest={name:'example',version:'1.0.0',dependencies:{dep:'^1.0.0'}};
const lock={name:'example',version:'1.0.0',lockfileVersion:3,packages:{'':{...manifest},'node_modules/dep':{version:'1.2.0',integrity:'fixture'}}};
const candidate={name:'example',sourceVersion:'1.0.0',proposedVersion:'2.0.0-rc.1'};
test('changes only version identity and preserves dependencies',()=>{
  const {manifest:m,lock:l}=stageVersion(manifest,lock,candidate);
  assert.deepEqual(m,{...manifest,version:'2.0.0-rc.1'});
  assert.deepEqual(l,{...lock,version:'2.0.0-rc.1',packages:{...lock.packages,'':{...manifest,version:'2.0.0-rc.1'}}});
  assert.equal(lock.version,'1.0.0');
});
test('rejects source mismatch or stale lock',()=>{
  assert.throws(()=>stageVersion(manifest,lock,{...candidate,sourceVersion:'0.9.0'}));
  assert.throws(()=>stageVersion(manifest,{...lock,version:'0.9.0'},candidate));
});
test('rejects a non-prerelease target',()=>assert.throws(()=>stageVersion(manifest,lock,{...candidate,proposedVersion:'2.0.0'})));
