import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => readFileSync(path.join(root, file), 'utf8');
const json = file => JSON.parse(read(file));

test('both CLAWD runtime variants preserve the public CLI contract', () => {
  const a = json('packages/clawd/package.json');
  const b = json('sdk/packages/clawd/package.json');
  for (const key of ['name', 'version', 'bin', 'main', 'types', 'exports', 'type']) {
    assert.deepEqual(a[key], b[key], key);
  }
  assert.deepEqual(json('packages/clawd/tsconfig.json'), json('sdk/packages/clawd/tsconfig.json'));
  assert.equal(a.scripts.build, 'tsc');
  assert.equal(b.scripts.build, 'tsc');
});

test('default build compiles canonical first and preserves legacy runtime output', () => {
  const s = json('sdk/package.json').scripts;
  assert.equal(s['clawd:build:canonical'], 'npm --prefix ../packages/clawd --workspaces=false run build --ignore-scripts');
  assert.equal(s['clawd:typecheck:canonical'], 'npm --prefix ../packages/clawd --workspaces=false run typecheck --ignore-scripts');
  assert.equal(s['clawd:build'], 'npm run clawd:build:canonical && npm run clawd:build:legacy');
  assert.equal(s['clawd:build:legacy'], 'cd packages/clawd && npm run build --ignore-scripts');
  assert.equal(s['build:all'], 'tsc && npm run clawd:build && (cd packages/cli-standalone && npm run build)');
  assert.equal(s['clawd:start'], 'cd ../packages/clawd && node dist/index.js');
  assert.equal(s['clawd:start:legacy'], 'cd packages/clawd && node dist/index.js');
  assert.equal(s['clawd:dev'], 'npm --prefix ../packages/clawd --workspaces=false run dev --ignore-scripts --');
  assert.equal(s['clawd:dev:legacy'], 'npm --prefix packages/clawd --workspaces=false run dev --ignore-scripts --');
});
