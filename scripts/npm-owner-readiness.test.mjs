import test from 'node:test';
import assert from 'node:assert/strict';
import {inspect} from './npm-owner-readiness.mjs';
const candidate={path:'packages/example',name:'example',sourceVersion:'1.0.0',proposedVersion:'2.0.0-rc.1'};
const manifest={name:'example',version:'1.0.0',repository:{url:'https://github.com/x402agent/solana-clawd.git',directory:'packages/example'},license:'MIT',files:['dist'],dependencies:{other:'^1.0.0'}};
const lock={name:'example',version:'1.0.0',lockfileVersion:3,packages:{'':{...manifest},'node_modules/other':{version:'1.2.0'}}};
test('metadata matches but no authorization',()=>{
 const r=inspect(manifest,lock,candidate,{other:'2.0.0-rc.1'});
 assert.deepEqual(r.findings,[]);
 assert.equal(r.releaseAuthorization,false);
 assert.equal(r.ownership,'unverified');
 assert.equal(r.dependencies[0].status,'candidate_compatibility_requires_review');
 assert.equal(r.dependencies[0].lockedTopLevelVersion,'1.2.0');
});
test('missing repository and license, provenance disabled',()=>{
 const r=inspect({...manifest,repository:undefined,license:undefined,publishConfig:{provenance:false}},lock,candidate,{});
 assert.deepEqual(r.findings,['repository_url_missing_or_mismatch','repository_directory_missing_or_mismatch','license_metadata_missing','provenance_disabled']);
});
test('reject mismatched candidate identity',()=>assert.throws(()=>inspect(manifest,lock,{...candidate,name:'wrong'},{})));
