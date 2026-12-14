import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync, realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const scripts = JSON.parse(readFileSync(path.join(root, 'sdk/package.json'), 'utf8')).scripts;
const commands = ['clawd:start', 'clawd:start:legacy', 'clawd:dev', 'clawd:dev:legacy'];

test('SDK startup scripts dispatch to expected package cwd and forward arguments using inert fixtures', { timeout: 30000 }, () => {
  const tmp = mkdtempSync(path.join(tmpdir(), 'clawd-routing-'));
  try {
    const sdk = path.join(tmp, 'sdk');
    mkdirSync(sdk, { recursive: true });
    writeFileSync(path.join(sdk, 'package.json'), JSON.stringify({ private: true, scripts: Object.fromEntries(commands.map(k => [k, scripts[k]])) }));
    for (const relative of ['packages/clawd', 'sdk/packages/clawd']) {
      const p = path.join(tmp, relative);
      mkdirSync(path.join(p, 'dist'), { recursive: true });
      writeFileSync(path.join(p, 'package.json'), JSON.stringify({ private: true, scripts: { dev: 'node dist/index.js' } }));
      writeFileSync(path.join(p, 'dist/index.js'), 'console.log("FIXTURE:" + JSON.stringify({ cwd: process.cwd(), args: process.argv.slice(2) }));\n');
    }
    const home = path.join(tmp, 'home');
    mkdirSync(home);
    const env = { PATH: process.env.PATH, HOME: home, CI: 'true', npm_config_offline: 'true' };
    for (const name of commands) {
      const output = execFileSync('npm', ['--prefix', sdk, 'run', name, '--ignore-scripts', '--', '--fixture', 'synthetic value'], { env, encoding: 'utf8', timeout: 5000 });
      const matches = output.split('\n').filter(l => l.startsWith('FIXTURE:'));
      assert.equal(matches.length, 1, name);
      const actual = JSON.parse(matches[0].slice('FIXTURE:'.length));
      const expected = path.join(tmp, name.endsWith(':legacy') ? 'sdk/packages/clawd' : 'packages/clawd');
      assert.equal(realpathSync(actual.cwd), realpathSync(expected), name);
      assert.deepEqual(actual.args, ['--fixture', 'synthetic value'], name);
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('standalone SDK legacy startup works without a canonical sibling and defaults fail closed', { timeout: 30000 }, () => {
  const tmp = mkdtempSync(path.join(tmpdir(), 'clawd-standalone-'));
  try {
    const sdk = path.join(tmp, 'sdk');
    const legacy = path.join(sdk, 'packages/clawd');
    mkdirSync(path.join(legacy, 'dist'), { recursive: true });
    writeFileSync(path.join(sdk, 'package.json'), JSON.stringify({ private: true, scripts: Object.fromEntries(commands.map(k => [k, scripts[k]])) }));
    writeFileSync(path.join(legacy, 'package.json'), JSON.stringify({ private: true, scripts: { dev: 'node dist/index.js' } }));
    writeFileSync(path.join(legacy, 'dist/index.js'), 'console.log("FIXTURE:" + JSON.stringify({ cwd: process.cwd(), args: process.argv.slice(2) }));\n');
    const home = path.join(tmp, 'home');
    mkdirSync(home);
    const env = { PATH: process.env.PATH, HOME: home, CI: 'true', npm_config_offline: 'true' };
    for (const name of commands) {
      const args = ['--prefix', sdk, 'run', name, '--ignore-scripts', '--', '--fixture', 'standalone value'];
      if (!name.endsWith(':legacy')) {
        assert.throws(() => execFileSync('npm', args, { env, encoding: 'utf8', timeout: 5000, stdio: 'pipe' }), error => Number.isInteger(error.status) && error.status !== 0 && !error.stdout.includes('FIXTURE:'));
        continue;
      }
      const output = execFileSync('npm', args, { env, encoding: 'utf8', timeout: 5000 });
      const lines = output.split('\n').filter(l => l.startsWith('FIXTURE:'));
      assert.equal(lines.length, 1, name);
      const record = JSON.parse(lines[0].slice('FIXTURE:'.length));
      assert.equal(realpathSync(record.cwd), realpathSync(legacy));
      assert.deepEqual(record.args, ['--fixture', 'standalone value']);
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});
