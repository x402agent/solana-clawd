import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = 'apps/beepboop/site';
const json = p => JSON.parse(readFileSync(path.join(root, p), 'utf8'));

test('retired unreferenced nested assets stay removed and canonical copies remain', () => {
  for (const name of ['app-screenshot.jpg', 'permissions.png']) {
    assert.ok(existsSync(path.join(root, site, 'assets', name)), name);
    assert.ok(!existsSync(path.join(root, site, 'site/assets', name)), name);
  }
});

test('current and legacy site pages resolve local image assets', () => {
  for (const page of ['index.html', 'site/index.html']) {
    const file = path.join(root, site, page);
    const html = readFileSync(file, 'utf8');
    const refs = [...html.matchAll(/\b(?:src|href)\s*=\s*["']([^"']+)["']/gi)]
      .map(m => m[1]).filter(value => /^(?:\.\.\/|\.\/)?assets\//.test(value));
    assert.ok(refs.length > 0, page);
    for (const ref of refs) {
      assert.ok(existsSync(path.resolve(path.dirname(file), ref)), page + ': ' + ref);
    }
  }
});

test('root package-manager policy is consistent with its declared Node and npm', () => {
  const p = json('package.json');
  assert.equal(p.packageManager, 'npm@10.9.2');
  assert.equal(p.engines.node, '>=22 <23');
  assert.ok(existsSync(path.join(root, 'package-lock.json')));
  const guide = readFileSync(path.join(root, 'CONTRIBUTING.md'), 'utf8');
  assert.ok(guide.includes('npm 10.9.2'));
  assert.ok(!guide.includes('npm install        # or: bun install'));
});

test('standalone SDK wallet example retains its existing local implementation', () => {
  const example = readFileSync(path.join(root, 'sdk/examples/clawd-wallet-demo.ts'), 'utf8');
  assert.ok(example.includes('../packages/clawd-wallet/src/index.js'));
  const tracked = execFileSync('git', ['ls-files', '--', 'sdk/packages/clawd-wallet/src/index.ts'], { cwd: root, encoding: 'utf8' }).trim();
  assert.equal(tracked, 'sdk/packages/clawd-wallet/src/index.ts');
});
