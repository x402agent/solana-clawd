// Compare exact-commit receipts from two separately scheduled GitHub runner jobs.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { candidates } from './npm-candidate-scope.mjs';

const [root, commit] = process.argv.slice(2);
assert.ok(root && /^[a-f0-9]{40}$/.test(commit), 'Expected receipt directory and Git SHA');
const packages = [];
for (const pkg of Object.keys(candidates)) {
  const records = ['first', 'second'].map(replica => {
    const raw = readFileSync(path.join(root, 'npm-reproducibility-' + pkg + '-' + replica, 'receipt.json'));
    const receipt = JSON.parse(raw);
    assert.equal(receipt.schema, 'clawd-npm-reproducibility-candidate/v1');
    assert.equal(receipt.commit, commit);
    assert.equal(receipt.packagePath, candidates[pkg]);
    assert.equal(receipt.reproducible, true);
    assert.equal(receipt.exportCoverageComplete, true);
    assert.equal(receipt.releaseAuthorization, false);
    assert.equal(receipt.toolchain.node, 'v22.16.0');
    assert.equal(receipt.toolchain.npm, '10.9.2');
    for (const build of [receipt.builds.a, receipt.builds.b]) {
      assert.match(build.sha256, /^[a-f0-9]{64}$/);
      assert.match(build.integrity, /^sha512-[A-Za-z0-9+/]{86}==$/);
      assert.deepEqual(build.missingExports, []);
    }
    assert.deepEqual(receipt.builds.a, receipt.builds.b, 'Within-runner mismatch');
    return { replica, receipt, receiptSha256: createHash('sha256').update(raw).digest('hex') };
  });
  assert.deepEqual(records[0].receipt.toolchain, records[1].receipt.toolchain, 'Toolchain mismatch');
  assert.deepEqual(records[0].receipt.builds.a, records[1].receipt.builds.a, 'Cross-runner archive mismatch: ' + pkg);
  packages.push({ packagePath: candidates[pkg], archive: records[0].receipt.builds.a,
    receipts: records.map(({replica,receiptSha256}) => ({replica,receiptSha256})), crossRunnerMatch: true });
}
console.log(JSON.stringify({schema: 'clawd-npm-cross-runner-candidate/v1', commit, packages,
  releaseAuthorization: false, limitations: ['Separate GitHub-hosted runner jobs with the same toolchain, not independent organizational review.',
    'Compares reported archive hashes, not historical npm provenance or formal runtime correspondence.']}, null, 2));
