// Validate proposed version reservations using public registry metadata only.
// Does not establish ownership, reserve names, modify manifests, or publish.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { candidates as scope } from './npm-candidate-scope.mjs';

const parse = s => {
  const match = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/.exec(s);
  if (!match) throw new Error('Invalid registry version');
  return match.slice(1,4).map(BigInt);
};
const cmpCore = (a,b) => {
  const x = parse(a), y = parse(b);
  for (let i=0;i<3;i++) if(x[i]!==y[i]) return x[i]>y[i]?1:-1;
  return 0;
};
export function checkMetadata(candidate, body) {
  if (body === null) return { status:'name_not_found_ownership_unverified', latest:null, knownVersions:0 };
  assert.equal(body.name, candidate.name, 'Registry package identity mismatch');
  assert.ok(body.versions && typeof body.versions === 'object' && !Array.isArray(body.versions), 'Invalid version inventory');
  const versions = Object.keys(body.versions);
  assert.ok(versions.length, 'Empty version inventory');
  const latest = body['dist-tags']?.latest ?? null;
  if(latest !== null) assert.ok(Object.hasOwn(body.versions,latest),'Invalid latest tag');
  const occupied = Object.hasOwn(body.versions,candidate.proposedVersion) ||
    Object.hasOwn(body.time ?? {},candidate.proposedVersion);
  const conflicting = versions.filter(v=>cmpCore(v,candidate.proposedVersion)>=0);
  return { status: occupied?'version_already_seen':conflicting.length?'candidate_core_not_above_all_visible_versions':'version_not_seen',
    latest, knownVersions:versions.length, conflictingVersions:conflicting };
}
async function main() {
  const plan = JSON.parse(readFileSync('docs/npm-release-candidate-plan.json','utf8'));
  assert.equal(plan.schema,'clawd-npm-release-plan/v1');
  assert.equal(plan.status,'proposal');
  assert.equal(plan.releaseAuthorization,false);
  assert.equal(plan.proposedDistTag,'next');
  assert.deepEqual(plan.candidates.map(c=>c.path).sort(),Object.values(scope).sort());
  const results = [];
  for (const c of plan.candidates) {
    const p = JSON.parse(readFileSync(c.path+'/package.json','utf8'));
    assert.equal(p.name,c.name); assert.equal(p.version,c.sourceVersion);
    assert.match(c.proposedVersion,/^\d+\.\d+\.\d+-rc\.1$/);
    assert.ok(cmpCore(c.proposedVersion,c.sourceVersion)>0);
    try {
      const response = await fetch('https://registry.npmjs.org/'+encodeURIComponent(c.name),{
        headers:{accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(20000)});
      if(response.status!==404 && !response.ok) throw new Error('Registry HTTP '+response.status);
      const result = checkMetadata(c,response.status===404?null:await response.json());
      results.push({...c,...result});
    } catch (error) { results.push({...c,status:'registry_unavailable_or_invalid',error:String(error.message)}); }
  }
  console.log(JSON.stringify({schema:'clawd-npm-version-proposal-check/v1',
    commit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),results,
    releaseAuthorization:false, limitations:['Public registry metadata is not name reservation or proof of ownership.',
    'Unpublished and historically removed versions may not be visible.',
    'All versions are proposals, not release authorization; repeat checks before publication.',
    'New version bytes require fresh build and formal evidence.']},null,2));
  if(results.some(x=>!['version_not_seen','name_not_found_ownership_unverified'].includes(x.status))) process.exitCode=1;
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) await main();
