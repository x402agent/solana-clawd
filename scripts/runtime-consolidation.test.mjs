import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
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
  assert.equal(s['clawd:start'], 'npm --prefix ../packages/clawd --workspaces=false run start --ignore-scripts --');
  assert.equal(s['clawd:dev'], 'npm --prefix ../packages/clawd --workspaces=false run dev --ignore-scripts --');
  assert.equal(s['clawd:start:legacy'], 'cd packages/clawd && node dist/index.js');
  assert.equal(s['clawd:dev:legacy'], 'cd packages/clawd && npx tsx src/index.ts');
});

test('SDK startup routing reaches only the intended synthetic package and preserves arguments', { timeout: 30000 }, () => {
  const sandbox = mkdtempSync(path.join(tmpdir(), 'clawd-route-'));
  try {
    const sdkDir = path.join(sandbox, 'sdk');
    const canonical = path.join(sandbox, 'packages', 'clawd');
    const legacy = path.join(sdkDir, 'packages', 'clawd');
    for (const dir of [sdkDir, canonical, legacy]) mkdirSync(dir, { recursive: true });
    const s = json('sdk/package.json').scripts;
    writeFileSync(path.join(sdkDir, 'package.json'), JSON.stringify({
      private: true, scripts: { 'clawd:start': s['clawd:start'], 'clawd:dev': s['clawd:dev'], 'clawd:start:legacy': s['clawd:start:legacy'] },
    }));
    for (const [dir, label] of [[canonical, 'canonical'], [legacy, 'legacy']]) {
      mkdirSync(path.join(dir, 'dist'));
      writeFileSync(path.join(dir, 'package.json'), JSON.stringify({
        name: label, private: true, scripts: { start: 'node dist/index.js', dev: 'node dist/index.js' },
      }));
      writeFileSync(path.join(dir, 'dist', 'index.js'), 'console.log(JSON.stringify({variant:' + JSON.stringify(label) + ',args:process.argv.slice(2)}));\n');
    }
    const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
    for (const [command, variant] of [['clawd:start', 'canonical'], ['clawd:dev', 'canonical'], ['clawd:start:legacy', 'legacy']]) {
      // The nested npm invocation deliberately receives a flag and positional argument.
      // This test never copies or imports the real runtime or its dependencies.
      const output = execFileSync(npm, ['--prefix', sdkDir, 'run', command, '--', '--fixture-flag', 'fixture-token'], {
        encoding: 'utf8', shell: process.platform === 'win32', timeout: 10000,
        env: { ...process.env, npm_config_ignore_scripts: 'true' },
      });
      const record = output.split(/\r?\n/).find(line => line.startsWith('{"variant":'));
      assert.ok(record, command);
      assert.deepEqual(JSON.parse(record), { variant, args: ['--fixture-flag', 'fixture-token'] });
    }
  } finally {
    rmSync(sandbox, { recursive: true, force: true });
  }
});
