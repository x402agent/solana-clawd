import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const site = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../apps/beepboop/site');

test('Beep Boop main and retained nested page reference existing shared images', () => {
  for (const relative of ['index.html', 'site/index.html', 'p/index.html']) {
    const html = readFileSync(path.join(site, relative), 'utf8');
    const refs = [...html.matchAll(/(?:src|href)=["']((?:\.\.\/)?assets\/[^"']+)["']/g)];
    assert.ok(refs.length > 0, relative);
    for (const [, ref] of refs) {
      const target = path.resolve(site, path.dirname(relative), ref);
      assert.equal(path.dirname(target), path.join(site, 'assets'), ref);
      assert.ok(existsSync(target), relative + ': ' + ref);
    }
  }
  for (const name of ['app-icon.png', 'app-screenshot.jpg', 'clicky-demo.gif', 'permissions.png']) {
    assert.ok(existsSync(path.join(site, 'assets', name)), name);
    assert.ok(!existsSync(path.join(site, 'site/assets', name)), name);
  }
});
