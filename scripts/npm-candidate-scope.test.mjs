import test from 'node:test';
import assert from 'node:assert/strict';
import { candidates, assertLockIdentity } from './npm-candidate-scope.mjs';
const manifest = {name:'example',version:'1.0.0',dependencies:{a:'^1.0.0',b:'2.0.0'}};
const lock = {name:'example',version:'1.0.0',lockfileVersion:3,packages:{'':{...manifest,dependencies:{b:'2.0.0',a:'^1.0.0'}}}};
test('matching identity and order-independent dependency declarations',()=>assert.doesNotThrow(()=>assertLockIdentity(manifest,lock)));
test('stale root or top-level version rejected',()=>{
  assert.throws(()=>assertLockIdentity(manifest,{...lock,version:'0.9.0'}),/identity/);
  assert.throws(()=>assertLockIdentity(manifest,{...lock,packages:{'':{...manifest,version:'0.9.0'}}}),/identity/);
});
test('dependency drift rejected',()=>assert.throws(()=>assertLockIdentity({...manifest,dependencies:{a:'^2.0.0'}},lock),/dependency/));
test('candidate scope uses unique explicit source paths',()=>assert.equal(new Set(Object.values(candidates)).size,Object.keys(candidates).length));
