// Compare two clean local npm builds. This is not publication authorization.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { candidates, assertLockIdentity } from './npm-candidate-scope.mjs';

const [root, pkg, commit, nodeVersion, npmVersion] = process.argv.slice(2);
if (!root || !Object.hasOwn(candidates, pkg) ||
    !/^[a-f0-9]{40}$/.test(commit) || !nodeVersion || !npmVersion) {
  throw new Error('Expected candidate directory, approved package, commit and toolchain versions');
}
const hash = (algorithm, bytes, encoding = 'hex') => createHash(algorithm).update(bytes).digest(encoding);
const json = name => JSON.parse(readFileSync(name, 'utf8'));
const inspect = label => {
  const dir = path.join(root, label);
  const manifest = json(path.join(dir, 'source', 'package.json'));
  const lockBytes = readFileSync(path.join(dir, 'source', 'package-lock.json'));
  assertLockIdentity(manifest, JSON.parse(lockBytes));
  const pack = json(path.join(dir, 'pack.json'));
  if (pack.length !== 1 || pack[0].name !== manifest.name ||
      pack[0].version !== manifest.version) throw new Error('Pack identity mismatch');
  const record = pack[0];
  if (path.basename(record.filename) !== record.filename || !record.filename.endsWith('.tgz'))
    throw new Error('Unexpected pack filename');
  const archive = readFileSync(path.join(dir, 'archives', record.filename));
  const integrity = 'sha512-' + hash('sha512', archive, 'base64');
  if (integrity !== record.integrity) throw new Error('Local npm SRI mismatch');
  const files = record.files.map(f => f.path).sort();
  const targets = new Set();
  const collect = value => {
    if (typeof value === 'string') targets.add(value.replace(/^\.\//, ''));
    else if (value && typeof value === 'object') Object.values(value).forEach(collect);
  };
  [manifest.main, manifest.types, manifest.exports, manifest.bin].forEach(collect);
  const missingExports = [...targets].filter(t => !files.includes(t)).sort();
  return { name: manifest.name, version: manifest.version, filename: record.filename,
    bytes: archive.length, sha256: hash('sha256', archive), integrity,
    lockSha256: hash('sha256', lockBytes), files, missingExports };
};
const a = inspect('a');
const b = inspect('b');
const reproducible = a.name === b.name && a.version === b.version &&
  a.sha256 === b.sha256 && a.integrity === b.integrity && a.bytes === b.bytes &&
  a.lockSha256 === b.lockSha256 && JSON.stringify(a.files) === JSON.stringify(b.files);
const exportCoverageComplete = a.missingExports.length === 0 && b.missingExports.length === 0;
const receipt = { schema: 'clawd-npm-reproducibility-candidate/v1', commit, packagePath: candidates[pkg],
  toolchain: { node: nodeVersion, npm: npmVersion, platform: process.platform, arch: process.arch },
  environment: 'Two separate archived source trees and dependency caches on one GitHub-hosted runner',
  builds: { a, b }, reproducible, exportCoverageComplete, releaseAuthorization: false,
  limitations: ['Not an independent builder or a cross-platform reproducibility claim.',
    'Registry archive equality and provenance not established.',
    'No package execution, formal runtime refinement or publication authorized by this receipt.'] };
writeFileSync(path.join(root, 'receipt.json'), JSON.stringify(receipt, null, 2) + '\n');
console.log(JSON.stringify({ package: a.name, reproducible, exportCoverageComplete,
  missingExports: a.missingExports, sha256: a.sha256 }, null, 2));
if (!reproducible || !exportCoverageComplete) process.exitCode = 1;
if (!exportCoverageComplete) console.error('Release blocker: missing packed export targets');
