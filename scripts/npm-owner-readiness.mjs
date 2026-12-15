// Local manifest review only. Never authenticates to npm or grants publish permissions.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {assertLockIdentity,candidates} from './npm-candidate-scope.mjs';
const REPOSITORY='https://github.com/x402agent/solana-clawd';
export function inspect(manifest, lock, candidate, versions) {
  assertLockIdentity(manifest,lock);
  assert.equal(manifest.name,candidate.name);
  assert.equal(manifest.version,candidate.sourceVersion);
  const repo=typeof manifest.repository==='string'?manifest.repository:manifest.repository?.url;
  const repoPath=typeof manifest.repository==='object'?manifest.repository?.directory:null;
  const repositoryMatches=[REPOSITORY,REPOSITORY+'.git','git+'+REPOSITORY+'.git','git+'+REPOSITORY].includes(repo);
  const findings=[];
  if(!repositoryMatches) findings.push('repository_url_missing_or_mismatch');
  if(repoPath!==candidate.path) findings.push('repository_directory_missing_or_mismatch');
  if(typeof manifest.license!=='string'||!manifest.license.trim()) findings.push('license_metadata_missing');
  if(!Array.isArray(manifest.files)||!manifest.files.length) findings.push('pack_allowlist_missing');
  if(manifest.private===true) findings.push('private_manifest');
  if(manifest.publishConfig?.provenance===false) findings.push('provenance_disabled');
  const dependencies=[];
  for(const field of ['dependencies','peerDependencies','optionalDependencies']){
    for(const [name,range] of Object.entries(manifest[field]??{})){
      if(!Object.hasOwn(versions,name)) continue;
      const target=versions[name];
      const locked=lock.packages?.['node_modules/'+name]?.version??null;
      dependencies.push({name,field,declaredRange:range,lockedTopLevelVersion:locked,proposedVersion:target,
        exactProposedVersionDeclared:range===target,
        status:range===target?'exact_candidate_declared':'candidate_compatibility_requires_review'});
    }
  }
  return {path:candidate.path,name:candidate.name,sourceVersion:candidate.sourceVersion,proposedVersion:candidate.proposedVersion,
    repository:repo??null,repositoryDirectory:repoPath??null,license:manifest.license??null,
    findings,dependencies,ownership:'unverified',licenseRights:'unverified',packedContentReview:'pending',
    trustedPublisher:'unconfigured_or_unverified',releaseAuthorization:false};
}
function main(){
  const plan=JSON.parse(readFileSync('docs/npm-release-candidate-plan.json','utf8'));
  assert.equal(plan.schema,'clawd-npm-release-plan/v1');
  assert.equal(plan.status,'proposal');
  assert.equal(plan.releaseAuthorization,false);
  assert.deepEqual(plan.candidates.map(c=>c.path).sort(),Object.values(candidates).sort());
  const versions=Object.fromEntries(plan.candidates.map(c=>[c.name,c.proposedVersion]));
  assert.equal(Object.keys(versions).length,plan.candidates.length);
  const packages=plan.candidates.map(c=>inspect(
    JSON.parse(readFileSync(c.path+'/package.json','utf8')),
    JSON.parse(readFileSync(c.path+'/package-lock.json','utf8')),c,versions));
  console.log(JSON.stringify({schema:'clawd-npm-owner-readiness/v1',
    commit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),
    packages, releaseAuthorization:false, limitations:['No registry authentication or ownership proof.',
      'Repository/license metadata checks are not verification of publication rights.',
      'Dependency declarations and top-level lock entries are observations, not semantic compatibility proofs.',
      'No npm trusted publisher or GitHub environment configuration has been inspected.']},null,2));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main();
