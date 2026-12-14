import assert from 'node:assert/strict';
import { lstatSync, readFileSync, realpathSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const [source, consumer, packReport] = process.argv.slice(2);
const manifest = JSON.parse(readFileSync(path.join(source, 'package.json'), 'utf8'));
const [packed] = JSON.parse(readFileSync(packReport, 'utf8'));
assert.equal(packed.name, manifest.name);
assert.equal(packed.version, manifest.version);
const files = new Set(packed.files.map(f => f.path));
const installed = path.join(consumer, 'node_modules', manifest.name);
const installedManifest = JSON.parse(readFileSync(path.join(installed, 'package.json'), 'utf8'));
for (const field of ['name', 'version', 'type', 'main', 'types', 'exports', 'bin']) {
  assert.deepEqual(installedManifest[field], manifest[field], field);
}
function checkTarget(target) {
  const relative = target.replace(/^\.\//, '');
  assert.ok(files.has(relative), 'missing packed target: ' + relative);
  const built = path.join(source, relative);
  const copy = path.join(installed, relative);
  assert.ok(statSync(copy).isFile());
  assert.deepEqual(readFileSync(copy), readFileSync(built), relative);
  return copy;
}
checkTarget(manifest.main);
checkTarget(manifest.types);
for (const [key, conditions] of Object.entries(manifest.exports)) {
  assert.equal(key, '.', 'new export requires an explicit resolution fixture');
  for (const target of Object.values(conditions)) checkTarget(target);
}
for (const [name, target] of Object.entries(manifest.bin)) {
  const entry = checkTarget(target);
  assert.match(readFileSync(entry, 'utf8'), /^#!\/usr\/bin\/env node\r?\n/);
  const link = path.join(consumer, 'node_modules', '.bin', name);
  assert.ok(lstatSync(link).isSymbolicLink(), name);
  assert.equal(realpathSync(link), realpathSync(entry), name);
  assert.ok(statSync(entry).mode & 0o111, name + ' executable mode');
}
if (manifest.scripts.postinstall) checkTarget('scripts/postinstall.mjs');
assert.ok(!files.has('.env') && ![...files].some(f => f.startsWith('node_modules/')));
console.log(JSON.stringify({ name: manifest.name, version: manifest.version, packedFiles: files.size, bins: Object.keys(manifest.bin), exports: Object.keys(manifest.exports), lifecycleScriptsExecuted: false, runtimeExecuted: false }));
