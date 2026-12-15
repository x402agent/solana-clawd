// Stage only version identity in isolated candidate trees; never edit tracked manifests.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, realpathSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { candidates, assertLockIdentity } from './npm-candidate-scope.mjs';
const hash = raw => createHash('sha256').update(raw).digest('hex');
const planPath = 'docs/npm-release-candidate-plan.json';
export function stageVersion(manifest, lock, candidate) {
  assertLockIdentity(manifest,lock);
  assert.equal(manifest.name,candidate.name);
  assert.equal(manifest.version,candidate.sourceVersion);
  assert.match(candidate.proposedVersion,/^\d+\.\d+\.\d+-rc\.1$/);
  assert.notEqual(candidate.proposedVersion,manifest.version);
  const nextManifest = {...manifest,version:candidate.proposedVersion};
  const nextLock = structuredClone(lock);
  nextLock.version = candidate.proposedVersion;
  nextLock.packages[''].version = candidate.proposedVersion;
  assertLockIdentity(nextManifest,nextLock);
  return {manifest:nextManifest,lock:nextLock};
}
function loadPlan() {
  const raw = readFileSync(planPath);
  const plan = JSON.parse(raw);
  assert.equal(plan.schema,'clawd-npm-release-plan/v1');
  assert.equal(plan.status,'proposal');
  assert.equal(plan.releaseAuthorization,false);
  assert.equal(plan.proposedDistTag,'next');
  assert.deepEqual(plan.candidates.map(c=>c.path).sort(),Object.values(candidates).sort());
  return {plan,planSha256:hash(raw)};
}
function main() {
  const [mode,target,arg] = process.argv.slice(2);
  const {plan,planSha256} = loadPlan();
  if (mode === 'stage') {
    assert.ok(Object.hasOwn(candidates,arg));
    const root = realpathSync(target);
    const temp = realpathSync(process.env.RUNNER_TEMP ?? '');
    assert.ok(root.startsWith(temp+path.sep) && root.endsWith(path.sep+'source'),'Only stage runner temp source copies');
    const manifestPath = path.join(root,'package.json');
    const lockPath = path.join(root,'package-lock.json');
    const manifestRaw = readFileSync(manifestPath), lockRaw = readFileSync(lockPath);
    const candidate = plan.candidates.find(c=>c.path===candidates[arg]);
    const result = stageVersion(JSON.parse(manifestRaw),JSON.parse(lockRaw),candidate);
    const manifest = JSON.stringify(result.manifest,null,2)+'\n';
    const lock = JSON.stringify(result.lock,null,2)+'\n';
    writeFileSync(manifestPath,manifest);
    writeFileSync(lockPath,lock);
    const receipt = {planSha256,packagePath:candidate.path,name:candidate.name,sourceVersion:candidate.sourceVersion,
      proposedVersion:candidate.proposedVersion,sourceManifestSha256:hash(manifestRaw),sourceLockSha256:hash(lockRaw),
      stagedManifestSha256:hash(manifest),stagedLockSha256:hash(lock)};
    writeFileSync(path.join(root,'..','stage.json'),JSON.stringify(receipt,null,2)+'\n');
  } else if (mode === 'verify') {
    const cross = JSON.parse(readFileSync(target,'utf8'));
    assert.equal(cross.schema,'clawd-npm-cross-runner-candidate/v1');
    assert.equal(cross.commit,process.env.GITHUB_SHA);
    assert.equal(cross.releaseAuthorization,false);
    assert.deepEqual(cross.packages.map(p=>p.packagePath).sort(),Object.values(candidates).sort());
    const results = cross.packages.map(p=>{
      const candidate = plan.candidates.find(c=>c.path===p.packagePath);
      assert.equal(p.archive.name,candidate.name);
      assert.equal(p.archive.version,candidate.proposedVersion);
      assert.equal(p.crossRunnerMatch,true);
      assert.deepEqual(p.archive.missingExports,[]);
      const key = Object.keys(candidates).find(k=>candidates[k]===p.packagePath);
      const receipts = ['first','second'].flatMap(replica=>['a','b'].map(label=>{
        const raw = readFileSync(path.join(arg,'npm-reproducibility-'+key+'-'+replica,label,'stage.json'));
        const stage = JSON.parse(raw);
        assert.equal(stage.planSha256,planSha256);
        assert.equal(stage.packagePath,p.packagePath);
        assert.equal(stage.name,candidate.name);
        assert.equal(stage.sourceVersion,candidate.sourceVersion);
        assert.equal(stage.proposedVersion,p.archive.version);
        assert.equal(stage.stagedLockSha256,p.archive.lockSha256);
        for(const f of ['sourceManifestSha256','sourceLockSha256','stagedManifestSha256','stagedLockSha256']) assert.match(stage[f],/^[a-f0-9]{64}$/);
        return stage;
      }));
      for(const receipt of receipts.slice(1)) assert.deepEqual(receipt,receipts[0]);
      return {...p,staging:receipts[0]};
    });
    console.log(JSON.stringify({schema:'clawd-npm-staged-rc-candidate/v1',commit:cross.commit,planSha256,packages:results,
      releaseAuthorization:false,limitations:['Only isolated version identity staging, not committed version manifests.',
      'Dependency ranges/resolutions and repository/license metadata unchanged; integrated prerelease stack not established.',
      'No retained publishable tarballs, ownership proof, formal runtime refinement or publication authorization.']},null,2));
  } else throw new Error('Expected stage or verify');
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) main();
