import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const links = (source) => [...source.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)].map(m => m[1]);
const local = (target) => !/^(?:[a-z][a-z\d+.-]*:|#|\/)/i.test(target);
const clean = (target) => target.split(/[?#]/)[0].replace(/\/$/, '');
const protectedPath = /(?:^|\/)(?:node_modules|dist|target|\.local-secrets|\.env(?:\.(?!example$|sample$|template$)[^/]+)?)(?:\/|$)/;

// Test the durable navigation contract, not historical marketing copy or exact heading order.
test('README retains core project entrypoints and evidence boundaries', () => {
  const source = read('README.md');
  for (const section of ['Navigate CLAWD', 'Proof of Agentic Action', 'AUD Loop', 'Start here', 'Formal verification', 'Security and responsible operation', 'Repository guide']) {
    assert.ok(source.split('\n').some(line => line.startsWith('## ') && line.includes(section)), section);
  }
  for (const target of ['docs/WORKSPACE.md', 'docs/REPO_MAP.md', 'docs/README.md', 'docs/REPO_CLEANUP_AUDIT.md', 'SECURITY.md', 'CONTRIBUTING.md', 'workspace.components.json', 'evidence/clawd-wallet-policy-evidence.json']) {
    assert.ok(links(source).includes(target), target);
    assert.ok(existsSync(resolve(root, target)), target);
  }
  assert.match(source, /Runtime refinement and on-chain publication are not established/);
});

test('navigation links resolve to tracked source or optional gitlinks, never local secrets or generated paths', () => {
  const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }).split('\0').filter(Boolean);
  const files = new Set(tracked);
  const dirs = new Set();
  for (const file of tracked) {
    const parts = file.split('/');
    for (let i = 1; i < parts.length; i++) dirs.add(parts.slice(0, i).join('/'));
  }
  for (const doc of ['README.md', 'docs/README.md', 'docs/REPO_MAP.md', 'docs/REPO_CLEANUP_AUDIT.md', 'apps/README.md', 'packages/README.md']) {
    for (const target of links(read(doc)).filter(local)) {
      const path = clean(target);
      if (!path) continue;
      const absolute = resolve(root, dirname(doc), path);
      const relative = absolute.slice(root.length + 1).replaceAll('\\', '/');
      assert.ok(absolute.startsWith(root + '/'), doc + ': ' + target);
      assert.ok(!protectedPath.test(relative), doc + ': ' + target);
      assert.ok(files.has(relative) || dirs.has(relative), doc + ': missing tracked path ' + target);
    }
  }
});

test('repository map includes every tracked top-level directory and gitlink', () => {
  const entries = execFileSync('git', ['ls-tree', '-z', 'HEAD'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);
  const mapped = new Set(links(read('docs/REPO_MAP.md')));
  for (const entry of entries) {
    const [meta, name] = entry.split('\t');
    if (meta.startsWith('040000 ') || meta.startsWith('160000 ')) assert.ok(mapped.has('../' + name + '/'), name);
  }
});
