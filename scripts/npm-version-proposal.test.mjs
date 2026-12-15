import test from 'node:test';
import assert from 'node:assert/strict';
import {checkMetadata} from './npm-version-proposal.mjs';
const c={name:'example',proposedVersion:'2.0.0-rc.1'};
const body=(versions,time={})=>({name:'example',versions:Object.fromEntries(versions.map(v=>[v,{}])),time,'dist-tags':{latest:versions[0]}});
test('candidate above all visible version cores',()=>assert.equal(checkMetadata(c,body(['1.9.0','1.10.0'])).status,'version_not_seen'));
test('occupied or historically seen version rejected',()=>{
  assert.equal(checkMetadata(c,body(['1.9.0','2.0.0-rc.1'])).status,'version_already_seen');
  assert.equal(checkMetadata(c,body(['1.9.0'],{'2.0.0-rc.1':'2026-01-01'})).status,'version_already_seen');
});
test('newer non-latest or same-core version blocked',()=>{
  assert.equal(checkMetadata(c,body(['1.0.0','3.0.0'])).status,'candidate_core_not_above_all_visible_versions');
  assert.equal(checkMetadata(c,body(['1.0.0','2.0.0-beta.1'])).status,'candidate_core_not_above_all_visible_versions');
});
test('404 is not ownership',()=>assert.equal(checkMetadata(c,null).status,'name_not_found_ownership_unverified'));
test('wrong package identity fails',()=>assert.throws(()=>checkMetadata(c,{...body(['1.0.0']),name:'other'})));
