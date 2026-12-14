import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const json = file => JSON.parse(readFileSync(path.join(root, file), 'utf8'));
const candidates = ['clawd-sdk', 'clawd-wallet'];
const scripts = { 'clawd-sdk': 'sdk:build', 'clawd-wallet': 'wallet:build' };

function trackedSources(prefix) {
  const raw = execFileSync('git', ['ls-files', '-z', '--', prefix], { cwd: root, encoding: 'utf8' });
  return raw.split('\0').filter(Boolean).map(file => file.slice(prefix.length + 1))
    .filter(file => file.startsWith('src/') || /^(tsconfig.*\.json|vitest\.config\..+)$/.test(file)).sort();
}

for (const name of candidates) {
  test(name + ': canonical and retained legacy sources/configs match', () => {
    const canonical = 'packages/' + name;
    const legacy = 'sdk/packages/' + name;
    const files = trackedSources(canonical);
    assert.ok(files.some(file => file.startsWith('src/')), 'source tree must be nonempty');
    assert.deepEqual(files, trackedSources(legacy));
    for (const file of files) {
      assert.deepEqual(readFileSync(path.join(root, canonical, file)), readFileSync(path.join(root, legacy, file)), file);
    }
    const a = json(canonical + '/package.json');
    const b = json(legacy + '/package.json');
    for (const key of ['name', 'version', 'main', 'module', 'types', 'type', 'exports', 'dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies', 'engines']) {
      assert.deepEqual(a[key], b[key], key);
    }
    assert.equal(a.scripts.build, b.scripts.build);
  });

  test(name + ': SDK defaults route to canonical build; legacy is explicit', () => {
    const sdk = json('sdk/package.json');
    const command = scripts[name];
    assert.equal(sdk.scripts[command], 'npm --prefix ../packages/' + name + ' --workspaces=false run build --ignore-scripts');
    assert.equal(sdk.scripts[command + ':legacy'], 'cd packages/' + name + ' && npm run build');
    assert.ok(json('package.json').workspaces.includes('packages/' + name));
  });
}

test('divergent runtime and perps packages retain independent build boundaries', () => {
  const sdk = json('sdk/package.json');
  assert.equal(sdk.scripts['clawd:build:legacy'], 'cd packages/clawd && npm run build --ignore-scripts');
  assert.notEqual(json('packages/clawd/package.json').dependencies.ink, json('sdk/packages/clawd/package.json').dependencies.ink);
  assert.notEqual(json('packages/clawd-perps/package.json').version, json('sdk/packages/clawd-perps/package.json').version);
});
