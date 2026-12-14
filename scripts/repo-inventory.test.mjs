import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { parseTree, summarize, inventory } from './repo-inventory.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const a = 'a'.repeat(40), b = 'b'.repeat(40), c = 'c'.repeat(40);
test('inventory accounts for exact duplicate blobs, gitlinks and mixed lockfiles', () => {
  const raw = [
    '100644 blob ' + a + ' 10\tsdk/file name',
    '100644 blob ' + a + ' 10\tpackages/another\nname',
    '100644 blob ' + b + ' 2\tpackage-lock.json',
    '100644 blob ' + c + ' 3\tbun.lock',
    '160000 commit ' + a + ' -\tupstream',
  ].join('\0') + '\0';
  const result = summarize(parseTree(raw));
  assert.equal(result.trackedFiles, 4);
  assert.equal(result.gitlinks, 1);
  assert.equal(result.logicalBytes, 25);
  assert.equal(result.exactDuplicateGroups, 1);
  assert.equal(result.extraDuplicatePaths, 1);
  assert.equal(result.logicalDuplicateBytes, 10);
  assert.deepEqual(result.mixedLockfileDirectories, [{ directory: '.', files: ['bun.lock', 'package-lock.json'] }]);
  assert.throws(() => parseTree('invalid\0'));
});

test('tracked top-level directories and gitlinks are represented in the workspace manifest', () => {
  const manifest = JSON.parse(readFileSync(path.join(root, 'workspace.components.json'), 'utf8'));
  const mapped = new Set(manifest.components.map(c => c.path));
  const entries = execFileSync('git', ['ls-tree', '-z', 'HEAD'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);
  for (const entry of entries) {
    const tab = entry.indexOf('\t');
    const meta = entry.slice(0, tab);
    const name = entry.slice(tab + 1);
    if (meta.startsWith('040000 ') || meta.startsWith('160000 ')) assert.ok(mapped.has(name), name);
  }
});

test('real committed tree produces a nonempty aggregate inventory', () => {
  const result = inventory(root);
  assert.match(result.commit, /^[a-f0-9]{40,64}$/);
  assert.ok(result.trackedFiles > 0);
  assert.ok(result.logicalBytes > 0);
  assert.equal(result.areas.reduce((n, a) => n + a.files, 0), result.trackedFiles);
  assert.equal(result.areas.reduce((n, a) => n + a.bytes, 0), result.logicalBytes);
});


test('candidate details are opt-in, deterministic and retain every path and mode', () => {
  const entries = [
    { mode: '100755', type: 'blob', oid: a, bytes: 10, path: 'sdk/z' },
    { mode: '100644', type: 'blob', oid: a, bytes: 10, path: 'sdk/a\nname' },
    { mode: '120000', type: 'blob', oid: a, bytes: 10, path: 'sdk/link' },
    { mode: '100644', type: 'blob', oid: b, bytes: 2, path: 'sdk/dist/file' },
    { mode: '160000', type: 'commit', oid: c, bytes: 0, path: 'sdk/target' },
  ];
  const plain = summarize(entries);
  assert.equal(Object.hasOwn(plain, 'cleanupCandidates'), false);
  const detailed = summarize(entries, { details: true });
  assert.deepEqual(detailed.cleanupCandidates, {
    exactDuplicateGroups: [{
      oid: a, bytesPerPath: 10, logicalDuplicateBytes: 20,
      paths: [
        { path: 'sdk/a\nname', mode: '100644' },
        { path: 'sdk/link', mode: '120000' },
        { path: 'sdk/z', mode: '100755' },
      ],
    }],
    generatedNamePaths: [{ path: 'sdk/dist/file', mode: '100644', bytes: 2 }],
  });
  assert.deepEqual(summarize([...entries].reverse(), { details: true }), detailed);
  const { cleanupCandidates, ...aggregates } = detailed;
  assert.deepEqual(aggregates, plain);
});

test('real detailed inventory reconciles candidate and aggregate counts', () => {
  const result = inventory(root, { details: true });
  const { exactDuplicateGroups, generatedNamePaths } = result.cleanupCandidates;
  assert.equal(exactDuplicateGroups.length, result.exactDuplicateGroups);
  assert.equal(generatedNamePaths.length, result.generatedNameCandidates);
  assert.equal(exactDuplicateGroups.reduce((n, g) => n + g.paths.length - 1, 0), result.extraDuplicatePaths);
  assert.equal(exactDuplicateGroups.reduce((n, g) => n + g.logicalDuplicateBytes, 0), result.logicalDuplicateBytes);
});
